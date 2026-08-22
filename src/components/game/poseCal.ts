import * as THREE from "three";

export const POSE_CAL_KEY = "gf-pose-cal-v1";
export const POSE_CAL_ORDER = ["punch", "slap", "poke", "heart"] as const;
export type PoseCalKind = (typeof POSE_CAL_ORDER)[number];

export const POSE_CAL_META: Record<PoseCalKind, { title: string; prompt: string }> = {
  punch: { title: "Rock", prompt: "Make a fist with both hands" },
  slap: { title: "Paper", prompt: "Open both hands — four fingers straight" },
  poke: { title: "Scissors", prompt: "Index and middle out, ring and pinky in" },
  heart: { title: "Half-heart", prompt: "C with thumb and a curled index — other fingers ignored" },
};

export const XR_HAND_JOINTS = [
  "wrist",
  "thumb-metacarpal",
  "thumb-phalanx-proximal",
  "thumb-phalanx-distal",
  "thumb-tip",
  "index-finger-metacarpal",
  "index-finger-phalanx-proximal",
  "index-finger-phalanx-intermediate",
  "index-finger-phalanx-distal",
  "index-finger-tip",
  "middle-finger-metacarpal",
  "middle-finger-phalanx-proximal",
  "middle-finger-phalanx-intermediate",
  "middle-finger-phalanx-distal",
  "middle-finger-tip",
  "ring-finger-metacarpal",
  "ring-finger-phalanx-proximal",
  "ring-finger-phalanx-intermediate",
  "ring-finger-phalanx-distal",
  "ring-finger-tip",
  "pinky-finger-metacarpal",
  "pinky-finger-phalanx-proximal",
  "pinky-finger-phalanx-intermediate",
  "pinky-finger-phalanx-distal",
  "pinky-finger-tip",
] as const;

export type HandPoseRec = {
  joints: Record<string, { p: [number, number, number]; q: [number, number, number, number] }>;
};

export type PoseCalStore = Partial<Record<PoseCalKind, { L: HandPoseRec; R: HandPoseRec }>>;

let _calCache: PoseCalStore | null = null;
let _calRev = 0;

/** Live Grok sandbox preview (and local vite) — not production deploys. */
export function isGrokSandboxHost() {
  if (typeof window === "undefined") return false;
  try {
    const host = String(window.location.hostname || "").toLowerCase();
    if (host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com")) return true;
    if (host === "localhost" || host === "127.0.0.1") return true;
  } catch {
    /* */
  }
  return false;
}

export function poseCalRevision() {
  return _calRev;
}

export function loadPoseCal(): PoseCalStore {
  if (_calCache) return _calCache;
  if (typeof localStorage === "undefined") {
    _calCache = {};
    return _calCache;
  }
  try {
    const raw = localStorage.getItem(POSE_CAL_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    _calCache = parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    _calCache = {};
  }
  return _calCache!;
}

export function savePoseCal(store: PoseCalStore) {
  _calCache = store;
  _calRev++;
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(POSE_CAL_KEY, JSON.stringify(store));
  } catch {
    /* */
  }
}

export function clearPoseCal() {
  _calCache = {};
  _calRev++;
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.removeItem(POSE_CAL_KEY);
  } catch {
    /* */
  }
}

export function getCalibratedPose(kind: string, side: "L" | "R"): HandPoseRec | null {
  const store = loadPoseCal();
  const rec = store[kind as PoseCalKind];
  return rec?.[side] || null;
}

export function mergeCalibratedPose(kind: PoseCalKind, L: HandPoseRec, R: HandPoseRec) {
  savePoseCal({ ...loadPoseCal(), [kind]: { L, R } });
}

/** Wrist-relative joint snapshot from world/ref positions + orientations. */
export function recordHandFromPoses(
  poses: Record<string, { p: THREE.Vector3; q: THREE.Quaternion }>,
): HandPoseRec | null {
  const wrist = poses.wrist;
  if (!wrist) return null;
  const invQ = wrist.q.clone().invert();
  const joints: HandPoseRec["joints"] = {};
  for (const name of XR_HAND_JOINTS) {
    const j = poses[name];
    if (!j) continue;
    const p = j.p.clone().sub(wrist.p).applyQuaternion(invQ);
    const q = invQ.clone().multiply(j.q);
    joints[name] = {
      p: [p.x, p.y, p.z],
      q: [q.x, q.y, q.z, q.w],
    };
  }
  return Object.keys(joints).length >= 6 ? { joints } : null;
}

const CAM_LM: Record<string, number> = {
  wrist: 0,
  "thumb-metacarpal": 1,
  "thumb-phalanx-proximal": 2,
  "thumb-phalanx-distal": 3,
  "thumb-tip": 4,
  "index-finger-metacarpal": 5,
  "index-finger-phalanx-proximal": 6,
  "index-finger-phalanx-distal": 7,
  "index-finger-tip": 8,
  "middle-finger-metacarpal": 9,
  "middle-finger-phalanx-proximal": 10,
  "middle-finger-phalanx-distal": 11,
  "middle-finger-tip": 12,
  "ring-finger-metacarpal": 13,
  "ring-finger-phalanx-proximal": 14,
  "ring-finger-phalanx-distal": 15,
  "ring-finger-tip": 16,
  "pinky-finger-metacarpal": 17,
  "pinky-finger-phalanx-proximal": 18,
  "pinky-finger-phalanx-distal": 19,
  "pinky-finger-tip": 20,
};

export function recordHandFromLandmarks(
  lm: Array<{ x: number; y: number; z?: number }>,
): HandPoseRec | null {
  if (!lm || lm.length < 21) return null;
  const wrist = lm[0]!;
  const mcp = lm[9] || lm[5]!;
  const palm = Math.max(
    0.04,
    Math.hypot(mcp.x - wrist.x, mcp.y - wrist.y, (mcp.z ?? 0) - (wrist.z ?? 0)),
  );
  const scale = 0.08 / palm;
  const poses: Record<string, { p: THREE.Vector3; q: THREE.Quaternion }> = {};
  for (const [name, idx] of Object.entries(CAM_LM)) {
    const pt = lm[idx];
    if (!pt) continue;
    poses[name] = {
      p: new THREE.Vector3(
        (pt.x - wrist.x) * scale,
        -(pt.y - wrist.y) * scale,
        ((pt.z ?? 0) - (wrist.z ?? 0)) * scale,
      ),
      q: new THREE.Quaternion(),
    };
  }
  poses.wrist = { p: new THREE.Vector3(0, 0, 0), q: new THREE.Quaternion() };
  return recordHandFromPoses(poses);
}

export function averageHandRecs(list: HandPoseRec[]): HandPoseRec | null {
  if (!list.length) return null;
  const names = new Set<string>();
  for (const r of list) for (const n of Object.keys(r.joints || {})) names.add(n);
  const joints: HandPoseRec["joints"] = {};
  for (const name of names) {
    let px = 0, py = 0, pz = 0, qx = 0, qy = 0, qz = 0, qw = 0, n = 0;
    for (const r of list) {
      const j = r.joints[name];
      if (!j?.p) continue;
      px += j.p[0];
      py += j.p[1];
      pz += j.p[2];
      if (j.q) {
        const flip = n > 0 && qx * j.q[0] + qy * j.q[1] + qz * j.q[2] + qw * j.q[3] < 0 ? -1 : 1;
        qx += flip * j.q[0];
        qy += flip * j.q[1];
        qz += flip * j.q[2];
        qw += flip * j.q[3];
      }
      n++;
    }
    if (!n) continue;
    const ql = Math.hypot(qx, qy, qz, qw) || 1;
    joints[name] = { p: [px / n, py / n, pz / n], q: [qx / ql, qy / ql, qz / ql, qw / ql] };
  }
  return Object.keys(joints).length >= 6 ? { joints } : null;
}

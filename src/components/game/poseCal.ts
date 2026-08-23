import * as THREE from "three";

export const POSE_CAL_KEY = "gf-pose-cal-v1";
export const POSE_CAL_ORDER = ["punch", "slap", "poke", "heart"] as const;
export type PoseCalKind = (typeof POSE_CAL_ORDER)[number];

export const POSE_CAL_META: Record<PoseCalKind, { title: string; prompt: string }> = {
  punch: { title: "Rock", prompt: "Make a fist with both hands" },
  slap: { title: "Paper", prompt: "Open both hands — four fingers straight" },
  poke: { title: "Scissors", prompt: "Index and middle out — ring and pinky curled (half or full, thumb ignored)" },
  heart: { title: "Half-heart", prompt: "C: thumb below a curled index, thumb flat or down — other fingers ignored" },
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

export type ShapeKind =
  | "punch"
  | "slap"
  | "poke"
  | "heart"
  | "thumbs"
  | "thumbsDown"
  | "peace"
  | "birdie"
  | "spock"
  | "rockOn";

export const SHAPE_CATALOG: {
  id: ShapeKind;
  title: string;
  hint: string;
  combat?: "punch" | "slap" | "poke";
  social?: string;
}[] = [
  { id: "punch", title: "Rock", hint: "Closed fist", combat: "punch" },
  { id: "slap", title: "Paper", hint: "Open palm — four fingers", combat: "slap" },
  { id: "poke", title: "Scissors", hint: "Index + middle out; ring + pinky curled (thumb ignored)", combat: "poke" },
  { id: "heart", title: "Half-heart", hint: "Thumb + curled index C", social: "heart" },
  { id: "thumbs", title: "Thumbs up", hint: "Thumb out of a fist", social: "thumbs" },
  { id: "thumbsDown", title: "Thumbs down", hint: "Thumb pointing down", social: "thumbsDown" },
  { id: "peace", title: "Peace / V", hint: "V sign, fingers up", social: "peace" },
  { id: "birdie", title: "Birdie", hint: "Middle finger only", social: "birdie" },
  { id: "spock", title: "Spock", hint: "Vulcan split", social: "spock" },
  { id: "rockOn", title: "Rock on", hint: "Index + pinky horns", social: "rockOn" },
];

export function shapeMeta(id: string) {
  return SHAPE_CATALOG.find((s) => s.id === id) || null;
}

export function shapeTitle(id: string) {
  return shapeMeta(id)?.title || id;
}

const SHAPE_BANK_KEY = "gf-shape-bank-v1";
const FEAT_JOINTS = [
  "thumb-tip",
  "index-finger-tip",
  "middle-finger-tip",
  "ring-finger-tip",
  "pinky-finger-tip",
  "thumb-phalanx-proximal",
  "index-finger-phalanx-proximal",
  "middle-finger-phalanx-proximal",
  "ring-finger-phalanx-proximal",
  "pinky-finger-phalanx-proximal",
] as const;

export type ShapeBank = Partial<Record<ShapeKind, { yes: number[][]; no: number[][] }>>;

let _bankCache: ShapeBank | null = null;

export function loadShapeBank(): ShapeBank {
  if (_bankCache) return _bankCache;
  if (typeof localStorage === "undefined") {
    _bankCache = {};
    return _bankCache;
  }
  try {
    const raw = localStorage.getItem(SHAPE_BANK_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    _bankCache = parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    _bankCache = {};
  }
  return _bankCache!;
}

export function saveShapeBank(bank: ShapeBank) {
  _bankCache = bank;
  _calRev++;
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(SHAPE_BANK_KEY, JSON.stringify(bank));
  } catch {
    /* */
  }
}

export function clearShapeBank() {
  _bankCache = {};
  _calRev++;
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.removeItem(SHAPE_BANK_KEY);
  } catch {
    /* */
  }
}

export function bankCounts(kind: string): { yes: number; no: number } {
  const b = loadShapeBank()[kind as ShapeKind];
  return { yes: b?.yes?.length || 0, no: b?.no?.length || 0 };
}

export function featFromRec(rec: HandPoseRec | null, mirrorX = false): number[] | null {
  if (!rec?.joints) return null;
  const mcp = rec.joints["middle-finger-metacarpal"]?.p || rec.joints["index-finger-metacarpal"]?.p;
  const palm = Math.max(0.04, mcp ? Math.hypot(mcp[0], mcp[1], mcp[2]) : 0.08);
  const out: number[] = [];
  let n = 0;
  for (const name of FEAT_JOINTS) {
    const p = rec.joints[name]?.p;
    if (!p) {
      out.push(0, 0, 0);
      continue;
    }
    n++;
    const x = (mirrorX ? -p[0] : p[0]) / palm;
    out.push(x, p[1] / palm, p[2] / palm);
  }
  return n >= 4 ? out : null;
}

export function featDist(a: number[], b: number[]) {
  const n = Math.min(a.length, b.length);
  let s = 0;
  for (let i = 0; i < n; i++) {
    const d = (a[i] || 0) - (b[i] || 0);
    s += d * d;
  }
  return Math.sqrt(s);
}

const MAX_EX = 24;

export function addShapeExample(kind: ShapeKind, polarity: "yes" | "no", feat: number[]) {
  const bank = { ...loadShapeBank() };
  const cur = bank[kind]
    ? { yes: [...(bank[kind]!.yes || [])], no: [...(bank[kind]!.no || [])] }
    : { yes: [] as number[][], no: [] as number[][] };
  const list = polarity === "yes" ? cur.yes : cur.no;
  list.push(feat);
  while (list.length > MAX_EX) list.shift();
  bank[kind] = cur;
  saveShapeBank(bank);
  return { yes: cur.yes.length, no: cur.no.length };
}

export type BankGuess = { kind: ShapeKind; conf: number; alt: ShapeKind | null; d: number };

export function classifyFromBank(feat: number[] | null): BankGuess | null {
  if (!feat) return null;
  const bank = loadShapeBank();
  let best: ShapeKind | null = null;
  let bestD = 99;
  let secondD = 99;
  let second: ShapeKind | null = null;
  for (const spec of SHAPE_CATALOG) {
    const b = bank[spec.id];
    if (!b?.yes?.length) continue;
    let dPos = Infinity;
    for (const y of b.yes) dPos = Math.min(dPos, featDist(feat, y));
    let dNeg = Infinity;
    for (const n of b.no || []) dNeg = Math.min(dNeg, featDist(feat, n));
    if (Number.isFinite(dNeg) && dNeg + 0.04 < dPos) continue;
    if (dPos < bestD) {
      secondD = bestD;
      second = best;
      bestD = dPos;
      best = spec.id;
    } else if (dPos < secondD) {
      secondD = dPos;
      second = spec.id;
    }
  }
  if (!best || bestD > 1.55) return null;
  const closeness = Math.exp(-bestD * 1.45);
  const gap = secondD < 90 ? (secondD - bestD) / (secondD + 0.08) : 0.55;
  const conf = Math.max(0.08, Math.min(0.98, closeness * 0.62 + Math.max(0, gap) * 0.38));
  return { kind: best, conf, alt: second, d: bestD };
}

export function clsFromShape(kind: ShapeKind, conf = 0.8) {
  const meta = shapeMeta(kind);
  if (kind === "peace") return { mode: "poke", gesture: "peace", curl: 2, conf, label: meta?.title || "Peace" };
  if (meta?.combat) return { mode: meta.combat, gesture: meta.combat, curl: 2, conf, label: meta.title };
  return { mode: null, gesture: kind, curl: 2, conf, label: meta?.title || kind };
}

export function kindFromCls(cls: { mode?: string | null; gesture?: string | null } | null): ShapeKind | null {
  if (!cls) return null;
  const g = cls.gesture;
  if (g === "heart" || g === "thumbs" || g === "thumbsDown" || g === "peace" || g === "birdie" || g === "spock" || g === "rockOn") return g;
  if (g === "punch" || cls.mode === "punch") return "punch";
  if (g === "slap" || cls.mode === "slap") return "slap";
  if (g === "poke" || cls.mode === "poke") return "poke";
  return null;
}

export function mergeCalibratedPoseSide(kind: PoseCalKind, side: "L" | "R", rec: HandPoseRec) {
  const cur = loadPoseCal();
  const prev = cur[kind];
  savePoseCal({
    ...cur,
    [kind]: {
      L: side === "L" ? rec : prev?.L || rec,
      R: side === "R" ? rec : prev?.R || rec,
    },
  });
}

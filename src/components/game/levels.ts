/** 40 short levels. Same punch / slap / poke loop — only count, mix, and stats change. */

export type LevelTier = "easy" | "medium" | "hard" | "expert";
export type EnemyKind = "brawler" | "rusher" | "thrower";

export type LevelDef = {
  n: number;
  tier: LevelTier;
  title: string;
  tag: string;
  count: number;
  hpMult: number;
  speedMult: number;
  dmgMult: number;
  mix: { brawler: number; rusher: number; thrower: number };
  /** Seconds between flying hazards. 0 = none this level. */
  hazardEvery: number;
  heartOk: boolean;
};

export const MAX_LEVELS = 40;

export function tierOf(n: number): LevelTier {
  if (n <= 10) return "easy";
  if (n <= 20) return "medium";
  if (n <= 30) return "hard";
  return "expert";
}

export function tierLabel(t: LevelTier) {
  if (t === "easy") return "Easy";
  if (t === "medium") return "Medium";
  if (t === "hard") return "Hard";
  return "Expert";
}

export function startLevelForTier(t: LevelTier) {
  if (t === "easy") return 1;
  if (t === "medium") return 11;
  if (t === "hard") return 21;
  return 31;
}

export function tierHue(t: LevelTier) {
  if (t === "easy") return { fog: 0xc8e6d4, sun: 0xfff1b0, rim: 0xff6a2a, bloom: 0.62 };
  if (t === "medium") return { fog: 0xd4e4f4, sun: 0xffe08a, rim: 0x3db8e2, bloom: 0.72 };
  if (t === "hard") return { fog: 0xe8d4c8, sun: 0xffc44d, rim: 0xe23d3d, bloom: 0.82 };
  return { fog: 0x2a1020, sun: 0xff6a4d, rim: 0xff4d8d, bloom: 0.95 };
}

const M = (brawler: number, rusher: number, thrower: number) => ({ brawler, rusher, thrower });

export const LEVELS: LevelDef[] = [
  { n: 1, tier: "easy", title: "First Bell", tag: "One bag. Warm up the fists.", count: 1, hpMult: 0.65, speedMult: 0.7, dmgMult: 0.65, mix: M(1, 0, 0), hazardEvery: 0, heartOk: true },
  { n: 2, tier: "easy", title: "Two Bags", tag: "Same trick. Twice.", count: 2, hpMult: 0.7, speedMult: 0.74, dmgMult: 0.7, mix: M(1, 0, 0), hazardEvery: 0, heartOk: true },
  { n: 3, tier: "easy", title: "Paper Cut", tag: "A rusher joins the line.", count: 3, hpMult: 0.74, speedMult: 0.78, dmgMult: 0.72, mix: M(2, 1, 0), hazardEvery: 0, heartOk: true },
  { n: 4, tier: "easy", title: "Open Palms", tag: "Slap the fast one.", count: 3, hpMult: 0.78, speedMult: 0.8, dmgMult: 0.75, mix: M(1, 2, 0), hazardEvery: 0, heartOk: true },
  { n: 5, tier: "easy", title: "News Flash", tag: "First thrower. Snip the paper.", count: 3, hpMult: 0.8, speedMult: 0.82, dmgMult: 0.78, mix: M(1, 1, 1), hazardEvery: 0, heartOk: true },
  { n: 6, tier: "easy", title: "Four in a Row", tag: "Keep the gap. Don't stack.", count: 4, hpMult: 0.84, speedMult: 0.85, dmgMult: 0.8, mix: M(2, 1, 1), hazardEvery: 0, heartOk: true },
  { n: 7, tier: "easy", title: "Heart Practice", tag: "C-shape if they get close.", count: 4, hpMult: 0.88, speedMult: 0.88, dmgMult: 0.82, mix: M(2, 2, 0), hazardEvery: 8.5, heartOk: true },
  { n: 8, tier: "easy", title: "Little League", tag: "Mix it. Stay loose.", count: 4, hpMult: 0.9, speedMult: 0.9, dmgMult: 0.85, mix: M(1, 2, 1), hazardEvery: 7.5, heartOk: true },
  { n: 9, tier: "easy", title: "Crowd Warmup", tag: "Five fighters. Same rules.", count: 5, hpMult: 0.94, speedMult: 0.94, dmgMult: 0.88, mix: M(2, 2, 1), hazardEvery: 7, heartOk: true },
  { n: 10, tier: "easy", title: "Easy Champ", tag: "Clear Easy. Medium is waiting.", count: 5, hpMult: 1, speedMult: 0.98, dmgMult: 0.92, mix: M(2, 2, 1), hazardEvery: 6.5, heartOk: true },

  { n: 11, tier: "medium", title: "Step Up", tag: "They hit harder now.", count: 5, hpMult: 1.08, speedMult: 1.05, dmgMult: 1.0, mix: M(2, 2, 1), hazardEvery: 5.8, heartOk: true },
  { n: 12, tier: "medium", title: "Scissor Run", tag: "Rushers up front.", count: 5, hpMult: 1.12, speedMult: 1.08, dmgMult: 1.05, mix: M(1, 3, 1), hazardEvery: 5.5, heartOk: true },
  { n: 13, tier: "medium", title: "Paper Storm", tag: "Throwers in the mix.", count: 6, hpMult: 1.16, speedMult: 1.1, dmgMult: 1.08, mix: M(2, 1, 3), hazardEvery: 5.2, heartOk: true },
  { n: 14, tier: "medium", title: "Bag Brigade", tag: "Heavy bags. Commit.", count: 6, hpMult: 1.22, speedMult: 1.08, dmgMult: 1.1, mix: M(4, 1, 1), hazardEvery: 5.2, heartOk: true },
  { n: 15, tier: "medium", title: "Midway", tag: "Halfway through Medium.", count: 6, hpMult: 1.26, speedMult: 1.14, dmgMult: 1.12, mix: M(2, 2, 2), hazardEvery: 4.8, heartOk: true },
  { n: 16, tier: "medium", title: "Lane Change", tag: "They spread. Track them.", count: 6, hpMult: 1.3, speedMult: 1.16, dmgMult: 1.15, mix: M(2, 3, 1), hazardEvery: 4.6, heartOk: true },
  { n: 17, tier: "medium", title: "Hot Hands", tag: "Combo pays extra here.", count: 7, hpMult: 1.34, speedMult: 1.18, dmgMult: 1.16, mix: M(2, 3, 2), hazardEvery: 4.4, heartOk: true },
  { n: 18, tier: "medium", title: "Close Quarters", tag: "Hearts matter.", count: 7, hpMult: 1.38, speedMult: 1.2, dmgMult: 1.18, mix: M(3, 2, 2), hazardEvery: 4.2, heartOk: true },
  { n: 19, tier: "medium", title: "Almost Hard", tag: "One more for Medium.", count: 7, hpMult: 1.42, speedMult: 1.22, dmgMult: 1.2, mix: M(2, 3, 2), hazardEvery: 4, heartOk: true },
  { n: 20, tier: "medium", title: "Medium Champ", tag: "Hard starts next.", count: 8, hpMult: 1.48, speedMult: 1.25, dmgMult: 1.22, mix: M(3, 3, 2), hazardEvery: 3.8, heartOk: true },

  { n: 21, tier: "hard", title: "No Joke", tag: "Hard mode. Stay sharp.", count: 7, hpMult: 1.55, speedMult: 1.3, dmgMult: 1.28, mix: M(2, 3, 2), hazardEvery: 3.6, heartOk: true },
  { n: 22, tier: "hard", title: "Blade Night", tag: "Snip or get clipped.", count: 7, hpMult: 1.6, speedMult: 1.34, dmgMult: 1.3, mix: M(1, 4, 2), hazardEvery: 3.5, heartOk: true },
  { n: 23, tier: "hard", title: "Press Run", tag: "Newspapers incoming.", count: 8, hpMult: 1.66, speedMult: 1.32, dmgMult: 1.32, mix: M(2, 2, 4), hazardEvery: 3.3, heartOk: true },
  { n: 24, tier: "hard", title: "Heavyweight", tag: "Bags that soak punches.", count: 8, hpMult: 1.78, speedMult: 1.28, dmgMult: 1.35, mix: M(5, 2, 1), hazardEvery: 3.3, heartOk: true },
  { n: 25, tier: "hard", title: "Halfway Mean", tag: "Don't get greedy.", count: 8, hpMult: 1.82, speedMult: 1.38, dmgMult: 1.38, mix: M(3, 3, 2), hazardEvery: 3.1, heartOk: true },
  { n: 26, tier: "hard", title: "Crossfire", tag: "Hazards keep coming.", count: 8, hpMult: 1.86, speedMult: 1.4, dmgMult: 1.4, mix: M(2, 3, 3), hazardEvery: 2.9, heartOk: true },
  { n: 27, tier: "hard", title: "Rush Hour", tag: "Fast line. Keep snipping.", count: 9, hpMult: 1.9, speedMult: 1.46, dmgMult: 1.42, mix: M(2, 5, 2), hazardEvery: 2.8, heartOk: true },
  { n: 28, tier: "hard", title: "Iron Palms", tag: "Slap through the pack.", count: 9, hpMult: 1.96, speedMult: 1.42, dmgMult: 1.45, mix: M(3, 3, 3), hazardEvery: 2.7, heartOk: true },
  { n: 29, tier: "hard", title: "Last Hard Bell", tag: "One more, then Expert.", count: 9, hpMult: 2.02, speedMult: 1.48, dmgMult: 1.48, mix: M(3, 3, 3), hazardEvery: 2.6, heartOk: true },
  { n: 30, tier: "hard", title: "Hard Champ", tag: "Expert does not blink.", count: 9, hpMult: 2.1, speedMult: 1.52, dmgMult: 1.52, mix: M(3, 4, 2), hazardEvery: 2.5, heartOk: true },

  { n: 31, tier: "expert", title: "Lights Out", tag: "Expert. No gifts.", count: 8, hpMult: 2.2, speedMult: 1.58, dmgMult: 1.6, mix: M(2, 4, 2), hazardEvery: 2.4, heartOk: true },
  { n: 32, tier: "expert", title: "Glass Jaw", tag: "They hit first.", count: 8, hpMult: 2.28, speedMult: 1.62, dmgMult: 1.68, mix: M(2, 3, 3), hazardEvery: 2.3, heartOk: true },
  { n: 33, tier: "expert", title: "Paper Cuts", tag: "Throwers everywhere.", count: 9, hpMult: 2.35, speedMult: 1.6, dmgMult: 1.7, mix: M(2, 2, 5), hazardEvery: 2.2, heartOk: true },
  { n: 34, tier: "expert", title: "Speed Demon", tag: "Rushers do not wait.", count: 9, hpMult: 2.4, speedMult: 1.72, dmgMult: 1.72, mix: M(1, 6, 2), hazardEvery: 2.15, heartOk: true },
  { n: 35, tier: "expert", title: "The Grind", tag: "Nine more lives of this.", count: 9, hpMult: 2.5, speedMult: 1.68, dmgMult: 1.75, mix: M(3, 3, 3), hazardEvery: 2.1, heartOk: true },
  { n: 36, tier: "expert", title: "Crowd Surf", tag: "Ten in the queue.", count: 10, hpMult: 2.55, speedMult: 1.7, dmgMult: 1.78, mix: M(3, 4, 3), hazardEvery: 2.05, heartOk: true },
  { n: 37, tier: "expert", title: "Red Line", tag: "Hazards never sleep.", count: 10, hpMult: 2.62, speedMult: 1.74, dmgMult: 1.82, mix: M(3, 4, 3), hazardEvery: 1.9, heartOk: true },
  { n: 38, tier: "expert", title: "Final Stretch", tag: "Two bells left.", count: 10, hpMult: 2.7, speedMult: 1.78, dmgMult: 1.86, mix: M(3, 4, 3), hazardEvery: 1.85, heartOk: true },
  { n: 39, tier: "expert", title: "Almost Legend", tag: "Don't drop it now.", count: 10, hpMult: 2.8, speedMult: 1.82, dmgMult: 1.9, mix: M(3, 4, 3), hazardEvery: 1.8, heartOk: true },
  { n: 40, tier: "expert", title: "The Ring", tag: "Last level. Empty the queue.", count: 10, hpMult: 3.0, speedMult: 1.9, dmgMult: 2.0, mix: M(3, 4, 3), hazardEvery: 1.7, heartOk: true },
];

export function getLevel(n: number): LevelDef {
  const i = Math.max(1, Math.min(MAX_LEVELS, Math.floor(n) || 1)) - 1;
  return LEVELS[i]!;
}

export function pickEnemyType(level: LevelDef, i: number): EnemyKind {
  const { brawler, rusher, thrower } = level.mix;
  const total = Math.max(1, brawler + rusher + thrower);
  const slot = ((i * 5 + 1) % total);
  if (slot < brawler) return "brawler";
  if (slot < brawler + rusher) return "rusher";
  return "thrower";
}

export const COMBO_LINES = [
  { at: 3, line: "NICE" },
  { at: 5, line: "HOT HANDS" },
  { at: 8, line: "ON FIRE" },
  { at: 12, line: "UNREAL" },
  { at: 18, line: "ARENA GOD" },
];

export function comboLine(combo: number): string | null {
  let best: string | null = null;
  for (const c of COMBO_LINES) if (combo === c.at) best = c.line;
  return best;
}

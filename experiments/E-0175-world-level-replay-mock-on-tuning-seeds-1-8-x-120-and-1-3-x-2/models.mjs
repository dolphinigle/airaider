// E-0175: the world-level models the replay mock compares (D-0507 item 1; pressure design section B item 1, section C "B1 world level").
// world = f(rungs paid, week), rounded, clamped to the squad's fighting level +-CLAMP and to level 1..25; the cards sit at
// world -1 / world / world +1 (NEW_OFFSET; today's board is squad -1 / +1 / +1, params.ts quest.levelOffset).
export const CLAMP = 4;
export const NEW_OFFSET = { easy: -1, medium: 0, hard: 1 };
export const MODELS = ['rungs/2.5', 'rungs/2', 'weeks/8']; // board-diag.ts plays out each card's odds at these models' levels
// replay.ts also reads a fourth, fitted after the first run to where the auto-player's squad stands for its rungs (3 + rungs / 5);
// its odds come from the recorded levels, interpolated where its level was not played out (replay.ts prints the exact share)
export const REPLAY_MODELS = [...MODELS, '3+rungs/5'];
const RAW = { 'rungs/2.5': (r, w) => r / 2.5, 'rungs/2': (r, w) => r / 2, 'weeks/8': (r, w) => w / 8, '3+rungs/5': (r, w) => 3 + r / 5 };
// replay.ts --models also takes 'A+rungs/K' and a clamp suffix ' c2' (for the sweep in the record)
export function worldLevel(model, rungs, week, base) {
  const m = model.match(/^([0-9.]+)\+rungs\/([0-9.]+)(?: c(\d+))?$/), clampTo = m?.[3] ? Number(m[3]) : CLAMP;
  const f = RAW[model] ?? (m ? (r => Number(m[1]) + r / Number(m[2])) : null);
  if (!f) throw new Error(`no world model ${model}`);
  const raw = Math.round(f(rungs, week));
  return Math.min(25, Math.max(1, base - clampTo, Math.min(base + clampTo, raw)));
}

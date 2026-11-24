// Small moves the stage has no beat for (D-1117), done from outside through the actors' public fields (stage internals untouched): the
// send-off's march out to the right, a held pose (the battle cry, the hurt walk home). The stage keeps drawing and stepping the actors.
import type { Stage } from '../stage/stage';
import { UNIT_H, W } from '../stage/room';

/** The stage's world width in world px (stage.ts: W ÷ Z, Z = UNIT_H ÷ (180 cm × 0.85 px a cm)). */
const WORLD_W = W / (UNIT_H / (180 * 0.85));

/** The squad walks off the right edge (walk frames, footsteps through the stage's own frame hook); resolves when gone, or at once if skipped. */
export function marchOut(stage: Stage, ids: string[], ms = 1700): { done: Promise<void>; finish: () => void } {
  const us = ids.map(id => stage.actors.get(id)).filter((a): a is NonNullable<typeof a> => !!a);
  const from = us.map(a => a.x), to = us.map((a, i) => WORLD_W + 120 + (us.length - 1 - i) * 60);
  for (const a of us) { a.force = null; a.f = 1; a.loop = a.has('walk') ? { roles: ['walk', 'walk-b'], ms: 190 } : { roles: ['idle', 'idle-b'], ms: 260 }; }
  let raf = 0, t0 = 0, end: () => void = () => {};
  const finish = (): void => { cancelAnimationFrame(raf); us.forEach((a, i) => { a.x = to[i]!; a.loop = { roles: ['idle', 'idle-b'], ms: 520 }; }); end(); }; // gone: no more footsteps
  const done = new Promise<void>(res => {
    end = res;
    const tick = (now: number): void => {
      if (!t0) t0 = now;
      const k = Math.min(1, ((now - t0) * stage.speed) / ms), e = k * k * (3 - 2 * k) * 0.35 + k * 0.65; // eases in, keeps walking
      us.forEach((a, i) => { a.x = from[i]! + (to[i]! - from[i]!) * e; });
      if (k < 1) raf = requestAnimationFrame(tick); else finish();
    };
    raf = requestAnimationFrame(tick);
  });
  return { done, finish };
}

/** Holds a pose on each actor (its frame when the sheet has it, else idle); null lets the loop play again. */
export function hold(stage: Stage, ids: string[], role: string | null): void {
  for (const id of ids) { const a = stage.actors.get(id); if (a) a.force = role && a.has(role) ? role : null; }
}

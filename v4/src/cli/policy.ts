// The 'auto' policy: reads only choices() (ARCHITECTURE.md), never the state. Pure, so the smoke test uses it too.

import type { Choice } from '../engine/types';

const avg = (r?: [number, number]): number => (r ? (r[0] + r[1]) / 2 : 0);

/** expected value of a choice from its preview: damage on every target, then heals, then bad statuses landing */
export function score(c: Choice): number {
  const p = c.preview;
  if (c.cmd.t === 'retreat') return -1e9;
  if (c.cmd.t === 'swap') return -2;
  if (c.cmd.t === 'pass') return -1;
  if (c.cmd.t !== 'ability' || !p) return 0;
  let v = 0;
  if (p.dmgBy) for (const r of Object.values(p.dmgBy)) v += avg(r);
  else v += avg(p.dmg);
  v += 0.5 * avg(p.heal);
  for (const l of p.land ?? []) v += (l.what === 'stun' ? 6 : 2) * l.pct;
  return v;
}

/** a reasonable damaging pick; at a fight's end: carry on with the same squad, else a fresh one */
export function autoPick(cs: Choice[]): Choice | undefined {
  if (!cs.length) return undefined;
  if (cs.every(c => c.cmd.t === 'newFight')) return cs.find(c => c.id === 'next') ?? cs.find(c => c.id === 'new') ?? cs[0];
  return cs.reduce((a, b) => (score(b) > score(a) ? b : a));
}

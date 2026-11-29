// D-0485: the Base screen's drag-and-drop Jobs plan each drop as the Job board's own listed choices (web/screens/jobdrag.ts).
import { describe, expect, it } from 'vitest';
import { choices, jobOf, newGame, step } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { boardOf, legalDrops, planDrop } from '../src/web/screens/jobdrag';
import type { GameState } from '../src/engine/types';

/** A new game on the Base with a Farm, a Library and a Mess Hall, each starting merc in the first building the board lists for
 *  them that no one works yet (a new game starts with no Jobs and the Work Yard alone). */
const base = (): GameState => {
  let s = newGame({ seed: 1 }); s.phase = 'plan'; s.screen = { name: 'jobs', from: 'base' }; // D-1179: the starters moved with the RNG stream (no room wants): seed 1 (was 23); D-1109 moved the starters' deal: a seed whose starters can both swap and be refused
  for (const n of ['Farm', 'Library', 'Mess Hall']) s.base.buildings[n] = makeBuilding(n, Object.keys(s.base.buildings).length);
  const used = new Set<string>();
  for (const m of s.roster.mercs) {
    const c = choices(s).find(x => x.cmd.t === 'assign' && x.cmd.unit === m.id && !used.has(x.cmd.building));
    if (c?.cmd.t === 'assign') { used.add(c.cmd.building); s = step(s, c.cmd).state; }
  }
  return { ...s, screen: { name: 'base' } };
};
const board = (s: GameState): GameState => boardOf(s, choices(s).find(c => c.id === 'jobs')!);
const run = (b: GameState, steps: { cmd: Parameters<typeof step>[1] }[]): GameState => steps.reduce((x, c) => step(x, c.cmd).state, b);

describe('D-0485: a drop is the Job board\'s choices', () => {
  it('to the bench: the unit\'s unassign; onto its own Job: nothing', () => {
    const s = base(), b = board(s), w = s.roster.mercs.find(m => jobOf(s, m.id))!, j = jobOf(s, w.id)!;
    const p = planDrop(b, w.id, 'bench');
    expect(p?.ok && p.steps.map(c => c.cmd.t)).toEqual(['unassign']);
    expect(planDrop(b, w.id, { building: j.building, job: j.job })).toBeNull();
    if (!p?.ok) throw new Error('no plan');
    expect(jobOf(run(b, p.steps), w.id)).toBeNull();
    expect(planDrop(run(b, p.steps), w.id, 'bench')).toBeNull(); // on the bench already
  });
  it('onto another worker: a swap of the two Jobs when both may work there, else the engine\'s reason', () => {
    const s = base(), b = board(s), workers = s.roster.mercs.filter(m => jobOf(s, m.id));
    let swapped = 0, refused = 0;
    for (const x of workers) for (const y of workers) {
      const jx = jobOf(b, x.id)!, jy = jobOf(b, y.id)!;
      if (x === y || (jx.building === jy.building && jx.job === jy.job)) continue;
      const p = planDrop(b, x.id, { ...jy, unit: y.id });
      if (p?.ok) {
        const after = run(b, p.steps);
        expect(jobOf(after, x.id)).toEqual(jy); expect(jobOf(after, y.id)).toEqual(jx);
        swapped++;
      } else { expect(p?.ok === false && /can't work as|no free slot|student/.test(p.why)).toBe(true); refused++; }
    }
    expect(swapped).toBeGreaterThan(0); expect(refused).toBeGreaterThan(0);
  });
  it('lights exactly the targets whose plan passes, every step a listed choice', () => {
    const s = base(), b = board(s), u = s.roster.mercs[0]!;
    const targets = Object.values(s.base.buildings).flatMap(x => x.jobs.flatMap((js, k) => Array.from({ length: Math.max(js.slots, js.workers.length) }, (_, i) => ({ building: x.name, job: k, unit: js.workers[i] }))));
    const lit = legalDrops(b, u.id, targets);
    for (const t of targets) {
      const p = planDrop(b, u.id, t);
      expect(lit.get(`${t.building}|${t.job}|${t.unit ?? ''}`)).toBe(p ? p.ok : null);
      if (p?.ok) { let x = b; for (const c of p.steps) { expect(choices(x).some(y => y.id === c.id)).toBe(true); x = step(x, c.cmd).state; } }
    }
  });
});

// D-0485: the Base screen's drag-and-drop Jobs plan each drop as the Job board's own listed choices (web/screens/jobdrag.ts).
import { describe, expect, it } from 'vitest';
import { choices, jobOf, newGame, step } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { boardOf, legalDrops, planDrop } from '../src/web/screens/jobdrag';
import { dropMode, jobTargets, planAll } from '../src/web/tray/drops';
import type { GameState } from '../src/engine/types';

/** A new game on the Base with a Farm, a Library and a Mess Hall, each starting merc in the first building the board lists for
 *  them that no one works yet (a new game starts with no Jobs and the Work Yard alone). */
const base = (seed = 19): GameState => {
  let s = newGame({ seed }); s.phase = 'plan'; s.screen = { name: 'jobs', from: 'base' }; // D-1103 point 1200: the main-skill tie moved the starters: seed 19 (was 8); point 1019: the starters moved (a work main skill rolls no fight): seed 8 (was 6); D-1237: the starters moved again (no wanted Type): seed 6 (was 1); D-1179: the starters moved with the RNG stream (no room wants): seed 1 (was 23); D-1109 moved the starters' deal: a seed whose starters can both swap and be refused
  for (const n of ['Farm', 'Library', 'Mess Hall']) s.base.buildings[n] = makeBuilding(n);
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
  it('onto another worker: a swap when both may work there; D-1103 point 816: the worker to the bench, named, when only the unit may; else the engine\'s reason', () => {
    let swapped = 0, bumped = 0, refused = 0;
    for (let seed = 1; seed <= 30; seed++) { // D-1103 point 1628: over several companies, no one seed holds all three
    const s = base(seed), b = board(s), workers = s.roster.mercs.filter(m => jobOf(s, m.id));
    const may = (m: { id: string }, j: { building: string; job: number }): boolean => {
      const x = run(b, [{ cmd: { t: 'unassign', unit: m.id } }]); // the slot's worker gone: may m take that Job?
      return choices(x).some(c => c.cmd.t === 'assign' && c.cmd.unit === m.id && c.cmd.building === j.building && c.cmd.job === j.job);
    };
    for (const x of workers) for (const y of workers) {
      const jx = jobOf(b, x.id)!, jy = jobOf(b, y.id)!;
      if (x === y || (jx.building === jy.building && jx.job === jy.job)) continue;
      const p = planDrop(b, x.id, { ...jy, unit: y.id });
      if (!p?.ok) { // the unit itself cannot take the slot: refused in the engine's words, naming it
        expect(p?.ok === false && p.why.startsWith(x.name) && /can't work as|no free slot|trainee/.test(p.why)).toBe(true);
        expect(may(x, jy)).toBe(false); refused++; continue;
      }
      const after = run(b, p.steps);
      expect(jobOf(after, x.id)).toEqual(jy);
      if (p.note) { // the other cannot take the unit's old Job: it goes idle, said
        expect(jobOf(after, y.id)).toBeNull();
        expect(p.note).toMatch(new RegExp(`^${y.name} can't work as .+, so ${y.name} goes idle\\.$`));
        bumped++;
      } else { expect(jobOf(after, y.id)).toEqual(jx); swapped++; }
    }
    }
    expect(swapped).toBeGreaterThan(0); expect(bumped).toBeGreaterThan(0); expect(refused).toBeGreaterThan(0);
  });
  it('from the bench onto a worker: the unit takes the slot, the worker to the bench (no note)', () => {
    const s = base(), b0 = board(s), y = s.roster.mercs.find(m => jobOf(s, m.id))!, jy = jobOf(b0, y.id)!;
    const x = s.roster.mercs.find(m => m.id !== y.id && planDrop(b0, m.id, { ...jy, unit: y.id })?.ok)!;
    const p0 = planDrop(b0, x.id, 'bench'), b = p0?.ok ? run(b0, p0.steps) : b0; // x on the bench first
    const p = planDrop(b, x.id, { ...jy, unit: y.id });
    if (!p?.ok) throw new Error('no plan');
    expect(p.note).toBeUndefined();
    const after = run(b, p.steps);
    expect(jobOf(after, x.id)).toEqual(jy); expect(jobOf(after, y.id)).toBeNull();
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
  // D-1103 point 1565: a pick-up plans on light copies (the Jobs' lists and the roster), not a whole-game step a place; the plans must be
  // the ones the Job board gives when every command is stepped in full (the old way, kept here as the reference)
  it('a pick-up\'s plans equal the Job board stepped in full, every unit and every place', () => {
    const s = base(), b = board(s);
    const full = (unit: string, to: Exclude<Parameters<typeof planDrop>[2], { squad: number }>): unknown => {
      const from = jobOf(b, unit), cmds: Parameters<typeof step>[1][] = [];
      if (to === 'bench') { if (!from) return null; cmds.push({ t: 'unassign', unit }); } else {
        if (to.unit === unit || (from && from.building === to.building && from.job === to.job)) return null;
        if (from) cmds.push({ t: 'unassign', unit });
        if (to.unit) cmds.push({ t: 'unassign', unit: to.unit });
        cmds.push({ t: 'assign', unit, building: to.building, job: to.job });
      }
      let sim = b; const steps = [];
      for (const cmd of cmds) { const c = choices(sim).find(x => JSON.stringify(x.cmd) === JSON.stringify(cmd)); if (!c) return 'refused'; steps.push(c); sim = step(sim, c.cmd).state; }
      if (to === 'bench' || !to.unit || !from) return steps.map(c => [c.id, c.preview ?? null]);
      const back = choices(sim).find(x => x.cmd.t === 'assign' && x.cmd.unit === to.unit && x.cmd.building === from.building && x.cmd.job === from.job);
      return [...steps, ...(back ? [back] : [])].map(c => [c.id, c.preview ?? null]);
    };
    const mode = dropMode(s); let n = 0;
    for (const m of [...s.roster.mercs, ...s.roster.thralls]) {
      const plans = planAll(s, mode, m.id);
      for (const at of jobTargets(b)) {
        if (at !== 'bench' && 'squad' in at) continue;
        const p = plans.get(at === 'bench' ? 'bench' : `${at.building}|${at.job}|${at.unit ?? ''}`);
        expect(p == null ? null : p.ok ? p.steps.map(c => [c.id, c.preview ?? null]) : 'refused').toEqual(full(m.id, at)); n++;
      }
    }
    expect(n).toBeGreaterThan(10);
  });
});

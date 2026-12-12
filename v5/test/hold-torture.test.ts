// D-1103 point 1448 (the designer: "the mercs working as storture chamber, up to 3 can get assigned there the rest is randomly assigned to
// some thralls and "work" behind them ... if not enough thrall then just make them efault to their rest activities") and point 1449
// ("training pit should use the merc work animation while the thrall is randomly switching between poses").
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { TRAINING, activeLessons, makeBuilding } from '../src/engine/base';
import { lifeOf, TORTURE_POSTS } from '../src/web/hold/life';
import type { GameState, Merc } from '../src/engine/types';

const TC = 'Torture Chamber', PIT = 'Training Pit';
/** a company with `n` extra mercs at the Torture Chamber and `k` thralls resting in the Prison */
function company(n: number, k: number): { s: GameState; workers: string[]; thralls: string[] } {
  const s = newGame({ seed: 5 });
  s.phase = 'plan';
  s.base.buildings[TC] = makeBuilding(TC); s.base.hold.slots['3,0'] = TC;
  s.base.buildings.Prison = makeBuilding('Prison'); s.base.hold.slots['4,0'] = 'Prison';
  const base = s.roster.mercs[1]!;
  for (let i = 0; i < n; i++) s.roster.mercs.push({ ...JSON.parse(JSON.stringify(base)), id: `w${i}`, name: `Worker ${i}`, traits: base.traits.filter(t => t.kind !== 'avatar') } as Merc);
  for (let i = 0; i < k; i++) s.roster.thralls.push({ ...JSON.parse(JSON.stringify(base)), id: `t${i}`, name: `Thrall ${i}`, thrall: true, traits: base.traits.filter(t => t.kind !== 'avatar') } as Merc);
  const workers = Array.from({ length: n }, (_, i) => `w${i}`);
  for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(x => !workers.includes(x));
  s.base.buildings[TC]!.jobs[0]!.slots = n; s.base.buildings[TC]!.jobs[0]!.workers = [...workers];
  return { s, workers, thralls: Array.from({ length: k }, (_, i) => `t${i}`) };
}

describe('point 1448: the Torture Chamber holds three; the rest stand behind a thrall each', () => {
  it('three at their posts, the others right behind distinct thralls in their rooms, turned to them', () => {
    const { s, workers, thralls } = company(6, 5), life = lifeOf(s);
    const at = life.filter(b => b.room === TC), behind = life.filter(b => b.behind);
    expect(at.map(b => b.id)).toEqual(workers.slice(0, TORTURE_POSTS));
    expect(behind.map(b => b.id).sort()).toEqual(workers.slice(TORTURE_POSTS).sort());
    expect(new Set(behind.map(b => b.behind)).size).toBe(behind.length);
    for (const w of behind) {
      const t = life.find(b => b.id === w.behind)!;
      expect(thralls).toContain(t.id);
      expect([w.room, w.pose, w.flip, w.i]).toEqual([t.room, 'work', true, t.i + 1]);
    }
  });
  it('more workers than thralls: the rest lounge (their rest)', () => {
    const { s, workers } = company(6, 1), life = lifeOf(s);
    expect(life.filter(b => b.behind)).toHaveLength(1);
    for (const id of workers.slice(TORTURE_POSTS + 1)) { const b = life.find(x => x.id === id); if (b) expect(['leisure', 'rest']).toContain(b.pose); }
    expect(life.filter(b => b.room === TC)).toHaveLength(TORTURE_POSTS);
  });
});

describe('point 1449: the Training Pit: the Trainer works, the trainee shifts poses; the Training Ground still spars', () => {
  it('the Pit\'s Trainer in the work pose, its trainee in the pit pose, turned', () => {
    const s = newGame({ seed: 5 });
    s.phase = 'plan';
    s.base.buildings[PIT] = makeBuilding(PIT); s.base.hold.slots['3,0'] = PIT;
    const [t, st] = s.roster.mercs as [Merc, Merc];
    for (const m of [t, st]) { m.morale = 1e9; m.moraleLevel = 12; }
    t.skills.Cooking = { star: 4, level: 5, xp: 0 }; st.skills.Cooking = { star: 4, level: 1, xp: 0 };
    for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(x => x !== t.id);
    s.base.buildings[PIT]!.jobs[0]!.workers = [t.id];
    s.base.lessons = [{ building: PIT, student: st.id, trainer: t.id, skill: 'Cooking', target: 3 }];
    expect(activeLessons(s).length).toBe(1);
    const life = lifeOf(s), bt = life.find(b => b.id === t.id)!, bs = life.find(b => b.id === st.id)!;
    expect([bt.room, bt.pose]).toEqual([PIT, 'work']);
    expect([bs.room, bs.pose, !!bs.flip]).toEqual([PIT, 'pit', true]);
    expect(TRAINING).not.toBe(PIT);
  });
});

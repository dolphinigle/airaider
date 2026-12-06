// D-1103 point 1104: a running lesson's Trainer and trainee spar (the attack looping) in its building, the trainee after its Trainer, turned.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { TRAINING, activeLessons, makeBuilding } from '../src/engine/base';
import { lifeOf } from '../src/web/hold/life';

describe('point 1104: lessons spar in the hold', () => {
  it('the Training Ground\'s Trainer and its trainee both stand there in the spar pose, the trainee turned', () => {
    const s = newGame({ seed: 5 });
    s.phase = 'plan';
    s.base.buildings[TRAINING] = makeBuilding(TRAINING); s.base.hold.slots['3,0'] = TRAINING;
    const [t, st] = s.roster.mercs as [typeof s.roster.mercs[0], typeof s.roster.mercs[0]];
    for (const m of [t, st]) { m.morale = 1e9; m.moraleLevel = 12; }
    t.skills.Cooking = { star: 4, level: 5, xp: 0 }; st.skills.Cooking = { star: 4, level: 1, xp: 0 };
    for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(x => x !== t.id);
    s.base.buildings[TRAINING]!.jobs[0]!.workers = [t.id];
    s.base.lessons = [{ building: TRAINING, student: st.id, trainer: t.id, skill: 'Cooking', target: 3 }];
    expect(activeLessons(s).length).toBe(1);
    const life = lifeOf(s), bt = life.find(b => b.id === t.id)!, bs = life.find(b => b.id === st.id)!;
    expect([bt.room, bt.pose, !!bt.flip]).toEqual([TRAINING, 'spar', false]);
    expect([bs.room, bs.pose, !!bs.flip]).toEqual([TRAINING, 'spar', true]);
    expect(bs.i).toBeGreaterThan(bt.i);
  });
});

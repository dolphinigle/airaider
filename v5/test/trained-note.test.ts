// D-1103 point 1533 (the designer: "add possible end of week comment: commenting on training pit / training ground results"): a trainee's
// note says the lesson's result; a level reached or the lesson done is its own note ('trained'). A thrall in the Training Pit too
// (the designer: "thralls should be able to comment on their training in training pit, yea?").
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { TRAINING, makeBuilding } from '../src/engine/base';
import { resolveWeek } from '../src/engine/week';
import { noteCandidates } from '../src/engine/week/notes';
import type { GameState, Merc } from '../src/engine/types';

function ground(): { s: GameState; t: Merc; st: Merc } {
  const s = newGame({ seed: 5 });
  s.phase = 'plan'; s.screen = { name: 'base' };
  s.base.buildings[TRAINING] = makeBuilding(TRAINING);
  const [t, st] = s.roster.mercs as [Merc, Merc];
  for (const m of [t, st]) { m.level = 12; m.morale = 1e9; m.moraleLevel = 12; }
  t.skills.Cooking = { star: 4, level: 5, xp: 0 };
  st.skills.Cooking = { star: 4, level: 1, xp: 0 };
  s.base.lessons = [{ building: TRAINING, student: st.id, trainer: t.id, skill: 'Cooking', target: 5 }];
  return { s, t, st };
}

describe('the trainee speaks of its lesson', () => {
  it('a week of lesson: its note names the skill and the next level', () => {
    const { s, st } = ground();
    resolveWeek(s, [], []);
    const n = noteCandidates(s, s.report!, [], []).find(x => x.who.includes(st.id) && x.kind === 'lesson');
    expect(n?.why).toBe('took a Cooking lesson at the Training Ground, a little closer to level 2');
  });
  it('the lesson\'s target reached: a trained note, its level and the lesson done', () => {
    const { s, st } = ground();
    resolveWeek(s, [], []);
    // the week as if the bar had filled (this test company's Morale caps the skill at Lv 1): Lv 1 -> 2, the lesson ended
    s.report!.skillXp = s.report!.skillXp!.map(k => (k.unit === st.id ? { ...k, from: 1, level: 2 } : k));
    s.base.lessons = [];
    const n = noteCandidates(s, s.report!, [], []).find(x => x.who.includes(st.id) && x.kind === 'trained');
    expect(n?.why).toBe('trained Cooking at the Training Ground and reached level 2, and the lesson is done');
  });
  // D-1103 point 1543 (the designer: "the trainer can comment to")
  it('the Trainer speaks of its trainee: the skill taught, and the level reached and the lesson done', () => {
    const { s, t, st } = ground(), first = st.name.split(' ')[0];
    resolveWeek(s, [], []);
    const n = noteCandidates(s, s.report!, [], []).find(x => x.who.includes(t.id) && x.kind === 'taught');
    expect(n?.why).toBe(`taught ${first} Cooking at the Training Ground`);
    s.report!.skillXp = s.report!.skillXp!.map(k => (k.unit === st.id ? { ...k, from: 1, level: 2 } : k));
    s.base.lessons = [];
    const m = noteCandidates(s, s.report!, [], []).find(x => x.who.includes(t.id) && x.kind === 'taught');
    expect(m?.why).toBe(`taught ${first} Cooking at the Training Ground, and ${first} reached level 2; the lesson is done`);
  });
  it('a thrall in the Training Pit speaks of its lesson too', () => {
    const { s, st } = ground();
    s.base.buildings['Training Pit'] = makeBuilding('Training Pit');
    st.thrall = true; st.disposition = 'Longing';
    s.base.lessons = [{ ...s.base.lessons![0]!, building: 'Training Pit' }];
    resolveWeek(s, [], []);
    const n = noteCandidates(s, s.report!, [], []).find(x => x.who.includes(st.id) && x.kind === 'lesson');
    expect(n?.why).toBe('took a Cooking lesson at the Training Pit, a little closer to level 2');
  });
});

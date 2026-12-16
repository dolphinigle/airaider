// D-1103 point 1628 (the designer: "roll skills first, THEN, roll backgrounds, leaned by the skills. with this, the lean should be WAY stronger",
// "it should still be possible to get off background, just make it like 10% now", "make sure it doesnt break saves (the renames)").
import { expect, it } from 'vitest';
import { P, newGame } from '../src/engine/index';
import { newMerc, storySkills } from '../src/engine/roster';
import { BACKGROUNDS, ALL_SKILLS } from '../src/engine/data';
import { mendBackgrounds } from '../src/engine/text/ai';
import { dealtQuirks, dealtTheme, dealtTrades } from '../src/engine/text/story';
import type { Merc } from '../src/engine/types';

const bg = (m: Merc): string => m.traits.find(t => t.kind === 'background')!.name;

it('every skill has three backgrounds or more, and every background has example trades', () => {
  for (const k of ALL_SKILLS) expect(Object.values(BACKGROUNDS).filter(ks => ks.includes(k)).length, k).toBeGreaterThanOrEqual(3);
  for (const b of Object.keys(BACKGROUNDS)) expect(dealtTrades('k', b).length, b).toBeGreaterThan(0);
});

it('the background follows the rolled skills: it suits the best one about nine times in ten', () => {
  const s = newGame({ seed: 3 });
  let best = 0, none = 0;
  for (let i = 0; i < 2000; i++) {
    const m = newMerc(s), top = storySkills(m), suits = BACKGROUNDS[bg(m)]!;
    expect(m.offer!.length).toBeGreaterThanOrEqual(3); // a merc whose skills share one set of three has no fourth
    expect(m.offer!.length).toBeLessThanOrEqual(P.roster.backgroundOffer);
    expect(m.offer![0]).toBe(bg(m));
    expect(top.length).toBeLessThanOrEqual(P.roster.storySkills);
    for (const k of top) expect(m.skills[top[0]!]!.star - m.skills[k]!.star).toBeLessThanOrEqual(P.roster.storyStars);
    if (suits.includes(top[0]!)) best++;
    if (!top.some(k => suits.includes(k))) none++;
  }
  expect(best / 2000).toBeGreaterThan(0.87);
  expect(none / 2000).toBeGreaterThan(0.07);
  expect(none / 2000).toBeLessThan(0.13);
});

it('quirks: about half small, a quarter bigger, a quarter none; a theme has three parts', () => {
  const n = { small: 0, big: 0, none: 0 };
  for (let i = 0; i < 4000; i++) { const q = dealtQuirks(`s:${i}`); n[q ? (q.small ? 'small' : 'big') : 'none']++; if (q) expect(q.like).toHaveLength(3); }
  expect(n.small / 4000).toBeCloseTo(0.5, 1);
  expect(n.big / 4000).toBeCloseTo(0.25, 1);
  expect(dealtTheme('a').split('; ')).toHaveLength(3);
});

it('an old save keeps working: the renamed backgrounds, and a waiting recruit call asked again in the new shape', () => {
  const s = newGame({ seed: 4 }), m = s.roster.mercs[1]!;
  m.traits.find(t => t.kind === 'background')!.name = 'Physician';
  delete m.offer;
  s.ai.requests = [{ id: `recruit:${m.id}`, kind: 'recruit', ref: m.id, week: 1, fallback: {}, known: [], work: { deal: [], n: 0 } } as never];
  mendBackgrounds(s);
  expect(bg(m)).toBe('Healer');
  const r = s.ai.requests.find(x => x.kind === 'recruit' && x.ref === m.id)!;
  expect(r.kind === 'recruit' && r.offer.map(b => b.name)).toEqual(['Healer']);
});

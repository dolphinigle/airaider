// D-1181 (D-1103 points 716-718; docs/design/relics.md section 7): the Reliquary's worker crafts the relic. The Artisan (any unit, one
// place) works at its best skill, or the one the Skill notice names (even a low one); the relic leans to that skill and to one of its
// Types (data SKILL_TYPE_LEANS) at Likely, the Type notice beating it. From the Reliquary's tier 2 a stock relic sacrificed as the
// material gives the crafted relic its value and is consumed; with no crafter it stays. D-1182 (points 719-721): the material's
// carry-over rolls (its value shrinks 5% or 10% half the time; one quality 25%, its Type 20%) replace point 718's Slight leans; a Mining
// Artisan's Baubles is a Material. The relic stores its crafter and material as data; its lore is the AI's alone (none with the AI off).
import { describe, expect, it } from 'vitest';
import { newGame, P, step } from '../src/engine';
import { RELIQUARY, SKILL_NOTICE, TYPE_NOTICE, makeBuilding, workJob } from '../src/engine/base';
import { nextWeekQuest } from '../src/engine/quest';
import { artisanSkill, craftLines, craftPlan, effLevel, madeText, materialOpen, newMerc, newRelic, reliquaryMaterial, reliquaryTicket, shrinkValue, skillQuality, ticketCarryText } from '../src/engine/roster';
import { ALL_SKILLS, JOBS, RELIC_SUBTYPES, SKILL_TYPE_LEANS } from '../src/engine/data';
import { seedRng } from '../src/engine/rng';
import type { GameEvent, GameState, Lean, Merc, Relic, RelicMade, RelicMaterial, RelicReq } from '../src/engine/types';
import { relicPrompt } from '../src/ai/prompts/relic';
import { remember } from '../src/engine/chronicle';

function send(s: GameState, cmd: Parameters<typeof step>[1]): { s: GameState; ev: GameEvent[] } {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error'), JSON.stringify(cmd)).toEqual([]);
  return { s: r.state, ev: r.events };
}
const relic = (id: string, x: Partial<Relic> = {}): Relic => ({ id, name: `Relic ${id}`, type: 'Clothing', star: 3, value: 387, qualities: [{ group: 'Element', value: 'Frost', star: 4 }, { group: 'Skill', value: 'Doctor', star: 2 }], holder: null, text: '', ...x });
/** A game with the Reliquary at `tier`, `m` (made by `skills`) its Artisan, staffed last week. */
function craft(seed: number, skills: Partial<Record<string, number>>, tier: 1 | 2 = 1): { s: GameState; m: Merc } {
  const s = newGame({ seed });
  s.base.buildings[RELIQUARY] = makeBuilding(RELIQUARY, 30);
  const b = s.base.buildings[RELIQUARY]!;
  b.tier = tier;
  for (let t = 2; t <= tier; t++) b.nodes[`t${t}`] = 1;
  const m = newMerc(s, {});
  m.skills = {};
  for (const [k, lv] of Object.entries(skills)) (m.skills as Record<string, unknown>)[k] = { star: 3, level: lv, xp: 0 };
  s.roster.mercs.push(m);
  b.jobs[0]!.workers = [m.id];
  s.base.output[RELIQUARY] = 1;
  s.screen = { name: 'building', id: RELIQUARY, from: 'base' };
  return { s, m };
}

describe('D-1181: the Artisan works at its best skill, or the Skill notice\'s', () => {
  it('the Job is the Artisan, any unit, with no fixed skill', () => {
    expect(JOBS[RELIQUARY]).toMatchObject([{ name: 'Artisan', skill: null, who: 'any', kind: 'worker', bestSkill: true, max: 1 }]);
  });

  it('by default its highest skill, a fighting class too; its work reads as any Job at that skill', () => {
    const { s, m } = craft(3, { Lore: 4, Mining: 9, Athletics: 2 });
    expect(artisanSkill(s, m)).toBe('Mining');
    expect(workJob(s, RELIQUARY, JOBS[RELIQUARY]![0]!, m).skill).toBe('Mining');
    const f = craft(3, { Melee: 12, Cooking: 5 });
    expect(artisanSkill(f.s, f.m)).toBe('Melee');
    expect(skillQuality('Melee')).toBe('Combat');
    expect(skillQuality('Spirit')).toBe('Magic');
    expect(craftPlan(s).skill).toBe('Mining');
    expect(craftLines(s)[0]).toContain(`Mining Lv ${Math.round(effLevel(m, 'Mining') * 10) / 10}`);
  });

  it('the Skill notice names the skill it works at, even a low one (Combat: its best fighting class)', () => {
    const { s, m } = craft(4, { Lore: 2, Mining: 9, Ranged: 6 }, 2);
    s.base.buildings[RELIQUARY]!.nodes[SKILL_NOTICE] = 1;
    const x = send(s, { t: 'relicNotice', notice: 'skill', value: 'Lore' }).s;
    expect(artisanSkill(x, m)).toBe('Lore');
    expect(workJob(x, RELIQUARY, JOBS[RELIQUARY]![0]!, m).skill).toBe('Lore');
    const y = send(x, { t: 'relicNotice', notice: 'skill', value: 'Combat' }).s;
    expect(artisanSkill(y, m)).toBe('Ranged');
  });

  it('a thrall can be the Artisan', () => {
    const { s, m } = craft(5, { Crafting: 6 });
    s.roster.mercs = s.roster.mercs.filter(u => u.id !== m.id);
    m.thrall = true;
    s.roster.thralls.push(m);
    expect(craftPlan(s).artisan?.id).toBe(m.id);
    expect(reliquaryTicket(s)!.made).toMatchObject({ by: m.id, name: m.name, skill: 'Crafting' });
  });
});

describe('D-1181: the relic leans to the crafting skill and its Types', () => {
  it('the Type table covers every skill; Athletics, Leadership and Negotiation have none', () => {
    expect(Object.keys(SKILL_TYPE_LEANS).sort()).toEqual([...ALL_SKILLS].sort());
    expect(SKILL_TYPE_LEANS).toMatchObject({ Melee: ['Metalwork'], Ranged: ['Metalwork', 'Clothing'], Magic: ['Literature', 'Baubles'], Crafting: ['Furniture'], Doctor: ['Baubles', 'Literature'], Athletics: [], Leadership: [], Negotiation: [] });
  });

  it('a Likely Skill lean on its skill and a Likely Type lean on one of its Types, winning over a dealt lean of their kind', () => {
    const { s } = craft(6, { Mining: 9 });
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const t = reliquaryTicket(s)!;
      expect(t.leans.filter(l => l.group === 'Skill')).toEqual([{ group: 'Skill', name: 'Mining', strength: 'likely' }]);
      const ty = t.leans.filter(l => l.kind === 'Type');
      expect(ty).toHaveLength(1);
      expect(ty[0]!.strength).toBe('likely');
      seen.add(ty[0]!.name);
    }
    expect([...seen].sort()).toEqual(['Baubles', 'Metalwork']); // one of the two, at random
  });

  it('a skill with no Type gives no Type lean of its own; the Type notice beats the skill\'s', () => {
    const { s } = craft(7, { Leadership: 9 });
    for (let i = 0; i < 30; i++) expect(reliquaryTicket(s)!.leans.some(l => l.kind === 'Type' && l.strength === 'likely')).toBe(false);
    const c = craft(8, { Smithing: 9 });
    c.s.base.buildings[RELIQUARY]!.nodes[TYPE_NOTICE] = 1;
    const x = send(c.s, { t: 'relicNotice', notice: 'type', value: 'Artwork' }).s;
    const t = reliquaryTicket(x)!;
    expect(t.leans.filter(l => l.kind === 'Type')).toEqual([{ group: 'Trait', kind: 'Type', name: 'Artwork', strength: 'likely' }]);
  });
});

describe('D-1181: the material, from the Reliquary\'s tier 2', () => {
  it('the slot is shut at tier 1, open at tier 2; a held relic must be taken off first', () => {
    const a = craft(9, { Tailoring: 5 }, 1);
    a.s.roster.relics.push(relic('r900'));
    expect(materialOpen(a.s)).toBe(false);
    expect(step(a.s, { t: 'relicMaterial', relic: 'r900' }).events.some(e => e.t === 'error')).toBe(true);
    const b = craft(9, { Tailoring: 5 }, 2);
    b.s.roster.relics.push(relic('r900', { holder: b.m.id, given: 1 }));
    expect(materialOpen(b.s)).toBe(true);
    expect(step(b.s, { t: 'relicMaterial', relic: 'r900' }).events.some(e => e.t === 'error')).toBe(true);
    b.s.roster.relics[0]!.holder = null;
    const x = send(b.s, { t: 'relicMaterial', relic: 'r900' }).s;
    expect(reliquaryMaterial(x)?.id).toBe('r900');
    expect(send(x, { t: 'relicMaterial', relic: null }).s.base.buildings[RELIQUARY]!.material).toBeUndefined();
  });

  it('a crafted week takes its value (shrunk or whole), keeps the material on the ticket, adds no lean of its own and consumes it', () => {
    const { s } = craft(10, { Leadership: 8 }, 2);
    s.roster.relics.push(relic('r901'));
    const x = send(s, { t: 'relicMaterial', relic: 'r901' }).s;
    expect(craftPlan(x).carry).toEqual({ name: 'Relic r901', type: 'Clothing', value: 387, qualities: [{ group: 'Element', value: 'Frost', star: 4 }, { group: 'Skill', value: 'Doctor', star: 2 }] });
    expect(craftLines(x).join('\n')).toContain('may carry from the Relic r901: one of Frost ★★★★ / Doctor ★★ (25%) · its Clothing (20%) · value 387 (may shrink up to 10%)');
    const t = reliquaryTicket(x)!;
    expect([387, 368, 348]).toContain(t.value); // whole, -5%, -10%
    expect(t.made?.material).toMatchObject({ name: 'Relic r901', type: 'Clothing', value: 387 });
    expect(t.leans.every(l => (l.strength as string) !== 'slight')).toBe(true); // D-1182: point 718's Slight leans are gone
    expect(t.text).toContain('from the Relic r901');
    expect(ticketCarryText(t)).toMatch(/^may carry from the Relic r901: .* · value (387 \(kept whole\)|368 \(shrank 5% from 387\)|348 \(shrank 10% from 387\))$/);
    expect(x.roster.relics.some(r => r.id === 'r901')).toBe(false);
    expect(x.base.buildings[RELIQUARY]!.material).toBeUndefined();
    expect(Object.keys(P.tickets.strength)).not.toContain('slight');
  });

  it('with no crafter that week the material stays', () => {
    const { s } = craft(12, { Lore: 5 }, 2);
    s.roster.relics.push(relic('r903'));
    const x = send(s, { t: 'relicMaterial', relic: 'r903' }).s;
    x.base.output[RELIQUARY] = 0;
    nextWeekQuest(x, []);
    expect(reliquaryMaterial(x)?.id).toBe('r903');
  });
});

describe('D-1182: the material\'s carry-over rolls (D-1103 points 719, 721)', () => {
  const N = 4000, near = (x: number, p: number, tol = 0.025) => expect(Math.abs(x / N - p)).toBeLessThan(tol);
  const mat = (x: Partial<RelicMaterial> = {}): RelicMaterial => ({ name: 'Frost Cloak', type: 'Clothing', value: 300, qualities: [{ group: 'Element', value: 'Frost', star: 2 }, { group: 'Skill', value: 'Leadership', star: 1 }], ...x });
  const skillLean = (name: string): Lean => ({ group: 'Skill', name, strength: 'guaranteed' });
  const typeLean = (name: string): Lean => ({ group: 'Trait', kind: 'Type', name, strength: 'guaranteed' });
  const made = (m: RelicMaterial, skill = 'Lore'): RelicMade => ({ by: 'm1', name: 'Ilse Varn', skill, material: m });

  it('the chances are params citing the designer', () => {
    expect(P.relic.carry).toEqual({ shrink: 0.5, shrinkBy: [0.05, 0.1], quality: 0.25, wholeStar: 0.5, type: 0.2 });
  });

  it('value: half the time it shrinks, by 5% or 10% at even odds; it always carries', () => {
    const r = seedRng(21), seen = { 0: 0, 0.05: 0, 0.1: 0 } as Record<number, number>;
    for (let i = 0; i < N; i++) {
      const v = shrinkValue(r, 300);
      seen[v.shrink]!++;
      expect(v.value).toBe(Math.round(300 * (1 - v.shrink)));
    }
    near(seen[0]!, 0.5); near(seen[0.05]!, 0.25); near(seen[0.1]!, 0.25);
  });

  it('the ticket rolls the shrink with the seeded rng (deterministic) and stores it', () => {
    const go = () => { const { s } = craft(31, { Leadership: 8 }, 2); s.roster.relics.push(relic('r910')); const x = send(s, { t: 'relicMaterial', relic: 'r910' }).s; return reliquaryTicket(x)!; };
    const a = go(), b = go();
    expect(a.value).toBe(b.value);
    expect(a.made?.carried?.shrink ?? 0).toBe(b.made?.carried?.shrink ?? 0);
    expect(a.value).toBe(Math.round(387 * (1 - (a.made?.carried?.shrink ?? 0))));
  });

  it('one quality carries 25%, picked among its qualities; it takes the place of the new relic\'s quality of its kind', () => {
    const s = newGame({ seed: 22 });
    let carried = 0, frost = 0, lead = 0;
    for (let i = 0; i < N; i++) {
      const r = newRelic(s, 2, 0, '', [], [], made(mat()));
      const q = r.made?.carried?.quality;
      if (!q) continue;
      carried++;
      if (q.value === 'Frost') frost++; else lead++;
      expect(r.qualities.filter(x => x.group === q.group)).toHaveLength(1); // not added on top: one of its kind
      expect(r.qualities).toContainEqual(q);
      expect(r.qualities.length).toBeLessThanOrEqual(3);
    }
    near(carried, 0.25);
    expect(Math.abs(frost - lead) / carried).toBeLessThan(0.1); // one picked at random, even odds
    s.roster.relics = [];
  });

  it('its star comes over whole or 1/2 star lower, at even odds (never under 1 star)', () => {
    const s = newGame({ seed: 9 });
    let whole = 0, less = 0;
    for (let i = 0; i < N; i++) {
      const q = newRelic(s, 2, 0, '', [], [], made(mat({ qualities: [{ group: 'Style', value: 'Tribal', star: 3 }] }))).made?.carried?.quality;
      if (q) { expect([3, 2.5]).toContain(q.star); if (q.star === 3) whole++; else less++; }
    }
    expect(Math.abs(whole - less) / (whole + less)).toBeLessThan(0.12);
    for (let i = 0; i < 400; i++) {
      const q = newRelic(s, 2, 0, '', [], [], made(mat({ qualities: [{ group: 'Attribute', value: 'STR', star: 1 }] }))).made?.carried?.quality;
      if (q) expect(q.star).toBe(1);
    }
  });

  it('the crafter\'s own Skill quality is never overwritten: a carried Skill takes a free slot or does not carry', () => {
    const s = newGame({ seed: 24 });
    let added = 0, held = 0;
    for (let i = 0; i < N; i++) {
      const r = newRelic(s, 2, 0, '', [skillLean('Mining')], [], made(mat({ qualities: [{ group: 'Skill', value: 'Doctor', star: 3 }] }), 'Mining'));
      expect(r.qualities.some(q => q.group === 'Skill' && q.value === 'Mining')).toBe(true);
      const found = r.qualities.filter(q => q.group !== 'Skill').length, q = r.made?.carried?.quality;
      if (q) { added++; expect(r.qualities).toContainEqual(q); expect(r.qualities).toHaveLength(3); }
      else if (found === 2) held++;
      expect(r.qualities.length).toBeLessThanOrEqual(3);
    }
    expect(added).toBeGreaterThan(0);
    expect(held).toBeGreaterThan(0);
    // the crafter's Skill lean missed (none given): a carried Skill quality takes the Skill quality's place
    let replaced = 0;
    for (let i = 0; i < 800; i++) {
      const r = newRelic(s, 2, 0, '', [], [], made(mat({ qualities: [{ group: 'Skill', value: 'Doctor', star: 3 }] })));
      if (r.made?.carried?.quality) { replaced++; expect(r.qualities.filter(q => q.group === 'Skill')).toEqual([r.made.carried.quality]); }
    }
    expect(replaced).toBeGreaterThan(0);
    // a Skill quality the relic holds by name does not carry twice
    for (let i = 0; i < 400; i++) {
      const r = newRelic(s, 2, 0, '', [skillLean('Mining')], [], made(mat({ qualities: [{ group: 'Skill', value: 'Mining', star: 5 }] }), 'Mining'));
      expect(r.qualities.filter(q => q.group === 'Skill')).toHaveLength(1);
    }
  });

  it('its Type carries 20%, over the crafter\'s Type lean, unless the Type notice names one', () => {
    const s = newGame({ seed: 25 });
    let n = 0;
    for (let i = 0; i < N; i++) {
      const r = newRelic(s, 2, 0, '', [typeLean('Furniture')], [], made(mat()));
      if (r.made?.carried?.type) { n++; expect(r.type).toBe('Clothing'); } else expect(r.type).toBe('Furniture');
    }
    near(n, 0.2);
    for (let i = 0; i < 400; i++) expect(newRelic(s, 2, 0, '', [typeLean('Furniture')], [], made(mat({ noType: true }))).type).toBe('Furniture');
    // the ticket bars it while the Type notice names a Type, and its carry line leaves the Type out
    const c = craft(26, { Lore: 6 }, 2);
    c.s.base.buildings[RELIQUARY]!.nodes[TYPE_NOTICE] = 1;
    c.s.roster.relics.push(relic('r911'));
    let x = send(c.s, { t: 'relicNotice', notice: 'type', value: 'Artwork' }).s;
    x = send(x, { t: 'relicMaterial', relic: 'r911' }).s;
    expect(craftPlan(x).carry?.noType).toBe(true);
    expect(craftLines(x).join('\n')).not.toContain('its Clothing (20%)');
    const t = reliquaryTicket(x)!;
    expect(t.made?.material?.noType).toBe(true);
  });

  it('after the reveal the relic stores what carried; the AI call is told so', () => {
    const s = newGame({ seed: 27 });
    let r: Relic | undefined;
    for (let i = 0; i < 200 && !(r?.made?.carried?.quality && r.made.carried.type); i++) r = newRelic(s, 2, 0, '', [], [], made(mat()));
    expect(r!.made!.carried!.quality).toBeTruthy();
    expect(r!.made!.carried!.type).toBe('Clothing');
    expect(madeText(r!)).toContain('Material: Frost Cloak (carried from the Frost Cloak: ');
    const req = s.ai.requests.find(q => q.id === `relic:${r!.id}`) as RelicReq;
    expect(req.material?.carried).toHaveLength(1);
    expect(req.material?.keptType).toBe(true);
    expect(relicPrompt(req).user).toContain('From the Frost Cloak it kept ');
    expect(relicPrompt(req).user).toContain('Like the Frost Cloak, it is something to wear.');
  });

  it('a Mining Artisan\'s Baubles relic is a Material, with the AI off; the call is given it as its one kind', () => {
    const s = newGame({ seed: 28 });
    const r = newRelic(s, 2, 0, '', [typeLean('Baubles')], [], { by: 'm1', name: 'Ilse Varn', skill: 'Mining' });
    expect(r.subtype).toBe('Material');
    expect(r.name.endsWith('Material')).toBe(true);
    expect((s.ai.requests.find(q => q.id === `relic:${r.id}`) as RelicReq).kinds).toEqual(['material']);
    expect(RELIC_SUBTYPES.Baubles).toContain('Material');
    const o = newRelic(s, 2, 0, '', [typeLean('Metalwork')], [], { by: 'm1', name: 'Ilse Varn', skill: 'Mining' });
    expect(RELIC_SUBTYPES.Metalwork).toContain(o.subtype);
  });
});

describe('D-1181: "Made by" and the lore', () => {
  it('the relic stores its crafter and material; with the AI off it has no lore, only the facts', () => {
    const { s, m } = craft(13, { Artistry: 7 }, 2);
    s.roster.relics.push(relic('r904'));
    let x = send(s, { t: 'relicMaterial', relic: 'r904' }).s;
    const t = reliquaryTicket(x)!;
    x.roster.tickets.push(t);
    x.screen = { name: 'unknowns', from: 'base' };
    x = send(x, { t: 'reveal', ticket: t.id }).s;
    const r = x.roster.relics.at(-1)!;
    expect(r.made).toMatchObject({ by: m.id, name: m.name, skill: 'Artistry', material: { name: 'Relic r904', type: 'Clothing', value: 387 } });
    expect(r.text).toBe('');
    expect(r.value).toBe(t.value); // D-1182: the ticket's value, the material's whole or shrunk
  });

  it('the relic call is given the crafter, one of its memories and the material, and asks the piece\'s art text', () => {
    const { s, m } = craft(14, { Artistry: 7 }, 2);
    remember(s, { kind: 'first', people: [{ id: m.id, role: 'who' }], about: { ref: 'win' }, rarity: 12 });
    s.roster.relics.push(relic('r905', { name: 'Frost Cloak' }));
    let x = send(s, { t: 'relicMaterial', relic: 'r905' }).s;
    const t = reliquaryTicket(x)!;
    x.roster.tickets.push(t);
    x.screen = { name: 'unknowns', from: 'base' };
    x = send(x, { t: 'reveal', ticket: t.id }).s;
    const r = x.roster.relics.at(-1)!, req = x.ai.requests.find(q => q.id === `relic:${r.id}`)!;
    expect(req).toMatchObject({ kind: 'relic', maker: m.name, material: { name: 'Frost Cloak', type: 'clothing' }, found: '' });
    expect((req as { memory?: string }).memory).toBeTruthy();
    expect((req as { memory?: string }).memory).not.toMatch(/\d/);
    const p = relicPrompt(req as never).user;
    expect(p).toContain(`A relic ${m.name} made`);
    expect(p).toContain('given up for it: Frost Cloak');
    expect(p).toContain('work of art');
    // a found relic's prompt is unchanged
    expect(relicPrompt({ ...req, maker: undefined, memory: undefined, material: undefined, found: 'a bundle' } as never).user).toContain('A relic the company found');
  });
});

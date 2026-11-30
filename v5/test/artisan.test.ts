// D-1181 (D-1103 points 716-718; docs/design/relics.md section 7): the Reliquary's worker crafts the relic. The Artisan (any unit, one
// place) works at its best skill, or the one the Skill notice names (even a low one); the relic leans to that skill and to one of its
// Types (data SKILL_TYPE_LEANS) at Likely, the Type notice beating it. From the Reliquary's tier 2 a stock relic sacrificed as the
// material gives the crafted relic its value and two Slight (20%) leans (its Type, its best-starred quality) and is consumed; with no
// crafter it stays. The relic stores its crafter and material as data; its lore is the AI's alone (none with the AI off).
import { describe, expect, it } from 'vitest';
import { newGame, P, step } from '../src/engine';
import { RELIQUARY, SKILL_NOTICE, TYPE_NOTICE, makeBuilding, workJob } from '../src/engine/base';
import { nextWeekQuest } from '../src/engine/quest';
import { artisanSkill, craftLines, craftPlan, effLevel, materialOpen, newMerc, reliquaryMaterial, reliquaryTicket, skillQuality } from '../src/engine/roster';
import { ALL_SKILLS, JOBS, SKILL_TYPE_LEANS, STRENGTH_GLYPH } from '../src/engine/data';
import type { GameEvent, GameState, Merc, Relic } from '../src/engine/types';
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

  it('a crafted week takes its value (so its Value stars), adds its two Slight leans and consumes it', () => {
    const { s } = craft(10, { Leadership: 8 }, 2); // Leadership leans no Type, so the material's Type lean stays
    s.roster.relics.push(relic('r901'));
    const x = send(s, { t: 'relicMaterial', relic: 'r901' }).s;
    expect(craftPlan(x).leans.filter(l => l.from === 'material')).toEqual([
      { group: 'Trait', kind: 'Type', name: 'Clothing', strength: 'slight', from: 'material' },
      { group: 'Element', name: 'Frost', star: 4, strength: 'slight', from: 'material' },
    ]);
    const t = reliquaryTicket(x)!;
    expect(t.value).toBe(387);
    expect(t.made?.material).toEqual({ name: 'Relic r901', type: 'Clothing' });
    expect(t.text).toContain('from the Relic r901');
    expect(x.roster.relics.some(r => r.id === 'r901')).toBe(false);
    expect(x.base.buildings[RELIQUARY]!.material).toBeUndefined();
    const mine = t.leans.filter(l => l.from === 'material');
    expect(mine.every(l => l.strength === 'slight')).toBe(true);
    expect(mine.some(l => l.kind === 'Type' && l.name === 'Clothing')).toBe(true);
    expect(P.tickets.strength.slight).toBe(0.2);
    expect(STRENGTH_GLYPH.slight).toBeTruthy();
  });

  it('a weaker lean gives way: the crafter\'s Type beats the material\'s, its Skill quality the material\'s Skill', () => {
    const { s } = craft(11, { Smithing: 8 }, 2);
    s.roster.relics.push(relic('r902', { qualities: [{ group: 'Skill', value: 'Doctor', star: 5 }, { group: 'Style', value: 'Tribal', star: 2 }] }));
    const x = send(s, { t: 'relicMaterial', relic: 'r902' }).s;
    const mine = craftPlan(x).leans.filter(l => l.from === 'material');
    expect(mine).toEqual([{ group: 'Style', name: 'Tribal', star: 2, strength: 'slight', from: 'material' }]); // the best-starred quality whose kind is free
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
    expect(r.made).toEqual({ by: m.id, name: m.name, skill: 'Artistry', material: { name: 'Relic r904', type: 'Clothing' } });
    expect(r.text).toBe('');
    expect(r.value).toBe(387);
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

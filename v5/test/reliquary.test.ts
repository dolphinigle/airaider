// D-1179 (docs/design/relics.md): the Reliquary, the Inn for relics. Its Artisan (D-1181, was the Relic Hunter: any unit, at its best skill; test/artisan.test.ts) deals one lowest-Value relic Unknown a
// staffed week, its rarity rising with the Reliquary's Effectiveness (the Inn's rule on the loot table's relic row); its Type and Skill
// notices lean its own tickets at Likely. Building it opens the Relic menu: every merc holds at most one relic, every thrall from the
// Reliquary's tier 2; a relic given works from the next week; another Type than the unit wants works at half. No building, room or cell
// holds a relic (the Relic slots research, the slots, their wants and relicMod are gone). (Replaces slots.test.ts and room-wants.test.ts.)
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import { RELIQUARY, SKILL_NOTICE, TYPE_NOTICE, canHoldRelic, makeBuilding, relicMorale, relicOf, relicWorks, syncWorn, treeOf } from '../src/engine/base';
import { nextWeekQuest } from '../src/engine/quest';
import {
  attrTenths, meanTicketStar, newMerc, newRelic, noticeLeans, relicFor, relicPower, relicsFor, reliquaryTicket, roomEffect, roomSkillTenths, skillLevel, ticketIr, typeFit, valueBonus, valueStar, wrongTypeText,
} from '../src/engine/roster';
import { BUILDINGS, JOBS, LEDGER, RESEARCH_NODES } from '../src/engine/data';
import type { GameEvent, GameState, Relic } from '../src/engine/types';
import { HABITS, autoPick } from '../src/cli/policy';
import { buildingModParts } from '../src/engine/base/rules';

function send(s: GameState, cmd: Parameters<typeof step>[1]): { s: GameState; ev: GameEvent[] } {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error'), JSON.stringify(cmd)).toEqual([]);
  return { s: r.state, ev: r.events };
}
const relic = (id: string, type: Relic['type'], x: Partial<Relic> = {}): Relic => ({ id, name: `Relic ${id}`, type, star: 3, value: 100, qualities: [], holder: null, text: '', ...x });
/** A game with the Reliquary standing at `tier` (its nodes bought as a test needs). */
function withReliquary(seed: number, tier: 1 | 2 | 3 | 4 = 1): GameState {
  const s = newGame({ seed });
  s.base.buildings[RELIQUARY] = makeBuilding(RELIQUARY, 30);
  s.base.buildings[RELIQUARY]!.tier = tier;
  for (let t = 2; t <= tier; t++) s.base.buildings[RELIQUARY]!.nodes[`t${t}`] = 1;
  s.screen = { name: 'relics', from: 'base' };
  return s;
}

describe('D-1179: the Reliquary building', () => {
  it('a tier-1 building: one Artisan (D-1181: any unit, at its best skill), the toggles Polishing Balm / Blessed Wash / Curio Cabinets, the Type (T1) and Skill (T2) notices, researched near the Inn', () => {
    expect(BUILDINGS[RELIQUARY]).toBeDefined();
    const j = JOBS[RELIQUARY]!;
    expect(j.map(x => [x.name, x.skill, x.max, x.who, x.bestSkill])).toEqual([['Artisan', null, 1, 'any', true]]);
    const toggles = LEDGER.toggles.filter(x => x.building === RELIQUARY).map(x => [x.label, x.tier, x.good]);
    expect(toggles).toEqual([['Polishing Balm', 2, 'salve'], ['Blessed Wash', 3, 'holy water'], ['Curio Cabinets', 4, 'luxury furniture']]);
    const tree = treeOf(RELIQUARY);
    expect(tree.find(n => n.id === TYPE_NOTICE)?.tier).toBe(1);
    expect(tree.find(n => n.id === SKILL_NOTICE)?.tier).toBe(2);
    expect(tree.some(n => /Style|Sharp|Exact/.test(n.id))).toBe(false);
    expect(RESEARCH_NODES[RELIQUARY]).toBeDefined();
  });

  it('a staffed week deals one relic Unknown, value 0 (0 Value stars), from the Reliquary; an unstaffed one none', () => {
    const s = withReliquary(4);
    expect(reliquaryTicket(s)).toBeNull(); // nobody worked it last week
    s.base.output[RELIQUARY] = 1;
    const t = reliquaryTicket(s)!;
    expect(t.kind).toBe('relic');
    expect(t.from).toBe('reliquary');
    expect(t.value).toBe(0);
    expect(valueStar(t.value!)).toBe(0);
    const n = s.roster.tickets.length, ev: GameEvent[] = [];
    nextWeekQuest(s, ev);
    expect(s.roster.tickets.length).toBe(n + 1);
    expect(s.roster.tickets.at(-1)!.from).toBe('reliquary');
    expect(ev.some(e => e.text.startsWith('The Reliquary'))).toBe(true);
  });

  it('its Effectiveness raises the ticket\'s rarity only: the Inn\'s rule (ticketIr) on the loot table\'s relic row', () => {
    expect(meanTicketStar('relic', 2)).toBeGreaterThan(meanTicketStar('relic', 0.5));
    expect(meanTicketStar('relic', 0.5)).toBeGreaterThan(meanTicketStar('relic', 0));
    const s = withReliquary(4);
    s.base.wp[RELIQUARY] = { wp: 10, eff: 1, w: 10 } as never;
    const lo = ticketIr(s, RELIQUARY);
    s.base.wp[RELIQUARY] = { wp: 20, eff: 2, w: 10 } as never; // the same staff at twice the Effectiveness
    expect(ticketIr(s, RELIQUARY)).toBeCloseTo(2 * lo);
    expect(lo).toBeCloseTo(P.roster.ticketIrPerWp * 10);
  });

  it('the Type and Skill notices lean every Reliquary ticket at Likely (80%), free, and win over a dealt lean of their kind', () => {
    const s = withReliquary(6, 2);
    const b = s.base.buildings[RELIQUARY]!;
    b.nodes[TYPE_NOTICE] = 1; b.nodes[SKILL_NOTICE] = 1;
    b.jobs[0]!.workers = [s.roster.mercs[0]!.id]; // the Artisan, crafting at the Skill notice's Cooking
    s.base.output[RELIQUARY] = 1;
    s.screen = { name: 'building', id: RELIQUARY, from: 'base' };
    let x = send(s, { t: 'relicNotice', notice: 'skill', value: 'Cooking' }).s;
    x = send(x, { t: 'relicNotice', notice: 'type', value: 'Literature' }).s; // D-1182 (point 724): one of Cooking's Types (Recipes)
    expect(noticeLeans(x)).toEqual([{ group: 'Skill', name: 'Cooking', strength: 'likely' }]); // the Type notice narrows the crafter's subtype lean
    expect(P.tickets.strength[P.relic.noticeStrength]).toBe(0.8);
    let lit = 0, cook = 0;
    for (let i = 0; i < 200; i++) {
      const t = reliquaryTicket(x)!;
      expect(t.leans.filter(l => l.kind === 'Type')).toEqual([{ group: 'Trait', kind: 'Type', name: 'Literature', subtype: 'Recipes', strength: 'likely' }]);
      expect(t.leans.filter(l => l.group === 'Skill')).toHaveLength(1);
      const r = newRelic(x, t.star, t.value!, t.text, t.leans);
      if (r.type === 'Literature') lit++;
      if (r.qualities.some(q => q.group === 'Skill' && q.value === 'Cooking')) cook++;
    }
    expect(lit / 200).toBeGreaterThan(0.72);
    expect(cook / 200).toBeGreaterThan(0.72);
    // the notices lean the Reliquary's own tickets only: a quest's relic ticket carries none of them
    expect(newGame({ seed: 6 }).roster.tickets.length).toBe(0);
  });
});

describe('D-1179: the Relic menu and the one relic a unit holds', () => {
  it('before the Reliquary nobody holds a relic and the menu is shut; built, every merc can hold one, thralls from its tier 2', () => {
    const s0 = newGame({ seed: 2 });
    expect(canHoldRelic(s0, s0.roster.mercs[0]!.id)).toBe(false);
    expect(choices({ ...s0, phase: 'plan', screen: { name: 'base' } }).some(c => c.cmd.t === 'open' && c.cmd.screen === 'relics')).toBe(false);
    const s = withReliquary(2, 1), t = newMerc(s, { thrall: true });
    s.roster.thralls.push(t);
    s.roster.relics.push(relic('r900', t.relicType));
    expect(canHoldRelic(s, s.roster.mercs[0]!.id)).toBe(true);
    expect(canHoldRelic(s, t.id)).toBe(false);
    expect(step(s, { t: 'giveRelic', relic: 'r900', unit: t.id }).events.some(e => e.t === 'error')).toBe(true);
    s.base.buildings[RELIQUARY]!.tier = 2; s.base.buildings[RELIQUARY]!.nodes.t2 = 1;
    expect(canHoldRelic(s, t.id)).toBe(true);
    s.screen = { name: 'relics', id: t.id, from: 'base' };
    expect(send(s, { t: 'giveRelic', relic: 'r900', unit: t.id }).s.roster.relics[0]!.holder).toBe(t.id);
  });

  it('every unit wants one Type: a merc one of the six, a thrall Metalwork, Clothing or Furniture', () => {
    const s = newGame({ seed: 11 });
    for (let i = 0; i < 40; i++) {
      expect(P.slots.wantTypes.merc).toContain(newMerc(s).relicType);
      expect(['Metalwork', 'Clothing', 'Furniture']).toContain(newMerc(s, { thrall: true }).relicType);
    }
  });

  it('a relic given works from the next week (its effect, Morale and Prestige); taking it off stops it at once; any change costs the week', () => {
    let s = withReliquary(9);
    const m = s.roster.mercs[0]!;
    m.skills.Cooking = { star: 2, level: 3, xp: 0 };
    s.roster.relics.push(relic('r910', m.relicType, { qualities: [{ group: 'Skill', value: 'Cooking', star: 2 }, { group: 'Attribute', value: 'DEX', star: 2 }] }));
    const lv = skillLevel(m, 'Cooking'), dex = attrTenths(m, 'DEX');
    s.screen = { name: 'relics', id: m.id, from: 'base' };
    const give = choices(s).find(c => c.cmd.t === 'giveRelic' && c.cmd.relic === 'r910')!;
    expect(give.label).toMatch(new RegExp(`works from week ${s.week + 1}`));
    s = send(s, give.cmd).s;
    const r = s.roster.relics[0]!;
    expect([r.holder, r.given]).toEqual([m.id, s.week]);
    expect(relicWorks(s, r)).toBe(false);
    expect(s.roster.mercs[0]!.worn).toBeUndefined();
    expect(relicMorale(s, s.roster.mercs[0]!)).toBe(0);
    expect(relicFor(s, m, r).works).toBe(s.week + 1);
    // the next week: it works
    s = { ...s, week: s.week + 1 };
    syncWorn(s);
    const n = s.roster.mercs[0]!;
    expect(relicWorks(s, r)).toBe(true);
    expect(n.worn?.relic).toBe('r910');
    expect(skillLevel(n, 'Cooking')).toBeCloseTo(lv + Math.round(roomSkillTenths(2, n.level) * valueBonus(r)) / 10);
    expect(attrTenths(n, 'DEX')).toBe(dex + Math.round(2 * P.slots.attrPerStarTenths * valueBonus(r)));
    expect(relicMorale(s, n)).toBeCloseTo(r.star * P.morale.roomRelicPerPoint * valueBonus(r));
    // taken off: it stops at once
    s.screen = { name: 'relics', from: 'base' };
    s = send(s, { t: 'takeRelic', relic: 'r910' }).s;
    expect(s.roster.relics[0]!.holder).toBeNull();
    expect(s.roster.mercs[0]!.worn).toBeUndefined();
    expect(skillLevel(s.roster.mercs[0]!, 'Cooking')).toBeCloseTo(lv);
  });

  it('a relic of another Type than the unit wants gives the whole effect x 0.5, shown plainly', () => {
    const s = withReliquary(9), m = s.roster.mercs[0]!;
    const other = P.slots.wantTypes.merc.find(t => t !== m.relicType) as Relic['type'];
    const q = { qualities: [{ group: 'Attribute' as const, value: 'STR', star: 4 }, { group: 'Skill' as const, value: 'Combat', star: 4 }] };
    const right = relic('r920', m.relicType, q), wrong = relic('r921', other, q);
    expect(typeFit(m, right)).toBe(1);
    expect(typeFit(m, wrong)).toBe(P.slots.wrongType);
    expect(P.slots.wrongType).toBe(0.5);
    const a = roomEffect(right, m.level, 1), b = roomEffect(wrong, m.level, typeFit(m, wrong));
    expect(b.attrs.STR).toBe(Math.round(4 * P.slots.attrPerStarTenths * valueBonus(wrong) * 0.5));
    expect(b.fight?.Melee).toBeCloseTo((a.fight?.Melee ?? 0) * 0.5, 9);
    expect(relicPower(m, wrong)).toBeCloseTo(relicPower(m, right) / 2, 1);
    const f = relicFor(s, m, wrong);
    expect(f.wrong).toBe(true);
    expect(wrongTypeText(f)).toBe('Wrong Type: half effect');
    expect(relicFor(s, m, right).wrong).toBe(false);
  });

  it('picking a unit sorts the stock by the effect each relic would give it; a give over its own swaps it back to the stock', () => {
    let s = withReliquary(3);
    const m = s.roster.mercs[0]!;
    s.roster.relics.push(relic('r930', m.relicType, { star: 1 }), relic('r931', m.relicType, { star: 4 }), relic('r932', m.relicType, { star: 2 }));
    expect(relicsFor(s, m).map(f => f.relic.id)).toEqual(['r931', 'r932', 'r930']);
    s.screen = { name: 'relics', id: m.id, from: 'base' };
    expect(choices(s).filter(c => c.cmd.t === 'giveRelic').map(c => (c.cmd as { relic: string }).relic)).toEqual(['r931', 'r932', 'r930']);
    s = send(s, { t: 'giveRelic', relic: 'r930', unit: m.id }).s;
    s = send(s, { t: 'giveRelic', relic: 'r931', unit: m.id }).s;
    expect(relicOf(s, m.id)?.id).toBe('r931');
    expect(s.roster.relics.find(r => r.id === 'r930')!.holder).toBeNull();
  });

  it('a unit that leaves drops its relic back into the stock', () => {
    let s = withReliquary(5);
    const m = s.roster.mercs[2]!;
    s.roster.relics.push(relic('r940', m.relicType));
    s.screen = { name: 'relics', id: m.id, from: 'base' };
    s = send(s, { t: 'giveRelic', relic: 'r940', unit: m.id }).s;
    s.screen = { name: 'merc', id: m.id, from: 'roster' };
    s = send(s, { t: 'dismiss', unit: m.id }).s;
    expect(s.roster.relics.find(r => r.id === 'r940')!.holder).toBeNull();
  });
});

describe('D-1179: no building, room or cell holds a relic', () => {
  it('no Relic slots research, no housing relic node, no relic on a building\'s Effectiveness, no slot fields', () => {
    expect(treeOf('Dormitory').some(n => n.id === 'relic' || /relic/i.test(n.label))).toBe(false);
    expect(treeOf('Prison').some(n => n.id === 'relic' || /relic/i.test(n.label))).toBe(false);
    const s = newGame({ seed: 1 });
    s.base.buildings['Work Yard']!.tier = 2;
    s.screen = { name: 'research', from: 'base' };
    expect(choices(s).some(c => /Relic slots/.test(c.label))).toBe(false);
    const b = s.base.buildings['Work Yard']!;
    expect(Object.keys(b)).not.toContain('relicWants');
    expect(Object.keys(b)).not.toContain('relicAsk');
    expect(Object.keys(s.base)).not.toContain('relicSlots');
    expect(buildingModParts(s, b, {}, 0).map(x => x.label)).not.toContain('Relic');
    expect(Object.keys(s.roster.mercs[0]!)).not.toContain('wants');
    expect(Object.keys(s.roster.mercs[0]!)).not.toContain('roomAsk');
  });
});

describe('D-1179: the auto-player and the Relic menu', () => {
  const play = (s: GameState, until: (x: GameState) => boolean): GameState => {
    s = step(s, { t: 'skipQuest' }).state; // to the base
    for (let i = 0; i < 400 && s.phase === 'plan' && !until(s); i++) s = step(s, autoPick(s, choices(s))!.cmd).state;
    return s;
  };
  it('gives a unit with no relic its best one, preferring the right Type', () => {
    let s = withReliquary(7);
    const m = s.roster.mercs[0]!, other = P.slots.wantTypes.merc.find(t => t !== m.relicType) as Relic['type'];
    for (const u of s.roster.mercs.slice(1)) s.roster.relics.push(relic(`r9${u.id.slice(1)}`, u.relicType, { holder: u.id, given: 0, star: 5 }));
    s.roster.relics.push(relic('r950', other, { star: 3 }), relic('r951', m.relicType, { star: 3 }));
    s.screen = { name: 'board' };
    s = play(s, x => !!relicOf(x, m.id));
    expect(relicOf(s, m.id)?.id).toBe('r951');
  });
  it('never swaps for a small gain (a swap costs the unit its relic for a week)', () => {
    let s = withReliquary(7);
    const m = s.roster.mercs[0]!;
    for (const u of s.roster.mercs) s.roster.relics.push(relic(`r8${u.id.slice(1)}`, u.relicType, { holder: u.id, given: 0, star: 3 }));
    s.roster.relics.push(relic('r960', m.relicType, { star: 4 }));
    expect(relicPower(m, s.roster.relics.at(-1)!) - relicPower(m, relicOf(s, m.id)!)).toBeLessThan(HABITS.swapGain);
    s.screen = { name: 'board' };
    s = play(s, () => false);
    expect(s.roster.relics.find(r => r.id === 'r960')!.holder).toBeNull();
    expect(relicOf(s, m.id)?.id).toBe(`r8${m.id.slice(1)}`);
  });
});

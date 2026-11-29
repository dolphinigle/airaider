// D-0427, D-0802, D-0803, D-1096 (docs/design/relics.md, forge.md): Materials and the Forge: the Material's roll (its value from the
// ticket, its qualities and traits from the ticket's roll), the gate (no Material without the Forge), Craftsmanship from the Forger's
// skill by the star cap, the Type pick's cut, the 5% extra quality, re-forging, the week's making (never at a click), determinism, the
// screen, the slot score (the average effective stars), Value's bonus and the price.
import { describe, expect, it } from 'vitest';
import { forgeBuilding } from './unlock-helpers';
import { aiRequests, choices, newGame, P, step } from '../src/engine';
import { RELIC_NODE, buildingRelicMod, isForgeUpgrade, makeBuilding, relicMod, slotFits, slotWants, treeOf } from '../src/engine/base';
import { makeBoard } from '../src/engine/quest';
import {
  craftOf, dealMaterialLeans, draftRelic, effStar, firstDraft, forgeLines, forgeNote, forgePreview, forgeUpgradeShare, forgeWeek, forgedValue, lastForged, marketPrice, newMaterial, newTicket, outsideValue,
  reforgeDraft, drawKind, sellables, skillLeans, slotScore, thingPrice, ticketKinds, ticketValue, typeLeans, valueBonus, valueRow, valueStar,
} from '../src/engine/roster';
import { FOUND_GROUPS, QUALITY_VALUES, RELIC_SKILLS, RELIC_TRAITS, RELIC_TYPES, TYPE_SKILLS } from '../src/engine/data';
import type { AiRequest, ForgeDraft, GameEvent, GameState, LeanResult, Material, Relic, Strength, Want } from '../src/engine/types';
import { materialLead, materialName, materialRequest } from '../src/engine/text';
import { materialPrompt } from '../src/ai/prompts/material';
import { easyReward, unitTicketValue } from '../src/engine/loot';
import { questDrops } from '../src/engine/quest/board';

/** D-0466: a Material's Type lean and Skill lean. */
const T = (name: string, strength: Strength = 'guaranteed'): LeanResult => ({ group: 'Trait', kind: 'Type', name, strength, hit: true });
const K = (name: string, strength: Strength = 'guaranteed'): LeanResult => ({ group: 'Skill', name, strength, hit: true });
/** A planning game with the Forge, on the Forge's screen, holding one Material; the first merc is its Forger. */
function forgeGame(seed = 1, mat: Partial<Material> = {}): { s: GameState; g: Material } {
  const s = newGame({ seed });
  s.base.buildings.Forge = forgeBuilding(9);
  s.gold = 500;
  const g = { ...newMaterial(s, 3, 400, 'Unidentified material ★★★: a strange bundle'), ...mat };
  s.roster.materials.push(g);
  staff(s, s.roster.mercs[0]!.id);
  s.screen = { name: 'forge', from: 'base' };
  return { s, g };
}
/** Put a unit on the Forge's one Forger place (off any other Job). */
function staff(s: GameState, unit: string | null): void {
  for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(x => x !== unit);
  s.base.buildings.Forge!.jobs[0]!.workers = unit ? [unit] : [];
}
/** Every merc's skills for every Type's skill set at a BASE level (the forge reads the roster's best). */
function skillAll(s: GameState, level: number): void {
  for (const m of s.roster.mercs) for (const k of new Set(Object.values(TYPE_SKILLS).flat())) m.skills[k] = { star: 5, level, xp: 0 };
}
function send(s: GameState, cmd: Parameters<typeof step>[1]): { s: GameState; ev: GameEvent[] } {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error'), JSON.stringify(cmd)).toEqual([]);
  return { s: r.state, ev: r.events };
}
/** End week with no quest from the base (the week resolves at once: the report). */
function endWeek(s: GameState): { s: GameState; ev: GameEvent[] } {
  const a: GameState = { ...JSON.parse(JSON.stringify(s)), screen: { name: 'base' } };
  a.quest.plan = { quest: null, squad: [] };
  return send(a, { t: 'endWeek' });
}
const go = (s: GameState, ...cmds: Parameters<typeof step>[1][]): GameState => { for (const c of cmds) s = send(s, c).s; return s; };
/** The Forge's week on a copy (forgeWeek, the resolution's step 3c): the order `d` on the Forge, its Forger worked it. */
function forgeIt(s: GameState, d: ForgeDraft): { s: GameState; ev: GameEvent[]; lines: string[] } {
  const a: GameState = JSON.parse(JSON.stringify(s)), ev: GameEvent[] = [];
  a.roster.draft = d;
  const m = s.base.buildings.Forge!.jobs[0]!.workers[0]!;
  const lines = forgeWeek(a, [{ unit: m, building: 'Forge', job: 'Forger', wp: 1, made: {} }], ev);
  return { s: a, ev, lines };
}

describe('relics.md section 1: the Material', () => {
  const s0 = newGame({ seed: 3 });
  const mats = Array.from({ length: 300 }, (_, i) => { const star = 1 + (i % 9) * 0.5; return newMaterial(s0, star, 10 * i, 'x', dealMaterialLeans(s0.rng, star, 5)); });
  it('1-2 found qualities (Element, Style, Attribute, one a group) and one Skill quality, 0-2 traits; its star is the ticket\'s; no level', () => {
    const groups = new Set<string>(), traits = new Set<number>();
    mats.forEach((g, i) => {
      const found = g.qualities.filter(q => q.group !== 'Skill'), skill = g.qualities.filter(q => q.group === 'Skill');
      expect(found.length).toBeGreaterThanOrEqual(1); expect(found.length).toBeLessThanOrEqual(2);
      expect(skill).toHaveLength(1);
      expect(RELIC_SKILLS).toContain(skill[0]!.value);
      expect(new Set(found.map(q => q.group)).size).toBe(found.length);
      for (const q of found) { expect(FOUND_GROUPS as readonly string[]).toContain(q.group); groups.add(q.group); }
      for (const q of g.qualities) { expect(q.star).toBeGreaterThanOrEqual(1); expect(q.star).toBeLessThanOrEqual(5); }
      expect(g.traits.length).toBeLessThanOrEqual(2); traits.add(g.traits.length);
      for (const t of g.traits) expect(RELIC_TRAITS as readonly string[]).toContain(t);
      expect(g.star).toBe(1 + (i % 9) * 0.5); // its rarity: the ticket's star, no ladder
      expect(g.value).toBe(10 * i);
      expect('level' in g).toBe(false);
      // a Skill lean that applied names its Skill quality; a starred found-quality lean that applied is a floor
      const sk = g.leans.find(l => l.group === 'Skill' && l.hit);
      if (sk) expect(skill[0]!.value).toBe(sk.name);
      for (const l of g.leans.filter(x => x.star != null && x.hit && x.group !== 'Skill')) expect(g.qualities.find(q => q.group === l.group && q.value === l.name)!.star).toBeGreaterThanOrEqual(l.star!);
      for (const t of typeLeans(g)) expect(RELIC_TYPES as readonly string[]).toContain(t.name);
    });
    expect([...groups].sort()).toEqual(['Attribute', 'Element', 'Style']);
    expect([...traits].sort()).toEqual([0, 1, 2]);
  });
  it('a material Unknown reveals to a Material that keeps its line and carries its ticket\'s value (D-1096 point 28)', () => {
    const { s } = forgeGame(2);
    s.screen = { name: 'unknowns', from: 'base' };
    const t = newTicket(s, 'material', 2, 7, 'quest');
    expect(t.value).toBe(outsideValue(7)); // a ticket outside the loot: an easy quest's loot half at its level (Claude's)
    t.value = 321; // the loot sets its budget
    s.roster.tickets.push(t);
    const r = send(s, { t: 'reveal', ticket: t.id });
    const g = r.s.roster.materials.at(-1)!;
    expect(g.text).toBe(t.text);
    expect(g.value).toBe(321);
    expect(g.star).toBe(2);
  });
  it('the Value star: whole stars by the rows (P.relic.valueRows: the easy reward at Lv 1, 6, 11, 16; a nightmare quest\'s gold at Lv 21)', () => {
    const rows = P.relic.valueRows;
    expect(rows).toHaveLength(5);
    expect(rows.slice(0, 4)).toEqual([1, 6, 11, 16].map(easyReward)); // the same source as P.loot.easyReward (both written by the paper)
    for (let k = 1; k < rows.length; k++) expect(rows[k]!).toBeGreaterThan(rows[k - 1]!);
    expect(valueStar(0)).toBe(1);
    for (let k = 2; k <= 5; k++) { expect(valueStar(rows[k - 1]!)).toBe(k); expect(valueStar(rows[k - 1]! - 1)).toBe(k - 1); expect(valueRow(k)).toBe(rows[k - 1]); }
    expect(valueStar(1e9)).toBe(5);
  });
  it('the price (relics.md section 5): the star line + the value; the Market buys a relic, a Material or a Material Unknown at the half', () => {
    const { s, g } = forgeGame(3, { traits: [] }); // no trait (a trait moves the sale price; the dealt traits are dice)
    expect(thingPrice(g)).toBe(unitTicketValue(g.star) + g.value);
    const sm = sellables(s).find(x => x.id === g.id)!;
    expect(sm.price).toBe(Math.round(thingPrice(g) * P.captives.marketCut));
    const t = newTicket(s, 'material', 2, 5, 'quest');
    t.value = 200;
    expect(ticketValue(t)).toBe(unitTicketValue(2) + 200);
    s.roster.tickets.push(t);
    expect(sellables(s).find(x => x.id === t.id)!.price).toBe(Math.round(ticketValue(t) * P.captives.marketCut));
    expect(marketPrice({ star: 1, value: 100, traits: ['Heirloom'] })).toBe(Math.round((unitTicketValue(1) + 100) * P.forge.traits.Heirloom!.sell! * P.captives.marketCut));
  });
});

describe('D-0427: no Material before the forge stands, no relic Unknown ever', () => {
  it('without a Smithy the dealt kinds hold no material, and no board drop, Market ware or free Unknown is one', () => {
    const s = newGame({ seed: 5 });
    expect(ticketKinds(s)).toEqual(['recruit']); // D-0428: no captive before the pens either
    s.base.buildings.Market = makeBuilding('Market', 9);
    for (let i = 0; i < 40; i++) {
      // D-1138: the Market sells goods only (no Unknowns)
      for (const q of makeBoard(s)) for (const d of questDrops(q)) if (d.kind === 'ticket') expect(d.ticket.kind).not.toBe('material');
    }
    s.base.buildings.Smithy = makeBuilding('Smithy', 10);
    expect(ticketKinds(s)).toEqual(['recruit']); // D-0802, D-0803: the Smithy has nothing to do with the forge
    s.base.buildings.Forge = forgeBuilding(12);
    expect(ticketKinds(s)).toEqual(['recruit', 'material']);
    s.base.buildings.Prison = makeBuilding('Prison', 11); // D-0428, D-1063: the pens (the Prison's) open captive Unknowns
    expect(ticketKinds(s)).toEqual(['recruit', 'captive', 'material']);
    const kinds = new Set<string>();
    for (let i = 0; i < 3000; i++) kinds.add(drawKind(s)); // D-1138: the stall sells no Unknowns now; the free Unknown's kind draw
    expect(kinds.has('material')).toBe(true);
    expect(kinds.has('relic' as never)).toBe(false);
  });
});

describe('relics.md section 2: Craftsmanship from the Forger, the Type pick\'s cut', () => {
  it('D-1172: a Type the Material leans to is free (no cut); any other Type cuts 10%', () => {
    const { s, g } = forgeGame(4, { leans: [T('Metalwork', 'probably')] });
    skillAll(s, 13);
    const lean = forgePreview(s, { ...firstDraft(g)!, type: 'Metalwork' })!, other = RELIC_TYPES.find(t => t !== 'Metalwork')!;
    expect(lean).toMatchObject({ picks: 0, value: forgedValue(g.value, 0) });
    expect(forgePreview(s, { ...firstDraft(g)!, type: other })!).toMatchObject({ picks: 1, value: forgedValue(g.value, 1) });
  });
  it('Craftsmanship = (the Forger\'s level - 1) / 4 stars, in half stars rounded down: Lv 5 1★, 9 2★, 13 3★, 17 4★, 21 5★', () => {
    expect([1, 2, 3, 4, 5, 7, 9, 13, 17, 20, 21].map(craftOf)).toEqual([0, 0, 0.5, 0.5, 1, 1.5, 2, 3, 4, 4.5, 5]);
  });
  it('the preview: the Forger\'s Craftsmanship at the Type\'s skill, the value x (1 - 10%), and no gold', () => {
    const { s, g } = forgeGame(4, { leans: [] }); // no Type lean: the pick cuts (D-1172)
    skillAll(s, 13);
    const p = forgePreview(s, firstDraft(g))!;
    expect(p.craft).toBe(3);
    expect(p.picks).toBe(1);
    expect(p.value).toBe(forgedValue(g.value, 1));
    expect(p.value).toBe(Math.round(g.value * (1 - P.relic.pickCut)));
    expect(p.why).toBeNull();
    expect(forgedValue(1000, 2)).toBe(810); // two picks leave x 0.81 (relics.md section 2)
    for (const m of s.roster.mercs) m.skills = {};
    expect(forgePreview(s, firstDraft(g))!.craft).toBe(0); // no skill at the Type's craft: 0★
  });
  it("D-1099 point 12: the Forge's upgrades add up to P.relic.forgeUpgradeValue (10%) to a forged relic's value, spread evenly", () => {
    const { s, g } = forgeGame(4);
    skillAll(s, 13);
    expect(forgeUpgradeShare(s)).toBe(0);
    expect(forgedValue(1000, 1, 1)).toBe(990); // x 0.9 x 1.1
    expect(forgedValue(1000, 0, 0.5)).toBe(1050);
    const b = s.base.buildings.Forge!, ups = treeOf('Forge').filter(n => isForgeUpgrade('Forge', n));
    expect(ups.length).toBeGreaterThan(0);
    for (const n of treeOf('Forge')) b.nodes[n.id] = 1; // every node bought: every upgrade runs
    expect(forgeUpgradeShare(s)).toBe(1);
    expect(forgePreview(s, firstDraft(g))!.value).toBe(Math.round(g.value * (1 - P.relic.pickCut) * (1 + P.relic.forgeUpgradeValue)));
  });
});

describe('relics.md sections 2, 3: forging and re-forging as the week resolves', () => {
  it('nothing is made at a click; the relic is made as the week ends with a Forger and a Material on it, one a week, no gold paid', () => {
    const { s, g } = forgeGame(1);
    skillAll(s, 9);
    const other = { ...g, id: 'g778', name: 'Second stuff' };
    s.roster.materials.push(other);
    s.roster.draft = firstDraft(g);
    expect(choices(s).some(c => (c.cmd.t as string) === 'forge')).toBe(false);
    const r = endWeek(s), e = r.ev.filter(x => x.t === 'forge');
    expect(e).toHaveLength(1);
    expect(r.s.roster.materials.map(x => x.id)).toEqual([other.id]);
    const relic = r.s.roster.relics.at(-1)!;
    expect(relic).toMatchObject({ type: firstDraft(g).type, star: g.star, value: forgedValue(g.value, 1), craftsmanship: 2, slot: null, traits: g.traits });
    expect(relic.qualities.slice(0, g.qualities.length)).toEqual(g.qualities);
    expect(r.s.report!.forged).toMatchObject({ relic: relic.id, by: s.roster.mercs[0]!.id, reforged: false });
    expect(r.s.report!.lines.join('\n')).toMatch(/The Forge made /);
    expect(relic.forged).toEqual({ week: s.week, by: s.roster.mercs[0]!.id });
    expect(r.s.roster.draft).toBeNull();
    expect(r.s.history.at(-1)!.tally.forge).toBe(1);
  });
  it('a Material and no Forger, or a Forger and nothing on it: nothing is made, End week warns, the report says why', () => {
    const { s, g } = forgeGame(2);
    s.roster.draft = firstDraft(g);
    const lone = JSON.parse(JSON.stringify(s)) as GameState;
    staff(lone, null);
    expect(forgeNote(lone)).toMatch(/no Forger on the Forge: nothing will be made/);
    expect(choices({ ...lone, screen: { name: 'base' } }).find(c => c.id === 'end')!.label).toMatch(/The Forge: /);
    let r = endWeek(lone);
    expect(r.ev.some(e => e.t === 'forge')).toBe(false);
    expect(r.s.roster.materials.some(x => x.id === g.id)).toBe(true);
    expect(r.s.report!.lines.join('\n')).toMatch(/no Forger worked it this week: nothing was made/);
    const empty = JSON.parse(JSON.stringify(s)) as GameState;
    empty.roster.draft = null;
    expect(forgeNote(empty)).toMatch(/with nothing on it/);
    r = endWeek(empty);
    expect(r.ev.some(e => e.t === 'forge')).toBe(false);
    expect(r.s.report!.lines.join('\n')).toMatch(/nothing was on it/);
  });
  it('the 5% extra quality is forging\'s only randomness: about 5% of forges, one quality more; nothing else differs from the Material', () => {
    let extra = 0;
    const n = 400;
    for (let seed = 1; seed <= n; seed++) {
      const { s, g } = forgeGame(seed);
      skillAll(s, 9);
      const r = forgeIt(s, firstDraft(g)), x = r.s.roster.relics.at(-1)!, e = r.ev.find(v => v.t === 'forge')!;
      expect(x.qualities.slice(0, g.qualities.length)).toEqual(g.qualities);
      expect(x.qualities.length - g.qualities.length).toBe(e.t === 'forge' && e.extra ? 1 : 0);
      expect(x.traits).toEqual(g.traits);
      expect(x.craftsmanship).toBe(2);
      if (e.t === 'forge' && e.extra) extra++;
    }
    expect(extra / n).toBeGreaterThan(0.02); expect(extra / n).toBeLessThan(0.09);
  });
  it('re-forging raises a relic\'s Craftsmanship to the Forger\'s, nothing else; it never lowers it (the order is refused)', () => {
    const { s } = forgeGame(5);
    skillAll(s, 17);
    const r: Relic = { id: 'r700', name: 'Old Tool', type: 'Metalwork', star: 2, value: 300, craftsmanship: 1, qualities: [{ group: 'Skill', value: 'Mining', star: 4 }], traits: ['Sturdy'], slot: null, text: '' };
    s.roster.relics.push(r);
    const c = choices(s).find(x => x.id === 'fr700')!;
    expect(c).toBeTruthy();
    const t = send(s, c.cmd).s;
    expect(t.roster.draft).toEqual(reforgeDraft(r));
    const p = forgePreview(t, t.roster.draft!)!;
    expect(p).toMatchObject({ reforge: true, craft: 4, value: 300, picks: 0, why: null });
    const done = forgeIt(t, t.roster.draft!), x = done.s.roster.relics.find(y => y.id === 'r700')!;
    expect(x).toEqual({ ...r, craftsmanship: 4 });
    expect(done.ev.find(e => e.t === 'forge')).toMatchObject({ reforged: true, craftsmanship: 4 });
    expect(done.s.roster.draft).toBeNull();
    // a Forger not above the relic's Craftsmanship: not offered, and an order that stands changes nothing
    skillAll(t, 4); // 0.5★
    expect(choices({ ...t, roster: { ...t.roster, draft: null } }).some(y => y.id === 'fr700')).toBe(false);
    expect(forgePreview(t, reforgeDraft(r))!.why).toMatch(/is not above the relic's/);
    const none = forgeIt(t, reforgeDraft(r));
    expect(none.s.roster.relics.find(y => y.id === 'r700')!.craftsmanship).toBe(1);
    expect(none.ev.some(e => e.t === 'forge')).toBe(false);
  });
  it('D-0720: with a squad out, the foresee copy makes the same relic as the real week; its AI call is asked at the End week click', () => {
    let s = newGame({ seed: 4 });
    s.base.buildings.Forge = forgeBuilding(9);
    const g = newMaterial(s, 3, 300, 'Unidentified material: a strange bundle');
    s.roster.materials.push(g);
    s = go(s, { t: 'selectQuest', quest: s.quest.board[1]!.id }, { t: 'fillSquad' }, { t: 'confirmPlan' });
    const home = s.roster.mercs.find(m => !s.quest.plan.squad.includes(m.id))!;
    staff(s, home.id);
    s.roster.draft = firstDraft(g);
    s.screen = { name: 'base' };
    s = go(s, { t: 'endWeek' });
    expect(s.phase).toBe('run');
    const ahead = s.roster.forgeAhead!;
    expect(ahead).toBeTruthy();
    expect(s.ai.requests.some(r => r.id === `forge:${ahead.relic}`)).toBe(true);
    expect(s.roster.relics.some(r => r.id === ahead.relic)).toBe(false);
    s = go(s, { t: 'aiText', id: `forge:${ahead.relic}`, out: { name: 'The Written Relic', line: 'Made in the quiet of the week.' } });
    s = go(s, { t: 'goAll' });
    const relic = s.roster.relics.find(r => r.id === ahead.relic)!;
    expect(relic).toBeTruthy();
    expect(relic.name).toBe('The Written Relic');
    expect(s.ai.requests.some(r => r.id === `forge:${relic.id}`)).toBe(false);
  });
  it('is deterministic by seed: the same state and order forge the same relic', () => {
    const a = forgeGame(9), b = forgeGame(9);
    expect(JSON.stringify(forgeIt(a.s, firstDraft(a.g)).s.roster.relics)).toBe(JSON.stringify(forgeIt(b.s, firstDraft(b.g)).s.roster.relics));
  });
});

describe('the Forge screen (choice ids fm fr fcl fty, the Forger place)', () => {
  it('lists the Materials, then the order\'s Type picks with previews, and the Forger place; every one is accepted', () => {
    let { s, g } = forgeGame(4);
    const ids = (x: GameState): string[] => choices(x).map(c => c.id);
    expect(ids(s)).toContain(`fm${g.id.replace(/^\D+/, '')}`);
    expect(ids(s)).not.toContain('fcl');
    expect(choices(s).some(c => c.cmd.t === 'unassign' && c.cmd.unit === s.roster.mercs[0]!.id)).toBe(true);
    s = send(s, choices(s).find(c => c.id.startsWith('fm'))!.cmd).s;
    expect(s.roster.draft).toEqual(firstDraft(g));
    expect(ids(s).filter(i => i.startsWith('fty'))).toHaveLength(RELIC_TYPES.length - 1);
    expect(ids(s).some(i => i.startsWith('fsk') || i.startsWith('fst'))).toBe(false); // relics.md section 2: forging adds no Skill quality
    for (const c of choices(s).filter(x => x.group === 'forge' && x.id !== 'fcl')) {
      expect(c.preview).toMatchObject({ craft: expect.any(Number), value: expect.any(Number), valueStar: expect.any(Number) });
      expect(step(s, c.cmd).events.filter(e => e.t === 'error'), c.id).toEqual([]);
    }
    const off = send(s, choices(s).find(c => c.id === 'fcl')!.cmd).s;
    expect(off.roster.draft).toBeNull();
    const lines = forgeLines(s).join('\n');
    expect(lines).toMatch(/The relic: Craftsmanship .*Value ★+ \(\d+ gold\)/);
    expect(lines).toMatch(/It will be made as this week ends/);
  });
  it('opens from the base and from the Forge\'s card once the Forge stands', () => {
    const { s } = forgeGame(1);
    const base = { ...s, screen: { name: 'base' as const } }, card = { ...s, screen: { name: 'building' as const, id: 'Forge', from: 'base' as const } };
    expect(choices(base).some(c => c.cmd.t === 'open' && c.cmd.screen === 'forge')).toBe(true);
    expect(choices(card).some(c => c.cmd.t === 'open' && c.cmd.screen === 'forge')).toBe(true);
    expect(choices(newGame({ seed: 1 })).some(c => c.cmd.t === 'open' && c.cmd.screen === 'forge')).toBe(false);
  });
});

describe('relics.md section 4: what a relic does in a slot', () => {
  const R = (x: Partial<Relic>): Relic => ({ id: 'r1', name: 'R', type: 'Metalwork', star: 1, value: 0, craftsmanship: 5, qualities: [], traits: [], slot: null, text: '', ...x });
  const wants: Want[] = [{ group: 'Skill', value: 'Mining' }, { group: 'Style', value: 'Tribal' }, { group: 'Element', value: 'Fire' }];
  it('the score = the average effective stars of the wanted qualities (held to the Craftsmanship; a missing one 0), plus the traits', () => {
    const q = [{ group: 'Skill' as const, value: 'Mining', star: 4 }, { group: 'Style' as const, value: 'Tribal', star: 2 }];
    expect(slotScore(R({ qualities: q }), wants)).toBeCloseTo((4 + 2 + 0) / 3);
    expect(slotScore(R({ qualities: q, craftsmanship: 2 }), wants)).toBeCloseTo((2 + 2 + 0) / 3); // a 4★ Mining at Craftsmanship 2 works as 2★
    expect(effStar({ star: 4 }, 2)).toBe(2);
    expect(slotScore(R({ qualities: q, traits: ['Storied'] }), wants)).toBeCloseTo(2 + P.forge.traits.Storied!.slot!);
    expect(slotScore(R({ qualities: q }), [])).toBe(0);
    expect(slotScore(R({ craftsmanship: 0, qualities: q }), wants)).toBe(0);
  });
  it('a slot may ask the Value quality: its stars count as a wanted quality\'s (not held by the Craftsmanship)', () => {
    const v: Want[] = [{ group: 'Value', value: 'Value' }, { group: 'Skill', value: 'Mining' }];
    const r = R({ value: valueRow(4), craftsmanship: 1, qualities: [{ group: 'Skill', value: 'Mining', star: 3 }] });
    expect(slotScore(r, v)).toBeCloseTo((4 + 1) / 2);
  });
  it('Value\'s small bonus: the effect x (1 + 3% a Value star), x1.15 at 5★; a building relic\'s Effectiveness reads it', () => {
    expect(valueBonus({ value: 0 })).toBeCloseTo(1 + P.relic.valueBonus);
    expect(valueBonus({ value: valueRow(5) })).toBeCloseTo(1.15);
    const s = newGame({ seed: 2 });
    s.base.relicSlots = true;
    s.base.prestige.entries.push({ id: 'pe998', kind: 'research', building: '', node: RELIC_NODE, label: RELIC_NODE, cost: 0, disabled: false, eff: 1, week: 1 });
    const b = s.base.buildings['Work Yard']!, w = slotWants(s, { kind: 'building', building: 'Work Yard' });
    const r = R({ type: b.relicAsk[0]!, value: valueRow(5), qualities: w.filter(x => x.group !== 'Value').map(x => ({ group: x.group as 'Skill', value: x.value, star: 3 })), slot: { kind: 'building', building: 'Work Yard' } });
    s.roster.relics.push(r);
    expect(buildingRelicMod(s, 'Work Yard')).toBeCloseTo(relicMod(slotScore(r, w)) * 1.15);
  });
});

describe('D-0427, mercs.md: a Material is identified with the merc picker', () => {
  /** A Material with a wild Attribute and a dealt Style, and its reveal request. */
  function revealed(seed = 6): { s: GameState; g: Material; req: Extract<AiRequest, { kind: 'material' }> } {
    const { s, g } = forgeGame(seed);
    g.qualities = [{ group: 'Attribute', value: 'STR', star: 2 }, { group: 'Style', value: 'Tribal', star: 1.5 }];
    g.name = materialName(s, g.id, materialLead(g.qualities));
    s.ai.requests = [];
    materialRequest(s, g);
    const req = aiRequests(s).find(r => r.kind === 'material' && r.ref === g.id);
    if (req?.kind !== 'material') throw new Error('no material request');
    return { s, g, req };
  }
  it('deals every found quality but the first (the wild one), the engine\'s value first, from its own group', () => {
    const { req } = revealed();
    expect(req.picks.map(p => p.group)).toEqual(['Style']);
    const deal = req.picks[0]!.deal;
    expect(deal[0]).toBe('Tribal');
    expect(deal).toHaveLength(P.ai.materialDeal);
    expect(new Set(deal).size).toBe(deal.length);
    for (const v of deal) expect(QUALITY_VALUES.Style).toContain(v);
    expect(materialPrompt(req).user).toMatch(/^style: its look, from: /m);
  });
  it('a dealt pick lands while the Material is held (value only, star kept, no s.rng); an off-deal one keeps the engine\'s', () => {
    const { s, g, req } = revealed(), other = req.picks[0]!.deal[1]!;
    const off = QUALITY_VALUES.Style.find(v => !req.picks[0]!.deal.includes(v))!;
    const bad = step(s, { t: 'aiText', id: req.id, out: { style: off } }).state.roster.materials.find(x => x.id === g.id)!;
    expect(bad.qualities[1]!.value).toBe('Tribal');
    const r = step(s, { t: 'aiText', id: req.id, out: { style: other } }), m = r.state.roster.materials.find(x => x.id === g.id)!;
    expect(m.qualities).toEqual([{ group: 'Attribute', value: 'STR', star: 2 }, { group: 'Style', value: other, star: 1.5 }]);
    expect(m.name).toBe(materialName(s, g.id, other)); // the fallback name follows its lead value
    expect(r.state.rng).toEqual(s.rng);
  });
  it('a reply after the forge changes nothing: the relic keeps the engine\'s values', () => {
    const { s, g, req } = revealed();
    const forged = forgeIt(s, firstDraft(g)).s, relic = forged.roster.relics.at(-1)!;
    forged.ai.requests.push(req); // a reply that comes back late
    const after = step(forged, { t: 'aiText', id: req.id, out: { style: req.picks[0]!.deal[1]!, name: 'Late Name', line: 'A late line about the stuff.' } }).state;
    expect(after.roster.relics.at(-1)).toEqual(relic);
  });
});

describe('D-0426 item 5: the relic assignment (forge reveal and Stock, both UIs)', () => {
  /** A forge game with building slots open and a Material whose first Type lean the Work Yard takes. */
  function slotGame(): { s: GameState; g: Material; ask: string } {
    const { s, g } = forgeGame(5);
    s.base.relicSlots = true;
    s.base.prestige.entries.push({ id: 'pe998', kind: 'research', building: '', node: RELIC_NODE, label: RELIC_NODE, cost: 0, disabled: false, eff: 1, week: 1 });
    const ask = s.base.buildings['Work Yard']!.relicAsk[0]!;
    g.leans = [T(ask), K('Mining')];
    skillAll(s, 9);
    return { s, g, ask };
  }
  /** A relic that scores `score` in the Work Yard: every wanted quality at 5★, the Value want at that star, Craftsmanship `score`. */
  const fitted = (s: GameState, id: string, ask: string, score: number): Relic => {
    const w = slotWants(s, { kind: 'building', building: 'Work Yard' });
    return { id, name: `Relic ${id}`, type: ask as Relic['type'], star: 3, value: valueRow(score), craftsmanship: score, qualities: w.filter(x => x.group !== 'Value').map(x => ({ group: x.group as 'Skill', value: x.value, star: 5 })), traits: [], slot: null, text: '' };
  };
  it('the Forge keeps the new relic as its reveal, lists its place choices only (no take-outs), and the next Material put on clears it', () => {
    const { s, g } = slotGame();
    const t = forgeIt(s, firstDraft(g)).s, r = t.roster.relics.at(-1)!;
    expect(t.roster.forged).toEqual({ relic: r.id });
    expect(lastForged(t)!.relic.id).toBe(r.id);
    const place = choices(t).filter(c => c.cmd.t === 'placeRelic');
    expect(place.length).toBeGreaterThan(0);
    expect(place.every(c => c.cmd.t === 'placeRelic' && c.cmd.relic === r.id)).toBe(true);
    expect(choices(t).some(c => c.cmd.t === 'unplaceRelic')).toBe(false);
    expect(forgeLines(t).join('\n')).toMatch(new RegExp(`Made last: ${r.name}`));
    const placed = send(t, place.find(c => c.cmd.t === 'placeRelic' && c.cmd.slot.kind === 'building')!.cmd).s;
    expect(forgeLines(placed).join('\n')).toMatch(/Placed in /);
    const other = { ...g, id: 'g777', name: 'Other stuff' };
    placed.roster.materials.push(other);
    const next = send(placed, { t: 'forgeDraft', ...firstDraft(other) }).s;
    expect(next.roster.forged).toBeNull();
  });
  it('the Stock screen places any loose relic into a fitting slot, and over a placed one it is a swap with the score change', () => {
    const { s, ask } = slotGame();
    s.roster.relics.push(fitted(s, 'r501', ask, 2), fitted(s, 'r502', ask, 3));
    s.screen = { name: 'stock', from: 'base' };
    const cs = choices(s).filter(c => c.cmd.t === 'placeRelic');
    const wy = (rel: string) => cs.find(c => c.cmd.t === 'placeRelic' && c.cmd.relic === rel && c.cmd.slot.kind === 'building' && c.cmd.slot.building === 'Work Yard')!;
    expect(wy('r501').label).toMatch(new RegExp(`takes ${ask}`));
    const t = send(s, wy('r501').cmd).s;
    const swap = choices(t).find(c => c.cmd.t === 'placeRelic' && c.cmd.relic === 'r502' && c.cmd.slot.kind === 'building' && c.cmd.slot.building === 'Work Yard')!;
    expect(swap.label).toMatch(/replaces Relic r501, score 2 → 3/);
    expect(swap.preview).toMatchObject({ score: 3, gain: 1, ask: [ask] });
  });
  it('slotFits: fitting slots first with score and gain; draftRelic is the Material at the Forger\'s Craftsmanship', () => {
    const { s, g, ask } = slotGame();
    const fs = slotFits(s, fitted(s, 'r600', ask, 2));
    const firstOff = fs.findIndex(f => !f.fits);
    expect(fs.slice(0, firstOff < 0 ? fs.length : firstOff).every(f => f.fits)).toBe(true);
    expect(fs.find(f => f.slot.kind === 'building' && f.slot.building === 'Work Yard')).toMatchObject({ fits: true, score: 2, now: 0, gain: 2, cur: null });
    const d = draftRelic(s, firstDraft(g))!;
    expect(d).toMatchObject({ craftsmanship: forgePreview(s, firstDraft(g))!.craft, value: forgedValue(g.value, 0), qualities: g.qualities }); // its Type lean names the ask: free (D-1172)
  });
});

describe('the auto-player forges by listed steps', () => {
  // D-1136 skipped it until the goods paper pass (on the unbalanced opening every hand was held at a maker, so seed 3's auto-player never
  // freed a Forger); D-1139: back on after the pass
  it('puts a Material on the Forge as its best-staffed Type lean, staffs it with the best unit for it, and the week makes it', async () => {
    const { autoPick } = await import('../src/cli/policy');
    const made = forgeGame(3, { leans: [T('Metalwork'), T('Literature')] }), g = made.g;
    let s = made.s;
    staff(s, null);
    for (const m of s.roster.mercs) { m.skills.Lore = { star: 3, level: 9, xp: 0 }; m.skills.Smithing = { star: 3, level: 1, xp: 0 }; m.roomAsk = []; m.level = 9; m.moraleLevel = 9; }
    for (const b of Object.values(s.base.buildings)) b.relicAsk = [];
    let staffed = false;
    for (let i = 0; i < 600 && s.roster.materials.some(x => x.id === g.id); i++) {
      for (const b of Object.values(s.base.buildings)) b.relicAsk = []; // a building bought on the way, a recruit from a box rung: no slot asks a Type
      for (const m of s.roster.mercs) { m.roomAsk = []; m.skills.Lore ??= { star: 3, level: 9, xp: 0 }; } // a merc joining on the way (a ladder ticket) reads Lore too
      s.roster.materials = s.roster.materials.filter(x => x.id === g.id); // only this Material (a ladder or box prize would be forged first: the dearest)
      const c = autoPick(s, choices(s));
      if (!c) break;
      if (c.id === 'end') staffed = !!s.base.buildings.Forge!.jobs[0]!.workers.length && s.roster.draft?.material === g.id;
      s = step(s, c.cmd).state;
    }
    expect(staffed).toBe(true);
    expect(s.roster.materials.some(x => x.id === g.id)).toBe(false);
    expect(s.roster.relics.find(r => r.forged)!.type).toBe('Literature');
  });
});


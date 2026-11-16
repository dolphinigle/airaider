// D-0427 (docs/design/forge.md): Materials and the relic forge: the Material's shape, the gate (no Material without a Smithy),
// the forge's numbers (expected Craftsmanship, spread, gold), the skill threshold (BT-010: no hoarding), determinism by seed,
// the result relic, and the screen's choices.
import { describe, expect, it } from 'vitest';
import { bedsInfirmary, forgeSmithy, openBeds, openForgeNode } from './unlock-helpers';
import { aiRequests, choices, newGame, P, step } from '../src/engine';
import { RELIC_NODE, makeBuilding, slotFits } from '../src/engine/base';
import { makeBoard } from '../src/engine/quest';
import {
  bestForger, dealMaterialLeans, skillLeans, typeLeans, draftRelic, firstDraft, forgeGold, forgeLines, lastForged, forgePreview, forgeStarCap, forgeThreshold, levelStarCap, newMaterial, newTicket, restockMarket, sellables, ticketKinds,
  traitMorale, traitPrestige, traitSlot,
} from '../src/engine/roster';
import { FOUND_GROUPS, QUALITY_VALUES, RELIC_SKILLS, RELIC_TRAITS, RELIC_TYPES, TYPE_SKILLS } from '../src/engine/data';
import type { AiRequest, ForgeDraft, GameEvent, GameState, LeanResult, Material, Relic, Strength } from '../src/engine/types';
import { round1 } from '../src/engine/util';
import { materialLead, materialName, materialRequest } from '../src/engine/text';
import { materialPrompt } from '../src/ai/prompts/material';

/** D-0466: a Material's Type lean and Skill lean (unrolled: they keep their strength for the forge). */
const T = (name: string, strength: Strength = 'guaranteed'): LeanResult => ({ group: 'Trait', kind: 'Type', name, strength, hit: true });
const K = (name: string, strength: Strength = 'guaranteed'): LeanResult => ({ group: 'Skill', name, strength, hit: true });
/** A planning game with a Smithy and gold, on the forge screen, holding one Material. */
function forgeGame(seed = 1, mat: Partial<Material> = {}): { s: GameState; g: Material } {
  const s = newGame({ seed });
  s.base.buildings.Smithy = forgeSmithy(9);
  s.gold = 5000;
  const g = { ...newMaterial(s, 3, 9, 'Unidentified material ★★★: a strange bundle'), ...mat };
  s.roster.materials.push(g);
  s.screen = { name: 'forge', from: 'base' };
  return { s, g };
}
/** Every merc's skills for a Type's skill set at a BASE level (the forge reads the roster's best). */
function skillAll(s: GameState, level: number): void {
  for (const m of s.roster.mercs) for (const k of new Set(Object.values(TYPE_SKILLS).flat())) m.skills[k] = { star: 3, level, xp: 0 };
}
function send(s: GameState, cmd: Parameters<typeof step>[1]): { s: GameState; ev: GameEvent[] } {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error'), JSON.stringify(cmd)).toEqual([]);
  return { s: r.state, ev: r.events };
}
/** Set the draft and forge (the forge choice must be listed). */
function forgeIt(s: GameState, d: ForgeDraft): { s: GameState; ev: GameEvent[] } {
  const a = { ...s, roster: { ...s.roster, draft: d } }; // the screen's picks (its fm/fty/fsk/fst choices are walked in the screen test)
  return send(a, { t: 'forge', ...d });
}

describe('D-0427: Materials', () => {
  const s0 = newGame({ seed: 3 });
  const mats = Array.from({ length: 300 }, (_, i) => { const star = 1 + (i % 9) * 0.5, level = 1 + (i % 20); return newMaterial(s0, star, level, 'x', dealMaterialLeans(s0.rng, star, levelStarCap(level))); });
  it('forge.md rule 1, D-0466: 1-2 found qualities from Element, Style and Attribute (one per group, never Skill), stars under the level cap; at most 2 Type leans and 2 Skill leans', () => {
    const groups = new Set<string>();
    for (const g of mats) {
      expect(g.qualities.length).toBeGreaterThanOrEqual(1); expect(g.qualities.length).toBeLessThanOrEqual(2);
      expect(new Set(g.qualities.map(q => q.group)).size).toBe(g.qualities.length);
      for (const q of g.qualities) {
        expect(FOUND_GROUPS as readonly string[]).toContain(q.group);
        expect(q.star).toBeLessThanOrEqual(levelStarCap(g.level));
        groups.add(q.group);
      }
      expect(typeLeans(g).length).toBeLessThanOrEqual(P.tickets.materialPerGroup);
      for (const t of typeLeans(g)) expect(RELIC_TYPES as readonly string[]).toContain(t.name);
      expect(skillLeans(g).length).toBeLessThanOrEqual(P.tickets.materialPerGroup);
      for (const k of skillLeans(g)) { expect(RELIC_SKILLS).toContain(k.name); expect(k.star).toBeUndefined(); }
      // a found-quality lean that applied is one of its found qualities, at its floor (clamped by the cap) or above
      for (const l of g.leans.filter(x => x.star != null && x.hit)) expect(g.qualities.find(q => q.group === l.group && q.value === l.name)!.star).toBeGreaterThanOrEqual(Math.min(l.star!, levelStarCap(g.level)));
    }
    expect([...groups].sort()).toEqual(['Attribute', 'Element', 'Style']);
  });
  it('a material Unknown reveals to a Material that keeps its line (D-0304)', () => {
    const { s } = forgeGame(2);
    s.screen = { name: 'unknowns', from: 'base' };
    const t = newTicket(s, 'material', 2, 7, 'quest');
    s.roster.tickets.push(t);
    const r = send(s, { t: 'reveal', ticket: t.id });
    const g = r.s.roster.materials.at(-1)!;
    expect(g.text).toBe(t.text);
    expect(g.level).toBe(7);
    expect(g.star).toBeGreaterThanOrEqual(2);
  });
});

describe('D-0427: no Material before the forge stands, no relic Unknown ever', () => {
  it('without a Smithy the dealt kinds hold no material, and no board drop, Market ware or free Unknown is one', () => {
    const s = newGame({ seed: 5 });
    expect(ticketKinds(s)).toEqual(['recruit']); // D-0428: no captive before the pens either
    s.base.buildings.Market = makeBuilding('Market', 9);
    for (let i = 0; i < 40; i++) {
      for (const w of restockMarket(s)) if (w.ticket) expect(w.ticket.kind).not.toBe('material');
      for (const q of makeBoard(s)) for (const n of q.nodes) if (n.drop?.kind === 'ticket') expect(n.drop.ticket.kind).not.toBe('material');
    }
    s.base.buildings.Smithy = makeBuilding('Smithy', 10);
    expect(ticketKinds(s)).toEqual(['recruit']); // D-0799: the Smithy alone opens no forge
    openForgeNode(s.base.buildings.Smithy);
    expect(ticketKinds(s)).toEqual(['recruit', 'material']);
    s.base.buildings["Captives' Yard"] = makeBuilding("Captives' Yard", 11); // D-0428: the pens open captive Unknowns
    expect(ticketKinds(s)).toEqual(['recruit', 'captive', 'material']);
    const kinds = new Set<string>();
    s.base.output.Market = 3; // a Trader worked the stall: more Unknowns, premiums too (D-0795)
    for (let i = 0; i < 3000; i++) for (const w of restockMarket(s)) if (w.ticket) kinds.add(w.ticket.kind);
    expect(kinds.has('material')).toBe(true);
    expect(kinds.has('relic' as never)).toBe(false);
  });
});

describe('D-0427: the forge numbers (forge.md rules 4, 5, 7)', () => {
  it('the threshold is 2 x star - 1 (capped); the named stars cap at the Material star and the level cap', () => {
    expect(forgeThreshold({ star: 1 })).toBe(1);
    expect(forgeThreshold({ star: 4 })).toBe(7);
    expect(forgeThreshold({ star: 5 })).toBe(P.forge.threshold.max);
    expect(forgeStarCap({ star: 4, level: 20 })).toBe(4);
    expect(forgeStarCap({ star: 4, level: 5 })).toBe(1);
    expect(forgeStarCap({ star: 3.5, level: 20 })).toBe(3);
  });
  it('an unaimed forge into an affinity costs nothing: expected = the Material star; the spread is the base sd', () => {
    const { s, g } = forgeGame(1, { star: 3, leans: [T('Tool'), K('Mining')] });
    skillAll(s, 9);
    const p = forgePreview(s, firstDraft(g))!;
    expect(p.lines).toEqual([]);
    expect(p.expected).toBe(3);
    expect(p.sd).toBeCloseTo(P.forge.spread.base, 9);
    expect(p.gold).toBe(forgeGold(g, false));
    expect(p.why).toBeNull();
  });
  it('each pick lowers the expected value: off-affinity Type, a named Skill, each star above 1; a leaning is cheaper; aiming costs more gold', () => {
    const { s, g } = forgeGame(1, { star: 4, level: 20, leans: [T('Tool'), K('Mining')] });
    skillAll(s, 9);
    const base: ForgeDraft = { material: g.id, type: 'Tool', skill: null, stars: 1 };
    const e = (d: Partial<ForgeDraft>): number => forgePreview(s, { ...base, ...d })!.expected;
    expect(e({})).toBe(4);
    expect(e({ type: 'Decor' })).toBeCloseTo(4 - P.forge.offType, 9);
    expect(e({ skill: 'Doctor' })).toBeCloseTo(4 - P.forge.namedSkill, 9);
    expect(e({ skill: 'Mining' })).toBeCloseTo(4 - P.forge.namedSkill + P.forge.leanDiscount, 9);
    expect(e({ skill: 'Doctor', stars: 3 })).toBeCloseTo(4 - P.forge.namedSkill - 2 * P.forge.perStar, 9);
    expect(e({ type: 'Decor', skill: 'Doctor', stars: 3 })).toBeLessThan(e({ skill: 'Doctor', stars: 3 }));
    // forge.md's example: a 4★ Material to a Tool aimed at Doctoring 3★ ends about 2.5★
    expect(e({ skill: 'Doctor', stars: 3 })).toBeCloseTo(2.5, 9);
    expect(forgePreview(s, { ...base, skill: 'Doctor' })!.gold).toBeGreaterThan(forgePreview(s, base)!.gold);
    expect(forgePreview(s, { ...base, skill: 'Doctor' })!.sd).toBeGreaterThan(forgePreview(s, base)!.sd);
  });
  it('BT-010: the best roster skill is a threshold: short of it the cost grows and the spread widens; past it nothing changes', () => {
    const { s, g } = forgeGame(1, { star: 4, level: 20, leans: [T('Tool'), K('Mining')] });
    const d: ForgeDraft = { material: g.id, type: 'Tool', skill: 'Doctor', stars: 2 };
    const at = (lv: number) => { skillAll(s, lv); return forgePreview(s, d)!; };
    const thr = forgeThreshold(g), low = at(thr - 4), met = at(thr), over = at(thr + 8);
    expect(low.short).toBe(4);
    expect(low.expected).toBeLessThan(met.expected);
    expect(low.sd).toBeGreaterThan(met.sd);
    expect(over.expected).toBe(met.expected); // over-leveling grants nothing
    expect(over.sd).toBe(met.sd);
    expect(over.short).toBe(0);
    expect(low.why).toBeNull(); // a low-skill attempt is allowed
  });
  it('the forge names who lends the skill: the merc with the highest BASE level in the Type\'s skills', () => {
    const { s } = forgeGame(1);
    for (const m of s.roster.mercs) for (const k of TYPE_SKILLS.Provision) delete m.skills[k];
    expect(bestForger(s, 'Provision')).toMatchObject({ unit: null, level: 0 });
    const m = s.roster.mercs[1]!;
    m.skills.Alchemy = { star: 2, level: 6, xp: 0 };
    expect(bestForger(s, 'Provision')).toMatchObject({ unit: m.id, name: m.name, skill: 'Alchemy', level: 6 });
  });
});

describe('D-0427: forging (forge.md rules 2, 3, 6, 9)', () => {
  it('needs the Smithy and enough gold (not in debt), no worker; its choices are listed only on the forge screen', () => {
    const { s, g } = forgeGame(1);
    s.roster.draft = firstDraft(g);
    expect(choices(s).some(c => c.id === 'fgo')).toBe(true);
    const poor = { ...s, gold: forgePreview(s, firstDraft(g))!.gold - 1 };
    expect(choices(poor).some(c => c.id === 'fgo')).toBe(false);
    expect(choices({ ...s, gold: -1 }).some(c => c.cmd.t === 'forge')).toBe(false);
    const none = { ...s, base: { ...s.base, buildings: { ...s.base.buildings } } };
    delete none.base.buildings.Smithy;
    expect(choices(none).some(c => c.cmd.t === 'forge' || c.cmd.t === 'forgeDraft')).toBe(false);
    for (const m of s.roster.mercs) for (const j of Object.values(s.base.buildings).flatMap(b => b.jobs)) j.workers = j.workers.filter(x => x !== m.id);
    expect(choices(s).some(c => c.id === 'fgo')).toBe(true); // no Smith needed
  });
  it('makes one relic with the picked Type and aimed Skill, the found qualities unchanged, 0-2 traits, 2-4 qualities; the Material goes; gold paid', () => {
    let types = 0;
    for (let seed = 1; seed <= 120; seed++) {
      const { s, g } = forgeGame(seed);
      skillAll(s, 9);
      const type = RELIC_TYPES[seed % RELIC_TYPES.length]!, aimed = seed % 2 === 0;
      const d: ForgeDraft = { material: g.id, type, skill: aimed ? 'Lore' : null, stars: aimed ? Math.min(2, forgeStarCap(g)) : 1 };
      const gold = forgePreview(s, d)!.gold;
      const r = forgeIt(s, d), x = r.s.roster.relics.at(-1)!;
      expect(r.s.roster.materials).toHaveLength(0);
      expect(r.s.gold).toBe(s.gold - gold);
      expect(r.s.tally.forge).toBe(1);
      expect(r.ev.filter(e => e.t === 'forge')).toHaveLength(1);
      expect(x.type).toBe(type);
      expect(x.qualities.slice(0, g.qualities.length)).toEqual(g.qualities);
      const forged = x.qualities.slice(g.qualities.length);
      expect(forged.length).toBeGreaterThanOrEqual(1); expect(forged.length).toBeLessThanOrEqual(2);
      for (const q of forged) expect(q.group).toBe('Skill');
      if (aimed) expect(forged[0]).toEqual({ group: 'Skill', value: 'Lore', star: d.stars });
      else expect(forged[0]!.star).toBe(1);
      if (forged[1]) { expect(forged[1].star).toBe(1); expect(forged[1].value).not.toBe(forged[0]!.value); }
      expect(x.qualities.length).toBeGreaterThanOrEqual(2); expect(x.qualities.length).toBeLessThanOrEqual(4);
      expect(x.traits.length).toBeLessThanOrEqual(2);
      expect(new Set(x.traits).size).toBe(x.traits.length);
      for (const t of x.traits) expect(RELIC_TRAITS as readonly string[]).toContain(t);
      expect(x.craftsmanship).toBeGreaterThanOrEqual(P.forge.floor); expect(x.craftsmanship).toBeLessThanOrEqual(5);
      expect(x.craftsmanship * 2).toBe(Math.round(x.craftsmanship * 2)); // half stars
      expect(x).toMatchObject({ star: g.star, level: g.level, slot: null });
      expect(sellables(r.s).some(y => y.id === x.id)).toBe(true); // a relic sells at any time
      types++;
    }
    expect(types).toBe(120);
  });
  it('Craftsmanship lands on a bell curve around the shown value: lucky and unlucky both happen, the mean near the expected', () => {
    const got: number[] = [];
    let exp = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const { s, g } = forgeGame(seed, { star: 3, level: 20, leans: [T('Tool')] });
      skillAll(s, 9);
      const d: ForgeDraft = { material: g.id, type: 'Tool', skill: 'Lore', stars: 2 };
      exp = forgePreview(s, d)!.expected;
      got.push(forgeIt(s, d).s.roster.relics.at(-1)!.craftsmanship);
    }
    const mean = got.reduce((a, b) => a + b, 0) / got.length;
    expect(Math.abs(mean - exp)).toBeLessThan(0.15);
    expect(got.some(x => x >= exp + 0.5)).toBe(true);
    expect(got.some(x => x <= exp - 0.5)).toBe(true);
    const traits = new Map<number, number>();
    // the trait count and the bonus Skill quality are unaimed rolls: across seeds all three counts and the bonus show up
    for (let seed = 1; seed <= 300; seed++) {
      const { s, g } = forgeGame(seed);
      const x = forgeIt(s, firstDraft(g)).s.roster.relics.at(-1)!;
      traits.set(x.traits.length, (traits.get(x.traits.length) ?? 0) + 1);
    }
    expect([...traits.keys()].sort()).toEqual([0, 1, 2]);
  });
  it('is deterministic by seed: the same state and picks forge the same relic', () => {
    const a = forgeGame(9), b = forgeGame(9);
    const d = { ...firstDraft(a.g), skill: 'Doctor', stars: 1 };
    expect(JSON.stringify(forgeIt(a.s, d).s.roster.relics)).toBe(JSON.stringify(forgeIt(b.s, d).s.roster.relics));
    const c = forgeGame(10);
    expect(JSON.stringify(forgeIt(c.s, { ...firstDraft(c.g), skill: 'Doctor', stars: 1 }).s.roster.relics)).not.toBe(JSON.stringify(forgeIt(a.s, d).s.roster.relics));
  });
});

describe('D-0427: the forge screen (choice ids fm fty fsk fst fgo)', () => {
  it('lists the Materials, then the draft\'s Type, Skill and star picks with previews, and fgo; every one is accepted', () => {
    let { s, g } = forgeGame(4, { star: 3, level: 20 });
    const ids = (x: GameState): string[] => choices(x).map(c => c.id);
    expect(ids(s)).toContain(`fm${g.id.replace(/^\D+/, '')}`);
    expect(ids(s)).not.toContain('fgo');
    s = send(s, choices(s).find(c => c.id.startsWith('fm'))!.cmd).s;
    expect(s.roster.draft).toEqual(firstDraft(g));
    const list = ids(s);
    expect(list.filter(i => i.startsWith('fty'))).toHaveLength(RELIC_TYPES.length - 1);
    expect(list.filter(i => /^fsk\d/.test(i))).toHaveLength(RELIC_SKILLS.length);
    expect(list).toContain('fgo');
    for (const c of choices(s).filter(x => x.group === 'forge')) {
      expect(c.preview).toMatchObject({ expected: expect.any(Number), sd: expect.any(Number), gold: expect.any(Number) });
      expect(step(s, c.cmd).events.filter(e => e.t === 'error'), c.id).toEqual([]);
    }
    s = send(s, choices(s).find(c => c.id === 'fsk1')!.cmd).s;
    expect(ids(s).filter(i => i.startsWith('fst'))).toHaveLength(forgeStarCap(g) - 1);
    expect(ids(s)).toContain('fsk0');
    const r = send(s, choices(s).find(c => c.id === 'fgo')!.cmd);
    expect(r.s.roster.draft).toBeNull();
    expect(r.ev.find(e => e.t === 'forge')!.text).toMatch(/Craftsmanship/);
  });
  it('opens from the base and from the Smithy\'s card once the Smithy stands', () => {
    const { s } = forgeGame(1);
    const base = { ...s, screen: { name: 'base' as const } }, card = { ...s, screen: { name: 'building' as const, id: 'Smithy', from: 'base' as const } };
    expect(choices(base).some(c => c.cmd.t === 'open' && c.cmd.screen === 'forge')).toBe(true);
    expect(choices(card).some(c => c.cmd.t === 'open' && c.cmd.screen === 'forge')).toBe(true);
    const bare = newGame({ seed: 1 });
    expect(choices(bare).some(c => c.cmd.t === 'open' && c.cmd.screen === 'forge')).toBe(false);
  });
});

describe('D-0427: relic traits are mild', () => {
  it('Heirloom sells for more; Gleaming adds Prestige placed; Blessed adds room Morale; Sturdy and Storied add slot points (M26)', () => {
    const { s, g } = forgeGame(1);
    const x = forgeIt(s, firstDraft(g)).s, r = x.roster.relics.at(-1)!;
    const price = (traits: typeof r.traits): number => sellables({ ...x, roster: { ...x.roster, relics: [{ ...r, traits }] } }).find(y => y.id === r.id)!.price;
    expect(price(['Heirloom'])).toBe(Math.round(price([]) * P.forge.traits.Heirloom!.sell!));
    expect(traitPrestige({ traits: ['Gleaming'] })).toBe(P.forge.traits.Gleaming!.prestige);
    expect(traitMorale({ traits: ['Blessed'] })).toBe(P.forge.traits.Blessed!.morale);
    expect(traitSlot({ traits: ['Sturdy', 'Storied'] })).toBe(P.forge.traits.Sturdy!.slot! + P.forge.traits.Storied!.slot!);
    for (const t of RELIC_TRAITS) { // mild: at most a point of anything, at most x1.5 on the price
      const e = P.forge.traits[t]!;
      expect(Math.max(e.slot ?? 0, e.prestige ?? 0, e.morale ?? 0)).toBeLessThanOrEqual(1);
      expect(e.sell ?? 1).toBeLessThanOrEqual(1.5);
    }
  });
});

describe('D-0427: the auto-player forges by listed steps, the screen text names the reason', () => {
  it('forges a Material into its best-skilled affinity even when that is not the first one (fm, then fty, then fgo)', async () => {
    const { autoPick } = await import('../src/cli/policy');
    const made = forgeGame(3, { leans: [T('Tool'), T('Literature')] }), g = made.g;
    let s = made.s;
    for (const m of s.roster.mercs) { m.skills.Lore = { star: 3, level: 9, xp: 0 }; m.skills.Smithing = { star: 3, level: 1, xp: 0 }; m.equipAsk = []; m.roomAsk = []; }
    for (const b of Object.values(s.base.buildings)) b.relicAsk = []; // no empty slot asks a Type: the best-skilled Type lean wins (a dealt ask would steer it)
    for (let i = 0; i < 300 && s.phase === 'plan' && s.roster.materials.some(x => x.id === g.id); i++) {
      const c = autoPick(s, choices(s));
      if (!c || c.id === 'end') break;
      s = step(s, c.cmd).state;
    }
    expect(s.roster.materials.some(x => x.id === g.id)).toBe(false);
    expect(s.roster.relics.at(-1)!.type).toBe('Literature');
  });
  it('the forge screen text (both UIs) says why it cannot forge, while fgo is not listed', async () => {
    const { forgeLines } = await import('../src/engine');
    const { s, g } = forgeGame(4);
    s.roster.draft = firstDraft(g);
    s.gold = 1;
    expect(choices(s).some(c => c.id === 'fgo')).toBe(false);
    expect(forgeLines(s).join('\n')).toMatch(/cannot forge: not enough gold/);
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
  /** A forge game with building slots open and a Material whose first affinity the Work Yard takes. */
  function slotGame(): { s: GameState; g: Material; ask: string } {
    const { s, g } = forgeGame(5);
    s.base.relicSlots = true;
    s.base.prestige.entries.push({ id: 'pe998', kind: 'research', building: '', node: RELIC_NODE, label: RELIC_NODE, cost: 0, disabled: false, eff: 1, week: 1 });
    const ask = s.base.buildings['Work Yard']!.relicAsk[0]!;
    g.leans = [T(ask), K('Mining')];
    return { s, g, ask };
  }
  it('the forge keeps the new relic as its reveal, lists its place choices only (no take-outs), and the next draft clears it', () => {
    const { s, g } = slotGame();
    const t = forgeIt(s, firstDraft(g)).s, r = t.roster.relics.at(-1)!;
    expect(t.roster.forged).toEqual({ relic: r.id, expected: round1(forgePreview(s, firstDraft(g))!.expected) });
    expect(lastForged(t)!.relic.id).toBe(r.id);
    const place = choices(t).filter(c => c.cmd.t === 'placeRelic');
    expect(place.length).toBeGreaterThan(0);
    expect(place.every(c => c.cmd.t === 'placeRelic' && c.cmd.relic === r.id)).toBe(true);
    expect(place.some(c => c.cmd.t === 'placeRelic' && c.cmd.slot.kind === 'building' && c.cmd.slot.building === 'Work Yard')).toBe(true);
    expect(choices(t).some(c => c.cmd.t === 'unplaceRelic')).toBe(false);
    const lines = forgeLines(t).join('\n');
    expect(lines).toMatch(new RegExp(`Just forged: ${r.name}`));
    expect(lines).toMatch(/Work Yard \(takes /);
    const placed = send(t, place.find(c => c.cmd.t === 'placeRelic' && c.cmd.slot.kind === 'building')!.cmd).s;
    expect(placed.roster.relics.at(-1)!.slot).not.toBeNull();
    expect(forgeLines(placed).join('\n')).toMatch(/Placed in /);
    const other = { ...g, id: 'g777', name: 'Other stuff' };
    placed.roster.materials.push(other);
    const next = send(placed, { t: 'forgeDraft', ...firstDraft(other) }).s;
    expect(next.roster.forged).toBeNull();
    expect(choices(next).some(c => c.cmd.t === 'placeRelic')).toBe(false);
  });
  it('the Stock screen places any loose relic into a fitting slot, and over a placed one it is a swap with the score change', () => {
    const { s, ask } = slotGame();
    const mk = (id: string, craftsmanship: number): Relic => ({ id, name: `Relic ${id}`, type: ask as Relic['type'], star: 3, level: 6, craftsmanship, qualities: [], traits: [], slot: null, text: '' });
    s.roster.relics.push(mk('r501', 2), mk('r502', 3));
    s.screen = { name: 'stock', from: 'base' };
    const cs = choices(s).filter(c => c.cmd.t === 'placeRelic');
    expect(new Set(cs.map(c => (c.cmd as { relic: string }).relic))).toEqual(new Set(['r501', 'r502']));
    const wy = (rel: string) => cs.find(c => c.cmd.t === 'placeRelic' && c.cmd.relic === rel && c.cmd.slot.kind === 'building' && c.cmd.slot.building === 'Work Yard')!;
    expect(wy('r501').label).toMatch(new RegExp(`takes ${ask}`));
    const t = send(s, wy('r501').cmd).s;
    const swap = choices(t).find(c => c.cmd.t === 'placeRelic' && c.cmd.relic === 'r502' && c.cmd.slot.kind === 'building' && c.cmd.slot.building === 'Work Yard')!;
    expect(swap.label).toMatch(/replaces Relic r501, score 2 → 3/);
    expect(swap.preview).toMatchObject({ score: 3, gain: 1, ask: [ask] });
    const u = send(t, swap.cmd).s;
    expect(u.roster.relics.find(r => r.id === 'r502')!.slot).toEqual({ kind: 'building', building: 'Work Yard' });
    expect(u.roster.relics.find(r => r.id === 'r501')!.slot).toBeNull();
    expect(choices(u).some(c => c.cmd.t === 'unplaceRelic')).toBe(false); // take-outs stay on the slot's own screen
  });
  it('slotFits: fitting slots first with score and gain, an equipped slot by its effect, an empty room asks nothing; draftRelic names only the aimed Skill', () => {
    const { s, g, ask } = slotGame();
    const r: Relic = { id: 'r600', name: 'R', type: ask as Relic['type'], star: 2, level: 6, craftsmanship: 2, qualities: [], traits: [], slot: null, text: '' };
    const fs = slotFits(s, r);
    const firstOff = fs.findIndex(f => !f.fits);
    expect(fs.slice(0, firstOff < 0 ? fs.length : firstOff).every(f => f.fits)).toBe(true);
    const wy = fs.find(f => f.slot.kind === 'building' && f.slot.building === 'Work Yard')!;
    expect(wy).toMatchObject({ fits: true, score: 2, now: 0, gain: 2, cur: null });
    for (const f of fs) expect(f.ask.length).toBeGreaterThan(0);
    for (const f of fs.filter(x => x.slot.kind === 'equip')) expect(f.score).toBeNull();
    const aimed = draftRelic(s, { ...firstDraft(g), skill: skillLeans(g)[0]!.name, stars: 1 })!, plain = draftRelic(s, firstDraft(g))!;
    expect(aimed.qualities.filter(q => q.group === 'Skill').map(q => q.value)).toEqual([skillLeans(g)[0]!.name]);
    expect(plain.qualities.some(q => q.group === 'Skill')).toBe(false);
    expect(plain.craftsmanship).toBe(round1(forgePreview(s, firstDraft(g))!.expected));
  });
});

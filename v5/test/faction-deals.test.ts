// D-1124: factions, part 2: faction quests and requests, weird mods, relation events (docs/design/factions.artifact.html "Faction quests",
// "How a faction deal is rolled", "Weird mods", "Relation events: six shapes"; D-1103 points 386-408, 488-490). Golden tests on fixed
// seeds: the faction-or-not odds and the faction weights, no faction deal below 10 or before the Embassy, the free favour (10 / 30 /
// a request's 10%) and a relation event's split, the weird mod's damage (x0.6 the squad, x2.4 its answer), relation events' forecast,
// length and cap of 2, the board's and the office's faction deals, and a win paying the favour.
import { describe, expect, it } from 'vitest';
import { P, newGame } from '../src/engine';
import type { GameEvent, GameState, Merc, Quest, RelationEvent } from '../src/engine/types';
import { makeBuilding } from '../src/engine/base';
import { seedRng } from '../src/engine/rng';
import { fightLine, fightMerc } from '../src/engine/fight';
import { attackOf, bestSkill } from '../src/engine/roster';
import { makeBoard } from '../src/engine/quest/board';
import { questPlace } from '../src/engine/text';
import { dealBoard, OFFICE } from '../src/engine/contracts';
import { QUEST_GIVERS } from '../src/engine/data/pools';
import { factionLoot } from '../src/engine/factions';
import { ENEMY_TYPE, ENEMY_TYPES } from '../src/engine/data';
import { bankRun } from '../src/engine/quest/run';
import { QUEST_SCREENS } from '../src/cli/screens/quest';
import {
  EMBASSY, FACTION, FACTIONS, broughtBy, dealOdds, dealWeight, dealingFactions, factionsInDebt, favourKey, favourStamp, relationWeek, relationsOf, rollDeal, rollWeird,
  runningRelations, stampDeal, weirdNeeds,
} from '../src/engine/factions';

/** A game with the Embassy built (factions open) and some factions' favour set. */
function withFavour(fav: Record<string, number>, seed = 5): GameState {
  const s = newGame({ seed });
  s.base.buildings[EMBASSY] = makeBuilding(EMBASSY);
  s.factions = { lanes: {}, blueprints: [], firstQuest: 0 }; // an Embassy open for a while: its first quest (point 1410) long dealt
  for (const [id, n] of Object.entries(fav)) s.stock[favourKey(id)] = n;
  return s;
}
const r3 = (x: number): number => Math.round(x * 1000) / 1000;
/** `n` faction-or-not rolls of a slot on a fixed rng: how many came up a faction deal, by faction id. */
function tallyRolls(s: GameState, slot: 'quest' | 'offer', n: number, slots: number, kinds: string[] = ['supply', 'loan']): Record<string, number> {
  s.rng = seedRng(42);
  const out: Record<string, number> = {};
  for (let i = 0; i < n; i++) { const d = rollDeal(s, slot, slots, kinds); if (d) out[d.faction.id] = (out[d.faction.id] ?? 0) + 1; }
  return out;
}

describe('the faction-or-not roll (D-1103 points 402, 405, 407)', () => {
  it('weighs a faction 1 from favour 10, +1 at each value step (40, 160, 640): 4 at the top', () => {
    const s = withFavour({ woods: 9.9, horde: 10, isles: 40, throne: 160, kingdom: 640, empire: 1000 });
    expect(['woods', 'horde', 'isles', 'throne', 'kingdom', 'empire'].map(id => dealWeight(s, id))).toEqual([0, 1, 2, 3, 4, 4]);
  });
  it('point 1556: a quest card is a faction one 1 in 4 at the cap (an offer 0.11), scaled by the weights below it', () => {
    const cap = withFavour({ empire: 1000 });
    expect(r3(dealOdds(cap, 'quest'))).toBe(0.25);
    expect(r3(dealOdds(cap, 'offer'))).toBe(0.111);
    const four = withFavour({ woods: 10, horde: 10, isles: 10, throne: 10 });
    expect(r3(dealOdds(four, 'quest'))).toBe(0.25); // four at 10 reach the cap too (point 407)
    const one = withFavour({ woods: 10 });
    expect(r3(dealOdds(one, 'quest'))).toBe(0.063);  // a quarter of the cap
    const over = withFavour({ empire: 1000, woods: 1000 });
    expect(r3(dealOdds(over, 'quest'))).toBe(0.25); // capped
  });

  it('at a fixed seed: 1200 card rolls with one faction at 1000 and seven at 10 give it about 4 / 11 of the deals', () => {
    const s = withFavour({ empire: 1000, jarldom: 10, kingdom: 10, isles: 10, tribes: 10, bazaar: 10, woods: 10, throne: 10 });
    const t = tallyRolls(s, 'quest', 1200, 4);
    expect(t).toEqual({ empire: 112, bazaar: 39, isles: 31, jarldom: 27, kingdom: 30, throne: 21, tribes: 27, woods: 26 }); // point 1556: 313 of 1200 (1 in 4)
    // 203 deals of 1200 (0.17 a card); the empire's 67 of 203 = 0.33, about its 4 / 11
  });
  it('deals nothing before the Embassy or below 10, and draws nothing then (a game without factions plays as before)', () => {
    const none = newGame({ seed: 5 });
    none.stock[favourKey('woods')] = 500;
    const before = [...none.rng];
    expect(rollDeal(none, 'quest', 4)).toBeNull();
    expect(none.rng).toEqual(before);
    expect(dealingFactions(none)).toEqual([]);
    const low = withFavour({ woods: 9.9, horde: -30 });
    const r0 = [...low.rng];
    expect(rollDeal(low, 'offer', 3, ['supply'])).toBeNull();
    expect(low.rng).toEqual(r0);
    expect(factionsInDebt(low).map(f => f.id)).toEqual(['horde']);
  });
});

describe('the free favour (D-1103 points 402, 489)', () => {
  it('a quest 10% of its budget (30% with a weird mod), a request 10% of its surplus, at 5 gold a point', () => {
    const s = withFavour({ woods: 40 });
    expect(favourStamp(s, 'woods', P.factionDeals.bonus.quest, 684)).toEqual({ woods: 13.7 });  // medium at Lv 11: 68.4 WP → 14 (the page)
    expect(favourStamp(s, 'woods', P.factionDeals.bonus.weird, 684)).toEqual({ woods: 41 });    // → 41
    expect(favourStamp(s, 'woods', P.factionDeals.bonus.request, 300)).toEqual({ woods: 6 });
  });
  it('a conflict side x1.5 and the other side x-1; an alliance x0.5 to each ally', () => {
    const s = withFavour({ woods: 40, horde: 40, isles: 40, empire: 40 });
    s.week = 10;
    s.factions!.relations = [
      { id: 'rel1', a: 'woods', b: 'horde', kind: 'military', stance: 'conflict', announced: 3, starts: 7, ends: 16 },
      { id: 'rel2', a: 'isles', b: 'empire', kind: 'trade', stance: 'alliance', announced: 3, starts: 7, ends: 16 },
    ];
    expect(favourStamp(s, 'woods', 0.1, 1000)).toEqual({ woods: 30, horde: -20 });  // 15% / -10%
    expect(favourStamp(s, 'horde', 0.3, 1000)).toEqual({ horde: 90, woods: -60 });  // 45% / -30%
    expect(favourStamp(s, 'empire', 0.1, 1000)).toEqual({ empire: 10, isles: 10 }); // 5% each
    expect(favourStamp(s, 'empire', 0.3, 1000)).toEqual({ empire: 30, isles: 30 }); // 15% each
  });
});

describe('weird mods (D-1103 points 402-407)', () => {
  it('rolls one of 18 answers (D-1103 point 1117: the 17 skills and its own race), the faction\'s skills and race x5', () => {
    const r = seedRng(3), seen: Record<string, number> = {};
    for (let i = 0; i < 2000; i++) { const w = rollWeird(r, FACTION.woods!); const k = w.kind === 'skill' ? w.skill : w.race; seen[k] = (seen[k] ?? 0) + 1; }
    expect(Object.keys(seen).length).toBe(18);
    // the elves' Nature, Lore and elf at 5 / 30 each (333 of 2000), any other skill 1 / 30 (67); no other race (D-1103 point 1117)
    expect({ Nature: seen.Nature, Lore: seen.Lore, elf: seen.elf, Cooking: seen.Cooking, orc: seen.orc }).toEqual({ Nature: 314, Lore: 338, elf: 338, Cooking: 79, orc: undefined });
    expect(weirdNeeds({ kind: 'skill', skill: 'Negotiation' })).toBe('needs: Negotiation');
    expect(weirdNeeds({ kind: 'race', race: 'elf' })).toBe('needs: an elf');
    expect(weirdNeeds({ kind: 'race', race: 'orc' })).toBe('needs: an orc');
  });
  it('the squad deals x0.6; a merc that answers hits x4 on top for a race (x2.4 net), x5 for a skill (x3 net, point 1521); a skill answer is an ability built on X', () => {
    const s = newGame({ seed: 5 }), ms = s.roster.mercs.slice(0, 3), hp = Object.fromEntries(ms.map(m => [m.id, 100]));
    const plain = fightLine(s, ms, hp);
    const raceOf = (m: Merc): string => m.traits.find(t => t.kind === 'race')!.name;
    const race = raceOf(ms[0]!), w = { kind: 'race' as const, race };
    const weird = fightLine(s, ms, hp, undefined, undefined, w);
    ms.forEach((m, i) => expect(r3(weird[i]!.dps / plain[i]!.dps)).toBe(raceOf(m) === race ? 2.4 : 0.6));
    // D-1103 point 963: a skill answer is a merc whose ability is built on X (x3, point 1521); a merc that merely holds X takes the cut (x0.6)
    ms.forEach(m => {
      const own = m.battle.length ? attackOf(m)!.skill : bestSkill(m), held = Object.keys(m.skills).find(k => k !== own && (m.skills as Record<string, unknown>)[k])!;
      const base = fightMerc(s, m, 100);
      expect(r3(fightLine(s, [m], hp, undefined, undefined, { kind: 'skill', skill: own })[0]!.dps / base.dps)).toBe(3);
      expect(r3(fightLine(s, [m], hp, undefined, undefined, { kind: 'skill', skill: held })[0]!.dps / base.dps)).toBe(0.6);
    });
  });
});

describe('relation events (D-1103 points 387-393, 488)', () => {
  // D-1153 (D-1103 point 645: "faction events should only proc after you build embassy"): none before the Embassy stands
  it('no relation event before the Embassy (400 weeks, 6 seeds); once it stands they come', () => {
    for (let seed = 1; seed <= 6; seed++) {
      const s = newGame({ seed }), ev: GameEvent[] = [];
      for (let w = 1; w <= 400; w++) { s.week = w; expect(relationWeek(s, ev), `seed ${seed} week ${w}`).toEqual([]); }
      expect(relationsOf(s)).toEqual([]);
      expect((s.events?.log ?? []).filter(e => e.poster === 'factions')).toEqual([]);
      s.base.buildings[EMBASSY] = makeBuilding(EMBASSY);
      let n = 0;
      for (let w = 401; w <= 600; w++) { s.week = w; n += relationWeek(s, ev).length; }
      expect(n, `seed ${seed}`).toBeGreaterThan(0);
    }
  });
  it('a 1-in-24 chance a week while fewer than 2 run; forecast 3 weeks ahead, 8-12 weeks long; a conflict ends with a winner', () => {
    const s = newGame({ seed: 5 }), news: string[] = [], seen: RelationEvent[] = [];
    s.base.buildings[EMBASSY] = makeBuilding(EMBASSY); // D-1153 (point 645): relation events only once the Embassy stands
    for (let w = 1; w <= 400; w++) {
      s.week = w;
      for (const l of relationWeek(s, [])) news.push(`week ${w}: ${l}`);
      for (const e of relationsOf(s)) if (!seen.includes(e)) seen.push(e);
      expect(relationsOf(s).length).toBeLessThanOrEqual(2);
      const busy = relationsOf(s).flatMap(e => [e.a, e.b]);
      expect(new Set(busy).size).toBe(busy.length); // a faction is in one event at most
    }
    for (const e of seen) {
      expect(e.starts - e.announced).toBe(1 + P.factionDeals.relation.forecast);
      expect(e.ends - e.starts + 1).toBeGreaterThanOrEqual(8);
      expect(e.ends - e.starts + 1).toBeLessThanOrEqual(12);
    }
    expect(seen.filter(e => e.stance === 'conflict' && e.ends < 400).every(e => e.winner === e.a || e.winner === e.b)).toBe(true);
    expect({ events: seen.length, first: news.slice(0, 3) }).toEqual({ events: 17, first: [
      'week 14: News: Northern Jarldom and Western Kingdom are heading for a military alliance; it starts in week 18 and lasts to week 27. Both sides will bring combat quests.',
      'week 17: News: the military alliance between Northern Jarldom and Western Kingdom begins next week (to week 27).',
      'week 27: News: the military alliance between Northern Jarldom and Western Kingdom has ended.',
    ] });
  });
  it('a running event adds 0.5 deals a week from its sides past 10, its kind deciding the slot', () => {
    const s = withFavour({ woods: 10, horde: 10 });
    s.week = 10;
    s.factions!.relations = [{ id: 'rel1', a: 'woods', b: 'horde', kind: 'military', stance: 'conflict', announced: 3, starts: 7, ends: 16 }];
    // the plain odds (2 factions at 10: half the cap) plus the event's 0.5 over 4 cards
    const t = tallyRolls(s, 'quest', 1200, 4);
    expect(t).toEqual({ woods: 154, horde: 159 }); // 313 of 1200: 0.125 (half the cap, point 1556) + 0.125 (0.5 over 4 cards) a card
    expect(runningRelations(s).length).toBe(1);
    // a military event adds nothing to the office's offers
    const o = tallyRolls(s, 'offer', 1200, 3);
    expect(o).toEqual({ horde: 44, woods: 30 }); // 74 of 1200: the plain 0.056 an offer only
    // a trade event deals Supply offers (an office that deals only Supply still takes them); an intelligence event Merc loans (none at a Supply-only office)
    s.factions!.relations = [{ id: 'rel1', a: 'woods', b: 'horde', kind: 'trade', stance: 'alliance', announced: 3, starts: 7, ends: 16 }];
    s.rng = seedRng(7);
    const ev = Array.from({ length: 600 }, () => rollDeal(s, 'offer', 3, ['supply'])).filter(d => d?.event).length;
    expect(ev).toBe(104); // 600 x 0.5 / 3 = 100 expected
    s.factions!.relations[0]!.kind = 'intelligence';
    expect(Array.from({ length: 600 }, () => rollDeal(s, 'offer', 3, ['supply'])).filter(d => d?.event).length).toBe(0);
  });
});

describe('the board and the office (D-1103 points 397-402)', () => {
  it('a faction card: the envoy, its free favour, a weird mod half the time, its reward from the faction\'s table with a Favour row', () => {
    const s = withFavour({ empire: 1000, woods: 1000, horde: 1000, isles: 1000 });
    let cards: Quest[] = [];
    for (let w = 0; w < 20 && cards.filter(q => q.faction).length < 3; w++) { s.rng = seedRng(100 + w); cards = [...cards, ...makeBoard(s)]; }
    const f = cards.filter(q => q.faction).slice(0, 3);
    expect(f.map(q => ({ d: q.difficulty, f: q.faction!.id, weird: q.faction!.weird ?? null, favour: q.faction!.favour, foot: broughtBy(q.faction), hook: q.hook }))).toEqual([
      // D-1219: the enemy deal's weights (the 36 types) moved the foes; D-1185: the board draws no Resist star, so the cards and envoys moved; D-1179: the paper's weights moved the dice (was Cato, Malia);
      // D-1178: the relic row deals from week 1, so the pulls' dice and the envoys moved; D-1103 point 1117: a race ask only the faction's own, so the weird dice moved
      { d: 'easy', f: 'empire', favour: { empire: 1.3 }, foot: 'Brought by Wushan, court scribe of Eastern Empire', weird: { kind: 'skill', skill: 'Alchemy' },
        hook: `To the honoured captain, greetings. Her Radiance wonders, humbly, whether you might look into the plants near ${questPlace(s, f[0]!)}.` },
      { d: 'easy', f: 'isles', favour: { isles: 0.4 }, foot: 'Brought by Atmojo, trade captain of Southern Isles', weird: null,
        hook: `Ahoy, friend! There be ensorcelled thralls at ${questPlace(s, f[1]!)}, and the Prince wants ’em gone. What say ye?` },
      { d: 'easy', f: 'horde', favour: { horde: 0.4 }, foot: 'Brought by Gulvluz, slave trader of Orc Horde', weird: null, // D-1103 point 1588: weird mods at 30%, this card none
        hook: `Oi! Warchief got a job. Mermen at ${questPlace(s, f[2]!)}. Go smash ’em.` },
    ]); // Lv 1 easy cards: tiny budgets, so tenths of a point (10%; 30% with a weird mod)
  });
  it("D-1219: a military conflict's quest is fought against the other side's own forces (its faction type); elsewhere a faction type is dealt at a tenth of an ordinary type's weight, never on its own faction's card", () => {
    const s = withFavour({ woods: 1000, horde: 1000 });
    s.week = 10;
    s.factions!.relations = [{ id: 'rel1', a: 'woods', b: 'horde', kind: 'military', stance: 'conflict', announced: 3, starts: 7, ends: 16 }];
    const cards: Quest[] = [];
    for (let w = 0; w < 60; w++) { s.rng = seedRng(300 + w); cards.push(...makeBoard(s)); }
    const conflict = cards.filter(q => q.faction?.event === 'rel1');
    expect(conflict.length).toBeGreaterThan(5);
    for (const q of conflict) expect([q.faction!.id, q.foeType]).toEqual([q.faction!.id, q.faction!.id === 'woods' ? 'Orc Horde' : 'Elven Woods']);
    const rest = cards.filter(q => q.faction?.event !== 'rel1');
    for (const q of rest.filter(x => x.faction)) expect(ENEMY_TYPE[q.foeType]!.faction).not.toBe(FACTION[q.faction!.id]!.race);
    const ordinary = ENEMY_TYPES.filter(t => !t.faction).length, share = (ENEMY_TYPES.length - ordinary) * P.quest.factionFoeWeight;
    expect(P.quest.factionFoeWeight).toBe(0.1);
    expect(share / (ordinary + share)).toBeCloseTo(0.032, 3); // nine at a tenth each: about a third of one ordinary type's share, 3% of the cards
    expect([rest.length, rest.filter(q => ENEMY_TYPE[q.foeType]!.faction).length]).toEqual([143, 3]); // golden on these seeds (3% of 143: about 4.3; point 1556 moved it)
  });
  it('a faction pull: its own table with the Favour row at Common, the budget left at 5 gold a point', () => {
    const s = withFavour({ woods: 40 }), kinds: Record<string, number> = {};
    s.rng = seedRng(9);
    for (let i = 0; i < 400; i++) for (const d of factionLoot(s, 'woods', 684, { difficulty: 'medium', level: 11, deal: true }).drops) {
      const k = d.kind === 'goods' ? (d.good === favourKey('woods') ? 'favour' : 'goods') : d.kind === 'item' ? `${d.item.kind}${d.item.form ? `:${d.item.form}` : ''}` : d.kind === 'ticket' ? d.ticket.kind : d.kind;
      kinds[k] = (kinds[k] ?? 0) + 1;
      if (k === 'favour' && d.kind === 'goods') expect(d.value).toBe(d.qty * 5);
    }
    // the elves lean XP items (every Skill XP form x5) and deal their own specific raise and Skill XP; the Favour row takes the budget left
    // D-1139 (the goods paper pass: the ticket and box weights refitted, the Skill XP scales and easy rewards re-derived): the 400 pulls' kinds moved
    // D-1169 (loot recruits x2.5, the multipliers x1.22: the weights refitted): the 400 pulls' kinds moved again
    // D-1178: the relic row deals from week 1 (no Forge gate), so relic tickets join the 400 pulls and the kinds moved
    // D-1179: the relic weight 1.33 → 0.181 (one relic a merc, less the Reliquary's), the other weights refitted: the kinds moved again
    // D-1103 points 710-711 (the Reliquary outside R63, the relic weight 0.181 → 0.335; the toggles back): the kinds moved again
    // D-1103 point 977 (P.loot.ticketWeights refitted on the paper: recruit 0.189 → 0.41, relic 0.335 → 0.977; the goods' values re-derived): the kinds moved again
    // D-1237: a relic ticket deals no leans (no s.rng draws), so the kinds moved again
    // D-1103 point 1014: the weights refitted (0.509 / 0.297 / 1.37 / 0.448; was goods 56, recruit 21, relic 40, skillXp:random 66); D-1238: the ticket weights refitted with the orb rows (0.462 / 0.262 / 1.24 / 0.412), so the dealt counts moved
    // D-1103 point 1073: 1.5 relic tickets a merc a tier (the weights refitted 0.692 / 0.568 / 4.13 / 0.771): relics 38 → 76, Skill XP and recruits give way
    // D-1103 points 1114, 1115 (the quests' odds raised; captive tickets half a tier as recruits; the weights refitted 0.771 / 0.148 / 3.99 / 0.842): the kinds moved again
    // D-1103 point 1120 (the office's fewer, standing offers: the ticket weights refitted 1.42 / 0.273 / 6.13 / 1.16): the kinds moved again
    // D-1103 point 1151 (a box's relic and stretched Skill XP or potion only on its first draw): the box contents' draws moved the rng
    // D-1103 point 1276 (medium's odds 44.5 / 44.5 / 10 / 1, adding to 100): the kinds moved again
    // D-1103 point 1334 (the paper re-applied after point 1310: the ticket weights refitted 1.54 / 0.295 / 6.63 / 1.16): the kinds moved again
    // D-1103 points 1348-1355 (the paper re-derived and applied: the ticket weights refitted 2.19 / 0.423 / 10.3 / 1.24, the goods one size): the kinds moved again
    // D-1103 points 1378, 1380 (no forced Lore starter; the world level from the rungs' landing levels): the dice moved again
    // D-1103 point 1463 (purchases 2 a week in every tier: a shorter game, so the ticket rows refitted 7.56 / 1.46 / 52.6 / 1.33 to deal a
    // game's tickets over fewer quests): tickets take more of each pull (relics 79 → 118, recruits 27 → 48), items and goods less
    // D-1103 point 1504 (a pulled unit ticket costs a 10-gold token and rolls its star: the rng and the budget left moved): the kinds moved again
    // D-1103 point 2454 (the items' own weights, here the `early` ones: no Reliquary; the elves' lean on both Skill XP rows): the kinds moved again
    // D-1103 point 2459 (relics give way to the items, one weight before and after the Reliquary): items 16 → 89, relics 129 → 80
    expect(kinds).toEqual({ box: 8, favour: 35, goods: 41, heal: 16, 'raise:best': 2, 'raise:specific': 2, recruit: 43, relic: 80, rerollAttack: 1, 'skillXp:generic': 49, 'skillXp:random': 3, 'skillXp:specific': 16 });
  });
  it('a won faction quest pays its free favour; a lost one pays none', () => {
    const s = withFavour({ woods: 40 }), q = makeBoard(s)[0]!;
    q.faction = stampDeal(s, { faction: FACTION.woods! }, q.id, q.budget, true);
    const pay = (result: 'win' | 'wipe'): number => {
      const t = structuredClone(s);
      t.quest.run = { quest: q, squad: [], at: 0, hp: {}, banked: { gold: 0, goods: {}, tickets: [] }, fightsWon: 0, injuries: {}, skillUse: {}, log: [], result } as never;
      bankRun(t, []);
      if (result === 'win') { // D-1174: the reward screen lists it (the text UI's reward line)
        expect((t.quest.run as { favour?: string[] }).favour!.length).toBe(1);
        expect(QUEST_SCREENS.reward!(t).join('\n')).toMatch(/Favour: Elven Woods favour \+/);
      }
      return t.stock[favourKey('woods')]!;
    };
    expect(pay('win')).toBe(40 + q.faction.favour.woods!);
    expect(pay('wipe')).toBe(40);
  });
  it('the office: a faction offer leans the faction\'s goods, is sent by one of its givers (E-0470) and pays its surplus as a faction pull', () => {
    const s = withFavour({ isles: 1000, empire: 1000 });
    s.base.buildings[OFFICE] = makeBuilding(OFFICE);
    const got: unknown[] = [];
    for (let w = 0; w < 30 && got.length < 3; w++) {
      s.rng = seedRng(200 + w);
      if (s.contracts) s.contracts.offers = []; // D-1103 point 1120: offers stand; clear to deal a fresh board
      dealBoard(s, []);
      for (const o of s.contracts.offers) if (o.faction) { expect(QUEST_GIVERS.factions[o.faction.id]).toContain(o.client); got.push({ kind: o.kind, f: o.faction.id, text: o.text.slice(o.client.length + 2), favour: o.faction.favour }); }
    }
    expect(got).toEqual([
      // D-1103 point 977: a T1 unit is 0.379 WP (was 1), so the bundle is 3 wood for about the same WP; point 1348: one goods size, 0.201 WP, so 6 wood (was 3 for 14 gold)
      { f: 'isles', favour: { isles: 0.1 }, kind: 'supply', text: 'wants 6 wood for 15 gold.' },
      // D-1136: the base's own goods (ownGoods) hold every line's build materials now, so the Supplies' goods moved
      { f: 'empire', favour: { empire: 0.1 }, kind: 'supply', text: 'wants 6 stone for 15 gold.' }, // point 1348: 6 stone (was 3 for 14 gold)
      // D-1103 point 977: iron's unit is 0.916 WP (was 3.15), so one iron (the floor) paid 11 gold; point 1348: iron one 0.201 WP unit, so 6 iron, its surplus a tenth of a favour point and a pull (was 1 iron for 11 gold, favour 0)
      { f: 'empire', favour: { empire: 0.1 }, kind: 'supply', text: 'wants 6 iron for 13 gold + 1 games.' /* D-1103 points 710-711: the seeded name moved */ }, // D-1179: the envoy's name moved (was Bo) // D-1139: S an offer re-derived (contracts.surplusWp), its favour 0.2; D-1178: the envoy's name moved with the dice
    ]); // a tier-1 office at threat Lv 1: one Supply a week, S about 3 gold (paid in gold: under a favour point)
  });
});

describe('D-1103 point 1117: a faction asks only for its own race', () => {
  it('over many rolls every race answer is the faction\'s own', () => {
    for (const f of FACTIONS) {
      const r = seedRng(11), races = new Set<string>();
      for (let i = 0; i < 400; i++) { const w = rollWeird(r, f); if (w.kind === 'race') races.add(w.race); }
      expect([...races]).toEqual([f.race]);
    }
  });
});

describe('D-1103 point 1122: a quest whose weird mod needs a skill leans its checks to it', () => {
  it('about 75% of such quests\' checks ask the needed skill; other quests keep their own dice', () => {
    const s = withFavour({ empire: 1000, woods: 1000, horde: 1000, isles: 1000, tribes: 1000 });
    let hit = 0, all = 0;
    for (let w = 0; w < 200; w++) {
      s.rng = seedRng(900 + w);
      for (const q of makeBoard(s)) {
        const need = q.faction?.weird?.kind === 'skill' ? q.faction.weird.skill : null;
        if (!need) continue;
        for (const n of q.nodes) if (n.kind === 'check') { all++; if (n.skill === need) hit++; }
      }
    }
    expect(all).toBeGreaterThan(25); // D-1103 point 1588: weird mods at 30% (was half), so fewer such checks
    expect(hit / all).toBeGreaterThan(0.65);
    expect(hit / all).toBeLessThan(0.9);
  });
});

describe('D-1103 point 1180: the Broker\'s Hall\'s side quests come from factions too', () => {
  it('with the Embassy up and a faction dealing, some requests are its (one of its givers the client), and none without the Embassy', async () => {
    const { dealRequest } = await import('../src/engine/contracts/broker');
    const f = FACTIONS[0]!, s = withFavour({ [f.id]: 200 });
    s.base.buildings.Prison = makeBuilding('Prison');
    s.rng = seedRng(7);
    const rs = Array.from({ length: 60 }, () => dealRequest(s));
    const theirs = rs.filter(r => r.faction?.id === f.id);
    expect(theirs.length).toBeGreaterThan(0);
    for (const r of theirs) { expect(QUEST_GIVERS.factions[f.id]).toContain(r.client); expect(r.faction!.favour).toBeDefined(); } // E-0470: one of its own givers
    const t = newGame({ seed: 5 });
    t.rng = seedRng(7);
    expect(Array.from({ length: 60 }, () => dealRequest(t)).some(r => r.faction)).toBe(false);
  });
});

describe('D-1103 point 1333: a conflict deals one of its works for sure in its opening week', () => {
  const ev = (kind: RelationEvent['kind'], starts: number): RelationEvent => ({ id: 'rOpen', a: 'woods', b: 'horde', kind, stance: 'conflict', announced: starts - 3, starts, ends: starts + 8 });
  it('a War starting this week: a board card is its quest, every seed; the week after, only the usual odds', async () => {
    for (let seed = 1; seed <= 12; seed++) {
      const s = withFavour({ woods: 20, horde: 20 }, seed);
      s.factions!.relations = [ev('military', s.week)];
      s.rng = seedRng(900 + seed);
      const cards = makeBoard(s).filter(q => q.faction?.event === 'rOpen');
      expect(cards.length).toBeGreaterThanOrEqual(1);
      expect(['woods', 'horde']).toContain(cards[0]!.faction!.id);
    }
    // D-1103 point 1344 (the designer: "conflict quest should come whatever your favour is."): neither side past 10, even one below 0, still deals it
    for (const f of [{ woods: 5, horde: 5 }, { woods: -20, horde: 0 }]) {
      const low = withFavour(f);
      low.factions!.relations = [ev('military', low.week)];
      expect(makeBoard(low).some(q => q.faction?.event === 'rOpen')).toBe(true);
    }
    // a relation event that is not a conflict keeps point 408's gate: below 10 it deals nothing
    const { eventSides } = await import('../src/engine/factions/deals');
    const calm = withFavour({ woods: 5, horde: 5 });
    expect(eventSides(calm, { a: 'woods', b: 'horde', stance: 'conflict' })).toEqual(['woods', 'horde']);
    expect(eventSides(calm, { a: 'woods', b: 'horde', stance: 'alliance' })).toEqual([]);
  });
  it('a Trade war starting this week: a new office offer is its Supply request, every seed (a Cold war the same, its loan from an office tier 2 on)', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const s = withFavour({ woods: 20, horde: 20 }, seed);
      s.base.buildings[OFFICE] = makeBuilding(OFFICE);
      s.factions!.relations = [ev('trade', s.week)];
      s.rng = seedRng(700 + seed);
      if (s.contracts) s.contracts.offers = [];
      dealBoard(s, []);
      const got = s.contracts.offers.filter(o => o.faction?.event === 'rOpen');
      expect(got.length).toBeGreaterThanOrEqual(1);
      expect(got[0]!.kind).toBe('supply');
    }
    // D-1103 point 1444: a Cold war at a tier-1 office (Supply only, no captive in the pens) can't be an offer: it is a quest card instead
    for (let seed = 1; seed <= 3; seed++) {
      const s = withFavour({ woods: 20, horde: 20 }, seed);
      s.base.buildings[OFFICE] = makeBuilding(OFFICE);
      s.factions!.relations = [ev('intelligence', s.week)];
      if (s.contracts) s.contracts.offers = [];
      const before = s.quest.board.length;
      dealBoard(s, []);
      expect(s.contracts.offers.some(o => o.faction?.event === 'rOpen')).toBe(false);
      expect(s.quest.board.length).toBe(before + 1);
      expect(s.quest.board.filter(q => q.faction?.event === 'rOpen')).toHaveLength(1);
    }
  });
  // D-1103 point 1444 (the designer: "so i asked you whenever cold war / conflict breaks out, a related quest is guarnateed right? its missing?")
  it('point 1444: with no office, a Trade or Cold war deals a quest card; on a full office board, one place more; never twice', () => {
    for (const kind of ['trade', 'intelligence'] as const) for (let seed = 1; seed <= 6; seed++) {
      const s = withFavour({ woods: 2, horde: 2 }, seed);
      delete s.base.buildings[OFFICE];
      s.factions!.relations = [ev(kind, s.week)];
      dealBoard(s, []);
      const cards = s.quest.board.filter(q => q.faction?.event === 'rOpen');
      expect(cards, `${kind} seed ${seed}`).toHaveLength(1);
      expect(['woods', 'horde']).toContain(cards[0]!.faction!.id);
      expect(cards[0]!.nodes.length).toBeGreaterThan(0);
      // the office built the same week: the conflict's work is on the board already, so no second card (its offers roll the usual odds)
      s.base.buildings[OFFICE] = makeBuilding(OFFICE);
      dealBoard(s, []);
      expect(s.quest.board.filter(q => q.faction?.event === 'rOpen')).toHaveLength(1);
    }
    // a full office board (its offers standing): the Trade war's offer comes as one place more
    for (let seed = 1; seed <= 6; seed++) {
      const s = withFavour({ woods: 20, horde: 20 }, seed);
      s.base.buildings[OFFICE] = makeBuilding(OFFICE);
      s.contracts.offers = [];
      dealBoard(s, []);
      const full = s.contracts.offers.length;
      expect(full).toBeGreaterThan(0);
      s.factions!.relations = [ev('trade', s.week)];
      dealBoard(s, []);
      expect(s.contracts.offers).toHaveLength(full + 1);
      expect(s.contracts.offers.filter(o => o.faction?.event === 'rOpen')).toHaveLength(1);
    }
  });
});

describe('D-1103 point 1410: the Embassy\'s first week guarantees a faction quest', () => {
  it('the first board with the Embassy standing has a faction card on every seed, even with no faction at 10; once a game', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const s = newGame({ seed });
      expect(makeBoard(s).some(q => q.faction)).toBe(false); // no Embassy: nothing
      s.base.buildings[EMBASSY] = makeBuilding(EMBASSY);
      s.rng = seedRng(700 + seed);
      const cards = makeBoard(s).filter(q => q.faction);
      expect(cards.length).toBeGreaterThanOrEqual(1);
      expect(s.factions?.firstQuest).toBe(s.week);
      s.rng = seedRng(700 + seed);
      expect(makeBoard(s).some(q => q.faction)).toBe(false); // the next board: the usual odds (no faction at 10: none)
    }
    // with a faction at 10 or more, the guaranteed card is one that deals work
    const s = withFavour({ woods: 30 });
    delete s.factions!.firstQuest;
    expect(makeBoard(s).filter(q => q.faction).map(q => q.faction!.id)).toContain('woods');
  });
});

// engine/factions/deals: faction quests and requests (D-1124; docs/design/factions.artifact.html "Faction quests", "How a faction deal is
// rolled", "Weird mods"; D-1103 points 396-408, 429, 489). No second quest system: each quest card the board rolls and each offer the
// Contracts Office rolls first rolls faction-or-not (rollDeal); a faction deal is the same card with its faction stamped on it (DealFaction):
// the envoy who brings it, a quest's weird mod (half of them), the free favour a win pays (by faction, a relation event's split in), its
// rolls leaning the faction's favoured rows x5 (leanPick), and its reward pulled from the faction's own loot table with a Favour row.
// Before the Embassy, and for a faction below 10, nothing is dealt: no draw at all, so a game without factions plays as before.

import { P } from '../params';
import { FACTION, FACTIONS, NO_FACTION, type FactionDef } from '../data/factions';
import { RACES, WORK_SKILLS, raceLabel, raceWord } from '../data';
import type { DealFaction, GameState, OfferKind, RelationEvent, WeirdMod } from '../types';
import { float, pick, weighted, type RngState } from '../rng';
import { factionPerson, factionPersonSeen, givenOf } from '../names';
import { addFavour, factionsOpen, favour, questsOpen } from './index';
import { otherSide, relationOf, runningRelations } from './relations';

// ------------------------------------------------------------ the faction-or-not roll (point 402) and which faction (point 405)

/** D-1103 point 405: a faction's pick weight: 0 below favour 10 (or before the Embassy), 1 from 10, +1 at each value step reached (40, 160, 640). */
export const dealWeight = (s: GameState, id: string): number =>
  questsOpen(s, id) ? 1 + P.factionDeals.weightSteps.filter(x => favour(s, id) + 1e-9 >= x).length : 0;
/** The factions dealing work now (favour 10 or more, the Embassy built; point 408: a faction below 10 deals none). */
export const dealingFactions = (s: GameState): FactionDef[] => FACTIONS.filter(f => dealWeight(s, f.id) > 0);
/**
 * D-1103 points 402, 407: the odds a quest card (or a Contracts Office offer) is a faction one, outside relation events: at the cap about
 * one faction deal a week, quests to requests 2 : 1 over the page's 4 cards and 3 offers; below the cap x (the weights' sum) / cap.
 * Point 1556 (the designer: "faction quest is target 1/4" / "1/4 chance for each"; point 1555's spread over the week's cards withdrawn,
 * "the "regardless of board size" is bad"): a quest card is a faction one with P.factionDeals.cardOdds at the cap, on any board, so a
 * bigger board deals more of them.
 */
export function dealOdds(s: GameState, slot: 'quest' | 'offer'): number {
  const D = P.factionDeals, sum = dealingFactions(s).reduce((a, f) => a + dealWeight(s, f.id), 0);
  const per = slot === 'quest' ? D.cardOdds : (D.perWeek * (1 - D.questShare)) / D.offers;
  return per * Math.min(1, sum / D.cap);
}
/**
 * D-1103 points 387, 390-391: the slot a relation event's work comes in and the offer kinds it deals: military quest cards; trade Supply and
 * relic requests; intelligence Merc loans and captive sales (D-1137: the relic and captive kinds as one-off faction offers).
 */
export const relationSlot = (e: Pick<RelationEvent, 'kind'>): { slot: 'quest' | 'offer'; kinds?: readonly OfferKind[] } =>
  e.kind === 'military' ? { slot: 'quest' } : { slot: 'offer', kinds: e.kind === 'trade' ? ['supply', 'relic'] : ['loan', 'captive'] };

/**
 * The sides of a relation event that deal its work. D-1103 point 1344 (the designer: "conflict quest should come whatever your favour is."):
 * a conflict's sides deal whatever the company's favour with them, once the Embassy stands (factionsOpen); any other event's sides only
 * from favour 10 (questsOpen, point 408).
 */
export const eventSides = (s: GameState, e: Pick<RelationEvent, 'a' | 'b' | 'stance'>): string[] =>
  [e.a, e.b].filter(id => (e.stance === 'conflict' ? factionsOpen(s) : questsOpen(s, id)));
/** A faction deal as rolled: its faction, and the relation event that dealt it (absent: the plain roll). */
export interface DealPick { faction: FactionDef; event?: RelationEvent }
/**
 * Point 402: a card or an offer first rolls whether it is a faction one. One draw: under the plain odds (dealOdds) a faction by weight;
 * else under each running relation event's P.factionDeals.relation.deals a week spread over the slots of its kind (`n`, this week's), one of
 * its sides that deal (eventSides: a conflict's whatever the favour, point 1344; another event's past 10; point 405: an event's own odds ignore favour); else none. `kinds`: the offer kinds the office can deal now (an event
 * none of whose kinds it can deal adds nothing). No draw at all when nothing can be dealt, so a game with no faction past 10 plays as before.
 */
export function rollDeal(s: GameState, slot: 'quest' | 'offer', n: number, kinds: readonly string[] = []): DealPick | null {
  const open = dealingFactions(s), base = dealOdds(s, slot), per = Math.min(1, P.factionDeals.relation.deals / Math.max(1, n));
  const evs = runningRelations(s).flatMap(e => {
    const at = relationSlot(e), sides = eventSides(s, e);
    return at.slot === slot && (!at.kinds || at.kinds.some(k => kinds.includes(k))) && sides.length ? [{ e, sides }] : [];
  });
  if (base + per * evs.length <= 0) return null;
  const u = float(s.rng);
  if (u < base) return { faction: weighted(s.rng, open, f => dealWeight(s, f.id)) };
  for (let i = 0; i < evs.length; i++) if (u < base + per * (i + 1)) return { faction: FACTION[pick(s.rng, evs[i]!.sides)]!, event: evs[i]!.e };
  return null;
}

/**
 * D-1103 point 1333 (the designer: "when a cold war / conflict opens, it should GUARANTEE one of their quests at that week (i.e., guaranteed
 * conflict quest on conflict opening week)"): each conflict starting this week (a War, a Trade war, a Cold war) deals one of its own works
 * this week for sure: the first card or offer of its slot is its deal, from either side whatever the company's favour (point 1344;
 * the Embassy built). An offer slot needs one of the event's kinds the office can deal (`kinds`).
 * The callers put these first and roll the rest as before (rollDeal).
 */
export function openingDeals(s: GameState, slot: 'quest' | 'offer', kinds: readonly string[] = []): DealPick[] {
  return runningRelations(s).filter(e => e.stance === 'conflict' && e.starts === s.week).flatMap(e => {
    const at = relationSlot(e), sides = eventSides(s, e);
    if (at.slot !== slot || (at.kinds && !at.kinds.some(k => kinds.includes(k))) || !sides.length) return [];
    return [{ faction: FACTION[sides.length > 1 ? pick(s.rng, sides) : sides[0]!]!, event: e }];
  });
}

/**
 * D-1103 point 1410 (the designer: "the first week an embassy opens, it should guarantee a faction quest"): the first board made with the
 * Embassy standing deals one faction quest for sure, once a game (FactionsState.firstQuest): from the factions dealing work (by dealWeight),
 * else from the one with the highest favour (ties at random), so it comes even before any faction reaches 10. Null otherwise.
 */
export function embassyDeal(s: GameState): DealPick | null {
  if (!factionsOpen(s) || s.factions?.firstQuest != null) return null;
  const open = dealingFactions(s), top = Math.max(...FACTIONS.map(f => favour(s, f.id)));
  const faction = open.length ? weighted(s.rng, open, f => dealWeight(s, f.id)) : pick(s.rng, FACTIONS.filter(f => favour(s, f.id) >= top - 1e-9));
  (s.factions ??= { lanes: {}, blueprints: [] }).firstQuest = s.week;
  return { faction };
}

/** D-1103 point 1657: the faction whose first-work event (favour 10) is this week's deals one of the board's cards for sure. */
export function firstWorkDeal(s: GameState): DealPick | null {
  const q = s.factions?.questFrom, f = q?.week === s.week ? FACTION[q.id] : undefined;
  if (!f) return null;
  s.factions!.firstQuest ??= s.week; // the Embassy's first faction quest too
  return { faction: f };
}

// ------------------------------------------------------------ leans (points 401-402, 429)

/** Point 429: a roll a faction deal makes weighs the faction's favoured rows x5 (no faction: an even pick). */
export function leanPick<T extends string>(r: RngState, xs: readonly T[], favoured: readonly string[] | undefined): T {
  return favoured?.length ? weighted(r, xs, x => (favoured.includes(x) ? P.factionDeals.lean : 1)) : pick(r, xs);
}
/** The faction of a deal, or undefined. */
export const factionOf = (d: DealFaction | undefined): FactionDef | undefined => (d ? FACTION[d.id] : undefined);

// ------------------------------------------------------------ weird mods (points 402-407)

/** The 26 answers: the 17 non-battle skills and the 9 races (point 407: backgrounds removed). */
export const WEIRD_ANSWERS: readonly WeirdMod[] = [...WORK_SKILLS.map(skill => ({ kind: 'skill' as const, skill })), ...RACES.map(race => ({ kind: 'race' as const, race }))];
const answerKey = (w: WeirdMod): string => (w.kind === 'skill' ? w.skill : w.race);
/** Point 402 ("Which", Claude's): the answer rolled with the faction's favours x5: its non-battle skills and its race. D-1103 point 1117
 *  (the designer: "for say wolfkin requests, the request for race should be that race. e.g., wolfkin requesting wofkin not dragonkin"):
 *  a race answer is only ever the faction's own race; the skills stay all 17. */
export function rollWeird(r: RngState, f: FactionDef): WeirdMod {
  const fav = [...f.skills, f.race], answers = WEIRD_ANSWERS.filter(w => w.kind === 'skill' || w.race === f.race);
  return weighted(r, answers, w => (fav.includes(answerKey(w)) ? P.factionDeals.lean : 1));
}
/** The card's words for it (point 402): "needs: Negotiation", "needs: an elf". */
export const weirdNeeds = (w: WeirdMod): string => `needs: ${w.kind === 'skill' ? w.skill : `${/^[aeiou]/i.test(raceWord(w.race)) ? 'an' : 'a'} ${raceWord(w.race)}`}`;
/** The rule in words, both UIs. */
export function weirdText(w: WeirdMod): string {
  const D = P.factionDeals, pc = Math.round((1 - D.weirdSquad) * 100), x = w.kind === 'skill' ? D.weirdAnswerSkill : D.weirdAnswer, net = Math.round(D.weirdSquad * x * 100) / 100;
  const pay = Math.round((D.weirdPay - 1) * 100), paid = pay ? `; pays +${pay}% reward` : ''; // D-1103 point 1588
  return w.kind === 'skill'
    ? `the squad deals ${pc}% less damage; a merc whose ability is built on ${w.skill} hits x${x} (x${net} in all)${paid}`
    : `the squad deals ${pc}% less damage; ${raceLabel(w.race)} mercs hit x${x} (x${net} in all) with their own skill${paid}`;
}

// ------------------------------------------------------------ the free favour (points 402, 489)

/** A gold value in favour points (D-1103 point 377: 0.5 WP a point, 5 gold at the peg). */
export const favourPoints = (gold: number): number => gold / (P.factions.favourWp * P.base.wpToGold);
/**
 * Points 402, 489: the free favour a won deal pays, by faction: `share` of `gold` (a quest's 10%, 30% with a weird mod, of its budget; a
 * request's 10% of its surplus); while its faction is a side of a running relation event, a conflict's x1.5 to it and x-1 to the other side,
 * an alliance's x0.5 to each ally. To a tenth of a point (favour is fractional, as the Embassy makes it).
 */
export function favourStamp(s: GameState, id: string, share: number, gold: number): Record<string, number> {
  const pts = favourPoints(share * gold), e = relationOf(s, id), r1 = (x: number): number => Math.round(x * 10) / 10;
  if (!e) return { [id]: r1(pts) };
  const k = P.factionDeals.stance[e.stance]!;
  return { [id]: r1(pts * k.side), [otherSide(e, id)]: r1(pts * k.other) };
}
/** Pay a won deal's free favour (outside its budget); before the Embassy nothing moves (addFavour). Returns the report lines. */
export function payFavour(s: GameState, d: DealFaction | undefined, why: string): string[] {
  if (!d) return [];
  return Object.entries(d.favour).flatMap(([id, n]) => { const l = addFavour(s, id, n, why); return l ? [l] : []; });
}
/** The free favour in words: "+14 Elven Woods favour" / "+21 Northern Jarldom, −14 Orc Horde favour". */
export const favourWords = (d: DealFaction): string =>
  Object.entries(d.favour).map(([id, n]) => `${n >= 0 ? '+' : '−'}${Math.abs(n)} ${FACTION[id]?.name ?? id} favour`).join(', ');

// ------------------------------------------------------------ the envoy and the card's words (point 397)

/** The envoy's title from the roster ("An emissary" → "emissary"). */
export const envoyTitle = (f: FactionDef): string => f.envoy.replace(/^(an?|the) /i, '');
/** D-1186 (E-0418 names-spec.md section 1): the faction's one envoy for the game, engine-named from its race (no rng); its first name. */
export const envoyName = (s: GameState, f: FactionDef): string => givenOf(factionPerson(s, f, 'envoy').name);
/** D-1186: the faction's people in words, both UIs (read only): "Jarl Halvard Torsvik; a shieldbearer, Sigrid Lund, brings its work". */
export function factionPeopleLine(s: GameState, f: FactionDef): string {
  const lead = factionPersonSeen(s, f.id, 'leader'), env = factionPersonSeen(s, f.id, 'envoy');
  return `${f.leader}${lead ? ` ${lead.name}` : ''}; ${f.envoy.toLowerCase()}${env ? `, ${env.name},` : ''} brings its work`;
}
/** The card's foot (point 397): "Brought by Sera, emissary of Elven Woods"; a "no faction" card has none. */
export const broughtBy = (d: DealFaction | undefined): string => {
  const f = factionOf(d);
  return f ? `Brought by ${d!.envoy}, ${envoyTitle(f)} of ${f.name}` : '';
};
/** The deal's sender: "Sera, emissary of Elven Woods" (a request's client), or the plain client. */
export const senderOf = (d: DealFaction | undefined, plain: string): string => { const f = factionOf(d); return f ? `${d!.envoy}, ${envoyTitle(f)} of ${f.name}` : plain; };
export const dealFactionName = (d: DealFaction | undefined): string => factionOf(d)?.name ?? NO_FACTION;

/**
 * The template fallback of a faction quest's hook with the AI off, in the style of the roster's sample line (data/factions.ts `line`):
 * {foes} and {place} filled from the card. Claude's wording; the AI writes the envoy's own line when it is on.
 */
const HOOK: Record<string, string> = {
  jarldom: 'The Jarl sends me. {Foes} at {place}. Bring blades. Silver when it is done.',
  kingdom: 'By royal decree of His Majesty the King: the company is hereby called upon to clear the {foes} from {place}. A fitting reward shall be paid.',
  empire: 'To the honoured captain, greetings. Her Radiance wonders, humbly, whether you might look into the {foes} near {place}.',
  isles: 'Ahoy, friend! There be {foes} at {place}, and the Prince wants ’em gone. What say ye?',
  tribes: '{Foes}. {Place}. Chieftain says you hunt with us.',
  bazaar: 'Psst. A little bird says {foes} sit at {place}. Deal with them, and nobody asks questions. Deal?',
  woods: 'Where {place} lies grey and still, / the {foes} wake. The fort shall bring them ill.',
  throne: 'Contract. Task: clear the {foes} from {place}. Fee: weighed in gold on delivery. For the Hoardlord.',
  horde: 'Oi! Warchief got a job. {Foes} at {place}. Go smash ’em.',
};
const cap = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);
export function factionHook(f: FactionDef, foes: string, place: string): string {
  const t = HOOK[f.id] ?? f.line, foe = foes.toLowerCase();
  return t.replace('{Foes}', cap(foe)).replace('{foes}', foe).replace('{Place}', cap(place)).replace('{place}', place);
}

/**
 * Stamp a deal's faction: the envoy (hashed; the AI renames it), a quest's weird mod at P.factionDeals.weirdChance (point 402: half; point 1588: 30%),
 * and the free favour on `gold` (a quest's budget, a request's surplus). `quest`: false for a request (10%, no weird mod).
 */
export function stampDeal(s: GameState, d: DealPick, key: string, gold: number, quest: boolean): DealFaction {
  const D = P.factionDeals, f = d.faction;
  const weird = quest && float(s.rng) < D.weirdChance ? rollWeird(s.rng, f) : undefined;
  const share = !quest ? D.bonus.request : weird ? D.bonus.weird : D.bonus.quest;
  return { id: f.id, envoy: envoyName(s, f), ...(d.event ? { event: d.event.id } : {}), ...(weird ? { weird } : {}), favour: favourStamp(s, f.id, share, gold) };
}

// ------------------------------------------------------------ debt (point 488, the events system's door)

/** D-1103 points 488, 490: the factions at or below the debt line (−10): In debt fires, Debt Collectors may come (the events system's). */
export const factionsInDebt = (s: GameState): FactionDef[] => FACTIONS.filter(f => favour(s, f.id) <= P.factionDeals.debtLine + 1e-9);

/** A deal's faction line for the screens: "Elven Woods (brought by Sera, emissary) · pays +14 Elven Woods favour on a win". */
export function dealLine(d: DealFaction | undefined): string {
  const f = factionOf(d);
  if (!f) return NO_FACTION;
  return `${f.name} · ${broughtBy(d)} · free favour on a win: ${favourWords(d!)}${d!.event ? ' (relation event)' : ''}`;
}

// The Notice Board: 3 quests a week + the reserve slot, value budgets and tickets, Company Prestige deeds.
// design/quests.md The board, The quest line, Rewards (D-0122, D-0126, D-0131 → D-0173, D-0133); base.md Company Prestige (D-0134, D-0163).
// Numbers: E-0013 C2 (exp/c2-economy.mjs makeQuest), in P.camp.

import { P } from '../params';
import * as R from '../rng';
import type { RngState } from '../rng';
import type { Campaign, CheckFail, CheckPass, NodeKind, Quest, QuestLength, QuestNode, Ticket, TokenKind, Unit } from '../types';
import { FAMILY_NAMES } from '../data/foes';
import { RACE_WEIGHT, type Race } from '../data/mercgen';
import { CHECK_SKILLS, SKILLS } from '../data/abilities';
import { traitsOf } from '../data/traits';
import * as T from '../text';
import { questRequest } from '../text/ai';

const C = P.camp;

// ------------------------------------------------------------ values (D-0133)

export const Pv = (L: number): number => C.pUnit * (1 + C.pSlope * (L - 1));
const curve = (s: number, step: number = C.starStep): number => step ** (2 * (s - 1));
/** R(s, L) = 4 × 1.59^(2(s−1)) × (1 + 0.1 (L − 1)) (D-0276 → its own steeper curve; D-0263 the level) */
export const recruitValue = (s: number, L = 1): number => C.recruitValue * curve(s, C.recruitStep) * (1 + C.recruitLevelStep * (Math.max(1, L) - 1));
export const materialValue = (s: number, L: number): number => C.materialValue * Pv(L) * curve(s);
/** D-0274: the pull ladder: start at the ticket's star; at each half star stop with its chance, else climb ½★; returns the final star */
export function rollPull(r: RngState, floor: number): number {
  let s = Math.max(1, Math.min(5, Math.round(floor * 2) / 2));
  while (s < 5 && !R.chance(r, (P.base.pullStop[s] ?? 100) / 100)) s += 0.5;
  return s;
}
/** D-0274: the ladder's exact odds from a floor: [star, chance 0–1] for each star it can end on */
export function pullOdds(floor: number): [number, number][] {
  const out: [number, number][] = [];
  let reach = 1;
  for (let s = Math.max(1, Math.min(5, Math.round(floor * 2) / 2)); s <= 5; s += 0.5) {
    const stop = s >= 5 ? 1 : (P.base.pullStop[s] ?? 100) / 100;
    out.push([s, reach * stop]); reach *= 1 - stop;
  }
  return out;
}
export const ticketValue = (t: Pick<Ticket, 'kind' | 'star' | 'level'>): number => (t.kind === 'recruit' ? recruitValue(t.star, t.level ?? 1) : materialValue(t.star, t.level ?? 1));
// ------------------------------------------------------------ shape (D-0245: lines grow with quest level)

/** fights (not counting the boss) and whether a boss ends the line, for a length at a quest level */
export function lineShape(len: QuestLength, L: number): { fights: number; boss: boolean } {
  const band = C.lines.find(b => L <= b.upTo) ?? C.lines[C.lines.length - 1]!;
  const [fights, boss] = band[len] ?? band.Marathon; // a save from before D-0249 may hold a 'Marathon'
  return { fights, boss: !!boss };
}
/**
 * The line (working, D-0245, D-0249): a check after the first fight and after every second one after it; Medium's `???` sits before the
 * last fight, the Marathon's two before the last fight and after the first check; the last fight is a 4-rank room when a boss follows or
 * the line is Medium or Marathon (a Short without a boss keeps its hallways); the Marathon's healing point sits after half its fights.
 */
export function questLine(len: QuestLength, L: number): (NodeKind | '???')[] {
  const { fights, boss } = lineShape(len, L), out: (NodeKind | '???')[] = [];
  for (let i = 1; i <= fights; i++) {
    out.push(i === fights && (boss || len !== 'Short') ? 'room' : 'fight');
    if (i < fights && i % 2 === 1) out.push('check');
  }
  const hidden = C.hidden[len] ?? 0;
  if (hidden >= 1) out.splice(out.length - 1, 0, '???');
  if (hidden >= 2) out.splice(out.indexOf('check') + 1, 0, '???');
  if (boss) out.push('boss');
  if (len === 'Marathon') { // after half the fights, the boss counted (D-0249)
    const half = Math.ceil((fights + (boss ? 1 : 0)) / 2);
    let seen = 0, at = out.length;
    for (let i = 0; i < out.length; i++) if (out[i] !== 'check' && out[i] !== '???' && ++seen === half) { at = i + 1; break; }
    out.splice(at, 0, 'rest');
  }
  return out;
}
/** the length part of V: 0.25 a fight (a boss counts 2) × the risk factor (D-0245) */
export function lengthFactor(len: QuestLength, L: number): number {
  const { fights, boss } = lineShape(len, L);
  return C.fightF * (fights + (boss ? C.bossFights : 0)) * C.riskF[len]!;
}
/** V = P(L) × star factor × length factor (quests.md Rewards, D-0245) */
export const questValue = (L: number, star: number, len: QuestLength): number => Pv(L) * C.starF[star - 1]! * lengthFactor(len, L);
/** merc XP scales with V's length part, the Short at the same level counting as one quest (D-0245; working: the first quest still levels) */
export const lengthXp = (len: QuestLength, L: number): number => lengthFactor(len, L) / lengthFactor('Short', L);
/** squads of 3 from week 1, 4 from Tier III (D-0165 → D-0173, D-0163); working: from Tier III every quest takes 4 */
export const squadSize = (tier: number): 3 | 4 => (tier >= C.squadBigTier ? C.squadBig : C.squadSmall) as 3 | 4;
/** stars unlocked by Prestige, each new star rare at first (D-0126) */
export const rollQuestStar = (r: RngState, tier: number): number => {
  const w = C.starOdds[Math.min(tier, C.starOdds.length) - 1]!;
  return 1 + R.weighted(r, w.map((_, i) => i), i => w[i]!);
};
/** squads of 3: three Short quests (D-0173); squads of 4: one Short, one Medium, one Marathon, dealt to the board's levels at random (D-0245) */
/** D-0249 → D-0260 → D-0271: a squad of 4 deals Short, Medium and Marathon; once Medium opens it is the norm (at most one Short), so a
 *  Marathon not yet open is dealt as a Medium; before Medium opens, all Shorts */
export function boardLengths(r: RngState, size: number, tier: number = 99): QuestLength[] {
  if (size <= 3 || tier < C.mediumTier) return ['Short', 'Short', 'Short'];
  return R.shuffle(r, ['Short', 'Medium', tier >= C.marathonTier ? 'Marathon' : 'Medium'] as QuestLength[]);
}

const GOOD: TokenKind[] = ['strength', 'block', 'dodge', 'blessed', 'keen', 'haste'];
const BAD: TokenKind[] = ['weak', 'vulnerable', 'cursed', 'slow'];
const WEAPONS = Object.values(SKILLS).filter(k => k.kind === 'weapon').map(k => k.name);
const pickKey = <K extends string>(r: RngState, odds: Record<string, number>, keys: K[]): K => R.weighted(r, keys, k => odds[k] ?? 0);

/** a ticket with its core facts rolled now, so its line can't contradict the pull (D-0160) */
export function makeTicket(r: RngState, kind: Ticket['kind'], star: number, level: number, place: string | null): Ticket {
  const facts: Ticket['facts'] = kind === 'recruit'
    ? { race: R.weighted(r, Object.keys(RACE_WEIGHT) as Race[], x => RACE_WEIGHT[x]), gender: R.chance(r, 0.5) ? 'man' : 'woman', background: R.pick(r, traitsOf('background')).name, weapon: R.pick(r, WEAPONS) }
    : { level, star, traits: R.weighted(r, P.base.traitCount, x => x[1])[0], bonus: rollPull(r, star) - star }; // D-0144: 1–3 traits; D-0160 → D-0274: the star (floor + bonus) rolled now on the ladder
  const t: Ticket = { kind, star, level, value: 0, facts, line: '' }; // D-0263: recruit tickets have a level too
  t.value = Math.round(ticketValue(t));
  t.line = T.ticketLine(t, place);
  return t;
}
export function genericTicket(star: number): Ticket {
  return { kind: 'recruit', star, level: 1, value: Math.round(recruitValue(star)), facts: {}, line: `🎟 A free ${star}★ recruit ticket (generic).`, generic: true };
}
/** a ticket with no quest line (the Mine's, the Merchant's): recruit facts roll at the pull; material facts now (D-0160) */
export function plainTicket(r: RngState, kind: Ticket['kind'], star: number, level: number, line: string): Ticket {
  if (kind === 'recruit') return { kind, star, level, value: Math.round(recruitValue(star, level)), facts: {}, line, generic: true };
  const t = makeTicket(r, 'material', star, level, null);
  return { ...t, line, generic: true };
}

export interface QuestSpec { level: number; star?: number; length?: QuestLength; beside?: Quest[]; ticket?: boolean } // beside: quests on the same new board; ticket: at least one (D-0271)

/** a quest: line, ??? roll, checks with their outcomes, the value split into tickets and gold (quests.md) */
export function makeQuest(r: RngState, camp: Campaign, spec: QuestSpec): Quest {
  const size = squadSize(camp.tier), L = Math.max(1, spec.level);
  const star = spec.star ?? rollQuestStar(r, camp.tier);
  const length = spec.length ?? 'Short';
  const shown = [...camp.board, ...(camp.reserve ? [camp.reserve] : []), ...(spec.beside ?? [])];
  const places = T.PLACES.filter(p => !shown.some(q => q.place === p.name));
  const family = R.pick(r, FAMILY_NAMES), place = R.pick(r, places.length ? places : T.PLACES), goal = R.pick(r, T.GOALS);
  const card = T.questCard(r, place, family, goal, shown.map(q => q.text.title));
  // the line: ??? is a fight or a check at 50 / 50, rolled now, shown on arrival (D-0059, D-0203 → D-0205)
  const kinds = questLine(length, L).map(k => (k === '???' ? { kind: (R.chance(r, 0.5) ? 'fight' : 'check') as NodeKind, hidden: true } : { kind: k, hidden: false }));
  const nodes: QuestNode[] = kinds.map((k, i) => {
    const n: QuestNode = { kind: k.kind, hidden: k.hidden, gold: 0, line: '' };
    if (k.kind === 'check') {
      const skill = R.pick(r, place.skills.filter(k => CHECK_SKILLS[k] || SKILLS[k]?.checkable)); // D-0261: never a magic skill
      const laterHidden = kinds.slice(i + 1).some(x => x.hidden);
      const pass = pickKey<CheckPass>(r, C.passOdds, laterHidden ? ['gold', 'buff', 'debuff', 'reveal', 'ticket'] : ['gold', 'buff', 'debuff', 'ticket']);
      const fail = pickKey<CheckFail>(r, C.failOdds, ['hurt', 'stress', 'harder']);
      const lines = T.checkLines(skill, fail);
      n.check = { skill, pass, fail, line: lines.line, passLine: lines.pass, failLine: lines.fail, ...(pass === 'buff' ? { token: R.pick(r, GOOD) } : pass === 'debuff' ? { token: R.pick(r, BAD) } : {}) };
      if (pass === 'ticket') n.check.ticket = makeTicket(r, 'recruit', 1, L, place.name); // D-0276: a 1★ recruit ticket, its facts rolled now (D-0160)
      n.line = lines.line;
    }
    return n;
  });
  // rewards: tickets rolled and subtracted, the rest is gold split evenly over the nodes; a boss always drops one (quests.md, D-0163)
  const V = questValue(L, star, length);
  const tStar = Math.max(1, Math.min(5, star - 1 + C.ticketStar[length]!));
  const roll = (): Ticket => makeTicket(r, R.chance(r, C.recruitShare) ? 'recruit' : 'material', tStar, L, place.name);
  const tickets: { t: Ticket; boss: boolean }[] = [];
  if (lineShape(length, L).boss) tickets.push({ t: roll(), boss: true });
  if (R.chance(r, C.drop[length]! + C.dropStar * (star - 1)) || (spec.ticket && !tickets.length)) tickets.push({ t: roll(), boss: false });
  const total = (): number => tickets.reduce((s, x) => s + ticketValue(x.t), 0);
  while (total() > C.ticketCap * V) { // downgrade the highest, then drop the extra ticket (E-0013 C2)
    const hi = [...tickets].sort((a, b) => b.t.star - a.t.star)[0]!;
    if (hi.t.star > 1) hi.t.star -= 0.5;
    else if (tickets.length > 1) tickets.splice(tickets.findIndex(x => !x.boss), 1);
    else break;
  }
  for (const x of tickets) {
    x.t.value = Math.round(ticketValue(x.t));
    if (x.t.kind === 'material' && x.t.facts.star !== x.t.star) { x.t.facts.star = x.t.star; x.t.facts.bonus = rollPull(r, x.t.star) - x.t.star; } // downgraded: the ladder from its new floor (D-0274)
    x.t.line = T.ticketLine(x.t, place.name);
  }
  const gold = Math.max(0, Math.round(V - total()));
  const per = Math.floor(gold / nodes.length);
  nodes.forEach((n, i) => { n.gold = i === nodes.length - 1 ? gold - per * (nodes.length - 1) : per; });
  const free = nodes.map((n, i) => i).filter(i => nodes[i]!.kind !== 'boss');
  tickets.forEach((x, k) => { const at = x.boss ? nodes.length - 1 : R.pick(r, free); nodes[at]!.ticket = k; });
  const q: Quest = {
    id: camp.nextQuest++, level: L, star, size, length, family, place: place.name, goal, atoms: card.atoms,
    expires: camp.week + R.int(r, C.expiry[0], C.expiry[1]) - 1, value: Math.round(V), gold, tickets: tickets.map(x => x.t), nodes, deed: false,
    text: { title: card.title, hook: card.hook, emoji: card.emoji },
  };
  q.deed = isDeed(camp, q);
  return q;
}

/** does this quest serve the next tier's deed right now? (tiers II–III count any win, so no quest is singled out for them) */
export const isDeed = (camp: Campaign, q: Quest): boolean => { const next = camp.tier + 1; return next >= 4 && next <= 10 && !deedMet(camp, next) && deedFits(next, q); };
/** re-tag the board and the reserve after the next deed changed (a Prestige purchase, D-0134) */
export function retagDeeds(camp: Campaign): void { for (const q of [...camp.board, ...(camp.reserve ? [camp.reserve] : [])]) q.deed = isDeed(camp, q); }

// ------------------------------------------------------------ Company Prestige deeds (base.md, D-0134, D-0163)

export const TITLES = ['', 'Sellswords', 'Free Blades', 'Free Company', 'Iron Company', 'Banner Company', 'Storm Company', 'Crown Company', 'Black Company', 'Grand Company', 'Legendary Company'];
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
export const roman = (n: number): string => ROMAN[n] ?? `X+${n - 10}`;
type Won = { level: number; star: number; length: QuestLength };
/** does winning this quest fulfil the deed of tier `next`? (tiers II–III count wins, so every quest serves them) */
export function deedFits(next: number, q: Won): boolean {
  if (next <= 3 || next > 10) return true;
  if (next === 4) return q.star >= 3;                                      // D-0260: win a 3★ quest (3★ quests open at III)
  return lineShape(q.length, q.level).boss && q.level >= next && (next < C.deedStarFrom || q.star >= 2); // V: a boss quest at Lv 5; VI–X at Lv 6–10, starred from VII
}
export function deedText(next: number): string {
  if (next === 2) return 'win 2 quests';
  if (next === 3) return 'win 5 quests and have a merc at Lv 3';
  if (next === 4) return 'win a 3★ quest';
  if (next <= 10) return `beat a boss quest at Lv ${next}${next >= C.deedStarFrom ? ', 2★ or more' : ''}`;
  return 'gold only';
}
/** deed progress counts from the game's start (D-0160) */
export function deedMet(camp: Campaign, next: number): boolean {
  const wins = camp.history.filter(h => h.outcome === 'win');
  if (next === 2) return wins.length >= 2;
  if (next === 3) return wins.length >= 5 && camp.roster.some(u => u.level >= 3); // D-0256
  if (next > 10) return true;
  return wins.some(w => deedFits(next, w));
}
/** the deed quest's shape for tier `next`, at the slot's level or the deed's */
function deedSpec(next: number, level: number, tier: number): Pick<QuestSpec, 'star' | 'length'> & { level: number } {
  if (next === 4) return { level, star: 3, length: 'Short' };
  // D-0260: the longest open length; a Medium from Lv 4 ends in a boss (D-0249), so V and VI are met on one
  return { level: Math.max(level, next), length: tier >= C.marathonTier ? 'Marathon' : 'Medium', ...(next >= C.deedStarFrom ? { star: 2 } : {}) };
}

// ------------------------------------------------------------ the weekly board

const living = (camp: Campaign): Unit[] => camp.roster.filter(u => !u.dead);
/** levels: the roster's top, median (rounded down) and bottom merc level (D-0131 → D-0173, D-0163) */
export function boardLevels(camp: Campaign): number[] {
  const ls = living(camp).map(u => u.level).sort((a, b) => a - b);
  if (!ls.length) return [1, 1, 1];
  return [ls[ls.length - 1]!, ls[Math.floor((ls.length - 1) / 2)]!, ls[0]!];
}

export function newBoard(r: RngState, camp: Campaign): Quest[] {
  const levels = boardLevels(camp), lengths = boardLengths(r, squadSize(camp.tier), camp.tier);
  const board: Quest[] = [], specs: QuestSpec[] = [];
  levels.slice(0, C.board).forEach((level, i) => { specs.push({ level, length: lengths[i] }); board.push(makeQuest(r, camp, { ...specs[i]!, beside: board })); });
  const next = camp.tier + 1, deedOpen = next >= 4 && next <= 10 && !deedMet(camp, next);
  retagDeeds(camp);
  if (deedOpen) {
    const offered = board.some(q => q.deed) || !!camp.reserve?.deed;
    if (!offered && camp.week - camp.deedWeek >= C.deedEvery) { // a deed quest at least every 2 weeks (D-0134)
      const i = R.int(r, 0, board.length - 1);
      specs[i] = deedSpec(next, levels[i]!, camp.tier);
      board[i] = makeQuest(r, camp, { ...specs[i]!, beside: board.filter((_, k) => k !== i) });
      board[i]!.deed = true;
    }
  }
  if (!board.some(q => q.tickets.length)) { // D-0271: at least one quest on the board offers a ticket; re-deal a quest that isn't the deed
    const free = board.map((_, k) => k).filter(k => !board[k]!.deed), at = free.length ? free : board.map((_, k) => k);
    const i = R.pick(r, at); // makeQuest tags the deed itself; a forced deed's spec keeps it one
    board[i] = makeQuest(r, camp, { ...specs[i]!, ticket: true, beside: board.filter((_, k) => k !== i) });
  }
  if (deedOpen && board.some(q => q.deed)) camp.deedWeek = camp.week;
  board.forEach((q, i) => { q.slot = i + 1; questRequest(camp, q); }); // step 4: each card wants its AI text (quests.md Text)
  return board;
}

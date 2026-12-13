// D-1103 point 1216 (E-0475; the designer: "is merc commenting if they are good at the quest done? eg animal handling merc on a quest with
// animal handling mod, frost merc on frost weak merc. similarly physical on pyysicl resist mod, etc? things lik eE"leave it to me" or something
// depending on their archetype etc." / "(that ai warite)S" / "(as always this is folded to the same query that ask ai to flavor a quest run)"):
// the run call's "Worth a remark" deal. The engine finds what about the quest suits a squad merc (or works against it), and the quest's own odd
// terms (D-1103 points 1176, 1178); it deals one or two by hash of the quest and the squad (no s.rng draw), each merc's with a few lines from
// its archetype's written pool (data/remarks.json, D-1103 point 1213: dealt samples steer the voice), and the intro says them.
// Each fact is plain words, a rumour or a client's wish: stat words ("x2", "fights weaker") get copied into the lines (E-0468 cold read).

import pool from '../data/remarks.json';
import { raceLabel } from '../data/content';
import { answersWeird, fightMerc, matchups, placeBonus } from '../fight';
import { RISK_AT, checkOdds, riskTier } from '../quest/dialogue';
import { checker } from '../quest/run';
import { archetypeName, attackSkill, improvisedSkill, maxHp, unitArchetypes } from '../roster';
import type { GameState, Merc, Quest, Run } from '../types';
import { findMerc, findUnit, hash } from '../util';
import { hashDeal } from './atoms';
import { factionTie, questWar } from '../factions/relations';
import { CONDITIONS, REGION } from '../events';

/** a faction's name without its leading article ("the The Throne" never) */
export const bare = (name: string): string => name.replace(/^The /, '');

/** a squad merc's match on the quest: who, what it is in words, and whether it suits them (sure) or works against them */
export interface Match { id: string; about: string; sure: boolean; tie?: boolean } // tie: a faction tie (point 1311), dealt first
/** a dealt remark: a merc's match with lines from its archetype's pool, or (no id) the quest's own odd term */
export interface Remark { id?: string; about: string; sure?: boolean; like?: string[]; tie?: boolean; cond?: boolean } // cond: a quest condition (point 1470), dealt first

const POOL: Readonly<Record<string, { sure: readonly string[]; worried: readonly string[] }>> = pool;
/** D-1103 point 1178: a damage type as the thing a merc brings */
const TYPE_THING: Record<string, string> = { Physical: 'steel', Fire: 'fire', Frost: 'frost', Lightning: 'lightning', Chaos: 'dark magic', Spirit: 'holy light' };
/** a fighting class as what its hits are */
const CLASS_HITS: Record<string, string> = { Melee: 'blows', Ranged: 'shots', Magic: 'spells', Spirit: 'holy power' };
/** the foe battle mods a healer answers, as what the foes do */
const FOES_DO: Record<string, string> = {
  Vampiric: 'drink the life of whoever they hit', Ambush: 'strike first, from hiding', 'Fire-touched': 'hit with fire', 'Frost-touched': 'hit with frost', 'Storm-touched': 'hit with lightning',
};
/** D-1103 point 1176: the foes' elite mod as word of it */
const ODD_ELITE: Record<string, string> = { Undying: 'word is the foes there get back up after they fall', Ironclad: 'word is the foes there are armoured like walls',
  Frenzied: 'word is the foes there are half-mad and fast', Herculean: 'word is the foes there hit like giants' };

const first = (m: Pick<Merc, 'name'>): string => m.name.split(' ')[0]!;

/** a matchup chip (fight/matchup.ts, the squad picker's) as a plain fact about the merc; '' for a chip with no words */
function chipWords(trait: string, good: boolean, f: string, cls: string, type: string): string {
  const hits = `${f}'s ${CLASS_HITS[cls] ?? 'blows'}`, keeps = `${f} keeps the squad on its feet`;
  if (trait.startsWith('Weak to ')) return `word is the foes there are weak to ${f}'s ${TYPE_THING[type] ?? type.toLowerCase()}`;
  if (trait.startsWith('Resists ')) return `word is the foes there shrug off ${f}'s ${TYPE_THING[type] ?? type.toLowerCase()}`;
  if (trait === 'Long quest') return `it is a long, hard road, and ${keeps}`;
  if (FOES_DO[trait]) return `word is the foes there ${FOES_DO[trait]}, and ${keeps}`;
  if (trait === 'Thorns') return good ? `word is the foes there hurt back whoever strikes them with blades or arrows, and ${hits} are safe from that` : `word is the foes there hurt back whoever strikes them with blades or arrows, as ${f} does`;
  if (trait === 'Mirrored') return good ? `word is the foes there turn spells back on whoever casts them, and ${hits} are safe from that` : `word is the foes there turn spells back on whoever casts them, as ${f} does`;
  if (trait === 'Ethereal') return good ? `word is the foes there are ghostly, so blades and arrows pass through them, but ${hits} land` : `word is the foes there are ghostly, so ${hits} pass through them`;
  if (trait === 'Regenerating') return `word is the foes there heal fast, and ${f} spreads their blows thin over many`;
  return '';
}

/**
 * Every squad merc's match on the quest, in squad order: a check of the quest its best goer is very likely to pass (the top odds band,
 * the run call's own check odds); the faction's weird mod it answers (its fighting is built on the skill, or it is of the race:
 * fight answersWeird); each matchup chip of the squad picker (foes weak to it or resisting its damage, a counter mod its fight rules
 * answer or suffer, a long quest for a healer).
 */
export function squadMatches(s: GameState, run: Pick<Run, 'squad' | 'quest' | 'items'>): Match[] {
  const q = run.quest, mercs = run.squad.map(id => findUnit(s, id)).filter((m): m is Merc => !!m) /* D-1103 point 1373: a thrall's matches too */, w = q.faction?.weird, out: Match[] = [];
  const skills = [...new Set(q.nodes.flatMap(n => (n.kind === 'check' ? [n.skill] : [])))];
  mercs.forEach((m, pos) => {
    const f = first(m);
    for (const k of skills) if (checker(mercs, k)?.id === m.id && checkOdds(s, run, k) === 'very likely') out.push({ id: m.id, about: `a step ahead needs ${k}, and ${f} is good at it`, sure: true });
    if (w && answersWeird(m, w)) out.push({ id: m.id, about: w.kind === 'skill' ? `it is a weird quest: the client wants the fighting done with ${w.skill}, and that is how ${f} fights` : `it is a weird quest: the client wants ${raceLabel(w.race)} mercs, and ${f} is one`, sure: true });
    // D-1103 point 1531 (the designer: "non combat mercs should comment when sent on quests ... similarly normal mercs should comment when they
    // go on those weird quests"; "i mean another comment possibility"): two more remarks a merc may make: on a weird quest it does not answer,
    // and, a merc with no combat skill, being sent to fight at all (it improvises with a work skill)
    else if (w) out.push({ id: m.id, about: w.kind === 'skill' ? `it is a weird quest: the client wants the fighting done with ${w.skill}, but ${f} fights with ${attackSkill(m)}` : `it is a weird quest: the client wants ${raceLabel(w.race)} mercs, and ${f} is not one`, sure: false });
    if (!m.battle.length && !(w && answersWeird(m, w))) out.push({ id: m.id, about: `${f} is no fighter, and fights with ${improvisedSkill(m)} as best ${f} can`, sure: false });
    // D-1103 point 1311 (the designer: "faction quests can also trigger specific comments from the mercs"): the client is the merc's own
    // people, or its people's foe in a conflict running now
    const tie = factionTie(s, m, q.faction?.id);
    if (tie) out.push(tie.kind === 'own' ? { id: m.id, about: `the job comes from the ${bare(tie.client.name)}, ${f}'s own people`, sure: true, tie: true }
      : { id: m.id, about: `the job comes from the ${bare(tie.client.name)}, and ${f}'s people, the ${bare(tie.people.name)}, are in a ${tie.shape!.toLowerCase()} with them`, sure: false, tie: true });
    const fm = fightMerc(s, m, maxHp(m));
    for (const c of matchups(fm, q)) { const about = chipWords(c.trait, c.good, f, fm.cls, fm.type ?? ''); if (about) out.push({ id: m.id, about, sure: c.good }); }
    // D-1103 point 1317 (the designer: "add another possible merc comment: commenting due to being the wrong position (eg archer at front)"):
    // the squad's order is the line, front first; a merc standing where its class hits weaker (P.fight.place: Ranged at the front, Melee
    // at the back) says so
    if (placeBonus(m, pos) < 0) out.push({ id: m.id, about: `${f} stands ${pos === 0 ? 'at the front of the line' : 'at the back of the line'}, where ${f}'s ${CLASS_HITS[fm.cls] ?? 'blows'} land weaker: ${fm.cls === 'Ranged' ? 'a ranged fighter wants the back' : 'a close fighter wants the front'}`, sure: false });
  });
  return out;
}

/**
 * D-1103 point 1470 (the designer: "merc should comment when doing modded quests from events, eg blood moon, the +25% enemies from region
 * mods"): each quest condition stamped on the card (Blood Moon, Dread Fog, a region's danger or boon; events/read.ts questStamp) as plain
 * word of it, dealt first (dealRemarks), so the intro speaks of it. No numbers (stat words get copied into the lines, E-0468).
 */
export function condOdd(q: Pick<Quest, 'conds'>): string[] {
  return (q.conds ?? []).flatMap(name => {
    const c = Object.values(CONDITIONS).find(x => x.name === name), e = c?.effect;
    if (!c || e?.kind !== 'quest') return [];
    const parts = [e.foes ? `the foes are ${e.foes > 0 ? 'stronger' : 'weaker'}` : '', e.startHp != null ? 'the squad sets out worn thin before the first blow' : '',
      e.rewards ? `the spoils are ${e.rewards > 0 ? 'richer' : 'poorer'}` : '', e.gold ? `the client pays ${e.gold > 0 ? 'more' : 'less'} gold` : ''].filter(Boolean);
    const has = /[^s]s$/.test(c.name) ? 'have' : 'has';
    return parts.length ? [`word is the ${c.name} ${has} come${e.region ? ` to ${REGION[e.region]?.name ?? 'those parts'}` : ''}: ${parts.join(', and ')}`] : [];
  });
}

const RISK = ['', 'someone may well get hurt on this job', 'someone will more likely than not get hurt on this job', 'someone will almost surely get hurt on this job'];
/** D-1103 point 1176: the quest's own odd terms (a faction's weird mod no squad merc answers, the foes' elite mod), as rumour or the client's wish */
export function questOdd(s: GameState, q: Quest, squad: readonly string[], items?: Run['items']): string[] {
  const w = q.faction?.weird, answered = !!w && squad.some(id => { const m = findUnit(s, id); return !!m && answersWeird(m, w); });
  const risk = riskTier(s, { quest: q, squad: [...squad], ...(items ? { items } : {}) }).tier; // D-1103 point 1329: the injury odds, over 20 / 50 / 90%
  return [
    risk ? `the odds say ${RISK[risk]} (someone goes down in over ${Math.round(RISK_AT[risk - 1]! * 100)}% of runs)` : '',
    w && !answered ? `it is a weird quest: the client wants it done their way: ${w.kind === 'skill' ? `a merc who fights with ${w.skill} will shine` : `${raceLabel(w.race)} mercs will shine`}, the rest will struggle` : '',
    q.elite ? ODD_ELITE[q.elite] ?? '' : '',
  ].filter(Boolean);
}

/** a merc's archetype pool: its voice's archetype, else its first (D-0785), else the first of its deal (the Persona's with the AI off, D-0619) */
const poolOf = (s: GameState, m: Merc): { sure: readonly string[]; worried: readonly string[] } | undefined =>
  POOL[archetypeName(m.voice ?? m.archetypes?.[0] ?? unitArchetypes(s.seed, m)[0]?.name ?? '') ?? ''];

/** E-0475: the pool lines dealt beside a merc's remark (the brief: two or three, as inspiration) */
const LIKE = 3;
/**
 * The deal: the quest's odd terms and the squad's matches in one list, ordered by hash of the quest and the squad; the first is dealt,
 * and on half the quests of a squad of two or more a second, about another merc (the intro is one or two bubbles from different mercs).
 * A merc's remark carries LIKE lines of its archetype's pool in its tone, by hash.
 */
export function dealRemarks(s: GameState, run: Pick<Run, 'squad' | 'quest' | 'items'>): Remark[] {
  const q = run.quest, key = `${s.seed}:${q.id}:${run.squad.join(',')}:remark`;
  // D-1103 point 1330: a quest taking a side in a conflict is a remark any merc may make, dealt first with the faction ties
  const war = questWar(s, q.faction);
  const all: Remark[] = [...condOdd(q).map(about => ({ about, cond: true })), // point 1470: the quest's conditions first
    ...(war ? [{ about: `the job takes the ${bare(war.client.name)}'s side in their ${war.shape.toLowerCase()} with the ${bare(war.foe.name)}`, tie: true }] : []),
    ...questOdd(s, q, run.squad, run.items).map(about => ({ about })), ...squadMatches(s, run)];
  const order = all.map(r => [r, hash(`${key}:${r.about}`)] as const).sort((a, b) => Number(!!b[0].cond) - Number(!!a[0].cond) || Number(!!b[0].tie) - Number(!!a[0].tie) || a[1] - b[1]).map(x => x[0]); // point 1311: a faction tie first
  const n = run.squad.length > 1 && hash(`${key}:two`) % 2 === 0 ? 2 : 1, out: Remark[] = [];
  for (const r of order) if (out.length < n && !out.some(x => x.id === r.id)) out.push(r);
  return out.map(r => {
    const m = r.id ? findMerc(s, r.id) : undefined, p = m && poolOf(s, m);
    const { tie: _t, cond: _c, ...rest } = r; // the prompt's remark carries no flag
    return p ? { ...rest, like: hashDeal(`${key}:${r.id}:like`, r.sure ? p.sure : p.worried, LIKE) } : rest;
  });
}

// AI text requests (stage 6, D-0208, D-0322; ui-ai.md "The AI calls"). The engine records what it made that wants AI text,
// with the inputs it dealt (words only: the model never sees a number, D-0278), and keeps its own text and picks meanwhile.
// The orchestrator (src/ai) answers { t: 'aiText', id, out }; checkReply checks `out` against the request alone (picks on their
// deal, short lines, no digits, no markup) and applyAiText lands what passed where the artifact still is. A bad field keeps its
// fallback; the rest lands. Nothing here draws from the game's rng: a pick that needs a roll (stars handed to new skills, a new
// battle skill's ability) rolls from a local rng seeded by the game's seed and the artifact's id, so the rng stream is the same
// with the AI on or off; only the AI's own picks change play, by design (v4's contract, D-0322).
//
// Picks land only while the artifact is unused (ui-ai.md Open details "a late reply lands its text fields but never its picks"):
// a quest still on the plan's board, a Stranger still met, a starter before the first End week. A Material's and a forged relic's
// calls only word them (D-0427: the forge's picks are the player's).
// Every request expires when its week ends, and is dropped earlier when its artifact is gone (pruneAi).

import { P } from '../params';
import { ensureDialogue, shortUtterance, stockComment } from '../quest/dialogue';
import { seedRng } from '../rng';
import {
  ABILITIES, ALL_SKILLS, BODY_AXES, BUILDINGS, isBattleSkill, COMMON_SKILLS, JOBS, MARKS, MOODS, PERSONALITY_PAIRS, QUALITY_VALUES, RACE_STYLES, STYLES,
  type BattleMod, type BattleSkill, type DamageType, type Race, type SkillName,
} from '../data';
import type {
  AbilityMod, AiRequest, RunReq, BattleSkillState, BuildingState, WeakAbilityState, Command, GameEvent, GameState, Lean, Material, Merc, Quest, QuestDeal, Relic, Run, RunText, Ticket,
} from '../types';
import { allUnits, findMerc, hash, hashPick, voiceExamples } from '../util';
import { canLevelUp, handStars, rebaseWeak, rollBattleSkill, skillLeans, typeLeans } from '../roster';
import { ATOMS, BOSS_WORDS, GOALS, INITIALS, QUIRKS, STUFF, hashDeal } from './atoms';
import { materialLead, materialName, questPlace, ticketPrefix } from './index';

type Req<K extends AiRequest['kind']> = Extract<AiRequest, { kind: K }>;

/** add or replace a request (one per artifact) */
function put(s: GameState, r: AiRequest): void {
  const q = s.ai.requests, i = q.findIndex(x => x.id === r.id);
  if (i >= 0) q[i] = r; else q.push(r);
}

/** every request still waiting for AI text (the orchestrator's input) */
export const aiRequests = (s: GameState): AiRequest[] => s.ai.requests;

// ------------------------------------------------------------ words for the model (no numbers, no engine symbols)

/** a ticket line's own words: "Stranger (recruit) ★★: a drifter" → "a drifter" */
const foundWords = (text: string): string => {
  const i = text.indexOf(': ');
  return (i >= 0 ? text.slice(i + 2) : text).replace(/[★½\d]/g, '').replace(/\s+/g, ' ').trim();
};
/** a star as a word (the model never sees a number) */
export const starWord = (star: number): string => (star >= 3 ? 'rare' : star >= 2 ? 'fine' : 'plain');
/** an ability's effect in plain words, no numbers or status names (E-0040 context-free check):
 *  "65%/s Fire to the target, 35%/s to every other foe" → "hits the target with fire, hits every other foe";
 *  "70%/s Chaos; Weak+ on the foe" → "hits with chaos, badly weakens the foe";
 *  "62.5%/s to the target; Strength+ and Block+ on the merc" → "hits the target, makes the merc's own next hit much stronger and the next hit the merc takes much softer" */
export function plainEffect(effect: string): string {
  return effect
    .replace(/\s*\([^)]*\)/g, '').replace(/\+?\d+% (dodge)/g, 'more $1').replace(/\d+% less/g, 'less').replace(/split into \d+ hits/g, 'split into several hits')
    .replace(/for \d+(\.\d+)?s\b/g, 'for a while').replace(/\d+(\.\d+)?%\/s/g, 'hits').replace(/\d+(\.\d+)?%?/g, '')
    .replace(/hits (Fire|Frost|Lightning|Chaos) to ([^,;.]+)/g, (_, t: string, who: string) => `hits ${who} with ${t.toLowerCase()}`)
    .replace(/hits (Fire|Frost|Lightning|Chaos)/g, (_, t: string) => `hits with ${t.toLowerCase()}`).replace(/hits to /g, 'hits ')
    .replace(/Strength\+ and Block\+ on the merc/g, "makes the merc's own next hit much stronger and the next hit the merc takes much softer") // D-0333: tokens on self
    .replace(/Strength\+ on the merc/g, "makes the merc's own next hit much stronger").replace(/Block\+ on the merc/g, 'makes the next hit the merc takes much softer')
    .replace(/\.?\s*Passive: below half HP, all the merc's cooldowns run twice as fast/g, ', and the merc fights twice as fast once badly hurt')
    .replace(/Weak\+ on/g, 'badly weakens').replace(/Weak on/g, 'weakens').replace(/Strength on/g, 'strengthens')
    .replace(/\.?\s*Passive: the merc/g, ', and the merc always').replace(/;/g, ',')
    .replace(/\s+([.,;])/g, '$1').replace(/^[\s.,;]+/, '').replace(/\s+/g, ' ').trim();
}
/** a mod's label in a menu: "Potent", "to Fire" */
export const modLabel = (m: AbilityMod): string => (m.mod === 'to' ? `to ${m.type}` : m.mod);
/** an Unknown family's Weak/Resist pair in words */
const pairWords = (p: [DamageType, DamageType] | null): string => (p ? `weak to ${p[0].toLowerCase()}, resists ${p[1].toLowerCase()}` : 'no weakness, no resistance');
const traitOf = (m: Merc, kind: string): string => m.traits.find(t => t.kind === kind)?.name ?? '';

// ------------------------------------------------------------ deals the engine adds by hash (never the rng)

/** D-0310: the quest card's deals: the engine's own (mods, skills, pairs) and its words (the fallback's place, two atoms). */
export function questDeal(s: GameState, q: Quest, mods: BattleMod[], skills: SkillName[], pairs: ([DamageType, DamageType] | null)[]): QuestDeal {
  const place = questPlace(s, q);
  return { mods: [...mods], skills: [...skills], pairs, place, atoms: hashDeal(`${s.seed}:${q.id}:atoms`, ATOMS, 2) };
}
/** D-0299: a room's Style deal beside the engine's pick: one of its race's Styles where it has another, the rest any Style. */
export function styleDeal(key: string, race: Race, own: string): string[] {
  const kin = RACE_STYLES[race].filter(x => x !== own), out = kin.length ? [hashPick(`${key}:kin`, kin)] : [];
  return [...out, ...hashDeal(`${key}:style`, STYLES.filter(x => x !== own && !out.includes(x)), P.ai.styleDeal - 1 - out.length)];
}
// ------------------------------------------------------------ requests (the hook points call these where the artifact is made)

/** D-0310: each new board quest (quest/board.ts makeBoard). */
export function questRequest(s: GameState, q: Quest): void {
  const d = q.deal;
  if (!d) return;
  const checks = q.nodes.filter(n => n.kind === 'check').length;
  put(s, {
    id: `quest:${q.id}`, kind: 'quest', ref: q.id, week: s.week,
    family: q.family, difficulty: q.difficulty, place: d.place, atoms: d.atoms,
    mods: { deal: d.mods, n: q.mods.length }, checks: { deal: d.skills, n: Math.min(checks, d.skills.length) },
    pairs: q.family === 'Unknown' ? d.pairs.map(pairWords) : null, foes: q.foeNames.length,
    drops: questTickets(q).map(t => ({ kind: t.kind, star: starWord(t.star), leans: leanWords(t.leans), is: isWords(t.leans) })),
    goal: hashPick(`${s.seed}:${q.id}:goal`, GOALS), bossWord: hashPick(`${s.seed}:${q.id}:boss`, BOSS_WORDS),
    fallback: {
      title: q.title, hook: q.hook, mods: q.mods, checks: q.nodes.flatMap(n => (n.kind === 'check' ? [n.skill] : [])).slice(0, d.skills.length), foes: q.foeNames,
      boss: q.bossName, ...(q.family === 'Unknown' ? { pair: pairWords(q.weak && q.resist ? [q.weak, q.resist] : null) } : {}),
    },
  });
}
/** D-0466, D-0467: a ticket's Guaranteed leans in words for the model (no stars: it never sees a number): "Doctor", "wolfkin", "Tool", "fire". */
const leanWords = (ls: readonly Lean[] | undefined): string[] =>
  (ls ?? []).filter(l => l.strength === 'guaranteed' && l.group !== 'Trait').map(l => (l.group === 'Skill' ? l.name : qualityWords({ group: l.group, value: l.name })));
/** X2 (the zero-context prompt check: a race read as a skill): the Guaranteed Trait leans apart, what the find is ("wolfkin", "woman", "tool"). */
const isWords = (ls: readonly Lean[] | undefined): string[] =>
  (ls ?? []).filter(l => l.strength === 'guaranteed' && l.group === 'Trait').map(l => l.name.toLowerCase());
/** a found quality that came from one of the Material's leans that applied (D-0466) */
const leanQuality = (g: Material, q: { group: string; value: string }): boolean => (g.leans ?? []).some(l => l.hit && l.star != null && l.group === q.group && l.name === q.value);
/** a quest's Unknown drops in node order (the card's drop lines) */
const questTickets = (q: Quest): Ticket[] => q.nodes.flatMap(n => (n.drop?.kind === 'ticket' ? [n.drop.ticket] : []));

/** D-0309: at departure (quest/run.ts startRun). */
export function runRequest(s: GameState, run: Run): void {
  ensureDialogue(s, run);
  put(s, runReq(s, run));
}

/**
 * The run call as departure would make it from the plan as it stands (null without a full plan), never queued: the GUI starts
 * it once the plan is confirmed and hands its reply to the real request at End week when the two prompts match (the designer,
 * 2026-11-09: "when player ASSIGNS the unit to the quest it should call the AI then so it can precompute for later"). Read only.
 */
export function planRunRequest(s: GameState): RunReq | null {
  const plan = s.quest.plan, q = s.quest.board.find(x => x.id === plan.quest);
  if (s.phase !== 'plan' || !q || plan.squad.length !== q.size) return null;
  const run = { quest: q, squad: plan.squad.filter(id => findMerc(s, id)) } as Run; // a throwaway: ensureDialogue writes its dialogue only
  ensureDialogue(s, run);
  return runReq(s, run);
}

/** D-0548: a merc's speech as one call sees it: a quirk (after the semicolon) stays on one call in P.ai.quirkEvery, hashed by `key`,
 *  else the tone words alone, so a rare quirk stays rare (the models use whatever quirk they are shown in most lines, E-0195). */
export function quirkSpeech(speech: string, key: string): string {
  return hash(key) % P.ai.quirkEvery === 0 ? speech : speech.split(';')[0]!.trim();
}

function runReq(s: GameState, run: Run): RunReq {
  const q = run.quest, d = q.deal;
  return {
    id: `run:${q.id}`, kind: 'run', ref: q.id, week: s.week,
    title: q.title, hook: q.hook, family: q.family, place: d?.place ?? '', atoms: d?.atoms ?? [], foes: q.foeNames, boss: q.bossName,
    nodes: q.nodes.map(n => (n.kind === 'fight' ? { kind: 'fight' as const, boss: n.boss } : { kind: 'check' as const, skill: n.skill, endsQuest: n.fail.kind === 'fail' })),
    party: run.squad.map(id => s.roster.mercs.find(m => m.id === id)!).filter(Boolean).map(m => ({ id: m.id, name: m.name, persona: m.persona ?? '', speech: quirkSpeech(m.speech ?? '', `${s.seed}:${q.id}:${m.id}:quirk`), speechExamples: voiceExamples(m), traits: m.traits.filter(t => t.kind === 'personality').map(t => t.name) })),
    speaking: Object.keys(run.dialogue ?? {}).map(Number),
    fallback: {
      ...Object.fromEntries(Object.entries(run.dialogue ?? {}).map(([i, d]) => [`n${Number(i) + 1}`, d])),
      reward: Object.fromEntries(run.squad.map(id => [id, stockComment(s.seed, q.id, id)])),
    },
  };
}

/** D-0298, D-0304, D-0309: a met Stranger (roster's reveal) or a starter (fixed: the engine's skill picks stand, as v4's). */
export function recruitRequest(s: GameState, m: Merc, fixed: boolean): void {
  const d = m.deal;
  if (!d) return;
  const key = `${s.seed}:${m.id}`;
  // D-0548: a rare speech quirk, hashed (no gameplay rng)
  const quirk = hash(`${key}:quirk`) % 100 < P.ai.quirkChance * 100 ? hashPick(`${key}:quirkPick`, QUIRKS) : undefined;
  put(s, {
    id: `recruit:${m.id}`, kind: 'recruit', ref: m.id, week: s.week, thrall: m.thrall, fixed,
    race: traitOf(m, 'race'), gender: traitOf(m, 'gender'), background: traitOf(m, 'background'),
    traits: m.traits.filter(t => ['body', 'mark', 'personality', 'mood'].includes(t.kind)).map(t => t.name),
    found: m.ticket ? foundWords(m.ticket) : '',
    // D-0466: the leans that applied are given facts (never in a deal); the AI writes flavor around them
    known: [...ALL_SKILLS.filter(k => !isBattleSkill(k) && m.skills[k] && (m.leans ?? []).some(l => l.hit && l.group === 'Skill' && l.name === k)), ...(d.wild ? [d.wild] : [])],
    fights: m.battle.map(b => b.skill).filter(k => (m.leans ?? []).some(l => l.hit && l.group === 'Skill' && l.name === k)),
    work: fixed ? { deal: d.picked.work, n: 0 } : { deal: d.work, n: d.workN },
    battle: fixed ? { deal: d.picked.battle, n: 0 } : { deal: d.battle, n: d.battleN },
    styles: d.styles, initial: hashPick(`${key}:initial`, INITIALS), atom: hashPick(`${key}:atom`, ATOMS), ...(quirk ? { quirk } : {}),
    fallback: { name: m.name, persona: m.persona ?? '', speech: m.speech ?? '', speechExamples: voiceExamples(m), bio: m.backstory, work: d.picked.work, battle: d.picked.battle, room: m.wants[0]?.value ?? '' },
  });
}

/** D-0335: the abilities call's merc: race, gender and personality traits (no trade or backstory; other calls keep theirs). */
function abilitiesWho(m: Merc): string {
  const p = m.traits.filter(t => t.kind === 'personality').map(t => t.name);
  return `${traitOf(m, 'race')} ${traitOf(m, 'gender')}.${p.length ? `\nPersonality: ${p.join(', ')}.` : ''}`;
}

/** D-0293, D-0294: one call per battle skill, after the reveal call landed its picks (applyRecruit). */
export function abilitiesRequest(s: GameState, m: Merc, b: BattleSkillState): void {
  if (!b.deal) return;
  put(s, {
    id: `abilities:${m.id}:${b.skill}`, kind: 'abilities', ref: m.id, week: s.week, skill: b.skill, name: m.name, skin: b.skin ?? '',
    who: abilitiesWho(m),
    deal: b.deal.abilities.map(id => ({ name: ABILITIES[id]?.name ?? id, text: plainEffect(ABILITIES[id]?.effect ?? '') })),
    offer: b.deal.offer.map(modLabel), take: b.deal.take,
    fallback: { ability: ABILITIES[b.ability]?.name ?? b.ability, mods: b.mods.map(modLabel), name: b.name },
  });
}

/**
 * D-0331: one call per weak ability, beside the battle skills' (the same call, no mods): `skill` is its base skill, and the
 * model picks one of the three dealt and names it from that skill. The deal shown leaves out a move the merc's other weak
 * slot holds (rollWeak already deals none; an old save's or a landed pick's may).
 */
export function weakRequest(s: GameState, m: Merc, w: WeakAbilityState): void {
  if (!w.deal) return;
  const held = m.weak.filter(x => x !== w).map(x => x.ability);
  put(s, {
    id: `abilities:${m.id}:${w.base}`, kind: 'abilities', ref: m.id, week: s.week, skill: w.base, weak: true, name: m.name, skin: '',
    who: abilitiesWho(m),
    deal: w.deal.filter(id => !held.includes(id)).map(id => ({ name: ABILITIES[id]?.name ?? id, text: plainEffect(ABILITIES[id]?.effect ?? '') })),
    offer: [], take: 0, fallback: { ability: ABILITIES[w.ability]?.name ?? w.ability, mods: [], name: w.name },
  });
}

/** a quality in words for the model: "holy power", "the Tribal look", "toughness", "help with Mining" (no stars: the model never sees a number) */
const ATTR_WORD: Record<string, string> = { STR: 'strength', DEX: 'deftness', INT: 'wits', CHA: 'charm', CON: 'toughness' };
const qualityWords = (q: { group: string; value: string }): string =>
  q.group === 'Style' ? `the ${q.value} look` : q.group === 'Element' ? `${q.value.toLowerCase()} power` : q.group === 'Attribute' ? ATTR_WORD[q.value] ?? q.value : `help with ${q.value}`;

/**
 * D-0427 (mercs.md: a Material is identified with the merc picker, D-0299, D-0304): an identified Material (roster's reveal).
 * Its first found quality is the wild one (fully random); every other found quality's value is dealt (hashed from the seed and
 * id, the engine's pick first, P.ai.materialDeal), and the model picks from the deal, names it and writes its flavor line.
 */
export function materialRequest(s: GameState, g: Material): void {
  // D-0466: a found-quality lean that applied is a given fact (never dealt); the first other one is the wild, the rest are dealt
  const given = g.qualities.filter(q => leanQuality(g, q)), [wild, ...rest] = g.qualities.filter(q => !leanQuality(g, q));
  const picks = rest.map(q => ({ group: q.group, deal: [q.value, ...hashDeal(`${s.seed}:${g.id}:${q.group}`, QUALITY_VALUES[q.group].filter(v => v !== q.value), P.ai.materialDeal - 1)] }));
  put(s, {
    id: `material:${g.id}`, kind: 'material', ref: g.id, week: s.week, found: foundWords(g.text), qualities: [...given, ...(wild ? [wild] : [])].map(qualityWords), picks,
    leans: skillLeans(g).map(l => l.name), types: typeLeans(g).map(l => l.name.toLowerCase()), stuff: hashPick(`${s.seed}:${g.id}:stuff`, STUFF),
    fallback: { name: g.name, line: g.text, ...Object.fromEntries(rest.map(q => [q.group.toLowerCase(), q.value])) },
  });
}

/** D-0427: a forged relic (roster's forge): its name and flavor line; every pick is already made. */
export function forgeRequest(s: GameState, x: Relic, material: string): void {
  put(s, {
    id: `forge:${x.id}`, kind: 'forge', ref: x.id, week: s.week, material, type: x.type.toLowerCase(), qualities: x.qualities.map(qualityWords),
    traits: x.traits.map(t => t.toLowerCase()), fallback: { name: x.name, line: x.text },
  });
}

/** D-0303, D-0308: the player themed a building (base's theme command). The deals sit on the theme. */
export function themeRequest(s: GameState, b: BuildingState): void {
  const t = b.theme;
  if (!t) return;
  const key = `${s.seed}:${b.name}:${t.text}`, job = JOBS[b.name]?.find(j => j.kind === 'worker');
  const pool = [...PERSONALITY_PAIRS.flat(), ...BODY_AXES.flat(), ...MARKS, ...MOODS];
  t.deal = { traits: hashDeal(`${key}:traits`, pool, P.ai.traitDeal), styles: hashDeal(`${key}:styles`, STYLES, P.ai.styleDeal) };
  put(s, {
    id: `theme:${b.name}`, kind: 'theme', ref: b.name, week: s.week, building: b.name, job: job?.name ?? b.name, skill: job?.skill ?? '',
    text: (BUILDINGS[b.name]?.base.goods ?? []).join(', '), theme: t.text,
    traits: t.deal.traits, styles: t.deal.styles, fallback: { title: t.title, flavor: t.flavor, traits: t.traits, style: t.style },
  });
}

/**
 * D-0320: the Base report's speech bubbles, one call a week. The engine picks the speakers with the week's most notable events
 * (ui-ai.md Open details "Report speakers": an injury, the quest, a level-up ready, a need gone short, the best output) and deals
 * what each reacts to, in words. No reply (the AI off): the bubbles stay empty and the report skips them.
 */
export function reportRequest(s: GameState): void {
  const r = s.report;
  if (!r) return;
  const run = r.quest, [min, max] = P.ai.reportSpeakers as [number, number];
  const outcome: Record<string, string> = { win: 'won', retreat: 'pulled back from', wipe: 'barely lived through', failed: 'failed' };
  const best = [...r.work].sort((a, b) => b.wp - a.wp);
  /** what a merc reacts to and how notable it is (lower first) */
  const about = (m: Merc): [number, string] => {
    const hurt = m.injuries.find(i => i.week === s.week);
    if (hurt) return [0, `came home hurt (${hurt.name.toLowerCase()})${run ? ` from ${run.title}` : ''}`];
    if (run && s.quest.run?.squad.includes(m.id)) return [1, `${outcome[run.outcome] ?? 'came back from'} the job: ${run.title}`];
    if (canLevelUp(m)) return [2, 'is ready to grow stronger'];
    const short = Object.entries(m.needs).find(([, v]) => v <= 0)?.[0];
    if (short) return [3, `went without ${short.toLowerCase()} this week`];
    const w = best.find(x => x.unit === m.id);
    if (w) {
      const goods = Object.keys(w.made);
      return [w === best[0] ? 4 : 5, `worked at the ${w.building}${goods.length ? `, making ${goods.slice(0, 2).join(' and ').toLowerCase()}` : ''}`];
    }
    return [6, 'had a quiet week at the base'];
  };
  const picked = s.roster.mercs.map(m => ({ m, a: about(m) })).sort((x, y) => x.a[0] - y.a[0])
    .filter((x, i) => i < min || (i < max && x.a[0] <= 4)); // two or three: a third only when it has news
  // D-0548: the speaker's tone in brackets; race, gender and trade stay out (the trade became the joke). A quirk (after the semicolon)
  // stays on one week in P.ai.quirkEvery, by hash, so it stays rare.
  const tone = (m: Merc): string => quirkSpeech(m.speech ?? '', `${s.seed}:${r.week}:${m.id}:quirk`);
  const speakers: Req<'report'>['speakers'] = picked.map(({ m, a }) => ({ unit: m.id, who: `${m.name} (${tone(m) || 'plain'})`, about: a[1] }));
  if (!speakers.length) return;
  put(s, { id: `report:${r.week}`, kind: 'report', ref: String(r.week), week: s.week, speakers, fallback: { lines: [] } });
}

// ------------------------------------------------------------ checking a reply against its request (request-only, pure)

/** a clean line or null: a string within length, no digit (the engine prints every number), no markup; `m`: must hold {m} */
export function line(x: unknown, max: number, o: { min?: number; m?: boolean } = {}): string | null {
  if (typeof x !== 'string') return null;
  // a one-item list literal written into a string field reads as its item (E-0042 r7: Sonnet answered boss "[\"Iron Fool\"][0]")
  const t = x.trim(), s = (t.match(/^\[\s*"([^"]*)"\s*\](?:\[0\])?$/)?.[1] ?? t).replace(/\s+/g, ' ').trim().replace(/^["'“”]+|["'“”]+$/g, '');
  if (s.length < (o.min ?? 2) || s.length > max || /\d/.test(s)) return null;
  if (/[{}<>[\]*_#|`\\]/.test(o.m ? s.replace(/\{m\}/g, '') : s)) return null;
  if (o.m && !s.includes('{m}')) return null;
  return s;
}
/** names: Latin letters, spaces, hyphens and apostrophes (the game's names are romanized) */
export const NAME = /^[\p{Script=Latin}\p{M}'’ -]+$/u;
const nameOf = (x: unknown, max: number, min = 2): string | null => { const s = line(x, max, { min }); return s && NAME.test(s) ? s : null; };
const pickOne = (x: unknown, deal: readonly string[]): string | null => (typeof x === 'string' && deal.includes(x) ? x : null);
const pickN = (x: unknown, deal: readonly string[], n: number, min = n): string[] | null =>
  Array.isArray(x) && x.length >= min && x.length <= n && x.every(v => typeof v === 'string' && deal.includes(v)) && new Set(x).size === x.length ? x as string[] : null;
const obj = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' && !Array.isArray(x) ? x as Record<string, unknown> : {});

export interface Checked { ok: Record<string, unknown>; bad: string[] }

/** Check every field of `out` against its request alone; `ok` holds the clean values, `bad` the fields that keep their fallback. */
export function checkReply(req: AiRequest, out: Record<string, unknown>): Checked {
  const ok: Record<string, unknown> = {}, bad: string[] = [];
  const f = (k: string, v: unknown): void => { if (v == null) bad.push(k); else ok[k] = v; };
  const each = (k: string, n: number, check: (x: unknown) => string | null): void => { // a list field, item by item
    const xs = Array.isArray(out[k]) ? out[k] as unknown[] : [];
    ok[k] = Array.from({ length: n }, (_, i) => { const v = check(xs[i]); if (v == null) bad.push(`${k}.${i + 1}`); return v; });
  };
  switch (req.kind) {
    case 'quest': {
      const mods = pickN(out.mods, req.mods.deal, req.mods.n);
      f('mods', mods && !(mods.includes('Swarm') && mods.includes('Single target')) ? mods : null); // they set the foe count (D-0310)
      if (req.checks.n) f('checks', pickN(out.checks, req.checks.deal, req.checks.n));
      if (req.pairs) f('pair', pickOne(out.pair, req.pairs));
      each('foes', req.foes, x => nameOf(x, 24, 3));
      f('boss', nameOf(out.boss, 28, 3));
      f('title', line(out.title, 40, { min: 3 }));
      f('hook', line(out.hook, 160, { min: 10 }));
      if (req.drops.length) each('drops', req.drops.length, x => line(x, 70, { min: 4 })?.replace(/\.$/, '').replace(/^A /, 'a ') ?? null); // E-0040: a phrase in a list
      break;
    }
    case 'run': {
      if (req.party && req.speaking) {
        const allowed = [...req.party.map(m => m.id), 'actor'];
        for (const idx of req.speaking) {
          const n = req.nodes[idx], k = `n${idx + 1}`, o = obj(out[k]);
          if (!n) continue;
          const phases = n.kind === 'fight' ? ['before', 'win'] : ['before', 'pass', 'fail'];
          for (const phase of phases) {
            const max = phase === 'before' || req.party.length === 1 ? 1 : P.ai.dialogueReplies;
            const xs = Array.isArray(o[phase]) ? o[phase] as unknown[] : [];
            const valid = xs.slice(0, max).flatMap((x, j) => {
              const b = obj(x), text = shortUtterance(b.text), speaker = pickOne(b.speaker, allowed);
              const actorFirst = n.kind === 'check' && phase !== 'before' && j === 0;
              if (!text || !speaker || (n.kind === 'fight' && speaker === 'actor') || (actorFirst && speaker !== 'actor')) { bad.push(`${k}.${phase}.${j}`); return []; }
              return [{ speaker, text }];
            });
            // Keep the whole phase fallback when its required performer line failed.
            f(`${k}.${phase}`, valid.length && !(n.kind === 'check' && phase !== 'before' && valid[0]?.speaker !== 'actor') ? valid : null);
          }
        }
        // the Reward screen's comment per merc (designer 2026-11-09), one for a cleared quest and one for the rest
        const reward = obj(out.reward);
        for (const m of req.party) for (const k of ['win', 'loss']) f(`reward.${m.id}.${k}`, shortUtterance(obj(reward[m.id])[k]));
        break;
      }
      for (const k of ['start', 'win', 'retreat', 'wipe']) f(k, line(out[k], 150, { min: 4 }));
      req.nodes.forEach((n, i) => {
        const o = obj(out[`n${i + 1}`]), k = `n${i + 1}`;
        f(`${k}.line`, line(o.line, 170, { min: 4 }));
        if (n.kind === 'check') { f(`${k}.pass`, line(o.pass, 130, { min: 4, m: true })); f(`${k}.fail`, line(o.fail, 130, { min: 4, m: true })); }
      });
      break;
    }
    case 'recruit': {
      if (req.work.n) f('work', pickN(out.work, req.work.deal, req.work.n));
      if (req.battle.n) f('battle', pickN(out.battle, req.battle.deal, req.battle.n));
      f('room', pickOne(out.room, req.styles));
      if (req.battle.deal.length || req.fights?.length) {
        const xs = Array.isArray(out.skins) ? out.skins : [], skins: Record<string, string> = {};
        xs.forEach((x, i) => { const o = obj(x), k = pickOne(o.skill, [...(req.fights ?? []), ...req.battle.deal]), v = nameOf(o.skin, 24); if (k && v) skins[k] = v; else bad.push(`skins.${i + 1}`); });
        ok.skins = skins;
      }
      f('background', nameOf(out.background, 24));
      f('name', nameOf(out.name, 24));
      f('persona', line(out.persona, P.ai.personaChars, { min: 8 }));
      f('bio', line(out.bio, 140, { min: 8 }));
      if ('speech' in out) f('speech', out.speech === '' ? '' : line(out.speech, 140, { min: 3 }));
      if ('speechExamples' in out) {
        // D-0548: keep each valid example (deduped); one is enough, none rejects the field
        const xs = (Array.isArray(out.speechExamples) ? out.speechExamples.map(shortUtterance) : []).filter((x): x is string => !!x)
          .filter((x, i, a) => a.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i).slice(0, P.ai.speechExamples);
        f('speechExamples', xs.length ? xs : null);
      }
      if ('speechExample' in out) f('speechExample', out.speechExample === '' ? '' : shortUtterance(out.speechExample));
      break;
    }
    case 'abilities': {
      f('ability', pickOne(out.ability, req.deal.map(d => d.name)));
      if (req.take) {
        const mods = pickN(out.mods, req.offer, req.take);
        f('mods', mods && mods.filter(m => m.startsWith('to ')).length <= 1 ? mods : null); // D-0294: at most one conversion
      }
      f('name', nameOf(out.name, 28, 3));
      break;
    }
    case 'material': case 'forge': {
      if (req.kind === 'material') for (const q of req.picks ?? []) f(q.group.toLowerCase(), pickOne(out[q.group.toLowerCase()], q.deal));
      f('name', nameOf(out.name, 36, 3)); f('line', line(out.line, 150, { min: 8 }));
      break;
    }
    case 'report': req.speakers.forEach((_, i) => f(`n${i + 1}`, shortUtterance(out[`n${i + 1}`]))); break;
    case 'theme': {
      f('title', nameOf(out.title, 28, 3));
      f('flavor', line(out.flavor, 150, { min: 8 }));
      f('traits', pickN(out.traits, req.traits, 2, 0));
      f('style', pickOne(out.style, req.styles));
      break;
    }
  }
  return { ok, bad };
}
/** the fields of `out` that keep their fallback (the call log; the apply runs the same checks) */
export const auditAi = (req: AiRequest, out: Record<string, unknown>): string[] => checkReply(req, out).bad;

// ------------------------------------------------------------ applying (never draws from s.rng)

/** a unit anywhere: hired, kept, in the pens (D-0428) or met */
const anyUnit = (s: GameState, id: string): Merc | undefined => allUnits(s).find(u => u.id === id) ?? s.roster.pens?.find(u => u.id === id) ?? s.roster.met.find(u => u.id === id);
/** picks still land: a Stranger met and not yet taken, or a starter before the first End week */
const picksOpen = (s: GameState, m: Merc): boolean =>
  s.roster.met.some(x => x.id === m.id) || (m.ticket === null && s.history.length === 0 && s.phase === 'plan');
/** a name no other unit wears */
const freeName = (s: GameState, id: string, n: unknown): n is string =>
  typeof n === 'string' && ![...allUnits(s), ...(s.roster.pens ?? []), ...s.roster.met].some(u => u.id !== id && u.name.toLowerCase() === n.toLowerCase());
const say = (ev: GameEvent[], text: string): void => { ev.push({ t: 'info', text: `✍ ${text}` }); };
/** a foe name as the fight screen shows it: each word capitalized */
const titled = (n: string): string => n.replace(/(^|[\s-])(\p{Ll})/gu, (_, a: string, c: string) => a + c.toUpperCase());
const sameSet = (a: readonly string[], b: readonly string[]): boolean => a.length === b.length && a.every(x => b.includes(x));

/** The aiText command: drop the request, check `out` against it, land what passed. Never throws, never draws from s.rng. */
export function applyAiText(s: GameState, cmd: Extract<Command, { t: 'aiText' }>, ev: GameEvent[]): void {
  const req = s.ai.requests.find(r => r.id === cmd.id);
  if (!req) return; // the artifact moved on: nothing to do, never an error (v4)
  s.ai.requests = s.ai.requests.filter(r => r.id !== cmd.id);
  if (!cmd.out || typeof cmd.out !== 'object') return;
  const { ok } = checkReply(req, cmd.out);
  switch (req.kind) {
    case 'quest': return applyQuest(s, req, ok, ev);
    case 'run': return applyRun(s, req, ok, ev);
    case 'recruit': return applyRecruit(s, req, ok, ev);
    case 'abilities': return applyAbilities(s, req, ok, ev);
    case 'material': case 'forge': return applyFind(s, req, ok, ev);
    case 'theme': return applyTheme(s, req, ok, ev);
    case 'report': return applyReport(s, req, ok);
  }
}

function applyQuest(s: GameState, req: Req<'quest'>, ok: Record<string, unknown>, ev: GameEvent[]): void {
  const q = s.quest.board.find(x => x.id === req.ref);
  if (!q?.deal || s.phase !== 'plan') return;
  if (ok.mods) { const was = q.mods; q.mods = ok.mods as BattleMod[]; fixFoeCounts(s, q, was); }
  if (ok.checks) { const ks = ok.checks as SkillName[]; let i = 0; for (const n of q.nodes) if (n.kind === 'check') n.skill = ks[i++ % ks.length]!; }
  if (typeof ok.pair === 'string' && req.pairs) {
    const p = q.deal.pairs[req.pairs.indexOf(ok.pair)] ?? null;
    [q.weak, q.resist] = p ?? [null, null];
    if (!q.resist) q.immune = false;
  }
  const foes = ok.foes as (string | null)[], used = new Set<string>();
  q.foeNames = q.foeNames.map((f, i) => { const n = foes[i] && titled(foes[i]!); if (n && !used.has(n.toLowerCase())) { used.add(n.toLowerCase()); return n; } return f; });
  if (typeof ok.boss === 'string' && !used.has(ok.boss.toLowerCase())) q.bossName = ok.boss;
  if (typeof ok.title === 'string' && !s.quest.board.some(o => o.id !== q.id && o.title === ok.title)) q.title = ok.title;
  if (typeof ok.hook === 'string') q.hook = ok.hook;
  const drops = (ok.drops as (string | null)[] | undefined) ?? [];
  questTickets(q).forEach((t, i) => { const d = drops[i]; if (d) t.text = `${ticketPrefix(t)}: ${d}`; }); // D-0304: the line the reveal never contradicts
  say(ev, `Quest card: ${q.title}. ${q.hook}`);
}

/** D-0310: Swarm and Single target set every fight's foe count; leaving them, a fight takes a count in the usual range (hashed, no rng). */
function fixFoeCounts(s: GameState, q: Quest, was: BattleMod[]): void {
  const fixed = (ms: BattleMod[]): boolean => ms.includes('Swarm') || ms.includes('Single target');
  const [lo, hi] = [P.quest.foeCount[0]!, P.quest.foeCount[1]!];
  q.nodes.forEach((n, i) => {
    if (n.kind !== 'fight') return;
    if (q.mods.includes('Swarm')) n.foes = P.fight.swarmFoes;
    else if (q.mods.includes('Single target')) n.foes = 1;
    else if (fixed(was)) n.foes = lo + (hash(`${s.seed}:${q.id}:${i}:foes`) % (hi - lo + 1));
  });
}

function applyRun(s: GameState, req: Req<'run'>, ok: Record<string, unknown>, ev: GameEvent[]): void {
  const run = s.quest.run;
  if (!run || run.quest.id !== req.ref) return;
  if (req.party && req.speaking) {
    ensureDialogue(s, run);
    for (const idx of req.speaking) {
      if (idx < run.at || run.result) continue; // a late reply never changes a played scene
      const d = run.dialogue?.[idx];
      if (!d) continue;
      for (const phase of ['before', 'win', 'pass', 'fail'] as const) {
        const value = ok[`n${idx + 1}.${phase}`];
        if (Array.isArray(value)) d[phase] = value as { speaker: string; text: string }[];
      }
    }
    if (!run.result) for (const m of req.party) for (const k of ['win', 'loss'] as const) { // a reply landing after the Reward showed keeps its stock lines
      const v = ok[`reward.${m.id}.${k}`];
      if (typeof v === 'string') ((run.comments ??= {})[m.id] ??= {})[k] = v;
    }
    return;
  }
  const t = (k: string): string => (typeof ok[k] === 'string' ? ok[k] as string : '');
  run.text = {
    start: t('start'), win: t('win'), retreat: t('retreat'), wipe: t('wipe'),
    nodes: req.nodes.map((n, i) => ({ line: t(`n${i + 1}.line`), ...(n.kind === 'check' ? { pass: t(`n${i + 1}.pass`), fail: t(`n${i + 1}.fail`) } : {}) })),
  };
  if (run.at === 0 && run.text.start) { run.log.push(run.text.start); ev.push({ t: 'info', text: run.text.start }); }
}

/** A run line from the AI (D-0309), into the run's log and the events; nothing when the AI wrote none. `m`: the merc's name for {m}. */
export function aiLine(run: Run, ev: GameEvent[], which: 'line' | 'pass' | 'fail' | keyof Omit<RunText, 'nodes'>, idx = -1, m = ''): void {
  const t = run.text;
  if (!t) return;
  const raw = which === 'line' || which === 'pass' || which === 'fail' ? t.nodes[idx]?.[which] : which === 'start' ? '' : t[which];
  if (!raw) return;
  const text = raw.replace(/\{m\}/g, m);
  run.log.push(text);
  ev.push({ t: 'info', text });
}

function applyRecruit(s: GameState, req: Req<'recruit'>, ok: Record<string, unknown>, ev: GameEvent[]): void {
  const m = anyUnit(s, req.ref);
  if (!m) return;
  const open = picksOpen(s, m);
  if (open && !req.fixed && m.deal) {
    const work = (ok.work as SkillName[] | undefined) ?? m.deal.picked.work, battle = (ok.battle as BattleSkill[] | undefined) ?? m.deal.picked.battle;
    if (!sameSet(work, m.deal.picked.work) || !sameSet(battle, m.deal.picked.battle)) repick(s, m, work, battle); // the engine's own picks: nothing moves
  }
  if (open && typeof ok.room === 'string' && m.wants[0]?.group === 'Style') m.wants[0] = { group: 'Style', value: ok.room };
  if (freeName(s, m.id, ok.name)) m.name = ok.name;
  if (typeof ok.persona === 'string') m.persona = ok.persona;
  if (typeof ok.speech === 'string') m.speech = req.quirk ? `${ok.speech.split(';')[0]!.trim() || 'plain'}; ${req.quirk}` : ok.speech; // D-0548: tone words; quirk
  if (Array.isArray(ok.speechExamples)) m.speechExamples = ok.speechExamples as string[];
  if (typeof ok.speechExample === 'string') m.speechExample = ok.speechExample;
  if (typeof ok.bio === 'string') m.backstory = ok.bio;
  const bg = m.traits.find(t => t.kind === 'background');
  if (bg && typeof ok.background === 'string' && ok.background.toLowerCase() !== bg.name.toLowerCase()) bg.skin = ok.background;
  const skins = (ok.skins as Record<string, string> | undefined) ?? {};
  for (const b of m.battle) if (skins[b.skill]) b.skin = skins[b.skill]!;
  say(ev, `${m.name}${bg?.skin ? `, once a ${bg.skin.toLowerCase()}` : ''}: ${m.backstory}`);
  if (open) for (const b of m.battle) abilitiesRequest(s, m, b); // D-0293: then one call per battle skill, now that its skill and name stand
  if (open) for (const w of m.weak) weakRequest(s, m, w);        // D-0331: and one per weak ability, on its base skill as it now stands
}

/** D-0298 step 6 on the AI's picks: the old picks go, the new ones take the rolled stars (handed by a local rng, never s.rng). */
function repick(s: GameState, m: Merc, work: SkillName[], battle: BattleSkill[]): void {
  const d = m.deal!, r = seedRng(hash(`${s.seed}:${m.id}:picks`));
  for (const k of d.picked.work) {
    if ((COMMON_SKILLS as readonly string[]).includes(k)) m.skills[k] = { star: 1, level: 1, xp: 0 }; else delete m.skills[k];
  }
  for (const k of d.picked.battle) delete m.skills[k];
  const ws = [...(d.wild ? [d.wild] : []), ...work]; // D-0466: a lean's skill is outside the picks and stays
  handStars(r, ws, d.workStars.slice(0, ws.length)).forEach((st, i) => { m.skills[ws[i]!] = { star: st, level: 1, xp: 0 }; });
  const bs = handStars(r, battle, d.battleStars);
  battle.forEach((b, i) => { m.skills[b] = { star: bs[i]!, level: 1, xp: 0 }; });
  const leanB = m.battle.filter(x => !d.picked.battle.includes(x.skill)); // D-0466, D-0472 item 3: a lean's battle skill stays, state and all
  m.battle = [...leanB, ...battle.map((b, i) => m.battle.find(x => x.skill === b) ?? rollBattleSkill(r, b, bs[i]!))];
  d.picked = { work: [...work], battle: [...battle] };
  rebaseWeak(m); // D-0331: the weak abilities sit on the top non-battle skills the picks leave
}

function applyAbilities(s: GameState, req: Req<'abilities'>, ok: Record<string, unknown>, ev: GameEvent[]): void {
  if (req.weak) return applyWeak(s, req, ok, ev);
  const m = anyUnit(s, req.ref), b = m?.battle.find(x => x.skill === req.skill);
  if (!m || !b?.deal) return;
  const open = picksOpen(s, m), deal = b.deal;
  const chosen = deal.abilities.find(id => ABILITIES[id]?.name === ok.ability);
  if (open && chosen) { b.ability = chosen; b.name = ABILITIES[chosen]!.name; }
  if (open && ok.mods && !sameSet(ok.mods as string[], b.mods.map(modLabel))) b.mods = (ok.mods as string[]).map(l => deal.offer.find(o => modLabel(o) === l)!);
  const others = [...m.battle.filter(x => x !== b), ...m.weak].map(x => x.name.toLowerCase());
  if (typeof ok.name === 'string' && chosen === b.ability && !others.includes(ok.name.toLowerCase())) b.name = ok.name; // the name fits the pick
  say(ev, `${m.name}'s ${b.skin ?? b.skill}: ${b.name} (${ABILITIES[b.ability]?.name ?? b.ability}${b.mods.length ? `; ${b.mods.map(modLabel).join(', ')}` : ''}).`);
}

/**
 * D-0331: a weak ability's pick (never one the merc's other weak ability holds) and its name from the base skill. The
 * designer wants every weak ability named by the AI, so a refused pick (the other slot's reply took that move first, or
 * picks are closed) keeps its move and still takes the name, which reads off the base skill.
 */
function applyWeak(s: GameState, req: Req<'abilities'>, ok: Record<string, unknown>, ev: GameEvent[]): void {
  const m = anyUnit(s, req.ref), w = m?.weak.find(x => x.base === req.skill);
  if (!m || !w?.deal) return;
  const others = [...m.battle, ...m.weak.filter(x => x !== w)];
  const chosen = w.deal.find(id => ABILITIES[id]?.name === ok.ability);
  if (picksOpen(s, m) && chosen && !m.weak.some(x => x !== w && x.ability === chosen)) { w.ability = chosen; w.name = ABILITIES[chosen]!.name; }
  const nm = typeof ok.name === 'string' ? ok.name : null;
  if (nm && chosen && !others.some(x => x.name.toLowerCase() === nm.toLowerCase())) w.name = nm;
  say(ev, `${m.name}'s ${w.base}: ${w.name} (${ABILITIES[w.ability]?.name ?? w.ability}, weak).`);
}

/**
 * D-0427: a Material's or forged relic's name and line land whenever they come. A Material's picks (mercs.md, ui-ai.md: they
 * land before it is forged) land while it is held: forging or selling it removes it, so a late reply finds nothing to change.
 * A pick changes a found quality's value only (its group and star stay); a fallback name follows a changed lead value.
 */
function applyFind(s: GameState, req: Req<'material'> | Req<'forge'>, ok: Record<string, unknown>, ev: GameEvent[]): void {
  const g = req.kind === 'material' ? s.roster.materials.find(x => x.id === req.ref) : s.roster.relics.find(x => x.id === req.ref);
  if (!g) return;
  if (req.kind === 'material') {
    const m = g as Material, named = m.name === materialName(s, m.id, materialLead(m.qualities));
    for (const p of req.picks ?? []) {
      const q = m.qualities.find(x => x.group === p.group), v = ok[p.group.toLowerCase()];
      if (q && typeof v === 'string') q.value = v;
    }
    if (named) m.name = materialName(s, m.id, materialLead(m.qualities));
  }
  if (typeof ok.name === 'string') g.name = ok.name;
  if (typeof ok.line === 'string') g.text = ok.line;
  say(ev, `${req.kind === 'forge' ? 'Forged' : 'The Material is'} ${g.name}: ${g.text}`);
}

function applyTheme(s: GameState, req: Req<'theme'>, ok: Record<string, unknown>, ev: GameEvent[]): void {
  const b = s.base.buildings[req.building], t = b?.theme;
  if (!b || !t || t.text !== req.theme) return; // a newer theme replaced it
  if (typeof ok.title === 'string') t.title = ok.title;
  if (typeof ok.flavor === 'string') t.flavor = ok.flavor;
  if (ok.traits) t.traits = [...(ok.traits as string[])];
  if (typeof ok.style === 'string') {
    t.style = ok.style;
    b.relicWants = [...b.relicWants.filter(w => w.group !== 'Style'), { group: 'Style', value: ok.style }]; // D-0303: the slot wants the theme's Style
  }
  say(ev, `${b.name} as "${t.text}": ${t.title}. ${t.flavor}${t.traits.length ? ` Wants ${t.traits.join(', ')} workers.` : ''}`);
}

/** D-0320: the bubbles land on the report they were asked for; a field that failed its check is skipped (no fallback line). */
function applyReport(s: GameState, req: Req<'report'>, ok: Record<string, unknown>): void {
  if (s.report?.week !== Number(req.ref)) return;
  s.report.bubbles = req.speakers.flatMap((x, i) => (typeof ok[`n${i + 1}`] === 'string' ? [{ unit: x.unit, line: ok[`n${i + 1}`] as string }] : []));
}

// ------------------------------------------------------------ housekeeping

/** Drop requests whose artifact is gone or whose week ended, so a game with the AI off keeps a small queue (v4). */
export function pruneAi(s: GameState): void {
  if (!s.ai.requests.length) return;
  s.ai.requests = s.ai.requests.filter(r => r.week >= s.week && alive(s, r));
}
function alive(s: GameState, r: AiRequest): boolean {
  switch (r.kind) {
    case 'quest': return s.phase === 'plan' && s.quest.board.some(q => q.id === r.ref);
    case 'run': return s.quest.run?.quest.id === r.ref;
    case 'recruit': return !!anyUnit(s, r.ref);
    case 'abilities': { const u = anyUnit(s, r.ref); return r.weak ? !!u?.weak.some(w => w.base === r.skill) : !!u?.battle.some(b => b.skill === r.skill); }
    case 'material': return s.roster.materials.some(x => x.id === r.ref);
    case 'forge': return s.roster.relics.some(x => x.id === r.ref);
    case 'theme': return s.base.buildings[r.building]?.theme?.text === r.theme;
    case 'report': return s.report?.week === Number(r.ref);
  }
}

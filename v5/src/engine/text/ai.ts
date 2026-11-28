// AI text requests (stage 6, D-0208, D-0322; ui-ai.md "The AI calls"). The engine records what it made that wants AI text,
// with the inputs it dealt (words only: the model never sees a number, D-0278), and keeps its own text and picks meanwhile.
// The orchestrator (src/ai) answers { t: 'aiText', id, out }; checkReply checks `out` against the request alone (picks on their
// deal, short lines, no digits, no markup) and applyAiText lands what passed where the artifact still is. A bad field keeps its
// fallback; the rest lands. Nothing here draws from the game's rng: a pick that needs a roll (stars handed to new skills, a new
// battle skill's ability) rolls from a local rng seeded by the game's seed and the artifact's id, so the rng stream is the same
// with the AI on or off; only the AI's own picks change play, by design (v4's contract, D-0322).
//
// D-0720, D-0721: picks (the game facts) land only while the artifact is not shown yet: a quest of the week prepared at the End
// week click (s.prep), a recruit still hidden in its ticket (roster.hidden), a starter before the first End week. Once shown (the
// board adopted, the ticket revealed) a reply lands its names and text only, so a number the player has seen never moves. A
// Material's and a forged relic's calls only word them (D-0427: the forge's picks are the player's).
// Every request expires when its week ends (a prepared week's requests carry that week), and is dropped earlier when its artifact
// is gone (pruneAi).

import { P } from '../params';
import { checkOdds, endTalk, ensureDialogue, greetingOf, greetingUtterance, shortUtterance, speaksAfter } from '../quest/dialogue';
import { endWords, factWords, prizeWords } from '../quest/foresee';
import { makeFoes } from '../fight';
import { hazardOf, questDrops, roomName, weatherWord } from '../quest/board';
import { seedRng } from '../rng';
import {
  ALL_SKILLS, BATTLE_SKILLS, BODY_AXES, BUILDINGS, ABILITY_WORDS, RELIC_SUBTYPES, CLASS_RULE, ELEMENT_STYLE, FOE_ABILITIES, isBattleSkill, isPassive, COMMON_SKILLS, JOBS, MARKS, MOODS, PERSONALITY_PAIRS, QUALITY_VALUES, RACE_STYLES, STYLES, raceForAi, typeLabel, LEDGER, quartersPool,
  type BattleMod, type BattleSkill, type DamageType, type Race, type SkillName,
} from '../data';
import type {
  AbilityMod, AiRequest, ReportNote, RunReq, BattleSkillState, BuildingState, Command, GameEvent, GameState, Interaction, Lean, Material, MomentReq, Merc, Quest, QuestDeal, Relic, Run, Ticket,
} from '../types';
import { allUnits, findMerc, hash, hashPick, voiceExamples } from '../util';
import { attackOf, bestSkill, handStars, improvisedAttack, rollCombat, skillLeans, styleOf, typeLeans, unitArchetypes } from '../roster';
import { ATOMS, GOALS, INITIALS, QUIRKS, STUFF, hashDeal } from './atoms';
import { blurb, tiesAmong } from '../relations';
import { bossWord, materialLead, materialName, questPlace, ticketPrefix } from './index';
import { FACTION } from '../data/factions';
import { envoyTitle } from '../factions/deals';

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
/** a mod's label in a menu: "Potent", "to Fire" */
export const modLabel = (m: AbilityMod): string => (m.mod === 'to' ? `to ${typeLabel(m.type)}` : m.mod);
/** an Unknown type's Weak/Resist pair in words */
const pairWords = (p: [DamageType, DamageType] | null): string => (p ? `weak to ${typeLabel(p[0]).toLowerCase()}, resists ${typeLabel(p[1]).toLowerCase()}` : 'no weakness, no resistance');
const traitOf = (m: Merc, kind: string): string => m.traits.find(t => t.kind === kind)?.name ?? '';

// ------------------------------------------------------------ deals the engine adds by hash (never the rng)

/** E-0387: a fight's own foes by name, the boss left out (the boss line names it), each name once. */
const fightFoes = (q: Quest, i: number): string[] => [...new Set(makeFoes(q, i).filter(f => !f.boss).map(f => f.name.replace(/ \d+$/, '')))];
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
  const d = q.deal, fac = q.faction ? FACTION[q.faction.id] : undefined;
  if (!d) return;
  put(s, {
    id: `quest:${q.id}`, kind: 'quest', ref: q.id, week: s.week,
    foeType: q.foeType, place: d.place, atoms: d.atoms, // E-0387, D-1110: the card names its enemy type (the prompt glosses it with its look)
    mods: { deal: d.mods, n: q.mods.length }, checks: { deal: d.skills, n: 0 }, // D-1103 point 155: the engine picks the checks' skills; the card narrates
    pairs: q.foeType === 'Unknown' ? d.pairs.map(pairWords) : null, foes: q.foeNames.length,
    drops: questTickets(q).map(t => ({ kind: t.kind, star: starWord(t.star), leans: leanWords(t.leans), is: isWords(t.leans) })),
    goal: hashPick(`${s.seed}:${q.id}:goal`, GOALS), bossWord: bossWord(s, q), boss: q.difficulty !== 'easy', // E-0387 section 9: easy has no boss (point 136)
    ...(fac ? { faction: { name: fac.name, story: fac.story, form: fac.form, voice: fac.voice, line: fac.line, envoy: envoyTitle(fac) } } : {}), // D-1124: the envoy's voice
    fallback: {
      title: q.title, hook: q.hook, mods: q.mods, foes: q.foeNames,
      boss: q.bossName, ...(q.foeType === 'Unknown' ? { pair: pairWords(q.weak && q.resist ? [q.weak, q.resist] : null) } : {}),
      ...(q.faction ? { envoy: q.faction.envoy } : {}),
    },
  });
}
/** D-0466, D-0467: a ticket's Guaranteed leans in words for the model (no stars: it never sees a number): "Doctor", "wolfkin", "Tool", "fire". */
const leanWords = (ls: readonly Lean[] | undefined): string[] =>
  (ls ?? []).filter(l => l.strength === 'guaranteed' && l.group !== 'Trait').map(l => (l.group === 'Skill' ? l.name : qualityWords({ group: l.group, value: l.name })));
/** X2 (the zero-context prompt check: a race read as a skill): the Guaranteed Trait leans apart, what the find is ("wolfkin", "woman", "tool"). */
const isWords = (ls: readonly Lean[] | undefined): string[] =>
  (ls ?? []).filter(l => l.strength === 'guaranteed' && l.group === 'Trait').map(l => (l.kind === 'race' ? raceForAi(l.name) : l.name.toLowerCase())); // D-0821: a human race's mask
/** a found quality that came from one of the Material's leans that applied (D-0466) */
const leanQuality = (g: Material, q: { group: string; value: string }): boolean => (g.leans ?? []).some(l => l.hit && l.kind !== 'Type' && l.group === q.group && l.name === q.value); // a Skill lean that applied is given too (relics.md section 1)
/** a quest's Unknown drops in node order (the card's drop lines) */
const questTickets = (q: Quest): Ticket[] => questDrops(q).flatMap(d => (d.kind === 'ticket' ? [d.ticket] : []));

/** D-0309, D-0599: at departure (quest/run.ts startRun): the before lines (the call the plan already made, handed over when the
 *  prompts match). */
export function runRequest(s: GameState, run: Run): void {
  ensureDialogue(s, run);
  put(s, runReq(s, run));
}

/**
 * D-0599: the second run call, at departure, from the run as foreseen (run.foreseen): the lines after each speaking node it reaches
 * with a merc still standing, and an end line for each merc alive at the end. Its own id, so the before call stands beside it.
 */
export function runAfterRequest(s: GameState, run: Run): void {
  const f = run.foreseen;
  if (!f) return;
  const q = run.quest, base = runReq(s, run, true);
  const speaking: number[] = [], facts: string[] = [];
  for (const n of f.nodes) {
    if (!speaksAfter(s, run, n)) continue;
    const node = q.nodes[n.index]!;
    speaking.push(n.index);
    const room = roomName(q, node.room); // D-1114: the room it played in first
    facts.push(`n${n.index + 1} (${room ? `room "${room}": ` : ''}${node.kind === 'fight' ? node.boss ? `final fight, with the boss ${q.bossName}` : `fight with ${fightFoes(q, n.index).join(', ')}` : node.kind === 'check' ? `${node.place} (needs ${node.skill}). Odds: ${checkOdds(s, run, node.skill)}` : 'treasure'}): ${factWords(s, n, q.bossName, node.kind === 'check' && node.prize ? prizeWords(node.prize) : undefined)}`);
  }
  put(s, { ...base, id: `runAfter:${q.id}`, speaking, after: { facts, end: endWords(s, run), alive: run.squad, talk: Object.fromEntries(Object.entries(endTalk(s, run)).map(([id, t]) => [id, t.words])) }, fallback: {} });
}

/**
 * The run call as departure would make it from the plan as it stands (null without a full plan), never queued: the GUI starts
 * it once the plan is confirmed and hands its reply to the real request at End week when the two prompts match (the designer,
 * 2026-11-09: "when player ASSIGNS the unit to the quest it should call the AI then so it can precompute for later"). Read only.
 */
export function planRunRequest(s: GameState): RunReq | null {
  const plan = s.quest.plan, q = s.quest.board.find(x => x.id === plan.quest);
  if (s.phase !== 'plan' || !q || plan.squad.length !== q.size) return null;
  const run = { quest: q, squad: plan.squad.filter(id => findMerc(s, id)), ...(plan.items ? { items: plan.items } : {}) } as Run; // a throwaway: ensureDialogue writes its dialogue only; the pack as planned (a Map moves its carrier's odds)
  ensureDialogue(s, run);
  return runReq(s, run);
}

/** D-0548: a merc's speech as one call sees it: a quirk (after the semicolon) stays on one call in P.ai.quirkEvery, hashed by `key`,
 *  else the tone words alone, so a rare quirk stays rare (the models use whatever quirk they are shown in most lines, E-0195). */
export function quirkSpeech(speech: string, key: string): string {
  return hash(key) % P.ai.quirkEvery === 0 ? speech : speech.split(';')[0]!.trim();
}

/** The run call's request: the quest, the squad and the before lines' nodes. `quirk`: the speech quirk shows (D-0548: it stays on the
 *  departure call, so it is used once a quest); the before call shows the tone words alone. */
function runReq(s: GameState, run: Run, quirk = false): RunReq {
  const q = run.quest, d = q.deal;
  return {
    id: `run:${q.id}`, kind: 'run', ref: q.id, week: s.week,
    title: q.title, hook: q.hook, foeType: q.foeType, place: d?.place ?? '', foes: q.foeNames, boss: q.bossName,
    ...(q.place && q.place.weather !== 'clear' ? { weather: weatherWord(q.place.weather) } : {}), // D-1114: the one weather, named when not clear
    // the line before its treasure node (D-1103 point 153: the treasure never speaks), so the indices stay the nodes'; D-1114: each node's
    // room and a hazard's kind, so the lines narrate the room, the curio and what rides on it (D-1103 point 221); D-1156: a check's odds for its goer
    nodes: q.nodes.flatMap((n, i): RunReq['nodes'] => {
      const room = roomName(q, n.room), at = room ? { room } : {};
      return n.kind === 'fight' ? [{ kind: 'fight' as const, boss: n.boss, foes: fightFoes(q, i), ...at }]
        : n.kind === 'check' ? [{ kind: 'check' as const, skill: n.skill, place: n.place, ...(n.prize ? { prize: prizeWords(n.prize) } : {}), endsQuest: n.ends, ...(n.prize ? {} : { hazard: hazardOf(n).kind }), ...at, odds: checkOdds(s, run, n.skill) }] : [];
    }),
    party: run.squad.map(id => s.roster.mercs.find(m => m.id === id)!).filter(Boolean).map(m => {
      const speech = quirkSpeech(m.speech ?? '', `${s.seed}:${q.id}:${m.id}:quirk`);
      const ties = tiesAmong(s, m.id, run.squad); // D-1123 (point 442): one phrase for each squadmate with family or a status
      return { id: m.id, name: m.name, persona: m.persona ?? '', speech: quirk ? speech : speech.split(';')[0]!.trim(), speechExamples: voiceExamples(m), traits: m.traits.filter(t => t.kind === 'personality').map(t => t.name), ...(ties.length ? { ties } : {}) };
    }),
    speaking: Object.keys(run.dialogue ?? {}).map(Number),
    fallback: Object.fromEntries(Object.entries(run.dialogue ?? {}).map(([i, x]) => [`n${Number(i) + 1}`, x])),
  };
}

/** D-1145: the tiers with a merc's own Quarters goods, and an answer's key for each, a word (the prompt has no digit, D-0278); Merc.quarters keys them "2"-"4" */
export const QUARTERS_TIERS = [2, 3, 4] as const;
const QUARTERS_KEY: Record<string, string> = { 2: 'simple', 3: 'fine', 4: 'rich' };
export const quartersKey = (t: number | string): string => QUARTERS_KEY[String(t)] ?? `tier${t}`;
const quartersAnswer = (q: Record<string, string[]>): Record<string, string[]> => Object.fromEntries(QUARTERS_TIERS.map(t => [quartersKey(t), [...(q[t] ?? [])]]));

/** D-0298, D-0304, D-0309: a met Stranger (roster's reveal) or a starter (fixed: the engine's skill picks stand, as v4's). */
export function recruitRequest(s: GameState, m: Merc, fixed: boolean): void {
  const d = m.deal;
  if (!d) return;
  const key = `${s.seed}:${m.id}`;
  // D-0548: a rare speech quirk, hashed (no gameplay rng)
  const quirk = hash(`${key}:quirk`) % 100 < P.ai.quirkChance * 100 ? hashPick(`${key}:quirkPick`, QUIRKS) : undefined;
  // D-0466: the leans that applied are given facts (never in a deal); the AI writes flavor around them
  const known = [...ALL_SKILLS.filter(k => !isBattleSkill(k) && m.skills[k] && (m.leans ?? []).some(l => l.hit && l.group === 'Skill' && l.name === k)), ...(d.wild ? [d.wild] : [])];
  const fights = BATTLE_SKILLS.filter(k => m.skills[k]).filter(k => (m.leans ?? []).some(l => l.hit && l.group === 'Skill' && l.name === k));
  // D-0641 (the designer: a greeting said "I mend things" with no such skill): the greeting starts from a skill the unit HAS, dealt here:
  // the highest-star one among the card's given facts (a starter's skills are all fixed: among all of them); a tie goes to the first listed
  const pool = fixed ? [...new Set([...fights, ...known, ...d.picked.battle, ...d.picked.work])] : [...fights, ...known];
  const does = pool.filter(k => m.skills[k as SkillName]).sort((a, b) => (m.skills[b as SkillName]?.star ?? 0) - (m.skills[a as SkillName]?.star ?? 0))[0];
  put(s, {
    id: `recruit:${m.id}`, kind: 'recruit', ref: m.id, week: s.week, thrall: m.thrall, fixed, ...(m.captive ? { captive: true as const } : {}),
    race: raceForAi(traitOf(m, 'race')), gender: traitOf(m, 'gender'), background: traitOf(m, 'background'),
    traits: m.traits.filter(t => ['body', 'mark', 'personality'].includes(t.kind)).map(t => t.name), // D-0624: mood traits stay off (mechanics; they drew doom lines)
    found: m.ticket ? foundWords(m.ticket) : '',
    known, fights, ...(does && !m.captive ? { does } : {}),
    work: fixed ? { deal: d.picked.work, n: 0 } : { deal: d.work, n: d.workN },
    battle: fixed ? { deal: d.picked.battle, n: 0 } : { deal: d.battle, n: d.battleN },
    styles: d.styles, initial: hashPick(`${key}:initial`, INITIALS), atom: hashPick(`${key}:atom`, ATOMS), ...(quirk ? { quirk } : {}),
    archetypes: unitArchetypes(s.seed, m), // D-0619
    // D-0614, D-0622: a merc's greeting is dealt whether it gives the name (about half); a captive has no greeting (D-0613)
    ...(m.captive ? {} : { named: hash(`${key}:named`) % 2 === 0 }),
    // D-1145 (D-1103 point 613): a merc's own Quarters goods ride this call (no call of their own); a captive keeps its seeded deal (its room is a cell)
    ...(m.captive || m.thrall || !m.quarters ? {} : { quarters: { n: LEDGER.quarters.picks, pools: Object.fromEntries(QUARTERS_TIERS.map(t => [String(t), quartersPool(t)])) } }),
    fallback: { name: m.name, persona: m.persona ?? '', archetypes: m.archetypes ?? [], voice: m.voice ?? m.archetypes?.[0] ?? '', speech: m.speech ?? '', speechExamples: voiceExamples(m), bio: m.backstory, greeting: greetingOf(s, m), work: d.picked.work, battle: d.picked.battle, room: m.wants[0]?.value ?? '', ...(m.quarters ? { quarters: quartersAnswer(m.quarters) } : {}) },
  });
}

/** D-0335: the abilities call's merc: race, gender and personality traits (no trade or backstory; other calls keep theirs). */
function abilitiesWho(m: Merc): string {
  const p = m.traits.filter(t => t.kind === 'personality').map(t => t.name);
  return `${raceForAi(traitOf(m, 'race'))} ${traitOf(m, 'gender')}.${p.length ? `\nPersonality: ${p.join(', ')}.` : ''}`;
}

/** A rule in words for the model: the numbers in brackets left out ("takes even less damage (40% instead of 25%)" → "takes even less damage"). */
export const ruleWords = (rule: string): string => rule.replace(/\s*\([^)]*\)/g, '').trim();

/**
 * D-0561 item 8: one call a merc, after the reveal call landed its picks (applyRecruit). A fighter: its class, the three dealt
 * abilities (R102: the generic name and its rule in plain words, ABILITY_WORDS), the mod offer and three styles; out the style, the
 * exact weapon or school, the move (the ability), the mods and the move's own name (the AI names merc abilities only, never a foe's). D-0631: an improvised attack (no combat skill) the same call, with `uses` its best skill and no style or
 * weapon (its look stays its work skill's). With the AI off the engine's picks and the plain names stand.
 */
export function abilitiesRequest(s: GameState, m: Merc, b: BattleSkillState, week = s.week): void {
  if (!b.deal) return;
  const st = styleOf(m), improvised = !m.battle.length;
  put(s, {
    id: `abilities:${m.id}:${b.skill}`, kind: 'abilities', ref: m.id, week, skill: b.skill, name: m.name, who: abilitiesWho(m), // D-0721 `week`: a prepared recruit's second call lives as long as its first
    ...(improvised ? { uses: bestSkill(m) } : {}),
    rule: ruleWords(CLASS_RULE[b.skill].split(';')[0]!), elements: (b.deal.elements ?? []).map(typeLabel), // the class rule's first clause (its counter-mod notes are the UIs')
    deal: b.deal.abilities.map(id => ({ name: FOE_ABILITIES[id]?.name ?? id, text: ABILITY_WORDS[id] ?? '' })), // R102: the generic name and its rule in plain words
    offer: b.deal.offer.map(modLabel), take: b.deal.take, styles: b.deal.styles,
    fallback: { ...(b.deal.styles.length ? { style: st?.name ?? b.deal.styles[0]!, weapon: st?.skin ?? '' } : {}), ...(b.type && b.deal.elements ? { element: typeLabel(b.type) } : {}), move: FOE_ABILITIES[b.ability]?.name ?? b.ability, mods: b.mods.map(modLabel), name: b.name },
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
    id: `forge:${x.id}`, kind: 'forge', ref: x.id, week: s.week, material, type: x.type.toLowerCase(), kinds: (RELIC_SUBTYPES[x.type] ?? []).map(k => k.toLowerCase()),
    qualities: x.qualities.map(qualityWords), traits: x.traits.map(t => t.toLowerCase()), fallback: { kind: (x.subtype ?? '').toLowerCase(), name: x.name, line: x.text },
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
 * D-0320: the Base report's speech bubbles, one call a week. D-0600: the speakers are the report's notes (week/notes.ts, the same
 * list the stock lines read), each with what it speaks of in words (`about`, the reason shown beside its bubble). No reply (the AI
 * off): the stock lines stand.
 */
export function reportRequest(s: GameState): void {
  const r = s.report;
  if (!r?.notes?.length) return;
  // D-0548: the speaker's tone in brackets; race, gender and trade stay out (the trade became the joke). A quirk (after the semicolon)
  // stays on one week in P.ai.quirkEvery, by hash, so it stays rare.
  const tone = (m: Merc | undefined): string => quirkSpeech(m?.speech ?? '', `${s.seed}:${r.week}:${m?.id ?? ''}:quirk`);
  // D-1123: the blurb for each other speaker with family or a status; D-1159 (D-1103 point 651: "mercs saying things like "vegetables are
  // gone, and i'm maelor's friend"????"): only for a speaker the line's subject names (a shared subject such as a shortage is not enough)
  const names = (n: ReportNote, x: ReportNote): boolean => {
    const first = findMerc(s, x.unit)?.name.split(' ')[0];
    return !!first && n.why.split(/[^\p{L}'-]+/u).includes(first);
  };
  const speakers: Req<'report'>['speakers'] = r.notes.map(n => {
    const m = findMerc(s, n.unit), ties = tiesAmong(s, n.unit, r.notes!.filter(x => x !== n && names(n, x)).map(x => x.unit)).join('; ');
    return { unit: n.unit, who: `${m?.name ?? n.unit} (${tone(m) || 'plain'})`, about: n.why, ...(ties ? { ties } : {}) };
  });
  put(s, { id: `report:${r.week}`, kind: 'report', ref: String(r.week), week: s.week, speakers, fallback: { lines: r.notes.map(n => n.line) } });
}

/**
 * D-1127 (D-1103 point 492): the paper's moment of the week, one call a week, asked as the week resolves and written ahead of the paper
 * that shows it (its request lives through that week). The model gets the two mercs' data (persona, personality traits, sample lines,
 * how each stands to the other: the blurb) and the place, good or bad; no featured trait. With the AI off the template stands.
 */
/** D-1127: where an interaction happened, in words: "at the Farm", "on the quest "X"", "around the fort" (the call's and the template's). */
export const momentPlace = (i: Pick<Interaction, 'where' | 'at'>): string =>
  i.where === 'quest' ? `on the quest "${i.at ?? ''}"` : i.where === 'building' ? `at the ${i.at ?? 'base'}` : 'around the fort';

export function momentRequest(s: GameState, i: Interaction, fallback: string): void {
  const a = findMerc(s, i.a), b = findMerc(s, i.b);
  if (!a || !b) return;
  const who = (x: Merc, y: Merc): MomentReq['pair'][number] => ({ name: x.name, persona: x.persona ?? '', traits: x.traits.filter(t => t.kind === 'personality').map(t => t.name), examples: voiceExamples(x), tie: blurb(s, x.id, y.id) });
  put(s, { id: `moment:${s.week}`, kind: 'moment', ref: String(s.week), week: s.week + 1, good: i.good, place: momentPlace(i), pair: [who(a, b), who(b, a)], fallback: { line: fallback } });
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

/** D-1145 (D-1103 point 613): a merc's Quarters picks, slot by slot (Merc.quarters' shape, "2"-"4"): a pick on its tier's pool and not
 *  taken already stands (case and spaces forgiven); a missing, repeated or off-pool one takes the seeded deal's next good (the fallback,
 *  roster dealQuarters), and its slot is logged bad ("quarters.simple.2"). */
function quartersPicked(req: Extract<AiRequest, { kind: 'recruit' }>, x: unknown, bad: string[]): Record<string, string[]> {
  const { n, pools } = req.quarters!, o = obj(x), dealt = obj(req.fallback.quarters), res: Record<string, string[]> = {};
  for (const [t, pool] of Object.entries(pools)) {
    const xs = Array.isArray(o[quartersKey(t)]) ? o[quartersKey(t)] as unknown[] : [], got: string[] = [];
    const seed = [...(Array.isArray(dealt[quartersKey(t)]) ? dealt[quartersKey(t)] as string[] : []), ...pool]; // the pool itself only if a deal is short
    for (let i = 0; i < n; i++) {
      const v = typeof xs[i] === 'string' ? (xs[i] as string).trim().toLowerCase() : '';
      if (pool.includes(v) && !got.includes(v)) { got.push(v); continue; }
      bad.push(`quarters.${quartersKey(t)}.${i + 1}`);
      const next = seed.find(g => pool.includes(g) && !got.includes(g) && !xs.slice(i + 1, n).some(y => typeof y === 'string' && y.trim().toLowerCase() === g));
      if (next) got.push(next);
    }
    res[t] = got;
  }
  return res;
}

/** E-0218 F: a spoken line as the model may write it, its label gone: a leading `Name (tone):` (any label with brackets), or `Name:` for a
 *  name given (the speaker's full or first name), then wrapping quotes; anything else as it came. A labelled reply is cleaned, not rejected. */
export function unlabel(x: unknown, names: readonly string[] = []): unknown {
  if (typeof x !== 'string') return x;
  const firsts = names.flatMap(n => [n, n.split(' ')[0]!]).filter(Boolean).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  let t = x.trim().replace(/^[^:()"“]{1,40}\([^)]*\)\s*:\s*/u, '');
  if (firsts.length) t = t.replace(new RegExp(`^(?:${firsts.join('|')})\\s*:\\s*`, 'iu'), '');
  return t.replace(/^["'“”]+|["'“”]+$/g, '').trim();
}
const FACE_NAMES: readonly string[] = ['neutral', 'happy', 'serious', 'shocked']; // D-0627, D-1159: prompts/common.ts FACES
/** D-1159: a spoken line's face when the reply named one of the four, else nothing (the line stands, its screen's rule picks the face) */
const faceOf = (x: unknown): { face?: string } => { const face = pickOne(x, FACE_NAMES); return face ? { face } : {}; };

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
      if (req.mods.n) f('mods', pickN(out.mods, req.mods.deal, req.mods.n)); // R99: hard and nightmare pick their one counter mod; easy and medium none
      if (req.checks.n) f('checks', pickN(out.checks, req.checks.deal, req.checks.n));
      if (req.pairs) f('pair', pickOne(out.pair, req.pairs));
      each('foes', req.foes, x => nameOf(x, 24, 3));
      if (req.boss !== false) f('boss', nameOf(out.boss, 28, 3)); // E-0387 section 9: easy asks no boss name
      f('title', line(out.title, 40, { min: 3 }));
      f('hook', line(out.hook, req.faction ? 220 : 160, { min: 10 })); // D-1124: an envoy's words run a little longer than a crier's
      if (req.faction) f('envoy', nameOf(out.envoy, 16)); // D-1124: the envoy's first name
      if (req.drops.length) each('drops', req.drops.length, x => line(x, 70, { min: 4 })?.replace(/\.$/, '').replace(/^A /, 'a ') ?? null); // E-0040: a phrase in a list
      break;
    }
    case 'run': {
      // D-0358, D-0599: the before call: one bubble a speaking node ('actor' the check's performer); the departure call: one or two
      // bubbles after each node (one for a solo merc), an end line for each merc alive at the end
      const ids = req.party.map(m => m.id), after = req.after, names = req.party.map(m => m.name);
      for (const idx of req.speaking) {
        const n = req.nodes[idx], k = `n${idx + 1}`, phase = after ? 'after' : 'before';
        if (!n) continue;
        const max = !after || req.party.length === 1 ? 1 : P.ai.dialogueReplies, allowed = !after && n.kind === 'check' ? [...ids, 'actor'] : ids;
        const xs = Array.isArray(obj(out[k])[phase]) ? obj(out[k])[phase] as unknown[] : [];
        const valid = xs.slice(0, max).flatMap((x, j) => {
          const b = obj(x), text = shortUtterance(unlabel(b.text, names)), speaker = pickOne(b.speaker, allowed);
          if (!text || !speaker) { bad.push(`${k}.${phase}.${j}`); return []; }
          return [{ speaker, text, ...faceOf(b.face) }];
        });
        f(`${k}.${phase}`, valid.length ? valid : null);
      }
      if (!after) { // D-1075: the intro, one or two bubbles from different mercs
        const seen = new Set<string>(), xs = Array.isArray(out.intro) ? out.intro as unknown[] : [];
        const valid = xs.slice(0, req.party.length === 1 ? 1 : 2).flatMap((x, j) => {
          const b = obj(x), text = shortUtterance(unlabel(b.text, names)), speaker = pickOne(b.speaker, ids);
          if (!text || !speaker || seen.has(speaker)) { bad.push(`intro.${j}`); return []; }
          seen.add(speaker);
          return [{ speaker, text, ...faceOf(b.face) }];
        });
        f('intro', valid.length ? valid : null);
      }
      if (after) {
        const reward = obj(out.reward);
        for (const m of req.party) if (after.alive.includes(m.id)) {
          f(`reward.${m.id}.end`, shortUtterance(unlabel(obj(reward[m.id]).end, names)));
          const face = faceOf(obj(reward[m.id]).face).face; // D-1159: a face the line keeps (an unknown one: the line alone, the rule's face)
          if (face && typeof ok[`reward.${m.id}.end`] === 'string') ok[`reward.${m.id}.face`] = face;
        }
      }
      break;
    }
    case 'recruit': {
      if (req.work.n) f('work', pickN(out.work, req.work.deal, req.work.n));
      if (req.battle.n) f('battle', pickN(out.battle, req.battle.deal, req.battle.n));
      f('room', pickOne(out.room, req.styles));
      if (req.quarters) ok.quarters = quartersPicked(req, out.quarters, bad);
      f('background', nameOf(out.background, 24));
      f('name', nameOf(out.name, 24));
      // D-0619: one or two of the dealt six; the Persona one short line (a closing full stop dropped: it is a phrase)
      f('archetypes', pickN(out.archetypes, req.archetypes.map(a => a.name), 2, 1));
      // D-0785: the voice set: the one of its taken archetypes that leads how it talks (a taken list that failed its check: any of the six)
      f('voice', pickOne(out.voice, pickN(out.archetypes, req.archetypes.map(a => a.name), 2, 1) ?? req.archetypes.map(a => a.name)));
      f('persona', line(out.persona, P.ai.personaChars, { min: 4 })?.replace(/\.$/, '') ?? null);
      f('bio', line(out.bio, 140, { min: 8 }));
      if ('speech' in out) f('speech', out.speech === '' ? '' : line(out.speech, 140, { min: 3 }));
      if ('speechExamples' in out) {
        // D-0548: keep each valid example (deduped); one is enough, none rejects the field
        const me = typeof out.name === 'string' ? [out.name] : [];
        const xs = (Array.isArray(out.speechExamples) ? out.speechExamples.map(x => shortUtterance(unlabel(x, me))) : []).filter((x): x is string => !!x)
          .filter((x, i, a) => a.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i).slice(0, P.ai.speechExamples);
        f('speechExamples', xs.length ? xs : null);
      }
      if ('speechExample' in out) f('speechExample', out.speechExample === '' ? '' : shortUtterance(out.speechExample));
      if ('greeting' in out) f('greeting', greetingUtterance(unlabel(out.greeting, typeof out.name === 'string' ? [out.name] : []))); // D-0594; D-0622: the name is dealt, not checked (D-0614)
      if ('lines' in out) { // D-0625, D-0626: each kept line a short utterance; a kind with none keeps the stock lines
        const o = obj(out.lines), kept: Record<string, string[]> = {};
        for (const k of ['job', 'quest', 'gift']) {
          const xs = (Array.isArray(o[k]) ? o[k] as unknown[] : []).map(x => shortUtterance(unlabel(x, typeof out.name === 'string' ? [out.name] : []))).filter((x): x is string => !!x).slice(0, 2);
          if (xs.length) kept[k] = xs; else bad.push(`lines.${k}`);
        }
        if (Object.keys(kept).length) ok.lines = kept;
      }
      break;
    }
    case 'abilities': {
      if (req.styles.length) { f('style', pickOne(out.style, req.styles)); f('weapon', nameOf(out.weapon, 32, 3)); } // D-0631: none for an improvised attack
      if (req.elements.length) f('element', pickOne(out.element, req.elements)); // D-0562
      f('move', pickOne(out.move, req.deal.map(d => d.name)));
      if (req.take) {
        const mods = pickN(out.mods, req.offer, req.take);
        f('mods', mods && mods.filter(m => m.startsWith('to ')).length <= 1 && mods.filter(isPassive).length <= 1 ? mods : null); // D-0294: at most one Element; D-1109: one passive
      }
      f('name', nameOf(out.name, 28, 3));
      break;
    }
    case 'material': case 'forge': {
      if (req.kind === 'material') for (const q of req.picks ?? []) f(q.group.toLowerCase(), pickOne(out[q.group.toLowerCase()], q.deal));
      f('name', nameOf(out.name, 36, 3)); f('line', line(out.line, 150, { min: 8 }));
      break;
    }
    case 'report': req.speakers.forEach((x, i) => { // D-0627: a line and a face (a bare string still reads as a line with no face)
      const v = out[`n${i + 1}`], o = typeof v === 'string' ? { text: v } : obj(v), text = shortUtterance(unlabel(o.text, [x.who.split(' (')[0]!]));
      const face = pickOne(o.face, FACE_NAMES);
      f(`n${i + 1}`, text ? { text, ...(face ? { face } : {}) } : null);
    }); break;
    case 'moment': f('line', line(out.line, 160, { min: 10 })); break; // D-1127: one plain sentence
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

/** D-0721 part 3: a recruit still hidden in its ticket (the Unknowns' or the prepared week's) */
const hiddenUnit = (s: GameState, id: string): Merc | undefined =>
  Object.values(s.roster.hidden ?? {}).find(u => u.id === id) ?? Object.values(s.prep?.hidden ?? {}).find(u => u.id === id);
/** a unit anywhere: hired, kept, in the pens (D-0428), met, or hidden in its ticket (D-0721) */
const anyUnit = (s: GameState, id: string): Merc | undefined => allUnits(s).find(u => u.id === id) ?? s.roster.pens?.find(u => u.id === id) ?? s.roster.met.find(u => u.id === id) ?? hiddenUnit(s, id);
/** picks still land (D-0721: the unit not shown yet): a recruit hidden in its ticket, or a starter before the first End week */
const picksOpen = (s: GameState, m: Merc): boolean =>
  hiddenUnit(s, m.id) === m || (m.ticket === null && s.history.length === 0 && s.phase === 'plan');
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
    case 'moment': return applyMoment(s, req, ok);
  }
}

/** D-1127: the moment's line lands on its paper item and its memory (the week it was picked). */
function applyMoment(s: GameState, req: Req<'moment'>, ok: Record<string, unknown>): void {
  if (typeof ok.line !== 'string') return;
  const wk = Number(req.ref), e = s.events?.log?.find(x => x.id === 'moment' && x.week === wk), m = (s.chronicle ?? []).find(x => x.kind === 'moment' && x.week === wk);
  if (e) e.line = ok.line;
  if (m) m.line = ok.line;
}

/** D-0720, D-0721: a quest of the prepared week takes the AI's picks (twists, checks, the Unknown pair); a quest on the shown board
 *  (week 1's, one made at the report when the prepared week failed its key, a prepared one adopted before its reply came) takes its names and text only. */
function applyQuest(s: GameState, req: Req<'quest'>, ok: Record<string, unknown>, ev: GameEvent[]): void {
  const prepared = s.prep?.board.find(x => x.id === req.ref), shown = s.quest.board.find(x => x.id === req.ref);
  // D-0804: a standing nightmare sits on the shown board and on the prepared one (same id): it has been shown, so both copies take text only
  if (prepared && shown) applyQuestTo(s, req, shown, s.quest.board, ok, false, s.phase !== 'plan', ev);
  const q = prepared ?? (s.phase === 'plan' ? shown : undefined);
  if (q) applyQuestTo(s, req, q, prepared ? s.prep!.board : s.quest.board, ok, !!prepared && !shown, !!prepared, ev);
}
/** One copy of the quest takes the answer: the picks only when `picks` (a prepared quest never shown), names and text always. */
function applyQuestTo(s: GameState, req: Req<'quest'>, q: Quest, board: Quest[], ok: Record<string, unknown>, picks: boolean, quiet: boolean, ev: GameEvent[]): void {
  if (!q.deal) return;
  if (picks) {
    if (ok.mods) q.mods = ok.mods as BattleMod[]; // R99: the counter mod the card call picked from the deal
    if (typeof ok.pair === 'string' && req.pairs) {
      const p = q.deal.pairs[req.pairs.indexOf(ok.pair)] ?? null;
      [q.weak, q.resist] = p ?? [null, null];
      if (!q.resist) q.immune = false;
    }
  }
  const foes = ok.foes as (string | null)[], used = new Set<string>();
  q.foeNames = q.foeNames.map((f, i) => { const n = foes[i] && titled(foes[i]!); if (n && !used.has(n.toLowerCase())) { used.add(n.toLowerCase()); return n; } return f; });
  if (typeof ok.boss === 'string' && !used.has(ok.boss.toLowerCase())) q.bossName = ok.boss;
  if (typeof ok.title === 'string' && !board.some(o => o.id !== q.id && o.title === ok.title)) q.title = ok.title;
  if (typeof ok.hook === 'string') q.hook = ok.hook;
  if (typeof ok.envoy === 'string' && q.faction) q.faction.envoy = ok.envoy; // D-1124: the envoy the card names (the foot "Brought by ...")
  const drops = (ok.drops as (string | null)[] | undefined) ?? [];
  questTickets(q).forEach((t, i) => { const d = drops[i]; if (d) t.text = `${ticketPrefix(t)}: ${d}`; }); // D-0304: the line the reveal never contradicts
  if (!quiet) say(ev, `Quest card: ${q.title}. ${q.hook}`); // a prepared card is news only once shown
}



/** D-0358, D-0599: the bubbles land on nodes not played yet (a late reply never changes a played scene); the Reward lines until the
 *  run has ended (a reply landing after the Reward showed keeps its stock lines). */
function applyRun(s: GameState, req: Req<'run'>, ok: Record<string, unknown>, _ev: GameEvent[]): void {
  const run = s.quest.run;
  if (!run || run.quest.id !== req.ref) return;
  ensureDialogue(s, run);
  const phase = req.after ? 'after' : 'before';
  for (const idx of req.speaking) {
    const value = ok[`n${idx + 1}.${phase}`];
    if (idx < run.at || run.result || !Array.isArray(value)) continue;
    (run.dialogue![idx] ??= { before: [] })[phase] = value as { speaker: string; text: string }[];
  }
  if (!req.after && run.at === 0 && !run.result && Array.isArray(ok.intro)) run.intro = ok.intro as { speaker: string; text: string }[]; // D-1075: before the first node only
  if (req.after && !run.result) for (const m of req.party) {
    const v = ok[`reward.${m.id}.end`];
    if (typeof v !== 'string') continue;
    const c = ((run.comments ??= {})[m.id] ??= {}), face = ok[`reward.${m.id}.face`];
    c.end = v;
    if (typeof face === 'string') c.face = face; else delete c.face; // D-1159: the line's face
  }
}

function applyRecruit(s: GameState, req: Req<'recruit'>, ok: Record<string, unknown>, ev: GameEvent[]): void {
  const m = anyUnit(s, req.ref);
  if (!m) return;
  const open = picksOpen(s, m), hidden = hiddenUnit(s, m.id) === m;
  if (open && !req.fixed && m.deal) {
    const work = (ok.work as SkillName[] | undefined) ?? m.deal.picked.work, battle = (ok.battle as BattleSkill[] | undefined) ?? m.deal.picked.battle;
    if (!sameSet(work, m.deal.picked.work) || !sameSet(battle, m.deal.picked.battle)) repick(s, m, work, battle); // the engine's own picks: nothing moves
  }
  if (open && typeof ok.room === 'string' && m.wants[0]?.group === 'Style') m.wants[0] = { group: 'Style', value: ok.room };
  if (open && ok.quarters && m.quarters && !m.captive && !m.thrall) m.quarters = ok.quarters as Record<string, string[]>; // D-1145: its own Quarters goods (picks: only while not shown)
  if (freeName(s, m.id, ok.name)) m.name = ok.name;
  if (typeof ok.persona === 'string') m.persona = ok.persona;
  if (Array.isArray(ok.archetypes)) m.archetypes = ok.archetypes as string[];
  if (typeof ok.voice === 'string') m.voice = ok.voice; // D-0785
  if (typeof ok.speech === 'string') m.speech = req.quirk ? `${ok.speech.split(';')[0]!.trim() || 'plain'}; ${req.quirk}` : ok.speech; // D-0548: tone words; quirk
  if (Array.isArray(ok.speechExamples)) m.speechExamples = ok.speechExamples as string[];
  if (typeof ok.speechExample === 'string') m.speechExample = ok.speechExample;
  if (typeof ok.bio === 'string') m.backstory = ok.bio;
  if (typeof ok.greeting === 'string') m.greeting = ok.greeting; // D-0594
  if (ok.lines && !m.captive && !m.thrall) m.barks = ok.lines as Merc['barks']; // D-0625, D-0626
  const bg = m.traits.find(t => t.kind === 'background');
  if (bg && typeof ok.background === 'string' && ok.background.toLowerCase() !== bg.name.toLowerCase()) bg.skin = ok.background;
  if (!hidden) say(ev, `${m.name}${bg?.skin ? `, once a ${bg.skin.toLowerCase()}` : ''}: ${m.backstory}`); // a hidden recruit is news only at its reveal
  const b = attackOf(m); // D-0561 item 8: then the merc's fight call, now that its class and name stand (D-0631: an improvised attack's too)
  // D-0721: asked for a recruit not hired yet (hidden: its picks land; met: its names and text only) and a starter before the first End week
  if ((open || s.roster.met.some(x => x.id === m.id)) && b) abilitiesRequest(s, m, b, Math.max(s.week, req.week));
}

/** D-0298 step 6 on the AI's picks: the old picks go, the new ones take the rolled stars (handed by a local rng, never s.rng). */
function repick(s: GameState, m: Merc, work: SkillName[], battle: BattleSkill[]): void {
  const d = m.deal!, r = seedRng(hash(`${s.seed}:${m.id}:picks`));
  for (const k of d.picked.work) {
    if ((COMMON_SKILLS as readonly string[]).includes(k)) m.skills[k] = { star: 1, level: 1, xp: 0 }; else delete m.skills[k];
  }
  for (const k of d.picked.battle) delete m.skills[k];
  const background = m.traits.find(t => t.kind === 'background')?.name ?? '';
  const ws = [...(d.wild ? [d.wild] : []), ...work]; // D-0466: a lean's skill is outside the picks and stays
  handStars(r, ws, d.workStars.slice(0, ws.length)).forEach((st, i) => { m.skills[ws[i]!] = { star: st, level: 1, xp: 0 }; });
  const bs = handStars(r, battle, d.battleStars);
  battle.forEach((b, i) => { m.skills[b] = { star: bs[i]!, level: 1, xp: 0 }; });
  // D-0466, D-0472 item 3: a lean's battle skill stays, state and all; D-0585: the higher star fights, each combat skill keeps a style trait
  const leanB = BATTLE_SKILLS.filter(k => m.skills[k] && !battle.includes(k));
  const c = rollCombat(r, m.skills, [...leanB, ...battle], background, m.traits.find(t => t.kind === 'race')?.name ?? '', m);
  m.battle = c.battle;
  m.traits = [...m.traits.filter(t => t.kind !== 'style'), ...c.styles];
  d.picked = { work: [...work], battle: [...battle] };
  const imp = improvisedAttack(s.seed, m); // D-0631: dealt again from the picked skills (hashed: the same deal while its class and star stand)
  if (imp) m.improvised = imp; else delete m.improvised;
}

function applyAbilities(s: GameState, req: Req<'abilities'>, ok: Record<string, unknown>, ev: GameEvent[]): void {
  const m = anyUnit(s, req.ref);
  if (!m) return;
  const b = req.uses ? (m.battle.length ? undefined : m.improvised) : m.battle.find(x => x.skill === req.skill), st = req.uses ? undefined : styleOf(m);
  if (!b?.deal || b.skill !== req.skill || (!st && !req.uses)) return;
  const open = picksOpen(s, m) || !!b.open, deal = b.deal; // D-0973: a consumable's redone attack keeps its picks open until this reply
  delete b.open;
  const chosen = deal.abilities.find(id => FOE_ABILITIES[id]?.name === ok.move);
  if (open && chosen) { b.ability = chosen; b.name = FOE_ABILITIES[chosen]!.name; }
  if (open && ok.mods && !sameSet(ok.mods as string[], b.mods.map(modLabel))) b.mods = (ok.mods as string[]).map(l => deal.offer.find(o => modLabel(o) === l)!);
  if (open && st && typeof ok.style === 'string' && deal.styles.includes(ok.style)) st.name = ok.style; // D-0584: the AI's pick replaces the style trait
  // D-0562: a Magic merc's element: a style named for an element sets it, else the AI's element of the two dealt stands
  if (open && deal.elements) {
    const byStyle = deal.elements.find(e => ELEMENT_STYLE[e as keyof typeof ELEMENT_STYLE] === st?.name), byPick = deal.elements.find(e => typeLabel(e) === ok.element);
    b.type = byStyle ?? byPick ?? b.type;
  }
  if (st && typeof ok.weapon === 'string') st.skin = ok.weapon;
  if (typeof ok.name === 'string' && chosen === b.ability) b.name = ok.name; // the name fits the pick
  if (hiddenUnit(s, m.id) !== m) say(ev, `${m.name}'s ${b.skill}${req.uses ? ` (improvised, ${req.uses})` : ''}: ${b.name} (${FOE_ABILITIES[b.ability]?.name ?? b.ability}${b.mods.length ? `; ${b.mods.map(modLabel).join(', ')}` : ''})${st ? `, ${st.name}${st.skin ? `: ${st.skin}` : ''}` : ''}${b.type ? `, ${typeLabel(b.type)}` : ''}.`);
}

/** relics.md section 10 (D-1136): the subtype the forge call picked, lowercased, if it is one of the Type's (else null: the hashed one stays). */
const subtypeOf = (kinds: readonly string[] | undefined, v: unknown): string | null => (typeof v === 'string' && (kinds ?? []).includes(v.trim().toLowerCase()) ? v.trim().toLowerCase() : null);

/**
 * D-0427: a Material's or forged relic's name and line land whenever they come. A Material's picks (mercs.md, ui-ai.md: they
 * land before it is forged) land while it is held: forging or selling it removes it, so a late reply finds nothing to change.
 * A pick changes a found quality's value only (its group and star stay); a fallback name follows a changed lead value.
 */
function applyFind(s: GameState, req: Req<'material'> | Req<'forge'>, ok: Record<string, unknown>, ev: GameEvent[]): void {
  const g = req.kind === 'material' ? s.roster.materials.find(x => x.id === req.ref) : s.roster.relics.find(x => x.id === req.ref);
  const ahead = req.kind !== 'forge' || g ? null : s.roster.forgeAhead?.relic === req.ref ? s.roster.forgeAhead : s.inv?.combineAhead?.relic === req.ref ? s.inv.combineAhead : null; // D-0968: or the combinator's
  if (ahead) { // D-0720, D-0802: the relic the Forge is making this week (the copy's, asked at the End week click): its text waits for it
    if (typeof ok.name === 'string') ahead.name = ok.name;
    if (typeof ok.line === 'string') ahead.text = ok.line;
    const k = req.kind === 'forge' ? subtypeOf(req.kinds, ok.kind) : null;
    if (k) ahead.subtype = Object.values(RELIC_SUBTYPES).flat().find(x => x.toLowerCase() === k) ?? ahead.subtype;
    return;
  }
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
  if (req.kind === 'forge') { const k = subtypeOf(req.kinds, ok.kind), r = g as Relic; if (k) r.subtype = RELIC_SUBTYPES[r.type]?.find(x => x.toLowerCase() === k) ?? r.subtype; } // relics.md section 10: the AI's pick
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
  s.report.bubbles = req.speakers.flatMap((x, i) => {
    const v = ok[`n${i + 1}`] as { text: string; face?: string } | undefined;
    return v ? [{ unit: x.unit, line: v.text, about: x.about, ...(v.face ? { face: v.face } : {}) }] : []; // D-0627
  });
}

// ------------------------------------------------------------ housekeeping

/** Drop requests whose artifact is gone or whose week ended, so a game with the AI off keeps a small queue (v4). */
export function pruneAi(s: GameState): void {
  if (!s.ai.requests.length) return;
  s.ai.requests = s.ai.requests.filter(r => r.week >= s.week && alive(s, r));
}
function alive(s: GameState, r: AiRequest): boolean {
  switch (r.kind) {
    case 'quest': return (s.phase === 'plan' && s.quest.board.some(q => q.id === r.ref)) || !!s.prep?.board.some(q => q.id === r.ref); // D-0721: a prepared quest's too
    case 'run': return s.quest.run?.quest.id === r.ref && !s.quest.run.result;
    case 'recruit': return !!anyUnit(s, r.ref);
    case 'abilities': { const u = anyUnit(s, r.ref); return r.uses ? !!u && !u.battle.length && u.improvised?.skill === r.skill : !!u?.battle.some(b => b.skill === r.skill); }
    case 'material': return s.roster.materials.some(x => x.id === r.ref);
    case 'forge': return s.roster.relics.some(x => x.id === r.ref) || s.roster.forgeAhead?.relic === r.ref || s.inv?.combineAhead?.relic === r.ref; // D-0802: the relic being made this week
    case 'theme': return s.base.buildings[r.building]?.theme?.text === r.theme;
    case 'report': return s.report?.week === Number(r.ref);
    case 'moment': return !!s.events?.log?.some(x => x.id === 'moment' && x.week === Number(r.ref));
  }
}

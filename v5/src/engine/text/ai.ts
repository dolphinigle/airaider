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
// relic's call only words it and picks its subtype (D-1178: flavour only).
// Every request expires when its week ends (a prepared week's requests carry that week), and is dropped earlier when its artifact
// is gone (pruneAi).

import { P } from '../params';
import { mendGoldLevels, mendNodeNames, repriceEntries } from '../base/rules';
import { checkOdds, endTalk, ensureDialogue, greetingOf, greetingUtterance, shortUtterance, speaksAfter } from '../quest/dialogue';
import { endWords, factWords, prizeWords } from '../quest/foresee';
import { makeFoes } from '../fight';
import { atHome, hazardOf, questDrops, questLocation, roomName, weatherWord } from '../quest/board';
import { foeLook } from '../data/foeLooks';
import { seedRng } from '../rng';
import {
  ALL_SKILLS, BATTLE_SKILLS, BODY_AXES, BUILDINGS, ABILITY_WORDS, RELIC_SUBTYPES, CLASS_RULE, ELEMENT_STYLE, FOE_ABILITIES, isBattleSkill, isPassive, COMMON_SKILLS, JOBS, MARKS, MOODS, PERSONALITY_PAIRS, RACE_STYLES, ATTR_NAME, RELIC_MOD, STYLES, raceForAi, typeLabel, LEDGER, quartersPool,
  BACKGROUND_RENAMED, type BattleMod, type BattleSkill, type DamageType, type Race, type SkillName,
} from '../data';
import type {
  AbilityMod, AiRequest, BarkOn, ChatLine, Foe, ReportNote, RunReq, BattleSkillState, BuildingState, Command, GameEvent, GameState, Interaction, Lean, MomentReq, Merc, EventReq, PostedEvent, Quest, QuestDeal, Relic, RelicMod, Run, Ticket,
} from '../types';
import { allUnits, findMerc, findUnit, hash, hashPick, voiceExamples } from '../util';
import { ART_PENDING, artKey, avatarTitle, dealtGreeting, dealtRemark, dealtThrallLine, dealtThrallLines, dispositionOf, playerLine, THRALL_MANNER, THRALL_TONE, thrallSpeechGloss, thrallVoiceLines, isAvatar, attackOf, bestSkill, handStars, improvisedAttack, improvisedSkill, rollCombat, mainTieKey, styleOf, topSkill, unitArchetypes } from '../roster';
import { ATOMS, GOALS, QUIRKS, hashDeal } from './atoms';
import { dealRemarks } from './remarks';
import { dealtQuirks, dealtReply, dealtTake, dealtTheme, dealtTrades } from './story';
import { storySkills } from '../roster/backgrounds';
import { blurb, tiesAmong } from '../relations';
import { bossGender, bossWord, questPlace, ticketPrefix } from './index';
import { pooledMoveName } from '../names/moves';
import { FACTION } from '../data/factions';
import { envoyTitle } from '../factions/deals';
import { displayedEpithet, earnedEpithets, nameEpithet } from '../names/epithets';
import { factionPerson } from '../names';
import { companyForAi } from '../names/company';
import { LIST_BY_ID } from '../events/list/when'; // D-1103 point 1550 (read at call time only)
import { genderOf } from '../relations/kin';

type Req<K extends AiRequest['kind']> = Extract<AiRequest, { kind: K }>;

/** add or replace a request (one per artifact) */
/** D-1103 point 1446: a talk reply's request id: the unit, the talk's length and (point 1545) its edits, so a reply lands only on the talk it answers. */
const chatId = (unit: string, c: { lines: unknown[]; rev?: number }): string => `chat:${unit}:${c.lines.length}${c.rev ? `:${c.rev}` : ''}`;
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
/** D-1103 point 1236: where a Stranger was found, for its recruit writer: "found on a quest at the salt marsh", "met at the Inn". */
const metWords = (o: Merc['origin'], held = false): string => {
  if (!o) return '';
  const fac = o.faction ? FACTION[o.faction]?.name : undefined;
  // D-1103 point 1399 (the designer's thrall bio "came seeking the company's fame and found a place among its fighters"): a captive or thrall is taken, never met
  switch (o.from) {
    case 'quest': return held ? (o.where ? `taken on a quest at ${o.where}` : 'taken on a quest') : o.where ? `found on a quest at ${o.where}` : 'found on a quest';
    case 'inn': return held ? 'handed over at the Inn' : 'met at the Inn';
    case 'market': return 'bought at the Market';
    case 'captiveMarket': return 'bought at the Captive Market';
    case 'prestige': return held ? 'given to the company as a prize for its fame' : 'came for the company\'s fame';
    case 'contract': return 'part of a request\'s payment';
    case 'faction': return fac ? `sent by the ${fac.replace(/^The /, '')}` : 'sent by a faction';
    case 'event': return `${held ? 'brought in by' : 'came with'} this event: "${o.where ?? ''}": ${(o.story ?? '').replace(/[.!?\s]+$/, '')}`; // D-1103 point 1624
    default: return '';
  }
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
const fightFoes = (q: Quest, i: number): string[] => [...new Set(makeFoes(q, i).filter(f => !f.boss).map(f => foeIs(q, f, f.name.replace(/ \d+$/, '').replace(/^Elite /, ''))))];
/** FT-074 (D-1103 point 1156): a foe's name with its gender as its art draws it ("Merman Netter (a woman)"); a beast or a thing the name alone.
 *  E-0468 audit class 5: the rank word "Elite" stays the UI's (the prompt never shows it, so no merc says it). */
const foeIs = (q: Pick<Quest, 'foeType'>, f: Pick<Foe, 'arch' | 'ver' | 'boss'>, name: string): string => {
  const g = foeLook(q.foeType, f.arch, f.boss ? 'boss' : f.ver ?? 'normal')?.gender;
  return g ? `${name} (${g === 'man' ? 'he' : 'she'})` : name; // E-0468 cold read: "(a woman)" on a plant boss read as a human woman
};
/** FT-074: each named foe of a card as its art draws it, in name order (makeFoes gives foe j the j-th name): what it is, then its gender */
const foeLooks = (q: Quest): string[] => q.nodes.flatMap(n => (n.kind === 'fight' ? (n.line ?? []).filter(f => !f.boss) : [])).map(f => {
  const l = foeLook(q.foeType, f.arch, f.ver ?? 'normal');
  return l ? `${l.what}${l.gender ? ` (${l.gender === 'man' ? 'male' : 'female'})` : ''}` : '';
});
/** E-0468 (D-1103 point 1158): what the check's goer does to its curio with the check's skill (locations.json `acts`), when the data has it */
const curioAct = (q: Quest, n: Extract<Quest['nodes'][number], { kind: 'check' }>): { act?: string } => {
  const c = !atHome(q) && n.curio ? questLocation(q).curios.find(x => x.slug === n.curio) : undefined, a = c?.acts?.[n.skill as SkillName];
  return a ? { act: a } : {};
};
/** E-0468 audit class 3 ("bandits gather by the scarecrow" in a sewer): the card's scenery words are two of the quest's own rooms, where its
 *  nodes play (the run names them too); a quest with no rooms keeps its dealt atoms */
const roomAtoms = (s: GameState, q: Quest): string[] => {
  const rooms = [...new Set(q.nodes.map(n => roomName(q, n.room)).filter(Boolean))].map(r => r.charAt(0).toLowerCase() + r.slice(1));
  return rooms.length >= 2 ? hashDeal(`${s.seed}:${q.id}:rooms`, rooms, 2) : q.deal?.atoms ?? [];
};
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

/** D-0309, D-0599: at departure (quest/run.ts startRun): the before lines (intro and a line before each speaking node). D-1191: the
 *  orchestrator asks it in one call with the after lines (runAfterRequest), each still its own request with its own checks. */
export function runRequest(s: GameState, run: Run): void {
  ensureDialogue(s, run);
  put(s, runReq(s, run));
}

/**
 * D-0599: the after lines, at departure, from the run as foreseen (run.foreseen): the lines after each speaking node it reaches
 * with a merc still standing, and an end line for each merc alive at the end. Its own id, so the before request stands beside it.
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
    facts.push(factWords(s, n, q.bossName, node.kind === 'check' && node.prize ? prizeWords(node.prize) : undefined)); // D-1191: the prompt names the node from `nodes`
  }
  put(s, { ...base, id: `runAfter:${q.id}`, speaking, after: { facts, end: endWords(s, run), alive: run.squad, talk: Object.fromEntries(Object.entries(endTalk(s, run)).map(([id, t]) => [id, t.words])) }, fallback: {} });
}

/** D-0548: a merc's speech as one call sees it: a quirk (after the semicolon) stays on one call in P.ai.quirkEvery, hashed by `key`,
 *  else the tone words alone, so a rare quirk stays rare (the models use whatever quirk they are shown in most lines, E-0195). */
export function quirkSpeech(speech: string, key: string): string {
  return hash(key) % P.ai.quirkEvery === 0 ? speech : speech.split(';')[0]!.trim();
}

/** The run's request: the quest, the squad and the before lines' nodes. `quirk`: the speech quirk shows (D-0548: it stays on the
 *  after lines' request, whose squad the one run call shows, so it is used once a quest); the before lines' request has the tone words alone. */
function runReq(s: GameState, run: Run, quirk = false): RunReq {
  const q = run.quest, d = q.deal, remarks = dealRemarks(s, run);
  return {
    id: `run:${q.id}`, kind: 'run', ref: q.id, week: s.week, ...companyForAi(s),
    // E-0468 audit class 8: a raid is fought at the fort (its rooms are the hold's), and the card's due date stays the card's
    title: q.title, hook: q.hook.replace(/ by Y\d+ \w+ \d+/, ''), foeType: q.foeType, place: atHome(q) ? "the company's own fort" : d?.place ?? '', foes: q.foeNames, boss: q.bossName, ...(bossGender(q) ? { bossIs: bossGender(q) } : {}), // FT-074
    ...(q.place && q.place.weather !== 'clear' ? { weather: weatherWord(q.place.weather) } : {}), // D-1114: the one weather, named when not clear
    ...(remarks.length ? { remarks } : {}), // D-1103 points 1176, 1178, 1216 (E-0475): the quest's odd terms and the squad's matches, one or two dealt
    // D-1103 point 1187 (the designer: "for foe selection, let engine do it. for foe naming, let the quest runner prompt name them"): asked
    // once, before the first fight plays
    ...(run.at === 0 && !run.named && foeLooks(q).length === q.foeNames.length && foeLooks(q).every(Boolean) ? { naming: { looks: foeLooks(q), ...(q.difficulty !== 'easy' ? { bossWord: bossWord(s, q), bossLike: q.bossName } : {}) } } : {}),
    // the line before its treasure node (D-1103 point 153: the treasure never speaks), so the indices stay the nodes'; D-1114: each node's
    // room and a hazard's kind, so the lines narrate the room, the curio and what rides on it (D-1103 point 221); D-1156: a check's odds for its goer; D-1103 point 1158: its curio action
    nodes: q.nodes.flatMap((n, i): RunReq['nodes'] => {
      const room = roomName(q, n.room), at = room ? { room } : {};
      return n.kind === 'fight' ? [{ kind: 'fight' as const, boss: n.boss, foes: fightFoes(q, i), ...at }]
        : n.kind === 'check' ? [{ kind: 'check' as const, skill: n.skill, place: n.place, ...curioAct(q, n), ...(n.prize ? { prize: prizeWords(n.prize) } : {}), endsQuest: n.ends, ...(n.prize ? {} : { hazard: hazardOf(n).kind }), ...at, odds: checkOdds(s, run, n.skill) }] : [];
    }),
    party: run.squad.map(id => findUnit(s, id)).filter((m): m is Merc => !!m).map(m => { // D-1103 point 1370 (the designer: "thralls dont talk in quests?"): a thrall in the squad too (point 1247), was the mercs alone
      const speech = quirkSpeech(m.speech ?? '', `${s.seed}:${q.id}:${m.id}:quirk`);
      const ties = tiesAmong(s, m.id, run.squad); // D-1123 (point 442): one phrase for each squadmate with family or a status
      const epithet = displayedEpithet(m)?.word; // D-1103 point 1284 (the designer: "epithets were never referenced in dialgoues"): every run call, not only a boss win (D-1186 rule 6)
      return { id: m.id, name: m.name, gender: traitOf(m, 'gender'), persona: m.persona ?? '', speech: quirk ? speech : speech.split(';')[0]!.trim(), speechExamples: voiceExamples(m), traits: m.traits.filter(t => t.kind === 'personality').map(t => t.name), ...(isAvatar(m) && m.title ? { leader: m.title } : {}), ...(m.thrall ? { thrall: dispositionOf(m).toLowerCase() } : {}), ...(ties.length ? { ties } : {}), ...(epithet ? { epithet } : {}) };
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

/** A star as how good someone is, in words (the model never sees a number). */
const gradeWord = (star: number): string => (star >= 4.5 ? 'extremely gifted' : star >= 3.5 ? 'very good' : star >= 2.5 ? 'good' : 'average');
/** D-0298, D-0304, D-0309: a met Stranger (roster's reveal) or a starter. D-1103 point 1628: its best skills, every trait, the backgrounds
 *  offered, a loose theme and maybe a quirk; one call writes the trade, the hidden gist, the bio and (a merc's) voice. */
export function recruitRequest(s: GameState, m: Merc): void {
  if (!m.offer) return;
  const key = `${s.seed}:${m.id}`, held = !!(m.captive || m.thrall);
  // D-0548: a rare speech quirk, hashed (no gameplay rng); point 1399: a held unit's voice is the thrall call's
  const quirk = !held && hash(`${key}:quirk`) % 100 < P.ai.quirkChance * 100 ? hashPick(`${key}:quirkPick`, QUIRKS) : undefined;
  const bioQuirk = dealtQuirks(key), ON: BarkOn[] = ['job', 'quest', 'gift'];
  put(s, {
    id: `recruit:${m.id}`, kind: 'recruit', ref: m.id, week: s.week, thrall: m.thrall, ...(avatarTitle(s) && !isAvatar(m) ? { leader: avatarTitle(s) } : {}), ...(m.captive ? { captive: true as const } : {}),
    race: raceForAi(traitOf(m, 'race')), gender: traitOf(m, 'gender'),
    traits: m.traits.filter(t => ['body', 'build', 'mark', 'personality'].includes(t.kind)).map(t => t.name), // D-0624: mood traits stay off (mechanics; they drew doom lines); D-1212: the Body type rides along
    nature: m.traits.filter(t => ['personality', 'body', 'mark', 'mood'].includes(t.kind)).map(t => t.name),
    met: metWords(m.origin, held), // D-1103 point 1236; point 1628: the Unknown's hints (a skill's or a race's) stay out, they read as the story
    skills: storySkills(m).map(k => ({ name: k, grade: gradeWord(m.skills[k]!.star) })),
    offer: m.offer.map(b => ({ name: b, like: dealtTrades(key, b) })), theme: dealtTheme(key), ...(bioQuirk ? { bioQuirk } : {}),
    name: m.name, ...(quirk ? { quirk } : {}), // D-1186: the dealt name, whole
    // D-0619; D-1103 point 1214 (E-0474): a merc's call is dealt one greeting from each archetype's written pool, hashed (a captive has no greeting, D-0613);
    // point 1281 (E-0477): one everyday remark from its small-talk pool; point 1628: and one reply to a job, a quest or a gift
    archetypes: unitArchetypes(s.seed, m).map(a => { const on = hashPick(`${key}:on:${a.name}`, ON); return m.captive ? a : { ...a, greet: dealtGreeting(key, a.name), remark: dealtRemark(key, a.name), reply: { on, line: dealtReply(key, a.name, on) } }; }),
    // D-0614, D-0622: a merc's greeting is dealt whether it gives the name (about half); a captive has no greeting (D-0613)
    ...(m.captive ? {} : { named: hash(`${key}:named`) % 2 === 0 }),
    // D-1145 (D-1103 point 613): a merc's own Quarters goods ride this call (no call of their own); a captive keeps its seeded deal (its room is a cell)
    ...(m.captive || m.thrall || !m.quarters ? {} : { quarters: { n: LEDGER.quarters.picks, pools: Object.fromEntries(QUARTERS_TIERS.map(t => [String(t), quartersPool(t)])) } }),
    fallback: { background: m.offer[0], persona: m.persona ?? '', archetypes: m.archetypes ?? [], voice: m.voice ?? m.archetypes?.[0] ?? '', speech: m.speech ?? '', speechExamples: voiceExamples(m), bio: m.backstory, greeting: greetingOf(s, m), ...(m.quarters ? { quarters: quartersAnswer(m.quarters) } : {}) },
  });
}

/** D-1103 point 1628 (the designer: "make sure it doesnt break saves (the renames)"): a save from before the background rework, mended once
 *  as it loads: the two renamed backgrounds, and a recruit call still waiting asked again in its new shape. */
export function mendSave(s: GameState): GameState {
  const hidden = [...Object.values(s.roster.hidden ?? {}), ...Object.values(s.prep?.hidden ?? {})], all = [...s.roster.mercs, ...s.roster.thralls, ...(s.roster.pens ?? []), ...s.roster.met, ...hidden];
  for (const m of all) for (const t of m.traits) if (t.kind === 'background') t.name = BACKGROUND_RENAMED[t.name] ?? t.name;
  // FT-109: Obedience was a skill ({ star, level, xp }) before it was the Hall's work in WP; adding to that made NaN. Such a captive starts at 0
  for (const m of all) if (m.captive && !Number.isFinite(m.obedience)) m.obedience = 0;
  for (const r of s.ai.requests.filter(x => x.kind === 'recruit' && !x.offer)) {
    const m = all.find(x => x.id === r.ref);
    s.ai.requests = s.ai.requests.filter(x => x !== r);
    if (m) { m.offer = [traitOf(m, 'background')]; recruitRequest(s, m); }
  }
  mendNodeNames(s);
  repriceEntries(s);
  mendGoldLevels(s);
  // the other waiting calls get the theme and feeling they are written with now
  for (const r of s.ai.requests) {
    if (r.kind === 'moment' || r.kind === 'relic') r.theme ??= dealtTheme(r.id);
    if (r.kind === 'report') { r.speakers.forEach((x, i) => { x.take ??= dealtTake(`${r.id}:${i}`); }); }
  }
  return s;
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
  // E-0479: the name from parts (the merc's nature or the move's mod, then the move in its style); the player's own name stays
  const pooled = b.named || improvised ? undefined : pooledMoveName(s.seed, m, b.skill, st?.name ?? b.deal.styles[0], b.ability, b.mods.filter(x => x.mod !== 'to').map(x => x.mod));
  put(s, {
    id: `abilities:${m.id}:${b.skill}`, kind: 'abilities', ref: m.id, week, skill: b.skill, name: m.name, who: abilitiesWho(m), // D-0721 `week`: a prepared recruit's second call lives as long as its first
    ...(improvised ? { uses: improvisedSkill(m) } : {}),
    rule: ruleWords(CLASS_RULE[b.skill].split(';')[0]!), elements: (b.deal.elements ?? []).map(typeLabel), // the class rule's first clause (its counter-mod notes are the UIs')
    deal: b.deal.abilities.map(id => ({ name: FOE_ABILITIES[id]?.name ?? id, text: ABILITY_WORDS[id] ?? '' })), // R102: the generic name and its rule in plain words
    offer: b.deal.offer.map(modLabel), take: b.deal.take, styles: b.deal.styles,
    fallback: { ...(b.deal.styles.length ? { style: st?.name ?? b.deal.styles[0]!, weapon: st?.skin ?? '' } : {}), ...(b.type && b.deal.elements ? { element: typeLabel(b.type) } : {}), move: FOE_ABILITIES[b.ability]?.name ?? b.ability, mods: b.mods.map(modLabel), name: pooled ?? b.name },
    ...(pooled ? { nameLike: { move: FOE_ABILITIES[b.ability]?.name ?? b.ability, name: pooled } } : {}), // E-0479: the offline name, the writer's one dealt example
  });
}

/** D-1103 point 761 (the designer: "relic lore text should be informed of its quality(ies) if any"; "eg exceptional dark style, etc, to
 *  guide it"): a mod's star as a grade word before it, no number (Claude's words, by whole star: 1 faint, 2 fine, 3 strong, 4
 *  exceptional, 5 legendary). */
const GRADE = ['faint', 'faint', 'fine', 'strong', 'exceptional', 'legendary'];
const gradeOf = (star: number): string => `${GRADE[Math.max(1, Math.min(5, Math.floor(star)))]} `;
/** D-1237: a mod in plain words for the model: "strong help with Mining", "fine Strength", "faint help at the Smithy", "strong damage",
 *  "fine HP", "faint morale", "faint thrift" (no numbers: the model never sees one). */
const modWords = (m: RelicMod): string => {
  const d = RELIC_MOD[m.mod], g = gradeOf(m.star);
  if (!d) return `${g}${m.mod}`;
  switch (d.kind) {
    case 'skill': return `${g}help with ${d.skill}`;
    case 'attr': return `${g}${ATTR_NAME[d.attr!]}`;
    case 'building': return `${g}help at the ${d.building}`;
    case 'thrifty': return `${g}thrift`;
    default: return `${g}${d.kind === 'hp' ? 'HP' : d.kind}`;
  }
};

/**
 * D-1178: a relic just revealed from its Unknown (roster's reveal; a prize, the Warehouse's combine): the model picks its subtype from its
 * Type's list (flavour, as a merc's combat style), names it and writes its flavor line. Every other pick is the engine's. `found` the
 * Unknown's own words (or what it was made from). D-1237: told its mods in plain words.
 */
export function relicRequest(s: GameState, x: Relic, found = foundWords(x.text)): void {
  put(s, {
    id: `relic:${x.id}`, kind: 'relic', ref: x.id, week: s.week, found, type: x.type.toLowerCase(), theme: dealtTheme(`${s.seed}:relic:${x.id}`), kinds: (RELIC_SUBTYPES[x.type] ?? []).map(k => k.toLowerCase()),
    mods: x.mods.map(modWords), fallback: { kind: (x.subtype ?? '').toLowerCase(), name: x.name, line: x.text },
  });
}

/**
 * D-1103 point 1446 (the designer: "add a basic chat with merc/thrall feature ... you can add custom context to it as free text. it should
 * have a memory size, i.e., how many tokens worth of last conversations to send to ai"; "use the AVATAR as the one talking"): the avatar
 * just spoke to `m`; ask for its reply. The talk's lines go newest first until the memory size (tokens, about four characters each) is
 * spent, the avatar's last line always.
 */
export function chatRequest(s: GameState, m: Merc, goOn = false): void {
  const c = m.chat, av = s.roster.mercs.find(isAvatar);
  if (!c || (!c.lines.length && !goOn) || !av) return;
  const budget = (c.memory ?? P.ai.chatMemory) * 4, kept: ChatLine[] = [];
  let used = 0;
  for (let i = c.lines.length - 1; i >= 0; i--) {
    const l = c.lines[i]!, cost = l.text.length + 12; // its speaker's name and the line break
    if (kept.length && used + cost > budget) break;
    kept.unshift(l); used += cost;
  }
  const d = m.thrall ? dispositionOf(m) : '', job = Object.values(s.base.buildings).find(b => b.jobs.some(j => j.workers.includes(m.id)))?.name;
  const hurt = m.injuries[0]?.name.toLowerCase();
  const doing = [job ? `works at the ${job}` : '', hurt ? `is hurt: ${hurt}` : ''].filter(Boolean).join(', and ');
  put(s, {
    id: chatId(m.id, c), kind: 'chat', ref: m.id, week: s.week, ...companyForAi(s),
    name: m.name, persona: m.thrall ? (m.persona ? `once ${m.persona.toLowerCase()}` : '') : m.persona ?? '', traits: m.traits.filter(x => x.kind === 'personality').map(x => x.name),
    speech: m.speech ?? '', examples: voiceExamples(m), ...(m.backstory ? { bio: m.backstory } : {}), ...(m.thrall ? { thrall: d.toLowerCase(), ...(THRALL_MANNER[d] ? { manner: THRALL_MANNER[d] } : {}) } : {}),
    ...(doing ? { doing } : {}), avatar: { name: av.name, ...(av.title ? { title: av.title } : {}) }, ...(c.context ? { context: c.context } : {}),
    lines: kept.map(l => ({ by: l.by, text: l.text })), ...(goOn ? { goOn: true } : {}), fallback: {},
  });
}

/** D-0303, D-0308: the player themed a building (base's theme command). The deals sit on the theme. */
export function themeRequest(s: GameState, b: BuildingState): void {
  const t = b.theme;
  if (!t) return;
  const key = `${s.seed}:${b.name}:${t.text}`, job = JOBS[b.name]?.find(j => j.kind === 'worker');
  const pool = [...PERSONALITY_PAIRS.flat(), ...BODY_AXES.flat(), ...MARKS, ...MOODS];
  t.deal = { traits: hashDeal(`${key}:traits`, pool, P.ai.traitDeal) };
  put(s, {
    id: `theme:${b.name}`, kind: 'theme', ref: b.name, week: s.week, building: b.name, job: job?.name ?? b.name, skill: job?.skill ?? '',
    text: (BUILDINGS[b.name]?.base.goods ?? []).join(', '), theme: t.text,
    traits: t.deal.traits, fallback: { title: t.title, flavor: t.flavor, traits: t.traits },
  });
}

/**
 * D-0320: the Base report's speech bubbles, one call a week. D-0600: the speakers are the report's notes (week/notes.ts, the same
 * list the stock lines read), each with what it speaks of in words (`about`, the reason shown beside its bubble). No reply (the AI
 * off): the stock lines stand. D-1103 point 1889: next week's list event (with its headline's comment) and the week's epithet are
 * asked here too, each in its own call (eventRequest, epithetRequest); the week's tiny story is the stock line alone.
 */
export function reportRequest(s: GameState): void {
  const r = s.report;
  if (!r) return;
  epithetRequest(s);
  const event = eventRequest(s), heads = paperHeads(s).filter(e => !(event && e.id === event.id && e.week === event.week)); // the list event's comment is its own call's
  if (!r.notes?.length && !heads.length) { s.ai.requests = s.ai.requests.filter(x => x.id !== `report:${r.week}`); return; }
  const notes = r.notes ?? [], speakers: Req<'report'>['speakers'] = notes.map(n => {
    const m = findUnit(s, n.unit), ties = tiesAmong(s, n.unit, notes.filter(x => x !== n && names(s, n, x)).map(x => x.unit)).join('; ');
    return { unit: n.unit, who: `${m?.name ?? n.unit}${m && isAvatar(m) && m.title ? `, the company's leader, called ${m.title}` : ''}${thrallWords(m)} (${speakerTone(m, reportTone(s, m))})`, about: n.why, take: dealtTake(`${s.seed}:${r.week}:${n.unit}:${n.why}`), ...(ties ? { ties } : {}) }; // D-1103 point 914: the avatar's title in `who`
  });
  // D-1187 (D-1103 points 764, 765): the next paper's headline comments ride on this call (no call of their own): each headline's speaker
  // (post.ts picked it) with the news in words; the request then lives through the paper's week, so a late reply still lands
  for (const e of heads) {
    const m = findUnit(s, e.comment!.unit);
    speakers.push({ unit: e.comment!.unit, who: `${m?.name ?? e.comment!.unit}${thrallWords(m)} (${speakerTone(m, reportTone(s, m))})`, about: `${newsWords(e.fact ? { ...e, line: e.fact } : e)}${e.people?.includes(e.comment!.unit) ? '; it happened to them' : ''}`, take: dealtTake(`${s.seed}:${r.week}:${e.id}:${e.comment!.unit}`), paper: { id: e.id, week: e.week, title: e.title } });
  }
  put(s, { id: `report:${r.week}`, kind: 'report', ref: String(r.week), week: heads.length ? s.week + 1 : s.week, ...companyForAi(s), speakers,
    fallback: { lines: notes.map(n => n.line), ...(heads.length ? { paper: heads.map(e => e.comment!.line) } : {}) } });
}
/** D-0548: a speaker's tone in brackets; race, gender and trade stay out (the trade became the joke). A quirk (after the semicolon)
 *  stays on one week in P.ai.quirkEvery, by hash, so it stays rare. */
const reportTone = (s: GameState, m: Merc | undefined): string => quirkSpeech(m?.speech ?? '', `${s.seed}:${s.report?.week ?? s.week}:${m?.id ?? ''}:quirk`);
/** D-1123: the blurb for each other speaker with family or a status; D-1159 (D-1103 point 651: "mercs saying things like "vegetables are
 *  gone, and i'm maelor's friend"????"): only for a speaker the line's subject names (a shared subject such as a shortage is not enough) */
const names = (s: GameState, n: ReportNote, x: ReportNote): boolean => {
  const first = findUnit(s, x.unit)?.name.split(' ')[0];
  return !!first && n.why.split(/[^\p{L}'-]+/u).includes(first);
};

/** D-1103 point 1889: the week's earned epithet (report.epithet), named by its own call; it lives into the next week, as the paper's comments do. */
function epithetRequest(s: GameState): void {
  const e = s.report?.epithet;
  if (!e) return;
  put(s, { id: `epithet:${e.unit}:${e.milestone}`, kind: 'epithet', ref: e.unit, week: s.week + 1, naming: e, fallback: {} });
}

/**
 * D-1103 point 1550 (events.md "The rulings": "the AI re-titles and re-flavors each event to fit its cast and moment"; the designer,
 * point 1484: "just rmb AI will re-title and re-flavor the events as apporpriate"); point 1889: in its own call, with its headline's
 * comment (D-1187) said of that same telling. Asked with the report's call; none: nothing asked. The AI off: the take's own words stand.
 */
function eventRequest(s: GameState): EventReq['event'] | undefined {
  const event = listEventAsk(s);
  if (!event) return undefined;
  const e = [...(s.events?.log ?? []), ...(s.prep?.posted ?? [])].find(x => x.id === event.id && x.week === event.week && x.title === event.title);
  const c = e?.comment, m = c ? findUnit(s, c.unit) : undefined;
  const ties = c && m ? tiesAmong(s, c.unit, (e!.people ?? []).filter(id => id !== c.unit)).join('; ') : '';
  const comment = c && m ? { unit: c.unit, who: `${m.name}${thrallWords(m)} (${speakerTone(m, reportTone(s, m))})`, take: dealtTake(`${s.seed}:${s.report?.week ?? s.week}:${e!.id}:${c.unit}`), own: !!e!.people?.includes(c.unit), ...(ties ? { ties } : {}) } : undefined;
  put(s, { id: `event:${event.id}:${event.week}`, kind: 'event', ref: event.id, week: s.week + 1, ...companyForAi(s), event, ...(comment ? { comment } : {}),
    fallback: { eventTitle: event.title, eventLine: event.line, ...(c ? { comment: c.line } : {}) } });
  return event;
}

/**
 * D-1103 point 1550: next week's list event as the model reads it: its moment in words with the cast named (the list's `ai` line), the
 * cast (name, a thrall's status, man or woman), its shown take as the fallback. The post is next week's (the prepared week's, else
 * already this log's); none: nothing asked.
 */
export function listEventAsk(s: GameState): EventReq['event'] | undefined {
  const wk = s.week + 1, prep = s.prep?.week === wk ? s.prep.posted ?? [] : [];
  const e = [...(s.events?.log ?? []), ...prep].find(x => x.paper === wk && x.pic && LIST_BY_ID[x.id]); // point 1621: winter and the openings have pictures too
  if (!e) return undefined;
  const units = (e.people ?? []).map(id => anyUnit(s, id)).filter((m): m is Merc => !!m);
  const cast = units.length ? units.map(m => `${m.name}, ${m.captive ? 'a captive ' : m.thrall ? 'a thrall ' : ''}${genderOf(m) === 'woman' ? 'woman' : 'man'}`).join('; ') : 'the whole company, nobody named';
  // point 1552: a faction event names its faction; point 1553: and gives its story (the designer: "the faction name/lroe should be given
  // tot he ai flavor maker instead"). D-1103 point 1564: the news is the post's line, one of the event's written news lines dealt by
  // fire.ts newsLine (the designer: "each should have 3-4 possible descriptions and engine deals randomly to the ai"); no take's picture line
  const f = e.faction ? FACTION[e.faction] : undefined;
  return { id: e.id, week: e.week, title: e.title, line: e.line, about: `${e.fact ? `${e.fact} One telling of it: ${e.line}` : e.line}${f ? ` The faction: the ${f.name.replace(/^The /, '')}. ${f.story}` : ''}`, cast, ...(units.length ? { names: units.map(m => m.name) } : {}), good: e.good !== false };
}
/** D-1103 point 1140 (the designer: "(and make note that they are thralls)"): a thrall speaker's status after its name; '' for a merc. */
export const thrallWords = (m: Merc | undefined): string => (m?.thrall ? ', a thrall' : '');
/** D-1103 point 1141 (a thrall's disposition "given to ai for flavor text things"): the speaker's tone in brackets, a thrall's
 *  disposition first ("defiant", "defiant, clipped"); 'plain' with neither. */
export const speakerTone = (m: Merc | undefined, tone: string): string => [m?.thrall ? dispositionOf(m).toLowerCase() : '', tone].filter(Boolean).join(', ') || 'plain';
/** D-1187: the next paper's headlines with a merc's comment: the week's own posts (paper s.week + 1) and the prepared week's start. */
function paperHeads(s: GameState): PostedEvent[] {
  const wk = s.week + 1, prep = s.prep?.week === wk ? s.prep.posted ?? [] : [];
  return [...(s.events?.log ?? []), ...prep].filter(e => e.paper === wk && e.class === 'headline' && e.comment && findUnit(s, e.comment.unit)); // D-1103 point 1140: a thrall's too
}
/** D-1187: a headline as the model's words (no number, D-0278): good or bad, its title, then its line's sentences (up to about 120
 *  characters) and the first of what it gave, their brackets and counts dropped ("took 123 gold" reads "took gold"); a sentence still holding a number (a date) or an engine
 *  sign (a ticket's ★, its leans) is left out. */
export function newsWords(e: Pick<PostedEvent, 'title' | 'line' | 'gave' | 'good'>): string {
  const plain = (x: string): string[] => x.replace(/\s*\([^)]*\)/g, '').replace(/[−-]?\b\d+(?:\.\d+)?\s+(?=\p{Ll})/gu, '').split(/(?<=[.!?])\s+/)
    .map(y => y.trim()).filter(y => y && /^[\p{L}\s.,:;'"!?’-]+$/u.test(y));
  const line = plain(e.line).filter((_, i, xs) => i === 0 || xs.slice(0, i + 1).join(' ').length <= 120); // a long line (a milestone's how-to) keeps its first sentence
  const said = [...line, ...plain(e.gave ?? '').slice(0, 1)].filter(y => y.replace(/\.$/, '') !== e.title).map(y => y.replace(/\.$/, '')).join('. ');
  return `hears the ${e.good === false ? 'bad' : 'good'} news "${e.title.replace(/\d+/g, '').trim()}"${said ? `: ${said}` : ''}`;
}
/** D-1187: where a paper speaker's headline is now: the log, or the prepared week's posts (until the week is adopted). */
const paperHead = (s: GameState, x: { unit: string; paper?: { id: string; week: number; title: string } }): PostedEvent | undefined => {
  const p = x.paper;
  return p ? [...(s.events?.log ?? []), ...(s.prep?.posted ?? [])].find(e => e.id === p.id && e.week === p.week && e.title === p.title && e.comment?.unit === x.unit) : undefined;
};

/**
 * D-1127 (D-1103 point 492): the paper's moment of the week, one call a week, asked as the week resolves and written ahead of the paper
 * that shows it (its request lives through that week). The model gets the two mercs' data (persona, personality traits, sample lines,
 * how each stands to the other: the blurb) and the place, good or bad; no featured trait. With the AI off the template stands.
 */
/** D-1127: where an interaction happened, in words: "at the Farm", "on the quest "X"", "around the fort" (the call's and the template's). */
export const momentPlace = (i: Pick<Interaction, 'where' | 'at'>): string =>
  i.where === 'quest' ? `on the quest "${i.at ?? ''}"` : i.where === 'building' ? `at the ${i.at ?? 'base'}` : 'around the fort';

export function momentRequest(s: GameState, i: Interaction, fallback: string): void {
  const a = findUnit(s, i.a), b = findUnit(s, i.b); // D-1103 point 1426: a thrall in the pair too
  if (!a || !b) return;
  // a thrall's persona says it is a thrall, its disposition and who it was (the quest call's "once a ...", point 1399)
  const persona = (x: Merc): string => (x.thrall ? (x.persona ? `once ${x.persona.toLowerCase()}` : '') : x.persona ?? '');
  const who = (x: Merc, y: Merc): MomentReq['pair'][number] => ({ name: x.name, persona: persona(x), ...(x.thrall ? { thrall: dispositionOf(x).toLowerCase() } : {}), traits: x.traits.filter(t => t.kind === 'personality').map(t => t.name), examples: voiceExamples(x), tie: blurb(s, x.id, y.id), ...(x.gist ? { gist: x.gist } : {}), ...(isAvatar(x) && x.title ? { leader: x.title } : {}), ...(displayedEpithet(x)?.word ? { epithet: displayedEpithet(x)!.word } : {}) }); // D-1103 point 914; point 1284: the epithet
  const places = i.where === 'quest' ? undefined : [...Object.keys(s.base.buildings), 'outdoors']; // point 1297: the writer sets it at the fort (a dozen words)
  put(s, { id: `moment:${s.week}`, kind: 'moment', ref: String(s.week), week: s.week + 1, good: i.good, theme: dealtTheme(`${s.seed}:moment:${s.week}`), place: places ? 'at the fort' : momentPlace(i), ...(places ? { places } : {}), pair: [who(a, b), who(b, a)], fallback: { line: fallback } });
}

/**
 * D-1103 point 1388 (amends D-0613 for thralls; the engine choices Claude's): a thrall's own greeting and lines, one call, asked as soon as
 * its making is decided (the Pit's make-a-thrall lesson set, D-1244: it converts that lesson week; the conversion asks again only if no reply
 * landed) and when the player changes its disposition (its own lines were dropped). The disposition's pool (E-0496) deals two examples a
 * moment by hash, and is the text until the reply lands and with the AI off (dialogue's greetingOf, barkOf). A gagged disposition is
 * asked like the rest, its manner saying muffles only (point 1389: "dont make exception for gagged thralls"). One request a unit: an older one (another disposition) goes.
 */
export function thrallRequest(s: GameState, m: Merc): void {
  const d = dispositionOf(m), id = `thrall:${m.id}:${d}`;
  s.ai.requests = s.ai.requests.filter(r => r.kind !== 'thrall' || r.ref !== m.id || r.id === id);
  // a reply landed (an AI line stands), or the player wrote every line: nothing to ask
  const kinds = ['greeting', 'job', 'quest', 'gift'] as const, has = (k: typeof kinds[number]): boolean => (k === 'greeting' ? !!m.greeting : !!m.barks?.[k]?.length);
  if (!d || kinds.some(k => has(k) && !playerLine(m, k)) || kinds.every(k => playerLine(m, k)) || s.ai.requests.some(r => r.id === id)) return;
  const key = `${s.seed}:${m.id}:${d}`, like = (on: 'greeting' | BarkOn): string[] => dealtThrallLines(key, d, on, 2), gloss = thrallSpeechGloss(d);
  // D-1103 point 1399 (the designer: "it should be the only AI call for voice right?"): the card call writes a held unit no voice; its
  // tone words and speech examples are its disposition's, from the pool now (the AI-off text) and from this call's reply when it lands
  m.speech = THRALL_TONE[d] ?? 'plain';
  m.speechExamples = thrallVoiceLines(key, d);
  put(s, {
    id, kind: 'thrall', ref: m.id, week: s.week + 1, disposition: d, gloss, ...(THRALL_MANNER[d] ? { manner: THRALL_MANNER[d] } : {}),
    like: { greeting: like('greeting'), job: like('job'), quest: like('quest'), gift: like('gift') },
    fallback: { greeting: dealtThrallLine(`${s.seed}:${m.id}:greeting`, d, 'greeting'), lines: Object.fromEntries((['job', 'quest', 'gift'] as const).map(on => [on, [dealtThrallLine(`${m.id}:${s.week}:${on}`, d, on)]])) },
  });
}
/** Point 1388: a unit whose thrall lines are wanted: a thrall, or a captive in the Pit's make-a-thrall lesson. */
export const becomingThrall = (s: GameState, m: Merc): boolean => m.thrall || (!!m.captive && (s.base.lessons ?? []).some(l => l.student === m.id && l.convert === 'thrall'));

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

/** D-1103 point 1041: a few words on each own Quarters good the model picked (its use, why they want it), by good: kept only for a good
 *  that stands among the final picks, two to eight words, no digit (D-0278); a fallback good gets none (the card shows the good alone). */
function quartersUse(picks: unknown, use: unknown, final: Record<string, string[]>): Record<string, string> {
  const p = obj(picks), u = obj(use), out: Record<string, string> = {};
  for (const t of QUARTERS_TIERS) {
    const goods = Array.isArray(p[quartersKey(t)]) ? p[quartersKey(t)] as unknown[] : [], words = Array.isArray(u[quartersKey(t)]) ? u[quartersKey(t)] as unknown[] : [];
    goods.forEach((g, i) => {
      const good = typeof g === 'string' ? g.trim().toLowerCase() : '', w = typeof words[i] === 'string' ? (words[i] as string).trim().replace(/[.!]+$/, '') : '';
      const n = w.split(/\s+/).filter(Boolean).length;
      if (good && (final[t] ?? []).includes(good) && !out[good] && n >= 2 && n <= 8 && w.length <= 60 && !/\d/.test(w)) out[good] = w;
    });
  }
  return out;
}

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
      if (!after && req.naming) { // D-1103 point 1187: a name for each foe (in the card's order) and the boss's, as the card call checked them
        const nm = obj(out.names), xs = obj(nm.foes);
        ok['names.foes'] = req.naming.looks.map((_, i) => { const v = nameOf(xs[`f${i + 1}`], 24, 3); if (v == null) bad.push(`names.foes.${i + 1}`); return v; });
        if (req.naming.bossWord) f('names.boss', nameOf(nm.boss, 28, 3));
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
      f('background', pickOne(out.background, req.offer.map(b => b.name))); // D-1103 point 1628: one of the offer, then the exact trade
      f('trade', nameOf(out.trade, P.ai.tradeChars));
      if (req.quarters) { ok.quarters = quartersPicked(req, out.quarters, bad); const why = quartersUse(out.quarters, out.quartersUse, ok.quarters as Record<string, string[]>); if (Object.keys(why).length) ok.quartersWhy = why; }
      // D-0619: one or two of the dealt six; the Persona one short line (a closing full stop dropped: it is a phrase)
      f('archetypes', pickN(out.archetypes, req.archetypes.map(a => a.name), 2, 1));
      // D-0785: the voice set: the one of its taken archetypes that leads how it talks (a taken list that failed its check: any of the six)
      f('voice', pickOne(out.voice, pickN(out.archetypes, req.archetypes.map(a => a.name), 2, 1) ?? req.archetypes.map(a => a.name)));
      f('persona', line(out.persona, P.ai.personaChars, { min: 4 })?.replace(/\.$/, '') ?? null);
      f('gist', line(out.gist, P.ai.gistChars, { min: 8 })); // point 1628: hidden
      f('bio', line(out.bio, P.ai.bioChars, { min: 8 })); // D-1103 point 1477: was 140
      if ('speech' in out) f('speech', out.speech === '' ? '' : line(out.speech, 140, { min: 3 }));
      if ('speechExamples' in out) {
        // D-0548: keep each valid example (deduped); one is enough, none rejects the field
        const me = [req.name]; // a line labelled with the speaker's own name loses the label
        const xs = (Array.isArray(out.speechExamples) ? out.speechExamples.map(x => shortUtterance(unlabel(x, me))) : []).filter((x): x is string => !!x)
          .filter((x, i, a) => a.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i).slice(0, P.ai.speechExamples);
        f('speechExamples', xs.length ? xs : null);
      }
      if ('greeting' in out) f('greeting', greetingUtterance(unlabel(out.greeting, [req.name]))); // D-0594; D-0622, D-1186: the name is dealt and handed over
      if ('lines' in out) { // D-0625, D-0626: each kept line a short utterance; a kind with none keeps the stock lines
        const o = obj(out.lines), kept: Record<string, string[]> = {};
        for (const k of ['job', 'quest', 'gift']) {
          const xs = (Array.isArray(o[k]) ? o[k] as unknown[] : []).map(x => shortUtterance(unlabel(x, [req.name]))).filter((x): x is string => !!x).slice(0, 2);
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
    case 'relic': {
      f('name', nameOf(out.name, 36, 3)); f('line', line(out.line, 150, { min: 8 }));
      break;
    }
    case 'epithet': f('title', nameOf(out.title, P.epithets.titleChars)); break; // D-1103 point 1889
    case 'event': { // point 1550; point 1889: its own call, with its headline's comment and the comment's face
      f('eventTitle', line(out.eventTitle, P.ai.eventTitleChars, { min: 3 })); f('eventLine', line(out.eventLine, P.ai.eventLineChars, { min: 20 }));
      if (req.comment) {
        const o = obj(out.comment), text = shortUtterance(unlabel(o.text, [req.comment.who.split(' (')[0]!])), face = pickOne(o.face, FACE_NAMES);
        f('comment', text ? { text, ...(face ? { face } : {}) } : null);
      }
      break;
    }
    case 'report':
      req.speakers.forEach((x, i) => { // D-0627: a line and a face (a bare string still reads as a line with no face)
        const v = out[`n${i + 1}`], o = typeof v === 'string' ? { text: v } : obj(v), text = shortUtterance(unlabel(o.text, [x.who.split(' (')[0]!]));
        const face = pickOne(o.face, FACE_NAMES);
        f(`n${i + 1}`, text ? { text, ...(face ? { face } : {}) } : null);
      });
      break;
    case 'thrall': { // point 1388: the greeting one or two short sentences; two short lines a moment, a moment with none keeps the pool
      f('speech', line(out.speech, 40)); // point 1399: its tone words
      if ('greeting' in out) f('greeting', greetingUtterance(unlabel(out.greeting)));
      const o = obj(out.lines), kept: Record<string, string[]> = {};
      for (const k of ['job', 'quest', 'gift']) {
        const xs = (Array.isArray(o[k]) ? o[k] as unknown[] : []).map(x => shortUtterance(unlabel(x))).filter((x): x is string => !!x).slice(0, 2);
        if (xs.length) kept[k] = xs; else bad.push(`lines.${k}`);
      }
      if (Object.keys(kept).length) ok.lines = kept;
      break;
    }
    case 'moment': { f('line', line(out.line, 160, { min: 10 })); const w = req.places ? pickOne(out.where, req.places) : null; if (w) f('where', w); break; } // D-1127: one plain sentence; point 1297: its place
    case 'chat': { // D-1103 point 1446: spoken words, an action between asterisks allowed; one of the four faces
      // D-1103 point 1475: a narrated moment comes back as *narration* "words": the chat shows spoken text bare, so every double quote goes
      const x = typeof out.text === 'string' ? out.text.replace(/["“”]/g, '').replace(/\s+/g, ' ').trim() : '';
      f('text', x.length >= 1 && x.length <= P.ai.chatReplyChars && !/[{}<>[\]_#|`\\]/.test(x) ? x : null);
      const face = pickOne(out.face, FACE_NAMES); if (face) f('face', face);
      break;
    }
    case 'theme': {
      f('title', nameOf(out.title, 28, 3));
      f('flavor', line(out.flavor, 150, { min: 8 }));
      f('traits', pickN(out.traits, req.traits, 2, 0));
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
    case 'run': return applyRun(s, req, ok, ev);
    case 'recruit': return applyRecruit(s, req, ok, ev);
    case 'abilities': return applyAbilities(s, req, ok, ev);
    case 'relic': return applyRelic(s, req, ok, ev);
    case 'theme': return applyTheme(s, req, ok, ev);
    case 'report': return applyReport(s, req, ok);
    case 'event': return applyEvent(s, req, ok);
    case 'epithet': return applyEpithet(s, req, ok);
    case 'moment': return applyMoment(s, req, ok);
    case 'thrall': return applyThrall(s, req, ok, ev);
    case 'chat': return applyChat(s, req, ok);
  }
}

/** D-1103 point 1446: the unit's reply joins the talk, while the talk is still the one it answers (the id's length). */
function applyChat(s: GameState, req: Req<'chat'>, ok: Record<string, unknown>): void {
  const m = anyUnit(s, req.ref), c = m?.chat;
  if (!c || typeof ok.text !== 'string' || chatId(req.ref, c) !== req.id) return;
  c.lines.push({ by: 'unit', text: ok.text, ...(typeof ok.face === 'string' ? { face: ok.face } : {}), week: s.week });
  if (c.lines.length > P.ai.chatKeep) c.lines.splice(0, c.lines.length - P.ai.chatKeep);
}

/** Point 1388: a thrall's own lines land while its disposition is still the one they were written for (the pool stands for what failed). */
function applyThrall(s: GameState, req: Req<'thrall'>, ok: Record<string, unknown>, ev: GameEvent[]): void {
  const m = anyUnit(s, req.ref);
  if (!m || dispositionOf(m) !== req.disposition) return;
  if (typeof ok.greeting === 'string' && !playerLine(m, 'greeting')) m.greeting = ok.greeting;
  if (ok.lines) m.barks = { ...(m.barks ?? {}), ...Object.fromEntries(Object.entries(ok.lines as Record<string, string[]>).filter(([on]) => !playerLine(m, on as BarkOn))) }; // the player's edited lines stay
  // point 1399: its voice for every later call (quest bubbles, the report): its tone words, and its greeting and a job line as its examples
  if (typeof ok.speech === 'string') m.speech = ok.speech;
  const says = [m.greeting, m.barks?.job?.[0]].filter((x): x is string => !!x);
  if (says.length === 2) m.speechExamples = says;
  if (m.thrall && m.greeting) say(ev, `${m.name}: “${m.greeting}”`);
}

/** D-1127: the moment's line lands on its paper item and its memory (the week it was picked). */
function applyMoment(s: GameState, req: Req<'moment'>, ok: Record<string, unknown>): void {
  if (typeof ok.line !== 'string') return;
  const wk = Number(req.ref), e = s.events?.log?.find(x => x.id === 'moment' && x.week === wk), m = (s.chronicle ?? []).find(x => x.kind === 'moment' && x.week === wk);
  if (e) e.line = ok.line;
  if (m) m.line = ok.line;
  if (e && typeof ok.where === 'string') e.room = ok.where; // point 1297: the writer's place at the fort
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
  // D-1103 point 1187: the foes' names (and the boss's) from the run call, before the first fight plays; the board's copy too
  if (!run.named && run.at === 0 && !run.result && Array.isArray(ok['names.foes'])) {
    const foes = ok['names.foes'] as (string | null)[], used = new Set<string>();
    const name = (q: Quest): void => {
      q.foeNames = q.foeNames.map((f, i) => { const n = foes[i] && titled(foes[i]!); if (n && !used.has(n.toLowerCase())) { used.add(n.toLowerCase()); return n; } return f; });
      if (typeof ok['names.boss'] === 'string' && !used.has((ok['names.boss'] as string).toLowerCase())) q.bossName = titled(ok['names.boss'] as string);
    };
    name(run.quest); used.clear();
    const b = s.quest.board.find(x => x.id === run.quest.id); if (b) name(b);
    run.named = true;
  }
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
  if (open && ok.quarters && m.quarters && !m.captive && !m.thrall) m.quarters = ok.quarters as Record<string, string[]>; // D-1145: its own Quarters goods (picks: only while not shown)
  // D-1103 point 1041: the flavor of each own good that stands (the picks may have been kept from before the call)
  if (ok.quartersWhy && m.quarters && !m.captive && !m.thrall) { const have = new Set(Object.values(m.quarters).flat()), w = Object.fromEntries(Object.entries(ok.quartersWhy as Record<string, string>).filter(([g]) => have.has(g))); if (Object.keys(w).length) m.quartersWhy = w; }
  if (typeof ok.persona === 'string') m.persona = ok.persona;
  if (Array.isArray(ok.archetypes)) { m.archetypes = ok.archetypes as string[]; m.artArch ??= m.archetypes[0]; } // D-1103 point 1202: the picture's archetype, set once
  if (typeof ok.voice === 'string') m.voice = ok.voice; // D-0785
  if (typeof ok.speech === 'string') m.speech = req.quirk ? `${ok.speech.split(';')[0]!.trim() || 'plain'}; ${req.quirk}` : ok.speech; // D-0548: tone words; quirk
  if (Array.isArray(ok.speechExamples)) m.speechExamples = ok.speechExamples as string[];
  if (typeof ok.bio === 'string') m.backstory = ok.bio;
  if (typeof ok.greeting === 'string' && !playerLine(m, 'greeting')) m.greeting = ok.greeting; // D-0594; D-1103 point 1388: an edited one stays
  if (ok.lines && !m.captive && !m.thrall) m.barks = { ...(m.barks ?? {}), ...Object.fromEntries(Object.entries(ok.lines as Record<string, string[]>).filter(([on]) => !playerLine(m, on as BarkOn))) }; // D-0625, D-0626; point 1388
  if (typeof ok.gist === 'string') m.gist = ok.gist;
  // D-1103 point 1628: the background the model took from the offer, and the exact trade it is shown as (flavour: no rule reads a pick)
  const bg = m.traits.find(t => t.kind === 'background');
  if (bg && typeof ok.background === 'string') bg.name = ok.background;
  if (bg && typeof ok.trade === 'string' && ok.trade.toLowerCase() !== bg.name.toLowerCase()) bg.skin = ok.trade;
  if (!hidden) say(ev, `${m.name}${bg?.skin ? `, once a ${bg.skin.toLowerCase()}` : ''}: ${m.backstory}`); // a hidden recruit is news only at its reveal
  const b = attackOf(m); // D-0561 item 8: then the merc's fight call, now that its class and name stand (D-0631: an improvised attack's too)
  // D-0721: asked for a recruit not hired yet (hidden: its picks land; met: its names and text only) and a starter before the first End week.
  // D-1103 point 1367 (the designer: "i recruited him, but the abilities ai isnt called? ie the abilities isnt named?"): also for a unit
  // already shown when this reply lands (a ticket opened before its card came back): its names and text only, as for a met one
  if (b) abilitiesRequest(s, m, b, Math.max(s.week, req.week));
}

function applyAbilities(s: GameState, req: Req<'abilities'>, ok: Record<string, unknown>, ev: GameEvent[]): void {
  const m = anyUnit(s, req.ref);
  if (!m) return;
  const b = req.uses ? (m.battle.length ? undefined : m.improvised) : m.battle.find(x => x.skill === req.skill), st = req.uses ? undefined : styleOf(m);
  if (!b?.deal || b.skill !== req.skill || (!st && !req.uses)) return;
  const open = picksOpen(s, m) || !!b.open, deal = b.deal; // D-0973: a consumable's redone attack keeps its picks open until this reply
  const was = b.ability, kept = b.named ? b.name : undefined; // D-1103 point 1148: the player's name for it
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
  if (kept !== undefined) { if (b.ability === was) b.name = kept; else delete b.named; } // the player's name stays on the same ability
  if (hiddenUnit(s, m.id) !== m) say(ev, `${m.name}'s ${b.skill}${req.uses ? ` (improvised, ${req.uses})` : ''}: ${b.name} (${FOE_ABILITIES[b.ability]?.name ?? b.ability}${b.mods.length ? `; ${b.mods.map(modLabel).join(', ')}` : ''})${st ? `, ${st.name}${st.skin ? `: ${st.skin}` : ''}` : ''}${b.type ? `, ${typeLabel(b.type)}` : ''}.`);
}

/** D-1178: the subtype the relic call picked, lowercased, if it is one of the Type's (else null: the hashed one stays). */
const subtypeOf = (kinds: readonly string[] | undefined, v: unknown): string | null => (typeof v === 'string' && (kinds ?? []).includes(v.trim().toLowerCase()) ? v.trim().toLowerCase() : null);

/**
 * D-1178: a relic's name, line and subtype land whenever they come, while it is held (selling it removes it, so a late reply finds
 * nothing to change). The Warehouse's combine asks at the End week click (preload.md): its relic waits in combineAhead.
 */
function applyRelic(s: GameState, req: Req<'relic'>, ok: Record<string, unknown>, ev: GameEvent[]): void {
  const g = s.roster.relics.find(x => x.id === req.ref);
  const ahead = g ? null : s.inv?.combineAhead?.relic === req.ref ? s.inv.combineAhead : null; // D-0968: the combinator's
  const k = subtypeOf(req.kinds, ok.kind);
  if (ahead) { // D-0720, D-0968: the relic the Warehouse is combining this week (the copy's, asked at the End week click): its text waits for it
    if (typeof ok.name === 'string') ahead.name = ok.name;
    if (typeof ok.line === 'string') ahead.text = ok.line;
    if (k) ahead.subtype = Object.values(RELIC_SUBTYPES).flat().find(x => x.toLowerCase() === k) ?? ahead.subtype;
    return;
  }
  if (!g) return;
  if (typeof ok.name === 'string') g.name = ok.name;
  if (typeof ok.line === 'string') g.text = ok.line;
  if (k) g.subtype = RELIC_SUBTYPES[g.type]?.find(x => x.toLowerCase() === k) ?? g.subtype;
  say(ev, `The relic is ${g.name}: ${g.text}`);
}

function applyTheme(s: GameState, req: Req<'theme'>, ok: Record<string, unknown>, ev: GameEvent[]): void {
  const b = s.base.buildings[req.building], t = b?.theme;
  if (!b || !t || t.text !== req.theme) return; // a newer theme replaced it
  if (typeof ok.title === 'string') t.title = ok.title;
  if (typeof ok.flavor === 'string') t.flavor = ok.flavor;
  if (ok.traits) t.traits = [...(ok.traits as string[])];
  say(ev, `${b.name} as "${t.text}": ${t.title}. ${t.flavor}${t.traits.length ? ` Wants ${t.traits.join(', ')} workers.` : ''}`);
}

/** D-0320: the bubbles land on the report they were asked for; a field that failed its check is skipped (no fallback line). */
function applyReport(s: GameState, req: Req<'report'>, ok: Record<string, unknown>): void {
  req.speakers.forEach((x, i) => { // D-1187: a paper speaker's line lands on its headline's comment (the template stands for a field that failed)
    const v = ok[`n${i + 1}`] as { text: string; face?: string } | undefined, e = v && paperHead(s, x);
    if (e?.comment) e.comment = { unit: x.unit, line: v!.text, ...(v!.face ? { face: v!.face } : {}) };
  });
  if (s.report?.week !== Number(req.ref)) return;
  s.report.bubbles = req.speakers.flatMap((x, i) => {
    const v = ok[`n${i + 1}`] as { text: string; face?: string } | undefined;
    return v && !x.paper ? [{ unit: x.unit, line: v.text, about: x.about, ...(v.face ? { face: v.face } : {}) }] : []; // D-0627
  });
}

/** D-1103 point 1550: the list event's AI title and line land on its post while it still holds the offline title it was asked with;
 *  point 1889: its comment on the headline's, while the same merc still says it (the template stands for a field that failed). */
function eventPost(s: GameState, req: Req<'event'>): PostedEvent | undefined {
  const q = req.event;
  return [...(s.events?.log ?? []), ...(s.prep?.posted ?? [])].find(x => x.id === q.id && x.week === q.week && x.title === q.title);
}
function applyEvent(s: GameState, req: Req<'event'>, ok: Record<string, unknown>): void {
  const e = eventPost(s, req);
  if (!e) return;
  const c = ok.comment as { text: string; face?: string } | undefined;
  if (c && req.comment && e.comment?.unit === req.comment.unit) e.comment = { unit: req.comment.unit, line: c.text, ...(c.face ? { face: c.face } : {}) };
  if (typeof ok.eventTitle === 'string') e.title = ok.eventTitle;
  if (typeof ok.eventLine === 'string') e.line = ok.eventLine;
}
/** D-1103 point 1284: the AI's word in the pool's word's place, once; point 1889: its own call. */
function applyEpithet(s: GameState, req: Req<'epithet'>, ok: Record<string, unknown>): void {
  const { unit, milestone } = req.naming, m = anyUnit(s, unit);
  if (typeof ok.title === 'string' && m && unnamedEpithet(m, milestone)) nameEpithet(s, m, milestone, ok.title);
}
const unnamedEpithet = (m: Merc, milestone: string): boolean => earnedEpithets(m).some(t => t.id === milestone && (!t.word || t.pooled));

// ------------------------------------------------------------ housekeeping

/** Drop requests whose artifact is gone or whose week ended, so a game with the AI off keeps a small queue (v4). */
export function pruneAi(s: GameState): void {
  if (!s.ai.requests.length) return;
  s.ai.requests = s.ai.requests.filter(r => r.week >= s.week && alive(s, r));
}
function alive(s: GameState, r: AiRequest): boolean {
  switch (r.kind) {
    case 'run': return s.quest.run?.quest.id === r.ref && !s.quest.run.result;
    case 'recruit': return !!anyUnit(s, r.ref);
    case 'abilities': { const u = anyUnit(s, r.ref); return r.uses ? !!u && !u.battle.length && u.improvised?.skill === r.skill : !!u?.battle.some(b => b.skill === r.skill); }
    case 'relic': return s.roster.relics.some(x => x.id === r.ref) || s.inv?.combineAhead?.relic === r.ref; // D-0968: the relic being combined this week
    case 'theme': return s.base.buildings[r.building]?.theme?.text === r.theme;
    case 'report': return s.report?.week === Number(r.ref) || r.speakers.some(x => !!paperHead(s, x)); // D-1187: or a paper headline it writes for
    case 'event': return !!eventPost(s, r); // point 1889
    case 'epithet': { const u = anyUnit(s, r.ref); return !!u && unnamedEpithet(u, r.naming.milestone); }
    case 'moment': return !!s.events?.log?.some(x => x.id === 'moment' && x.week === Number(r.ref));
    case 'thrall': { const u = anyUnit(s, r.ref); return !!u && dispositionOf(u) === r.disposition && becomingThrall(s, u); } // point 1388
    case 'chat': { const u = anyUnit(s, r.ref); return !!u?.chat && chatId(r.ref, u.chat) === r.id; } // point 1446
  }
}

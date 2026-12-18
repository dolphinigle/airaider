// engine/chronicle: D-1121, memories and the chronicle (design/memories.artifact.html; D-1103 points 336-338, 449, 464-466).
// The company keeps ONE long list of what happened (s.chronicle). Each entry names its people by id with a role, and a merc's memories
// are the list filtered to the entries naming it (point 465), so the chronicle and the memories are one system. An entry stores facts
// only; its sentence comes from its kind's row in MEMORY_KINDS (point 466: adding a kind is adding a row), the same in both UIs. Its
// rarity is a tier of the one rarity table (point 338), set by the kind's rule. In v5 nothing reads the list but the screens.
//
// Writers: chronicleStep runs after every step (index.ts) and writes the entries from the step's events and from what changed on the
// units (a skill star risen, a wound taken or healed), so every way a thing happens is caught in one place. newGame writes the
// founders' joined entries. Other systems (the Relationships' ties, the events' moments) call remember().

import { P } from '../params';
import type { Difficulty, GameEvent, GameState, GoneCard, Memory, MemoryAbout, MemoryPerson, Merc } from '../types';
import { RARITY, RARITY_COLOR, wordOf } from '../loot/table';
import { starTier } from '../inventory';
import { locationAt } from '../data/locations';
import { STAR_NUM } from '../roster';
import { seasonKey, seasonLabel } from '../calendar';
import { postEvent } from '../events/post';
import type { Quest } from '../types';

/** The quest's LOCATION for a memory's place (quest/board questDir): none for a raid fought at home (D-1103 point 887). */
const questDir = (q: Partial<Pick<Quest, 'place'>>): string | undefined => (q.place?.dir && !q.place.home ? q.place.dir : undefined);

// ------------------------------------------------------------ the kinds table (the page's "The kinds table: extendable")

/** How a kind's rarity is set: by `about.star` (the rarity table's tier for that star), by the quest's difficulty, one tier above it, or given by the writer. */
export type MemoryRarityRule = 'star' | 'difficulty' | 'boss' | 'given';

/**
 * One kind: its sentence templates (the first whose every {field} outside [ ] is filled is used; a [ ] part shows only when its fields
 * are filled), its rarity rule (and the rule in words, the page's column), the words its {how} field reads by `about.ref` ('*' when the
 * ref has none), and `fold`: a merc page's one line for several Common entries of this kind in a season ({n} of them, {with} the others).
 * Fields: {who} {with} the people by role · {place} the LOCATION's name · {about} about.name · {star} about.star · {difficulty} · {how} · {line}.
 */
export interface MemoryKind { text: string[]; rarity: MemoryRarityRule; rule: string; how?: Record<string, string>; fold?: string }

export const MEMORY_KINDS: Record<string, MemoryKind> = {
  joined: {
    text: ['{who} joined the company: a {star} {how}[, won over by {with}].'], rarity: 'star', rule: "the recruit's star (5★ Legendary)",
    how: { start: 'founder', inn: 'recruit from the Inn', quest: 'recruit found on a quest', market: 'recruit from the Market', event: 'recruit who came with an event', faction: 'recruit sent by a faction', prestige: 'recruit from a Prestige prize', contract: 'recruit from a contract', pens: 'captive', '*': 'recruit' },
  },
  enthralled: { text: ['{who} became a thrall[, broken by {with}].'], rarity: 'star', rule: "the unit's star" },
  captured: { text: ['{with} captured {who}[ at {place}].', '{who} was taken into the pens.'], rarity: 'star', rule: "the captive's star" },
  quest_won: { text: ['{who} won the quest "{about}"[ at {place}], on {difficulty}.'], rarity: 'difficulty', rule: 'easy Common to nightmare Epic', fold: 'Won {n} quests[, with {with}].' },
  quest_lost: { text: ['{who} lost the quest "{about}"[ at {place}], on {difficulty}.'], rarity: 'difficulty', rule: 'easy Common to nightmare Epic', fold: 'Lost {n} quests[, with {with}].' },
  boss_beaten: { text: ['{who} beat {about}[ at {place}], on {difficulty}.'], rarity: 'boss', rule: "the quest's, one tier up" },
  injured: { text: ['{who} was hurt: {about} ({star})[ at {place}].'], rarity: 'star', rule: "the wound's star", fold: 'Hurt {n} times.' },
  healed: { text: ['{who} recovered from {about} ({star}).'], rarity: 'star', rule: "the wound's star", fold: 'Recovered {n} times.' },
  skill_star: { text: ["{who}'s {about} reached {star}."], rarity: 'star', rule: "the new star's", fold: 'Skills rose ½★ {n} times.' },
  // D-1123: the Relationships system's notices (relations postRelationshipNotice): {how} by the notice's kind, {about} the interaction that
  // tipped it, the wedding's week or the family word; its rarity the notice's star (friends Uncommon to a wedding Legendary, P.memories.tieTier's ends)
  tie: {
    text: ['{who} {how} {with}[ ({about})].', '{who} {how}[ ({about})].'], rarity: 'given', rule: "the notice's star: friends Uncommon to a wedding Legendary (P.memories.tieTier)",
    how: {
      friend: 'became friends', goodFriend: 'became good friends', bestFriend: 'became best friends', rival: 'became rivals', nemesis: 'became nemeses',
      drifted: 'drifted apart', hatchet: 'buried the hatchet', love: 'fell in love', engaged: 'got engaged', wedding: 'were married', trouble: 'are a couple in trouble',
      brokeUp: 'broke up with', divorced: 'divorced', madeUp: 'made up and are a couple again', kinFound: 'turned out to be kin of', kinChains: 'was taken captive, kin of', '*': 'grew close',
    },
  },
  found: {
    text: ['{who} found a {star} {how}[ at {place}].', 'The company got a {star} {how}.'], rarity: 'star', rule: "the thing's own",
    how: { recruit: 'recruit Unknown', captive: 'captive Unknown', relic: 'relic', '*': 'find' }, fold: 'Found {n} things.',
  },
  event: { text: ['{about}: {line}', '{line}'], rarity: 'given', rule: "the event's own" },
  died: { text: ['{who} died[ at {place}].'], rarity: 'star', rule: "the unit's star" }, // D-1112: no deaths in v5, so no writer; the row stays
  left: { text: ['{who} left the company: {how}.'], rarity: 'star', rule: "the unit's star", how: { dismissed: 'dismissed', hunger: 'Food was short', thirst: 'Drink was short', '*': 'gone' } },
  escaped: { text: ['{who} escaped and is gone for good.'], rarity: 'star', rule: "the unit's star" }, // D-1127 (point 482): an escape attempt not stopped
  sold: { text: ['{who} was sold[ to {about}].'], rarity: 'star', rule: "the unit's star" },
  freed: { text: ['{who} was freed.'], rarity: 'star', rule: "the unit's star" }, // no way to free a unit in v5: no writer; the row stays
  first: {
    text: ["The company's first {how}[: {who}][ at {place}]."], rarity: 'given', rule: 'Mythic tiers (P.memories.firstTier)',
    how: { won: 'quest won', medium: 'medium quest won', hard: 'hard quest won', nightmare: 'nightmare quest won', '*': 'deed' },
  },
  moment: { text: ['{line}'], rarity: 'given', rule: 'set by whoever writes it' },
  // D-1186 (E-0418 names-spec.md section 5): an epithet earned (engine/names/epithets); its rarity the row's, at least the chronicle's floor
  epithet: { text: ['The company started calling {who} {about}[: {line}].', '{who} earned an epithet: {line}.'], rarity: 'given', rule: "the milestone's rarity" },
};

/** D-1103 point 753: the building whose workers bring a find from each source (the memory's who). */
const FIND_BUILDING: Partial<Record<string, string>> = { inn: 'Inn', captiveMarket: 'Captive Market' };

// ------------------------------------------------------------ writing

/** What remember() takes: the facts; `all` true names the whole company (its mercs and thralls now, stored once); `rarity` overrides the kind's rule. */
export interface MemoryInput { kind: string; people?: MemoryPerson[]; all?: boolean; place?: string; about?: MemoryAbout; line?: string; rarity?: number; week?: number }

const clampTier = (n: number): number => Math.max(0, Math.min(RARITY.length - 1, Math.round(n)));
const questTier = (d?: Difficulty): number => P.memories.questTier[d ?? 'easy'] ?? 0;

/** The rarity tier a kind's rule gives an entry. */
export function memoryRarity(kind: string, about?: MemoryAbout): number {
  const r = MEMORY_KINDS[kind]?.rarity ?? 'given';
  return clampTier(r === 'star' ? starTier(about?.star ?? 1) : r === 'difficulty' ? questTier(about?.difficulty) : r === 'boss' ? questTier(about?.difficulty) + P.memories.bossUp : 0);
}

/** Write one entry into the chronicle (the API the other systems use: Relationships' ties, the events' moments). Returns it. */
export function remember(s: GameState, m: MemoryInput): Memory {
  const e: Memory = {
    week: m.week ?? s.week, kind: m.kind, people: m.people ?? [],
    ...(m.all ? { all: company(s) } : {}),
    ...(m.place ? { place: m.place } : {}),
    ...(m.about ? { about: m.about } : {}),
    ...(m.line ? { line: m.line } : {}),
    rarity: m.rarity != null ? clampTier(m.rarity) : memoryRarity(m.kind, m.about),
  };
  (s.chronicle ??= []).push(e);
  return e;
}

const lastOf = <T>(xs: readonly T[], f: (x: T) => boolean): T | undefined => { for (let i = xs.length - 1; i >= 0; i--) if (f(xs[i]!)) return xs[i]; return undefined; };
const company = (s: GameState): string[] => [...s.roster.mercs, ...s.roster.thralls].map(u => u.id);
const who = (...ids: string[]): MemoryPerson[] => ids.map(id => ({ id, role: 'who' }));
const withs = (...ids: string[]): MemoryPerson[] => ids.map(id => ({ id, role: 'with' }));
const starOf = (m: Pick<Merc, 'skills'>): number => Math.max(1, ...Object.values(m.skills).map(k => k?.star ?? 1)); // roster's unitStar

/** The founders' entries, written by newGame. */
export function rememberFounders(s: GameState): void {
  for (const m of s.roster.mercs) remember(s, { kind: 'joined', people: who(m.id), about: { ref: 'start', star: starOf(m) } });
}

/**
 * After every step (index.ts): the entries the step made, in order: first what changed on the units that were here before it (a skill
 * star risen, by a Star-up or a consumable; a wound taken or healed, by a fight, a hazard, a Patient bed or a potion), then one entry
 * (or a few) per event: a hire or a captive won over (joined), a captive broken (enthralled), kept (captured), a quest's end (won or lost,
 * a big boss, the company's firsts), a rare find from a quest, an event or a Prestige prize (found), a unit gone (left, sold).
 */
export function chronicleStep(input: GameState, s: GameState, ev: GameEvent[]): void {
  const before = new Map([...input.roster.mercs, ...input.roster.thralls, ...(input.roster.pens ?? [])].map(u => [u.id, u]));
  const run = s.quest.run, onRun = (id: string): string | undefined => (input.phase === 'run' && run?.squad.includes(id) ? questDir(run.quest) : undefined); // D-1103 point 887: a raid at home names no place
  for (const u of [...s.roster.mercs, ...s.roster.thralls]) {
    const was = before.get(u.id);
    if (!was) continue;
    for (const [k, v] of Object.entries(u.skills)) {
      const from = was.skills[k as keyof typeof was.skills]?.star ?? 0;
      if (v && v.star > from && v.star > 1) notice(s, remember(s, { kind: 'skill_star', people: who(u.id), about: { ref: k, name: k, star: v.star } }));
    }
    for (const i of u.injuries) {
      const old = was.injuries.find(x => x.kind === i.kind);
      if (!old || i.star > old.star) { const place = onRun(u.id); remember(s, { kind: 'injured', people: who(u.id), ...(place ? { place } : {}), about: { ref: i.kind, name: i.name, star: i.star } }); }
    }
    for (const i of was.injuries) if (!u.injuries.some(x => x.kind === i.kind)) remember(s, { kind: 'healed', people: who(u.id), about: { ref: i.kind, name: i.name, star: i.star } });
  }
  const gone = (id: string): GoneCard | undefined => lastOf(s.roster.fallen, f => f.id === id && f.week === s.week);
  const left = (c: GoneCard | undefined, kind: 'left' | 'sold', name?: string, post = true): void => {
    if (!c) return;
    const e = remember(s, { kind: c.cause === 'escaped' ? 'escaped' : kind, people: who(c.id), about: { ref: c.cause, star: c.star, ...(name ? { name } : {}) } });
    if (post) notice(s, e);
  };
  for (const e of ev) {
    switch (e.t) {
      case 'hire': { const m = s.roster.mercs.find(x => x.id === e.unit); if (m) notice(s, remember(s, { kind: 'joined', people: who(m.id), about: { ...(m.origin ? { ref: m.origin.from } : {}), star: starOf(m) } })); break; }
      case 'winOver': case 'enthrall': {
        const m = [...s.roster.mercs, ...s.roster.thralls].find(x => x.id === e.unit), w = e.by ?? null; // D-1188: its Trainer
        if (m) notice(s, remember(s, { kind: e.t === 'winOver' ? 'joined' : 'enthralled', people: [...who(m.id), ...(w ? withs(w) : [])], about: { ...(e.t === 'winOver' ? { ref: 'pens' } : {}), star: starOf(m) } }), e.t === 'winOver' ? 'wonOver' : undefined);
        break;
      }
      case 'keep': { // a captive into the pens: its quest's squad and place when it came from one (that week's quest entry)
        const m = s.roster.pens.find(x => x.id === e.unit);
        if (!m) break;
        const q = m.origin?.from === 'quest' ? lastOf(s.chronicle ?? [], x => x.week === m.origin!.week && (x.kind === 'quest_won' || x.kind === 'quest_lost')) : undefined;
        notice(s, remember(s, { kind: 'captured', people: [...who(m.id), ...withs(...(q?.people.filter(p => p.role === 'who').map(p => p.id) ?? []))], ...(q?.place ? { place: q.place } : {}), about: { star: starOf(m) } }));
        break;
      }
      case 'questEnd': if (run) questEntries(s, run.quest, run.squad, e.result === 'win'); break;
      case 'find': {
        if (e.at === 'reveal') break; // a met recruit or captive is its joined or captured entry; identifying a relic is its own find moment, not a chronicle entry
        const fromRun = !!run?.result && run.banked.tickets.some(t => t.id === e.ref);
        // D-1103 point 753: a find a building brought names who worked it (the Inn's Recruiter), so the memory
        // says who; only a find nobody brought (a Prestige prize, an event) is the whole company's
        const t = s.roster.tickets.find(x => x.id === e.ref), b = t ? FIND_BUILDING[t.from] : undefined;
        const by = !fromRun && b ? [...new Set(s.base.buildings[b]?.jobs.flatMap(j => j.workers) ?? [])] : [];
        remember(s, { kind: 'found', people: fromRun ? who(...run!.squad) : who(...by), ...(fromRun ? (questDir(run!.quest) ? { place: questDir(run!.quest)! } : {}) : by.length ? {} : { all: true }), about: { ref: e.kind, star: e.star } });
        break;
      }
      // a captive let go stays in the chronicle but is no "left the company" notice in the paper (mercs and thralls only); an escape still is one
      case 'dismiss': case 'leave': { const g = gone(e.unit); left(g, 'left', undefined, g?.was !== 'captive' || g.cause === 'escaped'); break; }
      // D-1103 point 1496 (the designer: "sold captive should not go to news btw unless its for side quest"): a plain sale stays in the
      // chronicle but is no paper notice; a sale to a Broker's Hall request (the 'contract' below) still is
      case 'sell': if (e.kind === 'thrall' || e.kind === 'captive') left(gone(e.id), 'sold', undefined, false); break;
      case 'contract': if (e.kind === 'captive' && e.unit) left(gone(e.unit), 'sold', s.broker?.requests.find(r => r.id === e.offer)?.client); break;
      default: break;
    }
  }
}

/**
 * D-1127 (the Event list's company rows, D-1103 point 493): the company's notices, one a memory the step wrote: Joined (a hire), Won over
 * (a captive become a merc), A captive taken, Became a thrall, A skill's new star, Left, sold, escaped; its star the unit's or the skill's.
 * Posted for the next paper's "In the company" (the memory is this entry, so the event writes none).
 */
function notice(s: GameState, e: Memory, kind = e.kind): void {
  const text = memoryText(s, e);
  postEvent(s, { id: `co.${kind}`, poster: 'company', class: 'notice', star: e.about?.star ?? 1, title: text, line: text, people: e.people.map(p => p.id), memory: false });
}

/** A quest's end: won or lost; on a win, its boss when that memory reaches the chronicle (P.memories.chronicleFrom), and the company's firsts. */
function questEntries(s: GameState, q: GameState['quest']['board'][number], squad: string[], won: boolean): void {
  const dir = questDir(q), place = dir ? { place: dir } : {}, d = q.difficulty; // D-1103 point 887: a raid at home leaves no mark on the map
  const wins = (s.chronicle ?? []).filter(x => x.kind === 'quest_won'), firstWin = !wins.length, firstOfD = !wins.some(x => x.about?.difficulty === d);
  remember(s, { kind: won ? 'quest_won' : 'quest_lost', people: who(...squad), ...place, about: { ref: q.id, name: q.title, difficulty: d, foe: q.foeType } });
  if (!won) return;
  const boss: MemoryAbout = { name: q.bossName, difficulty: d };
  if (memoryRarity('boss_beaten', boss) >= P.memories.chronicleFrom) remember(s, { kind: 'boss_beaten', people: who(...squad), ...place, about: boss });
  // D-1121 (Claude's pick, kept small): the company's first win, and its first win of each difficulty past easy (one entry a quest)
  const key = firstWin ? 'won' : firstOfD && d !== 'easy' ? d : null;
  if (key) remember(s, { kind: 'first', people: who(...squad), all: true, ...place, about: { ref: key, difficulty: d }, rarity: P.memories.firstTier[key] ?? 10 });
}

// ------------------------------------------------------------ reading (both UIs)

/** A unit's name by id: in the company, the pens, met, or its card if it went. */
export function personName(s: GameState, id: string): string {
  const ro = s.roster;
  return [...ro.mercs, ...ro.thralls, ...(ro.pens ?? []), ...ro.met].find(u => u.id === id)?.name ?? lastOf(ro.fallen, f => f.id === id)?.name ?? id;
}
/** "A", "A and B", "A, B and C"; past `max` names, "A, B, C and 2 more". */
export function namesText(names: string[], max = 4): string {
  const xs = names.length > max ? [...names.slice(0, max - 1), `${names.length - max + 1} more`] : names;
  return xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`;
}

const fill = (tpl: string, f: Record<string, string>): string | null => {
  const sub = (x: string): string | null => { let ok = true; const out = x.replace(/\{(\w+)\}/g, (_, k: string) => { const v = f[k] ?? ''; if (!v) ok = false; return v; }); return ok ? out : null; };
  const opt = tpl.replace(/\[([^\]]*)\]/g, (_, x: string) => sub(x) ?? '');
  return sub(opt);
};

/** An entry's fields as words (the templates' input). */
function fields(s: GameState, e: Memory): Record<string, string> {
  const k = MEMORY_KINDS[e.kind], a = e.about ?? {};
  const names = (role: 'who' | 'with'): string => namesText(e.people.filter(p => p.role === role).map(p => personName(s, p.id)));
  return {
    who: names('who'), with: names('with'), place: e.place ? (locationAt(e.place)?.name ?? e.place).replace(/^The /, 'the ') : '', // mid-sentence
    about: a.name ?? '', star: a.star != null ? STAR_NUM(a.star) : '', difficulty: a.difficulty ?? '', line: e.line ?? '',
    how: k?.how ? (a.ref != null ? k.how[a.ref] : undefined) ?? k.how['*'] ?? '' : '',
  };
}

/** An entry's sentence, from its kind's templates (an unknown kind: its line, or its kind's id). */
export function memoryText(s: GameState, e: Memory): string {
  const f = fields(s, e);
  for (const t of MEMORY_KINDS[e.kind]?.text ?? []) { const x = fill(t, f); if (x) return x; }
  return e.line ?? e.kind;
}

/** The entries naming a unit (as who, with, or one of the whole company). */
export const names = (e: Memory, id: string): boolean => e.people.some(p => p.id === id) || !!e.all?.includes(id);
/** A merc's (or thrall's) memories: the chronicle filtered to the entries that name it, oldest first (point 465). */
export const memoriesOf = (s: GameState, id: string): Memory[] => (s.chronicle ?? []).filter(e => names(e, id));
/** What two units share: the same filter with both (later the flavour's input: "remember the Drowned Temple?"). */
export const sharedMemories = (s: GameState, a: string, b: string): Memory[] => (s.chronicle ?? []).filter(e => names(e, a) && names(e, b));

/** One row of a list: when (season), the sentence, its rarity tier, word and colour; n: the entries folded into it (1: one entry). */
export interface MemoryRow { week: number; when: string; text: string; rarity: number; word: string; color: string; n: number }
const row = (s: GameState, week: number, text: string, rarity: number, n = 1): MemoryRow =>
  ({ week, when: seasonLabel(s, week), text, rarity, word: RARITY[rarity]!, color: RARITY_COLOR[rarity]!, n });

/**
 * A unit's Memories tab: its entries newest first (D-1103 point 941, the designer: "memories should be sorted in reverse so latest at
 * top"), the Common ones of a kind with a fold line folded by season into one row at the
 * season's first such entry ("Won 6 quests, with Tomas, Ilse and Garr.", the others named in them).
 */
export function memoryRows(s: GameState, id: string): MemoryRow[] {
  const es = memoriesOf(s, id), out: MemoryRow[] = [], groups = new Map<string, Memory[]>();
  const foldable = (e: Memory): boolean => !!MEMORY_KINDS[e.kind]?.fold && wordOf(e.rarity) <= P.memories.foldWord;
  for (const e of es) if (foldable(e)) { const g = `${seasonKey(s, e.week)}:${e.kind}`; groups.set(g, [...(groups.get(g) ?? []), e]); }
  for (const e of es) {
    if (!foldable(e)) { out.push(row(s, e.week, memoryText(s, e), e.rarity)); continue; }
    const g = groups.get(`${seasonKey(s, e.week)}:${e.kind}`)!;
    if (g[0] !== e) continue;
    if (g.length === 1) { out.push(row(s, e.week, memoryText(s, e), e.rarity)); continue; }
    const others = [...new Set(g.flatMap(x => x.people.map(p => p.id)).filter(x => x !== id))].map(x => personName(s, x));
    out.push(row(s, e.week, fill(MEMORY_KINDS[e.kind]!.fold!, { n: String(g.length), with: namesText(others) })!, Math.max(...g.map(x => x.rarity)), g.length));
  }
  return out.reverse();
}

/** The memorial's card for one unit gone. */
export interface MemorialCard { id: string; name: string; race: string; star: number; was: string; how: string; week: number; when: string; art: string | null; weeks: number }
const GONE_HOW: Record<string, string> = { dismissed: 'dismissed', hunger: 'left: Food was short', thirst: 'left: Drink was short', sold: 'sold' };

/** The chronicle screen: the whole list by season, Rare and up (P.memories.chronicleFrom), and the memorial of everyone gone (newest first). */
export interface ChronicleView { seasons: { when: string; rows: MemoryRow[] }[]; total: number; shown: number; memorial: MemorialCard[] }
export function chronicleView(s: GameState): ChronicleView {
  const all = s.chronicle ?? [], big = all.filter(e => e.rarity >= P.memories.chronicleFrom), seasons: ChronicleView['seasons'] = [];
  let key: number | null = null;
  for (const e of big) {
    const k = seasonKey(s, e.week);
    if (k !== key) { seasons.push({ when: seasonLabel(s, e.week), rows: [] }); key = k; }
    seasons.at(-1)!.rows.push(row(s, e.week, memoryText(s, e), e.rarity));
  }
  const memorial = [...s.roster.fallen].reverse().map(f => ({
    id: f.id, name: f.name, race: f.race ?? '', star: f.star ?? 1, was: f.was ?? 'merc', how: GONE_HOW[f.cause] ?? f.cause,
    week: f.week, when: seasonLabel(s, f.week), art: f.art ?? null, weeks: Math.max(0, f.week - (f.joined ?? f.week)),
  }));
  return { seasons, total: all.length, shown: big.length, memorial };
}

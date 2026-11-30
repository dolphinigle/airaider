// engine/names/generate: the five non-human races' names, made at deal time (E-0418 names-spec.md section 3a; D-1103 points 762-763, the
// designer: "endless variety better"). The data is the build's (data/names/generators.json, from the E-0418 build): each race's drafts and
// training names for a letter chain, the sound gate, the real names taken whole, lua-namegen's part grammars (dragonkin, orcs; MIT), the
// elf given compounds and the compound family tables. The rules are the build's plain filters, run on every candidate (a reject re-rolls):
// one plain word, the length, the start, the gender's ending, crude or grim words, the race's voice, a letter-chain slip, a chunk said
// twice, the drafts' sound, a human list's name, a real name, English word, famous or modern name (the build's word checks, shipped as
// `blocked`); and the compound join rules. No other-games blocklist (point 763). Pure functions of the
// RngState they are handed, so a seeded stream deals the same names.

import GEN_JSON from '../data/names/generators.json';
import HUMAN_JSON from '../data/names/human.json';
import { float, type RngState } from '../rng';

export type GenKind = 'men' | 'women';
interface LuaSet { set: string; rules: string[]; groups: Record<string, string[]>; ahToA?: boolean }
interface GivenGen {
  seeds: string[]; train: string[]; order: number; repeat: number; gate: number | null;
  own: string[]; ownShare: number;
  lua?: LuaSet[]; luaShare?: number;
  compounds?: { prefix: string[]; suffix: string[]; banned: string[] }; compShare?: number;
}
interface FamilyGen { prefix?: string[]; suffix?: string[]; banned?: string[]; list?: string[] }
type RaceGen = { men: GivenGen; women: GivenGen; family: FamilyGen };
const GEN_ALL = GEN_JSON as unknown as Record<string, RaceGen> & { blocked?: string };
/** The races whose names are made, not listed. */
export const MADE_RACES = Object.keys(GEN_ALL).filter(k => k !== 'blocked');
const GEN = GEN_ALL as Record<string, RaceGen>;
/** Every real name, English word, famous, modern or religious name within a voice's reach (the build's word checks, as data). */
let blockedSet: Set<string> | null = null;
const isBlocked = (n: string): boolean => (blockedSet ??= new Set((GEN_ALL.blocked ?? '').split(' '))).has(n.toLowerCase());

// ------------------------------------------------------------ the plain filters (build-lists.mjs check and filters.mjs)

const syll = (n: string): number => (n.toLowerCase().match(/[aeiouy]+/g) ?? []).length;
const fronts = (n: string): number => (n.match(/[ei]/gi) ?? []).length;
/** Each race's voice (build-lists.mjs VOICE), exactly. */
const VOICE: Record<string, Record<GenKind, (n: string) => boolean>> = {
  wolfkin: {
    men: n => n.length <= 7 && syll(n) <= 2 && /[^aeiouy]$/i.test(n) && /[kgrtdbv]/i.test(n) && !/(ae|ph|th$)/i.test(n),
    women: n => n.length <= 7 && syll(n) <= 3 && /(a|e)$/i.test(n) && /[kgrtdbvl]/i.test(n) && !/(ae|ph|ia$|ie$)/i.test(n),
  },
  catfolk: {
    men: n => n.length <= 6 && syll(n) <= 3 && syll(n) >= 1 && /(o|in|sh|n)$/i.test(n) && !/[xqw]/i.test(n),
    women: n => n.length <= 6 && syll(n) <= 3 && /(i|y|a)$/i.test(n) && !/[xqw]/i.test(n),
  },
  elf: {
    men: n => n.length >= 5 && n.length <= 9 && syll(n) >= 2 && /(r|n|l|s|th)$/i.test(n) && !/[kzxqjwb]/i.test(n) && /(ae|el|il|ith|th|ia|io|ie|ei|y|ri|li)/i.test(n),
    women: n => n.length >= 5 && n.length <= 9 && syll(n) >= 2 && /(a|e|th|n|l|s)$/i.test(n) && !/[kzxqjb]/i.test(n) && /(ae|el|il|ith|th|ia|ie|ei|y|ri|li|wen)/i.test(n),
  },
  dragonkin: {
    men: n => n.length >= 4 && n.length <= 9 && syll(n) >= 2 && /(x|s|th|k|kh|n|r|l)$/i.test(n) && /[xzkv]/i.test(n),
    women: n => n.length >= 4 && n.length <= 9 && syll(n) >= 2 && /(a|e|ah|is|ix)$/i.test(n) && /[xzkvy]|th|sh|rr/i.test(n),
  },
  orc: {
    men: n => n.length >= 3 && n.length <= 7 && syll(n) <= 2 && /[^aeiouy]$/i.test(n) && /[gkzr]/i.test(n) && !/(ph|ae|ie|ei|ll|w|y)/i.test(n) && fronts(n) <= 1,
    women: n => n.length >= 4 && n.length <= 8 && syll(n) <= 3 && /a$/i.test(n) && /[gkz]|sh|zh/i.test(n) && !/(ph|ae|ie|ei|ll|w|y)/i.test(n) && fronts(n) <= 1,
  },
};

/** At most two leading consonant sounds, and only starts an English reader can say (filters.mjs leading). */
const DIGRAPH: Record<string, string> = { th: 'T', ch: 'C', sh: 'S', ph: 'P', kh: 'C', zh: 'Z', gh: 'G', dh: 'D', wh: 'W', rh: 'R', vh: 'V', jh: 'J', ck: 'K' };
const ONSET2 = new Set(['bl', 'br', 'bj', 'cl', 'cr', 'dr', 'dw', 'fl', 'fr', 'gl', 'gr', 'gw', 'kl', 'kr', 'kw', 'kn', 'pl', 'pr', 'sc', 'sk', 'sl', 'sm', 'sn', 'sp', 'st', 'sv', 'sw', 'tr', 'tw', 'ts', 'vl', 'vr', 'Tr', 'Sr', 'Cr', 'Pr', 'sC', 'Tw']);
const ONSET3 = new Set(['str', 'spr', 'scr', 'spl', 'skr']);
function hardStart(n: string): boolean {
  const run = n.toLowerCase().match(/^[^aeiouy]*/)![0].replace(/th|ch|sh|ph|kh|zh|gh|dh|wh|rh|vh|jh|ck/g, m => DIGRAPH[m]!);
  return run.length > 1 && !(run.length === 2 && ONSET2.has(run)) && !(run.length === 3 && ONSET3.has(run));
}
/** Reads its gender to an English reader (filters.mjs gender, the rules every non-human race keeps). */
function otherGender(n: string, kind: GenKind): boolean {
  const l = n.toLowerCase();
  if (kind === 'men') return /(ette|elle|ine|issa|ina|ia)$/.test(l) || /a$/.test(l) || /ie$/.test(l);
  return /(us|os|ard|bert|rik|ric|mir|slav|vich|son|sen|ulf|old|wald|ek|ik|or|ur|as)$/.test(l) || /o$/.test(l);
}
/** Crude or grim words inside the name, or short ones at its start or end (filters.mjs readsWrong; the religious stems too). */
const BAD_ANY = ['shit', 'fuck', 'cunt', 'piss', 'fart', 'butt', 'anus', 'penis', 'vagin', 'rape', 'nazi', 'slut', 'whore', 'cock', 'dick', 'twat', 'wank', 'boob', 'puke', 'turd', 'snot', 'crap', 'kill', 'dead', 'ruin', 'scum', 'dumb', 'poop', 'smeg', 'porn', 'sex', 'nig', 'fag', 'homo', 'jizz', 'bitch', 'bastard', 'ugly', 'stink', 'vomit', 'gay', 'dung', 'tard', 'spaz', 'pube', 'urin', 'feces', 'sperm', 'tits', 'nipple', 'kkk', 'geil', 'hitler', 'satan', 'devil', 'demon', 'lucif', 'jesus', 'christ', 'krist', 'allah', 'ullah', 'olah', 'mohamm', 'muhamm', 'mohamad', 'ahmad', 'ahmed', 'hossein', 'hussein', 'husain', 'husayn', 'hassan', 'hasan', 'mahdi', 'islam', 'rasul', 'rasool', 'mullah', 'koran', 'quran', 'eddin', 'oddin', 'uddin', 'abdol', 'abdul', 'abdal', 'fatem', 'fatim', 'zahra', 'zeinab', 'zaynab', 'zainab', 'masum', 'masoum', 'mousav', 'musav', 'hashem', 'sadat', 'seyyed', 'sayyed', 'kazem', 'buddh', 'bible', 'church', 'saint', 'angel', 'pope', 'bishop', 'priest', 'monk', 'nun', 'god'];
const BAD_EDGE = ['ass', 'tit', 'cum', 'pee', 'poo', 'pus', 'hell', 'dud', 'dork', 'bum', 'die', 'kys', 'wee', 'fat', 'abd', 'ali', 'reza'];
export function readsWrong(n: string): boolean {
  const l = n.toLowerCase();
  for (const b of BAD_ANY) {
    if (!l.includes(b)) continue;
    if (b === 'god' && (!/^god|god$/.test(l) || /^god(ric|win|frey|wine|gifu|wig|mund|hild|gyth|wynne|a|e|i|o|u)/.test(l))) continue;
    if (b === 'nun' && !/^nun|nun$/.test(l)) continue;
    if (b === 'monk' && !/^monk|monk$/.test(l)) continue;
    if (b === 'nig' && !/^nig(?!ht)/.test(l)) continue;
    return true;
  }
  for (const b of BAD_EDGE) if (l.startsWith(b) || l.endsWith(b)) {
    if (b === 'ali' && l !== 'ali' && !/^ali(reza|zadeh|akbar|asghar)/.test(l)) continue;
    if (b === 'reza' && !l.startsWith('reza') && !l.endsWith('reza')) continue;
    if (b === 'die' && !l.startsWith('die')) continue;
    if (b === 'fat' && !/^fat(im|em|ma)/.test(l)) continue;
    if (b === 'abd' && !l.startsWith('abd')) continue;
    if (b === 'hell' && !l.startsWith('hell')) continue;
    if (b === 'pus' && !l.endsWith('pus')) continue;
    if (b === 'wee' && !l.startsWith('wee')) continue;
    return true;
  }
  return false;
}
/** Every given name of the human lists: a made name never is one (so a name still tells the race). */
let humanGiven: Set<string> | null = null;
const isHumanName = (n: string): boolean => {
  humanGiven ??= new Set(Object.entries(HUMAN_JSON as Record<string, string[]>).filter(([k]) => !k.endsWith('-family')).flatMap(([, l]) => l.map(x => x.toLowerCase())));
  return humanGiven.has(n.toLowerCase());
};
const cap = (s: string): string => s[0]!.toUpperCase() + s.slice(1).toLowerCase();

// ------------------------------------------------------------ the letter chain and the drafts' sound (build-lists.mjs chain, soundModel, clumsy)

interface Model { chain: Map<string, Map<string, number>>; order: number; tri3: Map<string, number>; bi2: Map<string, number>; tri: Set<string>; pairs: Set<string>; ends: Set<string>; seeds: Set<string>; own: Set<string> }
const MODELS = new Map<string, Model>();
function model(race: string, kind: GenKind): Model {
  const key = `${race}:${kind}`, hit = MODELS.get(key);
  if (hit) return hit;
  const g = GEN[race]![kind];
  const corpus = [...Array.from({ length: g.repeat }, () => g.seeds).flat(), ...g.train];
  const chain = new Map<string, Map<string, number>>();
  for (const w0 of corpus) {
    const w = '^'.repeat(g.order) + w0.toLowerCase() + '$';
    for (let i = g.order; i < w.length; i++) { const k = w.slice(i - g.order, i), row = chain.get(k) ?? new Map<string, number>(); row.set(w[i]!, (row.get(w[i]!) ?? 0) + 1); chain.set(k, row); }
  }
  const tri3 = new Map<string, number>(), bi2 = new Map<string, number>();
  for (const w0 of g.seeds) { const w = '^^' + w0.toLowerCase() + '$'; for (let i = 2; i < w.length; i++) { const k = w.slice(i - 2, i); bi2.set(k, (bi2.get(k) ?? 0) + 1); tri3.set(k + w[i], (tri3.get(k + w[i]) ?? 0) + 1); } }
  const tri = new Set([...g.seeds, ...g.own, ...g.train].flatMap(w => { const x = '^' + w.toLowerCase() + '$'; return [...x].slice(2).map((_, i) => x.slice(i, i + 3)); }));
  const m: Model = {
    chain, order: g.order, tri3, bi2, tri, seeds: new Set(g.seeds), own: new Set(g.own.map(x => x.toLowerCase())),
    pairs: new Set(g.seeds.flatMap(x => x.toLowerCase().match(/[aeiouy]{2}/g) ?? [])), ends: new Set(g.seeds.map(x => x.toLowerCase().slice(-2))),
  };
  MODELS.set(key, m);
  return m;
}
function chainName(r: RngState, m: Model): string | null {
  let k = '^'.repeat(m.order), out = '';
  for (let i = 0; i < 14; i++) {
    const row = m.chain.get(k);
    if (!row) return null;
    let tot = 0; for (const v of row.values()) tot += v;
    let x = float(r) * tot, c = '$';
    for (const [ch, v] of row) { x -= v; if (x <= 0) { c = ch; break; } }
    if (c === '$') return out.length >= 3 ? cap(out) : null;
    out += c; k = (k + c).slice(-m.order);
  }
  return null;
}
/** The drafts' sound: mean log-probability per letter under a letter-triple model of the drafts (build-lists.mjs soundModel). */
function sound(m: Model, n: string): number {
  const w = '^^' + n.toLowerCase() + '$'; let s = 0;
  for (let i = 2; i < w.length; i++) { const k = w.slice(i - 2, i); s += Math.log(((m.tri3.get(k + w[i]) ?? 0) + 0.05) / ((m.bi2.get(k) ?? 0) + 0.05 * 27)); }
  return s / (w.length - 2);
}
/** A letter-chain slip (build-lists.mjs clumsy): a triple no training name has, a doubled chunk, an old spelling, a vowel pair or an ending no draft has. */
function clumsy(m: Model, n: string): boolean {
  const l = n.toLowerCase();
  if (m.seeds.has(n)) return false;
  const x = '^' + l + '$';
  for (let i = 0; i + 3 <= x.length; i++) if (!m.tri.has(x.slice(i, i + 3))) return true;
  if (/(..+)\1/.test(l.slice(1))) return true;
  if (/uu|^ao|^ou|^eu|aa|ii|yy|ww|hh|[^aeiouy]{4}/.test(l)) return true;
  for (const vp of l.match(/[aeiouy]{2}/g) ?? []) if (!m.pairs.has(vp)) return true;
  return !m.ends.has(l.slice(-2));
}
/** A made name that says a chunk twice (Mulkulk, Oggrogg). */
const twice = (n: string): boolean => /([^aeiouy][aeiouy][^aeiouy]|[^aeiouy]{2}).*\1/.test(n.toLowerCase());

// ------------------------------------------------------------ the other sources: lua-namegen's grammars, the real names, compounds

function luaName(r: RngState, sets: LuaSet[]): string | null {
  const set = sets[Math.floor(float(r) * sets.length)]!, rule = set.rules[Math.floor(float(r) * set.rules.length)]!;
  let out = '';
  for (const t of rule.matchAll(/\$([A-Za-z])|([^$]+)/g)) {
    if (t[2]) { out += t[2]; continue; }
    const parts = set.groups[t[1]!] ?? [];
    if (!parts.length) return null;
    out += parts[Math.floor(float(r) * parts.length)]!;
  }
  if (set.ahToA) out = out.replace(/ah$/, 'a');
  return /^[A-Za-z]+$/.test(out) ? cap(out) : null;
}
/** The consonants at a part's edge, a digraph one sound (build-lists.mjs consRun). */
const consRun = (s: string, end: boolean): number => {
  const w = s.toLowerCase().replace(/([aeiou])w/g, '$1'), m = end ? w.match(/[^aeiouy]*$/)![0] : w.match(/^[^aeiouy]*/)![0];
  return m.replace(/th|ch|sh|ph|ck|ng|gh|wh/g, 'X').length;
};
/** A compound joined at deal time: a prefix and a suffix, through the build's join rules (`family`: the family names' rules, else the elf given ones'). */
function compound(r: RngState, t: { prefix: string[]; suffix: string[]; banned: string[] }, family: boolean): string | null {
  const p = t.prefix[Math.floor(float(r) * t.prefix.length)]!, s = t.suffix[Math.floor(float(r) * t.suffix.length)]!, n = p + s, l = n.toLowerCase();
  if (t.banned.some(b => b.toLowerCase() === l)) return null;
  if (p.slice(-1).toLowerCase() === s[0]) return null;                                  // doubled letter at the join
  if (/[aeiouy]$/i.test(p) && /^[aeiou]/.test(s)) return null;                          // vowels run together
  if (consRun(p, true) + consRun(s, false) >= 5) return null;                          // consonant pile at the join
  if (family && (p.toLowerCase().includes(s) || s.includes(p.toLowerCase()))) return null; // says it twice
  if (n.length > (family ? 12 : 10)) return null;                                      // too long
  return readsWrong(n) ? null : n;
}

/** Does a made given name pass the build's plain filters? (`fromList`: a draft or a real name taken whole skips the voice, as in the build.) */
function passes(race: string, kind: GenKind, n: string, src: 'chain' | 'lua' | 'own' | 'comp'): boolean {
  const m = model(race, kind), g = GEN[race]![kind];
  if (!/^[A-Z][a-z]+$/.test(n) || n.length < 3 || n.length > (src === 'comp' ? 10 : 9)) return false;
  if (hardStart(n) || otherGender(n, kind) || readsWrong(n)) return false;
  if (src === 'comp') return !isHumanName(n);
  if (src === 'own') return !isHumanName(n);
  if (!m.seeds.has(n) && isBlocked(n)) return false;
  if (!m.seeds.has(n) && !VOICE[race]![kind](n)) return false;
  if (!m.seeds.has(n) && twice(n)) return false;
  if (isHumanName(n)) return false;
  if (src === 'chain' && (clumsy(m, n) || (g.gate != null && !m.seeds.has(n) && sound(m, n) < g.gate))) return false;
  return true;
}

/**
 * One made given name of a non-human race, not in `used` (lower-case): a source by the list's shares (compounds, grammar joins, real
 * names taken whole; the letter chain the rest), a candidate from it, kept when it passes the filters; a reject re-rolls. After `tries`,
 * an unused draft, else a used name (the spec's "if a list ever runs dry").
 */
export function makeGiven(r: RngState, race: string, kind: GenKind, used: ReadonlySet<string>, tries = 600): string {
  const g = GEN[race]![kind], m = model(race, kind);
  const comp = g.compShare ?? 0, lua = g.luaShare ?? 0, own = g.ownShare;
  for (let i = 0; i < tries; i++) {
    const u = float(r);
    let n: string | null, src: 'chain' | 'lua' | 'own' | 'comp';
    if (u < comp && g.compounds) { n = compound(r, g.compounds, false); src = 'comp'; }
    else if (u < comp + lua && g.lua) { n = luaName(r, g.lua); src = 'lua'; }
    else if (u < comp + lua + own && g.own.length) { n = g.own[Math.floor(float(r) * g.own.length)]!; src = 'own'; }
    else { n = chainName(r, m); src = 'chain'; }
    if (n && !used.has(n.toLowerCase()) && passes(race, kind, n, src)) return n;
  }
  const free = g.seeds.filter(x => !used.has(x.toLowerCase()));
  const pool = free.length ? free : g.seeds;
  return pool[Math.floor(float(r) * pool.length)]!;
}

/** One family name of a non-human race, not in `used`: a compound from the race's tables (catfolk: its trade-house list). */
export function makeFamily(r: RngState, race: string, used: ReadonlySet<string>, tries = 400): string {
  const f = GEN[race]!.family;
  if (f.list) {
    const free = f.list.filter(x => !used.has(x.toLowerCase())), pool = free.length ? free : f.list;
    return pool[Math.floor(float(r) * pool.length)]!;
  }
  const t = { prefix: f.prefix ?? [], suffix: f.suffix ?? [], banned: f.banned ?? [] };
  let last: string | null = null;
  for (let i = 0; i < tries; i++) { const n = compound(r, t, true); if (n) { last = n; if (!used.has(n.toLowerCase())) return n; } }
  return last ?? `${t.prefix[0]}${t.suffix[0]}`;
}

/** Test and tool helpers: would the deal accept this made given name / this family compound? */
export const madeGivenOk = (race: string, kind: GenKind, n: string): boolean => passes(race, kind, n, 'chain') || passes(race, kind, n, 'lua');
export const voiceOk = (race: string, kind: GenKind, n: string): boolean => VOICE[race]?.[kind]?.(n) ?? false;

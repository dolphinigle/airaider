// engine/events/list/fire.ts: the E-0516 list's weekly roll (docs/design/event-design.md "The values", "How many events", "Settled"; D-1261),
// behind P.events.list. It replaces the director's random roll (director.ts drawWeek, its rumours and its mood roll); the milestones, the
// calendar's events, the threats, the factions' and the relationships' posts stay theirs.
//
// The roll, once a week from Prestige tier P.events.fromTier, on the week's own dice (the seed and the week): a star by P.events.listShares (50/25/12/6/3
// of the weeks; the rest, 4%, no event: "an event on 96% of weeks"), a side by P.events.listGood (60% good, the design's "Settled"), then an
// event of that star and side that fits the company now (when.ts fits), not seen within P.events.listRepeat weeks (1-2★ 20, 3-5★ 50:
// "How many events", Repeats). None fits: the other side, then a star lower. A guaranteed (key) event takes the week's slot (D-1103
// point 1501): a milestone due this week means no roll. No rumour: the list's events come as surprises (Claude's reading; the rumours were
// the old director's forecast). The event fires at the week's start, before the board, the Inn and the Market are made and before the
// week's work, so its output, need and quest conditions are in force all week (give.ts applyGive).
//
// The card: the event's four takes each have a title and a line (derive/); the one shown is the take whose genders match the cast (the
// design's "The event's cast picks the version"): A's and B's genders for a cast event, the company's mix for a company one; ties by hash.

import { P } from '../../params';
import type { GameEvent, GameState, Merc, PostedEvent } from '../../types';
import { allUnits, hash, hashPick } from '../../util';
import { GOODS } from '../../data';
import { FACTION } from '../../data/factions';
import NEWS_JSON from '../../data/pools/event-news.json';
import WHY_JSON from '../../data/pools/event-why.json';
import { seedRng, float, chance } from '../../rng';
import { genderOf } from '../../relations/kin';
import { baseBiome } from '../../world/map';
import { postEvent } from '../post';
import { longBefore } from '../read';
import { LIST_BY_ID, LIST_EVENTS, ListCtx, fits, peopleFaction, type Binding, type ListCond, type ListEvent } from './when';
import { ROWS_NOT_BUILT, applyGive } from './give';

/** The list's events a star and side (the guaranteed ones out: they are the milestones'; so is one whose every effect row the game has no
 *  door for yet, give.ts ROWS_NOT_BUILT, rows 4 and 9: it would fire with nothing). */
/** D-1103 point 1632 (the designer: "captives should NOT be involved in events, etc" / "only thralls and mercs"): an event that casts a captive or is
 *  about the ones held. One that brings a new captive as its gift stays. */
export const onCaptives = (e: ListEvent): boolean => {
  const on = (c: ListCond): boolean => (c.k === 'unit' && c.unit === 'captive') || (c.k === 'held' && String(c.what).includes('captive')) || (c.units ?? []).some(on);
  return e.when.some(on);
};
let pool0: Map<string, ListEvent[]> | null = null; // made on first use: at load the list may not be ready (an import cycle)
const POOL = (): ReadonlyMap<string, readonly ListEvent[]> => pool0 ??= (() => {
  const m = new Map<string, ListEvent[]>();
  for (const e of LIST_EVENTS) if (!e.key && !onCaptives(e) && e.give.some(g => !ROWS_NOT_BUILT[g.row])) { const k = `${e.star}:${e.good}`; (m.get(k) ?? m.set(k, []).get(k)!).push(e); }
  return m;
})();

const unitOf = (s: GameState, id: string | undefined): Merc | undefined => (id ? [...allUnits(s), ...(s.roster.pens ?? [])].find(m => m.id === id) : undefined); // a captive in the pens too
const g1 = (m: Merc | undefined): 'm' | 'f' | null => (!m ? null : genderOf(m) === 'woman' ? 'f' : 'm');

/**
 * The take shown (0-3): the one whose genders fit the cast. A cast event reads A's and B's genders. D-1103 point 1586 (the designer: "for
 * those without, it should randomly draw two mercs/thralls from the roster, and use the image based on the randomly drawn merc/thrall, e.g.,
 * male-male, male-female, female-male, and female-famele"): an event with no cast draws two units of the company (mercs and thralls, by
 * hash), and their genders pick the take: men only, women only, or the first or second mixed take for man-woman and woman-man; an event
 * with A alone draws one other unit for the rest of the scene (its gender against A's: A's own-gender take, or the mixed one).
 */
export function pickTake(s: GameState, e: ListEvent, b: Binding): number {
  const A = g1(unitOf(s, b.A)), B = g1(unitOf(s, b.B)), key = `${s.seed}:${s.week}:${e.id}:take`;
  const pool = allUnits(s).filter(m => m.id !== b.A && m.id !== b.B), draw = (k: string, not?: Merc): 'm' | 'f' | null => {
    const xs = pool.filter(m => m !== not);
    return xs.length ? g1(xs[hash(`${key}:${k}`) % xs.length]) : null;
  };
  const at = (pred: (t: ListEvent['takes'][number]) => boolean, nth = 0): number => e.takes.map((t, i) => (pred(t) ? i : -1)).filter(i => i >= 0)[nth] ?? -1;
  if (!A && !B) {
    const i1 = pool.length ? hash(`${key}:1`) % pool.length : -1, u1 = pool[i1], x = g1(u1), y = draw('2', u1) ?? x;
    if (x && y) {
      const k = x === y ? at(t => !t.A && !t.B && t.only === x) : at(t => !t.A && !t.B && t.only === 'mixed', x === 'm' ? 0 : 1);
      if (k >= 0) return k;
    }
  } else if (A && !B && !e.takes.some(t => t.B)) {
    const o = draw('other');
    if (o) { const k = at(t => t.A === A && (o === A ? t.only === A : t.only === 'mixed')); if (k >= 0) return k; }
  }
  const score = (t: ListEvent['takes'][number]): number => {
    let n = 0;
    if (t.A && A) n += t.A === A ? 4 : -4;
    if (t.B && B) n += t.B === B ? 4 : -4;
    else if (!B && t.only !== 'mixed' && A && t.only !== A) n -= 1;
    return n;
  };
  const scores = e.takes.map(score), best = Math.max(...scores);
  const top = scores.map((x, i) => (x === best ? i : -1)).filter(i => i >= 0);
  return top[hash(key) % top.length] ?? 0;
}

/** The weeks within which an event of this star is not dealt again (event-design.md "Repeats"). */
const repeatWeeks = (star: number): number => (star <= 2 ? P.events.listRepeat.low : P.events.listRepeat.high);

/** D-1103 point 1633 (the designer: "for events that give a specific rss, it should only spawn when the production building eg magic scroll ->
 *  mage tower -> when the mage twoer is built"): every good the event gives by name is made by a building that stands. */
export const makesGift = (s: GameState, e: ListEvent): boolean => e.give.every(g => g.row !== 1 || !Array.isArray(g.goods) || (g.qty9?.[0] ?? 1) < 0
  || g.goods.every(x => (GOODS[x]?.sources ?? []).some(o => !!s.base.buildings[o.building])));

/** Deal the week's event: the star, the side, then the first fitting event in a hashed order; null on a quiet week or when none fits. */
export function dealList(s: GameState): { e: ListEvent; b: Binding } | null {
  const E = P.events, rng = seedRng(hash(`${s.seed}:list:${s.week}`)), seen = s.events?.listPast ?? [];
  let x = float(rng), star = 0;
  for (let i = 0; i < E.listShares.length; i++) { x -= E.listShares[i]!; if (x < 0) { star = i + 1; break; } }
  if (!star) return null;
  const good = chance(rng, E.listGood), ctx = new ListCtx(s);
  const recent = (e: ListEvent): boolean => seen.some(p => p.id === e.id && s.week - p.week < repeatWeeks(e.star));
  for (let st = star; st >= 1; st--) for (const side of [good, !good]) {
    const pool = [...(POOL().get(`${st}:${side}`) ?? [])].sort((a, b) => hash(`${s.seed}:${s.week}:${a.id}`) - hash(`${s.seed}:${s.week}:${b.id}`));
    for (const e of pool) { if (recent(e) || !makesGift(s, e)) continue; const b = fits(s, e, ctx); if (b) return { e, b }; }
  }
  return null;
}

const NEWS = NEWS_JSON as Record<string, string[]>;
const realm = (id: string | undefined): string => (id && FACTION[id] ? `the ${FACTION[id]!.name.replace(/^The /, '')}` : 'a far realm');
/** D-1103 point 1564 (the designer: "event descriptions should be rewritten, and each should have 3-4 possible descriptions and engine deals
 *  randomly to the ai"): the event's news, one of its three or four written lines (data/pools/event-news.json, E-0527) dealt by hash, its
 *  slots filled ({A} {B} the cast, {faction} {other} the realms); an event not written yet gives its one-line description. With the AI on
 *  this is the AI's description of the event (text/ai.ts listEventAsk); with it off, the paper's text. */
export function newsLine(s: GameState, e: ListEvent, b: Binding): string {
  const xs = NEWS[e.id];
  return filled(s, e, b, xs?.length ? hashPick(`${s.seed}:news:${e.id}:${s.week}`, xs) : e.ai);
}
/** D-1103 point 1636 (the designer: "most of the event texts are nonsensical?"): what happened, whole, for the AI: the event's one-line
 *  description and the ticket it brings. A news line alone is one telling and may leave the cause or the result out ("The building will
 *  stand idle"), and the AI made up the rest. */
const BRINGS: Record<string, string> = { recruit: 'The newcomer now wants to join the company.', captive: 'The one caught in it is now held captive by the company.', relic: 'The company gained a relic from it.' };
/** The game's own terms in plain words: the AI prints what it reads ("came down grinning, gaining Morale"). */
export const plainWords = (x: string): string => x
  .replace(/\b(gains?|gaining|loses?|losing)( a little| some)? Morale\b/g, (_, v: string, n?: string) => `${/ing$/.test(v) ? 'growing' : /s$/.test(v) ? 'is' : 'are'}${n ? ' a little' : ''} ${v[0] === 'g' ? 'happier' : 'unhappier'}`)
  .replace(/\b(its |their |the )?Morale\b/g, 'the mood').replace(/\bTerror\b/g, 'fear of the company').replace(/\b[Tt]he Inventory\b/g, "the company's store")
  .replace(/\bSkill XP (item|book)\b/g, 'lesson book').replace(/\b(?:merc |skill )?XP\b/g, 'practice');
export function factLine(s: GameState, e: ListEvent, b: Binding): string {
  // a recruit's line often says it already ("joins", "stays", "hired")
  const t = e.give.map(g => (g.row === 20 && !(g.ticket === 'recruit' && /\b(join|stay|hired|recruit|sign|contract)/.test(e.ai)) ? BRINGS[String(g.ticket)] : undefined)).find(Boolean);
  return filled(s, e, b, plainWords(t ? `${e.ai} ${t}` : e.ai));
}
/** A written line with its slots filled. {faction} and {other} are the event's own factions; where it has none (a line that only colours a
 *  pair: "{A} of {faction}"), they are A's and B's own peoples' realms. */
function filled(s: GameState, e: ListEvent, b: Binding, raw: string): string {
  const c = new ListCtx(s), home = (id?: string): string | undefined => { const m = unitOf(s, id); return m && peopleFaction(c, m); };
  const f = b.faction ?? home(b.A), own = b.other ?? home(b.B), o = own && own !== f ? own : hashPick(`${s.seed}:other:${e.id}:${s.week}`, Object.keys(FACTION).filter(x => x !== f));
  const x = raw.replace(/\{A\}/g, unitOf(s, b.A)?.name ?? 'someone').replace(/\{B\}/g, unitOf(s, b.B)?.name ?? 'someone')
    .replace(/\{faction\}/g, realm(f)).replace(/\{other\}/g, realm(o)).replace(/\b(the|an?) the (?=\p{Lu})/giu, '$1 ');
  return x.replace(/(^|[.!?]\s+)(\p{Ll})/gu, (_, p: string, c: string) => p + c.toUpperCase()); // a realm opening a sentence
}

const WHY = WHY_JSON as Record<string, string[]>;
/** D-1103 point 1573 (the designer: "for events, you need to also say the requirements, if any, of that. e.g., "smart merc in library"
 *  etc. its fun for player to know what tirggers it."): what made the event fire, its authored trigger phrases (data/pools/event-why.json,
 *  E-0516 why.py) with the cast and the realms filled: "{A} Clever" reads "Ana is Clever", "{A} works at the Farm" "Ana works at the Farm";
 *  "the fort's biome: marsh or plains" names the fort's own.
 *  Joined with " · "; '' for an event with none. */
export function whyLine(s: GameState, e: Pick<ListEvent, 'id'>, b: Binding): string {
  const tag = (id?: string): string => realm(id).replace(/^the /, ''); // a label, not a sentence
  const who = (r: 'A' | 'B'): string => unitOf(s, b[r])?.name ?? 'someone', bio = baseBiome(s);
  return (WHY[e.id] ?? []).map(x => x
    .replace(/^the fort's biome: (.+)$/, (all, xs: string) => (xs.split(/,? or |, /).includes(bio) ? `the fort's biome: ${bio}` : all)) // the one it is
    .replace(/^\{([AB])\}( ?)(.*)$/u, (_, r: 'A' | 'B', sp: string, rest: string) => `${who(r)}${!sp || /^(works|has|holds|levelled)\b/.test(rest) ? '' : rest.startsWith('a year in') ? ' has been' : ' is'}${sp}${rest}`)
    .replace(/\{A\}/g, who('A')).replace(/\{B\}/g, who('B')).replace(/\{faction\}/g, tag(b.faction)).replace(/\{other\}/g, tag(b.other)))
    .join(' · ');
}

/** Fire one list event now: its effects (applyGive), its post with the take's title and line, its picture key and its cast. */
export function fireList(s: GameState, e: ListEvent, b: Binding, ev: GameEvent[]): PostedEvent {
  const before = new Set((s.events?.conds ?? []).map(c => `${c.id}:${c.target ?? ''}:${c.week}`));
  const k = pickTake(s, e, b), t0 = e.texts[k] ?? e.texts[0]!;
  const nm = (x: string): string => x.replace(/\{A\}/g, unitOf(s, b.A)?.name ?? 'someone').replace(/\{B\}/g, unitOf(s, b.B)?.name ?? 'someone'); // the take's cast slots
  // D-1103 point 1564: the take's title, and the event's news (one of its written news lines, dealt), not the take's picture line; point 1624: an Unknown it gives carries them
  const t = { t: nm(t0.t), l: newsLine(s, e, b) };
  // point 1549: the rows the prepared week carries now; the rest when the week opens (openList), on the real state
  const lines = applyGive(s, { ...e, told: t }, b, ev, 'deal').map(l => l.slice(e.title.length + 2)).filter(l => !/not applied/i.test(l));
  const conds = (s.events?.conds ?? []).filter(c => !before.has(`${c.id}:${c.target ?? ''}:${c.week}`)).map(c => c.id);
  const people = [b.A, b.B].filter((x): x is string => !!x), why = whyLine(s, e, b);
  const st = s.events;
  st.listDue = { id: e.id, week: s.week, b };
  (st.listPast ??= []).push({ id: e.id, week: s.week });
  st.listPast = st.listPast.filter(p => s.week - p.week < P.events.listRepeat.high);
  return postEvent(s, { id: e.id, poster: 'director', class: 'headline', star: e.star, title: t.t, line: t.l, fact: factLine(s, e, b), good: e.good, start: true, pic: `${e.id}-t${k + 1}`,
    ...(conds.length ? { conds } : {}), ...(lines.length ? { gave: lines.join(' '), gaves: lines } : {}), ...(people.length ? { people } : {}), ...(b.faction ? { faction: b.faction } : {}), ...(why ? { why } : {}) }, ev);
}

/** D-1103 point 1549: the week's list event's other rows, on the real state once the week has opened (week/index.ts startNextWeek, after a
 *  prepared week is adopted or the week is dealt): their lines join the event's post. Once a week. */
export function openList(s: GameState, ev: GameEvent[]): void {
  const due = s.events?.listDue;
  if (!due) return;
  delete s.events.listDue;
  const e = LIST_BY_ID[due.id];
  if (!e || due.week !== s.week) return;
  const post = (s.events.log ?? []).find(p => p.week === s.week && p.id === e.id && p.pic);
  const told = post ? { t: post.title, l: post.line ?? e.ai } : undefined;
  const lines = applyGive(s, { ...e, ...(told ? { told } : {}) }, due.b, ev, 'open').map(l => l.slice(e.title.length + 2)).filter(l => !/not applied/i.test(l));
  if (post && lines.length) { post.gave = [post.gave, ...lines].filter(Boolean).join(' '); post.gaves = [...(post.gaves ?? []), ...lines]; }
}

/** The week's start, the list's part (director.ts drawEvents with P.events.list): one roll from Prestige tier P.events.fromTier (the
 *  highest reached), none when a milestone takes the slot or the week after a long event (longBefore). */
export function listWeek(s: GameState, ev: GameEvent[], milestone: boolean): void {
  if (milestone || s.events.tiersDone < P.events.fromTier || longBefore(s)) return;
  const d = dealList(s);
  if (d) fireList(s, d.e, d.b, ev);
}

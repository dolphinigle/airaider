// engine/events/banner.ts: the start-of-week headlines (D-0406 "Presentation"; D-1126, D-1103 point 468: all the week's headlines share
// one popup, then the paper), one entry per headline of this week's paper, for both UIs: tag, title, the line, effect lines (the plain
// numbers of the conditions it spawned and what it gave) and the target to highlight. D-0597: no advice lines. Pure reads of the state.

import { ALL_SKILLS, BUILDINGS, GOODS, NEED_BUILDING, NEED_GLYPH, RESOURCE_GLYPH, buildingGlyph, goodGlyph } from '../data';
import type { SkillName } from '../data/content';
import { FACTION } from '../data/factions';
import type { GameState, PostedEvent } from '../types';
import { servedItems, unlockedGoods } from '../base';
import { EVENT_BY_ID, REGION, WINTER, type CondEffect } from './data';
import { CONDITIONS, activeDefs, effectText } from './read';

export interface EventBanner {
  id: string;
  tag: 'GOOD' | 'BAD';
  title: string;
  flavor: string;
  effects: string[];
  target: { building?: string; need?: string; goods?: string[]; screen?: 'market' | 'unknowns' | 'board' | 'stock' | 'inventory' | 'factions' };
  /** The effects as icon chips for the GUI ('⚔️ Foes +25%', '🌾 Farm +10%', '🍺 ×2 use', '📅 1 wk'), from the same data as `effects`. */
  chips: EventChip[];
  /** D-1103 point 1540: a list event's picture key (its id and take; img/events/<pic>.webp), and its cast */
  pic?: string; people?: string[];
}

/** `good`, `skill`, `faction`: what the icon stands for (the GUI draws its picture, D-1103 points 632, 1639); `units`: who it lands on (faces); `crowd`: how many. */
export interface EventChip { icon: string; good?: string; skill?: string; faction?: string; units?: string[]; crowd?: string; text: string; tone: 'good' | 'bad' }

const pct = (x: number): string => `${x < 0 ? '−' : '+'}${Math.round(Math.abs(x) * 100)}%`;
const FOES = '⚔️', MARKET = '🛒', UNKNOWN = '🎟️';

function targetOf(s: GameState, e: CondEffect | undefined, id: string): EventBanner['target'] {
  if (!e) {
    if (id.startsWith('threat.') && id !== 'threat.raided') return { screen: 'board' }; // D-1187: a threat's camp is a card on the board
    const g = EVENT_BY_ID[id]?.give;
    return g?.kind === 'goods' ? { screen: 'stock' } : g?.kind === 'item' ? { screen: 'inventory' } : g?.kind === 'favour' ? { screen: 'factions' } : g ? { screen: 'unknowns' } : {};
  }
  switch (e.kind) {
    case 'output': { const b = s.base.buildings[e.building]; return { building: e.building, goods: b ? unlockedGoods(s, b) : BUILDINGS[e.building]?.base.goods ?? [], screen: 'stock' }; }
    case 'drain': case 'free': return { need: e.need, building: NEED_BUILDING[e.need as keyof typeof NEED_BUILDING] ?? '', goods: [...new Set(servedItems(s, e.need).flatMap(i => i.goods))], screen: 'stock' };
    case 'marketClosed': return { screen: 'market' };
    case 'quest': return { screen: 'board' };
    case 'halt': return { screen: 'stock' };
    default: return {};
  }
}
function chipsOf(s: GameState, e: CondEffect | undefined, weeks: number, p: PostedEvent): EventChip[] {
  const tone: EventChip['tone'] = p.good === false ? 'bad' : 'good', c = (icon: string, text: string, good?: string): EventChip => ({ icon, ...(good ? { good } : {}), text, tone });
  const wk = c('📅', `${weeks} wk`), gave = EVENT_BY_ID[p.id]?.give;
  if (!e) {
    if (gave?.kind === 'goods') { const m = /^(\d+) (.+) added to the stock\.$/.exec(p.gave ?? ''); return [m ? c(goodGlyph(m[2]!), `+${m[1]} ${m[2]}`, m[2]) : c('📦', '+goods')]; }
    if (gave?.kind === 'item') return [c('🧪', '+1 consumable')];
    if (gave?.kind === 'favour') return [c('🤝', '+favour')];
    if (gave?.kind === 'recruits') return [c(UNKNOWN, `+${gave.n} recruits`)];
    if (gave?.kind === 'refugees') { const n = /^(\d+) free/.exec(p.gave ?? '')?.[1] ?? '2'; return [c(UNKNOWN, `+${n} recruits`)]; }
    if (gave?.kind === 'ticket') return [c(UNKNOWN, `+1 ${gave.ticket}`)];
    if (gave?.kind === 'captive') return [c(UNKNOWN, `+1 captive`)]; // D-1103 point 1218
    return [];
  }
  switch (e.kind) {
    case 'output': { const b = s.base.buildings[e.building], made = b ? unlockedGoods(s, b) : BUILDINGS[e.building]?.base.goods ?? []; return [c(made[0] ? goodGlyph(made[0]) : RESOURCE_GLYPH.work, `${e.building} ${pct(e.pct)}`, made[0]), wk]; }
    case 'drain': return [c(NEED_GLYPH[e.need] ?? '📦', `${e.need} ×${e.mult} use`), wk]; // D-1187: the need named (the paper's chips carry the fact in words)
    case 'free': return [c(NEED_GLYPH[e.need] ?? '📦', `${e.need} free`), wk];
    case 'marketClosed': return [c(MARKET, 'Closed'), wk];
    case 'quest': return [...(e.region ? [c('📍', `Quests in ${REGION[e.region]?.name ?? e.region}`)] : []), ...(e.foes ? [c(FOES, `Foes ${pct(e.foes)}`)] : []), ...(e.startHp != null ? [c('❤️', `Start HP ${pct(e.startHp - 1)}`)] : []), ...(e.rewards ? [c('🎁', `Rewards ${pct(e.rewards)}`)] : []), ...(e.gold ? [c(RESOURCE_GLYPH.gold, `Gold ${pct(e.gold)}`)] : []), wk];
    case 'halt': return [c('❄️', `${e.buildings.join(', ')} food −100%`), c('🛒', `Market food ×${e.foodPrice}`), wk]; // D-1187: the gatherers named, the Market's price
    case 'work': return [c('📜', `+${e.deals} work a week`), wk]; // D-1187: a faction relation's extra work (the paper's This week)
    case 'eff': return [c('⚙️', `${e.building} ${e.pts > 0 ? '+' : '−'}${Math.abs(e.pts)}% Eff.`), wk]; // point 1541
    case 'use': return [c(NEED_GLYPH[e.need] ?? '📦', `${e.item} use ${pct(e.pct)}`), wk];
    default: return [];
  }
}

const condOf = (p: PostedEvent) => { const cid = p.conds?.[0]; return cid ? CONDITIONS[cid] ?? (cid === WINTER.id ? WINTER : undefined) : undefined; };

/** This week's headlines as banner entries (empty when none). Fixed order: as posted (the director's, the milestones', the calendar's, others). */
export function eventBanner(s: GameState): EventBanner[] {
  return (s.events?.log ?? []).filter(p => p.paper === s.week && p.class === 'headline').map(p => {
    const cd = condOf(p), e = cd?.effect;
    const effects = [...(cd && !p.pic ? [`${effectText(cd.effect)}, ${cd.weeks === 1 ? 'this week' : `${cd.weeks} weeks`}.`] : []), ...(p.gave ? [p.gave] : [])]; // point 1540: a list event's gave says it all
    return { id: p.id, tag: p.good === false ? 'BAD' as const : 'GOOD' as const, title: p.title, flavor: p.line, effects, target: targetOf(s, e, p.id), chips: postChips(s, p), ...(p.pic ? { pic: p.pic } : {}), ...(p.people?.length ? { people: p.people } : {}) };
  });
}

/** D-1187: any posted event's chips (the banner's: its condition's effect and weeks, or what it gave), for the paper's cards. */
export const postChips = (s: GameState, p: PostedEvent): EventChip[] => {
  if (p.gaves?.length) return gaveChips(p, s); // its rows say all of it, its conditions too (point 1639: they stood twice)
  const note = noteChips(p); // a fixed event (point 1621) keeps the chips of its condition; its gift by name
  const cd = condOf(p), cs = chipsOf(s, cd?.effect, cd?.weeks ?? 1, p); return note.length ? [...note, ...(cd ? cs : [])] : cs;
};
/**
 * D-1103 points 1558, 1639 (the designer: "event effect should be images, e.g., +129 [herbs] etc"; "the event effects is wayyyyy too verbose
 * ... use icons/images whenever ossible instea dof text"): a list event's effect rows (give.ts's lines) as chips: who it lands on as faces
 * (a group as its count), what as its picture (a good, a skill, a faction's banner, else an icon), and the amount. A row that did nothing
 * shows nothing; the weeks are one chip, only when longer than this week.
 */
export function gaveChips(p: PostedEvent, s?: GameState): EventChip[] {
  const out: EventChip[] = [], all = s ? [...s.roster.mercs, ...s.roster.thralls, ...(s.roster.pens ?? [])] : [];
  const tone = (t: string): EventChip['tone'] => (/^[−-]/.test(t) ? 'bad' : /^\+/.test(t) ? 'good' : p.good === false ? 'bad' : 'good');
  const cap = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);
  let weeks = 1, m: RegExpExecArray | null = null;
  const wk = (x: string | undefined): void => { weeks = Math.max(weeks, Number(/^(\d+) week/.exec(x ?? '')?.[1] ?? 1)); };
  const add = (icon: string, text: string, t: EventChip['tone'], more: Partial<EventChip> = {}): void => { out.push({ icon, text, tone: t, ...more }); };
  // the row's units by first name, the event's own cast first
  const who = (x: string): Partial<EventChip> => {
    const n = /^(\d+) units?$/.exec(x);
    if (n || x === 'Everyone') return { crowd: n ? n[1]! : 'all' };
    const ids = x.split(' and ').map(f => { const xs = all.filter(u => u.name === f || u.name.split(' ')[0] === f); return (xs.find(u => p.people?.includes(u.id)) ?? xs[0])?.id; });
    return ids.every(Boolean) ? { units: ids as string[] } : { crowd: x };
  };
  const item = (name: string, sign: string): void => {
    const sk = /^(?:Raise |Volatile raise )?(.+?)(?: XP)?(?: [\d½]+★)?$/.exec(name)?.[1] ?? '', icon = ITEM_PIC.find(([re]) => re.test(name))?.[1] ?? '🎒';
    add(icon, `${sign} ${name}`, sign === '−1' ? 'bad' : 'good', ALL_SKILLS.includes(sk as SkillName) ? { skill: sk } : {});
  };
  for (const line of (p.gaves ?? []).flatMap(l => (/(?:XP|WP)(?:;|$)/.test(l) || / favour |^favour /.test(l) ? l.split('; ') : [l]))) {
    if ((m = /^(.+) \(the stores\)$/.exec(line))) { for (const part of m[1]!.split(', ')) { const g = /^([+−-])([\d.]+) (.+)$/.exec(part); if (g && Number(g[2])) add(goodGlyph(g[3]!), `${g[1]}${g[2]}`, tone(g[1]!), { good: g[3]! }); } }
    else if ((m = /^([+−-]\d+) gold\b/.exec(line))) { if (!/^.0$/.test(m[1]!)) add(RESOURCE_GLYPH.gold, m[1]!, tone(m[1]!)); }
    else if ((m = /^(.+?): work ([+−]\d+%), ([^(]+)/.exec(line))) { wk(m[3]); add('🔨', m[2]!, tone(m[2]!), who(m[1]!)); }
    else if ((m = /^(.+?): .*?([+−]\d+)(?: (Morale|Terror))? points, ([^)]+)/.exec(line))) { wk(m[4]); add((m[3] ?? (/Terror/.test(line) ? 'Terror' : 'Morale')) === 'Morale' ? (tone(m[2]!) === 'bad' ? '🙁' : '🙂') : '⛓️', m[2]!, tone(m[2]!), who(m[1]!)); }
    else if ((m = /^(.+?): Obedience ([+−][\d.]+) WP$/.exec(line))) add('⛓️', `${m[2]} WP`, tone(m[2]!), who(m[1]!)); // FT-109: the Broker's Hall's bar
    else if ((m = /^(.+?): (?:Obedience )?([+−]\d+) (.*)XP$/.exec(line))) { const k = m[3]!.trim(); add(k ? '📘' : '⛓️', `${m[2]} XP`, tone(m[2]!), { ...who(m[1]!), ...(k ? { skill: k } : {}) }); }
    else if ((m = /^(.+)'s (.+?)(?: lesson)? ([+−]\d+) weeks? \(/.exec(line))) add(m[2] === 'conversion' ? '⛓️' : '📖', `${m[3]} wk`, tone(m[3]!), { ...who(m[1]!), ...(m[2] === 'conversion' ? {} : { skill: m[2]! }) });
    else if ((m = /^(.+) goods ([+−]\d+%), (.+)$/.exec(line))) { wk(m[3]); const b = s?.base.buildings[m[1]!], g = (b && s ? unlockedGoods(s, b) : BUILDINGS[m[1]!]?.base.goods ?? [])[0]; add(g ? goodGlyph(g) : RESOURCE_GLYPH.work, `${m[1]} ${m[2]}`, tone(m[2]!), g ? { good: g } : {}); }
    else if ((m = /^(.+) Effectiveness ([+−]\d+%), (.+)$/.exec(line))) { wk(m[3]); add(buildingGlyph(m[1]!) || '⚙️', `${m[1]} ${m[2]}`, tone(m[2]!)); }
    else if ((m = /^(.+) met free, (.+)$/.exec(line))) { wk(m[2]); add(NEED_GLYPH[m[1]!] ?? '📦', `${needWord(m[1]!)} free`, 'good'); }
    else if ((m = /^(.+) used (×[\d.]+|[+−]\d+%), (.+)$/.exec(line))) { wk(m[3]); const g = m[1]!.toLowerCase(), less = /^−|^×0/.test(m[2]!); add(GOODS[g] ? goodGlyph(g) : NEED_GLYPH[m[1]!] ?? '📦', `${needWord(m[1]!)} use ${m[2]}`, less ? 'good' : 'bad', GOODS[g] ? { good: g } : {}); }
    else if ((m = /^(this|next) week's quests: (.+)$/.exec(line))) { for (const part of m[2]!.split(', ')) { const [what, pct] = part.split(' ') as [string, string], foes = what === 'foes'; add(foes ? FOES : what === 'gold' ? RESOURCE_GLYPH.gold : '🎁', `${foes ? 'Foes' : `Quest ${what}`} ${pct}${m![1] === 'next' ? ' next week' : ''}`, foes ? (tone(pct) === 'good' ? 'bad' : 'good') : tone(pct)); } }
    else if ((m = /^free (recruit|captive|relic) Unknowns?: (.+)$/.exec(line))) { const k = m[1]!; for (const t of m[2]!.matchAll(/(?:\((?:recruit|captive)\)|Unidentified relic) (★*½?)/g)) add(TICKET[k]!, `${cap(k)} ${t[1]}`, 'good'); }
    else if ((m = /^\+1 (.+?) \(the Inventory/.exec(line))) item(m[1]!, '+1');
    else if ((m = /^lost: (.+)$/.exec(line))) item(m[1]!, '−1');
    else if ((m = /^a (.+★) lootbox/.exec(line))) add('🎁', `${m[1]} lootbox`, 'good');
    else if ((m = /^favour ([+−][\d.]+) with (.+)$/.exec(line) ?? /^()(.+) favour ([+−][\d.]+) \(/.exec(line))) { const n = m[1] || m[3]!; add('🤝', `${n} favour`, tone(n), factionOf(m[2]!)); }
    else if ((m = /^(.+ and .+): (.+) \(opinion/.exec(line))) { const bad = /Rival|Nemesis|bad/.test(m[2]!); add(bad ? '💢' : '🤝', cap(m[2]!), bad ? 'bad' : 'good', who(m[1]!)); }
    else if ((m = /^(.+ and .+) are engaged/.exec(line))) add('💍', 'Engaged', 'good', who(m[1]!));
    else if ((m = /^(.+?) broke out/.exec(line))) add('🏃', 'Escaped', 'bad', who(m[1]!));
    else if (!/, no XP$|: no skill$|: already |not applied/.test(line)) add(p.good === false ? '⚠️' : '🎁', cap(line.replace(/\s*\([^)]*\)/g, '')), tone(line));
  }
  if (weeks > 1) add('📅', `${weeks} wk`, p.good === false ? 'bad' : 'good');
  return out;
}
const needWord = (x: string): string => x.replace(/([a-z])([A-Z])/, '$1 $2'); // 'ThrallFood'
const TICKET: Record<string, string> = { recruit: '🧑', captive: '⛓️', relic: '🏺' };
/** The Inventory's icons by an item's name (itemName). */
const ITEM_PIC: readonly [RegExp, string][] = [[/^Healing/, '🧪'], [/^Reroll an attack/, '🎲'], [/^Annul/, '✂️'], [/^Attribute/, '⚖️'], [/^Reroll orb/, '🔄'], [/^Exalt/, '✨'], [/Add a/, '📗'], [/XP/, '📘'], [/aise/, '⭐']];
const factionOf = (name: string): Partial<EventChip> => { const f = Object.values(FACTION).find(x => x.name.replace(/^The /, '') === name.replace(/^The /, '')); return f ? { faction: f.id } : {}; };
/** A fixed event's or a Prestige tier's gift, off its one line ("Gift: ... (see Unknowns).", "The Western Kingdom favour +3 (...): 0 → 3."). */
function noteChips(p: PostedEvent): EventChip[] {
  const x = p.gave ?? '', f = /^(.+) favour ([+−][\d.]+)/.exec(x);
  if (f) return [{ icon: '🤝', text: `${f[2]} favour`, tone: /^−/.test(f[2]!) ? 'bad' : 'good', ...factionOf(f[1]!) }];
  const q = /^Quest: (.+?) has work/.exec(x); // D-1103 point 1657: favour 10's event
  if (q) return [{ icon: '📜', text: 'a quest on the board', tone: 'good', ...factionOf(q[1]!) }];
  const g = /^(?:Gift|Free consumable): (.+)$/.exec(x);
  return g ? [{ icon: '🎁', text: g[1]!.replace(/\s*\([^)]*\)/g, '').replace(/: .*$/, '').replace(/\.$/, ''), tone: 'good' }] : [];
}
/** D-1187: a condition's effect as chips, `weeks` the weeks it has left (the paper's This week; a coming event's its length). */
export const effectChips = (s: GameState, e: CondEffect, weeks: number, good: boolean): EventChip[] => chipsOf(s, e, weeks, { id: '', good } as PostedEvent);

/** The headlines as plain text lines, for the text UI and logs. */
export function bannerLines(s: GameState): string[] {
  return eventBanner(s).flatMap(b => [`[${b.tag}] ${b.title}: ${b.flavor}`, ...b.effects.map(x => `  ${x}`)]);
}

/** The titles of this week's director and milestone events (the report and the history line). */
export const eventTitles = (s: GameState): string[] => activeDefs(s).map(d => d.title);

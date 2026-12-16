// engine/events/banner.ts: the start-of-week headlines (D-0406 "Presentation"; D-1126, D-1103 point 468: all the week's headlines share
// one popup, then the paper), one entry per headline of this week's paper, for both UIs: tag, title, the line, effect lines (the plain
// numbers of the conditions it spawned and what it gave) and the target to highlight. D-0597: no advice lines. Pure reads of the state.

import { BUILDINGS, GOODS, NEED_BUILDING, NEED_GLYPH, RESOURCE_GLYPH, goodGlyph } from '../data';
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

export interface EventChip { icon: string; good?: string; text: string; tone: 'good' | 'bad' } // good: the good the icon stands for (the GUI draws its picture, D-1103 point 632)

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
    case 'quest': return [...(e.region ? [c('📍', `quests in ${REGION[e.region] ? `${REGION[e.region]!.name} (${REGION[e.region]!.biomes.join(', ')})` : e.region}`)] : []), ...(e.foes ? [c(FOES, `Foes ${pct(e.foes)}`)] : []), ...(e.startHp != null ? [c('❤️', `Start HP ${pct(e.startHp - 1)}`)] : []), ...(e.rewards ? [c('🎁', `Rewards ${pct(e.rewards)}`)] : []), ...(e.gold ? [c(RESOURCE_GLYPH.gold, `Gold ${pct(e.gold)}`)] : []), wk];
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
  // D-1103 point 1621: a fixed event (its picture's name starts KE-) keeps the chips of its condition or gift
  // D-1103 point 1540: a list event may spawn several conditions (a group's work on each of its buildings): a chip each, the weeks once
  if (p.pic && !p.pic.startsWith('KE-')) { const gave = gaveChips(p), live = (s.events?.conds ?? []).filter(c => p.conds?.includes(c.id) && c.week === p.week);
    const all = live.flatMap(c => { const d = CONDITIONS[c.id]; return d ? chipsOf(s, d.effect, c.to - c.week + 1, p) : []; }); return [...gave, ...all.filter(c => c.icon !== '📅'), ...all.filter(c => c.icon === '📅').slice(0, 1)]; }
  const cd = condOf(p); return chipsOf(s, cd?.effect, cd?.weeks ?? 1, p);
};
/**
 * D-1103 point 1558 (the designer: "event effect should be images, e.g., +129 [herbs] etc"): a list event's effect rows as chips: each
 * good it gave or took its picture and the amount ("+129" by the Herbs), gold its coin and the amount, any other row its words.
 */
export function gaveChips(p: PostedEvent): EventChip[] {
  const tone = (t: string): EventChip['tone'] => (/^[−-]|^lost\b/.test(t) ? 'bad' : /^\+|^free\b/.test(t) ? 'good' : p.good === false ? 'bad' : 'good');
  return (p.gaves ?? []).flatMap(line => {
    const stores = /^(.+) \(the stores\)$/.exec(line);
    if (stores) return stores[1]!.split(', ').map(part => {
      const m = /^([+−-][\d.]+) (.+)$/.exec(part);
      return m && GOODS[m[2]!] ? { icon: goodGlyph(m[2]!), good: m[2]!, text: m[1]!, tone: tone(m[1]!) } : { icon: '📦', text: part, tone: tone(part) };
    });
    const gold = /^([+−-]\d+) gold\b(.*)$/.exec(line);
    if (gold) return [{ icon: RESOURCE_GLYPH.gold, text: `${gold[1]}${gold[2] ? gold[2] : ''}`, tone: tone(gold[1]!) }];
    return [{ icon: tone(line) === 'bad' ? '⚠️' : '🎁', text: line.charAt(0).toUpperCase() + line.slice(1), tone: tone(line) }];
  });
}
/** D-1187: a condition's effect as chips, `weeks` the weeks it has left (the paper's This week; a coming event's its length). */
export const effectChips = (s: GameState, e: CondEffect, weeks: number, good: boolean): EventChip[] => chipsOf(s, e, weeks, { id: '', good } as PostedEvent);

/** The headlines as plain text lines, for the text UI and logs. */
export function bannerLines(s: GameState): string[] {
  return eventBanner(s).flatMap(b => [`[${b.tag}] ${b.title}: ${b.flavor}`, ...b.effects.map(x => `  ${x}`)]);
}

/** The titles of this week's director and milestone events (the report and the history line). */
export const eventTitles = (s: GameState): string[] => activeDefs(s).map(d => d.title);

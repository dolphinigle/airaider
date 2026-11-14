// engine/events/banner.ts: the start-of-week banner (D-0406 "Presentation"), one entry per event in force, for both UIs:
// tag, title, flavour line, effect lines (the plain numbers) and the target to highlight. D-0597 (designer: "remove the
// \"answer: ...\" on the events"): no advice lines; the effects and the target say enough.
// Pure reads of the state, recomputed each time.

import { P } from '../params';
import { BUILDINGS, NEED_BUILDING, NEED_GLYPH, RESOURCE_GLYPH, goodGlyph } from '../data';
import type { GameState } from '../types';
import { servedItems, unlockedGoods } from '../base';
import { EVENT_BY_ID, type EventDef } from './data';
import { activeDefs } from './read';

export interface EventBanner {
  id: string;
  tag: 'GOOD' | 'BAD';
  title: string;
  flavor: string;
  effects: string[];
  target: { building?: string; need?: string; goods?: string[]; screen?: 'market' | 'unknowns' | 'board' | 'stock' };
  /** The effects as icon chips for the GUI ('⚔️ Foes +25%', '🌾 Farm +10%', '🍺 ×2 use', '📅 1 wk'), from the same event data as `effects`. */
  chips: EventChip[];
}

export interface EventChip { icon: string; text: string; tone: 'good' | 'bad' }

const r1 = (x: number): string => String(Math.round(x * 10) / 10);
const pct = (x: number): string => `${Math.round(Math.abs(x) * 100)}%`;
const sign = (x: number): string => (x < 0 ? '−' : '+');

function lines(s: GameState, d: EventDef, note?: string): Pick<EventBanner, 'effects' | 'target'> {
  const E = P.events, e = d.effect;
  switch (e.kind) {
    case 'output': {
      const b = s.base.buildings[e.building], made = b ? unlockedGoods(s, b) : BUILDINGS[e.building]?.base.goods ?? [];
      const f = 1 + e.dir * E[e.tier], was = s.base.output[e.building] ?? 0;
      const eff = [`${e.building} goods output ${sign(e.dir)}${pct(e.dir * E[e.tier])} this week${was > 0 ? ` (about ${r1(was)} WP of work a week becomes ${r1(was * f)})` : ''}. The work itself, and any craft, is not changed.`];
      return { effects: eff, target: { building: e.building, goods: made, screen: 'stock' } };
    }
    case 'drain': {
      const goods = [...new Set(servedItems(s, e.need).flatMap(i => i.goods))], bd = NEED_BUILDING[e.need as keyof typeof NEED_BUILDING] ?? '';
      return {
        effects: [`${e.need}: every unit draws ×${E.drainMult} of its basket this week.`],
        target: { need: e.need, building: bd, goods, screen: 'stock' },
      };
    }
    case 'free': {
      const goods = [...new Set(servedItems(s, e.need).flatMap(i => i.goods))], bd = NEED_BUILDING[e.need as keyof typeof NEED_BUILDING] ?? '';
      return {
        effects: [`${e.need} is met free this week: every item of it is switched on and nothing is drawn from the stock. Your own toggles return next week.`],
        target: { need: e.need, building: bd, goods, screen: 'stock' },
      };
    }
    case 'freeRecruit': case 'freeUnknown': return { effects: [note ?? 'A free Unknown arrives.'], target: { screen: 'unknowns' } };
    case 'caravan': return { effects: [note ?? 'A free recruit Stranger arrives.'], target: { screen: 'unknowns' } };
    case 'freeGoods': return { effects: [note ?? 'A free bundle of goods arrives.'], target: { screen: 'stock' } };
    case 'foulWeather': case 'bloodMoon': case 'dreadFog': {
      const effect = e.kind === 'foulWeather' ? `Quest foes +${pct(E.foulWeather)} stronger this week (the board and its odds already count it).`
        : e.kind === 'bloodMoon' ? `Quest foes +${pct(E.bloodMoon)} stronger and ${E.bloodMoonExtraFoes} extra foe in every fight this week (the board and its odds already count it).`
        : `The squad starts every quest at ${pct(E.dreadFogHp)} of its HP this week (the odds already count it).`;
      return {
        effects: [effect],
        target: { screen: 'board' },
      };
    }
    case 'omens': {
      return { effects: [`Quest gold +${pct(E.omensGold)} this week (the board shows it).`], target: { screen: 'board' } };
    }
    case 'hero': return { effects: [`Quest foes ${pct(E.heroFoes)} weaker this week (the board and its odds already count it).`], target: { screen: 'board' } };
    case 'washedRoad': {
      const n = s.quest.market.length;
      return {
        effects: [`The Market holds ${r1(E.washedRoadKeep * 100)}% of its stock (${n} wares this week) and no premium Unknowns. Selling works as always.`],
        target: { screen: 'market' },
      };
    }
    case 'merchant': return { effects: [`A one-week stall stands${s.base.buildings.Market ? ' and sells everything without a Trader' : ' (no Market needed)'}.`], target: { screen: 'market' } };
    case 'quietRoad': return {
      effects: ['No Strangers come to the Inn this week.'],
      target: { building: 'Inn' },
    };
    case 'surgeon': return {
      effects: [`The Infirmary heals ×${E.surgeonMult} this week.`],
      target: { building: 'Infirmary' },
    };
  }
}

/** A lasting event's length (every event in force ends with the week). */
const WEEK_CHIP = (tone: EventChip['tone']): EventChip => ({ icon: '📅', text: '1 wk', tone });
const FOES = '⚔️', MARKET = '🛒', UNKNOWN = '🎟️';

/**
 * The banner's chips: each effect as an icon and a short signed number, read from the same event data and params as `lines`.
 * A one-shot gift (an Unknown, a recruit, a bundle of goods) has its count and no week chip; a lasting effect ends with "1 wk".
 */
function chips(s: GameState, d: EventDef, note?: string): EventChip[] {
  const E = P.events, e = d.effect, tone: EventChip['tone'] = d.good ? 'good' : 'bad';
  const c = (icon: string, text: string, t: EventChip['tone'] = tone): EventChip => ({ icon, text, tone: t });
  const last = (...xs: EventChip[]): EventChip[] => [...xs, WEEK_CHIP(tone)];
  switch (e.kind) {
    case 'output': {
      const b = s.base.buildings[e.building], made = b ? unlockedGoods(s, b) : BUILDINGS[e.building]?.base.goods ?? [];
      return last(c(made[0] ? goodGlyph(made[0]) : RESOURCE_GLYPH.work, `${e.building} ${sign(e.dir)}${pct(E[e.tier])}`));
    }
    case 'drain': return last(c(NEED_GLYPH[e.need] ?? '📦', `×${r1(E.drainMult)} use`));
    case 'free': return last(c(NEED_GLYPH[e.need] ?? '📦', 'Free'));
    case 'freeRecruit': { const n = d.times ?? 1; return [c(UNKNOWN, `+${n} recruit${n === 1 ? '' : 's'}`)]; }
    case 'caravan': return [c(UNKNOWN, `+${E.caravanTickets} recruit`)];
    case 'freeUnknown': return [c(UNKNOWN, '+1 Unknown')];
    case 'freeGoods': {
      const m = /^(\d+) (.+) added to the stock\.$/.exec(note ?? ''); // the note dealNow wrote: "<qty> <good> added to the stock."
      return [m ? c(goodGlyph(m[2]!), `+${m[1]} ${m[2]}`) : c('📦', '+goods')];
    }
    case 'foulWeather': return last(c(FOES, `Foes +${pct(E.foulWeather)}`));
    case 'bloodMoon': return last(c(FOES, `Foes +${pct(E.bloodMoon)}`), c(FOES, `+${E.bloodMoonExtraFoes} foe a fight`));
    case 'dreadFog': return last(c('❤️', `Start HP −${pct(1 - E.dreadFogHp)}`));
    case 'omens': return last(c(RESOURCE_GLYPH.gold, `Quest gold +${pct(E.omensGold)}`));
    case 'hero': return last(c(FOES, `Foes ${sign(E.heroFoes)}${pct(E.heroFoes)}`));
    case 'washedRoad': return last(c(MARKET, `Wares −${pct(1 - E.washedRoadKeep)}`), c(UNKNOWN, 'No premium'));
    case 'merchant': return last(c(MARKET, 'Full stall, no Trader'));
    case 'quietRoad': return last(c('🧑', 'Inn: 0 Strangers'));
    case 'surgeon': return last(c('🩺', `Healing ×${r1(E.surgeonMult)}`));
  }
}

/** This week's banner entries (empty when no event is in force). Fixed order: the events as dealt. */
export function eventBanner(s: GameState): EventBanner[] {
  return (s.events?.active ?? []).flatMap(a => {
    const d = EVENT_BY_ID[a.id];
    return d ? [{ id: d.id, tag: d.good ? 'GOOD' as const : 'BAD' as const, title: d.title, flavor: d.flavor, ...lines(s, d, a.note), chips: chips(s, d, a.note) }] : [];
  });
}

/** The banner as plain text lines, for the text UI and logs. */
export function bannerLines(s: GameState): string[] {
  return eventBanner(s).flatMap(b => [`[${b.tag}] ${b.title}: ${b.flavor}`, ...b.effects.map(x => `  ${x}`)]);
}

/** The titles of this week's events (the report and the history line). */
export const eventTitles = (s: GameState): string[] => activeDefs(s).map(d => d.title);

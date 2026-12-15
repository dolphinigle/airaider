// engine/events/raids.ts: D-1103 point 1594 (the designer: "raiders by the gate should be an event, with its own image. it should have
// LOTS of variations depending on which enemy raids your fort. only neutral enemies with no weakness can raid your fort. i want about 20-30
// events for this, eg say theres 6 factions eligible, then 5 each"). A raid's raiders are one of the foe types with no Resist and no Weak
// (data/foes.json: Bandits, Slavers, Soldiers, Tribesmen, Beasts; Unknown is dealt a pair each quest, so it is out), picked by hash of the
// seed and the week (each equally likely; Claude's). Its headline is one of its raiders' five raid events (data/raid-events.json, E-0534):
// the take's title and picture (the castless take rule, point 1586), its own news line (point 1598), the
// card's stakes, and a Why line naming what drew the raid. These events are never dealt by the weekly list (they are not in the list).

import type { GameState } from '../types';
import { P } from '../params';
import { hash, hashPick } from '../util';
import { FACTIONS, favour } from '../factions';
import { pickTake } from './list/fire';
import type { ListEvent } from './list/when';
import RAID_JSON from '../data/raid-events.json';

export interface RaidEvent { id: string; raiders: string; tone: string; ai: string; news: string[]; texts: { t: string; l: string }[]; takes: ListEvent['takes'] }
export const RAID_EVENTS: readonly RaidEvent[] = RAID_JSON as unknown as RaidEvent[];
/** The raiders a raid can bring, in foes.json order. */
export const RAIDERS: readonly string[] = ['Bandits', 'Slavers', 'Soldiers', 'Tribesmen', 'Beasts'];
/** The raiders as the card and the paper name them. */
export const RAIDER_WORDS: Readonly<Record<string, { title: string; who: string }>> = {
  Bandits: { title: 'Bandits', who: 'Bandits' },
  Slavers: { title: 'Slavers', who: 'Slavers' },
  Soldiers: { title: 'Rogue soldiers', who: 'Rogue soldiers' },
  Tribesmen: { title: 'Tribal raiders', who: 'Tribal warriors' },
  Beasts: { title: 'Wild beasts', who: 'Wild beasts' },
};

/** This week's raiders (a hash of the seed and the week: no dice drawn, so no other roll moves). */
export const raidersFor = (s: GameState): string => hashPick(`${s.seed}:raiders:${s.week}`, RAIDERS);

/** What drew the raid, as the paper's Why line: the fort's Prestige (the raid clock's held, D-1153), or a faction below 0 favour. */
export function raidWhy(s: GameState): string {
  const held = Math.max(s.base.prestige.held, s.base.prestige.homeHeld ?? 0);
  if (held >= P.threats.raidFromHeld) return `the fort's Prestige (◆ ${Math.round(held)}) draws raiders`;
  const f = FACTIONS.find(x => favour(s, x.id) < 0);
  return f ? `${f.name}'s favour below 0` : '';
}

/** The raid's headline: one of its raiders' events (by hash), the take (point 1586's castless rule), and that take's title, news line and picture
 *  (D-1103 point 1598: the line was dealt apart from the title, so "Honey Thieves" could head the line on the barrels). */
export function raidHeadline(s: GameState, raiders: string): { id: string; title: string; news: string; pic: string; why: string } {
  const xs = RAID_EVENTS.filter(e => e.raiders === raiders), e = xs[hash(`${s.seed}:raid:${raiders}:${s.week}`) % xs.length]!;
  const k = pickTake(s, e as unknown as ListEvent, {});
  return { id: e.id, title: e.texts[k]?.t ?? e.texts[0]!.t, news: e.news[k] ?? e.news[0]!, pic: `${e.id}-t${k + 1}`, why: raidWhy(s) };
}

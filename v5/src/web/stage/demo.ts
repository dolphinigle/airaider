// The stage's scripted demo (D-1115), no AI: three rooms of one LOCATION walked through, a curio check that opens, one that holds, and a
// short fight (one merc, two foes, their effects reads: a sweep, a cast, a hit, a kill). The dev page plays it; tests check its picks.
import { locationOf, type Location } from '../../engine/data/locations';
import { foeSheet, mercSheet } from './assets';
import type { StageBeat } from './stage';

export const DEMO_LOC = locationOf('Wilderness', 'Cultists')!;
export const DEMO_MERC = mercSheet('dragonkin-man/two-handed-graceful'), DEMO_FOE = foeSheet('cultists');

/** The demo's rooms and curios, picked from the LOCATION's data: an outdoor and a sheltered curio room, then an indoor fight room. */
export function demoPlan(loc: Location): { rooms: string[]; curios: string[] } {
  const pick = (cover: string, host: string): Location['rooms'][number] => loc.rooms.find((r) => r.cover === cover && r.hosts.includes(host as never)) ?? loc.rooms.find((r) => r.hosts.includes(host as never))!;
  const r1 = pick('outdoor', 'curio'), r2 = pick('sheltered', 'curio'), r3 = loc.rooms.find((r) => r.cover === 'indoor' && r.hosts.includes('fight')) ?? pick('outdoor', 'fight');
  const curioIn = (r: Location['rooms'][number], not?: string): string => (loc.curios.find((c) => r.curioTypes.includes(c.type) && c.slug !== not) ?? loc.curios[0]!).slug;
  const c1 = curioIn(r1), c2 = curioIn(r2, c1);
  return { rooms: [r1.slug, r2.slug, r3.slug], curios: [c1, c2] };
}
export function demoBeats(loc: Location): StageBeat[] {
  const { rooms: [r1, r2, r3], curios: [c1, c2] } = demoPlan(loc);
  return [
    { t: 'room', room: r1! }, { t: 'remove', ids: ['m1', 'f1', 'f2'] }, { t: 'curio', curio: null },
    { t: 'spawn', actors: [{ id: 'm1', side: 'squad', sheet: DEMO_MERC, hp: 60, max: 60 }], enter: 'walk' },
    { t: 'curio', curio: c1! }, { t: 'say', actor: 'm1', text: 'Something in there. Let me look.', ms: 1600, wait: true },
    { t: 'check', actor: 'm1', pass: true, impact: 'wood' }, { t: 'wait', ms: 500 },
    { t: 'walk', room: r2! }, { t: 'curio', curio: c2! },
    { t: 'check', actor: 'm1', pass: false, impact: 'rock', word: 'it holds' }, { t: 'wait', ms: 400 },
    { t: 'walk', room: r3! },
    { t: 'spawn', actors: [{ id: 'f1', side: 'foe', sheet: DEMO_FOE, hp: 40, max: 40 }, { id: 'f2', side: 'foe', sheet: DEMO_FOE, hp: 40, max: 40 }], enter: 'walk' },
    { t: 'wait', ms: 300 },
    { t: 'attack', actor: 'm1', hits: [{ target: 'f1', dmg: 14, hp: 26 }], el: 'Physical' },                               // a sweep and a hit
    { t: 'attack', actor: 'f2', kind: 'cast', hits: [{ target: 'm1', dmg: 9, hp: 51 }], el: 'Chaos', applies: 'weaken', ability: 'Hex' }, // a cast
    { t: 'attack', actor: 'f1', hits: [{ target: 'm1', dmg: 6, hp: 45 }], el: 'Physical', outcome: 'normal' },
    { t: 'status', actor: 'm1', set: { glow: 'Fire' } },                                                                    // the blade takes fire (the item glow)
    { t: 'attack', actor: 'm1', hits: [{ target: 'f1', dmg: 31, hp: 0, kill: true }], el: 'Fire', outcome: 'crit', weight: 'heavy' }, // a kill
    { t: 'attack', actor: 'm1', hits: [{ target: 'f2', dmg: 44, hp: 0, kill: true }], el: 'Physical', outcome: 'weak' },
    { t: 'status', actor: 'm1', set: { weak: false, glow: null } },
    { t: 'say', actor: 'm1', text: "That's the lot.", ms: 1500, wait: true }, { t: 'wait', ms: 800 },
  ];
}

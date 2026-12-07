// D-1103 point 1155 (the designer: "for quest dialogue also allow mercs to comment if someone took multiple enemies in one hit, or if
// their ward absorbed damage on their behalf, etc (engine should feed a random one to the ai or somethig based on how the battle went.
// basically better commentary)"): a fight's one notable moment, read off the fight's events, so the lines after it and the way home
// can speak of something that really happened in it. Every moment the fight had is a candidate with a weight (the bigger, the more
// likely); one is dealt by hash (no rng drawn). Flavor only (D-0467): no rule reads it.

import { P } from '../params';
import type { FightEvent, FightResult, Moment, MomentKind } from '../types';
import { hash } from '../util';
import { abilityOf } from '../fight/abilities';

/** how likely each kind is dealt against the others the fight had (Claude's: the designer's two examples weigh most) */
const WEIGHT: Record<MomentKind, number> = { felled: 6, ward: 6, save: 5, last: 4, crit: 3, streak: 3, sweep: 2, dot: 2, blow: 1, brink: 6, foecrit: 2 };

/** Every moment a won fight had (the widest sweep, the biggest ward, ... one of each kind), from its events; a lost fight has none
 *  (its lines are the fall and the pull-back, and what a merc did there was undone). A move is named when the merc's ability has its
 *  own name (the abilities call's or the player's), never the engine's generic one ("Area Attack"). */
export function moments(res: Pick<FightResult, 'events' | 'won'> & { mercs: readonly { id: string; downed: boolean; hp?: number }[] }, boss?: string): Moment[] {
  const M = P.ai.moments, ev = res.events, start = ev.find((e): e is Extract<FightEvent, { t: 'fightStart' }> => e.t === 'fightStart');
  if (!start || !res.won) return [];
  const own = (id: string, move: string): { move?: string } => { const u = start.units.find(x => x.id === id); return u && move !== abilityOf(u.ability).name ? { move } : {}; };
  const standing = new Set(res.mercs.filter(m => !m.downed).map(m => m.id));
  const merc = new Set(start.units.filter(u => u.side === 'merc').map(u => u.id)), foes = start.units.filter(u => u.side === 'foe').map(u => u.id);
  const max: Record<string, number> = Object.fromEntries(start.units.map(u => [u.id, Math.max(1, u.maxHp)]));
  const hp: Record<string, number> = Object.fromEntries(start.units.map(u => [u.id, u.hp]));
  const wardBy: Record<string, string> = {}, warded: Record<string, number> = {}, kills: Record<string, number> = {}, down = new Set<string>();
  const out: Moment[] = [], best = (m: Moment, size: number): void => { const i = out.findIndex(x => x.kind === m.kind); if (i < 0) out.push({ ...m, size }); else if (size > out[i]!.size!) out[i] = { ...m, size }; };
  for (const e of ev) {
    if (e.t === 'act') {
      const felled = e.hits.filter(h => h.down && h.to !== e.unit && !merc.has(h.to));
      if (merc.has(e.unit)) {
        const struck = e.hits.filter(h => !merc.has(h.to) && h.amount > 0).length;
        if (felled.length >= 2) best({ kind: 'felled', unit: e.unit, n: felled.length, ...own(e.unit, e.move) }, felled.length);
        else if (struck >= 2) best({ kind: 'sweep', unit: e.unit, n: struck, ...own(e.unit, e.move) }, struck);
        // point 1162 (the designer: "also about enemy crit and self crit"): any crit of a merc's, a felling one (the boss's most) the bigger
        for (const h of e.hits) if (!merc.has(h.to) && h.amount > 0 && (h.crit || h.tags.includes('crit')))
          best({ kind: 'crit', unit: e.unit, ...(h.to === boss ? { boss: true } : {}), ...(h.down ? { fell: true } : {}) }, (h.down ? 2 : 1) + (h.to === boss ? 1 : 0));
        for (const h of felled) {
          kills[e.unit] = (kills[e.unit] ?? 0) + 1; down.add(h.to);
          if (down.size === foes.length && h.to !== boss && hp[e.unit]! / max[e.unit]! < M.low) best({ kind: 'last', unit: e.unit }, 1); // the boss's last blow is its killer's fact
        }
        for (const h of e.help) {
          if (h.kind === 'ward' && h.to !== e.unit) wardBy[h.to] = e.unit;
          if (h.kind === 'heal' && h.to !== e.unit && hp[h.to]! / max[h.to]! < M.low && h.amount >= M.heal * max[h.to]!) best({ kind: 'save', unit: e.unit, to: h.to }, h.amount / max[h.to]!);
        }
      } else for (const h of e.hits) if (merc.has(h.to)) {
        // a foe's hit on a merc: a ward another merc gave took part of it (the sim's tag "ward −N"); one blow took a big share and they stood
        const w = h.tags.find(t => t.startsWith('ward ')), by = wardBy[h.to];
        if (w && by) { const k = `${by}>${h.to}`; warded[k] = (warded[k] ?? 0) + Number(w.slice(5).replace('−', '')); delete wardBy[h.to]; }
        if (!h.down && standing.has(h.to) && !h.tags.includes('thorns') && h.amount >= M.blow * max[h.to]!) best({ kind: 'blow', unit: h.to }, h.amount / max[h.to]!);
        if (!h.down && standing.has(h.to) && (h.crit || h.tags.includes('crit'))) best({ kind: 'foecrit', unit: h.to }, h.amount / max[h.to]!); // point 1162: a foe's crit taken and stood
      }
      for (const h of e.hits) hp[h.to] = h.hp;
      for (const h of e.help) if (h.kind === 'heal') hp[h.to] = h.hp;
    } else if (e.t === 'hurt') {
      hp[e.unit] = e.hp;
      if (e.downBy && merc.has(e.downBy)) {
        kills[e.downBy] = (kills[e.downBy] ?? 0) + 1; down.add(e.unit);
        const type = (start.units.find(u => u.id === e.downBy)?.type ?? 'Physical');
        best({ kind: 'dot', unit: e.downBy, type }, 1);
      }
    } else if (e.t === 'heal') hp[e.unit] = e.hp;
    else if (e.t === 'down' && e.side === 'foe') down.add(e.unit);
  }
  for (const [k, amt] of Object.entries(warded)) { const [by, to] = k.split('>') as [string, string]; if (amt >= M.ward * max[to]!) best({ kind: 'ward', unit: by, to }, amt / max[to]!); }
  for (const [u, n] of Object.entries(kills)) if (n >= M.streak) best({ kind: 'streak', unit: u, n }, n);
  // point 1162 (the designer: "also add a win where someone health is under 5%"): a merc standing at the end on almost nothing
  for (const m of res.mercs) { const h = m.hp ?? hp[m.id] ?? 0; if (!m.downed && h > 0 && h / (max[m.id] ?? 1) < M.brink) best({ kind: 'brink', unit: m.id }, 1 - h / (max[m.id] ?? 1)); }
  return out;
}

/** The one moment a fight's lines may speak of: dealt by hash of `key` among the fight's moments, weighted by kind. */
export function dealMoment(all: readonly Moment[], key: string): Moment | undefined {
  const w = (m: Moment): number => (m.kind === 'crit' && !m.fell ? 2 : WEIGHT[m.kind]); // point 1162: a crit that felled nothing is common (a third of fights)
  const total = all.reduce((a, m) => a + w(m), 0);
  if (!total) return undefined;
  let r = hash(key) % total;
  for (const m of all) { r -= w(m); if (r < 0) { const { size: _, ...x } = m; return x; } }
  return undefined;
}

/** a merc's damage type as the lasting harm it leaves on a foe ("Saelwen's lingering curse"; E-0468: "left withering, died of it" was said back word for word) */
const DOT_WORD: Record<string, string> = { Physical: 'deep cuts', Fire: 'flames', Frost: 'frost', Lightning: 'lightning', Chaos: 'curse', Spirit: 'holy fire' };

/** a count in words (the model never sees a digit, D-0278) */
const count = (k: number): string => ['no', 'one', 'two', 'three', 'four', 'five', 'six'][k] ?? 'many';

/** A moment as a plain fact for the departure call (no numbers: counts in words); `n` names a merc as the squad calls it. */
export function momentWords(m: Moment, n: (id: string) => string, boss = 'the boss'): string {
  const a = n(m.unit), b = m.to ? n(m.to) : '';
  switch (m.kind) {
    case 'felled': return `${a} struck down ${count(m.n ?? 2)} foes with one blow${m.move ? ` (${a}'s ${m.move})` : ''}`;
    case 'sweep': return `${a} hit ${count(m.n ?? 2)} foes with one blow${m.move ? ` (${a}'s ${m.move})` : ''}`;
    case 'ward': return `${a} shielded ${b} from a blow`; // E-0468 cold read: "ward" read as a person in someone's care
    case 'save': return `${a} healed ${b} just as ${b} was about to fall`;
    case 'crit': return m.fell ? `${a} struck ${m.boss ? `the boss, ${boss},` : 'a foe'} down with one perfect blow` : `${a} landed a perfect blow on ${m.boss ? `the boss, ${boss}` : 'a foe'}`;
    case 'streak': return `${a} struck down ${count(m.n ?? 3)} foes in that fight`;
    case 'dot': return `${a}'s lingering ${DOT_WORD[m.type ?? 'Physical'] ?? 'deep cuts'} finished off a foe`;
    case 'last': return `${a}, badly hurt, struck down the last foe`;
    case 'blow': return `one huge blow nearly felled ${a}, and ${a} kept fighting`;
    case 'foecrit': return `a foe landed a perfect blow on ${a}, and ${a} kept fighting`;
    case 'brink': return `${a} won that fight with almost no strength left`;
  }
}

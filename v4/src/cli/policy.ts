// The 'auto' policy. Fights read only choices() (ARCHITECTURE.md); campaign screens also read the state the screen shows,
// the way a player reads the roster and the board. Pure, so the smoke tests use it too.

import { able, actionOf, beds, busy, findQuest, shortHanded } from '../engine/index';
import type { Campaign, Choice, GameState, Unit } from '../engine/types';

const avg = (r?: [number, number]): number => (r ? (r[0] + r[1]) / 2 : 0);

/** expected value of a choice from its preview: damage on every target, then heals, then bad statuses landing */
export function score(c: Choice): number {
  const p = c.preview;
  if (c.cmd.t === 'retreat') return -1e9;
  if (c.cmd.t === 'swap') return -2;
  if (c.cmd.t === 'pass') return -1;
  if (c.cmd.t !== 'ability' || !p) return 0;
  let v = 0;
  if (p.dmgBy) for (const r of Object.values(p.dmgBy)) v += avg(r);
  else v += avg(p.dmg);
  v += 0.5 * avg(p.heal);
  for (const l of p.land ?? []) v += (l.what === 'stun' ? 6 : 2) * l.pct;
  return v;
}

/** a reasonable damaging pick; at a fight's end: carry on with the same squad, else a fresh one */
export function autoPick(cs: Choice[]): Choice | undefined {
  if (!cs.length) return undefined;
  if (cs.every(c => c.cmd.t === 'newFight')) return cs.find(c => c.id === 'next') ?? cs.find(c => c.id === 'new') ?? cs[0];
  // campaign screens: level up, take the first quest, fill the squad, go on, carry on
  const camp = cs.find(c => c.cmd.t === 'levelUp') ?? ['go', 'fill', 'ok', 'done', 'q1', 'q2', 'q3', 'qR', 'skip'].map(id => cs.find(c => c.id === id)).find(Boolean);
  if (camp && !cs.some(c => c.cmd.t === 'ability')) return camp;
  return cs.reduce((a, b) => (score(b) > score(a) ? b : a));
}

// ------------------------------------------------------------ campaign weeks

/** what the campaign policy remembers between picks: buildings visited this shop phase, actions taken on the open screen */
export interface AutoMem { week: number; phase: string; visited: string[]; onScreen: number; upgraded: boolean }
export const newMem = (): AutoMem => ({ week: 0, phase: '', visited: [], onScreen: 0, upgraded: false });

const SHOP_ROUTE = ['train', 'prestige', 'shop', 'hall', 'forge', 'barracks', 'inf', 'tav', 'board', 'mine', 'done'];
const hpShare = (u: Unit): number => u.hp / Math.max(1, u.maxHp);
const living = (k: Campaign): Unit[] => k.roster.filter(u => !u.dead);
const priceIn = (c: Choice): number => Number(/(\d+) gold/.exec(c.label)?.[1] ?? 0);

/** a rough sensible player: take the richest quest the squad can handle, book the Infirmary and the Tavern for non-goers,
 *  retreat when a goer is near death, then level up, buy Prestige, hire to the beds, forge better kits, upgrade one building a week */
export function campaignPick(s: GameState, cs: Choice[], mem: AutoMem): Choice | undefined {
  if (!cs.length) return undefined;
  const by = (f: (c: Choice) => boolean): Choice | undefined => cs.find(f), id = (x: string): Choice | undefined => by(c => c.id === x);
  if (s.screen === 'fight' || !s.campaign) {
    const f = s.fight;
    const mercs = f ? Object.values(f.units).filter(u => u.side === 'merc' && !u.dead) : [];
    const danger = mercs.some(u => u.deathsDoor && u.injuries.length >= 2) || mercs.filter(u => u.deathsDoor).length >= 2;
    return (danger && by(c => c.cmd.t === 'retreat')) || autoPick(cs.filter(c => c.cmd.t !== 'retreat')) || cs[0];
  }
  const k = s.campaign;
  if (mem.week !== k.week || mem.phase !== k.phase) Object.assign(mem, newMem(), { week: k.week, phase: k.phase });
  switch (k.phase) {
    case 'week': {
      if (k.open) return id('back') ?? by(c => c.cmd.t === 'open' && c.cmd.place === null);
      const free = living(k).filter(u => able(u) && !busy(k, u)).sort((a, b) => b.level - a.level);
      let best: Choice | undefined, bestV = -Infinity;
      for (const c of cs) {
        if (c.cmd.t !== 'plan') continue;
        const q = findQuest(k, c.cmd.quest)!, top = free.slice(0, q.size);
        if (top.length < q.size) continue;
        const lv = top.reduce((a, u) => a + u.level, 0) / top.length, star = top.reduce((a, u) => a + (u.star ?? 1), 0) / top.length;
        const risk = (q.level - lv) + (q.star - Math.max(1.5, star)) * 0.75;
        if (risk > 1) continue;
        const v = q.value * (q.deed ? 1.5 : 1) - 40 * Math.max(0, risk);
        if (v > bestV) { bestV = v; best = c; }
      }
      return best ?? id('skip');
    }
    case 'prep': {
      const plan = k.plan!, q = findQuest(k, plan.quest!)!;
      if (plan.squad.length < q.size) return id('fill') ?? id('back');
      const resting = (c: Choice): Unit | undefined => {
        const u = c.cmd.t === 'setAction' ? k.roster.find(x => x.id === (c.cmd as { merc: string }).merc) : undefined;
        return u && actionOf(k, u) === 'rest' ? u : undefined;
      };
      const book = by(c => c.cmd.t === 'setAction' && c.cmd.action === 'tavern' && (resting(c)?.stress ?? 0) >= 80)
        ?? by(c => c.cmd.t === 'setAction' && c.cmd.action === 'infirmary' && !!resting(c))
        ?? by(c => c.cmd.t === 'setAction' && c.cmd.action === 'tavern' && (resting(c)?.stress ?? 0) >= 50);
      return book ?? id('go');
    }
    case 'quest': {
      const goers = (k.run?.squad ?? []).map(g => k.roster.find(u => u.id === g)!).filter(u => u && !u.dead);
      const low = goers.some(u => u.deathsDoor || hpShare(u) < 0.2) || goers.reduce((a, u) => a + hpShare(u), 0) / Math.max(1, goers.length) < 0.4;
      return (low && id('retreat')) || id('go');
    }
    case 'result':
      return id('ok');
    case 'shop': {
      if (!k.open) {
        const next = SHOP_ROUTE.find(x => !mem.visited.includes(x) && id(x))!;
        mem.visited.push(next); mem.onScreen = 0;
        return id(next) ?? id('done');
      }
      if (++mem.onScreen > 40) return id('back');
      const n = living(k).length, room = n < beds(k), short = shortHanded(k), spare = (c: Choice, keep: number): boolean => k.gold - priceIn(c) >= (short ? 0 : keep);
      const act = by(c => c.cmd.t === 'levelUp')
        ?? by(c => c.cmd.t === 'prestige')
        ?? by(c => c.cmd.t === 'pull' && (room || (k.tickets[c.cmd.ticket]?.kind === 'material')))
        ?? by(c => c.cmd.t === 'accept' && (k.pending?.find(p => p.id === (c.cmd as { pending: number }).pending)?.kind === 'material' || room) && spare(c, 20))
        ?? by(c => c.cmd.t === 'buy' && /recruit ticket ≥★ /.test(c.label) && n < Math.min(5, beds(k)) && !k.tickets.some(t => t.kind === 'recruit') && !(k.pending ?? []).some(p => p.kind === 'recruit') && spare(c, 40))
        ?? by(c => c.cmd.t === 'buy' && /material ticket/.test(c.label) && k.gold - priceIn(c) >= 150 && !(k.materials ?? []).length)
        ?? by(c => {
          if (c.cmd.t !== 'forge') return false;
          const made = Number(/into a Lv (\d+)/.exec(c.label)?.[1] ?? 0), worn = Number(/worn now Lv (\d+)/.exec(c.label)?.[1] ?? 0);
          return made > worn && k.gold - priceIn(c) >= 20;
        })
        ?? by(c => c.cmd.t === 'upgrade' && !mem.upgraded && (c.cmd.building === 'Barracks' ? n >= beds(k) - 1 : true) && k.gold - priceIn(c) >= 120);
      if (act?.cmd.t === 'upgrade') mem.upgraded = true;
      return act ?? id('back');
    }
  }
  return cs[0];
}

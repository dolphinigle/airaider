// engine/base/ladder: the Prestige ladder (D-0363, D-0364, D-0366, D-0367): the visible opening goal. Each rung is a Prestige HELD
// level; reaching it pays a one-time reward (a 3★ recruit Unknown first, then gold, wood and Unknowns between). Held is never
// accumulated and a rung is paid once (the claimed count only grows), so a fall in held takes nothing back. The numbers
// (spacing, quantities, stars) are the balancer's: P.prestige.ladder.

import { P } from '../params';
import type { GameEvent, GameState } from '../types';
import { newTicket } from '../roster';
import { tally } from '../util';

export interface Rung { index: number; at: number; kind: 'recruit' | 'captive' | 'gold' | 'wood'; amount: number; star: number; text: string }

/** Rung k (0 is the first): its Prestige level and its reward. */
export function rung(k: number): Rung {
  const L = P.prestige.ladder, at = Math.max(1, Math.round((L.first + L.linear * k + L.quad * k * k + (k > 0 ? L.afterFirst : 0)) / L.round) * L.round);
  const index = k;
  if (k === 0) return { index, at: L.first, kind: 'recruit', amount: 1, star: L.firstStar, text: `a ${L.firstStar}★ recruit Unknown` };
  const kind = L.cycle[(k - 1) % L.cycle.length]!;
  switch (kind) {
    case 'gold': { const n = L.gold[0] + L.gold[1] * k; return { index, at, kind, amount: n, star: 0, text: `${n} gold` }; }
    case 'wood': { const n = L.wood[0] + L.wood[1] * k; return { index, at, kind, amount: n, star: 0, text: `${n} wood` }; }
    case 'captive': return { index, at, kind, amount: 1, star: L.captiveStar, text: `a ${L.captiveStar}★ captive Unknown` };
    default: return { index, at, kind: 'recruit', amount: 1, star: L.recruitStar, text: `a ${L.recruitStar}★ recruit Unknown` };
  }
}

/** Rungs already paid (a save from before the ladder counts those at or under its held level as paid, silently). */
export function rungsPaid(s: GameState): number {
  const p = s.base.prestige;
  if (p.rungs == null) { let k = 0; while (rung(k).at <= p.held && k < 200) k++; return k; }
  return p.rungs;
}

/** The next rung and how far held is from it, for the top bar and the screens (both UIs read this). */
export function nextRung(s: GameState): { at: number; reward: string; held: number; left: number } {
  const r = rung(rungsPaid(s)), held = s.base.prestige.held;
  return { at: r.at, reward: r.text, held, left: Math.max(0, r.at - held) };
}

/** Step 3b, after the recount: pay every rung held now reaches (a big jump pays each rung it crosses, in order). */
export function claimRungs(s: GameState, ev: GameEvent[]): string[] {
  const p = s.base.prestige, lines: string[] = [];
  let k = rungsPaid(s);
  while (rung(k).at <= p.held && k < 200) {
    const r = rung(k);
    if (r.kind === 'gold') s.gold += r.amount;
    else if (r.kind === 'wood') s.stock.wood = (s.stock.wood ?? 0) + r.amount;
    else { s.roster.tickets.push(newTicket(s, r.kind, r.star, 1, 'prestige')); tally(s, 'unknown'); }
    const text = `Prestige ${r.at} reached: ${r.text}${r.kind === 'recruit' || r.kind === 'captive' ? ' (see Unknowns)' : ''}.`;
    lines.push(text);
    ev.push({ t: 'prestige', held: p.held, inUse: 0, milestone: true, text });
    k++;
  }
  p.rungs = k;
  return lines;
}

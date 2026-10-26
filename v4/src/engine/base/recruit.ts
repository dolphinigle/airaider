// Pulling tickets: a recruit at the Recruiting Hall, a material at the Mine (base.md, D-0126, D-0163, D-0216). The pull shows what came out;
// taking it is free (D-0270): hire the recruit or take the material, or let it go. A pulled one waits until the end of the next week; unpulled tickets keep (D-0163).

import type { RngState } from '../rng';
import type { Campaign, GameEvent, Pending, Unit } from '../types';
import type { Race } from '../data/mercgen';
import { newMerc, xpToNext } from '../campaign/career';
import { squadSize } from '../campaign/board';
import * as T from '../text';
import { materialRequest, recruitRequest } from '../text/ai';
import { rollMaterial, rollPullStep, nextId } from './gear';
import { beds } from './economy';

export const livingCount = (camp: Campaign): number => camp.roster.filter(u => !u.dead).length;
/** too few mercs left for a squad (working: the Merchant's lock-out rescue) */
export const shortHanded = (camp: Campaign): boolean => livingCount(camp) < squadSize(camp.tier);

/** spend a ticket: the recruit (mercgen at Lv 1, D-0163) or the material comes out; facts rolled at quest creation hold (D-0160) */
export function pull(r: RngState, camp: Campaign, index: number, ev: GameEvent[]): void {
  const t = camp.tickets.splice(index, 1)[0]!;
  const until = camp.week + 1;
  if (t.kind === 'recruit') {
    const star = Math.min(5, t.star + rollPullStep(r)); // the gacha: the floor or above (E-0013 C2)
    const f = t.facts;
    const taken = new Set(camp.roster.map(u => u.name)), snap = [...r] as RngState;
    const u: Unit = newMerc(r, `m${camp.nextMerc++}`, star, taken, {
      ...(f.race ? { race: f.race as Race } : {}), ...(f.gender ? { gender: f.gender as 'man' | 'woman' } : {}),
      ...(f.background ? { background: String(f.background) } : {}), ...(f.weapon ? { weapon: String(f.weapon) } : {}),
    });
    u.career!.line = T.recruitLine(r, u.career!.info.background, u.career!.info.race);
    const L = Math.max(1, t.level ?? 1); // D-0263: Lv 1 with the XP to reach the ticket's level; the Training Hall makes each level's picks (D-0252)
    for (let l = 1; l < L; l++) u.career!.xp += xpToNext(l);
    const p: Pending = { id: nextId(camp), kind: 'recruit', until, unit: u, star };
    const facts = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, String(v)]));
    recruitRequest(camp, u, { rng: snap, star, facts, found: t.generic ? null : t.line, fixed: false }); // step 4: name, description, image, skills (D-0114, D-0149)
    (camp.pending ??= []).push(p);
    ev.push({ t: 'info', text: `🎟 The ticket pulls ${u.name}, a ${'★'.repeat(Math.floor(star))}${star % 1 ? '½' : ''} ${u.career!.info.race} ${u.career!.info.background.toLowerCase()}${(t.level ?? 1) > 1 ? ` with the XP for Lv ${t.level} (level up at the Training Hall)` : ''}. ${u.career!.line} Hire free or pass (waits until the end of week ${until}).` });
    return;
  }
  const deal: string[] = [];
  const m = rollMaterial(r, camp, t, deal);
  materialRequest(camp, m.id, m.traits.length, deal, t.generic ? null : t.line); // step 4: the AI picks the traits and names it (D-0143)
  const p: Pending = { id: nextId(camp), kind: 'material', until, material: m, star: m.star };
  (camp.pending ??= []).push(p);
  ev.push({ t: 'info', text: `🎟 The ticket pulls ${m.name}: Lv ${m.level} ${'★'.repeat(Math.floor(m.star))}${m.star % 1 ? '½' : ''}, ${m.traits.join(', ')}. Take it free or let it go (waits until the end of week ${until}).` });
}

/** why the pending one can't be taken, or null */
export function acceptBlock(camp: Campaign, p: Pending): string | null {
  if (p.kind === 'recruit' && livingCount(camp) >= beds(camp)) return `the Barracks are full (${beds(camp)} beds)`;
  return null;
}

/** hire the recruit / take the material, free (D-0270) */
export function accept(camp: Campaign, id: number, ev: GameEvent[]): void {
  const list = camp.pending ?? [], i = list.findIndex(p => p.id === id), p = list[i]!;
  list.splice(i, 1);
  if (p.kind === 'recruit') {
    camp.roster.push(p.unit!);
    ev.push({ t: 'info', text: `🤝 ${p.unit!.name} joins the company.` });
  } else {
    (camp.materials ??= []).push(p.material!);
    ev.push({ t: 'info', text: `⛏ Took ${p.material!.name}. It waits at the Forge.` });
  }
}

export function dismiss(camp: Campaign, id: number, ev: GameEvent[]): void {
  const list = camp.pending ?? [], i = list.findIndex(p => p.id === id), p = list[i]!;
  list.splice(i, 1);
  ev.push({ t: 'info', text: p.kind === 'recruit' ? `${p.unit!.name} walks off.` : `${p.material!.name} is left behind.` });
}

/** at week end: pulled ones not taken by the end of their next week leave (D-0163) */
export function expirePending(camp: Campaign, ev: GameEvent[]): void {
  const keep: Pending[] = [];
  for (const p of camp.pending ?? []) {
    if (p.until >= camp.week) { keep.push(p); continue; }
    ev.push({ t: 'info', text: p.kind === 'recruit' ? `${p.unit!.name} got tired of waiting and left.` : `${p.material!.name} was sold to someone else.` });
  }
  camp.pending = keep;
}

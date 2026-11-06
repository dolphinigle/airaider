// Text view of the Artisans' Hall's Crafting desk (D-0403, D-0409). Reads state and the engine's read helpers only; no rules here.
// A plain working screen: tabs per wing (Pieces open at Build, the others locked until their upgrade), the week's client requests,
// the Materials shelf grouped by element, the Market's stall, the bench with its sums, and the labour queue.

import type { CraftGroup, CraftMat, GameState } from '../../engine/types';
import { JOBS } from '../../engine/data';
import {
  GROUPS, HALL, P, artisans, benchPicks, buyBlock, buyPrice, craftClosedReason, effLevelText, etaText, etaWeeks, evalBench, fillable, groupOf, groupedMats, labourNow, lockedGroups, marketOpen, matText,
  openGroups, orbBlock, queueEtas, queueWork, requestGate, requestOf, sellPrice, shelfCap, shelfOf, traitText,
} from '../../engine/index';
import { jobSkillOf } from '../../engine/base';
import { idNum } from '../../engine/util';
import { r1, type Render } from './common';

const num = (id: string): string => idNum(id);
const tierName = (t: number): string => 'I'.repeat(t);

/** Materials grouped by element (the engine's groupedMats: amount then star, D-0403 section 2), one line each. */
function grouped(mats: CraftMat[], group: CraftGroup, line: (m: CraftMat) => string): string[] {
  const out: string[] = [];
  for (const g of groupedMats(mats, group)) out.push(`  ${g.element} (${g.mats.length}):`, ...g.mats.map(line));
  return out;
}

const CRAFT: Render = s => {
  const b = s.base.buildings[HALL], c = s.craft;
  if (!b) return [craftClosedReason(s)];
  const closed = craftClosedReason(s);
  const crew = artisans(s).map(m => { const sk = jobSkillOf(m, JOBS[HALL]![0]!); return `${m.name} (${sk ?? '?'} ${sk ? effLevelText(m, sk) : ''})`; });
  const out = [
    `${HALL} T${b.tier}${b.eff < 1 ? ` eff ${Math.round(b.eff * 100)}%` : ''} · Artisans: ${crew.length ? crew.join(', ') : '(none: assign a unit with a craft skill to the Artisan Job)'} · labour this week about ${labourNow(s)} WP`,
    'Pick a request, put up to 3 Materials on the bench so each element sums exactly, then Craft it. The Artisans\' work points do the labour at End week (a craft carries over weeks if short); delivery pays gold.',
  ];
  if (closed) return [...out, closed];
  const groups = openGroups(s), tab = groups.includes(c.tab) ? c.tab : groups[0]!, def = groupOf(tab);
  out.push(`Tabs: ${GROUPS.map(g => (g.id === tab ? `[${g.id}]` : groups.includes(g.id) ? g.id : `${g.id} (locked: upgrade "${lockedGroups(s).find(l => l.group === g.id)?.node}")`)).join(' · ')}`);
  out.push(`${def.label} wing: ${def.makes}. Skills ${def.skills.join(', ')}; elements ${def.elements.join(', ')}. Orbs owned: ${c.orbs}.`);

  // requests
  const reqs = c.requests.filter(r => r.group === tab);
  out.push(`Client requests this week (${reqs.length}):`);
  for (const r of reqs) {
    const g = requestGate(s, r);
    const note = r.status === 'taken' ? 'QUEUED' : `${fillable(s, r) ? 'your shelf can fill it' : 'no exact set on the shelf'}${g.ok ? '' : `; gate: needs BASE ${r.skill} ${g.need} (best ${g.have})`}`;
    out.push(`  kq${num(r.id)}${r.id === c.bench.request ? ' *' : ''}  ${r.text} [${r.points} pts, Tier ${tierName(r.tier)}; ${note}]`);
  }

  // shelf
  const shelf = shelfOf(s, tab);
  out.push(`Materials shelf (${c.shelf.length}/${shelfCap(s)}; ${shelf.length} in ${tab}) - pick with kp<n>:`);
  out.push(...(shelf.length ? grouped(shelf, tab, m => `    #${num(m.id)} ${matText(m)}${c.bench.picks.includes(m.id) ? '  <- on the bench' : ''}`) : ['  (empty: buy at the Market or win quests)']));
  const traits = [...new Set(shelf.filter(m => m.trait).map(m => m.trait!))];
  if (traits.length) out.push(`  Traits: ${traits.map(n => `${n} (${traitText(tab, n)})`).join('; ')}`);
  if (c.shelf.some(m => !m.known)) out.push(`  ${c.shelf.filter(m => !m.known).length} unidentified: ki identifies them (no choice to make).`);

  // the Market's stall
  if (!marketOpen(s)) out.push('Market stall: build the Market to buy Materials and reroll orbs.');
  else {
    const stall = c.market.filter(o => o.mat.group === tab);
    out.push(`Market stall (${c.buys}/${P.craft.buyMax} bought; ${c.orbsForSale} reroll orbs at ${P.craft.orbPrice} gold, ko buys one${orbBlock(s) ? ` (${orbBlock(s)})` : ''}) - buy with kb<n>:`);
    out.push(...grouped(stall.map(o => o.mat), tab, m => { const block = buyBlock(s, { mat: m, price: buyPrice(m) }); return `    #${num(m.id)} ${matText(m)} - ${buyPrice(m)} gold${block ? ` (${block})` : ''}`; }));
  }

  // the bench
  const req = requestOf(s, c.bench.request);
  if (req && req.group === tab) {
    const picks = benchPicks(s), e = evalBench(s, req, picks);
    out.push(`Bench: ${req.type} for ${req.client} (${Object.entries(req.need).map(([k, n]) => `${k} ${e.sum[k] ?? 0}/${n}`).join(', ')}${Object.keys(e.sum).filter(k => !(k in req.need)).map(k => `, ${k} ${e.sum[k]}/0`).join('')})`);
    picks.forEach((m, i) => out.push(`  on the bench: #${num(m.id)} ${matText(m)}  effective ${stars(e.stars[i]!)}${c.orbs > 0 ? `   (kr${num(m.id)} rerolls its qualities)` : ''}`));
    for (let i = picks.length; i < P.craft.picks; i++) out.push('  (empty slot)');
    if (picks.length) out.push(`  Craftsmanship ${stars(e.craftsmanship)}${req.bonus ? ` · bonus ${req.bonus.q} average ${stars(e.qavg)} (needs ${stars(req.bonus.min)}): ${e.bonusMet ? 'met' : 'not met'}` : ''}${e.exact ? ` · pays ${e.pay} gold · ${e.labour} WP of labour, ${etaText(etaWeeks(s, e.labour))}` : ''}`);
    out.push(`  ${e.ok ? 'Ready: kf crafts it.' : e.why}`);
  } else out.push('Bench: pick a request (kq<n>).');

  // the queue
  const q = queueWork(s);
  out.push(`Craft queue (${c.queue.length}/${P.craft.queueMax}): ${q.wp} WP to go${q.weeks == null ? ' (no Artisan labour)' : q.weeks ? `, about ${q.weeks} week${q.weeks === 1 ? '' : 's'} at ${labourNow(s)} WP a week` : ''}`);
  const etas = queueEtas(s);
  c.queue.forEach((j, i) => out.push(`  ${j.type} for ${j.client}: ${r1(j.done)}/${j.labour} WP · Craftsmanship ${stars(j.craftsmanship)}${j.bonusMet ? ' + bonus' : ''} · pays ${j.pay} gold · ${etaText(etas[i]!)} (kx${num(j.id)} cancels)`));
  if (c.shelf.length >= shelfCap(s)) out.push(`The shelf is full: kv<n> sells a Material (about ${shelf[0] ? sellPrice(shelf[0]) : 0} gold for the first).`);
  return out;
};
const stars = (n: number): string => `★${r1(n)}`;

export const CRAFT_SCREENS: Partial<Record<GameState['screen']['name'], Render>> = { craft: CRAFT };

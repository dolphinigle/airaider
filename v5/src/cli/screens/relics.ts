// The Relic menu's text screen (D-1179; text-UI parity): every unit that can hold a relic and its relic, then the stock; with a unit
// picked (`rpu<n>`), the stock sorted by what each relic would give it; with a relic picked (`rpr<n>`, D-1237), its mods, the orbs that
// can work on it and the hunt. Reads only; the choices are the engine's (base relicChoices: rpu, rpr, rgv give, rtk take off, rsl sell,
// rid reveal; relicOrbChoices: ro<k> an orb, rh<n> a hunt). D-1103 point 994: minimal text, stars as symbols, no rarity words.

import type { Relic } from '../../engine/types';
import { P, RELIQUARY, holderOf, huntOrbs, isOrb, itemName, orbBlock, relicFor, relicForLine, relicHolders, relicLine, relicMenuState, relicOf, relicsFor, reliquaryE, starText, thrallRelicsOpen } from '../../engine/index';
import type { Render } from './common';

/** A relic's lore under its line, when the AI wrote one. */
const lore = (r: Relic, pad: string): string[] => (r.text ? [`${pad}"${r.text}"`] : []);

export const RELICS: Render = s => {
  const st = relicMenuState(s);
  if (!st.open) return [st.state];
  const e = reliquaryE(s), line = (r: Relic): string => `${r.name} ${relicLine(r, e)}`;
  const picked = s.screen.id ? s.roster.relics.find(r => r.id === s.screen.id) : undefined;
  if (picked) {
    const orbs = (s.inv?.stacks ?? []).filter(k => k.n > 0 && isOrb(k)), hunt = huntOrbs(s, picked).reduce((a, k) => a + k.n, 0);
    return [
      line(picked), ...lore(picked, '  '),
      `  ${holderOf(s, picked) ? `Held by ${holderOf(s, picked)!.name}` : 'In the stock'} · the ${RELIQUARY} ×${Math.round(e * 100) / 100}`,
      `  Orbs: ${orbs.length ? orbs.map(k => `${itemName(k)} ×${k.n}${orbBlock(k.kind as 'reroll' | 'exalt', k.star ?? 1, picked) ? ` (${orbBlock(k.kind as 'reroll' | 'exalt', k.star ?? 1, picked)})` : ''}`).join(', ') : 'none held'}`,
      `  Hunt (rh<n>): rerolls until a skill mod lands at ${starText(picked.star)} or more; ${hunt} reroll orb${hunt === 1 ? '' : 's'} can work on it`,
    ];
  }
  const unit = s.screen.id ? relicHolders(s).find(u => u.id === s.screen.id) : undefined;
  if (unit) {
    const own = relicOf(s, unit.id), list = relicsFor(s, unit);
    return [
      `Relics for ${unit.name} (${unit.thrall ? 'thrall' : 'merc'})`,
      `  Holds: ${own ? relicForLine(relicFor(s, unit, own)) : 'nothing'}`,
      list.length ? '  Give it one (best first; a relic given works from next week, rgv<n>):' : '  No other relic owned.',
      ...list.map((f, i) => `   ${String(i + 1).padStart(2)}. ${relicForLine(f)}${f.holder ? ` · held by ${f.holder.name}` : ''}`),
    ];
  }
  const units = relicHolders(s), stock = s.roster.relics.filter(r => !r.holder), tickets = s.roster.tickets.filter(t => t.kind === 'relic');
  const orbs = (s.inv?.stacks ?? []).filter(k => k.n > 0 && isOrb(k));
  return [
    st.state,
    `Units (${units.length}; rpu<n> picks one):`,
    ...units.map(u => { const r = relicOf(s, u.id); return `  ${u.name}: ${r ? relicForLine(relicFor(s, u, r)) : 'no relic'}`; }),
    ...(thrallRelicsOpen(s) || !s.roster.thralls.length ? [] : [`  Thralls hold a relic from the ${RELIQUARY}'s tier ${P.slots.thrallTier}.`]),
    `Stock (${stock.length}; rpr<n> picks a relic for orbs and the hunt):`,
    ...(stock.length ? stock.map(r => `  ${line(r)}`) : ['  (empty)']),
    ...(orbs.length ? [`Orbs: ${orbs.map(k => `${itemName(k)} ×${k.n}`).join(', ')}`] : []),
    ...(tickets.length ? [`Relic Unknowns (${tickets.length}; rid<n> reveals one):`, ...tickets.map(t => `  ${t.text}`)] : []),
  ];
};

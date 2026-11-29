// The Relic menu's text screen (D-1179; text-UI parity): every unit that can hold a relic with its wanted Type and its relic, then the
// stock; with a unit picked (`rpu<n>`), the stock sorted by the effect each relic would give it. Reads only; the choices are the engine's
// (base relicChoices: rpu pick, rgv give, rtk take off, rsl sell, rid reveal).

import type { GameState } from '../../engine/types';
import { P, RELIQUARY, leansText, relicFor, relicForLine, relicHolders, relicMenuState, relicOf, relicSummary, relicsFor, starText, thrallRelicsOpen } from '../../engine/index';
import type { Render } from './common';

export const RELICS: Render = s => {
  const st = relicMenuState(s);
  if (!st.open) return [st.state];
  const unit = s.screen.id ? relicHolders(s).find(u => u.id === s.screen.id) : undefined;
  if (unit) {
    const own = relicOf(s, unit.id), list = relicsFor(s, unit);
    return [
      `Relics for ${unit.name} (${unit.thrall ? 'thrall' : 'merc'}, wants ${unit.relicType}; another Type works at ${Math.round(P.slots.wrongType * 100)}%)`,
      `  Holds: ${own ? relicForLine(relicFor(s, unit, own)) : 'nothing'}`,
      list.length ? '  Give it one (best first; a relic given works from next week, rgv<n>):' : '  No other relic owned.',
      ...list.map((f, i) => `   ${String(i + 1).padStart(2)}. ${relicForLine(f)}${f.holder ? ` · held by ${f.holder.name}` : ' · in the stock'}`),
    ];
  }
  const units = relicHolders(s), stock = s.roster.relics.filter(r => !r.holder), tickets = s.roster.tickets.filter(t => t.kind === 'relic');
  return [
    st.state,
    `Units (${units.length}; pick one with rpu<n> to see its stock sorted by effect):`,
    ...units.map(u => { const r = relicOf(s, u.id); return `  ${u.name} (${u.thrall ? 'thrall' : 'merc'}, wants ${u.relicType}): ${r ? relicForLine(relicFor(s, u, r)) : 'no relic'}`; }),
    ...(thrallRelicsOpen(s) || !s.roster.thralls.length ? [] : [`  Thralls hold a relic from the ${RELIQUARY}'s tier ${P.slots.thrallTier}.`]),
    `Stock (${stock.length}):`,
    ...(stock.length ? stock.map(r => `  ${r.name} ${starText(r.star)} (${relicSummary(r)})`) : ['  (empty)']),
    ...(tickets.length ? [`Relic Unknowns (${tickets.length}; rid<n> reveals one):`, ...tickets.map(t => `  ${t.text} · leans: ${leansText(t.leans)}`)] : []),
  ];
};

// Stock (D-0308, D-0320; the mock's S.stock): every good with its stock, this week's forecast making and use, and where it is made; the
// relics, where they sit, and where a loose one fits, with Place / Swap (D-0426 item 5); the Materials waiting for the forge (D-0427). Tabs are a view choice.

import { useState } from 'react';
import type { GameState } from '../../engine/types';
import { previewWeek, relicSlotsOpen, stockView } from '../../engine/index';
import { r1 } from '../look';
import { Stars } from '../ui';
import { ScreenHead } from './common';
import { FitList, GoodsTable, MaterialCard, RelicCard, RelicChips, Rest, relicWhere } from './parts';
import type { ScreenProps } from './props';

/** D-0426 item 5: each loose relic with every slot it fits (Place, or Swap one out); the placed ones below, where they sit. */
function Relics({ s, cs, send }: Pick<ScreenProps, 's' | 'cs' | 'send'>) {
  const rs = s.roster.relics, loose = rs.filter(r => !r.slot), placed = rs.filter(r => r.slot);
  return (
    <>
      <p className="note">{relicSlotsOpen(s) ? 'Building relic slots are open.' : 'Building relic slots are closed (research Relic slots once a building reaches tier 2).'} Each slot takes the Type it asks; a merc's equipped slot and room slot are on the merc card too.</p>
      {loose.length > 0 && <div className="two">{loose.map(r => (
        <RelicCard key={r.id} s={s} r={r}><FitList s={s} r={r} cs={cs} send={send} /></RelicCard>
      ))}</div>}
      {placed.length > 0 && (
        <div className="scroll"><table className="tbl">
          <thead><tr><th>Placed relic</th><th>Star</th><th>Type</th><th>Craftsmanship and qualities</th><th>Where</th></tr></thead>
          <tbody>{placed.map(r => <tr key={r.id}><td><b>🏺 {r.name}</b></td><td><Stars n={r.star} /></td><td>{r.type}</td><td><RelicChips r={r} /></td><td><span className="chip ok">{relicWhere(s, r)}</span></td></tr>)}</tbody>
        </table></div>
      )}
      {!rs.length && <p className="note">No relics yet: forge a Material at the Smithy (D-0427).</p>}
    </>
  );
}

function Materials({ s }: { s: GameState }) {
  return s.roster.materials.length
    ? <div className="two">{s.roster.materials.map(g => <MaterialCard key={g.id} g={g} />)}</div>
    : <p className="note">None. Materials drop from quests once a Smithy stands; forge them there (D-0427).</p>;
}

const TABS = ['Goods', 'Relics', 'Materials'] as const;

export function Stock({ s, cs, send }: ScreenProps) {
  const expected = previewWeek(s);
  // D-0426 item 5: a loose relic opens the Relics tab, so a new one is placed from here at once
  const [tab, setTab] = useState<(typeof TABS)[number]>(() => (s.roster.relics.some(r => !r.slot) ? 'Relics' : 'Goods'));
  const n = { Goods: Object.values(s.stock).filter(x => x > 0.05).length, Relics: s.roster.relics.length, Materials: s.roster.materials.length };
  return (
    <section className="screen">
      <ScreenHead title="Stock" crumb="Base › Stock" cs={cs} send={send}
        right={<span className="seg" role="tablist">{TABS.map(t => <button key={t} type="button" role="tab" aria-pressed={tab === t} onClick={() => setTab(t)}>{t} ({n[t]})</button>)}</span>} />
      {tab === 'Goods' ? <>
        <p className="note">Expected this week from current Jobs and upkeep. Made / wk and Used / wk are forecasts; quest rewards and casualties may change the result.</p>
        <div className="row">
          <span className="chip">◆ Prestige held {expected.prestige.before} → <b>{expected.prestige.held}</b> ({expected.prestige.change > 0 ? '+' : ''}{r1(expected.prestige.change)}) · {expected.prestige.inUse} in use</span>
          <span className="chip">🪙 Gold {expected.gold.before} → <b>{expected.gold.after}</b> · wages −{expected.wages}</span>
        </div>
        <GoodsTable goods={stockView(s, expected).goods} />
      </> : tab === 'Relics' ? <Relics s={s} cs={cs} send={send} /> : <Materials s={s} />}
      <Rest cs={cs} send={send} handled={['placeRelic']} />
    </section>
  );
}

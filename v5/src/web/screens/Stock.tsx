// Stock (D-0308, D-0320; the mock's S.stock): every good with its stock, this week's forecast making and use, and where it is made; the
// relics and where they sit; the gear (worn kits, spares, materials). Read only; tabs are a view choice.

import { useState } from 'react';
import type { GameState } from '../../engine/types';
import { BUILDINGS, GOODS } from '../../engine/data';
import { gearSummary, previewWeek, relicSummary, relicSlotsOpen, type WeekPreview } from '../../engine/index';
import { goodIcon, r1 } from '../look';
import { Face, Stars } from '../ui';
import { ScreenHead } from './common';
import { Rest, relicWhere } from './kit';
import type { ScreenProps } from './props';

/** Where a good is made, from the ledger (production buildings and yields), else quest drops and the Market. */
const madeAt = (g: string): string =>
  Object.values(BUILDINGS).filter(b => (['Gatherers', 'Workshops'].includes(b.category) && b.base.goods.includes(g)) || b.upgrades.some(u => u.kind === 'yield' && u.good === g)).map(b => b.name).join(', ') || 'drops, Market';

function Goods({ s, expected }: { s: GameState; expected: WeekPreview }) {
  const forecasts = new Map(expected.goods.map(g => [g.good, g]));
  const goods = [...new Set([...Object.keys(s.stock), ...forecasts.keys()])].filter(g => (s.stock[g] ?? 0) > 0.05 || forecasts.has(g))
    .sort((a, b) => (GOODS[a]?.tier ?? 9) - (GOODS[b]?.tier ?? 9) || a.localeCompare(b));
  if (!goods.length) return <p className="note">No goods.</p>;
  return (
    <div className="scroll"><table className="tbl">
      <thead><tr><th>Good</th><th className="num">Stock</th><th className="num">Made / wk</th><th className="num">Used / wk</th><th className="num">Net</th><th className="num">After</th><th>Made at</th></tr></thead>
      <tbody>{goods.map(g => {
        const f = forecasts.get(g), st = s.stock[g] ?? 0, net = f?.net ?? 0;
        return (
          <tr key={g} className={st < 0.05 && (f?.used ?? 0) > 0 ? 'warnrow' : ''}>
            <td>{goodIcon(g)} {g} <span className="note small">T{GOODS[g]?.tier ?? '?'}</span></td>
            <td className="num"><b>{r1(st)}</b></td>
            <td className="num">{f?.made ? r1(f.made) : '–'}</td>
            <td className="num">{f?.used ? r1(f.used) : '–'}</td>
            <td className={`num ${net < 0 ? 'bad' : net > 0 ? 'good' : ''}`}>{net > 0 ? '+' : ''}{r1(net)}</td>
            <td className="num">{r1(f?.after ?? st)}</td>
            <td className="note">{madeAt(g)}</td>
          </tr>
        );
      })}</tbody>
    </table></div>
  );
}

function Relics({ s }: { s: GameState }) {
  const rs = s.roster.relics;
  return (
    <>
      <p className="note">{relicSlotsOpen(s) ? 'Building relic slots are open.' : 'Building relic slots are closed (research Relic slots once a building reaches tier 2).'} Place relics from a building card, the Dormitory or the Captive Quarters.</p>
      {rs.length ? (
        <div className="scroll"><table className="tbl">
          <thead><tr><th>Relic</th><th>Star</th><th>Type</th><th>Qualities</th><th>Where</th></tr></thead>
          <tbody>{rs.map(r => <tr key={r.id}><td><b>🏺 {r.name}</b></td><td><Stars n={r.star} /></td><td>{r.type}{r.subtype ? ` · ${r.subtype}` : ''}</td><td className="note">{relicSummary(r)}</td><td>{r.slot ? <span className="chip ok">{relicWhere(s, r)}</span> : <span className="chip">free</span>}</td></tr>)}</tbody>
        </table></div>
      ) : <p className="note">No relics yet: quests drop relic Unknowns; identify them on Unknowns.</p>}
    </>
  );
}

function Gear({ s }: { s: GameState }) {
  const holders = [...s.roster.mercs, ...s.roster.captives].filter(m => m.gear.locker.length);
  return (
    <>
      {holders.length ? holders.map(m => (
        <div key={m.id} className="irow">
          <span className="row"><Face m={m} /> <b>{m.name}</b></span>
          <span>{m.gear.locker.map(g => <span key={g.id} className={`chip${g.id === m.gear.worn ? ' gold' : ''}`} title={gearSummary(g)}>{g.id === m.gear.worn ? 'worn: ' : 'spare: '}{g.name} {gearSummary(g)}</span>)}</span>
        </div>
      )) : <p className="note">No forged kits yet.</p>}
      <h3>Materials (unforged)</h3>
      {s.roster.materials.length ? s.roster.materials.map(g => <div key={g.id} className="irow"><span><b>{g.name}</b> <Stars n={g.star} /></span><span className="note">{gearSummary(g)}</span></div>) : <p className="note">None.</p>}
    </>
  );
}

const TABS = ['Goods', 'Relics', 'Gear'] as const;

export function Stock({ s, cs, send }: ScreenProps) {
  const expected = previewWeek(s);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Goods');
  const n = { Goods: Object.values(s.stock).filter(x => x > 0.05).length, Relics: s.roster.relics.length, Gear: s.roster.materials.length + [...s.roster.mercs, ...s.roster.captives].reduce((a, m) => a + m.gear.locker.length, 0) };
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
        <Goods s={s} expected={expected} />
      </> : tab === 'Relics' ? <Relics s={s} /> : <Gear s={s} />}
      <Rest cs={cs} send={send} handled={[]} />
    </section>
  );
}

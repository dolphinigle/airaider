import { Fragment, useState } from 'react';
import { libraryOpen, prestigeBreakdown } from '../../engine';
import { r1 } from '../look';
import { ScreenHead } from './common';
import type { ScreenProps } from './props';

export function Prestige({ s, cs, send }: ScreenProps) {
  const p = prestigeBreakdown(s);
  const [expanded, setExpanded] = useState(() => new Set(['Buildings standing']));
  const toggle = (name: string) => setExpanded(old => { const next = new Set(old); if (next.has(name)) next.delete(name); else next.add(name); return next; });
  return <section className="screen">
    <ScreenHead title="Prestige sources" cs={cs} send={send} />
    <div className="row">
      <span className="chip">◆ Held <b>{p.held}</b></span>
      <span className="chip">In use <b>{p.inUse}</b></span>
      <span className="chip">Free <b>{p.free}</b></span>
    </div>
    {!libraryOpen(s) && <p className="note">Build the Library to use Prestige for research and upgrades.</p>}
    <p className="note">Current sources are from the last recount. Expected sources use this week’s Jobs and upkeep.</p>
    <div className="scroll"><table className="tbl">
      <thead><tr><th>Source</th><th className="num">Held now</th><th className="num">Expected</th></tr></thead>
      <tbody>{p.sources.map(x => <Fragment key={x.name}>
        <tr><td>{x.details.length ? <button type="button" className="source-expand" aria-expanded={expanded.has(x.name)} onClick={() => toggle(x.name)}>{expanded.has(x.name) ? '▾' : '▸'} {x.name}</button> : x.name}</td><td className="num">{r1(x.now)}</td><td className="num">{r1(x.expected)}</td></tr>
        {expanded.has(x.name) && x.details.map(d => <tr className="source-detail" key={d.id}><td>{d.name}</td><td className="num">{d.now == null ? '–' : r1(d.now)}</td><td className="num">{r1(d.expected)}</td></tr>)}
      </Fragment>)}</tbody>
      <tfoot><tr><td><b>Total held</b></td><td className="num"><b>{p.held}</b></td><td className="num"><b>{p.expected}</b></td></tr></tfoot>
    </table></div>
    <p className="note small">Source figures are rounded for display; held Prestige rounds down after summing. Quest results may change the expected total. A dash means an older save’s current detail becomes available at the next recount.</p>
  </section>;
}

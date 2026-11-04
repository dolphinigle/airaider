import { libraryOpen, prestigeBreakdown } from '../../engine';
import { r1 } from '../look';
import { ScreenHead } from './common';
import type { ScreenProps } from './props';

export function Prestige({ s, cs, send }: ScreenProps) {
  const p = prestigeBreakdown(s);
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
      <tbody>{p.sources.map(x => <tr key={x.name}><td>{x.name}</td><td className="num">{r1(x.now)}</td><td className="num">{r1(x.expected)}</td></tr>)}</tbody>
      <tfoot><tr><td><b>Total held</b></td><td className="num"><b>{p.held}</b></td><td className="num"><b>{p.expected}</b></td></tr></tfoot>
    </table></div>
    <p className="note small">Source figures are rounded for display; held Prestige rounds down after summing. Quest results may change the expected total.</p>
  </section>;
}

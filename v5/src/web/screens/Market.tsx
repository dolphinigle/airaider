// Market (D-0300, D-0304, D-0320, D-0329; the mock's S.market): the Trader slot (without one only the small stock sells; the
// Trader opens the full stall and its premium tickets, and their work raises the stall's quality, never its price), the week's
// stall (Unknowns of each kind and goods at a markup; what needs the Trader greyed with the engine's reason) with Buy, and
// everything that sells now (relics, thralls, identified Materials, captive / material Unknowns) with Sell. Goods never sell.

import { JOBS } from '../../engine/data';
import { P, isHalt, merchantStall, awayIds } from '../../engine/index';
import { traderAtWork, wareOffer } from '../../engine/roster';
import { KIND_ICON, findChoice, goodIcon } from '../look';
import { ChoiceBtn, Face } from '../ui';
import { ScreenHead } from './common';
import { LeanChips, Rest, unitOf } from './parts';
import type { ScreenProps } from './props';

export function Market({ s, cs, send }: ScreenProps) {
  const b = s.base.buildings.Market, job = JOBS.Market?.[0], traders = b?.jobs[0]?.workers ?? [];
  const away = new Set(awayIds(s)), trading = traderAtWork(s), merchant = merchantStall(s); // an away Trader's slot idles this week; D-0406: the Travelling Merchant's stall needs no Trader, even with no Market built
  const sells = cs.filter(c => c.cmd.t === 'sell');
  return (
    <section className="screen">
      <ScreenHead title="Market" crumb="Base › Market" cs={cs} send={send} />
      <div className="two">
        <div className="box">
          <div className="kv"><span>{job?.name ?? 'Trader'} (🤝 {job?.skill ?? 'Negotiation'})</span>
            <span className="row end">{traders.length ? traders.map(id => <span key={id} className="row"><Face m={unitOf(s, id)} away={away.has(id)} /> {unitOf(s, id)?.name}</span>) : <><span className="empty" /> none</>}</span></div>
          {isHalt(s) && <p className="warnline">Winter (D-0426): food costs ×{P.calendar.winterFoodMult} this week; no food is gathered.</p>}
          <p className="note">{merchant ? `The Travelling Merchant is in town this week: ${b ? 'every ware sells with no Trader needed' : 'a one-week stall, no Market built'}. Selling always works.` : b ? 'Without a Trader only the small stock sells. A Trader on the Market\'s Job (the Job board or the Market\'s card) opens the full stall and its premium tickets; their work raises the stall\'s quality, never the price. Selling always works.' : 'No Market built: selling only. Research and build the Market to open the stall.'}</p>
        </div>
        <div className="box">
          <div className="kv"><span>Gold</span><span className="mono">🪙 {s.gold}</span></div>
          <div className="kv"><span>The stall</span><span>{s.quest.market.length ? `${s.quest.market.filter(w => !w.sold).length} wares · restocks weekly` : 'empty'}</span></div>
        </div>
      </div>
      {(b || s.quest.market.length > 0) && (
        <div className="box">
          <div className="row spread"><h3>{merchant ? 'The Travelling Merchant\'s stall this week' : 'The stall this week'}</h3>{!trading && !merchant && <span className="chip warn">{traders.length ? 'small stock only: the Trader is away on the quest' : 'small stock only: no Trader'}</span>}</div>
          {s.quest.market.length ? <div className="scroll"><table className="tbl">
            <thead><tr><th>Ware</th><th>Kind</th><th className="num">Price</th><th /></tr></thead>
            <tbody>{s.quest.market.map(w => {
              const c = findChoice(cs, 'buyWare', x => x.ware === w.id), o = wareOffer(s, w); // D-0329: the engine's offer and reason
              const locked = w.needsTrader && !trading;
              return (
                <tr key={w.id} className={w.sold || locked ? 'dimrow' : ''}>
                  <td>{w.premium && <span className="chip">premium</span>} {w.ticket ? <>{KIND_ICON[w.ticket.kind] ?? '❔'} {w.ticket.text}<div><LeanChips leans={w.ticket.leans ?? []} /></div></> : `${goodIcon(w.good ?? '')} ${o.qty} ${w.good}`}{!trading && w.small && <span className="note small"> ({w.qty} with the Trader)</span>}</td>
                  <td className="note">{w.ticket ? `${w.ticket.kind} Unknown · Lv ${w.ticket.level}` : 'goods'}{locked && <> · {o.why}</>}</td>
                  <td className="num">{o.price}g</td>
                  <td>{w.sold ? <span className="chip">sold</span> : <ChoiceBtn c={c} send={send} kind="small go" why={o.why ?? 'Not now'}>{c ? 'Buy' : o.why}</ChoiceBtn>}</td>
                </tr>
              );
            })}</tbody>
          </table></div> : <p className="note">Nothing on the stall this week; it restocks when the week turns.</p>}
        </div>
      )}
      <div className="box">
        <h3>Sell</h3>
        {sells.length ? <div className="scroll"><table className="tbl">
          <thead><tr><th>Item</th><th>Kind</th><th className="num">Price</th><th /></tr></thead>
          <tbody>{sells.map(c => {
            const cmd = c.cmd as { kind: string; id: string }, m = cmd.kind === 'thrall' ? [...s.roster.thralls, ...s.roster.met].find(x => x.id === cmd.id) : undefined;
            return (
              <tr key={c.id}>
                <td>{m ? <span className="row"><Face m={m} /> {c.label.replace(/^Sell /, '').replace(/ for \d+ gold$/, '')}</span> : c.label.replace(/^Sell /, '').replace(/ for \d+ gold$/, '')}</td>
                <td className="note">{cmd.kind === 'ticket' ? 'Unknown, at its floor' : cmd.kind}</td>
                <td className="num">{String(c.preview?.price ?? '')}g</td>
                <td><ChoiceBtn c={c} send={send} kind="small">Sell</ChoiceBtn></td>
              </tr>
            );
          })}</tbody>
        </table></div> : <p className="note">Nothing to sell.</p>}
        <p className="note small">Relics, thralls and identified Materials sell, always; recruit Strangers, mercs and goods never do (D-0300, D-0301, D-0304, D-0427).</p>
      </div>
      <Rest cs={cs} send={send} handled={['buyWare', 'sell']} />
    </section>
  );
}

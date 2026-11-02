// Unknowns (D-0291, D-0304, D-0320; the mock's S.unknowns): every unknown recruit, captive, relic and material with its star
// (the floor) and its line; Meet / Identify one or all (instant); sell a captive, relic or material Unknown at floor (recruit
// Strangers never sell); the Strangers just met, to hire, keep or let go; identified materials (forged from a merc card) and relics.

import type { GameState, Merc } from '../../engine/types';
import { freeCells, freeRooms, gearSummary, relicSummary, starText, ticketValue, unitSummary, wage } from '../../engine/index';
import { KIND_ICON, byId, cap, findChoice } from '../look';
import { ChoiceBtn, Face, Stars } from '../ui';
import { ScreenHead } from './common';
import { Rest, relicWhere } from './kit';
import type { ScreenProps } from './props';

const KIND_WORD: Record<string, string> = { recruit: 'recruit', captive: 'captive', relic: 'relic', material: 'material (forge at the Smithy)' };

function Met({ s, m, cs, send }: { s: GameState; m: Merc } & Pick<ScreenProps, 'cs' | 'send'>) {
  const hire = findChoice(cs, 'hire', c => c.unit === m.id), keep = findChoice(cs, 'keep', c => c.unit === m.id), pass = findChoice(cs, 'pass', c => c.unit === m.id);
  const sell = findChoice(cs, 'sell', c => c.id === m.id);
  return (
    <div className="metcard">
      <Face m={m} big />
      <div>
        <b>{m.name}</b> <Stars n={m.star} /> <span className="note">Lv {m.level} · {m.captive ? 'captive' : `wage ${wage(m)}g/wk`}</span>
        <p className="note">{unitSummary(m)}</p>
        {m.backstory && <p className="flav">{m.backstory}</p>}
        {m.ticket && <p className="note small">from: {m.ticket}</p>}
        <div className="row">
          {!m.captive && <ChoiceBtn c={hire} send={send} kind="small go" why="No free Dormitory room: buy a room or dismiss a merc">Hire</ChoiceBtn>}
          {m.captive && <ChoiceBtn c={keep} send={send} kind="small go" why={s.base.buildings['Captive Quarters'] ? 'No free cell: buy one' : 'Build the Captive Quarters to keep captives'}>Keep</ChoiceBtn>}
          {sell && <ChoiceBtn c={sell} send={send} kind="small">Sell · {String(sell.preview?.price ?? '')}g</ChoiceBtn>}
          <ChoiceBtn c={pass} send={send} kind="small">Let go</ChoiceBtn>
        </div>
      </div>
    </div>
  );
}

export function Unknowns({ s, cs, send }: ScreenProps) {
  const ro = s.roster, all = byId(cs, 'rvall');
  const sellOf = (id: string) => findChoice(cs, 'sell', c => c.id === id);
  return (
    <section className="screen">
      <ScreenHead title="Unknowns" crumb={`Base › Unknowns · ${ro.tickets.length} to reveal`} cs={cs} send={send} right={all && <ChoiceBtn c={all} send={send} kind="small go">Meet and identify all {ro.tickets.length}</ChoiceBtn>} />
      <p className="note">Strangers to meet and things to identify (D-0304). A reveal is instant and climbs from the star shown; the line never lies. Recruits never sell; captives, relics and materials sell at their floor.</p>
      {ro.tickets.length ? (
        <div className="scroll"><table className="tbl">
          <thead><tr><th>Unknown</th><th>Kind</th><th>Lv</th><th>From</th><th>Floor</th><th /></tr></thead>
          <tbody>{ro.tickets.map(t => {
            const rv = findChoice(cs, 'reveal', c => c.ticket === t.id), sell = sellOf(t.id);
            return (
              <tr key={t.id}>
                <td>{KIND_ICON[t.kind]} {t.text}</td>
                <td>{KIND_WORD[t.kind]} <span className="stars">{starText(t.star)}</span></td>
                <td className="num">{t.level}</td>
                <td className="note">{cap(t.from)}, wk {t.week}</td>
                <td className="num">{ticketValue(t)}g</td>
                <td><span className="row end"><ChoiceBtn c={rv} send={send} kind="small go">{t.kind === 'recruit' || t.kind === 'captive' ? 'Meet' : 'Identify'}</ChoiceBtn>{sell && <ChoiceBtn c={sell} send={send} kind="small">Sell</ChoiceBtn>}</span></td>
              </tr>
            );
          })}</tbody>
        </table></div>
      ) : <p className="note">No Unknowns. Quests drop them; a staffed Inn brings Strangers each week; the Market sells them.</p>}
      {ro.met.length > 0 && (
        <div className="box">
          <h3>Just met</h3>
          {ro.met.some(m => !m.captive) && freeRooms(s) <= 0 && <p className="warnline">No free Dormitory room: buy a room (Dormitory) or dismiss a merc (its card) to hire.</p>}
          {ro.met.some(m => m.captive) && freeCells(s) <= 0 && <p className="warnline">No free cell: {s.base.buildings['Captive Quarters'] ? 'buy a cell (Captive Quarters)' : 'build the Captive Quarters'} to keep a captive, or sell it.</p>}
          {ro.met.map(m => <Met key={m.id} s={s} m={m} cs={cs} send={send} />)}
        </div>
      )}
      <div className="two">
        <div className="box">
          <h3>Materials</h3>
          {ro.materials.length ? ro.materials.map(g => {
            const sell = sellOf(g.id);
            return <div key={g.id} className="irow"><span><b>{g.name}</b> <Stars n={g.star} /> <span className="note">{gearSummary(g)}</span></span>{sell && <ChoiceBtn c={sell} send={send} kind="small">Sell · {String(sell.preview?.price ?? '')}g</ChoiceBtn>}</div>;
          }) : <p className="note">None identified.</p>}
          <p className="note small">Forge one onto a merc from their card (Roster › merc){s.base.buildings.Smithy ? '' : ' once a Smithy stands'}.</p>
        </div>
        <div className="box">
          <h3>Relics</h3>
          {ro.relics.length ? ro.relics.map(r => {
            const sell = sellOf(r.id);
            return <div key={r.id} className="irow"><span><b>🏺 {r.name}</b> <Stars n={r.star} /> <span className="note">{relicSummary(r)} · {relicWhere(s, r)}</span></span>{sell && <ChoiceBtn c={sell} send={send} kind="small">Sell · {String(sell.preview?.price ?? '')}g</ChoiceBtn>}</div>;
          }) : <p className="note">None yet.</p>}
          <p className="note small">Relics go into slots on building cards, rooms and cells.</p>
        </div>
        {ro.captives.length > 0 && (
          <div className="box">
            <h3>Kept captives</h3>
            {ro.captives.map(m => {
              const sell = sellOf(m.id);
              return <div key={m.id} className="irow"><span className="row"><Face m={m} /> <b>{m.name}</b> <Stars n={m.star} /> <span className="note">Lv {m.level}</span></span>{sell && <ChoiceBtn c={sell} send={send} kind="small">Sell · {String(sell.preview?.price ?? '')}g</ChoiceBtn>}</div>;
            })}
          </div>
        )}
      </div>
      <Rest cs={cs} send={send} handled={['reveal', 'hire', 'keep', 'pass', 'sell']} />
    </section>
  );
}

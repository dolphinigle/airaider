// Unknowns (D-0291, D-0304, D-0320; the mock's S.unknowns): every unknown recruit, captive and material with its star (the floor)
// and its line; Meet / Identify one or all (instant); sell a captive or material Unknown, or a met captive, at floor (recruit
// Strangers never sell; a met captive is kept into a pen of the Captives' Yard, D-0428, the pen count shown); the Strangers just met (their sheet: splash and poses, D-0327), to hire, keep or let go; identified
// Materials (forged at the Smithy's forge, D-0427) and relics.

import type { GameState, Merc } from '../../engine/types';
import { freePens, freeRooms, housingFull, penCap, pensFull, rareTicket, ticketFlavor, ticketValue, wage, unitStar, abilityText, attrsText } from '../../engine/index';
import { KIND_ICON, byId, cap, findChoice } from '../look';
import { ChoiceBtn, Profile, Face, Poses, Splash, Stars } from '../ui';
import { ScreenHead } from './common';
import { MaterialCard, RelicChips, Rest, relicWhere } from './parts';
import { IconKey, LeanChips, TicketLine, UnitIcons } from '../icons';
import type { ScreenProps } from './props';

const KIND_WORD: Record<string, string> = { recruit: 'recruit', captive: 'captive (kept in a pen)', material: 'material (forge at the Smithy)' };

function Met({ s, m, cs, send }: { s: GameState; m: Merc } & Pick<ScreenProps, 'cs' | 'send'>) {
  const hire = findChoice(cs, 'hire', c => c.unit === m.id), keep = findChoice(cs, 'keep', c => c.unit === m.id), pass = findChoice(cs, 'pass', c => c.unit === m.id);
  const sell = findChoice(cs, 'sell', c => c.id === m.id);
  return (
    <div className="metcard">
      <Splash m={m} name={m.name} className="metsplash" />
      <div>
        <b>{m.name}</b> <Stars n={unitStar(m)} /> <span className="note">{m.captive ? 'captive · no wage' : `Lv ${m.level} · wage ${wage(m)}g/wk`}</span>
        <div><UnitIcons m={m} /></div>
        <p className="note">{abilityText(m)} · {attrsText(m)}</p>
        <div className="row"><span className="note small">Ticket leans:</span><LeanChips leans={m.leans ?? []} /></div>
        <Profile m={m} />
        <Poses m={m} />
        {m.ticket && <p className="note small">from the ticket: <i>{ticketFlavor({ text: m.ticket })}</i></p>}
        <div className="row">
          {!m.captive && <ChoiceBtn c={hire} send={send} kind="small go" why="No free Dormitory room: buy a room or dismiss a merc">Hire</ChoiceBtn>}
          {m.captive && <ChoiceBtn c={keep} send={send} kind="small go" why={pensFull(s)}>Keep in a pen</ChoiceBtn>}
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
      <ScreenHead title="Unknowns" crumb={`Base › Unknowns · ${ro.tickets.length} to reveal`} cs={cs} send={send} right={<span className="row"><IconKey />{all && <ChoiceBtn c={all} send={send} kind="small go">Meet and identify all {ro.tickets.length}</ChoiceBtn>}</span>} />
      <p className="note">Strangers to meet and things to identify (D-0304). A reveal is instant: each lean applies at its strength, and a starred lean that applies is a floor (D-0466). A Material's star is inherent and can climb. Recruits never sell; captive Strangers (kept into a pen once met), relics and materials sell at their floor.</p>
      {ro.tickets.length ? (
        <div className="scroll"><table className="tbl">
          <thead><tr><th>Unknown</th><th>Kind</th><th>Lv</th><th>From</th><th>Value</th><th /></tr></thead>
          <tbody>{ro.tickets.map((t, i) => {
            const rv = findChoice(cs, 'reveal', c => c.ticket === t.id), sell = sellOf(t.id);
            return (
              <tr key={t.id}>
                <td><TicketLine t={t} no={i + 1} kindIcon={KIND_ICON[t.kind] ?? '❔'} after={rareTicket(t) && <span className="chip rare" title="A rare find (D-0426)"> ✨ rare</span>} /></td>
                <td>{KIND_WORD[t.kind]}</td>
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
          {ro.met.some(m => !m.captive) && freeRooms(s) <= 0 && <p className="warnline">{housingFull(s, 'room')}</p>}
          {ro.met.some(m => m.captive) && (freePens(s) <= 0 ? <p className="warnline">{pensFull(s)}</p> : <p className="note">🔒 Pens {ro.pens.length}/{penCap(s)}: {freePens(s)} free.</p>)}
          {ro.met.map(m => <Met key={m.id} s={s} m={m} cs={cs} send={send} />)}
        </div>
      )}
      <div className="two">
        <div className="box">
          <h3>Materials</h3>
          {ro.materials.length ? ro.materials.map(g => {
            const sell = sellOf(g.id);
            return <MaterialCard key={g.id} g={g}>{sell && <span className="row end"><ChoiceBtn c={sell} send={send} kind="small">Sell · {String(sell.preview?.price ?? '')}g</ChoiceBtn></span>}</MaterialCard>;
          }) : <p className="note">None identified.</p>}
          <p className="note small">Forge one into a relic at the Smithy's forge (Base › Forge){s.base.buildings.Smithy ? '' : ' once a Smithy stands'}.</p>
        </div>
        <div className="box">
          <h3>Relics</h3>
          {ro.relics.length ? ro.relics.map(r => {
            const sell = sellOf(r.id);
            return <div key={r.id} className="irow"><span><b>🏺 {r.name}</b> <Stars n={r.star} /> <span className="note">{r.type} · L{r.level}</span> <RelicChips r={r} /> <span className="note">{relicWhere(s, r)}</span></span>{sell && <ChoiceBtn c={sell} send={send} kind="small">Sell · {String(sell.preview?.price ?? '')}g</ChoiceBtn>}</div>;
          }) : <p className="note">None yet.</p>}
          <p className="note small">Each slot takes the Type it asks; place a loose relic from the Stock screen (Relics), a building card, a room or the merc card.</p>
        </div>
        {ro.thralls.length > 0 && (
          <div className="box">
            <h3>Kept thralls</h3>
            {ro.thralls.map(m => {
              const sell = sellOf(m.id);
              return <div key={m.id} className="irow"><span className="row"><Face m={m} /> <b>{m.name}</b> <Stars n={unitStar(m)} /> <span className="note">Lv {m.level}</span></span>{sell && <ChoiceBtn c={sell} send={send} kind="small">Sell · {String(sell.preview?.price ?? '')}g</ChoiceBtn>}</div>;
            })}
          </div>
        )}
      </div>
      <Rest cs={cs} send={send} handled={['reveal', 'hire', 'keep', 'pass', 'sell']} />
    </section>
  );
}

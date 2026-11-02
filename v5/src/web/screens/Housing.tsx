// Dormitory and Captive Quarters (D-0318, D-0300; the mock's S.dorm / S.cells): a grid with one tile per room or cell, its
// image (the mock's placeholder until the room sheet ships, D-0318), its occupant's face and Morale or Terror, and its relic
// slot (place, swap, take out). A "+ Room" / "+ Cell" tile buys one more (the engine's choice, or why not yet).

import { P, activeNodes, activeTier, costText, dreadStatus, nodeState, treeOf } from '../../engine/index';
import { r1 } from '../look';
import { Face } from '../ui';
import { ScreenHead } from './common';
import { RelicSlot, Rest, unitOf } from './kit';
import type { ScreenProps } from './props';

const VARIANT = ['🛏️', '🪟', '🕯️', '🪴'];

export function Housing({ s, cs, send }: ScreenProps) {
  const dorm = s.screen.name === 'dorm', name = dorm ? 'Dormitory' : 'Captive Quarters', h = s.base.buildings[name];
  const kind = dorm ? 'room' : 'cell', Kind = dorm ? 'Room' : 'Cell';
  if (!h) return <section className="screen"><ScreenHead title={name} cs={cs} send={send} /><p className="note">Not built yet.</p></section>;
  const node = treeOf(name).find(n => n.kind === 'room'), st = node ? nodeState(s, h, node) : null;
  const buy = cs.find(c => c.cmd.t === 'buy' && c.cmd.building === name);
  const cap = (dorm ? P.base.dormRooms : P.base.cells)[activeTier(activeNodes(s, h))];
  const relicOpen = (activeNodes(s, h).relic ?? 0) > 0;
  return (
    <section className="screen">
      <ScreenHead title={dorm ? 'Dormitory' : 'Captive Quarters'} crumb={`Base › ${name} · T${h.tier} · ${h.rooms.filter(r => r.occupant).length}/${h.rooms.length} ${kind}s${cap != null ? ` (up to ${cap} at this tier)` : ''}`} cs={cs} send={send} />
      <p className="note">{dorm ? 'One tile per room: each holds one merc, so rooms cap the roster.' : `One tile per cell: each holds one captive. Terror caps each captive's level as Morale does: ${dreadStatus(s).map(d => `${d.dread} from the ${d.building} ${d.serving ? 'served' : d.built ? 'built, not serving (its goods or worker)' : 'not built'}`).join(' · ')}.`} {relicOpen ? `A relic in a ${kind} adds to its occupant's ${dorm ? 'Morale' : 'Terror'}.` : `${Kind} relic slots open with an upgrade on the ${name} card.`}</p>
      <div className="grid rooms">
        {h.rooms.map((r, i) => {
          const m = r.occupant ? unitOf(s, r.occupant) : undefined;
          return (
            <div key={i} className={`tile room${m ? '' : ' free'}${dorm ? '' : ' cell'}`}>
              <div className="pic"><span className="picname"><span className="vart" aria-hidden>{dorm ? VARIANT[r.variant % 4] : '⛓️'}</span>{dorm ? 'bedroom' : 'cell'} {r.variant + 1}</span></div>
              <div className="cap">
                <b>{Kind} {i + 1}</b>
                {m ? (
                  <div className="row"><Face m={m} /><span><b>{m.name}</b><br /><span className="note small">{m.captive ? 'Terror' : 'Morale'} {r1(m.morale)} · Lv {m.level}</span></span></div>
                ) : <span className="note small">free</span>}
                <RelicSlot s={s} cs={cs} send={send} slot={{ kind, index: i }} compact />
              </div>
            </div>
          );
        })}
        <button type="button" className="tile add" disabled={!buy} title={buy?.label ?? st?.blocked ?? ''} onClick={() => buy && send(buy)}>
          <div className="pic"><span className="plus">+ {Kind}</span></div>
          <div className="cap"><span className="note small">{st ? costText(st.cost, s) : ''}{st?.blocked ? ` · ${st.blocked}` : ''}</span></div>
        </button>
      </div>
      <Rest cs={cs} send={send} handled={['buy', 'placeRelic', 'unplaceRelic']} />
    </section>
  );
}

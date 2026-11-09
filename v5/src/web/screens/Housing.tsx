// Dormitory and Captive Quarters (D-0318, D-0300; the mock's S.dorm / S.cells): a grid with one tile per room or cell, its
// image (the mock's placeholder until the room sheet ships, D-0318), its occupant's face and Morale or Terror, and its relic
// slot (place, swap, take out). The "+ Room" / "+ Cell" tile names the next one's cost and links to Research, where it is bought
// (D-0462 item 7).

import { P, activeNodes, activeTier, choices, costText, dreadStatus, nodeState, treeOf } from '../../engine/index';
import { BUILDINGS } from '../../engine/data';
import { byId, r1 } from '../look';
import { focusResearch } from '../researchView';
import { Chip, Pips } from '../kit';
import { Face } from '../ui';
import { ScreenHead } from './common';
import { RelicSlot, Rest, unitOf } from './parts';
import type { ScreenProps } from './props';

const VARIANT = ['🛏️', '🪟', '🕯️', '🪴'];

export function Housing({ s, cs, send, act }: ScreenProps) {
  const dorm = s.screen.name === 'dorm', name = dorm ? 'Dormitory' : 'Captive Quarters', h = s.base.buildings[name];
  const kind = dorm ? 'room' : 'cell', Kind = dorm ? 'Room' : 'Cell';
  if (!h) return <section className="screen"><ScreenHead title={name} cs={cs} send={send} /><p className="note">Not built yet.</p></section>;
  const node = treeOf(name).find(n => n.kind === 'room'), st = node ? nodeState(s, h, node) : null;
  // D-0462 item 7: rooms and cells are bought on Research; this tile links there with the building open (back to the base, then
  // its Research door: both listed choices)
  const back = byId(cs, 'back');
  const toResearch = (): void => {
    if (!back) return;
    focusResearch(BUILDINGS[name]!.category, name);
    const r = act(back.cmd), go = r && choices(r.state).find(c => c.cmd.t === 'open' && c.cmd.screen === 'research');
    if (go) send(go);
  };
  const cap = (dorm ? P.base.dormRooms : P.base.cells)[activeTier(activeNodes(s, h))];
  const used = h.rooms.filter(r => r.occupant).length;
  const relicOpen = (activeNodes(s, h).relic ?? 0) > 0;
  return (
    <section className="screen">
      <ScreenHead title={name} cs={cs} send={send} right={<span className="row">
        <Pips n={used} max={h.rooms.length} icon={dorm ? '🛏️' : '⛓️'} tone={used >= h.rooms.length ? 'warn' : 'plain'} tip={[`${Kind}s in use`, `${used} of ${h.rooms.length}`]} />
        <Pips n={h.tier} max={4} tip={[name, `step ${h.tier} of 4`]} />
        {cap != null && <Chip icon={dorm ? '🛏️' : '⛓️'} text={`max ${cap}`} tip={[`${Kind}s this step allows`, `up to ${cap}`]} />}
      </span>} />
      <p className="note">{dorm ? 'One tile per room: each holds one merc, so rooms cap the roster.' : `One tile per cell: each holds one thrall. Terror caps each thrall's level as Morale does: ${dreadStatus(s).map(d => `${d.dread} from the ${d.building} ${d.serving ? 'served' : d.built ? 'built, not serving (its goods or worker)' : 'not built'}`).join(' · ')}.`} {relicOpen ? `A relic in a ${kind} adds to its occupant's ${dorm ? 'Morale' : 'Terror'}.` : `${Kind} relic slots open with an upgrade of the ${name} on Research.`}</p>
      <div className="grid rooms">
        {h.rooms.map((r, i) => {
          const m = r.occupant ? unitOf(s, r.occupant) : undefined;
          return (
            <div key={i} className={`tile room${m ? '' : ' free'}${dorm ? '' : ' cell'}`}>
              <div className="pic"><span className="picname"><span className="vart" aria-hidden>{dorm ? VARIANT[r.variant % 4] : '⛓️'}</span>{dorm ? 'bedroom' : 'cell'} {r.variant + 1}</span></div>
              <div className="cap">
                <b>{Kind} {i + 1}</b>
                {m ? (
                  <div className="row"><Face m={m} /><span><b>{m.name}</b><br /><span className="note small">{m.thrall ? 'Terror' : 'Morale'} {r1(m.morale)} · Lv {m.level}</span></span></div>
                ) : <span className="note small">free</span>}
                <RelicSlot s={s} cs={cs} send={send} slot={{ kind, index: i }} compact />
              </div>
            </div>
          );
        })}
        <div className="tile add" data-testid="room-next">
          <div className="pic"><span className="plus">+ {Kind}</span></div>
          <div className="cap">
            <span className="note small">next {kind}: {st ? costText(st.cost, s) : ''}{st?.blocked ? ` · ${st.blocked}` : ''}</span>
            <button type="button" className="btn small go" disabled={!back} onClick={toResearch}>Upgrades on Research ▸</button>
          </div>
        </div>
      </div>
      <Rest cs={cs} send={send} handled={['buy', 'placeRelic', 'unplaceRelic']} />
    </section>
  );
}

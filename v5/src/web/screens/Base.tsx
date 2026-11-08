// Base grid (D-0317, D-0320; ui-ai.md "The weekly path"): every building as a tile (its tier image, name, workers' faces, away mercs
// dimmed, idle flags), the + Build tile, the doors to the base screens, and End week with its projection (the engine's preview).
// Show only: Jobs are set on the Job board (dragging faces is optional in the mock and left out).

import { useState } from 'react';
import type { BuildingState, GameState } from '../../engine/types';
import type { HungerLine } from '../../engine/index';
import { JOBS } from '../../engine/data';
import { buildCost, buildable, costText, eventBanner, idleUnits, shortOf, awayIds, loansOf, relicIn, slotOpen } from '../../engine/index';
import { byId, findChoice, goodIcon, r1, unitById } from '../look';
import { ChoiceBtn, Face } from '../ui';
import { EventBannerBox, LibraryGuide, ScreenHead } from './common';
import { BuildingArt } from './parts';
import type { ScreenProps } from './props';

const DOORS: [string, string, string][] = [
  ['weekplan', 'Week plan', '📋'], ['jobs', 'Job board', '🧰'], ['training', 'Training Ground', '🎓'], ['contracts', 'Contracts Office', '📜'], ['forge', 'Forge', '⚒️'], ['roster', 'Roster', '👥'], ['unknowns', 'Unknowns', '❔'], ['needs', 'Needs', '🍲'],
  ['stock', 'Stock', '📦'], ['market', 'Market', '⚖️'], ['research', 'Research', '📚'], ['prestige', 'Prestige', '◆'], ['dorm', 'Dormitory', '🛏️'], ['cells', 'Captive Quarters', '⛓️'], ['pens', 'Pens', '🔒'],
];

function Tile({ s, b, cs, send, hit }: { s: GameState; b: BuildingState; hit?: boolean } & Pick<ScreenProps, 'cs' | 'send'>) {
  const away = new Set(awayIds(s));
  const door = b.name === 'Dormitory' ? byId(cs, 'dorm') : b.name === 'Captive Quarters' ? byId(cs, 'cells') : findChoice(cs, 'open', c => c.screen === 'building' && c.id === b.name);
  const workers = b.jobs.flatMap(j => j.workers), open = b.jobs.reduce((a, j) => a + Math.max(0, j.slots - j.workers.length), 0);
  const hasSlots = b.jobs.some(j => j.slots > 0);
  const idle = hasSlots && !workers.some(w => !away.has(w));
  const rooms = b.rooms.length ? `${b.rooms.filter(r => r.occupant).length}/${b.rooms.length} ${b.name === 'Dormitory' ? 'rooms' : 'cells'}` : '';
  const jobNames = (JOBS[b.name] ?? []).map(j => j.name).join(', ');
  return (
    <button type="button" className={`tile${idle ? ' idle' : ''}${hit ? ' evt' : ''}`} disabled={!door} onClick={() => door && send(door)} title={door?.label}>
      <div className="pic"><BuildingArt name={b.name} tier={b.tier} />
        <span className="tier">T{b.tier}</span>{b.eff < 1 && <span className="eff" title="Efficiency: Prestige short">{Math.round(b.eff * 100)}%</span>}</div>
      <div className="cap">
        <b>{b.name}</b>
        <div className="row faces">
          {workers.map(w => <Face key={w} m={unitById(s, w)} away={away.has(w)} />)}
          {Array.from({ length: open }, (_, i) => <span key={i} className="empty" title="Open slot" />)}
          {!b.jobs.length && <span className="note small">{rooms || (b.name === 'War Room' ? 'the quest board' : 'no Job')}</span>}
        </div>
        {jobNames && <span className="note small">{jobNames}{!hasSlots ? ' · slot locked' : ''}</span>}
        {b.relicAsk.length > 0 && <RelicTag s={s} b={b} />}
        {idle && <span className="flag">idle: {workers.length ? 'worker away' : 'no worker'}</span>}
      </div>
    </button>
  );
}

/** D-0427: a building's relic slot on its tile: the relic in it, else the Type it takes (closed until the Relic slots research). */
function RelicTag({ s, b }: { s: GameState; b: BuildingState }) {
  const slot = { kind: 'building', building: b.name } as const, r = relicIn(s, slot);
  return <span className="note small" title={slotOpen(s, slot) ? 'Relic slot' : 'Relic slot closed: research Relic slots'}>🏺 {r ? r.name : `takes ${b.relicAsk.join(' or ')}`}{slotOpen(s, slot) ? '' : ' (closed)'}</span>;
}

function BuildPanel({ s, cs, send, close }: Pick<ScreenProps, 's' | 'cs' | 'send'> & { close: () => void }) {
  const names = buildable(s);
  return (
    <div className="box">
      <div className="row spread"><h3>+ Build: what research has unlocked</h3><button type="button" className="btn small" onClick={close}>Close</button></div>
      {names.length ? names.map(n => {
        const c = findChoice(cs, 'build', x => x.building === n), cost = buildCost(n), short = shortOf(s, cost);
        return (
          <div key={n} className="slotrow">
            <span><b>{n}</b> <span className="note">{costText(cost, s)}{short.length ? ` · short of ${short.join(', ')}` : ''}</span></span>
            <ChoiceBtn c={c} send={send} kind="small" why="Can't afford yet">Build</ChoiceBtn>
          </div>
        );
      }) : <p className="note">Nothing new to build: research unlocks buildings (Library).</p>}
    </div>
  );
}

export function BaseGrid({ s, cs, send }: ScreenProps) {
  const [building, setBuilding] = useState(false);
  const end = byId(cs, 'end'), board = byId(cs, 'board');
  const plan = s.quest.plan, q = s.quest.board.find(x => x.id === plan.quest);
  const idle = idleUnits(s);
  const pv = end?.preview as { idle?: number; unserved?: { need: string; building: string }[]; short?: { good: string; have: number; need: number }[]; prestige?: { held: number; dims: { label: string; eff: number }[] } | null; hunger?: HungerLine[]; medicine?: string | null; forecast?: string | null } | undefined;
  const builds = cs.filter(c => c.cmd.t === 'build').length;
  const stock = Object.entries(s.stock).filter(([, n]) => n > 0.05);
  const hitBuildings = new Set(eventBanner(s).map(b => b.target.building)); // D-0406: the banner's building is outlined
  return (
    <section className="screen">
      <ScreenHead title="Base" crumb={`Week ${s.week} · home`} cs={cs} send={send} right={board && <ChoiceBtn c={board} send={send} kind="small">Quest board</ChoiceBtn>} />
      <LibraryGuide s={s} cs={cs} send={send} />
      <EventBannerBox s={s} />
      <div className="doors">
        {DOORS.map(([id, label, icon]) => { const c = byId(cs, id); return c ? <button key={id} type="button" className="door" onClick={() => send(c)}>{icon} {label}{id === 'unknowns' && s.roster.tickets.length ? <span className="badge">{s.roster.tickets.length}</span> : null}</button> : null; })}
      </div>
      <div className="grid">
        {Object.values(s.base.buildings).sort((a, b) => a.pos - b.pos).map(b => <Tile key={b.name} s={s} b={b} cs={cs} send={send} hit={hitBuildings.has(b.name)} />)}
        <button type="button" className="tile add" onClick={() => setBuilding(x => !x)}>
          <div className="pic"><span className="plus">+ Build</span></div>
          <div className="cap"><span className="note small">{builds ? `${builds} affordable now` : 'what research has unlocked'}</span></div>
        </button>
      </div>
      {building && <BuildPanel s={s} cs={cs} send={send} close={() => setBuilding(false)} />}
      <div className="two">
        <div className="box">
          <h3>This week</h3>
          {q ? <div className="row">{plan.squad.map(id => <Face key={id} m={unitById(s, id)} away />)}<span><b>{q.title}</b> <span className="note">· {plan.squad.map(id => unitById(s, id)?.name).join(', ')} away; their Jobs idle</span></span></div>
            : <p className="note">No quest: everyone works at home.</p>}
          {loansOf(s).map(o => <div key={o.id} className="row"><Face m={unitById(s, o.unit!)} away /><span><b>{unitById(s, o.unit!)?.name}</b> <span className="note">· on loan to {o.client} ({o.skill}, {o.fee} gold at End week); their Job idles</span></span></div>)}
          {idle.length > 0 && <div className="row"><span className="flag">No Job</span>{idle.map(id => <Face key={id} m={unitById(s, id)} />)}<span className="note">{idle.map(id => unitById(s, id)?.name).join(', ')}</span></div>}
        </div>
        <div className="box">
          <h3>Stock</h3>
          <div className="row">{stock.length ? stock.map(([g, n]) => <span key={g} className="chip" title={g}>{goodIcon(g)} {g} {r1(n)}</span>) : <span className="note">empty</span>}</div>
        </div>
      </div>
      <div className="endbar">
        <div className="note">
          {pv?.hunger?.filter(h => h.leaving).map(h => <span key={h.unit + h.need} className="warnline" data-testid="leaving">{h.name} WILL LEAVE if {h.need} is short this week ({h.streak} short weeks in a row; {h.shortNow ? 'this week looks short' : `this week looks ${h.need === 'Food' ? 'fed' : 'watered'}`}). </span>)}
          {(['Food', 'Drink'] as const).map(n => pv?.hunger?.some(h => h.need === n && !h.leaving) ? <span key={n} className="warnline">{n === 'Food' ? 'Hungry' : 'Thirsty'}: {pv.hunger.filter(h => h.need === n && !h.leaving).map(h => h.name).join(', ')}. </span> : null)}
          {pv?.medicine ? <span className="warnline" data-testid="medicine">{pv.medicine}. </span> : null}
          {pv?.forecast ? <span className="warnline">{pv.forecast}. </span> : null}
          {pv?.idle ? <span className="warnline">{pv.idle} with no Job. </span> : null}
          {pv?.unserved?.length ? <span className="warnline">Not served: {pv.unserved.map(u => `${u.need} (${u.building}: nobody home)`).join(', ')}. </span> : null}
          {pv?.short?.length ? <span className="warnline">Short for the needs: {pv.short.map(x => `${x.good} ${x.have} of ${x.need}`).join(', ')} (unless this week's work makes it). </span> : null}
          {pv?.prestige ? <span>Prestige next week about <b>{pv.prestige.held}</b>{pv.prestige.dims.length ? <> · dims {pv.prestige.dims.map(d => `${d.label} ${Math.round(d.eff * 100)}%`).join(', ')}</> : null}</span> : null}
          {q ? <span> · the squad departs for {q.title}</span> : null}
        </div>
        <ChoiceBtn c={end} send={send} kind="go big" title={end?.label}>End week ▸</ChoiceBtn>
      </div>
    </section>
  );
}

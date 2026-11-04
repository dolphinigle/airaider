// Base grid (D-0317, D-0320; ui-ai.md "The weekly path"): every building as a tile (its tier image, name, workers' faces, away mercs
// dimmed, idle flags), the + Build tile, the doors to the base screens, and End week with its projection (the engine's preview).
// Show only: Jobs are set on the Job board (dragging faces is optional in the mock and left out).

import { useState } from 'react';
import type { BuildingState, GameState } from '../../engine/types';
import { JOBS } from '../../engine/data';
import { buildCost, buildable, costText, idleUnits, shortOf, type WeekPreview } from '../../engine/index';
import { byId, findChoice, goodIcon, r1, unitById } from '../look';
import { ChoiceBtn, Face } from '../ui';
import { LibraryGuide, ScreenHead } from './common';
import { BuildingArt } from './kit';
import type { ScreenProps } from './props';

const DOORS: [string, string, string][] = [
  ['jobs', 'Job board', '🧰'], ['roster', 'Roster', '👥'], ['unknowns', 'Unknowns', '❔'], ['needs', 'Needs', '🍲'],
  ['stock', 'Stock', '📦'], ['market', 'Market', '⚖️'], ['research', 'Research', '📚'], ['dorm', 'Dormitory', '🛏️'], ['cells', 'Captive Quarters', '⛓️'],
];

function Tile({ s, b, cs, send }: { s: GameState; b: BuildingState } & Pick<ScreenProps, 'cs' | 'send'>) {
  const away = new Set(s.quest.plan.squad);
  const door = b.name === 'Dormitory' ? byId(cs, 'dorm') : b.name === 'Captive Quarters' ? byId(cs, 'cells') : findChoice(cs, 'open', c => c.screen === 'building' && c.id === b.name);
  const workers = b.jobs.flatMap(j => j.workers), open = b.jobs.reduce((a, j) => a + Math.max(0, j.slots - j.workers.length), 0);
  const hasSlots = b.jobs.some(j => j.slots > 0);
  const idle = hasSlots && !workers.some(w => !away.has(w));
  const rooms = b.rooms.length ? `${b.rooms.filter(r => r.occupant).length}/${b.rooms.length} ${b.name === 'Dormitory' ? 'rooms' : 'cells'}` : '';
  const jobNames = (JOBS[b.name] ?? []).map(j => j.name).join(', ');
  return (
    <button type="button" className={`tile${idle ? ' idle' : ''}`} disabled={!door} onClick={() => door && send(door)} title={door?.label}>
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
        {idle && <span className="flag">idle: {workers.length ? 'worker away' : 'no worker'}</span>}
      </div>
    </button>
  );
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
  const pv = end?.preview as { expected?: WeekPreview; idle?: number; unserved?: { need: string; building: string }[]; short?: { good: string; have: number; need: number }[]; prestige?: { held: number; dims: { label: string; eff: number }[] } | null } | undefined;
  const builds = cs.filter(c => c.cmd.t === 'build').length;
  const stock = Object.entries(s.stock).filter(([, n]) => n > 0.05);
  return (
    <section className="screen">
      <ScreenHead title="Base" crumb={`Week ${s.week} · home`} cs={cs} send={send} right={board && <ChoiceBtn c={board} send={send} kind="small">Quest board</ChoiceBtn>} />
      <LibraryGuide s={s} cs={cs} send={send} />
      <div className="doors">
        {DOORS.map(([id, label, icon]) => { const c = byId(cs, id); return c ? <button key={id} type="button" className="door" onClick={() => send(c)}>{icon} {label}{id === 'unknowns' && s.roster.tickets.length ? <span className="badge">{s.roster.tickets.length}</span> : null}</button> : null; })}
      </div>
      <div className="grid">
        {Object.values(s.base.buildings).sort((a, b) => a.pos - b.pos).map(b => <Tile key={b.name} s={s} b={b} cs={cs} send={send} />)}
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
          {idle.length > 0 && <div className="row"><span className="flag">No Job</span>{idle.map(id => <Face key={id} m={unitById(s, id)} />)}<span className="note">{idle.map(id => unitById(s, id)?.name).join(', ')}</span></div>}
        </div>
        <div className="box">
          <h3>Stock</h3>
          <div className="row">{stock.length ? stock.map(([g, n]) => <span key={g} className="chip" title={g}>{goodIcon(g)} {g} {r1(n)}</span>) : <span className="note">empty</span>}</div>
        </div>
      </div>
      {pv?.expected && <ExpectedWeek expected={pv.expected} quest={!!q} />}
      <div className="endbar">
        <div className="note">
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

const signed = (n: number): string => `${n > 1e-9 ? '+' : ''}${r1(n)}`;

function ExpectedWeek({ expected: e, quest }: { expected: WeekPreview; quest: boolean }) {
  return <div className="box">
    <h3>Expected this week</h3>
    <p className="note">Home work and upkeep{quest ? ' · quest rewards and casualties may change the result' : ''}.</p>
    <div className="row">
      <span className="chip">◆ Prestige held {e.prestige.before} → <b>{e.prestige.held}</b> ({signed(e.prestige.change)}) · {e.prestige.inUse} in use</span>
      <span className="chip">🪙 Gold {e.gold.before} → <b>{e.gold.after}</b> · wages −{e.wages}</span>
    </div>
    {e.goods.length ? <div className="scroll"><table className="tbl">
      <thead><tr><th>Good</th><th>Gain</th><th>Use</th><th>Net</th><th>After</th></tr></thead>
      <tbody>{e.goods.map(g => <tr key={g.good}>
        <td>{goodIcon(g.good)} {g.good}</td><td className="num">{signed(g.made)}</td><td className="num">{g.used > 0 ? '−' : ''}{r1(g.used)}</td>
        <td className={`num ${g.net > 0 ? 'good' : g.net < 0 ? 'bad' : ''}`}>{signed(g.net)}</td><td className="num">{r1(g.after)}</td>
      </tr>)}</tbody>
    </table></div> : <p className="note">No goods produced or used.</p>}
  </div>;
}

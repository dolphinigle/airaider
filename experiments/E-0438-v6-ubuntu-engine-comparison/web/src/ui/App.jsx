// React UI: reads the sim store, dispatches actions. Never touches Pixi.
import { useEffect, useSyncExternalStore } from 'react';
import { preview } from '../sim.js';

const useStore = (store) => useSyncExternalStore(store.subscribe, store.get);

function TopBar({ s, hud, dispatch, toggleFullscreen }) {
  return (
    <div className="topbar panel">
      <span className="stat">Week <b>{s.week}</b></span>
      <span className="stat">Gold <b>{s.gold}</b></span>
      <span className="stat">Food <b>{s.food}</b></span>
      <span className="grow" />
      <span className="perf">{hud.fps} fps · {hud.particles} particles</span>
      <div className="seg" role="group" aria-label="Quality">
        {['low', 'medium', 'high'].map((q, i) => (
          <button key={q} data-trial={`quality-${q}`} aria-pressed={s.quality === q} className={s.quality === q ? 'on' : ''}
            onClick={() => dispatch({ type: 'quality', quality: q })} title={`Quality ${q} (${i + 1})`}>{q}</button>
        ))}
      </div>
      <button data-trial="fullscreen" onClick={toggleFullscreen} title="Fullscreen (F11)">{s.fullscreen ? 'Window' : 'Fullscreen'}</button>
    </div>
  );
}

function Jobs({ s, dispatch }) {
  const p = preview(s);
  const brann = s.units[0];
  const assigned = s.hunter === brann.id;
  return (
    <div className="panel screen jobs">
      <h2>Jobs</h2>
      <div className="job">
        <div className="job-head"><span className="job-name">Hunter</span><span className="yield">+{s.huntFood} food / week</span></div>
        <div className="slot">{assigned ? brann.name : 'empty'}</div>
      </div>
      <ul className="units">
        <li>
          <span className="unit-name">{brann.name}</span><span className="role">{brann.role}</span>
          <button autoFocus data-trial="assign-hunter" aria-pressed={assigned} className={assigned ? 'on' : ''}
            onClick={() => dispatch({ type: 'assignHunter', unit: brann.id })}>
            {assigned ? 'Unassign (H)' : 'Assign hunter (H)'}
          </button>
        </li>
      </ul>
      <div className="preview" data-trial="preview">
        <h3>This week will produce</h3>
        <div className="row"><span>Food</span><b className={p.food ? 'up' : ''}>{p.food ? `+${p.food}` : '+0'}</b><span className="arrow">{s.food} → {p.nextFood}</span></div>
        <div className="row"><span>Gold</span><b className="up">+{p.gold}</b><span className="arrow">{s.gold} → {p.nextGold}</span></div>
        <div className="small">Quest pay +{s.questPay}, wages −{s.wages}</div>
      </div>
      <button className="primary" data-trial="open-quest" onClick={() => dispatch({ type: 'openQuest' })}>Open quest (Q)</button>
    </div>
  );
}

function Quest({ s, dispatch, send }) {
  return (
    <div className="panel screen quest">
      <h2>{s.quest.title}</h2>
      <p>An orc has taken the ruined hall. Drive it out.</p>
      <div className="row"><span>Party</span><b>{s.units[0].name}</b></div>
      <div className="row"><span>Foe</span><b>Orc</b></div>
      <div className="row"><span>Pay</span><b className="up">+{s.quest.pay} gold</b></div>
      <div className="buttons">
        <button onClick={() => dispatch({ type: 'backToJobs' })}>Back (Esc)</button>
        <button autoFocus className="primary" data-trial="send" onClick={send}>Commit and send (Enter)</button>
      </div>
    </div>
  );
}

function FightHud({ hud, dispatch, loops }) {
  return (
    <div className="panel fight-hud">
      <span>Beat <b>{hud.beat + 1}</b>/8 · <b className="beat-name">{hud.beatName}</b>{loops > 1 ? ` · loop ${hud.loop + 1}/${loops}` : ''}</span>
      <button data-trial="skip" onClick={() => dispatch({ type: 'skipFight' })}>Skip (Space)</button>
    </div>
  );
}

function Report({ s, onRestart }) {
  const r = s.report;
  return (
    <div className="panel screen report" data-trial="report">
      <h2>Week report: {r.outcome}</h2>
      <div className="big">
        <div>Week <b data-trial="report-week">{r.week}</b></div>
        <div>Gold <b data-trial="report-gold">{r.gold}</b></div>
        <div>Food <b data-trial="report-food">{r.food}</b></div>
      </div>
      {r.lines.map((l) => (
        <div className="row" key={l.label}><span>{l.label}</span><b>{l.gold != null ? `${l.gold > 0 ? '+' : ''}${l.gold} gold` : `+${l.food} food`}</b></div>
      ))}
      {s.fight?.skipped && <div className="small">Fight skipped.</div>}
      <button autoFocus className="primary" data-trial="restart" onClick={onRestart}>Play the week again (R)</button>
    </div>
  );
}

export function App({ engine }) {
  const s = useStore(engine.store);
  const hud = useStore(engine.hud);
  const dispatch = engine.store.dispatch;
  const send = () => dispatch({ type: 'send', loops: engine.fightLoops });
  const restart = () => dispatch({ type: 'restart', fresh: engine.fresh() });
  const toggleFullscreen = async () => {
    const on = await engine.host.setFullscreen?.(!s.fullscreen);
    dispatch({ type: 'fullscreen', on: !!on });
  };

  useEffect(() => {
    const onKey = (e) => {
      const st = engine.store.get();
      const onButton = e.target?.tagName === 'BUTTON';
      if (onButton && (e.key === 'Enter' || e.key === ' ')) return; // native button activation
      const k = e.key.toLowerCase();
      if (k === 'f11' || k === 'f') { e.preventDefault(); toggleFullscreen(); return; }
      if (k === '1' || k === '2' || k === '3') { dispatch({ type: 'quality', quality: ['low', 'medium', 'high'][+k - 1] }); return; }
      if (st.screen === 'jobs') {
        if (k === 'h') dispatch({ type: 'assignHunter', unit: 'brann' });
        if (k === 'q') dispatch({ type: 'openQuest' });
      } else if (st.screen === 'quest') {
        if (k === 'enter') send();
        if (k === 'escape') dispatch({ type: 'backToJobs' });
      } else if (st.screen === 'fight') {
        if (k === ' ' || k === 'escape') { e.preventDefault(); dispatch({ type: 'skipFight' }); }
      } else if (st.screen === 'report') {
        if (k === 'r') restart();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className={`ui screen-${s.screen}`}>
      <TopBar s={s} hud={hud} dispatch={dispatch} toggleFullscreen={toggleFullscreen} />
      {s.screen === 'jobs' && <Jobs s={s} dispatch={dispatch} />}
      {s.screen === 'quest' && <Quest s={s} dispatch={dispatch} send={send} />}
      {s.screen === 'fight' && <FightHud hud={hud} dispatch={dispatch} loops={s.fight?.loops || 1} />}
      {s.screen === 'report' && <Report s={s} onRestart={restart} />}
    </div>
  );
}

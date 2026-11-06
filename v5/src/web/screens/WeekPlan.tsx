// Week plan (D-0405 slice B): every unit and what it does this week, the warnings that need a fix and a button to where each is
// fixed. A pure read of the engine's weekPlan(); the fix buttons send the listed `open` choices.

import { weekPlan, type PlanKind } from '../../engine/index';
import { ChoiceBtn, Face } from '../ui';
import { unitById } from '../look';
import { ScreenHead } from './common';
import type { ScreenProps } from './props';

const TAG: Record<PlanKind, string> = { quest: 'quest', loan: 'on loan', teach: 'teaching', study: 'studying', work: 'working', craft: 'crafting', rest: 'resting', idle: 'idle' };

export function WeekPlan({ s, cs, send }: ScreenProps) {
  const p = weekPlan(s), q = s.quest.board.find(x => x.id === s.quest.plan.quest);
  return (
    <section className="screen">
      <ScreenHead title="Week plan" crumb={`Week ${s.week} · who does what`} cs={cs} send={send}
        right={p.links.map((l, i) => { const go = cs.find(c => c.id === `wf${p.warnings.length + i + 1}`); return <ChoiceBtn key={l.label} c={go} send={send} kind="small">{l.label} ▸</ChoiceBtn>; })} />
      <p className="note">Quest: {q ? <b>{q.title} ({s.quest.plan.squad.length}/{q.size})</b> : 'none'} · {p.counts.quest} on the quest · {p.counts.loan} on loan · {p.counts.teach} teaching · {p.counts.study} studying · {p.counts.work} working · {p.counts.craft} crafting · {p.counts.rest} resting · {p.counts.idle} idle</p>
      {p.warnings.length > 0 && <div className="box">
        <h3>Warnings</h3>
        {p.warnings.map((w, i) => {
          const fix = cs.find(c => c.id === `wf${i + 1}`); // the engine numbers the links by the warning's place
          return <div key={i} className="slotrow"><span className="warnline">{w.text}</span>{fix && <button type="button" className="btn small" title={fix.label} onClick={() => send(fix)}>{w.fix!.label} ▸</button>}</div>;
        })}
      </div>}
      <div className="box">
        <h3>Units</h3>
        <table className="tbl"><tbody>
          {p.rows.map(r => (
            <tr key={r.unit}>
              <td><Face m={unitById(s, r.unit)} away={r.kind === 'quest' || r.kind === 'loan'} /></td>
              <td><b>{r.name}</b>{r.captive ? ' (captive)' : ''}</td>
              <td><span className={`chip${r.kind === 'idle' ? ' gold' : ''}`}>{TAG[r.kind]}</span></td>
              <td>{r.what}{r.note ? <span className="note"> · {r.note}</span> : null}</td>
            </tr>
          ))}
        </tbody></table>
      </div>
      {!p.warnings.length && <p className="note">No warnings: everyone has something to do and every need is covered.</p>}
    </section>
  );
}

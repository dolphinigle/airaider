// The end-of-week Training box (D-1103 point 1523, the designer: "end of week screen should show training ground / pit result"): each
// lesson that ran this week at the Training Ground and the Training Pit, by building: the trainee, its skill, the XP it took, its level
// before and after, and the lesson's state now (weeks left, paused, done); a conversion's progress, or what it became. The rows are the
// engine's (base/training.ts trainingResults), so the text report's lesson lines say the same.
import type { GameState } from '../../engine/types';
import { trainingResults, type TrainingResult } from '../../engine';
import { Chip, PortraitCard, tip } from '../kit';
import { SkillIcon } from '../SkillIcon';
import { unitById } from '../look';

const BIC: Record<string, string> = { 'Training Ground': '🎓', 'Training Pit': '⛓' };

function Row({ s, x }: { s: GameState; x: TrainingResult }) {
  const m = unitById(s, x.unit), t = unitById(s, x.trainer), up = x.to > x.from;
  return (
    <div className={`wr-tr${x.done ? ' done' : ''}${up ? ' up' : ''}`} data-testid="training-row" data-unit={x.unit} data-kind={x.kind} data-done={x.done ? 'yes' : 'no'}>
      {m && <PortraitCard m={m} size="xs" level={false} />}
      <span className="wr-trwho">
        <b>{m?.name ?? x.unit}</b>
        {t && <small {...tip(['Trainer', t.name])}>with {t.name}</small>}
      </span>
      {x.kind === 'lesson' && x.skill ? <span className="wr-trwhat">
        <SkillIcon skill={x.skill} /><span>{x.skill}</span>
        {x.gained > 0 && <Chip size="sm" icon="✦" n={`+${Math.round(x.gained)}`} text="XP" tone="ok" tip={[`${x.skill} XP`, `+${Math.round(x.gained)} this week`]} />}
        <span className="wr-trlv" data-testid="training-level">{up ? <>Lv {x.from} → <b>{x.to}</b></> : <>Lv {x.to}</>}</span>
      </span> : <span className="wr-trwhat"><span aria-hidden="true">⛓</span><span>{x.what}</span></span>}
      <small className="wr-trstate" data-testid="training-state">{x.done ? '✓ ' : ''}{x.state}</small>
    </div>
  );
}

export function TrainingBox({ s }: { s: GameState }) {
  const rows = trainingResults(s);
  if (!rows.length) return null;
  const by = new Map<string, TrainingResult[]>();
  for (const x of rows) by.set(x.building, [...(by.get(x.building) ?? []), x]);
  return (
    <section className="wr-training" data-testid="report-training" aria-label="Training this week">
      {[...by].map(([b, xs]) => (
        <div key={b} className="wr-trb" data-building={b}>
          <h3 className="wr-trh">{BIC[b] ?? '🎓'} {b}</h3>
          {xs.map(x => <Row key={`${x.unit}:${x.skill ?? x.kind}`} s={s} x={x} />)}
        </div>
      ))}
    </section>
  );
}

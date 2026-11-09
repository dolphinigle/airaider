// Training Ground (D-0405; design/training.md "Trainer rows and student places"): one card per trainer slot with its student
// places, each program (skill, level now → target, XP a week, weeks, or why it is paused), a target menu and Stop; a free
// place offers the students who could learn; picking a student opens the program picker (a trainer, a skill and its target
// as listed choices with the XP a week and weeks to the goal). Plain screen: every button sends a listed choice.

import { JOBS } from '../../engine/data';
import {
  P, baseLevel, effLevelText, lessonFor, lessonLine, lessonStatus, lessonsOf, placesLeft, placesPerTrainer, trainerOutput, trainersOf, weeksText, awayIds,
} from '../../engine/index';
import type { Merc } from '../../engine/types';
import { SKILL_ICON, byId, findChoice, r1 } from '../look';
import { ChoiceBtn, Face } from '../ui';
import { ScreenHead } from './common';
import { ChoiceSelect, Rest, unitOf } from './parts';
import type { ScreenProps } from './props';

export function Training({ s, cs, send }: ScreenProps) {
  const b = s.base.buildings['Training Ground'];
  if (!b) return <section className="screen"><ScreenHead title="Training Ground" crumb="Base › Training" cs={cs} send={send} /><p className="note">Not built.</p></section>;
  const picked = s.screen.id ? s.roster.mercs.find(m => m.id === s.screen.id) : undefined;
  if (picked) return <Picker s={s} cs={cs} send={send} picked={picked} />;
  const trainers = trainersOf(s), per = placesPerTrainer(s), away = new Set(awayIds(s));
  const trainerJob = JOBS['Training Ground']![0]!;
  const assign = cs.filter(c => c.cmd.t === 'assign');
  const stale = lessonsOf(s).filter(l => !trainers.some(t => t.id === l.trainer));
  return (
    <section className="screen">
      <ScreenHead title="Training Ground" crumb="Base › Training" cs={cs} send={send} />
      <p className="note">A staffed Trainer slot opens {per === 1 ? 'a student place' : `${per} student places`}. A student learns a skill they already hold, up to a target level, and the trainer teaches only up to the trainer's own level in it. Each student gets the trainer's whole output: {P.training.xpPerWp} XP a week per WP (working the skill gives {P.roster.skillXpWork}). The trainer's week is teaching and a taught student's home Job idles; a paused program costs nothing.</p>
      <div className="jgrid">
        {trainers.map(t => {
          const mine = lessonsOf(s).filter(l => l.trainer === t.id), left = placesLeft(s, t.id), wp = trainerOutput(s, t);
          const un = findChoice(cs, 'unassign', c => c.unit === t.id), free = cs.filter(c => /^tn\d+$/.test(c.id));
          return (
            <div key={t.id} className="jcard">
              <div className="jhead"><b>{t.name}</b><span className="note">{trainerJob.skill} {effLevelText(t, 'Leadership')} · {r1(wp)} WP = {r1(P.training.xpPerWp * wp)} XP a week each · places {mine.length}/{per}</span></div>
              <div className="jslot"><Face m={t} away={away.has(t.id)} /><div><b>Trainer</b>{away.has(t.id) && <span className="chip gold">on the quest plan</span>}</div><ChoiceBtn c={un} send={send} kind="small" title={un?.label}>Remove</ChoiceBtn></div>
              {mine.map(l => <Program key={l.student} s={s} cs={cs} send={send} student={unitOf(s, l.student)} line={lessonLine(s, l)} skill={l.skill} />)}
              {Array.from({ length: left }, (_, i) => (
                <div key={i} className="jslot open"><span className="empty" /><div><span className="note">free student place</span>
                  <ChoiceSelect list={free} send={send} label="Choose a student" placeholder="+ Choose a student…" render={c => c.label.replace(/^Choose a lesson for /, '')} /></div></div>
              ))}
            </div>
          );
        })}
        {Array.from({ length: Math.max(0, b.jobs[0]!.slots - trainers.length) }, (_, i) => (
          <div key={`slot${i}`} className="jcard">
            <div className="jhead"><b>Trainer slot (empty)</b><span className="note">{trainerJob.skill}</span></div>
            <p className="note small">No trainer, no student place. Assign a unit:</p>
            <ChoiceSelect list={assign} send={send} label="Assign a trainer" placeholder="+ Assign a trainer…"
              render={c => { const m = unitOf(s, (c.cmd as { unit: string }).unit), pv = c.preview as { level?: number; wp?: number } | undefined; return `${m?.name ?? '?'} · Leadership ${pv?.level ?? ''}${pv?.wp ? ` · ${pv.wp} WP` : ''}`; }} />
          </div>
        ))}
      </div>
      {b.jobs[0]!.slots < (trainerJob.max ?? 1) && <p className="note small">More trainer slots (and a second student place per trainer) are upgrades on the building card.</p>}
      {stale.length > 0 && <div className="box"><h3>Programs with no trainer</h3>{stale.map(l => <Program key={l.student} s={s} cs={cs} send={send} student={unitOf(s, l.student)} line={lessonLine(s, l)} skill={l.skill} />)}</div>}
      <Rest cs={cs} send={send} handled={['lesson', 'endLesson', 'assign', 'unassign', 'open']} />
    </section>
  );
}

/** One program: the student, the one-line status (skill, levels, XP a week, weeks or the pause reason), the target menu, change and stop. */
function Program({ s, cs, send, student, line, skill }: Pick<ScreenProps, 's' | 'cs' | 'send'> & { student?: Merc; line: string; skill: string }) {
  if (!student) return null;
  const l = lessonFor(s, student.id), st = l ? lessonStatus(s, l) : null;
  const stop = findChoice(cs, 'endLesson', c => c.student === student.id), change = cs.find(c => c.cmd.t === 'open' && c.cmd.id === student.id);
  const targets = cs.filter(c => c.cmd.t === 'lesson' && c.cmd.student === student.id);
  return (
    <div className={`jslot${st && !st.teaching ? ' away' : ''}`}>
      <Face m={student} />
      <div>
        <b>{student.name}</b>
        <span className="lvl">{SKILL_ICON[skill] ?? ''} {line.replace(/^[^:]+: /, '')}</span>
        {st && (st.teaching ? <span className="chip">teaching</span> : <span className="chip gold">paused</span>)}
        <ChoiceSelect list={targets} send={send} label={`${student.name}: set the target`} placeholder="Target…" render={c => c.label.replace(/^Set .* target to /, 'Target ')} />
      </div>
      <div className="row"><ChoiceBtn c={change} send={send} kind="small">Change</ChoiceBtn><ChoiceBtn c={stop} send={send} kind="small">Stop</ChoiceBtn></div>
    </div>
  );
}

/** The program picker for one student: trainer x skill options with the XP a week and weeks to the goal. */
function Picker({ s, cs, send, picked }: Pick<ScreenProps, 's' | 'cs' | 'send'> & { picked: Merc }) {
  const opts = cs.filter(c => c.cmd.t === 'lesson'), cur = lessonFor(s, picked.id), back = byId(cs, 'tov');
  const have = Object.keys(picked.skills).map(k => `${k} ${baseLevel(picked, k as never)}`).join(', ');
  return (
    <section className="screen">
      <ScreenHead title={`Lesson for ${picked.name}`} crumb="Base › Training Ground" cs={cs} send={send} right={<ChoiceBtn c={back} send={send} kind="small">Training Ground</ChoiceBtn>} />
      <p className="note">{picked.name} holds {have}. Each option is a trainer who knows a skill better, with a target from the next level up to the trainer's own level (the trainer's level first); the target can be changed later on the Training Ground.</p>
      {cur && <p className="note">Now: {lessonLine(s, cur)}</p>}
      <div className="box">
        {opts.length ? (
          <table className="tbl"><thead><tr><th>Trainer</th><th>Skill</th><th>Level</th><th className="num">XP a week</th><th className="num">Time</th><th /></tr></thead><tbody>
            {opts.map(c => {
              const cmd = c.cmd as { trainer: string; skill: string; target: number }, pv = c.preview as { from: number; xpWeek: number; weeks: number | null; cap?: string }, t = unitOf(s, cmd.trainer);
              return <tr key={c.id}><td>{t?.name}</td><td>{SKILL_ICON[cmd.skill] ?? ''} {cmd.skill}</td><td>{pv.from} → {cmd.target}</td><td className="num">{pv.xpWeek}</td><td className="num">{weeksText(pv.weeks)}{pv.cap ? ` ${pv.cap}` : ''}</td>
                <td><ChoiceBtn c={c} send={send} kind="small" title={c.label}>Teach</ChoiceBtn></td></tr>;
            })}
          </tbody></table>
        ) : <p className="note">No trainer with a free place knows a skill {picked.name} holds better.</p>}
      </div>
    </section>
  );
}

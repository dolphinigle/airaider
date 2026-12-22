// The lessons of the Training Ground and the Training Pit (D-1094 point 36a, D-1096 points 21 to 24, 40; design/captives.md section 3;
// ui-language.md). D-1103 point 1472 (the designer: "pls massively improve the training ground / training pit ui. its terrible right now.
// for example: i just want to train a captive in a certain skill very hard, and lags even." / "mercs/captives/thralls going on training
// ground / training pit should follow how they go on quests, ie greyed out in their original workplaces" / "rmb this is a GAME"):
// - A unit's Train rows (TrainRows, in the 🎯 Train popup on a captive's, a merc's and a thrall's card, and from the bench's trainee rail):
//   each skill it can learn there is one row: its icon and stars, its level → a target (−/+), the Trainer picked for it (the best: the
//   fewest weeks; tap the face for the others, ranked), the weeks, and one big Train button that starts the lesson. A skill nobody can
//   teach is a locked row with the reason. A captive's conversions (⛓ Make a thrall / 🤝 Win over) sit under its rows. Picking is the
//   screen's own state (no game step until Train: the lag was a step a tap); Train sends the `lesson` command the engine checks
//   (OUTSIDE_CHOICES), saying on the button what it replaces.
// - The building's bench (LessonBench, the Training Ground's screen and the Pens' Pit part): the running lesson big (the trainee, its
//   Trainers' faces with the seat each leaves idle, the skill, a level gauge with the target tick, XP a week and weeks left, the target
//   −/+, Stop); a second Trainer place opens the trainee's rows; with no lesson, a rail of faces to pick a trainee, sortable by skill
//   (point 1455). Nobody sits in a Trainer place: a lesson's units grey in their own seats (web/look.ts trainingAt).
// Every number is the engine's (teachersFor, previewOf, lessonStatus, convertForecast); the CLI prints the same bench (`show training`).

import { useEffect, useMemo, useState } from 'react';
import { ALL_SKILLS, type SkillName } from '../../engine/data';
import {
  CONVERT_ING, OBEDIENCE, PIT, TRAINING, baseLevel, canLearnHere, convertForecast, convertProgress, convertText, convertTrainer, convertTrainers, jobOf, learnable, lessonLine, lessonStatus, lessonsOf,
  noTeacherWhy, paceRule, previewOf, replacesText, skillBar, studentsOf, teacherSkill, teachersFor, traineeOf, trainerPlaces, trainerPlacesLocked, trainersOf, weeksText,
} from '../../engine/index';
import type { Command, Convert, GameState, Lesson, Merc, StepResult } from '../../engine/types';
import { Badge, Chip, Gauge, Modal, Panel, PortraitCard, ScreenHead, Slot, num, tip } from '../kit';
import { StarRow } from '../icons';
import { WorkDoes } from './common';
import { Rest, Upgrades } from './parts';
import { toResearch } from './Housing';
import type { ScreenProps } from './props';
import './training.css';
import { SkillIcon } from '../SkillIcon';

type Act = (cmd: Command) => StepResult | null;
/** Any unit: a merc, a thrall or a captive in the pens (the Pit's trainees). */
const unitAt = (s: GameState, id: string): Merc | undefined => [...s.roster.mercs, ...s.roster.thralls, ...(s.roster.pens ?? [])].find(m => m.id === id);
/** The weeks as a chip number: "2 wk", "99+ wk"; null (capped, never) as ∞. */
const wk = (w: number | null): string => (w == null ? '∞' : `${weeksText(w).replace(/ weeks?$/, '')} wk`);
const CONV_FACE: Record<Convert, string> = { thrall: '⛓ Make a thrall', merc: '🤝 Win over' };
const CONV_ICON: Record<Convert, string> = { thrall: '⛓', merc: '🤝' };
/** A lesson's icon: the skill's, or Obedience's chain. */
const LessonIcon = ({ skill }: { skill: string }) => (skill === OBEDIENCE ? <span className="gi-emo" aria-hidden="true">⛓</span> : <SkillIcon skill={skill} />);
/** Where a unit trains: a merc at the Training Ground; a captive or a thrall at the Pit. */
export const trainBuilding = (m: Merc): string => (m.captive || m.thrall ? PIT : TRAINING);
/** A skill's stars on the unit. */
const starsOf = (m: Merc, k: string): number => m.skills[k as SkillName]?.star ?? 1;
/** The seat a lesson idles for the unit, in words ("Forge"), or ''. */
const seatOf = (s: GameState, id: string): string => jobOf(s, id)?.building ?? '';

// ------------------------------------------------------------ a unit's Train rows

/** One skill's row: its icon and stars, level → target (−/+), the Trainer (tap for the others), the weeks, Train. */
function TrainRow({ s, act, building, m, k, running }: { s: GameState; act: Act; building: string; m: Merc; k: string; running?: Lesson }) {
  const teachers = useMemo(() => teachersFor(s, building, m, k), [s, building, m, k]);
  const [tid, setTid] = useState<string | null>(null), [target, setTarget] = useState<number | null>(null), [open, setOpen] = useState(false), [done, setDone] = useState(false);
  useEffect(() => { if (!done) return; const h = window.setTimeout(() => setDone(false), 1400); return () => window.clearTimeout(h); }, [done]);
  const from = baseLevel(m, k), why = teachers.length ? '' : noTeacherWhy(s, building, m, k);
  const pick = teachers.find(x => x.trainer.id === tid) ?? teachers[0];
  if (!pick) {
    return (
      <div className="tr-row off" data-testid="train-row" data-skill={k}>
        <span className="tr-sk"><span className="tr-ic"><LessonIcon skill={k} /></span><span className="tr-skn"><b>{k}</b><StarRow n={starsOf(m, k)} size="xs" tip={false} /></span></span>
        <span className="tr-lv"><b>Lv {from}</b></span>
        <span className="tr-lock" data-testid="train-locked">🔒 {why}</span>
      </div>
    );
  }
  // the best target: as far as the trainee can get now (its Morale or Terror cap), else the Trainer's own level
  const t = pick.trainer, top = baseLevel(t, teacherSkill(k)), best = pick.pv.reach > from ? pick.pv.reach : top, goal = Math.max(from + 1, Math.min(top, target ?? best));
  const pv = goal === pick.pv.target ? pick.pv : previewOf(s, building, m, t, k, goal);
  const rep = replacesText(s, building, m.id, t.id), same = running && running.trainer === t.id && running.target === goal;
  const home = seatOf(s, t.id);
  const train = (): void => { const r = act({ t: 'lesson', building, student: m.id, trainer: t.id, skill: k, target: goal }); if (r && !r.events.some(e => e.t === 'error')) setDone(true); };
  return (
    <div className={`tr-row${running ? ' on' : ''}${done ? ' pop' : ''}`} data-testid="train-row" data-skill={k}>
      <span className="tr-sk"><span className="tr-ic"><LessonIcon skill={k} /></span><span className="tr-skn"><b>{k}</b><StarRow n={starsOf(m, k)} size="xs" tip={false} /></span></span>
      <span className="tr-lv" {...tip(['Target level', `${k} Lv ${from} → ${goal}`, `up to Lv ${top}, ${t.name}'s own ${teacherSkill(k)}`])}>
        <span className="tr-from">Lv {from} →</span>
        <button type="button" className="tr-pm" aria-label="Lower target" disabled={goal <= from + 1} onClick={() => setTarget(goal - 1)}>−</button>
        <b className="tr-to" data-testid="train-target">{goal}</b>
        <button type="button" className="tr-pm" aria-label="Raise target" disabled={goal >= top} onClick={() => setTarget(goal + 1)}>+</button>
      </span>
      <button type="button" className={`tr-who${open ? ' open' : ''}`} data-testid="train-trainer" aria-expanded={open} onClick={() => setOpen(o => !o)}
        {...tip([t.name, `${teacherSkill(k)} ${top}`, pick.away ? 'away this week: the lesson waits' : home ? `teaches from the ${home}, which idles` : 'idle now', teachers.length > 1 ? `tap: ${teachers.length - 1} more who could teach it` : null])}>
        <PortraitCard m={t} size="xs" name={false} level={false} dim={pick.away} badges={pick.away ? [{ kind: 'away' }] : undefined} />
        <span className="tr-whon"><b>{t.name.split(' ')[0]}</b><small>{teacherSkill(k) === k ? '' : `${teacherSkill(k)} `}Lv {top}{home ? ` · ${home}` : ''}</small></span>
        {teachers.length > 1 && <span className="tr-more" aria-hidden="true">▾</span>}
      </button>
      <span className="tr-wk" data-testid="train-weeks"><Chip size="sm" icon="⏳" n={wk(pv.weeks)} tip={['To the target', `${weeksText(pv.weeks)} to Lv ${pv.reach}`, `+${num(pv.xpWeek)} XP a week`, pv.cap || null]} />{pv.cap && <Chip size="sm" icon="⚠" tone="warn" tip={['Capped', pv.cap]} />}</span>
      <span className="tr-go">
        {same ? <span className="tr-now" data-testid="train-running">🎯 Training</span>
          : <button type="button" className="btn go tr-btn" data-testid="train-go" data-sfx="assign" onClick={train} {...tip([`${t.name} teaches ${m.name} ${k} Lv ${from} → ${goal}`, `${weeksText(pv.weeks)} · +${num(pv.xpWeek)} XP a week`, pv.idles ? `this week ${pv.idles}` : null, rep || null])}>{done ? '✓ Set!' : running ? '🎯 Retrain' : '🎯 Train'}</button>}
        {rep && !same && <small className="tr-rep">{rep}</small>}
      </span>
      {open && teachers.length > 1 && (
        <span className="tr-list" data-testid="train-trainers">{teachers.slice(0, 8).map(x => (
          <button key={x.trainer.id} type="button" className={`tr-opt${x.trainer.id === t.id ? ' on' : ''}`} aria-pressed={x.trainer.id === t.id} onClick={() => { setTid(x.trainer.id); setTarget(null); setOpen(false); }}
            {...tip([x.trainer.name, `${teacherSkill(k)} ${x.pv.target}`, `${weeksText(x.pv.weeks)} to Lv ${x.pv.reach}`, x.away ? 'away this week' : seatOf(s, x.trainer.id) ? `its ${seatOf(s, x.trainer.id)} place idles` : 'idle now'])}>
            <PortraitCard m={x.trainer} size="xs" name={false} level={false} dim={x.away} />
            <span><b>{x.trainer.name.split(' ')[0]}</b><small>Lv {x.pv.target} · {wk(x.pv.weeks)}</small></span>
          </button>
        ))}</span>
      )}
    </div>
  );
}

/**
 * D-1103 point 1514 (the designer: "i cant swap trainer for convert to thrall", again: "say i convert someone to thrall, i cant change the
 * trainer????"): a conversion's Trainer picker, on the Pens card's buttons, the Train popup and the running conversion's card. Its face and
 * ▾ open everyone who could give it, best first; on a running conversion a pick swaps its Trainer at once (progress kept), else it chooses
 * the Trainer the conversion starts with (`onChoose`).
 */
export function ConvertTrainerPick({ s, act, c, to, chosen, onChoose }: { s: GameState; act: Act; c: Merc; to: Convert; chosen?: string | null; onChoose?: (id: string) => void }) {
  const trainers = useMemo(() => convertTrainers(s, to, c.id), [s, to, c.id]);
  const [open, setOpen] = useState(false);
  const running = lessonsOf(s, PIT).find(l => l.student === c.id && l.convert === to);
  const curId = running?.trainer ?? chosen ?? trainers[0]?.id, cur = curId ? unitAt(s, curId) : undefined;
  if (!cur && !trainers.length) return null;
  const pickIt = (x: Merc): void => {
    setOpen(false);
    if (running) { if (x.id !== running.trainer) { const g = convertForecast(s, c, x, to); if (!g.refused) act({ t: 'lesson', building: PIT, student: c.id, trainer: x.id, skill: g.skill, target: 0, convert: to }); } }
    else onChoose?.(x.id);
  };
  return (
    <span className="tr-cpick" data-testid={`convert-pick-${to}`}>
      <button type="button" className={`tr-who${open ? ' open' : ''}`} data-testid={`convert-trainer-${to}`} aria-expanded={open} disabled={trainers.length < 2 && !!cur && trainers[0]?.id === cur.id}
        onClick={() => setOpen(o => !o)} {...tip(['Trainer', cur ? `${cur.name}${seatOf(s, cur.id) ? `: teaches from the ${seatOf(s, cur.id)}, which idles` : ''}` : null, trainers.length > 1 ? `tap: change the Trainer (${trainers.length} could)` : 'nobody else could'])}>
        {cur && <PortraitCard m={cur} size="xs" name={false} level={false} />}
        <span className="tr-whon"><b>{cur ? cur.name.split(' ')[0] : '?'}</b><small>Lv {cur ? baseLevel(cur, to === 'thrall' ? 'Intimidation' : 'Leadership') : 0}</small></span>
        {trainers.length > 1 && <span className="tr-more" aria-hidden="true">▾</span>}
      </button>
      {open && (
        <span className="tr-list" data-testid={`convert-trainers-${to}`}>{trainers.slice(0, 10).map(x => {
          const g = convertForecast(s, c, x, to);
          return (
            <button key={x.id} type="button" className={`tr-opt${x.id === cur?.id ? ' on' : ''}`} aria-pressed={x.id === cur?.id} disabled={!!g.refused}
              onClick={() => pickIt(x)} {...tip([x.name, g.refused || `${g.skill} · ${convertText(g)}`, seatOf(s, x.id) ? `its ${seatOf(s, x.id)} place idles` : 'idle now'])}>
              <PortraitCard m={x} size="xs" name={false} level={false} />
              <span><b>{x.name.split(' ')[0]}</b><small>{g.skill} Lv {baseLevel(x, g.skill as SkillName)} · {to === 'thrall' ? '1 wk' : `${g.left} wk`}</small></span>
            </button>
          );
        })}</span>
      )}
    </span>
  );
}

/** D-1244: a captive's conversions, each with the best Trainer for it and its weeks (or why not). D-1103 point 1514 (the designer: "i cant
 *  swap trainer for convert to thrall"): the Trainer taps open the others who could give it, as a skill row's; a pick on a running
 *  conversion swaps its Trainer and keeps its progress. */
function ConvertRows({ s, act, m }: { s: GameState; act: Act; m: Merc }) {
  if (!m.captive || !s.base.buildings[PIT]) return null;
  const running = lessonsOf(s, PIT).find(l => l.student === m.id && l.convert);
  return (
    <div className="tr-conv" data-testid="train-convert">
      {(['thrall', 'merc'] as const).map(to => <ConvertRow key={to} s={s} act={act} m={m} to={to} running={running?.convert === to ? running : undefined} />)}
    </div>
  );
}
function ConvertRow({ s, act, m, to, running }: { s: GameState; act: Act; m: Merc; to: Convert; running?: Lesson }) {
  const trainers = useMemo(() => convertTrainers(s, to, m.id), [s, to, m.id]);
  const [tid, setTid] = useState<string | null>(null);
  const t = running ? unitAt(s, running.trainer) : trainers.find(x => x.id === tid) ?? trainers[0], f = t ? convertForecast(s, m, t, to) : null;
  const why = !t ? (to === 'thrall' ? 'nobody free holds Intimidation' : 'nobody free holds Leadership') : f?.refused || '';
  const rep = t && !running ? replacesText(s, PIT, m.id, t.id, to) : '';
  return (
    <span className="tr-crow" data-testid={`convert-row-${to}`}>
      <button type="button" className={`btn tr-cbtn${running ? ' on' : ''}`} disabled={!!why || !!running} data-testid={`train-${to}`}
        onClick={() => t && f && act({ t: 'lesson', building: PIT, student: m.id, trainer: t.id, skill: f.skill, target: 0, convert: to })}
        {...tip([CONV_FACE[to], why || `${t!.name}: ${convertText(f!)}`, running ? 'running: tap the Trainer to change it (progress kept)' : rep || null])}>
        <span className="tr-cic" aria-hidden="true">{CONV_ICON[to]}</span>
        <span><b>{to === 'thrall' ? 'Make a thrall' : 'Win over'}</b><small>{running ? CONVERT_ING[to] : why || `${to === 'thrall' ? '1 wk' : `${f!.left} wk`}`}</small></span>
      </button>
      <ConvertTrainerPick s={s} act={act} c={m} to={to} chosen={tid} onChoose={setTid} />
    </span>
  );
}

/** A unit's Train rows at its building: the running lesson on top, every skill it may learn there, a captive's conversions. */
export function TrainRows({ s, act, m }: { s: GameState; act: Act; m: Merc }) {
  const building = trainBuilding(m);
  if (!s.base.buildings[building]) return <p className="note" data-testid="train-none">🔒 Build the {building} to train {m.name.split(' ')[0]}.</p>;
  const mine = lessonsOf(s, building).filter(l => l.student === m.id), teaching = lessonsOf(s).find(l => l.trainer === m.id);
  const skills = learnable(m, building), cur = traineeOf(s, building);
  return (
    <div className="tr" data-testid="train-rows" data-building={building}>
      {teaching && <p className="warnline" data-testid="train-busy">🎯 {m.name.split(' ')[0]} teaches at the {teaching.building} this week: stop that lesson first to train {m.thrall ? 'it' : 'them'}.</p>}
      {mine.map(l => <LessonCard key={l.trainer} s={s} l={l} act={act} big />)}
      {cur && cur !== m.id && <p className="note small" data-testid="train-other">🎯 The {building} trains {unitAt(s, cur)?.name} now: a lesson here replaces it (one trainee at a time).</p>}
      {!teaching && <div className="tr-rows">{skills.map(k => <TrainRow key={k} s={s} act={act} building={building} m={m} k={k} running={mine.find(l => l.skill === k && !l.convert)} />)}</div>}
      {!teaching && <ConvertRows s={s} act={act} m={m} />}
      <p className="note small tr-rule">{paceRule()}. A lesson idles the trainee's and the Trainer's places that week, as a quest does.</p>
    </div>
  );
}

/** 🎯 Train on a unit's card: opens its Train rows. */
export function TrainButton({ s, act, m, small }: { s: GameState; act: Act; m: Merc; small?: boolean }) {
  const [open, setOpen] = useState(false), building = trainBuilding(m), l = lessonsOf(s).find(x => x.student === m.id);
  if (m.captive && !s.base.buildings[PIT]) return null;
  return (
    <>
      <button type="button" className={`btn ${small ? 'small' : ''} tr-open${l ? ' on' : ''}`} data-testid="train-open" onClick={() => setOpen(true)}
        {...tip([`Train ${m.name}`, `at the ${building}`, l ? lessonLine(s, l) : 'each skill with its best Trainer and weeks'])}>🎯 {l ? 'Training' : 'Train'}</button>
      <Modal open={open} onClose={() => setOpen(false)} title={`Train ${m.name}`} icon="🎯" wide testid="train-pop">
        <div className="tr-head"><PortraitCard m={m} size="md" stars /><span><b>{m.name}</b><small>{m.captive ? 'captive' : m.thrall ? 'thrall' : 'merc'} · at the {building}</small></span></div>
        <TrainRows s={s} act={act} m={m} />
      </Modal>
    </>
  );
}

// ------------------------------------------------------------ the bench (the building's screen)

/** D-1244: a running conversion lesson: make a thrall / win over, the skill its Trainer works, the weeks done of the total, × stops it. */
function ConvertCard({ s, act, l }: { s: GameState; act: Act; l: Lesson }) {
  const to = l.convert!, st = lessonStatus(s, l), p = convertProgress(s, l), c = unitAt(s, l.student);
  return (
    <span className={`tg-seat${st.teaching ? '' : ' paused'}`} data-testid="seat">
      <Slot state="filled" size="md" label={CONVERT_ING[to]} tip={[lessonLine(s, l).replace(/^[^:]+: /, '')]}>
        <span className="tg-sbody" data-testid="seat-convert">
          <span className="tg-sface">
            <span className="tg-tic tg-big" aria-hidden="true">{CONV_ICON[to]}</span>
            {!st.teaching && <span className="tg-pause"><Badge kind="warn" tip={['Paused', st.reason]} /></span>}
          </span>
          <Gauge size="sm" tone="xp" value={p.full ? Math.max(1, p.total) : p.done} max={Math.max(1, p.total)} label={p.full ? 'done' : `${p.done}/${p.total} wk`} tip={[CONVERT_ING[to], p.text, `works ${l.skill}`]} />
          <span className="note small">{to === 'thrall' ? 'make a thrall' : 'win over'}</span>
          {c && <ConvertTrainerPick s={s} act={act} c={c} to={to} />}
          <span className="tg-live">
            <Chip size="sm" icon={<SkillIcon skill={l.skill} />} n={num(st.wp)} text="work" tip={['The Trainer works', `${l.skill}: ${num(st.wp)} work a week${to === 'merc' ? " against the captive's Resistance" : ''}`]} />
            <Chip size="sm" icon="⏳" n={p.full ? '✓' : wk(st.weeks)} tip={['Weeks left', p.text]} />
          </span>
        </span>
      </Slot>
      <button type="button" className="tg-x" aria-label={`Stop ${CONVERT_ING[to]}`} {...tip([`Stop ${CONVERT_ING[to]}`, 'its progress is lost'])} onClick={() => act({ t: 'endLesson', building: l.building, trainer: l.trainer })}>×</button>
    </span>
  );
}

/** One running lesson: its Trainer (the seat it leaves idle), the skill, the level gauge with the target tick, XP and weeks, −/+ target, Stop. */
function LessonCard({ s, l, act, big }: { s: GameState; l: Lesson; act: Act; big?: boolean }) {
  const student = unitAt(s, l.student), trainer = unitAt(s, l.trainer);
  if (!student) return null;
  if (l.convert) return <ConvertCard s={s} act={act} l={l} />;
  const st = lessonStatus(s, l), sb = skillBar(student, l.skill), frac = sb.need ? Math.min(0.99, sb.xp / sb.need) : 0;
  const stopAt = st.reach < l.target ? st.reach : l.target, top = trainer ? baseLevel(trainer, teacherSkill(l.skill)) : l.target;
  const set = (L: number): void => { act({ t: 'lesson', building: l.building, student: l.student, trainer: l.trainer, skill: l.skill, target: L }); };
  const home = trainer ? seatOf(s, trainer.id) : '';
  return (
    <div className={`tg-run${st.teaching ? '' : ' paused'}${big ? ' big' : ''}`} data-testid="seat" data-skill={l.skill}>
      {trainer && <span className="tg-runt" {...tip([trainer.name, 'Trainer', home ? `teaches from the ${home}: that place idles this week` : 'no Job of its own'])}>
        <PortraitCard m={trainer} size="sm" name={false} badges={[{ kind: 'training', tip: ['Trainer', home ? `the ${home} place idles` : 'teaching'] }]} />
        <small>{trainer.name.split(' ')[0]}{home ? ` · ${home}` : ''}</small>
      </span>}
      <span className="tg-runic" aria-hidden="true"><LessonIcon skill={l.skill} /></span>
      <span className="tg-runb">
        <b className="tg-runk">{l.skill} <span className="tg-runlv">Lv {st.level} → {l.target}</span>{!st.teaching && <Badge kind="warn" tip={['Paused', st.reason]} />}</b>
        <Gauge size="md" tone="xp" value={st.level + frac} max={Math.max(1, l.target)} target={stopAt} label={`${st.level} / ${l.target}`}
          tip={[`${l.skill} Lv ${st.level} → ${l.target}`, st.goal < l.target ? `stops at Lv ${st.goal}, the Trainer's level` : null, sb.need ? `XP ${Math.round(sb.xp)} / ${sb.need}` : null]} />
        <span className="tg-live">
          {st.teaching ? <>
            <Chip size="sm" icon="✦" n={`+${num(Math.round(st.xpWeek))}`} text="XP / wk" tone="xp" tip={['XP a week', `${num(st.wp)} work × ${paceRule().match(/\d+/)?.[0] ?? ''} XP`]} />
            <Chip size="sm" icon="⏳" n={wk(st.weeks)} text="left" tip={['To the target', `${weeksText(st.weeks)} to Lv ${st.reach}`]} />
          </> : <span className="warnline small" data-testid="seat-paused">⏸ {st.reason}</span>}
        </span>
      </span>
      <span className="tg-runctl">
        <span className="tr-lv" data-testid="seat-target" {...tip(['Target level', `Lv ${st.level + 1} to ${top}, the Trainer's own level`])}>
          <button type="button" className="tr-pm" aria-label="Lower target" disabled={l.target <= st.level + 1} onClick={() => set(l.target - 1)}>−</button>
          <span className="tr-tl"><small>target</small><b className="tr-to">{l.target}</b></span>
          <button type="button" className="tr-pm" aria-label="Raise target" disabled={l.target >= top} onClick={() => set(l.target + 1)}>+</button>
        </span>
        <button type="button" className="btn small tg-stop" data-testid="seat-stop" onClick={() => act({ t: 'endLesson', building: l.building, trainer: l.trainer })} {...tip([`Stop the ${l.skill} lesson`, 'both go back to work next week'])}>■ Stop</button>
      </span>
    </div>
  );
}

/** D-1103 point 1455 (the designer: "training pit trainer / training grounds should have option to sort by skills"): a rail's sort, the
 *  listed order (Default) or one skill's level, highest first; its skills are the ones the listed units hold. */
function SkillSort({ ms, by, set }: { ms: Merc[]; by: SkillName | null; set: (k: SkillName | null) => void }) {
  const skills = ALL_SKILLS.filter(k => ms.some(m => (m.skills[k]?.level ?? 0) > 0));
  if (ms.length < 2 || !skills.length) return null;
  return (
    <div className="tg-sort" role="group" aria-label="Sort by a skill" data-testid="train-sort">
      <span className="tg-sortl">Sort: <b>{by ?? 'Default'}</b></span>
      <button type="button" className={`tg-sk all${by ? '' : ' on'}`} aria-pressed={!by} onClick={() => set(null)} {...tip(['Default order'])}>Default</button>
      {skills.map(k => <button key={k} type="button" className={`tg-sk${k === by ? ' on' : ''}`} data-skill={k} aria-pressed={k === by} onClick={() => set(k === by ? null : k)} {...tip([`Sort by ${k}`, 'the highest level first'])}><SkillIcon skill={k} /></button>)}
    </div>
  );
}
const byLevel = (rows: Merc[], k: SkillName | null): Merc[] => (k ? [...rows].sort((a, b) => baseLevel(b, k) - baseLevel(a, k)) : rows);

/**
 * One lesson building's bench (the Training Ground's screen; the Pens' Training Pit part): the running lesson big, the trainee rail.
 * `building`: TRAINING or the Training Pit.
 */
export function LessonBench({ s, cs, act, building }: Pick<ScreenProps, 's' | 'cs' | 'send' | 'act'> & { building: string }) {
  const [who, setWho] = useState<string | null>(null), [by, setBy] = useState<SkillName | null>(null);
  const b = s.base.buildings[building];
  if (!b) return null;
  const lessons = lessonsOf(s, building), cur = traineeOf(s, building), trainee = cur ? unitAt(s, cur) : undefined;
  const places = trainerPlaces(s, building), locked = trainerPlacesLocked(s, building), trainers = trainersOf(s, building);
  const rail = byLevel(studentsOf(s, building).filter(m => m.id !== cur && (canLearnHere(s, building, m) || (m.captive && !!(convertTrainer(s, 'thrall', m.id) || convertTrainer(s, 'merc', m.id))))), by);
  const picked = who ? unitAt(s, who) : undefined;
  return (
    <div className="tg-benches" data-bench={building}>
      <Panel className="tg-bench" testid="bench">
        {trainee ? (
          <div className="tg-now" data-testid="trainee">
            <button type="button" className="tg-tee" onClick={() => setWho(trainee.id)} {...tip([trainee.name, 'Trainee', 'tap: its Train rows'])}>
              <PortraitCard m={trainee} size="md" stars badges={[{ kind: 'training', tip: ['Trainee', seatOf(s, trainee.id) ? `its ${seatOf(s, trainee.id)} place idles` : 'learning'] }]} />
            </button>
            <div className="tg-runs">
              <span className="tg-nowh">🎯 Training <b>{trainee.name.split(' ')[0]}</b></span>
              {lessons.map(l => <LessonCard key={l.trainer} s={s} l={l} act={act} />)}
              <span className="row">
                {places > trainers.length && !lessons.some(l => l.convert) && <button type="button" className="tg-more" data-testid="trainer-open" onClick={() => setWho(trainee.id)}>＋ {trainers.length ? 'A second Trainer' : 'A Trainer'}</button>}
                {locked > 0 && <Slot state="locked" size="md" label="Second Trainer" testid="bench-locked" tip={['Second Trainer', `a Trainer slot upgrade on the ${building} tree (tier 3): two Trainers on one trainee, their XP adds`, 'Tap for Research']} onClick={() => toResearch(cs, act, building)} />}
              </span>
            </div>
          </div>
        ) : (
          <div className="tg-empty" data-testid="seat-open">
            <span className="tg-emptyic" aria-hidden="true">🎯</span>
            <span><b>Nobody trains here this week.</b><small>Pick a trainee below: each skill shows its best Trainer and the weeks.</small></span>
          </div>
        )}
      </Panel>
      {rail.length > 0 && (
        <Panel className="tg-rail" testid="trainee-rail" title={trainee ? 'Train someone else' : 'Pick a trainee'} icon="👥">
          <SkillSort ms={rail} by={by} set={setBy} />
          <div className="tg-faces">{rail.map(m => (
            <button key={m.id} type="button" className="tg-face" data-testid="student-pick" onClick={() => setWho(m.id)} {...tip([m.name, `train at the ${building}`])}>
              <PortraitCard m={m} size="sm" />
              {by && <span className="tg-lv"><SkillIcon skill={by} /> {baseLevel(m, by)}</span>}
            </button>
          ))}</div>
        </Panel>
      )}
      <Modal open={!!picked} onClose={() => setWho(null)} title={picked ? `Train ${picked.name}` : ''} icon="🎯" wide testid="lesson-pop">
        {picked && <>
          <div className="tr-head"><PortraitCard m={picked} size="md" stars /><span><b>{picked.name}</b><small>{picked.captive ? 'captive' : picked.thrall ? 'thrall' : 'merc'} · at the {building}</small></span></div>
          <TrainRows s={s} act={act} m={picked} />
        </>}
      </Modal>
    </div>
  );
}

/** The Training Pit's own screen (the designer, 2026-12-17: "training pit, training ground, and pens each have their own pages"): its
 *  upgrades, what it does, the bench (the thralls' lessons, the captives' conversions). */
export function Pit(props: ScreenProps) {
  const { s, cs, send } = props, b = s.base.buildings[PIT];
  const rules = [PIT, "A thrall learns its skills here (never Intimidation); a captive is made a thrall or won over as a merc.", "Any free merc teaches from its own place, at the skill it teaches, up to its own level.", `${paceRule()}; while a lesson runs, the trainee's and the Trainer's places idle (as on a quest).`];
  const title = <>{PIT} <span className="tg-info" tabIndex={0} {...tip(rules)}>ⓘ</span></>;
  if (!b) return <section className="screen tg"><ScreenHead title={title} cs={cs} send={send} /><p className="note">🔒 Build the {PIT}</p></section>;
  return (
    <section className="screen tg" data-testid="pit">
      <ScreenHead title={title} cs={cs} send={send} right={<Upgrades s={s} name={PIT} cs={cs} send={send} />} />
      <WorkDoes s={s} name={PIT} />
      <LessonBench {...props} building={PIT} />
      <Rest cs={cs} send={send} handled={['lesson', 'endLesson', 'assign', 'unassign', 'open']} />
    </section>
  );
}

/** The Training Ground's screen: its upgrades, what it does, the bench. */
export function Training(props: ScreenProps) {
  const { s, cs, send } = props, b = s.base.buildings[TRAINING];
  const rules = [TRAINING, 'One merc trainee at a time; a second Trainer place opens at tier 3.', "Any free merc teaches from its own place, at the skill it teaches, up to its own level.", `${paceRule()}; while a lesson runs, the trainee's and the Trainer's places idle (as on a quest); a paused lesson costs nothing.`];
  const title = <>{TRAINING} <span className="tg-info" tabIndex={0} {...tip(rules)}>ⓘ</span></>;
  if (!b) return <section className="screen tg"><ScreenHead title={title} cs={cs} send={send} /><p className="note">🔒 Build the {TRAINING}</p></section>;
  return (
    <section className="screen tg" data-testid="training">
      <ScreenHead title={title} cs={cs} send={send} right={<Upgrades s={s} name={TRAINING} cs={cs} send={send} />} />
      <WorkDoes s={s} name={TRAINING} />
      <LessonBench {...props} building={TRAINING} />
      <Rest cs={cs} send={send} handled={['lesson', 'endLesson', 'assign', 'unassign', 'open']} />
    </section>
  );
}


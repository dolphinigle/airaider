// Training Ground (D-0405; design/training.md "Trainer rows and student places"; ui-language.md, the training-contracts stage). One
// bench per trainer: the trainer's portrait under its 🚩 level chip and the XP a week each student gets, then the student seats.
// A filled seat is the student's face, the skill's icon, a gauge from the level now to the target (the tick where it stops) and the
// weeks left; paused, it greys with a ⚠ badge holding the reason; × stops it (tx); a tap changes it (tc). A free seat is a dashed
// + that opens a Popover of the students who could learn (tn); picking one opens the lesson picker over the benches (the engine's
// picker screen: s.screen.id): the student's skills as icon tiles, the teachable ones lit, a target Stepper walking the listed tp
// choices with their XP a week and weeks, one Teach. An empty bench is a dashed + Trainer with the assign choices and their work;
// more benches are a locked silhouette linking to Research. Every number is the engine's (lessonStatus, the choices' previews,
// trainersOf, placesLeft); every press a listed choice. The CLI prints the same screen (`show training`).

import { useEffect, useState } from 'react';
import { ALL_SKILLS, JOBS, type SkillName } from '../../engine/data';
import {
  LEVEL_LESSON, assignEffect, awayIds, baseLevel, canLevelLesson, effLevelText, isLevelLesson, lessonFor, lessonLine, lessonStatus, lessonsOf, levelLessonTo, levelRule, paceRule, paceText, placesLeft, placesLocked, placesPerTrainer, skillAttrText, skillBar, teachable, trainersOf, weeksText,
} from '../../engine/index';
import type { Choice, GameState, Lesson, Merc } from '../../engine/types';
import { SKILL_ICON, buildingImg, byId, findChoice } from '../look';
import { ChoiceBtn } from '../ui';
import { Badge, Chip, Gauge, Panel, Popover, PortraitCard, ScreenHead, Slot, Stepper, num, tip } from '../kit';
import { WorkDoes } from './common';
import { Rest, unitOf } from './parts';
import { toResearch } from './Housing';
import type { ScreenProps } from './props';
import './training.css';
import { SkillIcon } from '../SkillIcon';

type Cs = Pick<ScreenProps, 's' | 'cs' | 'send'>;
const TRAINING = 'Training Ground';
/** The weeks as a chip number: "2 wk", "99+ wk"; null (capped, never) as ∞. */
const wk = (w: number | null): string => (w == null ? '∞' : `${weeksText(w).replace(/ weeks?$/, '')} wk`);
type LessonPv = { skill: string; from: number; target: number; goal: number; reach: number; trainer: string; wp: number; xpWeek: number; weeks: number | null; cap: string; idles: string };
const pvOf = (c: Choice): LessonPv => c.preview as LessonPv;

/** A trainer's pace as the week plays it: the engine's lesson status for this trainer (its wp and xpWeek, read for any student). */
const paceOf = (s: GameState, t: Merc) => lessonStatus(s, { student: '', trainer: t.id, skill: '', target: 0 });
/** The Level lesson's icon (the merc level's 🚩, as the trainer's level chip). */
const LEVEL_ICON = '🚩';
/** A lesson's icon: the skill's, or the Level lesson's flag. */
const LessonIcon = ({ skill }: { skill: string }) => (skill === LEVEL_LESSON ? <span className="gi-emo" aria-hidden="true">{LEVEL_ICON}</span> : <SkillIcon skill={skill} />);

/** A Level lesson's seat: face, the flag, the level now to this week's jump; paused greys it with the reason; × stops, a tap changes. */
function LevelSeat({ s, cs, send, l, onChange }: Cs & { l: Lesson; onChange: (el: HTMLElement, trainer: string, c: Choice) => void }) {
  const student = unitOf(s, l.student);
  if (!student) return null;
  const st = lessonStatus(s, l);
  const stop = findChoice(cs, 'endLesson', c => c.student === student.id);
  const change = cs.find(c => c.cmd.t === 'open' && c.cmd.screen === 'training' && c.cmd.id === student.id);
  const lines = [student.name, lessonLine(s, l).replace(/^[^:]+: /, ''), change ? 'Tap to change' : null];
  return (
    <span className={`tg-seat${st.teaching ? '' : ' paused'}`} data-seat={student.id} data-testid="seat">
      <Slot state="filled" size="md" label={`${student.name}: Level`} tip={lines} onClick={change ? e => onChange(e.currentTarget, l.trainer, change) : undefined}>
        <span className="tg-sbody">
          <span className="tg-sface">
            <PortraitCard m={student} size="sm" name={false} level={false} tip={lines} />
            <span className="tg-skic" aria-hidden="true"><LessonIcon skill={LEVEL_LESSON} /></span>
            {!st.teaching && <span className="tg-pause"><Badge kind="warn" tip={['Paused', st.reason]} /></span>}
          </span>
          <Gauge size="sm" tone="xp" value={st.level} max={Math.max(1, st.goal)} target={st.goal} label={`Lv ${st.level}→${st.goal}`}
            tip={['Level lesson', `Lv ${st.level} → ${st.goal} this week`, levelRule]} />
        </span>
      </Slot>
      {stop && <button type="button" className="tg-x" aria-label={`Stop ${student.name}'s lesson`} {...tip([stop.label], { named: true })} onClick={() => send(stop)}>×</button>}
    </span>
  );
}

/** One student seat: face, skill icon, the level-to-target gauge, the weeks; paused greys it with the reason; × stops, a tap changes. */
function Seat({ s, cs, send, l, onChange }: Cs & { l: Lesson; onChange: (el: HTMLElement, trainer: string, c: Choice) => void }) {
  const student = unitOf(s, l.student);
  if (!student) return null;
  const st = lessonStatus(s, l), sk = l.skill as SkillName, sb = skillBar(student, sk);
  const frac = sb.need ? Math.min(0.99, sb.xp / sb.need) : 0;
  const stop = findChoice(cs, 'endLesson', c => c.student === student.id);
  const change = cs.find(c => c.cmd.t === 'open' && c.cmd.screen === 'training' && c.cmd.id === student.id);
  // the listed retargets (tt: same trainer and skill, another target), nearest below and above the target now
  const tts = cs.filter(c => /^tt/.test(c.id) && c.cmd.t === 'lesson' && c.cmd.student === student.id).sort((a, b) => pvOf(a).target - pvOf(b).target);
  const minusC = tts.filter(c => pvOf(c).target < l.target).pop(), plusC = tts.find(c => pvOf(c).target > l.target);
  const lines = [student.name, lessonLine(s, l).replace(/^[^:]+: /, ''), change ? 'Tap to change' : null];
  const stopAt = st.reach < l.target ? st.reach : l.target;
  return (
    <span className={`tg-seat${st.teaching ? '' : ' paused'}`} data-seat={student.id} data-testid="seat">
      <Slot state="filled" size="md" label={`${student.name}: ${sk}`} tip={lines} onClick={change ? e => onChange(e.currentTarget, l.trainer, change) : undefined}>
        <span className="tg-sbody">
          <span className="tg-sface">
            <PortraitCard m={student} size="sm" name={false} level={false} tip={lines} />
            <span className="tg-skic" aria-hidden="true"><SkillIcon skill={sk} /></span>
            {!st.teaching && <span className="tg-pause"><Badge kind="warn" tip={['Paused', st.reason]} /></span>}
          </span>
          <Gauge size="sm" tone="xp" value={st.level + frac} max={Math.max(1, l.target)} target={stopAt} label={`${st.level}→${l.target}`}
            tip={[`${sk} Lv ${st.level} → ${l.target}`, st.goal < l.target ? `stops at Lv ${st.goal}, the trainer's level` : null, sb.need ? `XP ${Math.round(sb.xp)} / ${sb.need}` : null]} />
          {st.teaching && <Chip size="sm" icon="⏳" n={wk(st.weeks)} tip={['To the target', `${weeksText(st.weeks)} to Lv ${st.reach}`, `+${num(st.xpWeek)} XP a week`]} />}
        </span>
      </Slot>
      {tts.length > 0 && <span className="tg-tstep" data-testid="seat-target"><Stepper value={`🎯${l.target}`} minusC={minusC} plusC={plusC} send={send} tip={['Target level', `${sk} Lv ${st.level} → ${l.target}`]} /></span>}
      {stop && <button type="button" className="tg-x" aria-label={`Stop ${student.name}'s lesson`} {...tip([stop.label], { named: true })} onClick={() => send(stop)}>×</button>}
    </span>
  );
}

/** The students a free seat could take (the tn choices), as faces; the trainer's own teachable skills under each. */
function StudentPicker({ s, list, trainer, onPick }: { s: GameState; list: Choice[]; trainer?: Merc; onPick: (c: Choice) => void }) {
  const rows = list.map(c => ({ c, m: unitOf(s, (c.cmd as { id: string }).id) })).filter((x): x is { c: Choice; m: Merc } => !!x.m);
  const mine = trainer ? rows.filter(x => teachable(x.m, trainer).length || canLevelLesson(x.m, trainer)) : rows;
  return (
    <div className="tg-faces">{(mine.length ? mine : rows).map(({ c, m }) => {
      const sks = trainer ? teachable(m, trainer) : [];
      return (
        <button key={c.id} type="button" className="tg-face" data-testid="student-pick" {...tip([m.name, trainer && canLevelLesson(m, trainer) ? `Level Lv ${m.level} → ${levelLessonTo(m, trainer)} this week` : null, ...sks.map(k => `${k} ${baseLevel(m, k)} → up to ${baseLevel(trainer!, k)}`)], { named: true })} onClick={() => onPick(c)}>
          <PortraitCard m={m} size="sm" />
          {sks.length > 0 && <span className="tg-fsk" aria-hidden="true">{sks.slice(0, 4).map(k => <SkillIcon key={k} skill={k} />)}</span>}
        </button>
      );
    })}</div>
  );
}

/** The lesson picker for the picked student (the engine's picker: the tp choices): skill tiles, a target Stepper, Teach. */
function LessonPicker({ s, cs, send, picked, trainer }: Cs & { picked: Merc; trainer?: string }) {
  const all = cs.filter(c => c.cmd.t === 'lesson' && /^tp/.test(c.id));
  const cur = lessonFor(s, picked.id);
  // the trainers the listed tp choices name (each with a free seat, or the student's own); the row switches between them
  const tids = [...new Set(all.map(c => pvOf(c).trainer))];
  const [tr, setTr] = useState<string | undefined>(() => [trainer, cur?.trainer].find(x => x && tids.includes(x)) ?? tids[0]);
  const own = tr ? all.filter(c => pvOf(c).trainer === tr) : [];
  const opts = own.length ? own : all;
  // per skill, one option per target (the fastest trainer when several teach it), lowest target first
  const bySkill = new Map<string, Choice[]>();
  for (const c of opts) {
    const p = pvOf(c), list = bySkill.get(p.skill) ?? [];
    const at = list.findIndex(x => pvOf(x).target === p.target);
    if (at < 0) list.push(c); else if (pvOf(list[at]!).xpWeek < p.xpWeek) list[at] = c;
    bySkill.set(p.skill, list);
  }
  for (const list of bySkill.values()) list.sort((a, b) => pvOf(a).target - pvOf(b).target);
  const skills = (Object.keys(picked.skills) as SkillName[]).sort((a, b) => Number(bySkill.has(b)) - Number(bySkill.has(a)) || ALL_SKILLS.indexOf(a) - ALL_SKILLS.indexOf(b));
  // the Level lesson's tile first (the designer: the Training Ground is the main way to level a new merc), then the skills
  const lvl = bySkill.has(LEVEL_LESSON);
  const first = cur && cur.trainer === tr && bySkill.has(cur.skill) ? cur.skill : lvl ? LEVEL_LESSON : skills.find(k => bySkill.has(k)) ?? null;
  const [want, setSkill] = useState<string | null>(first);
  const [pick, setPick] = useState<string | null>(null);
  const skill = want && bySkill.has(want) ? want : first;
  const list = skill ? bySkill.get(skill) ?? [] : [];
  const chosen = list.find(c => c.id === pick) ?? list.find(c => cur && cur.trainer === tr && cur.skill === skill && pvOf(c).target === cur.target) ?? list[list.length - 1];
  const i = chosen ? list.indexOf(chosen) : -1, pv = chosen ? pvOf(chosen) : null, isLv = !!pv && pv.skill === LEVEL_LESSON;
  const t = pv ? unitOf(s, pv.trainer) : tr ? unitOf(s, tr) : undefined;
  const why = (k: SkillName): string => {
    const tm = tr ? unitOf(s, tr) : undefined;
    return tm ? `${tm.name}: ${k} ${baseLevel(tm, k) || 'none'}, not above Lv ${baseLevel(picked, k)}` : 'No trainer with a free seat knows it better';
  };
  const row = tids.length > 1 ? tids.map(id => unitOf(s, id)).filter((m): m is Merc => !!m) : [];
  return (
    <div className="tg-lesson" data-testid="lesson-picker">
      {row.length > 0 && <div className="tg-trs" role="group" aria-label="Trainer">{row.map(m => (
        <button key={m.id} type="button" className={`tg-tr${m.id === tr ? ' on' : ''}`} aria-pressed={m.id === tr} data-testid="lesson-trainer"
          {...tip([m.name, cur?.trainer === m.id ? 'teaches this student now' : 'a free seat', ...teachable(picked, m).map(k => `${k} up to Lv ${baseLevel(m, k)}`)], { named: true })}
          onClick={() => { setTr(m.id); setPick(null); }}>
          <PortraitCard m={m} size="xs" name={false} level={false} />
        </button>
      ))}</div>}
      <div className="tg-tiles">{lvl && (
        <button type="button" className={`tg-tile${skill === LEVEL_LESSON ? ' on' : ''}`} aria-pressed={skill === LEVEL_LESSON} data-testid="level-tile"
          {...tip(['Level', `Lv ${picked.level}`, levelRule], { named: true })} onClick={() => { setSkill(LEVEL_LESSON); setPick(null); }}>
          <span className="tg-tic" aria-hidden="true">{LEVEL_ICON}</span>
          <b className="tg-tlv">{picked.level}</b>
        </button>
      )}{skills.map(k => {
        const lit = bySkill.has(k), on = k === skill;
        return (
          <button key={k} type="button" className={`tg-tile${on ? ' on' : ''}${lit ? '' : ' off'}`} aria-pressed={on} aria-disabled={!lit} data-testid="skill-tile"
            {...tip([k, `Lv ${baseLevel(picked, k)} · ${skillAttrText(k)}`, lit ? `teachable up to Lv ${Math.max(...bySkill.get(k)!.map(c => pvOf(c).target))}` : why(k)], { named: true })}
            onClick={() => { if (lit) { setSkill(k); setPick(null); } }}>
            <span className="tg-tic" aria-hidden="true"><SkillIcon skill={k} /></span>
            <b className="tg-tlv">{baseLevel(picked, k)}</b>
            {!lit && <span className="tg-tlock" aria-hidden="true">🔒</span>}
          </button>
        );
      })}</div>
      {pv && chosen && isLv ? (
        <div className="tg-plan" data-testid="level-plan">
          <span className="tg-target" {...tip(['Level lesson', `Lv ${pv.from} → ${pv.target} this week`, levelRule])}>
            <span className="tg-tfrom"><LessonIcon skill={LEVEL_LESSON} /> Lv {pv.from} → {pv.target}</span>
          </span>
          <span className="tg-live">
            {t && !row.length && <PortraitCard m={t} size="xs" tip={[t.name, 'teaches it']} />}
            <Chip size="sm" icon="⏳" text="this week" tip={['A jump a week', `Lv ${pv.from} → ${pv.target} this week`, 'it runs until you stop it']} />
            {pv.idles && <Chip size="sm" icon="💤" tone="warn" tip={['Home Job idles', pv.idles]} />}
          </span>
          <ChoiceBtn c={chosen} send={send} kind="go" title={chosen.label}>Teach</ChoiceBtn>
        </div>
      ) : pv && chosen ? (
        <div className="tg-plan">
          <span className="tg-target">
            <span className="tg-tfrom" aria-hidden="true"><SkillIcon skill={pv.skill} /> {pv.from} →</span>
            <Stepper value={pv.target} minusC={list[i - 1]} plusC={list[i + 1]} send={c => setPick(c.id)} tip={['Target level', `from Lv ${pv.from}`, `up to Lv ${pvOf(list[list.length - 1]!).target}, the trainer's own level`]} />
          </span>
          <span className="tg-live">
            {t && !row.length && <PortraitCard m={t} size="xs" tip={[t.name, 'teaches it']} />}
            <Chip size="sm" icon="✦" n={`+${num(pv.xpWeek)}`} text="/ wk" tone="xp" tip={['XP a week', `${num(pv.wp)} work a week from ${t?.name ?? 'the trainer'}`]} />
            <Chip size="sm" icon="⏳" n={wk(pv.weeks)} tip={['To the target', `${weeksText(pv.weeks)} to Lv ${pv.reach}`]} />
            {pv.cap && <Chip size="sm" icon="⚠" tone="warn" tip={['Capped', pv.cap]} />}
            {pv.idles && <Chip size="sm" icon="💤" tone="warn" tip={['Home Job idles', pv.idles]} />}
          </span>
          <ChoiceBtn c={chosen} send={send} kind="go" title={chosen.label}>Teach</ChoiceBtn>
        </div>
      ) : <p className="tg-none">🔒 Nothing to teach</p>}
    </div>
  );
}

/** The assign choices for an empty bench: faces with their 🚩 level and work a week, the Job each leaves and the projected Prestige. */
function TrainerPicker({ s, list, send }: { s: GameState; list: Choice[]; send: (c: Choice) => void }) {
  const away = new Set(awayIds(s));
  return (
    <div className="tg-assign">{list.map(c => {
      const cmd = c.cmd as { unit: string; building: string; job: number }, id = cmd.unit, m = unitOf(s, id), pv = c.preview as { level?: number; wp?: number } | undefined;
      if (!m) return null;
      const fx = assignEffect(s, id, cmd.building, cmd.job), from = fx.leaves ? s.base.buildings[fx.leaves] : undefined;
      return (
        <button key={c.id} type="button" className="tg-arow" data-testid="trainer-pick" {...tip([c.label], { named: true })} onClick={() => send(c)}>
          <PortraitCard m={m} size="xs" dim={away.has(id)} badges={away.has(id) ? [{ kind: 'away' }] : undefined} />
          <span className="tg-aname">{m.name}</span>
          <Chip size="sm" icon={<SkillIcon skill="Leadership" />} n={pv?.level ?? baseLevel(m, 'Leadership')} />
          {pv?.wp != null ? <Chip size="sm" icon="⚒" n={pv.wp} tip={['Work a week', `${pv.wp}`]} /> : <span />}
          {from ? <span className="tg-leave" data-testid="trainer-leaves" {...tip(['Leaves', from.name], { named: true })}>
            <span aria-hidden="true">⇠</span><img src={buildingImg(from.name, from.tier)} alt="" draggable={false} />
          </span> : <span />}
          {fx.prestige !== 0 ? <span data-testid="trainer-prestige"><Chip size="sm" icon="◆" tone="prestige" delta={fx.prestige}
            tip={['Projected Prestige', `next week ${num(fx.held)} → ${num(fx.after)}`, from ? `${from.name} loses its worker` : null]} /></span> : <span />}
        </button>
      );
    })}</div>
  );
}

export function Training({ s, cs, send, act }: ScreenProps) {
  const [faces, setFaces] = useState<{ el: HTMLElement; trainer: string } | null>(null);
  const [pin, setPin] = useState<{ el: HTMLElement | null; trainer?: string }>({ el: null });
  const [hire, setHire] = useState<HTMLElement | null>(null);
  const pickedId = s.screen.name === 'training' ? s.screen.id : undefined;
  // the lesson picker anchors to the seat that opened it; on a load straight into the picker, to the student's seat or a free one
  useEffect(() => {
    if (!pickedId) { if (pin.el || pin.trainer) setPin({ el: null }); return; }
    if (!pin.el || !pin.el.isConnected) {
      setPin(p => ({ ...p, el: document.querySelector<HTMLElement>(`[data-seat="${pickedId}"] .k-slot`) ?? document.querySelector<HTMLElement>('[data-testid="seat-open"]') ?? document.querySelector<HTMLElement>('.tg .k-stitle') }));
    }
  }, [pickedId, pin.el, pin.trainer]);
  const b = s.base.buildings[TRAINING];
  const rules = [TRAINING, "A trainer teaches a skill the student holds, up to the trainer's own level in it.", `Or a level: ${levelRule}.`,
    `${paceRule()}; the trainer's week is teaching and a taught student's home Job idles; a paused lesson costs nothing.`];
  const title = <>{TRAINING} <span className="tg-info" tabIndex={0} {...tip(rules)}>ⓘ</span></>;
  if (!b) return <section className="screen tg"><ScreenHead title={title} cs={cs} send={send} /><p className="note">🔒 Build the {TRAINING}</p></section>;
  const picked = pickedId ? s.roster.mercs.find(m => m.id === pickedId) : undefined;
  const trainers = trainersOf(s), per = placesPerTrainer(s), locked = placesLocked(s), away = new Set(awayIds(s));
  const job = JOBS[TRAINING]![0]!, jsk = (job.skill ?? 'Leadership') as SkillName, slots = b.jobs[0]!.slots, max = job.max ?? 1;
  const assign = cs.filter(c => c.cmd.t === 'assign');
  const free = cs.filter(c => /^tn\d+$/.test(c.id));
  const stale = lessonsOf(s).filter(l => !trainers.some(t => t.id === l.trainer));
  const research = (): void => toResearch(cs, act, TRAINING);
  const onChange = (el: HTMLElement, trainer: string, c: Choice): void => { setPin({ el, trainer }); send(c); };
  const seats = (ls: Lesson[]) => ls.map(l => (isLevelLesson(l) ? <LevelSeat key={l.student} s={s} cs={cs} send={send} l={l} onChange={onChange} /> : <Seat key={l.student} s={s} cs={cs} send={send} l={l} onChange={onChange} />));
  return (
    <section className="screen tg" data-testid="training">
      <ScreenHead title={title} cs={cs} send={send} />
      <WorkDoes s={s} name={TRAINING} />
      <div className="tg-benches">
        {trainers.map(t => {
          const mine = lessonsOf(s).filter(l => l.trainer === t.id), left = placesLeft(s, t.id), pace = paceOf(s, t);
          const un = findChoice(cs, 'unassign', c => c.unit === t.id), isAway = away.has(t.id);
          const lv = baseLevel(t, jsk);
          const lockedSeat = locked > 0 && mine.length < per + locked;
          return (
            <Panel key={t.id} className="tg-bench" testid="bench">
              <div className="tg-trainer">
                <Chip size="sm" icon={<SkillIcon skill={jsk} />} n={`Lv ${lv}`} tip={[`${jsk} ${effLevelText(t, jsk)}`, "teaches each skill up to the trainer's own level in it"]} />
                <span className="tg-tface">
                  <PortraitCard m={t} size="sm" dim={isAway} badges={isAway ? [{ kind: 'away', tip: ['Away', 'lessons pause this week'] }] : undefined} />
                  {un && <button type="button" className="tg-x" aria-label={`Unassign ${t.name}`} {...tip(['Unassign', un.label], { named: true })} onClick={() => send(un)}>×</button>}
                </span>
                <Chip size="sm" icon="✦" n={num(pace.xpWeek)} text="/ wk" tone="xp"
                  tip={['XP a week, each student', paceText(s, t), `from ${jsk} ${effLevelText(t, jsk)}`]} />
              </div>
              <div className="tg-seats">
                {seats(mine)}
                {Array.from({ length: left }, (_, i) => (
                  <Slot key={`open${i}`} state="empty" size="md" testid="seat-open" label="Free seat"
                    tip={['Free seat', free.length ? 'Tap to pick a student' : 'Nobody here can learn from this trainer']}
                    onClick={e => { if (free.length) setFaces({ el: e.currentTarget, trainer: t.id }); }} />
                ))}
                {lockedSeat && <Slot state="locked" size="md" label="Second seat" tip={['Second seat', 'Student place 2: an upgrade on the Training Ground tree', 'Tap for Research']} onClick={research} />}
              </div>
            </Panel>
          );
        })}
        {Array.from({ length: Math.max(0, slots - trainers.length) }, (_, i) => (
          <Panel key={`hire${i}`} className="tg-bench tg-hire" testid="bench-empty">
            <Slot state="empty" size="md" label="Assign a trainer" testid="trainer-open" tip={['Trainer', assign.length ? 'Tap to assign one' : 'Nobody to assign']}
              onClick={e => { if (assign.length) setHire(e.currentTarget); }}>
              <span className="tg-word">Trainer</span>
            </Slot>
          </Panel>
        ))}
        {stale.length > 0 && (
          <Panel className="tg-bench" testid="bench-stale">
            <div className="tg-trainer"><Slot state="ghost" size="sm" icon={<SkillIcon skill={jsk} />} label="No trainer" tip={['No trainer', 'these lessons pause until their trainer is back in a Trainer slot']} /></div>
            <div className="tg-seats">{seats(stale)}</div>
          </Panel>
        )}
        {slots < max && (
          <button type="button" className="tg-bench tg-more" data-testid="bench-locked" {...tip(['More benches', `${max - slots} more Trainer slot${max - slots === 1 ? '' : 's'}: upgrades on the ${TRAINING} tree`], { named: true })} onClick={research}>
            <span className="tg-lock" aria-hidden="true">🔒</span>
            <span className="tg-up">🌳 Upgrades ▸</span>
          </button>
        )}
      </div>
      <Popover anchor={faces?.el ?? null} open={!!faces && !picked} onClose={() => setFaces(null)} title="Student" testid="student-pop">
        {faces && <StudentPicker s={s} list={free} trainer={unitOf(s, faces.trainer)} onPick={c => { setPin({ el: faces.el, trainer: faces.trainer }); setFaces(null); send(c); }} />}
      </Popover>
      <Popover anchor={hire} open={!!hire && !picked} onClose={() => setHire(null)} title="Trainer" testid="trainer-pop">
        <TrainerPicker s={s} list={assign} send={c => { setHire(null); send(c); }} />
      </Popover>
      {picked && (
        <Popover anchor={pin.el} open onClose={() => { const back = byId(cs, 'tov'); if (back) send(back); }} title={picked.name} testid="lesson-pop">
          <LessonPicker key={picked.id} s={s} cs={cs} send={send} picked={picked} trainer={pin.trainer} />
        </Popover>
      )}
      <Rest cs={cs} send={send} handled={['lesson', 'endLesson', 'assign', 'unassign', 'open']} />
    </section>
  );
}

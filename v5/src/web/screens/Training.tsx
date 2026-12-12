// The lesson bench of the Training Ground and the Training Pit (D-1094 point 36a, D-1096 points 21 to 24, 40; design/captives.md section 3;
// ui-language.md). One bench per building: the one trainee in the middle, its Trainer places around it (one; a second with the tier-3
// upgrade). A Trainer place shows the Trainer's face, the skill it teaches (its icon; Obedience ⛓ at the Pit), a gauge from the trainee's
// level to the target (the tick where it stops), the XP a week and the weeks left; paused, it greys with a ⚠ badge holding the reason;
// × stops it (tx / px), a 🎯 Stepper walks the listed retargets. A Trainer with no lesson is a dashed + that opens the lesson picker on
// the trainee (or picks a trainee first: the tn / pn choices). The empty trainee seat opens the student picker; the picker (the engine's
// picker screen, s.screen.id) shows the trainee's skills as tiles, the teachable ones lit, a target Stepper over the listed choices with
// their XP a week and weeks, one Teach. D-1244 (D-1103 point 1056; was D-1188's ticks on the Obedience lesson): at the Pit a captive's
// picker also offers its conversion with that Trainer, "⛓ Make a thrall · 1 wk" and "🤝 Win over · N wk" (pp…th / wo), a lesson of its
// own: its card shows the skill the Trainer works, the weeks left and the progress. A second Trainer place not bought yet is a locked silhouette linking to Research. Every number is
// the engine's (lessonStatus, the choices' previews, trainersOf, trainerPlaces); every press a listed choice. The CLI prints the same
// bench (`show training`, `show pens`).

import { useEffect, useState } from 'react';
import { ALL_SKILLS, JOBS, type SkillName } from '../../engine/data';
import {
  CONVERT_ING, OBEDIENCE, assignEffect, awayIds, convertProgress, baseLevel, lessonLine, lessonScreen, lessonStatus, lessonsOf, paceRule, skillAttrText, skillBar, teacherSkill, traineeOf, trainerPlaces, trainerPlacesLocked, trainersOf, weeksText,
} from '../../engine/index';
import type { Choice, Convert, GameState, Lesson, Merc } from '../../engine/types';
import { buildingImg, byId, findChoice } from '../look';
import { ChoiceBtn } from '../ui';
import { Badge, Chip, Gauge, Panel, Popover, PortraitCard, ScreenHead, Slot, Stepper, num, tip } from '../kit';
import { WorkDoes } from './common';
import { Rest, Upgrades } from './parts';
import { toResearch } from './Housing';
import type { ScreenProps } from './props';
import './training.css';
import { SkillIcon } from '../SkillIcon';

type Cs = Pick<ScreenProps, 's' | 'cs' | 'send'>;
const TRAINING = 'Training Ground';
/** The building's choice-id letter (base/training.ts): t at the Training Ground, p at the Pit. */
const letter = (b: string): string => (b === TRAINING ? 't' : 'p');
/** Any unit: a merc, a thrall or a captive in the pens (the Pit's trainees). */
const unitAt = (s: GameState, id: string): Merc | undefined => [...s.roster.mercs, ...s.roster.thralls, ...(s.roster.pens ?? [])].find(m => m.id === id);
/** The weeks as a chip number: "2 wk", "99+ wk"; null (capped, never) as ∞. */
const wk = (w: number | null): string => (w == null ? '∞' : `${weeksText(w).replace(/ weeks?$/, '')} wk`);
type LessonPv = { building: string; skill: string; from: number; target: number; goal: number; reach: number; trainer: string; wp: number; xpWeek: number; weeks: number | null; cap: string; idles: string; convert?: Convert; convertWeeks?: number | null };
const pvOf = (c: Choice): LessonPv => c.preview as LessonPv;
/** D-1244: a conversion lesson choice (make a thrall / win over). */
const convOf = (c: Choice): Convert | undefined => (c.cmd.t === 'lesson' ? c.cmd.convert : undefined);
const CONV_FACE: Record<Convert, string> = { thrall: '⛓ Make a thrall', merc: '🤝 Win over' };
const CONV_ICON: Record<Convert, string> = { thrall: '⛓', merc: '🤝' };
const convWeeks = (c: Choice): string => (convOf(c) === 'thrall' ? '1 wk' : `${pvOf(c).convertWeeks ?? '?'} wk`);
/** A lesson's icon: the skill's, or Obedience's chain. */
const LessonIcon = ({ skill }: { skill: string }) => (skill === OBEDIENCE ? <span className="gi-emo" aria-hidden="true">⛓</span> : <SkillIcon skill={skill} />);
/** The trainee's skills a picker shows: a captive's Obedience first at the Pit (D-1244: never a thrall's), then its skills. */
const skillsOf = (m: Merc, building: string): string[] => [...(building !== TRAINING && m.captive && m.obedience ? [OBEDIENCE] : []), ...(Object.keys(m.skills) as SkillName[]).sort((a, b) => ALL_SKILLS.indexOf(a) - ALL_SKILLS.indexOf(b))];

/** D-1244: a running conversion lesson: make a thrall / win over, the skill its Trainer works, the weeks done of the total, × stops it. */
function ConvertCard({ s, cs, send, l }: Cs & { l: Lesson }) {
  const to = l.convert!, st = lessonStatus(s, l), p = convertProgress(s, l), lines = [lessonLine(s, l).replace(/^[^:]+: /, '')];
  const stop = findChoice(cs, 'endLesson', c => c.trainer === l.trainer && c.building === l.building);
  return (
    <span className={`tg-seat${st.teaching ? '' : ' paused'}`} data-testid="seat">
      <Slot state="filled" size="md" label={CONVERT_ING[to]} tip={lines}>
        <span className="tg-sbody" data-testid="seat-convert">
          <span className="tg-sface">
            <span className="tg-tic tg-big" aria-hidden="true">{CONV_ICON[to]}</span>
            {!st.teaching && <span className="tg-pause"><Badge kind="warn" tip={['Paused', st.reason]} /></span>}
          </span>
          <Gauge size="sm" tone="xp" value={p.full ? Math.max(1, p.total) : p.done} max={Math.max(1, p.total)} label={p.full ? 'done' : `${p.done}/${p.total} wk`}
            tip={[CONVERT_ING[to], p.text, `works ${l.skill}`]} />
          <span className="note small">{to === 'thrall' ? 'make a thrall' : 'win over'}</span>
          <span className="tg-live">
            <Chip size="sm" icon={<SkillIcon skill={l.skill} />} n={num(st.wp)} text="work" tip={['The Trainer works', `${l.skill}: ${num(st.wp)} work a week${to === 'merc' ? ' against the captive\'s Resistance' : ''}`]} />
            <Chip size="sm" icon="⏳" n={p.full ? '✓' : wk(st.weeks)} tip={['Weeks left', p.text]} />
          </span>
        </span>
      </Slot>
      {stop && <button type="button" className="tg-x" aria-label={`Stop ${CONVERT_ING[to]}`} {...tip([stop.label], { named: true })} onClick={() => send(stop)}>×</button>}
    </span>
  );
}

/** One Trainer's lesson: its skill icon, the level-to-target gauge, the XP a week and weeks; paused greys it; × stops; 🎯 retargets. */
function LessonCard({ s, cs, send, l }: Cs & { l: Lesson }) {
  const student = unitAt(s, l.student), x = letter(l.building);
  if (!student) return null;
  if (l.convert) return <ConvertCard s={s} cs={cs} send={send} l={l} />;
  const st = lessonStatus(s, l), sb = skillBar(student, l.skill), frac = sb.need ? Math.min(0.99, sb.xp / sb.need) : 0;
  const stop = findChoice(cs, 'endLesson', c => c.trainer === l.trainer && c.building === l.building);
  const tts = cs.filter(c => c.id.startsWith(`${x}t`) && c.cmd.t === 'lesson' && c.cmd.trainer === l.trainer).sort((a, b) => pvOf(a).target - pvOf(b).target);
  const minusC = tts.filter(c => pvOf(c).target < l.target).pop(), plusC = tts.find(c => pvOf(c).target > l.target);
  const stopAt = st.reach < l.target ? st.reach : l.target, lines = [lessonLine(s, l).replace(/^[^:]+: /, '')];
  return (
    <span className={`tg-seat${st.teaching ? '' : ' paused'}`} data-testid="seat">
      <Slot state="filled" size="md" label={`${l.skill}`} tip={lines}>
        <span className="tg-sbody">
          <span className="tg-sface">
            <span className="tg-tic tg-big" aria-hidden="true"><LessonIcon skill={l.skill} /></span>
            {!st.teaching && <span className="tg-pause"><Badge kind="warn" tip={['Paused', st.reason]} /></span>}
          </span>
          <Gauge size="sm" tone="xp" value={st.level + frac} max={Math.max(1, l.target)} target={stopAt} label={`${st.level}→${l.target}`}
            tip={[`${l.skill} Lv ${st.level} → ${l.target}`, st.goal < l.target ? `stops at Lv ${st.goal}, the Trainer's level` : null, sb.need ? `XP ${Math.round(sb.xp)} / ${sb.need}` : null]} />
          {st.teaching && <span className="tg-live">
            <Chip size="sm" icon="✦" n={`+${num(Math.round(st.xpWeek))}`} text="/ wk" tone="xp" tip={['XP a week', `${num(st.wp)} work × ${paceRule().match(/\d+/)?.[0] ?? ''} XP`]} />
            <Chip size="sm" icon="⏳" n={wk(st.weeks)} tip={['To the target', `${weeksText(st.weeks)} to Lv ${st.reach}`]} />
          </span>}
        </span>
      </Slot>
      {tts.length > 0 && <span className="tg-tstep" data-testid="seat-target"><Stepper value={`🎯${l.target}`} minusC={minusC} plusC={plusC} send={send} tip={['Target level', `${l.skill} Lv ${st.level} → ${l.target}`]} /></span>}
      {stop && <button type="button" className="tg-x" aria-label={`Stop the ${l.skill} lesson`} {...tip([stop.label], { named: true })} onClick={() => send(stop)}>×</button>}
    </span>
  );
}

/** D-1103 point 1455 (the designer: "training pit trainer / training grounds should have option to sort by skills"): a picker's sort, the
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
const byLevel = <T extends { m: Merc }>(rows: T[], k: SkillName | null): T[] => (k ? [...rows].sort((a, b) => baseLevel(b.m, k) - baseLevel(a.m, k)) : rows);

/** The trainees a free seat could take (the tn / pn choices), as faces. */
function StudentPicker({ s, list, onPick }: { s: GameState; list: Choice[]; onPick: (c: Choice) => void }) {
  const [by, setBy] = useState<SkillName | null>(null);
  const rows = byLevel(list.map(c => ({ c, m: unitAt(s, (c.cmd as { id: string }).id) })).filter((x): x is { c: Choice; m: Merc } => !!x.m), by);
  return (
    <>
      <SkillSort ms={rows.map(r => r.m)} by={by} set={setBy} />
      <div className="tg-faces">{rows.map(({ c, m }) => (
        <button key={c.id} type="button" className="tg-face" data-testid="student-pick" {...tip([m.name, c.label], { named: true })} onClick={() => onPick(c)}>
          <PortraitCard m={m} size="sm" />
          {by && <span className="tg-lv"><SkillIcon skill={by} /> {baseLevel(m, by)}</span>}
        </button>
      ))}</div>
    </>
  );
}

/** The lesson picker for the picked trainee (the engine's picker: the tp / pp choices): the Trainer, skill tiles, a target Stepper, Teach. */
function LessonPicker({ s, cs, send, building, picked, trainer }: Cs & { building: string; picked: Merc; trainer?: string }) {
  const x = letter(building), every = cs.filter(c => c.cmd.t === 'lesson' && c.id.startsWith(`${x}p`)), all = every.filter(c => !convOf(c));
  const tids = [...new Set(every.map(c => pvOf(c).trainer))];
  const [tr, setTr] = useState<string | undefined>(() => (trainer && tids.includes(trainer) ? trainer : tids[0]));
  const opts = tr ? all.filter(c => pvOf(c).trainer === tr) : all, convs = every.filter(c => !!convOf(c) && (!tr || pvOf(c).trainer === tr));
  const bySkill = new Map<string, Choice[]>();
  for (const c of opts) { const p = pvOf(c), list = bySkill.get(p.skill) ?? []; list.push(c); bySkill.set(p.skill, list); }
  for (const list of bySkill.values()) list.sort((a, b) => pvOf(a).target - pvOf(b).target);
  const skills = skillsOf(picked, building).sort((a, b) => Number(bySkill.has(b)) - Number(bySkill.has(a)));
  const first = skills.find(k => bySkill.has(k)) ?? null;
  const [want, setSkill] = useState<string | null>(first);
  const [pick, setPick] = useState<string | null>(null);
  const skill = want && bySkill.has(want) ? want : first;
  const list = skill ? bySkill.get(skill) ?? [] : [];
  const plain = list.find(c => c.id === pick) ?? list[list.length - 1];
  const chosen = plain, shown = chosen;
  const i = plain ? list.indexOf(plain) : -1, pv = shown ? pvOf(shown) : null, t = tr ? unitAt(s, tr) : undefined;
  const why = (k: string): string => (t ? `${t.name}: ${teacherSkill(k)} ${baseLevel(t, teacherSkill(k)) || 'none'}, not above Lv ${baseLevel(picked, k)}` : 'No Trainer knows it better');
  const row = tids.map(id => unitAt(s, id)).filter((m): m is Merc => !!m);
  return (
    <div className="tg-lesson" data-testid="lesson-picker">
      {row.length > 1 && <div className="tg-trs" role="group" aria-label="Trainer">{row.map(m => (
        <button key={m.id} type="button" className={`tg-tr${m.id === tr ? ' on' : ''}`} aria-pressed={m.id === tr} data-testid="lesson-trainer"
          {...tip([m.name, 'Trainer'], { named: true })} onClick={() => { setTr(m.id); setPick(null); }}>
          <PortraitCard m={m} size="xs" name={false} level={false} />
        </button>
      ))}</div>}
      <div className="tg-tiles">{skills.map(k => {
        const lit = bySkill.has(k), on = k === skill;
        return (
          <button key={k} type="button" className={`tg-tile${on ? ' on' : ''}${lit ? '' : ' off'}`} aria-pressed={on} aria-disabled={!lit} data-testid="skill-tile"
            {...tip([k, `Lv ${baseLevel(picked, k)}${k === OBEDIENCE ? ' · every captive request asks it' : ` · ${skillAttrText(k as SkillName)}`}`, lit ? `teachable up to Lv ${Math.max(...bySkill.get(k)!.map(c => pvOf(c).target))}` : why(k)], { named: true })}
            onClick={() => { if (lit) { setSkill(k); setPick(null); } }}>
            <span className="tg-tic" aria-hidden="true"><LessonIcon skill={k} /></span>
            <b className="tg-tlv">{baseLevel(picked, k)}</b>
            {!lit && <span className="tg-tlock" aria-hidden="true">🔒</span>}
          </button>
        );
      })}</div>
      {pv && shown ? (
        <div className="tg-plan">
          <span className="tg-target">
            <span className="tg-tfrom" aria-hidden="true"><LessonIcon skill={pv.skill} /> {pv.from} →</span>
            <Stepper value={pv.target} minusC={list[i - 1]} plusC={list[i + 1]} send={c => setPick(c.id)} tip={['Target level', `from Lv ${pv.from}`, `up to Lv ${pvOf(list[list.length - 1]!).target}, the Trainer's own level`]} />
          </span>
          <span className="tg-live">
            {t && row.length < 2 && <PortraitCard m={t} size="xs" tip={[t.name, 'teaches it']} />}
            <Chip size="sm" icon="✦" n={`+${num(pv.xpWeek)}`} text="/ wk" tone="xp" tip={['XP a week', `${num(pv.wp)} work a week from ${t?.name ?? 'the Trainer'}`]} />
            <Chip size="sm" icon="⏳" n={wk(pv.weeks)} tip={['To the target', `${weeksText(pv.weeks)} to Lv ${pv.reach}`]} />
            {pv.cap && <Chip size="sm" icon="⚠" tone="warn" tip={['Capped', pv.cap]} />}
            {pv.idles && <Chip size="sm" icon="💤" tone="warn" tip={['Home Job idles', pv.idles]} />}
          </span>
          <ChoiceBtn c={chosen} send={send} kind="go" title={chosen?.label}>Teach</ChoiceBtn>
        </div>
      ) : <p className="tg-none">🔒 Nothing to teach</p>}
      {convs.length > 0 && <div className="tg-conv" data-testid="convert-picks">{convs.map(c => (
        <ChoiceBtn key={c.id} c={c} send={send} kind="small" title={c.label}>{CONV_FACE[convOf(c)!]} · {convWeeks(c)}</ChoiceBtn>
      ))}</div>}
    </div>
  );
}

/** The assign choices for an empty Trainer place: faces with the Job's skill level and work a week, the Job each leaves and the projected Prestige. */
function TrainerPicker({ s, list, send, skill }: { s: GameState; list: Choice[]; send: (c: Choice) => void; skill: SkillName }) {
  const away = new Set(awayIds(s)), [by, setBy] = useState<SkillName | null>(null), shown = by ?? skill;
  const rows = byLevel(list.map(c => ({ c, m: unitAt(s, (c.cmd as { unit: string }).unit) })).filter((x): x is { c: Choice; m: Merc } => !!x.m), by); // point 1455
  return (
    <>
    <SkillSort ms={rows.map(r => r.m)} by={by} set={setBy} />
    <div className="tg-assign">{rows.map(({ c, m }) => {
      const cmd = c.cmd as { unit: string; building: string; job: number }, id = cmd.unit, pv = c.preview as { level?: number; wp?: number } | undefined;
      const fx = assignEffect(s, id, cmd.building, cmd.job), from = fx.leaves ? s.base.buildings[fx.leaves] : undefined;
      return (
        <button key={c.id} type="button" className="tg-arow" data-testid="trainer-pick" {...tip([c.label], { named: true })} onClick={() => send(c)}>
          <PortraitCard m={m} size="xs" dim={away.has(id)} badges={away.has(id) ? [{ kind: 'away' }] : undefined} />
          <span className="tg-aname">{m.name}</span>
          <Chip size="sm" icon={<SkillIcon skill={shown} />} n={baseLevel(m, shown)} />
          {pv?.wp != null ? <Chip size="sm" icon="⚒" n={pv.wp} tip={['Work a week', `${pv.wp}`]} /> : <span />}
          {from ? <span className="tg-leave" data-testid="trainer-leaves" {...tip(['Leaves', from.name], { named: true })}>
            <span aria-hidden="true">⇠</span><img src={buildingImg(from.name, from.tier)} alt="" draggable={false} />
          </span> : <span />}
          {fx.prestige !== 0 ? <span data-testid="trainer-prestige"><Chip size="sm" icon="◆" tone="prestige" delta={fx.prestige}
            tip={['Projected Prestige', `next week ${num(fx.held)} → ${num(fx.after)}`, from ? `${from.name} loses its worker` : null]} /></span> : <span />}
        </button>
      );
    })}</div>
    </>
  );
}

/**
 * One lesson building's bench (the Training Ground's screen; the Pens' Training Pit part): the trainee, each Trainer place with its
 * lesson, the pickers. `building`: TRAINING or the Training Pit.
 */
export function LessonBench({ s, cs, send, act, building }: Pick<ScreenProps, 's' | 'cs' | 'send' | 'act'> & { building: string }) {
  const [faces, setFaces] = useState<HTMLElement | null>(null);
  const [pin, setPin] = useState<{ el: HTMLElement | null; trainer?: string }>({ el: null });
  const [hire, setHire] = useState<HTMLElement | null>(null);
  const x = letter(building), scr = lessonScreen(building), pickedId = s.screen.name === scr ? s.screen.id : undefined;
  useEffect(() => {
    if (!pickedId) { if (pin.el || pin.trainer) setPin({ el: null }); return; }
    if (!pin.el || !pin.el.isConnected) setPin(p => ({ ...p, el: document.querySelector<HTMLElement>(`[data-bench="${building}"] [data-testid="trainee"]`) }));
  }, [pickedId, pin.el, pin.trainer, building]);
  const b = s.base.buildings[building];
  if (!b) return null;
  const picked = pickedId ? unitAt(s, pickedId) : undefined, trainers = trainersOf(s, building), places = trainerPlaces(s, building), locked = trainerPlacesLocked(s, building);
  const job = JOBS[building]![0]!, jsk = (job.skill ?? 'Leadership') as SkillName, away = new Set(awayIds(s));
  const assign = cs.filter(c => c.cmd.t === 'assign' && c.cmd.building === building), free = cs.filter(c => new RegExp(`^${x}n\\d+$`).test(c.id));
  const cur = traineeOf(s, building), trainee = cur ? unitAt(s, cur) : undefined, change = trainee ? byId(cs, `${x}n${trainee.id.replace(/^\D+/, '')}`) : undefined;
  const stale = lessonsOf(s, building).filter(l => !trainers.some(t => t.id === l.trainer));
  const research = (): void => toResearch(cs, act, building);
  return (
    <div className="tg-benches" data-bench={building}>
      <Panel className="tg-bench" testid="bench">
        <span className="tg-trainee" data-testid="trainee">
          {trainee ? (
            <Slot state="filled" size="md" label={`Trainee: ${trainee.name}`} tip={[trainee.name, `Lv ${trainee.level}`, change ? 'Tap to change the lesson' : null]} onClick={change ? e => { setPin({ el: e.currentTarget }); send(change); } : undefined}>
              <PortraitCard m={trainee} size="sm" tip={[trainee.name, `Lv ${trainee.level}`]} />
            </Slot>
          ) : (
            <Slot state="empty" size="md" testid="seat-open" label="Trainee" tip={['Trainee', free.length ? 'Tap to pick who learns' : 'Nobody here can learn from these Trainers']}
              onClick={e => { if (free.length) setFaces(e.currentTarget); }}>
              <span className="tg-word">Trainee</span>
            </Slot>
          )}
        </span>
        <div className="tg-seats">
          {trainers.map(t => {
            const l = lessonsOf(s, building).find(y => y.trainer === t.id), un = findChoice(cs, 'unassign', c => c.unit === t.id), isAway = away.has(t.id);
            const sk = l ? (l.convert ? l.skill as SkillName : teacherSkill(l.skill)) : jsk; // D-1244: a conversion's Trainer works l.skill
            return (
              <span key={t.id} className="tg-trainer" data-testid="trainer">
                {(l || baseLevel(t, sk) > 0) && <Chip size="sm" icon={<SkillIcon skill={sk} />} n={`Lv ${baseLevel(t, sk)}`} tip={[`${sk} ${baseLevel(t, sk)}`, "teaches up to the Trainer's own level in it"]} />}
                <span className="tg-tface">
                  <PortraitCard m={t} size="sm" dim={isAway} badges={isAway ? [{ kind: 'away', tip: ['Away', 'its lesson pauses this week'] }] : undefined} />
                  {un && <button type="button" className="tg-x" aria-label={`Unassign ${t.name}`} {...tip(['Unassign', un.label], { named: true })} onClick={() => send(un)}>×</button>}
                </span>
                {l ? <LessonCard s={s} cs={cs} send={send} l={l} />
                  : <Slot state="empty" size="md" testid="lesson-open" label="Teach" tip={['No lesson', trainee ? `Tap to choose what ${t.name} teaches ${trainee.name}` : 'Pick a trainee first']}
                    onClick={e => { if (trainee && change) { setPin({ el: e.currentTarget, trainer: t.id }); send(change); } else if (free.length) setFaces(e.currentTarget); }}>
                    <span className="tg-word">Teach</span>
                  </Slot>}
              </span>
            );
          })}
          {Array.from({ length: Math.max(0, places - trainers.length) }, (_, i) => (
            <Slot key={`hire${i}`} state="empty" size="md" label="Assign a Trainer" testid="trainer-open" tip={['Trainer', assign.length ? 'Tap to assign one' : 'Nobody to assign']}
              onClick={e => { if (assign.length) setHire(e.currentTarget); }}>
              <span className="tg-word">Trainer</span>
            </Slot>
          ))}
          {locked > 0 && <Slot state="locked" size="md" label="Second Trainer" testid="bench-locked" tip={['Second Trainer', `a Trainer slot upgrade on the ${building} tree (tier 3): two Trainers on one trainee, their XP adds`, 'Tap for Research']} onClick={research} />}
          {stale.map(l => <LessonCard key={l.trainer} s={s} cs={cs} send={send} l={l} />)}
        </div>
      </Panel>
      <Popover anchor={faces} open={!!faces && !picked} onClose={() => setFaces(null)} title="Trainee" testid="student-pop">
        {faces && <StudentPicker s={s} list={free} onPick={c => { setPin({ el: faces }); setFaces(null); send(c); }} />}
      </Popover>
      <Popover anchor={hire} open={!!hire && !picked} onClose={() => setHire(null)} title="Trainer" testid="trainer-pop">
        <TrainerPicker s={s} list={assign} skill={jsk} send={c => { setHire(null); send(c); }} />
      </Popover>
      {picked && (
        <Popover anchor={pin.el} open onClose={() => { const back = byId(cs, `${x}ov`); if (back) send(back); }} title={picked.name} testid="lesson-pop">
          <LessonPicker key={picked.id} s={s} cs={cs} send={send} building={building} picked={picked} trainer={pin.trainer} />
        </Popover>
      )}
    </div>
  );
}

export function Training(props: ScreenProps) {
  const { s, cs, send } = props, b = s.base.buildings[TRAINING];
  const rules = [TRAINING, 'One merc trainee at a time; a second Trainer place opens at tier 3.', "A Trainer works at the skill it teaches, up to its own level in it.", `${paceRule()}; the Trainer's week is teaching and the trainee's home Job idles; a paused lesson costs nothing.`];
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

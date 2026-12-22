// JobSlots (ui-language.md section 3 "Domain parts"; Building, Jobs): one row of Slots per Job. A filled Slot is the worker's face
// with the Job skill's icon and level as a corner badge and the work it puts in a week small under it (jobOutput, the engine's
// number; the working-level formula in the tip); × sends the listed unassign choice. Each '+' opens a Popover of the listed assign
// choices for that Job, in the engine's order, each with its preview's work. The Job's icon and name show only on a building with two
// or more Jobs; who can take it (D-0842, D-0844) shows on every row as icons (JobWhoIcons), and the picker names the units it refuses. Display only: every press is a listed choice, every number the engine's. `compact` (the Job board's tiles): round xs
// faces, the work in the tip only, a Job's icon (no name) on a multi-Job building, more than six slots in a row folded into '+n'.
// `hold` (the Job board's idle tray): while a face is held, a '+' or a worker's slot takes it (jobdrag.ts plans the drop on the
// board's own listed choices; lit or dimmed by legalDrops) instead of opening the picker.

import { useState, type ReactNode } from 'react';
import type { BuildingState, Choice, GameState, Merc } from '../../engine/types';
import type { SkillName } from '../../engine/data/content';
import { JOBS } from '../../engine/data';
import { LESSON_BUILDINGS, activeNodes, buildingGlyph, activeSlots, awayIds, placeTier, placeName, placeShut, effLevelText, healFee, injuryLabel, worstInjury, jobOf, jobOutput, jobWho, skillGlyph, starCap, trainedLevel, whoRefusedText } from '../../engine/index';
import { findChoice, trainingAt, unitById } from '../look';
import { StarRow, JobWhoIcons } from '../icons';
import { Badge, Chip, Popover, PortraitCard, Slot, num, tip, type BadgeSpec } from '../kit';
import { dropKey, type DropAt } from './jobdrag';
import type { ScreenProps } from './props';
import { SkillIcon } from '../SkillIcon';
import { BuildingIcon } from '../BuildingIcon';
import './jobs.css'; // the slots' own styles (the Building card's Jobs; the old board's tiles are gone, D-1103 point 917)

type Send = ScreenProps['send'];

/** A face held from the Job board's idle tray: where it may go (dropKey → legal, null: no change), the target under the pointer, the drop. */
export interface SlotHold { unit: string | null; legal: Map<string, boolean | null> | null; over: string | null; drop: (at: DropAt) => void }
/** A compact row shows at most this many slots, then '+n'. */
const CAP = 6;
/** A drop target's drag states while a face is held. */
const dropState = (hold: SlotHold | undefined, at: DropAt) => {
  if (!hold?.unit) return {};
  const key = dropKey(at), ok = hold.legal?.get(key);
  return { lit: ok === true, dim: ok === false, over: hold.over === key };
};

/** A Job's icon: its skill's glyph, else the Patient's bed, the Trainee's cap or work. */
export function jobIcon(building: string, k: number): ReactNode {
  const j = JOBS[building]?.[k];
  return !j ? '⚒️' : j.skill ? <SkillIcon skill={j.skill} /> : j.kind === 'patient' ? '🛌' : j.kind === 'trainee' ? '🎓' : '⚒️';
}

/** The skill-level corner badge ('🏃4'): the Job skill's icon and the merc's level in it. */
function SkillBadge({ skill, level }: { skill: SkillName; level: number }) {
  return <span className="jb-skill" aria-hidden="true"><span className="jb-sk-ic"><SkillIcon skill={skill} /></span>{num(level)}</span>;
}

/** The tip of a bought slot whose upgrade is dark (D-0307: disabled, dimmed to 0% by a Prestige shortfall, or after a dark upgrade): it holds nobody's work. */
function darkTip(s: GameState, b: BuildingState, k: number): string[] {
  const es = s.base.prestige.entries.filter(e => e.kind === 'upgrade' && e.building === b.name && e.node?.split('#')[0] === `slot${k}`);
  return ['Slot dark', ...(es.some(e => e.disabled) ? ['Its upgrade is disabled', 'Enable it under ◆ in use'] : es.some(e => e.eff <= 0) ? ['Prestige short: its upgrade runs at 0%'] : ['An upgrade before it is dark'])];
}

/**
 * One filled slot: the face (dimmed with 🥾 when away), the skill badge, the week's work under it, × on hover or after a tap (none while a tray face is held). `dark`:
 * the worker sits past the slots usable this week (activeSlots), so works nothing: dimmed, no work number.
 */
function Worker({ s, b, k, id, away, training, dark, cs, send, compact, hold }: { s: GameState; b: BuildingState; k: number; id: string; away: boolean; training?: string; dark: boolean; cs: Choice[]; send: Send; compact?: boolean; hold?: SlotHold }) {
  const [open, setOpen] = useState(false);
  const m = unitById(s, id), j = JOBS[b.name]![k]!;
  const un = findChoice(cs, 'unassign', c => c.unit === id);
  const wp = j.kind === 'worker' && !dark ? jobOutput(s, id, b.name, k) : null;
  const sk = j.skill && m ? j.skill : null;
  const dt = dark ? darkTip(s, b, k) : [];
  // D-0662: a Patient's treatment fee, in the open under the face (red "can't pay" while gold is short of it)
  const fee = j.kind === 'patient' && m?.injuries.length ? healFee(m) : null, cant = fee != null && s.gold < fee;
  const lines = [m?.name ?? id, sk && m ? `${skillGlyph(sk)} ${sk} ${effLevelText(m, sk)}` : j.name, wp != null ? `${num(wp)} work a week` : null, fee != null ? `Treatment ${fee} gold when healed${cant ? ": can't pay" : ''}` : null, away ? 'Away this week: the slot idles' : null, training ? `🎯 Training at the ${training} this week: the slot idles` : null, ...dt];
  // The designer: "for workers assigned to workplace, add icon on their face card in the workplace if their skill on that is at or
  // exceeding their skill soft cap": the Job's skill at its star's cap (starCap), where it takes only a sliver of XP
  const st = sk && m ? m.skills[sk] : undefined, capped = j.kind === 'worker' && !!st && st.level >= starCap(st.star);
  const capTip = capped && sk && st ? [`${sk} is at its limit`, `Lv ${st.level}: a ${st.star}★ skill grows very slowly past Lv ${starCap(st.star)}`, 'another Job, or a lesson in another skill, would teach more'] : [];
  const badges: BadgeSpec[] = dark ? [{ kind: 'lock', tip: dt }] : away ? [{ kind: 'away', tip: ['Away this week'] }] : training ? [{ kind: 'training', tip: ['Training', `at the ${training} this week: the slot idles`] }] : capped ? [{ kind: 'capped', tip: capTip }] : [];
  if (capped) lines.push(...capTip.slice(0, 2));
  const at: DropAt = { building: b.name, job: k, unit: id }, size = compact ? 'xs' : 'sm';
  return (
    <span className={`jb-w${open ? ' open' : ''}${dark ? ' dark' : ''}`} data-testid="job-worker" data-unit={id}>
      <Slot state="filled" size={size} label={lines[0]!} tip={lines} drop={hold ? at : undefined} {...dropState(hold, at)}
        onClick={() => (hold?.unit ? hold.drop(at) : setOpen(o => !o))}>
        {m ? <PortraitCard m={m} size={size} level={false} name={false} dim={away || !!training || dark} badges={badges} tip={lines} work={j.kind === 'worker' && sk ? (sk as SkillName) : undefined} /> : null}
        {sk && m && <SkillBadge skill={sk} level={trainedLevel(m, sk)} />}
      </Slot>
      {wp != null && !compact && <span className="jb-wp" {...tip(['Work a week', `${num(wp)}`])}>{num(wp)}</span>}
      {fee != null && !compact && <span className={`jb-wp jb-fee${cant ? ' short' : ''}`} data-testid="heal-fee" {...tip(['Treatment fee', `${fee} gold when healed`, cant ? "can't pay: short of gold, the injury waits" : null])}>🪙{num(fee)}{cant ? " can't pay" : ''}</span>}
      {un && !hold?.unit && <button type="button" className="jb-x" aria-label={`Unassign ${m?.name ?? id}`} {...tip([`Unassign ${m?.name ?? id}`], { named: true })} onClick={() => send(un)}>×</button>}
    </span>
  );
}

/** A row in the assign Popover: the face, the skill badge, the preview's work, the away badge and the icon of the workplace a busy merc moves from; D-1143: the work no tile would take, in the open. */
function Pick({ s, c, j, send, done }: { s: GameState; c: Choice; j: (typeof JOBS)[string][number]; send: Send; done: () => void }) {
  const cmd = c.cmd as { unit: string }, m = unitById(s, cmd.unit) as Merc | undefined, pv = c.preview as { level?: number; wp?: number; from?: number; to?: number; unused?: number; unusedWhy?: string } | undefined;
  const away = awayIds(s).includes(cmd.unit), now = m ? jobOf(s, m.id) : null;
  const where = now ? `${JOBS[now.building]?.[now.job]?.name ?? 'Job'} at ${now.building}` : null;
  return (
    <button type="button" className="jb-pick" data-testid="assign-pick" {...tip([c.label], { named: true })} onClick={() => { done(); send(c); }}>
      {m && <PortraitCard m={m} size="xs" level={false} dim={away} />}
      <span className="jb-pname">{m?.name ?? cmd.unit}</span>
      {j.skill && m && <span className="jb-plv"><SkillIcon skill={j.skill} />{num(trainedLevel(m, j.skill))}<StarRow n={m.skills[j.skill as SkillName]?.star ?? 0} size="sm" tip={['Stars', `${j.skill}: how far this merc can grow it`]} /></span>}
      {j.kind === 'patient' && m?.injuries.length ? <span className="jb-pinj" data-testid="assign-injury">🩹 {injuryLabel(worstInjury(m)!)} · treatment 🪙{num(healFee(m))} when healed{s.gold < healFee(m) ? ": can't pay" : ''}</span> : null}
      {pv?.wp != null && j.kind === 'worker' && <Chip size="sm" icon="⚒️" n={pv.wp} tip={['Work a week', `${num(pv.wp)}`, pv.level != null && j.skill ? `works at ${j.skill} ${num(pv.level)}` : null]} />}
      {pv?.from != null && pv.to != null && j.kind === 'worker' && <span className="jb-after" data-testid="assign-after" {...tip(['Building work a week', `${num(pv.from)} → ${num(pv.to)}`])}>{num(pv.from)} → {num(pv.to)}</span>}
      {away && <Badge kind="away" tip={['Away this week', 'the slot idles until the squad is back']} />}
      {/* D-1103 point 1930 (the designer: "the assign menu, instead of warning sign, should have the icon of the workplace they are on") */}
      {where && now && (buildingGlyph(now.building)
        ? <span className="jb-where" data-testid="assign-where" {...tip(['Busy elsewhere', `moves from ${where}`])}><BuildingIcon name={now.building} tier={s.base.buildings[now.building]?.tier} /></span>
        : <Badge kind="warn" tip={['Busy elsewhere', `moves from ${where}`]} />)}
      {pv?.unused != null && <span className="jb-unused" data-testid="assign-unused">⚠ {num(pv.unused)} of its work unused: {pv.unusedWhy}</span>}
    </button>
  );
}

/**
 * One Job's row: its icon and name (two or more Jobs only), the workers, then a '+' per free usable slot (greyed with the reason when
 * nobody can), then the bought slots whose upgrade is dark as locked Slots. Usable slots are the engine's activeSlots (what the week
 * and the assign choices count); a worker past them is drawn dark.
 */
function JobRow({ s, b, k, multi, cs, send, compact, hold }: { s: GameState; b: BuildingState; k: number; multi: boolean; cs: Choice[]; send: Send; compact?: boolean; hold?: SlotHold }) {
  const j = JOBS[b.name]![k]!, js = b.jobs[k]!, away = new Set(awayIds(s)), train = trainingAt(s); // D-1103 point 1472
  const assign = cs.filter(c => c.cmd.t === 'assign' && c.cmd.building === b.name && c.cmd.job === k);
  const [at, setAt] = useState<HTMLElement | null>(null);
  const usable = activeSlots(activeNodes(s, b), k, b.name);
  const free = Math.max(0, usable - js.workers.length), dark = Math.max(0, js.slots - Math.max(usable, js.workers.length));
  const who = jobWho(j), refused = whoRefusedText(s, j);
  const nobody = `${j.skill ? `Nobody free knows ${skillGlyph(j.skill)} ${j.skill}` : 'Nobody free'}${j.who !== 'any' ? ` (${who.text})` : ''}`;
  const [more, setMore] = useState(false), size = compact ? 'xs' : 'sm';
  // compact: past CAP slots, keep one '+' (when any is free) and the first workers, the rest folded into '+n' (a tap unfolds them)
  let showW = js.workers.length, showF = free;
  const fold = !!compact && js.workers.length + free > CAP;
  if (fold && !more) { showF = free > 0 ? Math.min(free, Math.max(1, CAP - 1 - js.workers.length)) : 0; showW = Math.min(js.workers.length, CAP - 1 - showF); }
  const hiddenW = js.workers.slice(showW), hiddenF = free - showF, hidden = hiddenW.length + hiddenF;
  const here: DropAt = { building: b.name, job: k };
  return (
    <div className="jb-row" data-testid="job-row" data-job={k}>
      <span className="jb-job">{multi && <span className="jb-jname" {...tip([j.name, j.skill ? `${skillGlyph(j.skill)} ${j.skill}` : null, who.text])}><span className="jb-jic" aria-hidden="true">{jobIcon(b.name, k)}</span>{!compact && j.name}</span>}<JobWhoIcons j={j} small={compact} /></span>
      <span className="jb-slots">
        {js.workers.slice(0, showW).map((id, i) => <Worker key={id} s={s} b={b} k={k} id={id} away={away.has(id)} training={train.get(id)} dark={i >= usable} cs={cs} send={send} compact={compact} hold={hold} />)}
        {Array.from({ length: showF }, (_, i) => assign.length || hold?.unit
          ? <Slot key={`f${i}`} state="empty" size={size} label={assign.length ? `Assign ${j.name}` : nobody} testid="job-plus" drop={hold ? here : undefined} {...dropState(hold, here)}
            onClick={e => (hold?.unit ? hold.drop(here) : assign.length ? setAt(e.currentTarget) : undefined)} />
          : <span key={`f${i}`} className="jb-off"><Slot state="empty" size={size} label={nobody} tip={[nobody]} /></span>)}
        {hidden > 0 && <button type="button" className="jb-more" data-testid="job-more" onClick={() => setMore(true)}
          {...tip([`${hidden} more`, ...hiddenW.map(id => unitById(s, id)?.name ?? id), hiddenF ? `${hiddenF} free` : null])}>+{hidden}</button>}
        {fold && more && <button type="button" className="jb-more" onClick={() => setMore(false)} {...tip(['Fold'])}>−</button>}
        {Array.from({ length: dark }, (_, i) => <Slot key={`d${i}`} state="locked" size={size} label="Slot dark" tip={darkTip(s, b, k)} testid="job-dark" />)}
        {js.slots === 0 && js.workers.length === 0 && !(j.kind === 'worker' && placeShut(b)) && <Slot state="locked" size={size} label={j.kind === 'patient' ? 'Patient beds: an upgrade' : j.name} tip={[j.name, j.note, j.kind === 'patient' ? 'The Patient Beds upgrade opens the beds: 🌳 Upgrades' : 'The slot is an upgrade: 🌳 Upgrades']} />}
        {j.kind === 'patient' && js.slots === 0 && js.workers.length === 0 && <span className="note" data-testid="beds-locked">🔒 No beds until the Patient Beds upgrade</span>}
        {j.kind === 'worker' && placeShut(b) && js.workers.length === 0 && (b.name === 'Market' ? <>
          <Slot state="locked" size={size} label={`${j.name} at Tier ${placeTier(b.name)}`} tip={[j.name, `The ${j.name} place opens at Tier ${placeTier(b.name)}`, 'until then it serves with nobody in it']} />
          <span className="note" data-testid="place-locked">🔒 The {j.name} place opens at Tier {placeTier(b.name)}: until then it serves with nobody in it</span>
        </> : <>{/* D-1016: a Morale building's worker place is an upgrade */}
          <Slot state="locked" size={size} label={`${placeName(b.name)}: an upgrade`} tip={[j.name, `The ${placeName(b.name)} upgrade opens the place${b.tier < placeTier(b.name) ? ` (at Tier ${placeTier(b.name)})` : ''}: 🌳 Upgrades`, 'until then it serves with nobody in it']} />
          <span className="note" data-testid="place-locked">🔒 No {j.name} until the {placeName(b.name)} upgrade{b.tier < placeTier(b.name) ? ` (at Tier ${placeTier(b.name)})` : ''}: until then it serves with nobody in it</span>
        </>)}
      </span>
      <Popover anchor={at} open={!!at} onClose={() => setAt(null)} title={multi ? j.name : 'Assign'} testid="assign-pop">
        <p className="jb-pwho" data-testid="assign-who"><JobWhoIcons j={j} small /> {who.text.charAt(0).toUpperCase() + who.text.slice(1)}</p>
        <div className="jb-picks">{assign.map(c => <Pick key={c.id} s={s} c={c} j={j} send={send} done={() => setAt(null)} />)}</div>
        {refused && <p className="note small jb-refused" data-testid="assign-refused">{refused}</p>}
      </Popover>
    </div>
  );
}

/** Every Job of a building as a row of Slots (`compact` and `hold`: the Job board's tiles and its idle tray). */
export function JobSlots({ s, b, cs, send, compact, hold }: { s: GameState; b: BuildingState; cs: Choice[]; send: Send; compact?: boolean; hold?: SlotHold }) {
  const multi = (JOBS[b.name]?.length ?? 0) >= 2;
  // D-1103 point 1472: nobody sits in a lesson building's Trainer places (its lessons show its Trainers)
  return <div className={`jb${compact ? ' compact' : ''}`} data-testid="job-slots">{b.jobs.map((_, k) => (LESSON_BUILDINGS as readonly string[]).includes(b.name) && k === 0 ? null : <JobRow key={k} s={s} b={b} k={k} multi={multi} cs={cs} send={send} compact={compact} hold={hold} />)}</div>;
}

// JobSlots (ui-language.md section 3 "Domain parts"; Building, Jobs): one row of Slots per Job. A filled Slot is the worker's face
// with the Job skill's icon and level as a corner badge and the work it puts in a week small under it (jobOutput, the engine's
// number; the working-level formula in the tip); × sends the listed unassign choice. Each '+' opens a Popover of the listed assign
// choices for that Job, in the engine's order, each with its preview's work. The Job's icon and name show only on a building with two
// or more Jobs. Display only: every press is a listed choice, every number the engine's.

import { useState } from 'react';
import type { BuildingState, Choice, GameState, Merc } from '../../engine/types';
import type { SkillName } from '../../engine/data/content';
import { JOBS } from '../../engine/data';
import { activeNodes, activeSlots, awayIds, effLevelText, jobOf, jobOutput, skillGlyph, trainedLevel } from '../../engine/index';
import { findChoice, unitById } from '../look';
import { Badge, Chip, Popover, PortraitCard, Slot, num, tip, type BadgeSpec } from '../kit';
import type { ScreenProps } from './props';

type Send = ScreenProps['send'];

/** A Job's icon: its skill's glyph, else the Patient's bed, the Trainee's cap or work. */
export function jobIcon(building: string, k: number): string {
  const j = JOBS[building]?.[k];
  return !j ? '⚒️' : j.skill ? skillGlyph(j.skill) : j.kind === 'patient' ? '🛌' : j.kind === 'trainee' ? '🎓' : '⚒️';
}

/** The skill-level corner badge ('🏃4'): the Job skill's icon and the merc's level in it. */
function SkillBadge({ skill, level }: { skill: SkillName; level: number }) {
  return <span className="jb-skill" aria-hidden="true"><span className="jb-sk-ic">{skillGlyph(skill)}</span>{num(level)}</span>;
}

/** The tip of a bought slot whose upgrade is dark (D-0307: disabled, dimmed to 0% by a Prestige shortfall, or after a dark upgrade): it holds nobody's work. */
function darkTip(s: GameState, b: BuildingState, k: number): string[] {
  const es = s.base.prestige.entries.filter(e => e.kind === 'upgrade' && e.building === b.name && e.node?.split('#')[0] === `slot${k}`);
  return ['Slot dark', ...(es.some(e => e.disabled) ? ['Its upgrade is disabled', 'Enable it under ◆ in use'] : es.some(e => e.eff <= 0) ? ['Prestige short: its upgrade runs at 0%'] : ['An upgrade before it is dark'])];
}

/**
 * One filled slot: the face (dimmed with 🥾 when away), the skill badge, the week's work under it, × on hover or after a tap. `dark`:
 * the worker sits past the slots usable this week (activeSlots), so works nothing: dimmed, no work number.
 */
function Worker({ s, b, k, id, away, dark, cs, send }: { s: GameState; b: BuildingState; k: number; id: string; away: boolean; dark: boolean; cs: Choice[]; send: Send }) {
  const [open, setOpen] = useState(false);
  const m = unitById(s, id), j = JOBS[b.name]![k]!;
  const un = findChoice(cs, 'unassign', c => c.unit === id);
  const wp = j.kind === 'worker' && !dark ? jobOutput(s, id, b.name, k) : null;
  const sk = j.skill && m ? j.skill : null;
  const dt = dark ? darkTip(s, b, k) : [];
  const lines = [m?.name ?? id, sk && m ? `${skillGlyph(sk)} ${sk} ${effLevelText(m, sk)}` : j.name, wp != null ? `${num(wp)} work a week` : null, away ? 'Away this week: the slot idles' : null, ...dt];
  const badges: BadgeSpec[] = dark ? [{ kind: 'lock', tip: dt }] : away ? [{ kind: 'away', tip: ['Away this week'] }] : [];
  return (
    <span className={`jb-w${open ? ' open' : ''}${dark ? ' dark' : ''}`} data-testid="job-worker" data-unit={id}>
      <Slot state="filled" size="sm" label={lines[0]!} tip={lines} onClick={() => setOpen(o => !o)}>
        {m ? <PortraitCard m={m} size="sm" level={false} name={false} dim={away || dark} badges={badges} tip={lines} /> : null}
        {sk && m && <SkillBadge skill={sk} level={trainedLevel(m, sk)} />}
      </Slot>
      {wp != null && <span className="jb-wp" {...tip(['Work a week', `${num(wp)}`])}>{num(wp)}</span>}
      {un && <button type="button" className="jb-x" aria-label={`Unassign ${m?.name ?? id}`} {...tip([`Unassign ${m?.name ?? id}`], { named: true })} onClick={() => send(un)}>×</button>}
    </span>
  );
}

/** A row in the assign Popover: the face, the skill badge, the preview's work, away and busy-elsewhere badges. */
function Pick({ s, c, j, send, done }: { s: GameState; c: Choice; j: (typeof JOBS)[string][number]; send: Send; done: () => void }) {
  const cmd = c.cmd as { unit: string }, m = unitById(s, cmd.unit) as Merc | undefined, pv = c.preview as { level?: number; wp?: number } | undefined;
  const away = awayIds(s).includes(cmd.unit), now = m ? jobOf(s, m.id) : null;
  const where = now ? `${JOBS[now.building]?.[now.job]?.name ?? 'Job'} at ${now.building}` : null;
  return (
    <button type="button" className="jb-pick" data-testid="assign-pick" {...tip([c.label], { named: true })} onClick={() => { done(); send(c); }}>
      {m && <PortraitCard m={m} size="xs" level={false} dim={away} />}
      <span className="jb-pname">{m?.name ?? cmd.unit}</span>
      {j.skill && m && <span className="jb-plv">{skillGlyph(j.skill)}{num(trainedLevel(m, j.skill))}</span>}
      {pv?.wp != null && j.kind === 'worker' && <Chip size="sm" icon="⚒️" n={pv.wp} tip={['Work a week', `${num(pv.wp)}`, pv.level != null && j.skill ? `works at ${j.skill} ${num(pv.level)}` : null]} />}
      {away && <Badge kind="away" tip={['Away this week', 'the slot idles until the squad is back']} />}
      {where && <Badge kind="warn" tip={['Busy elsewhere', `moves from ${where}`]} />}
    </button>
  );
}

/**
 * One Job's row: its icon and name (two or more Jobs only), the workers, then a '+' per free usable slot (greyed with the reason when
 * nobody can), then the bought slots whose upgrade is dark as locked Slots. Usable slots are the engine's activeSlots (what the week
 * and the assign choices count); a worker past them is drawn dark.
 */
function JobRow({ s, b, k, multi, cs, send }: { s: GameState; b: BuildingState; k: number; multi: boolean; cs: Choice[]; send: Send }) {
  const j = JOBS[b.name]![k]!, js = b.jobs[k]!, away = new Set(awayIds(s));
  const assign = cs.filter(c => c.cmd.t === 'assign' && c.cmd.building === b.name && c.cmd.job === k);
  const [at, setAt] = useState<HTMLElement | null>(null);
  const usable = activeSlots(activeNodes(s, b), k, b.name);
  const free = Math.max(0, usable - js.workers.length), dark = Math.max(0, js.slots - Math.max(usable, js.workers.length));
  const nobody = j.skill ? `Nobody free knows ${skillGlyph(j.skill)} ${j.skill}` : 'Nobody free';
  return (
    <div className="jb-row" data-testid="job-row" data-job={k}>
      {multi && <span className="jb-job" {...tip([j.name, j.skill ? `${skillGlyph(j.skill)} ${j.skill}` : null])}><span className="jb-jic" aria-hidden="true">{jobIcon(b.name, k)}</span>{j.name}</span>}
      <span className="jb-slots">
        {js.workers.map((id, i) => <Worker key={id} s={s} b={b} k={k} id={id} away={away.has(id)} dark={i >= usable} cs={cs} send={send} />)}
        {Array.from({ length: free }, (_, i) => assign.length
          ? <Slot key={`f${i}`} state="empty" size="sm" label={`Assign ${j.name}`} testid="job-plus"
            onClick={e => setAt(e.currentTarget)} />
          : <span key={`f${i}`} className="jb-off"><Slot state="empty" size="sm" label={nobody} tip={[nobody]} /></span>)}
        {Array.from({ length: dark }, (_, i) => <Slot key={`d${i}`} state="locked" size="sm" label="Slot dark" tip={darkTip(s, b, k)} testid="job-dark" />)}
        {js.slots === 0 && js.workers.length === 0 && <Slot state="locked" size="sm" label={j.name} tip={[j.name, j.note, 'The slot is an upgrade: 🌳 Upgrades']} />}
      </span>
      <Popover anchor={at} open={!!at} onClose={() => setAt(null)} title={multi ? j.name : 'Assign'} testid="assign-pop">
        <div className="jb-picks">{assign.map(c => <Pick key={c.id} s={s} c={c} j={j} send={send} done={() => setAt(null)} />)}</div>
      </Popover>
    </div>
  );
}

/** Every Job of a building as a row of Slots. */
export function JobSlots({ s, b, cs, send }: { s: GameState; b: BuildingState; cs: Choice[]; send: Send }) {
  const multi = (JOBS[b.name]?.length ?? 0) >= 2;
  return <div className="jb" data-testid="job-slots">{b.jobs.map((_, k) => <JobRow key={k} s={s} b={b} k={k} multi={multi} cs={cs} send={send} />)}</div>;
}

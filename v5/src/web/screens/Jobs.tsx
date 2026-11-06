// Job board (D-0320; ui-ai.md "Opened from the base"; the mock's S.jobs): one card per building Job with its slots, who fills
// them and their level in the Job's skill (no stars), away mercs marked; a "+ Assign" menu per Job sorted by skill (the engine's
// order) with each unit's weekly output (the choice's preview); an alert when a need goes short; who has no Job. Standing Jobs.

import type { BuildingState, GameState } from '../../engine/types';
import { BUILDINGS, JOBS } from '../../engine/data';
import { NEED_OF, effLevelText, idleUnits, jobOf, jobOutput } from '../../engine/index';
import { SKILL_ICON, findChoice, goodIcon, r1 } from '../look';
import { ChoiceBtn, Face } from '../ui';
import { ScreenHead } from './common';
import { ChoiceSelect, Rest, byPos, unitOf } from './kit';
import type { ScreenProps } from './props';

/** What a Job's work does, in words from the ledger (show only). */
export function jobMakes(b: BuildingState, k: number): string {
  const j = JOBS[b.name]?.[k], def = BUILDINGS[b.name];
  if (!j || !def) return '';
  if (j.kind === 'patient') return 'rests to heal injuries';
  if (j.kind === 'trainee') return 'trains: XP from the building';
  if (b.name === 'Training Ground') return 'teaches its students (the Training Ground screen sets the programs)';
  if (NEED_OF[b.name]) return `serves ${NEED_OF[b.name]}`;
  if (def.category === 'Prestige') return 'adds Prestige';
  if (b.name === 'Inn') return 'recruits: Strangers at the Inn each week';
  if (b.name === 'Market') return 'opens the full stall and its premium tickets';
  if (def.base.goods.length) return `makes ${def.base.goods.map(g => `${goodIcon(g)} ${g}`).join(', ')}`;
  return def.base.text || 'its effect';
}

export function JobCard({ s, b, k, cs, send }: { s: GameState; b: BuildingState; k: number } & Pick<ScreenProps, 'cs' | 'send'>) {
  const j = JOBS[b.name]![k]!, js = b.jobs[k]!, away = new Set(s.quest.plan.squad);
  const assign = cs.filter(c => c.cmd.t === 'assign' && c.cmd.building === b.name && c.cmd.job === k);
  const needShort = !!NEED_OF[b.name] && !js.workers.some(w => !away.has(w));
  return (
    <div className={`jcard${needShort ? ' short' : ''}`}>
      <div className="jhead">
        <b>{b.name} <span className="chip">T{b.tier}</span></b>
        <span className="note">{j.name}{j.skill ? ` · ${SKILL_ICON[j.skill] ?? ''} ${j.skill}` : ''} · {js.workers.length}/{js.slots}{j.max != null ? ` (max ${j.max})` : ''}</span>
      </div>
      {js.slots === 0 && <p className="note small">{j.note}. Buy the slot in the building's upgrade tree.</p>}
      {Array.from({ length: Math.max(js.slots, js.workers.length) }, (_, i) => {
        const id = js.workers[i], m = id ? unitOf(s, id) : undefined;
        if (!id) return <div key={i} className="jslot open"><span className="empty" /><span className="note">empty slot</span></div>;
        const un = findChoice(cs, 'unassign', c => c.unit === id);
        return (
          <div key={i} className={`jslot${away.has(id) ? ' away' : ''}`}>
            <Face m={m} away={away.has(id)} />
            <div>
              <b>{m?.name ?? id}</b>
              <span className="lvl">{j.skill && m ? `${j.skill} ${effLevelText(m, j.skill)}` : j.name}{j.kind === 'worker' ? ` · ${jobOutput(s, id, b.name, k)} WP` : ''}</span>
              {away.has(id) && <span className="chip gold">away this week</span>}
            </div>
            <ChoiceBtn c={un} send={send} kind="small" title={un?.label}>Remove</ChoiceBtn>
          </div>
        );
      })}
      <ChoiceSelect list={assign} send={send} label={`${b.name}: assign a ${j.name}`} placeholder="+ Assign…"
        render={c => { const m = unitOf(s, (c.cmd as { unit: string }).unit), pv = c.preview as { level?: number; wp?: number } | undefined;
          const now = m ? jobOf(s, m.id) : null; // the CLI label's notes: on the quest (the slot idles), or moving from another Job
          return `${m?.name ?? '?'}${j.skill ? ` · ${j.skill} ${pv?.level ?? ''}` : ''}${pv?.wp ? ` · ${pv.wp} WP` : ''}${away.has(m?.id ?? '') ? ' · away on the quest: idles this week' : ''}${now ? ` · now ${JOBS[now.building]?.[now.job]?.name ?? 'Job'} @ ${now.building}` : ''}`; }} />
      {!assign.length && js.workers.length < js.slots && j.skill && <span className="note small">Nobody free{s.screen.name === 'jobs' ? '' : ' or able'} has {j.skill}{s.screen.name === 'jobs' ? ' (the building card lists everyone who can move here)' : ''}.</span>}
      <div className="jfoot note">{jobMakes(b, k)}{s.base.output[b.name] ? ` · last week ${r1(s.base.output[b.name]!)} WP` : ''}</div>
    </div>
  );
}

export function Jobs({ s, cs, send }: ScreenProps) {
  const away = new Set(s.quest.plan.squad), idle = idleUnits(s);
  const bs = byPos(s).filter(b => b.jobs.length);
  const needIdle = bs.filter(b => NEED_OF[b.name] && !b.jobs.some(j => j.workers.some(w => !away.has(w))));
  const out = Object.entries(s.base.flows).filter(([g, f]) => (s.stock[g] ?? 0) < 0.05 && f.used > 0).map(([g]) => g);
  return (
    <section className="screen">
      <ScreenHead title="Job board" crumb="Base › Jobs" cs={cs} send={send} />
      <p className="note">Jobs stand from week to week; a quest takes its squad away for the week and their slots idle. Each menu lists who is free, best in the Job's skill first, with the work they would put in a week.</p>
      {(needIdle.length > 0 || out.length > 0) && (
        <div className="alert">
          {needIdle.map(b => `${NEED_OF[b.name]} short: nobody at the ${b.name}`).join(' · ')}
          {needIdle.length && out.length ? ' · ' : ''}
          {out.length ? `Out of ${out.join(', ')} (used last week)` : ''}
        </div>
      )}
      <div className="jgrid">{bs.flatMap(b => b.jobs.map((_, k) => <JobCard key={`${b.name}${k}`} s={s} b={b} k={k} cs={cs} send={send} />))}</div>
      <div className="box">
        <h3>Not working</h3>
        <div className="row">{idle.length ? idle.map(id => <span key={id} className="row"><Face m={unitOf(s, id)} /> {unitOf(s, id)?.name}</span>) : <span className="note">everyone has a Job</span>}</div>
      </div>
      <Rest cs={cs} send={send} handled={['assign', 'unassign']} />
    </section>
  );
}

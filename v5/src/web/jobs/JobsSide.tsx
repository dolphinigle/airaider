// The jobs panel on the right (D-1198, E-0427 v4-v6; D-1103 point 917): while a jobs view is open (the Jobs screen or the hold's Jobs
// layer) the company list turns into it when a unit is held by a click (its detail: level of cap, its skills of cap, then where it
// fits, best first, with the work it adds; a row places it) or a building is picked (its page: the one number, who works here, a
// click benches them; who fits, best first, with the work they add; a row places them). Back to the company with ← or Esc.

import type { MouseEvent } from 'react';
import type { GameState, Merc } from '../../engine/types';
import type { SkillName } from '../../engine/data/content';
import { JOBS } from '../../engine/data';
import { BuildingIcon } from '../BuildingIcon';
import { choices, jobOf, starCap, supported, trainedLevel } from '../../engine/index';
import { mercFace, unitById } from '../look';
import { SkillIcon } from '../SkillIcon';
import { StarRow } from '../icons';
import { tip } from '../kit';
import { useTrayDrag } from '../tray/drag';
import { jobsRoute, walk } from '../tray/drops';
import { fitsOf, keyNumber, keyOf, seatsOf } from './model';
import { cardArt } from './JobCard';
import { clearPick, useJobsPick } from './pick';

const f1 = (x: number): string => (Math.round(x * 10) / 10).toFixed(1);
const Face = ({ m }: { m: Merc }) => { const f = mercFace(m); return f ? <img className="js-face" src={f} alt="" draggable={false} /> : <span className="js-face js-ini">{m.name.charAt(0)}</span>; };
const where = (s: GameState, m: Merc): string => { const j = jobOf(s, m.id); return j ? `${j.building}${(JOBS[j.building]?.length ?? 0) > 1 ? ` · ${JOBS[j.building]![j.job]?.name ?? ''}` : ''}` : 'Idle'; };

/** Whether the panel takes the right side now: a jobs view is open and a unit is held by a click, or a building is picked. */
export function useJobsSide(): boolean {
  const d = useTrayDrag(), pick = useJobsPick();
  return pick.on > 0 && d.mode?.kind === 'job' && ((!!d.hold && !d.hold.drag) || !!pick.building);
}

export function JobsSide({ s }: { s: GameState }) {
  const d = useTrayDrag(), pick = useJobsPick();
  const stop = (e: MouseEvent): void => e.stopPropagation(); // the tray's own click is a drop on the bench
  const held = d.hold ? unitById(s, d.hold.unit) : undefined;
  if (held) {
    const fits = fitsOf(s, d.plans, held.id), job = jobOf(s, held.id);
    const skills = (Object.keys(held.skills) as SkillName[]).map(k => ({ k, lv: trainedLevel(held, k), st: held.skills[k]! })).sort((a, z) => z.lv - a.lv).slice(0, 5);
    const cap = supported(held), atCap = held.level >= cap;
    return (
      <div className="jside" data-testid="jobs-side" data-unit={held.id} onClick={stop}>
        <header className="js-hd"><b>{held.name}</b>
          {job && <button type="button" className="js-x" data-testid="jobs-bench" onClick={() => d.drop('bench')}>To the bench</button>}
          <button type="button" className="js-x" data-testid="jobs-back" onClick={() => d.put()}>{job ? 'Cancel' : '← Company'}</button></header>
        <div className="js-det">
          <div className="js-dh"><Face m={held} /><div>
            <span className={`js-big${atCap ? ' mx' : ''}`}>Lv {held.level} <small>of {cap}</small></span>
            <div className="js-lab">{atCap ? `${held.thrall ? 'Terror' : 'Morale'} allows level ${cap}: raise it to grow` : `${held.thrall ? 'Terror' : 'Morale'} allows level ${cap}`}</div>
            <div className="js-lab">{where(s, held)}</div></div></div>
          <div className="js-sks">{skills.map(x => { const c = starCap(x.st.star), mx = x.st.level >= c; return (
            <span key={x.k} className="js-skr"><SkillIcon skill={x.k} /><span>{x.k}</span><StarRow n={x.st.star} size="xs" tip={false} /><b className={mx ? 'mx' : undefined}>{x.lv} <small>of {c}</small></b></span>); })}</div>
        </div>
        <h5 className="js-h">Where {held.name} fits · {fits.length}</h5>
        {fits.length ? fits.slice(0, 12).map(f => { const b = s.base.buildings[f.building]!, sw = f.swap ? unitById(s, f.swap) : undefined; return (
          <button key={f.building} type="button" className="js-row fit" data-testid="jobs-fit" data-building={f.building} onClick={() => d.place(held.id, f.at)}
            {...tip([`${f.building}: +${f1(f.gain)} work`, sw ? `${sw.name} leaves this place${f.note ? `: ${f.note}` : ''}` : null])}>
            <span className="js-pic" style={{ backgroundImage: cardArt(s, b) }} /><span className="js-un"><b><BuildingIcon name={f.building} tier={b.tier} />{f.building}</b>
              <i>{sw ? `swaps with ${sw.name}` : `${seatsOf(s, b).filter(x => x.unit).length} of ${seatsOf(s, b).length} places`}</i></span>
            <span className="js-gain">+{f1(f.gain)}<small>work</small></span></button>); })
          : <div className="js-rest">No place wants {held.name} now.</div>}
      </div>
    );
  }
  const b = pick.building ? s.base.buildings[pick.building] : undefined;
  if (!b) return null;
  const k = keyOf(s, b.name), key = keyNumber(k), seats = seatsOf(s, b), here = seats.filter(x => x.unit);
  const route = jobsRoute(s), board = route ? walk(s, route) : s;
  const asg = route ? choices(board).filter(c => c.cmd.t === 'assign' && c.cmd.building === b.name) : [];
  const best = new Map<string, { unit: string; job: number; wp: number; lv: number; star: number }>();
  for (const c of asg) {
    if (c.cmd.t !== 'assign') continue;
    const pv = (c.preview ?? {}) as { wp?: number; level?: number; star?: number }, was = best.get(c.cmd.unit);
    if (!was || (pv.wp ?? 0) > was.wp) best.set(c.cmd.unit, { unit: c.cmd.unit, job: c.cmd.job, wp: pv.wp ?? 0, lv: pv.level ?? 0, star: pv.star ?? 0 });
  }
  // D-1103 point 1436 (the designer: "sort by nature THEN by nature star as tiebreaker"): the Job skill's level, then its star, then the work
  const fits = [...best.values()].filter(x => !here.some(h => h.unit!.id === x.unit)).sort((a, z) => z.lv - a.lv || z.star - a.star || z.wp - a.wp);
  return (
    <div className="jside" data-testid="jobs-side" data-building={b.name} onClick={stop}>
      <header className="js-hd"><b><BuildingIcon name={b.name} tier={b.tier} />{b.name}</b>
        <button type="button" className="js-x" data-testid="jobs-back" onClick={() => clearPick()}>← Company</button></header>
      <div className="js-det">
        <div className="js-dh"><span className="js-pic big" style={{ backgroundImage: cardArt(s, b) }} /><div>
          <span className={`js-big${key.bad ? ' bad' : ''}`}>{key.n}</span> <span className="js-lab">{key.label}</span>
          <div className="js-lab">{k.workText || k.tip.slice(1, 3).join(' · ')}</div></div></div>
      </div>
      {here.length > 0 && <h5 className="js-h">Works here · {here.length}</h5>}
      {here.map(x => { const m = x.unit!, c = x.skill ? starCap(m.skills[x.skill]?.star ?? 0) : null; return (
        <button key={m.id} type="button" className="js-row" data-testid="jobs-here" onClick={() => d.place(m.id, 'bench')} {...tip([m.name, 'click: to the bench'])}>
          <Face m={m} /><span className="js-un"><b>{m.name}</b><i>click to bench</i></span>
          {x.skill && <span className={`js-lv${x.capped ? ' mx' : ''}`}><SkillIcon skill={x.skill} />{x.level} <small>of {c}</small></span>}</button>); })}
      <h5 className="js-h">Who fits · {fits.length}</h5>
      {fits.length ? fits.slice(0, 10).map(x => { const m = unitById(s, x.unit)!, sk = JOBS[b.name]?.[x.job]?.skill as SkillName | undefined, st = sk ? m.skills[sk] : undefined, mx = !!st && st.level >= starCap(st.star); return (
        <button key={x.unit} type="button" className="js-row fit" data-testid="jobs-who" data-unit={x.unit} onClick={() => d.place(x.unit, { building: b.name, job: x.job })} {...tip([m.name, `+${f1(x.wp)} work here`, where(s, m)])}>
          <Face m={m} /><span className="js-un"><b>{m.name}</b><i>{where(s, m)}</i></span>
          {sk && st && <span className={`js-lv${mx ? ' mx' : ''}`}><SkillIcon skill={sk} />{num1(x.lv)} <small>of {starCap(st.star)}</small></span>}
          <span className="js-gain">+{f1(x.wp)}<small>work</small></span></button>); })
        : <div className="js-rest">Nobody free fits here.</div>}
    </div>
  );
}
const num1 = (x: number): string => String(Math.round(x * 10) / 10);

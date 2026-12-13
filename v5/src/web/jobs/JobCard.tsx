// A building's job card (D-1198, E-0427 v6; D-1103 point 917): one card for the Jobs screen and the hold's Jobs layer. The room under a
// dark wash (on the board its own room picture; on the hold the room itself shows through), the name and tier, the Job's skill icon,
// ONE number (keyNumber), the goods, and the workers' faces in seats with their level in the Job's skill (amber at that skill's cap).
// While a unit is held (tray/drag.tsx), the card lights green where it fits, gold on the best, the rest dim; its best seat shows the
// held face with "+work", the number "→ total". A face is picked up by a click or a drag; a seat or the card's body takes the drop.

import type { CSSProperties, MouseEvent } from 'react';
import type { BuildingState, GameState } from '../../engine/types';
import { JOBS } from '../../engine/data';
import { BuildingIcon } from '../BuildingIcon';
import { autoOn, awayIds, slotOf, tileWaste } from '../../engine/index';
import { mercFace, trainingAt, unitById } from '../look';
import { GoodIcon } from '../GoodIcon';
import { SkillIcon } from '../SkillIcon';
import { tip } from '../kit';
import { useTrayDrag } from '../tray/drag';
import { dropKey, type JobAt } from '../screens/jobdrag';
import { artTier, chibiKey, holdImg, roomKey } from '../hold/art';
import { buildingImg } from '../look';
import { cardTarget, keyNumber, keyOf, seatsOf, type Fit } from './model';
import { pickBuilding, useJobsPick } from './pick';

const f1 = (x: number): string => (Math.round(x * 10) / 10).toFixed(1);
const dropAttrs = (at: JobAt | null) => (at ? { 'data-drop': 'job', 'data-b': at.building, 'data-k': at.job, 'data-u': at.unit ?? '' } : {});

/** The card's picture: the room as the hold draws it (its place and art tier), then its chibi icon, then the old building picture. */
export function cardArt(s: GameState, b: BuildingState): string {
  const t = artTier(b), below = (slotOf(s, b.name)[0]?.floor ?? 0) < 0;
  return [holdImg(roomKey(b.name, below, t)), holdImg(chibiKey(b.name, t)), buildingImg(b.name, Math.min(4, b.tier))].map(u => `url("${u}")`).join(', ');
}

export function JobCard({ s, b, fit, best, look, guard }: {
  s: GameState; b: BuildingState; fit?: Fit; best?: boolean; look: 'board' | 'hold';
  /** the hold: true while the press ended a pan (the click is not a pick) */
  guard?: () => boolean;
}) {
  const d = useTrayDrag(), pick = useJobsPick(), k = keyOf(s, b.name), key = keyNumber(k);
  const held = d.mode?.kind === 'job' && d.hold ? unitById(s, d.hold.unit) : undefined, away = new Set(awayIds(s)), train = trainingAt(s); // D-1103 point 1472: a lesson's units grey as away
  const seats = seatsOf(s, b), skill = JOBS[b.name]?.find(j => j.kind === 'worker' && j.skill)?.skill ?? null;
  const cls = ['jc', look, key.bad ? 'bad' : '', held ? (fit ? (best ? 'best' : 'can') : 'dim') : '', pick.building === b.name ? 'sel' : ''].filter(Boolean).join(' ');
  const target = held ? cardTarget(s, b, fit) : null, waste = tileWaste(s, b.name); // point 931: the Rooms layer's "+ Tile" warning, on the card too
  // a refused card says why, in the engine's words, on the card (never hover-only): the first seat's refusal
  const why = held && !fit ? seats.map(x => d.plans?.get(dropKey(x.at))).find(p => p && !p.ok) ?? (seats.length ? undefined : { ok: false as const, why: 'No places here yet' }) : undefined;
  const press = (e: MouseEvent): void => {
    e.stopPropagation();
    if (guard?.()) return; // a pan's end
    if (d.hold) { if (target) d.drop(target); else d.put(); return; } // point 932: a card that takes nobody puts the merc down
    pickBuilding(b.name);
  };
  const goods = k.kind === 'goods' ? k.goods.slice(0, 3).map(g => <GoodIcon key={g.good} good={g.good} />) : []; // D-1103 point 1050: the key's icon stands before its number (it was repeated here)
  const style: CSSProperties | undefined = look === 'board' ? { backgroundImage: `var(--jc-wash), ${cardArt(s, b)}` } : undefined;
  return (
    <div className={cls} style={style} data-testid="job-tile" data-building={b.name} {...dropAttrs(target)} onClick={press}
      {...tip([`${b.name}, tier ${b.tier}`, `${key.n} ${key.label}`, seats.length ? null : 'No places yet: its upgrades open them', held ? (fit ? `${held.name}: +${f1(fit.gain)} work${fit.swap ? `, in place of ${unitById(s, fit.swap)?.name ?? ''}` : ''}` : `${held.name} cannot work here`) : 'click: its page on the right'])}>
      <div className="jc-top"><b className={`jc-name${b.name.length > 12 ? ' long' : ''}`}><BuildingIcon name={b.name} tier={b.tier} />{b.name}</b>
        {/* D-1103 point 1221 (the designer: "if autotile is active it should have an indicator on the job layer"): Auto paints this building's tiles */}
        {autoOn(s, b) && <span className="jc-auto" data-testid="job-auto" {...tip(['Auto tiles', 'paints its tiles itself: the lowest stock first until its target', 'click: its page, to switch to Manual'])} aria-label="Auto tiles">🤖</span>}
        {waste && <span className="jc-tile" data-testid="job-tile-need" {...tip(['Needs a tile', waste.text, 'click: its page, where tiles are bought'])}>+ Tile <small>{waste.unused} WP</small></span>}</div>
      <div className="jc-key">
        {skill && <span className="jc-sk"><SkillIcon skill={skill} /></span>}
        <span className="jc-kn">
          {/* D-1103 point 1050: the icon before the number (was after it, point 1027); the words are in the card's tip; no number at a building with no work */}
          {!key.none && <span className="jc-nl">{!(fit?.to != null && held) && <i className="jc-ic" aria-label={key.label}>{key.icon}</i>}<b className={`jc-num${key.bad ? ' bad' : key.zero ? ' zero' : ''}`} data-testid="job-num">{key.n}</b></span>}
          {fit?.to != null && held && <i className="jc-to" data-testid="job-to">→ {f1(fit.to)}</i>}
        </span>
        {!held && goods.length > 0 && <span className="jc-goods">{goods}</span>}
      </div>
      {why && !why.ok && <div className="jc-why" data-testid="job-why">{why.why}</div>}
      <div className="jc-seats" style={{ ['--seats' as string]: Math.max(1, seats.length) }}>
        {seats.map((seat, i) => {
          const m = seat.unit, st = d.state(seat.at), ghost = !!held && !!fit && dropKey(fit.at) === dropKey(seat.at), gone = !!m && (away.has(m.id) || train.has(m.id));
          const face = (u: typeof m) => { const f = u ? mercFace(u) : null; return f ? <img src={f} alt="" draggable={false} /> : <span className="jc-ini">{u?.name.charAt(0)}</span>; };
          const sc = ['jc-seat', m ? '' : 'open', st.lit ? 'lit' : '', st.dim ? 'dim' : '', st.over ? 'over' : '', ghost ? 'ghost' : '', m?.thrall ? 'thr' : '', gone ? 'gone' : '', m && d.hold?.unit === m.id ? 'held' : ''].filter(Boolean).join(' ');
          return (
            // point 934: a Job's open places share one drop key, so the React key adds the seat's place (a shared key left stale faces behind)
            <span key={m ? dropKey(seat.at) : `${dropKey(seat.at)}#${i}`} className={sc} data-testid={m ? 'job-worker' : 'job-open'} data-unit={m?.id} {...dropAttrs(d.mode?.kind === 'job' ? seat.at : null)}
              onPointerDown={m && d.mode?.kind === 'job' && !gone ? d.grab(m.id, 'job') : undefined}
              onClick={e => { e.stopPropagation(); if (guard?.()) return; if (d.hold) d.drop(seat.at); else if (m && d.mode?.kind === 'job' && !gone) d.pick(m.id, 'job'); else pickBuilding(b.name); }}
              {...tip(m ? [m.name, seat.skill ? `${seat.skill} ${seat.level ?? 0}${seat.capped ? ': at its cap' : ''}` : (JOBS[b.name]?.[seat.job]?.name ?? ''), m && train.has(m.id) ? `🎯 Training at the ${train.get(m.id)} this week: the place idles` : gone ? 'Away this week' : 'click or drag to move'] : ['Open place', held ? '' : 'pick a face, then click here'])}>
              {ghost ? face(held) : m ? face(m) : null}
              {ghost && fit ? <span className="jc-plus" data-testid="job-gain">+{f1(fit.gain)}</span> : null}
              {!ghost && m && seat.level != null && <span className={`jc-lv${seat.capped ? ' mx' : ''}`}>{seat.level}</span>}
            </span>
          );
        })}
      </div>
    </div>
  );
}

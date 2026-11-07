// Pens (D-0428; ui-ai.md "Pens", mercs.md "Captives (the pens)", training.md "Captive skill lessons"): every captive held in the
// Captives' Yard's pens and the pen cap; the Training Pit's lesson seats and pace; the upgrade's fee and the free cells; the
// Captive buyers on the Contracts Office board and which captive fills or could train toward each. One card per captive: face,
// stars, race, gender, background, every skill with its star and BASE level (the lesson's skill marked), traits, its sale price,
// its lesson (set or switch with a listed choice that previews the XP a week and the weeks to the next level, or Stop), Sell,
// Upgrade to a thrall (fee and cell shown, or why not), and its card. Plain screen: every button sends a listed choice; every
// number is the engine's (choice previews and read helpers). The CLI prints the same screen from `pensLines` (text parity).

import type { CaptiveOffer, Merc } from '../../engine/types';
import { ALL_SKILLS } from '../../engine/data';
import {
  P, PIT, YARD, bestBase, captiveLesson, captiveMatches, captiveNear, captivePrice, freeCells, penCap, pensFull, pensLines, pensOpen, pitOutput, pitStudents, starCap, upgradeBlock, weeksText,
} from '../../engine/index';
import { SKILL_ICON, byId, findChoice, r1 } from '../look';
import { ChoiceBtn, Face, Stars } from '../ui';
import { ScreenHead } from './common';
import { ChoiceSelect, Rest, traitIcon } from './parts';
import type { ScreenProps } from './props';

const traitOf = (c: Merc, kind: string): string => c.traits.find(t => t.kind === kind)?.name ?? '';

/** The open Captive buyers on the board, with their place number (the cc<n> / cd<n> ids). */
function buyers(s: ScreenProps['s']): { o: CaptiveOffer; n: number }[] {
  return (s.contracts?.offers ?? []).flatMap((o, i) => (o.kind === 'captive' && o.status === 'open' ? [{ o, n: i + 1 }] : []));
}

function CaptiveTile({ s, cs, send, c }: Pick<ScreenProps, 's' | 'cs' | 'send'> & { c: Merc }) {
  const lesson = captiveLesson(s, c), sell = findChoice(cs, 'sell', x => x.id === c.id), up = findChoice(cs, 'enthrall', x => x.unit === c.id);
  const train = cs.filter(x => x.cmd.t === 'pitLesson' && x.cmd.unit === c.id && x.cmd.skill), stop = findChoice(cs, 'pitLesson', x => x.unit === c.id && x.skill === null);
  const card = cs.find(x => x.cmd.t === 'open' && x.cmd.screen === 'merc' && x.cmd.id === c.id);
  const skills = ALL_SKILLS.filter(k => c.skills[k]).sort((a, b) => c.skills[b]!.star - c.skills[a]!.star || c.skills[b]!.level - c.skills[a]!.level);
  const traits = c.traits.filter(t => !['race', 'gender', 'background'].includes(t.kind));
  const wanted = buyers(s).flatMap(({ o, n }) => captiveMatches(s, o).some(x => x.id === c.id) ? [`fills offer ${n} (${o.client}, ${o.price}g)`]
    : captiveNear(s, o).some(x => x.id === c.id) ? [`train ${o.skill} to ${o.level} by week ${o.until} for offer ${n} (${o.price}g)`] : []);
  const pv = up?.preview as { fee?: number; cellsFree?: number } | undefined;
  return (
    <div className="jcard pcard">
      <div className="jhead">
        <span className="row"><Face m={c} /><span><b>{c.name}</b> <Stars n={c.star} /></span></span>
        <span className="chip gold" title={`Market floor: best BASE skill ${bestBase(c)}`}>sells {captivePrice(c)}g</span>
      </div>
      <p className="note small">{traitIcon('race', traitOf(c, 'race'))} {traitOf(c, 'race')} · {traitIcon('gender', traitOf(c, 'gender'))} {traitOf(c, 'gender')} · 📜 {traitOf(c, 'background')} · from a Lv {c.dropLevel} Unknown</p>
      <div className="pskills">{skills.map(k => {
        const v = c.skills[k]!, next = P.roster.skillXpToNext[v.level], on = c.pitSkill === k;
        return <span key={k} className={`chip${on ? ' hit' : ''}`} title={`${k}: BASE ${v.level}, star cap ${v.star >= 5 ? '-' : starCap(v.star)}${next != null ? `, ${r1(v.xp)}/${next} XP` : ''}${on ? ' (in a Pit lesson)' : ''}`}>
          {SKILL_ICON[k] ?? '•'} {k} <Stars n={v.star} /> <b>{v.level}</b>{v.xp > 0 && next != null ? <small> {Math.round((100 * v.xp) / next)}%</small> : null}
        </span>;
      })}</div>
      {traits.length > 0 && <div className="pskills">{traits.map((t, i) => <span key={i} className="chip q" title={t.kind}>{traitIcon(t.kind, t.name)} {t.name}</span>)}</div>}
      <div className="plesson">
        {c.pitSkill
          ? <span><b>Lesson:</b> {SKILL_ICON[c.pitSkill] ?? ''} {c.pitSkill} {lesson.why ? <span className="chip warn">paused: {lesson.why}</span> : <>+{lesson.xp} XP a week, {lesson.weeks == null ? 'no further level' : `${weeksText(lesson.weeks)} to the next level`}</>}</span>
          : <span className="note">No lesson.</span>}
        <span className="row">
          <ChoiceSelect list={train} send={send} label={`Pit lesson for ${c.name}`} placeholder={c.pitSkill ? 'Switch the lesson…' : '+ Train a skill at the Pit…'}
            render={x => { const p = x.preview as { skill: string; level: number; xp: number; weeks: number | null; why: string }; return `${p.skill} (BASE ${p.level}): ${p.why || `+${p.xp} XP a week, ${p.weeks == null ? 'no further level' : `${weeksText(p.weeks)} a level`}`}`; }} />
          {stop && <ChoiceBtn c={stop} send={send} kind="small">Stop</ChoiceBtn>}
        </span>
        {!train.length && !c.pitSkill && <span className="note small">{s.base.buildings[PIT] ? 'Every Pit seat is taken: stop a lesson first.' : `Build the ${PIT} to train captives' skills.`}</span>}
      </div>
      {wanted.map((w, i) => <p key={i} className="note small">📜 Captive buyer: {w}</p>)}
      <div className="row">
        <ChoiceBtn c={sell} send={send} kind="small">Sell · {captivePrice(c)}g</ChoiceBtn>
        <ChoiceBtn c={up} send={send} kind="small go" why={upgradeBlock(s)} title={up?.label}>⛓ Upgrade to a thrall · {pv?.fee ?? P.captives.upgradeFee}g{pv?.cellsFree != null ? ` (${pv.cellsFree} cell${pv.cellsFree === 1 ? '' : 's'} left after)` : ''}</ChoiceBtn>
        <ChoiceBtn c={card} send={send} kind="small">Card</ChoiceBtn>
      </div>
    </div>
  );
}

export function Pens({ s, cs, send }: ScreenProps) {
  if (!pensOpen(s)) return <section className="screen"><ScreenHead title="Pens" crumb="Base › Pens" cs={cs} send={send} /><p className="note">{pensLines(s)[0]}</p></section>;
  const ro = s.roster, yard = s.base.buildings[YARD]!, pit = s.base.buildings[PIT], out = pitOutput(s), xp = Math.round(out * P.captives.xpPerWp);
  const quarters = s.base.buildings['Captive Quarters'], block = upgradeBlock(s), bs = buyers(s), contracts = byId(cs, 'contracts');
  const waiting = ro.met.filter(m => m.captive).length;
  return (
    <section className="screen">
      <ScreenHead title="Pens" crumb={`Base › ${YARD} · ${ro.pens.length}/${penCap(s)} captives`} cs={cs} send={send} />
      <p className="note">Captives are free stock: they never work, quest or draw a wage. Train one skill at the {PIT}, sell at the Market floor (it follows the best BASE skill), fill a Captive buyer on the Contracts Office board, or upgrade one to a thrall (a free cell and {P.captives.upgradeFee} gold; one-way).</p>
      <div className="box">
        <div className="kv"><span>🔒 Pens</span><span className="mono">{ro.pens.length}/{penCap(s)} (tier {yard.tier}; +{P.captives.pensPerTier} a tier)</span></div>
        <div className="kv"><span>🎯 {PIT}</span><span>{pit ? <>{pitStudents(s).length}/{P.captives.pitSeats} lesson seats · Trainer output {r1(out)} WP = {xp} skill XP a week each{xp <= 0 ? <span className="chip warn">no Trainer at work: lessons pause</span> : null}</> : <span className="note">not built: build it to train captives' skills</span>}</span></div>
        <div className="kv"><span>⛓ Upgrade</span><span>{quarters ? `${freeCells(s)} free cell${freeCells(s) === 1 ? '' : 's'} in Captive Quarters` : 'no Captive Quarters'} · fee {P.captives.upgradeFee} gold (gold {s.gold})</span></div>
        {block && <p className="warnline">{block}</p>}
        {waiting > 0 && <p className="note">{waiting} captive Stranger{waiting === 1 ? '' : 's'} waiting on Unknowns{penCap(s) - ro.pens.length > 0 ? ': keep them into a free pen there.' : '.'}</p>}
        {waiting > 0 && penCap(s) - ro.pens.length <= 0 && <p className="warnline">{pensFull(s)}</p>}
      </div>
      {bs.length > 0 && (
        <div className="box">
          <h3>Captive buyers on the board</h3>
          {bs.map(({ o, n }) => {
            const fill = captiveMatches(s, o), near = captiveNear(s, o);
            return <p key={o.id} className="note">{n}. {o.text} {fill.length ? <b>Fills it: {fill.map(c => c.name).join(', ')}.</b> : near.length ? `Train toward it: ${near.map(c => c.name).join(', ')}.` : 'No captive here fits it.'}</p>;
          })}
          {contracts ? <ChoiceBtn c={contracts} send={send} kind="small">Contracts Office</ChoiceBtn> : <p className="note small">Sell to a buyer on the Contracts Office screen (Base › Contracts Office).</p>}
        </div>
      )}
      {ro.pens.length
        ? <div className="jgrid">{ro.pens.map(c => <CaptiveTile key={c.id} s={s} cs={cs} send={send} c={c} />)}</div>
        : <p className="note box">No captives yet. Captive Unknowns drop from quests and sell at the Market now that the pens stand; meet one on Unknowns and keep it into a pen.</p>}
      <Rest cs={cs} send={send} handled={['sell', 'pitLesson', 'enthrall', 'open']} />
    </section>
  );
}


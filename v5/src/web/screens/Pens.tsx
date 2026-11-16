// Pens (D-0428; ui-ai.md "Pens", mercs.md "Captives (the pens)", training.md "Captive skill lessons"; ui-language.md, the
// housing-pens stage). The head strip: the pens as Pips, the Training Pit as a 🎯 Chip (its skill XP a week, 🔒 when not built),
// the free cells (a broken captive's), the captive Strangers waiting; the rules sit in the ⓘ tip on the title. The Captive buyers as
// small request cards: the want (skill icon, level, condition), the price, the captives that fill it (a face with ✓) or could
// train toward it, the weeks left as Pips. One card per captive: a big portrait (opens its card), stars, race and gender, skills
// as icon tiles with stars and level, traits as icons, the lesson Slot (skill icon, XP gauge with this week's ghost, weeks to the
// next level; a press opens a Popover of the listed cpt choices with their XP previews; × is cpx), hidden without a Pit; Sell with
// its price; D-0857: Break / Win over with the forecast written on them (or why not), the Captive place note. The Warden panel
// (Ward.tsx) heads the list; the thralls can go back to the pens (pb). Every number is the engine's (captivePrice, captiveLesson,
// pitXp, penCap, freePens, freeCells, captiveBuyers, captiveMatches, captiveNear, buyerFit, wardForecast, wardWhy, skillBar); every
// press a listed choice or a walk through listed ones. The CLI prints the same screen from `pensLines` (text parity).

import { useState } from 'react';
import type { CaptiveOffer, GameState, Merc } from '../../engine/types';
import { ALL_SKILLS, raceLabel, type SkillName } from '../../engine/data';
import {
  PIT, YARD, buyerFit, buyerWeeks, captiveBuyers, captiveLesson, captiveMatches, captiveNear, captivePrice, captiveWants, captiveWardNote, freeCells, freePens, penCap, pensFull, pensLines,
  pensOpen, pensWaiting, pitSeatsFree, pitStudents, pitXp, skillBar, starCap, traitGlyph, unitStar, weeksText,
} from '../../engine/index';
import { SKILL_ICON, byId, findChoice } from '../look';
import { StarRow } from '../icons';
import { ChoiceBtn } from '../ui';
import { Chip, Gauge, NodeCard, Pips, Popover, PortraitCard, ScreenHead, Slot, tip } from '../kit';
import { Rest } from './parts';
import { toResearch, walkTo } from './Housing';
import type { ScreenProps } from './props';
import './housing.css';
import { SkillIcon } from '../SkillIcon';
import { WardButtons, WardPanel } from './Ward';

type Cs = Pick<ScreenProps, 's' | 'cs' | 'send'>;
const QUARTERS = 'Captive Quarters';
const WHO = ['race', 'gender'];
/** "3 weeks" → "3 wk", "99+ weeks" → "99+ wk" (weeksText's own cap); null: the skill is at its top. */
const wk = (w: number | null): string => (w == null ? '⤒' : `${weeksText(w).replace(/ weeks?$/, '')} wk`);

/** One skill as an icon tile: its icon, stars and level; the name, cap and XP in the tip. */
function SkillTile({ c, k }: { c: Merc; k: SkillName }) {
  const v = c.skills[k]!, sb = skillBar(c, k), on = c.pitSkill === k;
  return (
    <span className={`pn-sk${on ? ' on' : ''}`} {...tip([k, `Lv ${v.level}`, `cap ${v.star >= 5 ? 'none' : starCap(v.star)}`, sb.need != null ? `XP ${Math.round(sb.xp)} / ${sb.need}` : 'top level', on ? 'in the Pit lesson' : null])}>
      <span className="pn-sic" aria-hidden="true"><SkillIcon skill={k} /></span>
      <StarRow n={v.star} size="xs" tip={false} />
      <b className="pn-slv">{v.level}</b>
    </span>
  );
}

/** The lesson Slot: the skill's icon, its XP gauge with this week's gain as the ghost, the weeks to its next level; a press opens
 * the listed lessons with their previews; × stops it. Locked (every seat taken) with the reason in the tip. */
function Lesson({ s, cs, send, c }: Cs & { c: Merc }) {
  const [at, setAt] = useState<HTMLElement | null>(null);
  const train = cs.filter(x => x.cmd.t === 'pitLesson' && x.cmd.unit === c.id && x.cmd.skill);
  const stop = findChoice(cs, 'pitLesson', x => x.unit === c.id && x.skill === null);
  const l = captiveLesson(s, c), k = c.pitSkill;
  const open = train.length ? (e: { currentTarget: HTMLElement }) => setAt(e.currentTarget) : undefined;
  const sb = k ? skillBar(c, k) : null;
  const lines = k
    ? ['Lesson', `${k}${l.why ? `: paused, ${l.why}` : `: +${l.xp} XP a week`}`, !l.why ? weeksText(l.weeks) + ' to the next level' : null, train.length ? 'Tap to switch' : null]
    : train.length ? ['Lesson', 'none', 'Tap to pick a skill'] : ['Lesson', 'Every Pit seat is taken', 'stop a lesson first'];
  return (
    <span className="pn-lesson" data-testid="lesson" data-on={k ?? ''}>
      {k
        ? <Slot state="filled" size="sm" label="Lesson" tip={lines} onClick={open}><span className="pn-lic" aria-hidden="true"><SkillIcon skill={k} /></span></Slot>
        : <Slot state={train.length ? 'empty' : 'locked'} size="sm" icon="🎓" label="Lesson" tip={lines} onClick={open} />}
      {k && sb && (
        <span className="pn-lbar">
          <Gauge size="sm" tone="xp" value={sb.need == null ? 1 : sb.xp} max={sb.need ?? 1} ghost={sb.need == null || l.why ? undefined : Math.min(sb.need, sb.xp + l.xp)}
            label={l.why ? '⏸' : wk(l.weeks)} tip={lines} />
        </span>
      )}
      {stop && <button type="button" className="pn-x" aria-label={`Stop ${c.name}'s lesson`} {...tip([stop.label], { named: true })} onClick={() => send(stop)}>×</button>}
      <Popover anchor={at} open={!!at} onClose={() => setAt(null)} title="Lesson" testid="lesson-pop">
        <div className="pn-picks">{train.map(x => {
          const p = x.preview as { skill: SkillName; level: number; xp: number; weeks: number | null; why: string };
          return (
            <button key={x.id} type="button" className="pn-pick" {...tip([x.label], { named: true })} onClick={() => { setAt(null); send(x); }}>
              <span className="pn-sic" aria-hidden="true"><SkillIcon skill={p.skill} /></span>
              <span className="pn-pname">{p.skill}</span>
              <StarRow n={c.skills[p.skill]?.star ?? 0} size="xs" tip={false} />
              <b className="pn-slv">{p.level}</b>
              {p.why ? <Chip size="sm" icon="⏸" tone="warn" tip={['Paused', p.why]} /> : <>
                <Chip size="sm" icon="✦" n={`+${p.xp}`} tone="xp" tip={['XP a week', `${p.xp}`]} />
                <Chip size="sm" icon="⏳" n={wk(p.weeks)} tip={['To the next level', weeksText(p.weeks)]} />
              </>}
            </button>
          );
        })}</div>
      </Popover>
    </span>
  );
}

function CaptiveCard({ s, cs, send, c }: Cs & { c: Merc }) {
  const sell = findChoice(cs, 'sell', x => x.id === c.id), note = captiveWardNote(s, c);
  const open = cs.find(x => x.cmd.t === 'open' && x.cmd.screen === 'merc' && x.cmd.id === c.id);
  const skills = ALL_SKILLS.filter(k => c.skills[k]).sort((a, b) => c.skills[b]!.star - c.skills[a]!.star || c.skills[b]!.level - c.skills[a]!.level);
  const who = c.traits.filter(t => WHO.includes(t.kind)), traits = c.traits.filter(t => !WHO.includes(t.kind));
  const price = captivePrice(c);
  return (
    <div className="pn-card" data-testid="captive">
      <span className="pn-face">
        <PortraitCard m={c} size="lg" stars c={open} send={send} testid="captive-face" tip={[c.name, `💰 ${price}`, ...captiveWants(s, c).map(w => `📜 ${w}`), 'Open its card']} />
      </span>
      <div className="pn-body">
        <span className="pn-who">{who.map(t => t.kind === 'race' ? <Chip key={t.name} size="sm" icon={traitGlyph(t.kind, t.name)} text={raceLabel(t.name)} tip={[raceLabel(t.name), 'Race']} /> : <span key={t.name} className="pn-ti" {...tip([t.name, t.kind])}>{traitGlyph(t.kind, t.name)}</span>)}</span>
        <span className="pn-skills">{skills.map(k => <SkillTile key={k} c={c} k={k} />)}</span>
        {traits.length > 0 && <span className="pn-traits">{traits.map((t, i) => <span key={i} className="pn-ti" {...tip([t.name, t.kind])}>{traitGlyph(t.kind, t.name)}</span>)}</span>}
        {s.base.buildings[PIT] && <Lesson s={s} cs={cs} send={send} c={c} />}
        {note && <p className="note" data-testid="captive-ward">🔒 {note}</p>}
        <span className="pn-acts">
          <ChoiceBtn c={sell} send={send} kind="small" title={sell?.label} why={note ? 'locked in the Captive place' : undefined}>🪙{price} Sell</ChoiceBtn>
          {!note && <WardButtons s={s} cs={cs} send={send} c={c} />}
        </span>
      </div>
    </div>
  );
}

/** A Captive buyer as a small request card: the want, the price, who fills it (✓) or could train toward it, the weeks left. */
function Buyer({ s, o, go }: { s: GameState; o: CaptiveOffer; go?: () => void }) {
  const fill = captiveMatches(s, o), near = captiveNear(s, o), weeks = buyerWeeks(s, o);
  return (
    <NodeCard size="sm" icon={<span className="pn-ask"><SkillIcon skill={o.skill} /><b className="pn-slv">{o.level}</b></span>} state={fill.length ? 'ready' : 'short'} onClick={go} testid="captive-buyer"
      tip={[o.client, `${o.skill} ${o.level}${o.cond ? `, ${o.cond.value}` : ''}`, buyerFit(s, o)]}
      title={<span className="pn-want">{o.cond && <span className="pn-ti" {...tip([o.cond.kind === 'race' ? raceLabel(o.cond.value) : o.cond.value, o.cond.kind])}>{traitGlyph(o.cond.kind, o.cond.value)}</span>}<Chip size="sm" icon="🪙" n={o.price} tone="gold" /></span>}
      effect={<span className="pn-fit">
        {fill.map(c => <span key={c.id} className="pn-fc ok"><PortraitCard m={c} size="xs" tip={[c.name, 'fills it now']} /><span aria-hidden="true">✓</span></span>)}
        {!fill.length && near.map(c => <span key={c.id} className="pn-fc"><PortraitCard m={c} size="xs" dim tip={[c.name, `train ${o.skill} to ${o.level}`]} /><span aria-hidden="true">🎯</span></span>)}
        <Pips n={weeks.left} max={weeks.max} icon="⏳" tip={['Weeks left', `on the board through week ${o.until}`]} />
      </span>} />
  );
}

export function Pens({ s, cs, send, act }: ScreenProps) {
  const rules = ['Pens', 'Captives never work, quest or draw a wage.', `Train one skill at the ${PIT}, sell at the Market floor, fill a Captive buyer, or have the ${YARD}'s Warden break one into a thrall or win it over into a merc.`, 'A thrall can come back to the pens for free.'];
  const title = <>Pens <span className="pn-info" tabIndex={0} {...tip(rules)}>ⓘ</span></>;
  if (!pensOpen(s)) return <section className="screen pn" data-testid="pens"><ScreenHead title={title} cs={cs} send={send} /><p className="note" {...tip([pensLines(s)[0]])}>🔒 Build the {YARD}</p></section>;
  const ro = s.roster, pit = s.base.buildings[PIT], xp = pitXp(s), seated = pitStudents(s).length, seats = seated + pitSeatsFree(s);
  const cells = s.base.buildings[QUARTERS] ? freeCells(s) : null, waiting = pensWaiting(s), bs = captiveBuyers(s), back = cs.filter(c => c.cmd.t === 'toPens');
  const strangers = ro.met.filter(m => m.captive).length;
  const researchPit = (): void => toResearch(cs, act, PIT);
  return (
    <section className="screen pn" data-testid="pens">
      <ScreenHead title={title} cs={cs} send={send} right={<span className="pn-strip">
        <Pips n={ro.pens.length} max={penCap(s)} tone={freePens(s) <= 0 ? 'warn' : 'plain'} tip={['Pens', `${ro.pens.length} of ${penCap(s)} held`, `${freePens(s)} free`, `the ${YARD}'s next step adds more`]} />
        {pit
          ? <Chip icon="🎯" n={`+${xp}`} text="✦" tone={xp > 0 ? 'xp' : 'warn'} tip={[PIT, `${seated} of ${seats} lesson seats taken`, `${xp} skill XP a week each, from the Trainers' work`, xp <= 0 ? 'no Trainer at work: lessons pause' : null]} />
          : <Chip icon="🎯" n="🔒" tip={[PIT, 'not built', 'build it to train captives\' skills']} onClick={researchPit} />}
        <Chip icon="⛓" n={cells == null ? '🔒' : cells} text={cells == null ? undefined : 'free'} short={cells != null && cells <= 0} tip={['Free cells', cells == null ? 'no Captive Quarters' : `${cells} free in the Captive Quarters`, 'a broken captive takes one']} />
        {strangers > 0 && <Chip icon="❔" n={strangers} tone={freePens(s) <= 0 ? 'warn' : 'plain'} tip={['Captive Strangers', waiting, freePens(s) <= 0 ? pensFull(s) : null]}
          onClick={() => walkTo(cs, act, now => byId(now, 'unknowns'))} />}
      </span>} />
      <WardPanel s={s} cs={cs} send={send} />
      {bs.length > 0 && <div className="pn-buyers" data-testid="captive-buyers">{bs.map(({ o }) => <Buyer key={o.id} s={s} o={o} go={() => walkTo(cs, act, now => byId(now, 'contracts'))} />)}</div>}
      {ro.pens.length
        ? <div className="pn-grid">{ro.pens.map(c => <CaptiveCard key={c.id} s={s} cs={cs} send={send} c={c} />)}</div>
        : <p className="note pn-empty">⛓ No captives yet: keep one on Unknowns</p>}
      {back.length > 0 && <div className="row" data-testid="to-pens"><span className="note">↩ Back to the pens (free, keeps skills and traits, loses its level):</span>
        {back.map(c => <ChoiceBtn key={c.id} c={c} send={send} kind="small" title={c.label}>↩ {s.roster.thralls.find(t => t.id === (c.cmd as { unit: string }).unit)?.name ?? '?'}</ChoiceBtn>)}</div>}
      <Rest cs={cs} send={send} handled={['sell', 'pitLesson', 'ward', 'unward', 'toPens', 'open']} />
    </section>
  );
}

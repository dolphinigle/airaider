// Pens (D-0428; ui-ai.md "Pens", design/captives.md; ui-language.md, the housing-pens stage). The head strip: the pens as Pips, the
// Training Pit as a 🎯 Chip (its lessons' skill XP this week, 🔒 when not built), the free cells (a broken captive's), the captive Strangers
// waiting; the rules sit in the ⓘ tip on the title. The Training Pit's lesson bench (Training.tsx LessonBench: its one trainee and its
// Trainers). The Broker's Hall's open requests as small cards: the asked skills and levels, the trait, the budget, the captives that fill
// it (a face with ✓) or could train toward it, the weeks left as Pips; a tap walks to the requests screen. One card per captive: a big
// portrait (opens its card), stars, race and gender, Obedience (⛓, every request's ask, D-1244) and the skills as icon tiles with stars and level (lit while
// taught), traits as icons, its worth; Sell at the Market's half; D-1188 (D-1103 point 775), D-1244: the plain how-to line (or its
// conversion's progress) and Make a thrall / Win over buttons with the weeks on them: each starts the captive's conversion lesson at the
// Training Pit with the best Trainer for it (the engine's pp…th / wo choices), or says why not. The thralls can go back to the pens (pb). Every number is the
// engine's (captivePrice, marketSale, pitXp, penCap, freePens, freeCells, openRequests, requestMatches, requestNear, convertForecast,
// skillBar); every press a listed choice or a walk through listed ones. The CLI prints the same screen from `pensLines` (text parity).

import { useState } from 'react';
import type { BrokerRequest, Choice, Convert, GameState, Merc } from '../../engine/types';
import { ALL_SKILLS, raceLabel, type SkillName } from '../../engine/data';
import {
  PIT, PENS, lessonLine, lessonsOf, captiveConvertHint, captiveConvertNote, convertForecast, convertTrainer, convertTrainers, captivePrice, captiveWants, freeCells, freePens, lessonsFor, marketSale, openRequests, penCap, pensFull, pensLines,
  pensOpen, pensWaiting, pitXp, requestAskText, worthLevel, requestMatches, requestNear, requestWeeksLeft, skillBar, skillXpNeed, starCap, traitGlyph,
} from '../../engine/index';
import { byId, findChoice } from '../look';
import { StarRow } from '../icons';
import { ChoiceBtn } from '../ui';
import { Chip, NodeCard, Pips, PortraitCard, ScreenHead, tip } from '../kit';
import { Rest, Upgrades } from './parts';
import { toResearch, walkTo } from './Housing';
import type { ScreenProps } from './props';
import './housing.css';
import { SkillIcon } from '../SkillIcon';
import { TraitArt } from '../TraitArt';
import { ConvertTrainerPick, LessonBench, TrainButton } from './Training';

type Cs = Pick<ScreenProps, 's' | 'cs' | 'send'>;
const QUARTERS = 'Prison';
const WHO = ['race', 'gender'];
/** One skill as an icon tile: its icon, stars and level; the name, cap and XP in the tip; lit while a Pit lesson teaches it. */
function SkillTile({ s, c, k }: { s: GameState; c: Merc; k: SkillName }) {
  const v = c.skills[k]!, sb = skillBar(c, k), on = lessonsFor(s, c.id).some(l => l.skill === k && !l.convert), w = worthLevel(c, k);
  return (
    <span className={`pn-sk${on ? ' on' : ''}`} {...tip([k, `Lv ${v.level}`, w.cut ? `its worth counts Lv ${w.level}: Obedience ${w.level} (-${w.cut})` : null, `cap ${v.star >= 5 ? 'none' : starCap(v.star)}`, sb.need != null ? `XP ${Math.round(sb.xp)} / ${sb.need}` : 'top level', on ? 'in the Pit lesson' : null])}>
      <span className="pn-sic" aria-hidden="true"><SkillIcon skill={k} /></span>
      <StarRow n={v.star} size="xs" tip={false} />
      <b className="pn-slv">{w.level}{w.cut ? <span className="pn-cut" data-testid="worth-cut"> -{w.cut}</span> : null}</b>
    </span>
  );
}
/** D-1096 point 21: Obedience as the first tile, the chain (D-1244: it caps no skill; every captive request asks it at its level). */
function ObedienceTile({ s, c }: { s: GameState; c: Merc }) {
  const ob = c.obedience ?? { level: 1, xp: 0, star: 1 }, on = lessonsFor(s, c.id).some(l => l.skill === 'Obedience');
  return (
    <span className={`pn-sk pn-ob${on ? ' on' : ''}`} data-testid="obedience" {...tip(['Obedience', `Lv ${ob.level}: every captive request asks it at the request's level`, `XP ${Math.round(ob.xp)} / ${skillXpNeed(ob.level)}`, 'Trained at the Training Pit by a Trainer on Intimidation'])}>
      <span className="pn-sic" aria-hidden="true">⛓</span>
      <b className="pn-slv">{ob.level}</b>
    </span>
  );
}

/** D-1188, D-1244: the captive card's Make a thrall / Win over buttons: each starts its conversion lesson at the Pit with the best Trainer
 *  for it (convertTrainer, as the Train popup's ConvertRows), weeks on it, or says why not. D-1103 point 1487 (the designer: "bug? making a
 *  thrall doesnt select the trainer?"): it sent the first listed conversion choice, whichever Trainer that was, not the best one. */
function ConvertButtons({ s, act, c }: { s: GameState; act: ScreenProps['act']; c: Merc }) {
  const running = lessonsFor(s, c.id).find(l => l.convert);
  const [chosen, setChosen] = useState<Partial<Record<Convert, string>>>({}); // D-1103 point 1514: the Trainer picked for each
  const btn = (to: Convert) => {
    const list = convertTrainers(s, to, c.id), on = running?.convert === to;
    const t = on ? list.find(x => x.id === running!.trainer) ?? convertTrainer(s, to, c.id) : list.find(x => x.id === chosen[to]) ?? list[0];
    const f = t ? convertForecast(s, c, t, to) : null;
    const why = !s.base.buildings[PIT] ? `build the ${PIT}` : !t ? (to === 'thrall' ? `put a merc Trainer with Intimidation (any level) in the ${PIT}` : `put a merc Trainer with Leadership in the ${PIT}`) : f?.refused || '';
    return (
      <span key={to} className="pn-conv">
        <button type="button" className="btn small" disabled={!!why || on} data-testid={`convert-${to}`}
          onClick={() => t && f && act({ t: 'lesson', building: PIT, student: c.id, trainer: t.id, skill: f.skill, target: 0, convert: to })}
          data-trainer={t && !why ? t.name : undefined} {...tip([to === 'thrall' ? 'Make a thrall' : 'Win over', why || (t && f ? `${t.name} teaches it: ${to === 'thrall' ? '1 week' : `${f.left} weeks`}` : null), on ? 'running now: tap the Trainer to change it' : 'tap the Trainer beside it to choose another'])}>
          {to === 'thrall' ? '⛓ Thrall' : '🤝 Win over'}{t && f && !why ? ` · ${to === 'thrall' ? '1 wk' : `${f.left} wk`}` : ''}
        </button>
        {s.base.buildings[PIT] && <ConvertTrainerPick s={s} act={act} c={c} to={to} chosen={chosen[to] ?? null} onChoose={id => setChosen(x => ({ ...x, [to]: id }))} />}
      </span>
    );
  };
  return <>{btn('thrall')}{btn('merc')}</>;
}

/** The Pit's one line: its running lessons, or that none runs. */
const pitLine = (s: GameState): string => { const ls = lessonsOf(s, PIT); return ls.length ? ls.map(l => lessonLine(s, l)).join('; ') : 'no lesson this week: tap to pick one'; };

function CaptiveCard({ s, cs, send, act, c }: Cs & { act: ScreenProps['act']; c: Merc }) {
  const sell = findChoice(cs, 'sell', x => x.id === c.id), note = captiveConvertNote(s, c);
  const open = cs.find(x => x.cmd.t === 'open' && x.cmd.screen === 'merc' && x.cmd.id === c.id);
  const skills = ALL_SKILLS.filter(k => c.skills[k]).sort((a, b) => c.skills[b]!.star - c.skills[a]!.star || c.skills[b]!.level - c.skills[a]!.level);
  const who = c.traits.filter(t => WHO.includes(t.kind)), traits = c.traits.filter(t => !WHO.includes(t.kind));
  const price = captivePrice(c), sale = marketSale(c), run = s.quest.board.find(q => q.threat?.kind === 'escape' && q.threat.unit === c.id);
  return (
    <div className="pn-card" data-testid="captive">
      <span className="pn-face">
        <PortraitCard m={c} size="sm" stars c={open} send={send} testid="captive-face" tip={[c.name, `💰 worth ${price}`, ...captiveWants(s, c).map(w => `⚖️ ${w}`), 'Open its card']} />
      </span>
      <div className="pn-body">
        <span className="pn-who">{who.map(t => t.kind === 'race' ? <Chip key={t.name} size="sm" icon={<TraitArt kind={t.kind} name={t.name} />} text={raceLabel(t.name)} tip={[raceLabel(t.name), 'Race']} /> : <span key={t.name} className="pn-ti" {...tip([t.name, t.kind])}><TraitArt kind={t.kind} name={t.name} /></span>)}</span>
        <span className="pn-skills"><ObedienceTile s={s} c={c} />{skills.map(k => <SkillTile key={k} s={s} c={c} k={k} />)}</span>
        {traits.length > 0 && <span className="pn-traits">{traits.map((t, i) => <span key={i} className="pn-ti" {...tip([t.name, t.kind])}><TraitArt kind={t.kind} name={t.name} /></span>)}</span>}
        <span className="pn-worth"><Chip size="sm" icon="💰" n={price} tone="gold" tip={['Worth', `${price} gold: its star and the XP its skills hold`, 'a Broker\'s Hall request pays all of it and a bonus']} /></span>
        {run // D-1103 point 1080: on the run, nothing can be done with it until its escape card is won
          ? <p className="warnline" data-testid="captive-escaping">🏃 On the run: win "{run.title}" on the board to catch {c.name}; left or lost, {c.name} is gone for good.</p>
          : <>
            {note && <p className="warnline" data-testid="captive-convert">⛓ {note}</p>}
            <span className="pn-acts">{/* point 1487 (the designer: "captive menu should be more compact"): the how-to line rides the ⓘ */}
              {!note && <span className="pn-info" tabIndex={0} data-testid="captive-convert" {...tip(['Make a thrall or win over', captiveConvertHint(s, c)])}>ⓘ</span>}
              <TrainButton s={s} act={act} m={c} />{/* D-1103 point 1472: each skill with its best Trainer and weeks, one tap */}
              <ChoiceBtn c={sell} send={send} kind="small" title={sell?.label}>🪙{sale} Sell</ChoiceBtn>
              {!note && <ConvertButtons s={s} act={act} c={c} />}
            </span>
          </>}
      </div>
    </div>
  );
}

/** A Broker's Hall request as a small card: the asked skills and levels, the budget, who fills it (✓) or could train toward it, the weeks left. */
function Request({ s, r, go }: { s: GameState; r: BrokerRequest; go?: () => void }) {
  const fill = requestMatches(s, r), near = requestNear(s, r), weeks = requestWeeksLeft(s, r);
  return (
    <NodeCard size="sm" icon={<span className="pn-ask">{r.asks.map(a => <span key={a.skill}><SkillIcon skill={a.skill} /><b className="pn-slv">{a.level}</b></span>)}</span>} state={fill.length ? 'ready' : 'short'} onClick={go} testid="captive-request"
      tip={[r.client, requestAskText(r), `${r.difficulty}, Lv ${r.level}`]}
      title={<span className="pn-want">{r.trait && <span className="pn-ti" {...tip([r.trait.kind === 'race' ? raceLabel(r.trait.value) : r.trait.value, r.trait.kind])}><TraitArt kind={r.trait.kind} name={r.trait.value} /></span>}<Chip size="sm" n={`Lv ${r.level}`} tip={[`${r.difficulty} request`, requestAskText(r)]} /><Chip size="sm" icon="🪙" n={r.budget} tone="gold" tip={['The ask pays', `${r.budget} gold, half in loot`, "plus the captive's worth over the ask"]} /></span>}
      effect={<span className="pn-fit">
        {fill.map(c => <span key={c.id} className="pn-fc ok"><PortraitCard m={c} size="xs" tip={[c.name, 'fills it now']} /><span aria-hidden="true">✓</span></span>)}
        {!fill.length && near.map(c => <span key={c.id} className="pn-fc"><PortraitCard m={c} size="xs" dim tip={[c.name, 'train it at the Pit to fill it']} /><span aria-hidden="true">🎯</span></span>)}
        <Pips n={Math.min(weeks, 12)} max={Math.min(12, Math.max(weeks, Math.ceil(r.weeks * 1.75)))} icon="⏳" tip={['Weeks left', `${weeks}, through week ${r.until}`]} />
      </span>} />
  );
}

export function Pens({ s, cs, send, act }: ScreenProps) {
  const rules = ['Pens', 'Captives never work, quest or draw a wage.', `Train them at the ${PIT}: every Broker's Hall request asks Obedience at its level, and its skills. The ${PIT} also makes a captive a thrall (1 week, a Trainer with any Intimidation) or wins it over as a merc (more weeks, any Trainer). Sell to a Broker's Hall request (its full worth and a bonus) or at the Captive Market for half.`, 'A thrall can come back to the pens for free.'];
  const title = <>Pens <span className="pn-info" tabIndex={0} {...tip(rules)}>ⓘ</span></>;
  if (!pensOpen(s)) return <section className="screen pn" data-testid="pens"><ScreenHead title={title} cs={cs} send={send} /><p className="note" {...tip([pensLines(s)[0]])}>🔒 Build the {PENS}</p></section>;
  const ro = s.roster, pit = s.base.buildings[PIT], xp = pitXp(s);
  const cells = s.base.buildings[QUARTERS] ? freeCells(s) : null, waiting = pensWaiting(s), bs = openRequests(s), back = cs.filter(c => c.cmd.t === 'toPens');
  const strangers = ro.met.filter(m => m.captive).length;
  const researchPit = (): void => toResearch(cs, act, PIT);
  return (
    <section className="screen pn" data-testid="pens">
      <ScreenHead title={title} cs={cs} send={send} right={<span className="pn-strip">
        <Upgrades s={s} name={PIT} cs={cs} send={send} />
        <Pips n={ro.pens.length} max={penCap(s)} tone={freePens(s) <= 0 ? 'warn' : 'plain'} tip={['Pens', `${ro.pens.length} of ${penCap(s)} held`, `${freePens(s)} free`, `the ${PENS}'s next step adds more`]} />
        {pit
          ? <Chip icon="🎯" n={`+${xp}`} text="✦" tone={xp > 0 ? 'xp' : 'warn'} tip={[PIT, `${xp} skill XP this week from its lessons`, xp <= 0 ? 'no lesson teaching this week' : null]} />
          : <Chip icon="🎯" n="🔒" tip={[PIT, 'not built', 'build it to train captives\' and thralls\' skills']} onClick={researchPit} />}
        <Chip icon="⛓" n={cells == null ? '🔒' : cells} text={cells == null ? undefined : 'free'} short={cells != null && cells <= 0} tip={['Free cells', cells == null ? 'no Prison' : `${cells} free in the Prison`, 'a broken captive takes one']} />
        {strangers > 0 && <Chip icon="❔" n={strangers} tone={freePens(s) <= 0 ? 'warn' : 'plain'} tip={['Captive Strangers', waiting, freePens(s) <= 0 ? pensFull(s) : null]}
          onClick={() => walkTo(cs, act, now => byId(now, 'unknowns'))} />}
      </span>} />
      {/* point 1487 (the designer: "i just want to see my list of captives and have to scroll down since you merge it with training
          menu"): the captives first, then the Broker's requests, then the Training Pit's bench folded under its one line */}
      {ro.pens.length
        ? <div className="pn-grid">{ro.pens.map(c => <CaptiveCard key={c.id} s={s} cs={cs} send={send} act={act} c={c} />)}</div>
        : <p className="note pn-empty">⛓ No captives yet: keep one on Unknowns</p>}
      {bs.length > 0 && <div className="pn-buyers" data-testid="captive-requests">{bs.map(({ r }) => <Request key={r.id} s={s} r={r} go={() => walkTo(cs, act, now => byId(now, 'contracts'))} />)}</div>}
      {pit && <details className="pn-pit" data-testid="pit-bench" open={lessonsOf(s, PIT).length > 0}><summary>🎯 {PIT}: {pitLine(s)}</summary><LessonBench s={s} cs={cs} send={send} act={act} building={PIT} /></details>}
      {back.length > 0 && <div className="row" data-testid="to-pens"><span className="note">↩ Back to the pens (free, keeps its skills, traits and Obedience):</span>
        {back.map(c => <ChoiceBtn key={c.id} c={c} send={send} kind="small" title={c.label}>↩ {s.roster.thralls.find(t => t.id === (c.cmd as { unit: string }).unit)?.name ?? '?'}</ChoiceBtn>)}</div>}
      <Rest cs={cs} send={send} handled={['sell', 'lesson', 'endLesson', 'assign', 'unassign', 'toPens', 'open']} />
    </section>
  );
}

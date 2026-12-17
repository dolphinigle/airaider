// Pens (D-0428; ui-ai.md "Pens", design/captives.md "The rework" (FT-109); ui-language.md, the housing-pens stage). The head strip: the
// pens as Pips, the Broker's Hall's work as a ⚖️ Chip (WP a week, the queue's length), the Training Pit as a 🎯 Chip (its thrall lessons'
// skill XP this week, 🔒 when not built), the free cells, the captive Strangers waiting; the rules sit in the ⓘ tip on the title. One card
// per captive: a big portrait (opens its card), stars, race and gender, the Obedience bar (⛓, the Hall's work: WP done of its price / 10)
// with its place in the queue, the skills as icon tiles with stars and level, traits as icons, its worth; its mark (train only / train
// then sell / do not train) and Train first (the engine's bm / bf choices); Sell at its whole price once fully trained (the Captive
// Market's); D-1188, D-1244: Make a thrall / Win over with the weeks on them (the engine's pp…th / wo). The Broker's Hall's open side
// quests as small cards: the asked skill and star, the trait, the pay, the captives that fill it (✓) or fit it once trained, the weeks
// left; a tap walks to the side quests screen. The thralls can go back to the pens (pb). Every number is the engine's (captivePrice,
// trainNeed, queueWeeks, penCap, freePens, freeCells, openRequests, requestMatches, requestNear, convertForecast, skillBar); every press a
// listed choice or a walk through listed ones. The CLI prints the same screen from `pensLines` and `queueLines` (text parity).

import { useState } from 'react';
import type { BrokerRequest, Choice, Convert, GameState, Merc } from '../../engine/types';
import { ALL_SKILLS, raceLabel, type SkillName } from '../../engine/data';
import {
  BROKER, MARK_WORDS, PIT, PENS, lessonLine, lessonsOf, captiveConvertHint, captiveConvertNote, convertForecast, convertTrainer, convertTrainers, captivePrice, captiveWants, freeCells, freePens, fullyTrained, hallWork, lessonsFor, markOf, openRequests, penCap, pensFull, pensLines,
  pensOpen, pensWaiting, pitXp, queueWeeks, requestAskText, requestMatches, requestNear, requestPay, requestWeeksLeft, skillBar, starCap, starText, trainNeed, trainQueue, unitStar, weeksWords,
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
import { ConvertTrainerPick, TrainButton } from './Training';

type Cs = Pick<ScreenProps, 's' | 'cs' | 'send'>;
const QUARTERS = 'Prison';
const WHO = ['race', 'gender'];
/** One skill as an icon tile: its icon, stars and level; the name, cap and XP in the tip; lit while a Pit lesson teaches it. */
function SkillTile({ s, c, k }: { s: GameState; c: Merc; k: SkillName }) {
  const v = c.skills[k]!, sb = skillBar(c, k);
  return (
    <span className="pn-sk" {...tip([k, `Lv ${v.level}`, `cap ${v.star >= 5 ? 'none' : starCap(v.star)}`, sb.need != null ? `XP ${Math.round(sb.xp)} / ${sb.need}` : 'top level'])}>
      <span className="pn-sic" aria-hidden="true"><SkillIcon skill={k} /></span>
      <StarRow n={v.star} size="xs" tip={false} />
      <b className="pn-slv">{v.level}</b>
    </span>
  );
}
/** FT-109: the Obedience bar, the Broker's Hall's work on the captive (WP done of its price / 10), and when it is ready. */
function ObedienceTile({ s, c }: { s: GameState; c: Merc }) {
  const need = trainNeed(c), done = Math.min(need, c.obedience ?? 0), full = fullyTrained(c), w = queueWeeks(s).get(c.id), hall = !!s.base.buildings[BROKER];
  const when = full ? 'fully trained: it sells at its whole price' : markOf(c) === 'hold' ? 'marked do not train' : !hall ? `build the ${BROKER} to train it` : weeksWords(w);
  return (
    <span className={`pn-sk pn-ob${full ? ' on' : ''}`} data-testid="obedience" {...tip(['⛓ Obedience', `${Math.round(done * 10) / 10} of ${Math.round(need * 10) / 10} WP`, when, `the ${BROKER}'s Handlers train one captive at a time, the cheapest first`])}>
      <span className="pn-sic" aria-hidden="true">⛓</span>
      <b className="pn-slv">{full ? '✓' : `${Math.round((done / Math.max(need, 1e-9)) * 100)}%`}</b>
    </span>
  );
}
/** D-1103 point 1710: let the captive go (free, no gold; gone for good): the engine's lg choice, asked once more before it goes. */
function LetGo({ c, send, name }: { c?: Choice; send: ScreenProps['send']; name: string }) {
  const [sure, setSure] = useState(false);
  if (!c) return null;
  return sure
    ? <span className="pn-sure" data-testid="let-go-sure"><ChoiceBtn c={c} send={send} kind="small danger" title={c.label}>🕊️ Yes, let {name.split(' ')[0]} go</ChoiceBtn><button type="button" className="btn small" onClick={() => setSure(false)}>Keep</button></span>
    : <button type="button" className="btn small" data-testid="let-go" onClick={() => setSure(true)} {...tip(['Let go', 'set free for good: no gold, its pen frees'])}>🕊️ Let go</button>;
}

/** FT-109: the captive's mark (train only, train then sell, do not train) and Train first: the engine's bm / bf choices. */
export function MarkButtons({ s, cs, send, c, compact }: Cs & { c: Merc; compact?: boolean }) {
  const n = c.id.replace(/^\D+/, ''), now = markOf(c), first = cs.find(x => x.id === `bf${n}`);
  const marks = ([['t', 'train', '🎓'], ['s', 'sell', '🪙'], ['h', 'hold', '⏸']] as const).map(([k, m, icon]) => ({ k, m, icon, c: cs.find(x => x.id === `bm${n}${k}`) }));
  if (!s.base.buildings[BROKER]) return null;
  return (
    <span className="pn-marks" data-testid="captive-marks">
      {marks.map(x => (x.m === now
        ? <span key={x.k} className="btn small on" aria-current="true" {...tip([MARK_WORDS[x.m], 'its mark now'])}>{x.icon}{compact ? '' : ` ${MARK_WORDS[x.m]}`}</span>
        : <ChoiceBtn key={x.k} c={x.c} send={send} kind="small" title={x.c?.label}>{x.icon}</ChoiceBtn>))}
      {first && <ChoiceBtn c={first} send={send} kind="small" title={first.label}>{(first.preview as { first?: boolean })?.first ? '⏫ First' : '↩ Its place'}</ChoiceBtn>}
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
const pitLine = (s: GameState): string => { const ls = lessonsOf(s, PIT); return ls.length ? ls.map(l => lessonLine(s, l)).join('; ') : 'no lesson this week'; };

function CaptiveCard({ s, cs, send, act, c }: Cs & { act: ScreenProps['act']; c: Merc }) {
  const sell = findChoice(cs, 'sell', x => x.id === c.id), note = captiveConvertNote(s, c);
  const open = cs.find(x => x.cmd.t === 'open' && x.cmd.screen === 'merc' && x.cmd.id === c.id);
  const skills = ALL_SKILLS.filter(k => c.skills[k]).sort((a, b) => c.skills[b]!.star - c.skills[a]!.star || c.skills[b]!.level - c.skills[a]!.level);
  const who = c.traits.filter(t => WHO.includes(t.kind)), traits = c.traits.filter(t => !WHO.includes(t.kind));
  const price = captivePrice(c), run = s.quest.board.find(q => q.threat?.kind === 'escape' && q.threat.unit === c.id);
  return (
    <div className="pn-card" data-testid="captive">
      <span className="pn-face">
        <PortraitCard m={c} size="sm" stars c={open} send={send} testid="captive-face" tip={[c.name, `💰 worth ${price}`, ...captiveWants(s, c).map(w => `⚖️ ${w}`), 'Open its card']} />
      </span>
      <div className="pn-body">
        <span className="pn-who">{who.map(t => t.kind === 'race' ? <Chip key={t.name} size="sm" icon={<TraitArt kind={t.kind} name={t.name} />} text={raceLabel(t.name)} tip={[raceLabel(t.name), 'Race']} /> : <span key={t.name} className="pn-ti" {...tip([t.name, t.kind])}><TraitArt kind={t.kind} name={t.name} /></span>)}</span>
        <span className="pn-skills"><ObedienceTile s={s} c={c} />{skills.map(k => <SkillTile key={k} s={s} c={c} k={k} />)}</span>
        {traits.length > 0 && <span className="pn-traits">{traits.map((t, i) => <span key={i} className="pn-ti" {...tip([t.name, t.kind])}><TraitArt kind={t.kind} name={t.name} /></span>)}</span>}
        <span className="pn-worth"><Chip size="sm" icon="💰" n={price} tone="gold" tip={['Worth', `${price} gold: its star ${starText(unitStar(c))}`, 'it sells at all of it once fully trained; a side quest pays more']} /></span>
        {run // D-1103 point 1080: on the run, nothing can be done with it until its escape card is won
          ? <p className="warnline" data-testid="captive-escaping">🏃 On the run: win "{run.title}" on the board to catch {c.name}; left or lost, {c.name} is gone for good.</p>
          : <>
            {note && <p className="warnline" data-testid="captive-convert">⛓ {note}</p>}
            <span className="pn-acts">{/* point 1487 (the designer: "captive menu should be more compact"): the how-to line rides the ⓘ */}
              {!note && <span className="pn-info" tabIndex={0} data-testid="captive-convert" {...tip(['Make a thrall or win over', captiveConvertHint(s, c)])}>ⓘ</span>}
              <MarkButtons s={s} cs={cs} send={send} c={c} />
              {sell && <ChoiceBtn c={sell} send={send} kind="small" title={sell.label}>🪙{price} Sell</ChoiceBtn>}
              {!note && <ConvertButtons s={s} act={act} c={c} />}
              <LetGo c={cs.find(x => x.cmd.t === 'letGo' && x.cmd.unit === c.id)} send={send} name={c.name} />
            </span>
          </>}
      </div>
    </div>
  );
}

/** A Broker's Hall side quest as a small card: the asked skill and star, the trait, the pay, who fills it (✓) or fits it once trained, the weeks left. */
function Request({ s, r, go }: { s: GameState; r: BrokerRequest; go?: () => void }) {
  const fill = requestMatches(s, r), near = requestNear(s, r), weeks = requestWeeksLeft(s, r), best = [...fill, ...near][0];
  return (
    <NodeCard size="sm" icon={<span className="pn-ask"><span><SkillIcon skill={r.skill} /><StarRow n={r.star} size="xs" tip={false} /></span></span>} state={fill.length ? 'ready' : 'short'} onClick={go} testid="captive-request"
      tip={[r.client, requestAskText(r), r.harder ? 'harder: a trait too' : null]}
      title={<span className="pn-want">{r.trait && <span className="pn-ti" {...tip([r.trait.kind === 'race' ? raceLabel(r.trait.value) : r.trait.value, r.trait.kind])}><TraitArt kind={r.trait.kind} name={r.trait.value} /></span>}<Chip size="sm" icon="🪙" n={best ? requestPay(r, best).total : `x${r.harder ? 1.2 : 1.1} + ${r.bonus}`} tone="gold" tip={['Pays', `the captive's price x${r.harder ? 1.2 : 1.1} + ${r.bonus} gold`, best ? `${best.name}: ${requestPay(r, best).total} gold` : null]} /></span>}
      effect={<span className="pn-fit">
        {fill.map(c => <span key={c.id} className="pn-fc ok"><PortraitCard m={c} size="xs" tip={[c.name, 'fills it now']} /><span aria-hidden="true">✓</span></span>)}
        {!fill.length && near.map(c => <span key={c.id} className="pn-fc"><PortraitCard m={c} size="xs" dim tip={[c.name, r.unit === c.id ? 'being trained for it' : 'fits it once trained']} /><span aria-hidden="true">{r.unit === c.id ? '🎯' : '⛓'}</span></span>)}
        <Pips n={Math.min(weeks, 12)} max={Math.max(weeks, 6)} icon="⏳" tip={['Weeks left', `${weeks}, through week ${r.until}`]} />
      </span>} />
  );
}

export function Pens({ s, cs, send, act }: ScreenProps) {
  const rules = ['Pens', 'Captives never work, quest or draw a wage.', `The ${BROKER}'s Handlers train them, one at a time, the cheapest first: a captive worth X gold needs X / 10 WP. Fully trained, it sells at its whole price at the Captive Market, or fills a side quest for more.`, `The ${PIT} makes a captive a thrall (1 week, a Trainer with any Intimidation) or wins it over as a merc (more weeks, a Trainer with Leadership).`, 'A thrall can come back to the pens for free.'];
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
        {s.base.buildings[BROKER] && <Chip icon="⚖️" n={Math.round(hallWork(s) * 10) / 10} text="WP" tone={hallWork(s) > 0 ? 'plain' : 'warn'} tip={[BROKER, `${Math.round(hallWork(s) * 10) / 10} WP a week into the captives' Obedience`, `${trainQueue(s).length} in the queue`, hallWork(s) > 0 ? null : 'put a Handler in it (a merc with Intimidation)']} />}
        {pit
          ? <Chip icon="🎯" n={`+${xp}`} text="✦" tone={xp > 0 ? 'xp' : 'warn'} tip={[PIT, pitLine(s), `${xp} skill XP this week from its lessons`, 'Tap: its own screen']} onClick={() => walkTo(cs, act, now => byId(now, 'pit'))} />
          : <Chip icon="🎯" n="🔒" tip={[PIT, 'not built', 'build it to train thralls\' skills and convert captives']} onClick={researchPit} />}
        <Chip icon="⛓" n={cells == null ? '🔒' : cells} text={cells == null ? undefined : 'free'} short={cells != null && cells <= 0} tip={['Free cells', cells == null ? 'no Prison' : `${cells} free in the Prison`, 'a broken captive takes one']} />
        {strangers > 0 && <Chip icon="❔" n={strangers} tone={freePens(s) <= 0 ? 'warn' : 'plain'} tip={['Captive Strangers', waiting, freePens(s) <= 0 ? pensFull(s) : null]}
          onClick={() => walkTo(cs, act, now => byId(now, 'unknowns'))} />}
      </span>} />
      {/* point 1487 (the designer: "i just want to see my list of captives and have to scroll down since you merge it with training
          menu"): the captives, then the Broker's requests; the Training Pit's bench is on its own screen (the designer, 2026-12-17) */}
      {ro.pens.length
        ? <div className="pn-grid">{ro.pens.map(c => <CaptiveCard key={c.id} s={s} cs={cs} send={send} act={act} c={c} />)}</div>
        : <p className="note pn-empty">⛓ No captives yet: keep one on Unknowns</p>}
      {bs.length > 0 && <div className="pn-buyers" data-testid="captive-requests">{bs.map(({ r }) => <Request key={r.id} s={s} r={r} go={() => walkTo(cs, act, now => byId(now, 'broker'))} />)}</div>}
      {back.length > 0 && <div className="row" data-testid="to-pens"><span className="note">↩ Back to the pens (free, keeps its skills, traits and Obedience):</span>
        {back.map(c => <ChoiceBtn key={c.id} c={c} send={send} kind="small" title={c.label}>↩ {s.roster.thralls.find(t => t.id === (c.cmd as { unit: string }).unit)?.name ?? '?'}</ChoiceBtn>)}</div>}
      <Rest cs={cs} send={send} handled={['sell', 'letGo', 'lesson', 'endLesson', 'assign', 'unassign', 'toPens', 'open', 'brokerMark', 'brokerFirst']} />
    </section>
  );
}

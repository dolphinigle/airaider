// The Broker's Hall's own screen, the captives' main menu (FT-109, design/captives.md "The rework"; the designer, 2026-12-17: "it should be
// the main captive menu ... show the training queue, expected weeks, and requests if any"). The head strip: its Handlers (JobSlots and the
// place buys), its toggles (Building's, D-1103 point 1823) and its work a week. Left, the training queue in the order the work goes: its place, the face (opens its card), the worth,
// the Obedience bar (done, and this week's share as the ghost), the weeks until fully trained, why it is where it is (🎯 trained for a side
// quest, ⏫ put first), its mark and Train first; then the fully trained (Sell, or the side quest it fills) and those not training (why).
// Right, the side quests (the Contracts Office's RequestCard) with their rules as chips, or why there are none. Every number is the
// engine's (trainQueue, queueWeeks, queueThisWeek, notTraining, trainNeed, captivePrice, captiveWants, hallWork, askCap, brokerBonus);
// every press a listed choice (bm / bf / sell / cpo, the side quests' hf / ha / hs / hr). The CLI prints the same from queueLines and
// brokerLines (text parity).

import type { Merc } from '../../engine/types';
import { BROKER, MARK_WORDS, P, askCap, brokerBonus, brokerPlaces, brokerTier, captivePrice, captiveWants, fullyTrained, hallWork, markOf, notTraining, openRequests, pensOpen, queueThisWeek, queueWeeks, starText, trainNeed, trainQueue, unitStar, weeksWords } from '../../engine/index';
import { findChoice, r1 } from '../look';
import { StarRow } from '../icons';
import { ChoiceBtn } from '../ui';
import { Chip, Gauge, PortraitCard, ScreenHead, tip } from '../kit';
import { PlaceBuys, Rest, Upgrades } from './parts';
import { JobSlots } from './JobSlots';
import { Toggles } from './Building';
import { RequestCard } from './Contracts';
import { MarkButtons } from './Pens';
import type { ScreenProps } from './props';
import './training.css';

type Cs = Pick<ScreenProps, 's' | 'cs' | 'send'>;
/** notTraining's why, short enough for the row (the whole in the tip). */
const SHORT: Record<string, string> = { 'converting at the Training Pit': 'converting', [MARK_WORDS.hold]: 'held', 'on the run': 'on the run' };
const wk = (w: number | null | undefined): string => (w == null ? '—' : w <= 1 ? 'this week' : `${w} wk`);

/** One captive as a row: its place (or ✓ / ⏸), face, name and worth, the Obedience bar, when, its tags, its buttons. */
function Row({ s, cs, send, c, pos, weeks, now, tags, why }: Cs & { c: Merc; pos: string; weeks?: number | null; now?: number; tags?: JSX.Element | null; why?: string }) {
  const need = trainNeed(c), done = Math.min(need, c.obedience ?? 0), full = fullyTrained(c), price = captivePrice(c);
  const open = cs.find(x => x.cmd.t === 'open' && x.cmd.screen === 'merc' && x.cmd.id === c.id), sell = findChoice(cs, 'sell', x => x.id === c.id);
  const wants = captiveWants(s, c);
  return (
    <div className={`bk-row${full ? ' done' : ''}${why ? ' off' : ''}`} data-testid="queue-row" data-unit={c.id}>
      <span className="bk-pos" aria-label={`place ${pos}`}>{pos}</span>
      <PortraitCard m={c} size="xs" c={open} send={send} testid="queue-face" tip={[c.name, `${starText(unitStar(c))}, worth ${price} gold`, MARK_WORDS[markOf(c)], ...wants.map(w => `⚖️ ${w}`), 'Open its card']} />
      <span className="bk-who"><b>{c.name}</b><span className="bk-sub"><StarRow n={unitStar(c)} size="xs" tip={false} /><span {...tip(['Worth', `${price} gold`, 'it sells at all of it once fully trained; a side quest pays more'])}>🪙{price}</span></span></span>
      <Gauge size="sm" tone={full ? 'ok' : 'gold'} value={done} ghost={now ? done + now : undefined} max={Math.max(need, 1e-9)} label={full ? '✓ trained' : `${r1(done)}/${r1(need)}`}
        tip={['⛓ Obedience', `${r1(done)} of ${r1(need)} WP (its price / ${P.base.wpToGold})`, now ? `+${r1(now)} WP this week` : null, full ? 'fully trained' : why ?? weeksWords(weeks)]} />
      <span className={`bk-when${weeks == null && !full && !why ? ' warn' : ''}${why ? ' off' : ''}`} data-testid="queue-weeks" {...tip(['Fully trained', full ? 'now' : why ?? weeksWords(weeks)])}>{full ? '✓ ready' : why ? `⏸ ${SHORT[why] ?? why}` : `⏳ ${wk(weeks)}`}</span>
      <span className="bk-tags">{tags}{wants.length > 0 && <span className="bk-tag" {...tip(['Side quests', ...wants])}>⚖️{wants.length > 1 ? `×${wants.length}` : ''}</span>}</span>
      <span className="bk-acts">
        <MarkButtons s={s} cs={cs} send={send} c={c} compact />
        {sell && <ChoiceBtn c={sell} send={send} kind="small" title={sell.label}>🪙{price} Sell</ChoiceBtn>}
      </span>
    </div>
  );
}

export function Broker({ s, cs, send }: ScreenProps) {
  const b = s.base.buildings[BROKER];
  if (!b) return <section className="screen ct" data-testid="broker-screen"><ScreenHead title={BROKER} cs={cs} send={send} /><p className="note">🔒 Build the {BROKER} first.</p></section>;
  const work = hallWork(s), q = trainQueue(s), weeks = queueWeeks(s, work), now = queueThisWeek(s, work), off = notTraining(s);
  const done = (s.roster.pens ?? []).filter(c => fullyTrained(c)), reqs = openRequests(s), last = q.length ? weeks.get(q[q.length - 1]!.id) : undefined;
  const first = new Set(s.broker?.first ?? []), aimed = new Map(reqs.flatMap(({ r, n }) => (r.unit ? [[r.unit, n] as const] : [])));
  return (
    <section className="screen ct bk" data-testid="broker-screen">
      <ScreenHead title={<>⚖️ {BROKER}</>} cs={cs} send={send} right={<Upgrades s={s} name={BROKER} cs={cs} send={send} label />} />
      <div className="bk-strip" data-testid="broker">
        <div className="ct-staff" data-testid="workers"><JobSlots s={s} b={b} cs={cs} send={send} /><PlaceBuys s={s} name={BROKER} cs={cs} send={send} /></div>
        {cs.some(c => c.cmd.t === 'toggle') && <div className="bs-mods" data-testid="broker-toggles"><Toggles s={s} name={BROKER} cs={cs} send={send} /></div>}
        <Chip icon="⛓" n={r1(work)} text="WP a week" tone={work > 0 ? 'plain' : 'warn'} tip={['Training', `${r1(work)} WP a week into the captives' Obedience`, 'one captive at a time, the cheapest first; leftover work goes to the next', work > 0 ? null : 'put a Handler in it (a merc with Intimidation)']} />
      </div>
      <div className="bk-main">
        <div className="bk-panel" data-testid="train-queue">
          <h3 className="uh">⛓ Training queue
            <Chip size="sm" n={q.length} text="in line" tip={['The queue', `${q.length} captive${q.length === 1 ? '' : 's'} waiting for the Handlers' work`]} />
            {last != null && <Chip size="sm" icon="⏳" n={wk(last)} text="all trained" tip={['The whole queue', weeksWords(last), 'new captives join it as they come']} />}
          </h3>
          {!pensOpen(s) && <p className="note">🔒 Build the pens (the Prison) to hold captives.</p>}
          {pensOpen(s) && !(s.roster.pens ?? []).length && <p className="note">⛓ No captives in the pens: the Captive Market, quests and events bring them.</p>}
          {q.length > 0 && work <= 0 && <p className="warnline">⛓ Nobody is training them: put a Handler (a merc with Intimidation) in the Hall.</p>}
          <div className="bk-list">
            {q.map((c, i) => <Row key={c.id} s={s} cs={cs} send={send} c={c} pos={`${i + 1}`} weeks={weeks.get(c.id)} now={now.get(c.id)}
              tags={aimed.has(c.id) ? <span className="bk-tag on" {...tip(['Trained first', `for side quest ${aimed.get(c.id)}: handed over once trained`])}>🎯 {aimed.get(c.id)}</span> : first.has(c.id) ? <span className="bk-tag" {...tip(['Put first'])}>⏫</span> : null} />)}
          </div>
          {done.length > 0 && <><h4 className="bk-sub-h">✓ Fully trained</h4><div className="bk-list" data-testid="trained">{done.map(c => <Row key={c.id} s={s} cs={cs} send={send} c={c} pos="✓" />)}</div></>}
          {off.length > 0 && <><h4 className="bk-sub-h">⏸ Not training</h4><div className="bk-list" data-testid="not-training">{off.map(({ c, why }) => <Row key={c.id} s={s} cs={cs} send={send} c={c} pos="⏸" why={why} />)}</div></>}
        </div>
        <div className="bk-panel" data-testid="side-quests">
          <h3 className="uh">⚖️ Side quests
            <Chip size="sm" n={`${reqs.length}/${brokerPlaces(s)}`} tip={['Places', `${brokerPlaces(s)} side quest place${brokerPlaces(s) === 1 ? '' : 's'}`, 'a new one comes each week a place is empty']} />
            <Chip size="sm" icon="⭐" n={<StarRow n={askCap(s)} size="xs" tip={false} />} tip={['Asks up to', `${starText(askCap(s))} at T${brokerTier(s)}`]} />
            <Chip size="sm" icon="🪙" n={`+${brokerBonus(s)}`} tip={['Pays', `the captive's price x${P.broker.mult} (x${P.broker.harderMult} with a trait) + ${brokerBonus(s)} gold`]} />
            <Chip size="sm" icon="↻" n={P.contracts.reroll} tip={['A reroll', `${P.contracts.reroll} gold: a new side quest next week`]} />
          </h3>
          <div className="bk-reqs">{reqs.map(({ r, n }) => <RequestCard key={r.id} s={s} cs={cs} send={send} r={r} n={n} />)}</div>
          {!reqs.length && <p className="note">⚖️ No side quests now: {pensOpen(s) ? 'new ones come at the start of the week.' : 'they come once the pens (the Prison) stand.'}</p>}
        </div>
      </div>
      <Rest cs={cs} send={send} handled={['open', 'toggle', 'toggleLevel', 'brokerFill', 'brokerReroll', 'brokerAim', 'brokerMark', 'brokerFirst', 'sell', 'assign', 'unassign', 'buy', 'buyAndUpgrade']} />
    </section>
  );
}

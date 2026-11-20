// Contracts Office (D-0405, D-0409; design/requests.md; ui-language.md, the training-contracts stage): the week's notice board. The
// head: the Broker's portrait with its 🤝 level, the pay factor (its formula in the tip), this week's takings as stamps with the gold.
// One parchment notice per offer: the kind's big icon (its rule in the tip), the client as one italic line, what it wants (an icon
// and a have/need gauge, a skill level, a relic Type and stars, a captive's skill and condition), what it pays, and how to fill it:
// Deliver (a Supply), a merc's face (a Merc loan, the card then shows who went with Cancel), the matching relics or captives as tiles
// (a ghost slot of the ask when none match); a Captive buyer's weeks left as ⏳ pips; ✕ declines. Every number is the engine's
// (the offer's stamped terms, officePay, loanCandidates, relicMatches, captiveMatches, the choices' previews); every press a listed choice.

import { OFFICE, baseLevel, boardSize, buyerWeeks, captiveDear, captiveMatches, captiveNear, captivePrice, closedReason, effLevelText, officeLines, loanCandidates, officePay, brokerGold, payRule, relicMatches, traitGlyph, unknownValue, dropLabel, dropWords } from '../../engine/index';
import type { SkillName } from '../../engine/data';
import type { Choice, GameState, Offer } from '../../engine/types';
import { SKILL_ICON, goodIcon, r1 } from '../look';
import { GoodIcon } from '../GoodIcon';
import { StarRow } from '../icons';
import { ChoiceBtn } from '../ui';
import { Badge, Chip, Gauge, IconBtn, NodeCard, Pips, PortraitCard, ScreenHead, Slot, tip, type NodeState } from '../kit';
import { WorkDoes } from './common';
import { Rest, unitOf } from './parts';
import type { ScreenProps } from './props';
import './training.css';
import { SkillIcon } from '../SkillIcon';
import { TypeIcon } from '../TypeIcon';

type Cs = Pick<ScreenProps, 's' | 'cs' | 'send'>;
const KIND: Record<Offer['kind'], { icon: string; name: string; rule: string }> = {
  supply: { icon: '📦', name: 'Supply', rule: 'Deliver the stock: paid on the spot.' },
  loan: { icon: '🧑‍🔧', name: 'Merc loan', rule: 'A merc with the BASE skill level goes for the whole week (their home Job idles); the fee and the XP come at End week.' },
  relic: { icon: '🏺', name: 'Relic buyer', rule: 'A relic of the Type at the stars or better leaves for good: paid on the spot.' },
  captive: { icon: '⛓', name: 'Captive buyer', rule: 'A captive with the BASE skill level leaves the pens for good: paid on the spot. It stands for several weeks, so a captive can train toward it at the Training Pit.' },
};
const gold = (n: number, tipLines?: string[]) => <Chip size="sm" icon="🪙" n={n} tone="gold" tip={tipLines ?? ['Pays', `${n} gold`]} />;
/** D-1097 point 14: a request's pay: half its price in gold, the other half its loot (each thing with its rarity word in the tip). */
const pays = (o: Offer) => (o.kind !== 'loan' && o.pay
  ? <>{gold(o.pay.gold, ['Pays', `${o.pay.gold} gold`, `and loot worth about ${o.price - o.pay.gold} gold (half the price)`])}{o.pay.drops.map((d, i) => <Chip key={i} size="sm" icon={d.kind === 'box' ? '🎁' : d.kind === 'item' ? '🧪' : d.kind === 'goods' ? goodIcon(d.good) : '🎴'} text={dropWords(d)} tip={['Loot', dropLabel(d)]} />)}</>
  : gold(o.kind === 'loan' ? o.fee : o.price));

/** One notice: the kind icon, the client, WANT, GET and the way to fill it; ✕ declines. */
function Notice({ s, cs, send, o, n }: Cs & { o: Offer; n: number }) {
  const k = KIND[o.kind], decline = cs.find(c => c.id === `cd${n}`), open = o.status === 'open';
  const pick = (t: 'unit' | 'relic', id: string): Choice | undefined => cs.find(c => c.cmd.t === 'offer' && c.cmd.offer === o.id && (c.cmd as Record<string, unknown>)[t] === id);
  let want: JSX.Element, get: JSX.Element, fill: JSX.Element | null = null, ready = false;
  if (o.kind === 'supply') {
    const have = s.stock[o.good] ?? 0, accept = cs.find(c => c.id === `ca${n}`), short = have + 1e-9 < o.qty;
    ready = !!accept;
    want = <>
      <Chip size="md" icon={<GoodIcon good={o.good} />} n={`×${o.qty}`} tip={[o.good, `${o.qty} wanted`]} />
      <Gauge size="sm" tone={short ? 'warn' : 'ok'} value={Math.min(have, o.qty)} max={o.qty} label={`${r1(have)}/${o.qty}`} tip={[o.good, `have ${r1(have)}`, short ? `short ${r1(o.qty - have)}` : `${r1(have - o.qty)} left after`]} />
    </>;
    get = pays(o);
    if (open) fill = <ChoiceBtn c={accept} send={send} kind="go" why={`Short ${r1(o.qty - have)} ${o.good}`} title={accept?.label}>Deliver</ChoiceBtn>;
  } else if (o.kind === 'loan') {
    const sk = o.skill as SkillName, icon = <SkillIcon skill={o.skill} />, cancel = cs.find(c => c.id === `cx${n}`);
    want = <Chip size="md" icon={icon} n={`Lv ${o.level}`} tip={[o.skill, `BASE level ${o.level} or better`, 'away the whole week']} />;
    get = <>{gold(o.fee, ['Fee', `${o.fee} gold at End week`])}<Chip size="sm" icon={icon} n={`+${o.xp}`} text="XP" tone="xp" tip={[`${o.skill} XP`, `${o.xp} at End week`]} /></>;
    if (o.status === 'accepted') {
      const who = unitOf(s, o.unit ?? '');
      ready = true;
      fill = <span className="ct-sent" data-testid="loan-sent">
        {who && <PortraitCard m={who} size="sm" name={false} level={baseLevel(who, sk)} dim badges={[{ kind: 'away', tip: ['Away', 'on loan for the week'] }]} tip={[who.name, `${o.skill} ${baseLevel(who, sk)}`, 'on loan for the week']} />}
        <ChoiceBtn c={cancel} send={send} kind="small" title={cancel?.label}>Cancel</ChoiceBtn>
      </span>;
    } else if (open) {
      const cands = loanCandidates(s, o).map(m => ({ m, c: pick('unit', m.id) })).filter(x => x.c);
      ready = cands.length > 0;
      fill = cands.length
        ? <span className="ct-fill">{cands.map(({ m, c }) => {
          const pv = c!.preview as { cost?: string[] } | undefined;
          return <PortraitCard key={m.id} m={m} size="sm" name={false} level={baseLevel(m, sk)} c={c} send={send} testid="loan-pick"
            tip={[m.name, `${o.skill} ${baseLevel(m, sk)}`, ...(pv?.cost ?? []), 'Tap to send for the week']} />;
        })}</span>
        : <Slot state="ghost" size="sm" icon={icon} label="Nobody qualifies" tip={['Nobody qualifies', `${o.skill} ${o.level} as a BASE level`, 'training spreads a skill, work raises it']} />;
    }
  } else if (o.kind === 'relic') {
    const icon = <TypeIcon type={o.type} className="k-slot-pic" />;
    want = <span className="ct-want" {...tip([`${o.type} relic`, `${o.star}★ or better`])}><TypeIcon type={o.type} /><StarRow n={o.star} size="xs" tip={false} /></span>;
    get = pays(o);
    if (open) {
      const held = relicMatches(s, o).map(r => ({ r, c: pick('relic', r.id) })).filter(x => x.c);
      ready = held.length > 0;
      fill = held.length
        ? <span className="ct-fill">{held.map(({ r, c }) => {
          const pv = c!.preview as { floor?: number; placedIn?: string | null } | undefined;
          return (
            <button key={r.id} type="button" className="ct-tile" data-testid="relic-pick" {...tip([r.name, `Market floor ${pv?.floor ?? unknownValue(r.star, r.level)}`, pv?.placedIn ? `leaves ${pv.placedIn}` : null, 'Tap to sell for good'], { named: true })} onClick={() => send(c!)}>
              <TypeIcon type={r.type} className="ct-tic" />
              <StarRow n={r.star} size="xs" tip={false} />
              {pv?.placedIn && <span className="k-corner"><Badge kind="pin" tip={['Placed', pv.placedIn]} /></span>}
            </button>
          );
        })}</span>
        : <Slot state="ghost" size="sm" icon={icon} label="No match at home" tip={['No match at home', `a ${o.type} relic of ${o.star}★ or better`]} />;
    }
  } else {
    const icon = <SkillIcon skill={o.skill} />, weeks = buyerWeeks(s, o);
    want = <>
      <Chip size="md" icon={icon} n={`Lv ${o.level}`} tip={[o.skill, `BASE level ${o.level} or better`]} />
      {o.cond && <span className="ct-tic" {...tip([o.cond.value, o.cond.kind])}>{traitGlyph(o.cond.kind, o.cond.value)}</span>}
    </>;
    get = <>{pays(o)}<Pips n={weeks.left} max={weeks.max} icon="⏳" tip={['Weeks left', `on the board through week ${o.until}`]} /></>;
    if (open) {
      const held = captiveMatches(s, o).map(m => ({ m, c: pick('unit', m.id) })).filter(x => x.c), near = captiveNear(s, o), dear = captiveDear(s, o);
      ready = held.length > 0;
      fill = <span className="ct-fill">
        {held.map(({ m, c }) => <PortraitCard key={m.id} m={m} size="sm" name={false} level={baseLevel(m, o.skill as SkillName)} stars c={c} send={send} testid="buyer-fill"
          tip={[m.name, `${o.skill} ${baseLevel(m, o.skill as SkillName)}`, `Market floor ${captivePrice(m)}`, 'Tap to sell for good']} />)}
        {!held.length && <Slot state="ghost" size="sm" icon={icon} label="No captive fills it" tip={['No captive fills it', `${o.skill} ${o.level}${o.cond ? `, ${o.cond.value}` : ''}`]} />}
        {!held.length && near.map(m => <span key={m.id} className="ct-fc"><PortraitCard m={m} size="xs" dim tip={[m.name, `train ${o.skill} to ${o.level} at the Training Pit by week ${o.until}`]} /><span className="ct-fmark" aria-hidden="true">🎯</span></span>)}
        {dear.map(m => <span key={m.id} className="ct-fc"><PortraitCard m={m} size="xs" dim tip={[m.name, `worth more at the Market (floor ${captivePrice(m)})`]} /><span className="ct-fmark" aria-hidden="true">💰</span></span>)}
      </span>;
    }
  }
  const state: NodeState = o.status === 'done' ? 'owned' : o.status === 'declined' ? 'short' : o.status === 'accepted' ? 'current' : ready ? 'ready' : 'short';
  const kindIcon = <span className="ct-kind" tabIndex={0} {...tip([k.name, k.rule])}>{k.icon}<span className="ct-q" aria-hidden="true">?</span></span>;
  return (
    <div className="ct-notice" data-testid="offer" data-kind={o.kind} data-status={o.status}>
      <NodeCard icon={kindIcon} state={state} title={<span className="ct-client" {...tip([o.client, o.status === 'done' ? o.result : null])}>{o.client}</span>}
        effect={<span className="ct-body">
          {o.status !== 'done' && <span className="ct-row">{want}</span>}
          <span className="ct-row"><span className="ct-arrow" aria-hidden="true">➜</span>{get}</span>
          {fill && <span className="ct-act">{fill}</span>}
        </span>} />
      {o.status === 'declined' && <span className="ct-stampbig no" {...tip(['Declined'])}>✕</span>}
      {open && decline && <span className="ct-x"><IconBtn icon="✕" size="sm" tip={['Decline', decline.label]} c={decline} send={send} /></span>}
    </div>
  );
}

/** The head: the Broker (portrait, 🤝 level), the pay factor, this week's takings as stamps and their gold. */
function Head({ s }: { s: GameState }) {
  const b = s.base.buildings[OFFICE]!, c = s.contracts, brokers = (b.jobs[0]?.workers ?? []).map(id => unitOf(s, id)).filter((m): m is NonNullable<typeof m> => !!m);
  const out = s.base.output[OFFICE] ?? 0, pay = officePay(s), icon = <SkillIcon skill="Negotiation" />;
  const taken = (['supply', 'loan', 'relic', 'captive'] as const).filter(k => (c.taken[k] ?? 0) > 0);
  return (
    <span className="ct-head">
      {brokers.map(m => (
        <span key={m.id} className="ct-broker">
          <PortraitCard m={m} size="xs" tip={[m.name, 'Broker', `Negotiation ${effLevelText(m, 'Negotiation')}`]} />
          <Chip size="sm" icon={icon} n={`Lv ${baseLevel(m, 'Negotiation')}`} tip={['Negotiation', effLevelText(m, 'Negotiation')]} />
        </span>
      ))}
      <Chip size="sm" n={`+${pay.gold} gold an offer`} tone={pay.eff >= pay.target ? 'ok' : 'plain'}
        tip={['Pay', payRule(s), brokers.length ? `the Broker's work last week ${r1(out)}: ${brokerGold(s)} gold` : 'a Broker turns work into gold', `${boardSize(s)} notices a week`]} />
      {taken.length > 0 && <span className="ct-stamps" data-testid="taken">
        {taken.map(k => <span key={k} className="ct-stamp" {...tip([`${KIND[k].name} taken`, `${c.taken[k]} this week`])}>{KIND[k].icon}{c.taken[k] > 1 ? `×${c.taken[k]}` : ''}</span>)}
        {c.taken.gold > 0 && gold(c.taken.gold, ['Taken this week', `${c.taken.gold} gold`])}
      </span>}
    </span>
  );
}

export function Contracts({ s, cs, send }: ScreenProps) {
  const b = s.base.buildings[OFFICE];
  if (!b) return <section className="screen ct" data-testid="contracts"><ScreenHead title="Contracts Office" cs={cs} send={send} /><p className="note">🔒 {closedReason(s)}</p></section>;
  const c = s.contracts;
  return (
    <section className="screen ct" data-testid="contracts">
      <ScreenHead title="Contracts Office" cs={cs} send={send} right={<Head s={s} />} />
      <div className="ct-tiers" data-testid="office-tiers">{officeLines(s).map(l => <p key={l} className="note">{l}</p>)}</div>
      <WorkDoes s={s} name={OFFICE} />
      {c.closed && <p className="ct-closed" data-testid="closed">📜 {c.closed}</p>}
      <div className="ct-board">{c.offers.map((o, i) => <Notice key={o.id} s={s} cs={cs} send={send} o={o} n={i + 1} />)}</div>
      <Rest cs={cs} send={send} handled={['offer', 'declineOffer', 'cancelLoan', 'open']} />
    </section>
  );
}

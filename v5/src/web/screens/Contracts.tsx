// The Contracts Office's screen: its notice board (D-0405, D-0409; design/requests.md). The Broker's Hall has its own screen (Broker,
// below; the designer, 2026-12-17: the two apart, D-1096 point 19's one requests screen undone): its Handlers and side quests (FT-109, design/captives.md "The rework"; D-1178: no relic request). The office's head: the pay factor (its
// formula in the tip), this week's takings as stamps with the gold. One parchment notice per offer: the kind's big icon (its rule in the
// tip), the client as one italic line, what it wants (an icon and a have/need gauge, a skill level), what it pays, and how to fill it:
// Deliver (a Supply), a merc's face (a Merc loan, the card then shows who went with Cancel); ✕ declines. The Hall's head: its work a week
// and queue, the highest star asked, the bonus, the reroll's gold; one card per side quest: the asked skill and star, the trait, what it
// pays (the captive's price x1.1 or x1.2 + the bonus), the weeks left as ⏳ pips, the captives that fill it (a tap hands it over) or fit it
// once trained (a tap trains it first and hands it over when trained), ↻ rerolls. Every number is the engine's (the stamped terms,
// officePay, loanCandidates, requestMatches, requestNear, requestPay, weeksFirst, the choices' previews); every press a listed choice.

import { OFFICE, BROKER, P, askCap, baseLevel, boardSize, brokerBonus, brokerTier, closedReason, hallWork, officeLines, loanCandidates, officePay, payRule, requestAskText, requestMatches, requestMult, requestNear, requestPay, requestWeeksLeft, openRequests, trainQueue, traitGlyph, dropLabel, dropWords, firstWords, weeksFirst, weeksWords, valueStar, dealFactionName, favourWords, saleMatches, relicOfferMatches, captivePrice, thingPrice } from '../../engine/index';
import { raceWord, type SkillName } from '../../engine/data';
import type { BrokerRequest, Choice, GameState, Offer } from '../../engine/types';
import { SKILL_ICON, r1 } from '../look';
import { GoodIcon } from '../GoodIcon';
import { StarRow } from '../icons';
import { Coins, RelicArt } from '../RelicBits';
import { ChoiceBtn } from '../ui';
import { Badge, Chip, Gauge, IconBtn, NodeCard, Pips, PortraitCard, ScreenHead, Slot, tip, type NodeState } from '../kit';
import { WorkDoes } from './common';
import { PlaceBuys, Rest, Upgrades, unitOf } from './parts';
import { JobSlots } from './JobSlots';
import type { ScreenProps } from './props';
import './training.css';
import { SkillIcon } from '../SkillIcon';
import { TraitArt } from '../TraitArt';
import { TypeIcon } from '../TypeIcon';

type Cs = Pick<ScreenProps, 's' | 'cs' | 'send'>;
const KIND: Record<Offer['kind'], { icon: string; name: string; rule: string }> = {
  supply: { icon: '📦', name: 'Supply', rule: 'Deliver the stock: paid on the spot.' },
  loan: { icon: '🧑‍🔧', name: 'Merc loan', rule: 'A merc with the BASE skill level goes for the whole week (their home Job idles); the fee and the XP come at End week.' },
  captive: { icon: '⛓', name: 'Captive sale', rule: 'A faction buys a captive with the skill level and the trait, for good: its worth in gold and the loot, paid on the spot.' }, // D-1137
  relic: { icon: '🏺', name: 'Relic request', rule: 'A faction buys a relic of a Type, for good: its worth in gold and the loot, paid on the spot (a placed one leaves its slot).' }, // D-1137
};
const gold = (n: number, tipLines?: string[]) => <Chip size="sm" icon="🪙" n={n} tone="gold" tip={tipLines ?? ['Pays', `${n} gold`]} />;
/** D-1097 point 14: a request's pay: half its price in gold, the other half its loot (each thing with its rarity word in the tip). */
const pays = (o: Offer) => (o.kind === 'captive' || o.kind === 'relic'
  ? <><Chip size="sm" icon="🪙" text="its worth" tone="gold" tip={['Pays', `the ${o.kind}'s worth in gold`]} />{o.pay?.gold ? gold(o.pay.gold) : null}{(o.pay?.drops ?? []).map((d, i) => <Chip key={i} size="sm" icon={d.kind === 'goods' ? <GoodIcon good={d.good} /> : d.kind === 'box' ? '🎁' : d.kind === 'item' ? '🧪' : '🎴'} text={dropWords(d)} tip={['Loot', dropLabel(d)]} />)}</>
  : o.pay
  ? <>{gold(o.pay.gold, ['Pays', `${o.pay.gold} gold`, `and loot worth about ${(o.kind === 'loan' ? o.fee : o.price) - o.pay.gold} gold`])}{o.pay.drops.map((d, i) => <Chip key={i} size="sm" icon={d.kind === 'goods' ? <GoodIcon good={d.good} /> : d.kind === 'box' ? '🎁' : d.kind === 'item' ? '🧪' : '🎴'} text={dropWords(d)} tip={['Loot', dropLabel(d)]} />)}</>
  : gold(o.kind === 'loan' ? o.fee : o.price));

/** One notice: the kind icon, the client, WANT, GET and the way to fill it; its weeks left; 🎲 rerolls (D-1103 point 1120, was ✕ declines). */
function Notice({ s, cs, send, o, n }: Cs & { o: Offer; n: number }) {
  const k = KIND[o.kind], decline = cs.find(c => c.id === `cd${n}`), open = o.status === 'open';
  const pick = (t: 'unit' | 'relic', id: string): Choice | undefined => cs.find(c => c.cmd.t === 'offer' && c.cmd.offer === o.id && (c.cmd as Record<string, unknown>)[t] === id);
  let want: JSX.Element = <></>, get: JSX.Element = <></>, fill: JSX.Element | null = null, ready = false;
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
    get = <>{o.pay ? pays(o) : gold(o.fee, ['Fee', `${o.fee} gold at End week`])}<Chip size="sm" icon={icon} n={`+${o.xp}`} text="XP" tone="xp" tip={[`${o.skill} XP`, `${o.xp} at End week`]} /></>;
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
          const pv = c!.preview as { cost?: string[]; gold?: number; over?: number } | undefined;
          const face = <PortraitCard key={m.id} m={m} size="sm" name={false} level={baseLevel(m, sk)} c={c} send={send} testid="loan-pick"
            tip={[m.name, `${o.skill} ${baseLevel(m, sk)}`, pv?.gold != null ? `pays ${pv.gold} gold${pv.over ? ` (+${pv.over}: its level over the ask)` : ''}` : null, ...(pv?.cost ?? []), 'Tap to send for the week']} />;
          return pv?.over ? <span key={m.id} className="ct-over" data-testid="loan-over">{face}<small>+{pv.over}🪙</small></span> : face; // D-1177: a better merc earns its own week
        })}</span>
        : <Slot state="ghost" size="sm" icon={icon} label="Nobody qualifies" tip={['Nobody qualifies', `${o.skill} ${o.level} as a BASE level`, 'training spreads a skill, work raises it']} />;
    }
  }
  else if (o.kind === 'captive') { // D-1137: the captives in the pens that fill it (a tap sells)
    const fits = saleMatches(s, o).map(m => ({ m, c: pick('unit', m.id) })).filter(x => x.c);
    ready = fits.length > 0;
    want = <><Chip size="sm" icon="⛓" text="trained" tip={['Fully trained', "the Broker's Hall's work on it done"]} /><Chip size="md" icon={<SkillIcon skill={o.skill} />} n={`Lv ${o.level}`} tip={[o.skill, `BASE level ${o.level} or better`]} />
      <span className="ct-tic" {...tip([o.trait.kind === 'race' ? raceWord(o.trait.value) : o.trait.value, o.trait.kind])}><TraitArt kind={o.trait.of} name={o.trait.value} /></span></>;
    get = pays(o);
    if (open) fill = fits.length
      ? <span className="ct-fill">{fits.map(({ m, c }) => <PortraitCard key={m.id} m={m} size="sm" name={false} stars c={c} send={send} testid="sale-pick" tip={[m.name, `worth ${captivePrice(m)} gold`, 'Tap to sell for good']} />)}</span>
      : <Slot state="ghost" size="sm" icon="⛓" label="No captive fills it" tip={['No captive fills it', `fully trained, ${o.skill} ${o.level} and the trait`]} />;
  } else if (o.kind === 'relic') { // D-1137: the relics of the Type (a tap sells)
    const fits = relicOfferMatches(s, o).map(x => ({ x, c: pick('relic', x.id) })).filter(y => y.c);
    ready = fits.length > 0;
    want = <Chip size="md" icon={<TypeIcon type={o.relicType} />} text={o.relicType} tip={[`A relic of the Type ${o.relicType}`, 'any star, any Value, any mods']} />;
    get = pays(o);
    if (open) fill = fits.length
      ? <span className="ct-fill">{fits.map(({ x, c }) => (
        <button key={x.id} type="button" className="ct-tile" data-testid="sale-relic" {...tip([x.name, `worth ${thingPrice(x)} gold`, x.holder ? 'it comes off its unit' : null, 'Tap to sell for good'], { named: true })} onClick={() => send(c!)}>
          <RelicArt r={x} className="sm" /><StarRow n={x.star} size="xs" tip={false} /><Coins value={x.value} /><b>Sell: {thingPrice(x)}🪙</b>
          {x.holder && <span className="k-corner"><Badge kind="pin" tip={['Held', 'it comes off its unit']} /></span>}
        </button>))}</span>
      : <Slot state="ghost" size="sm" icon="🏺" label="No relic fills it" tip={['No relic fills it', `Type: ${o.relicType}`]} />;
  }
  const state: NodeState = o.status === 'done' ? 'owned' : o.status === 'declined' ? 'short' : o.status === 'accepted' ? 'current' : ready ? 'ready' : 'short';
  const kindIcon = <span className="ct-kind" tabIndex={0} {...tip([k.name, k.rule])}>{k.icon}<span className="ct-q" aria-hidden="true">?</span></span>;
  return (
    <div className="ct-notice" data-testid="offer" data-kind={o.kind} data-status={o.status}>
      <NodeCard icon={kindIcon} state={state} title={<span className="ct-client" {...tip([o.client, o.status === 'done' ? o.result : null])}>{o.client}</span>}
        effect={<span className="ct-body">
          {o.faction && <span className="ct-row" data-testid="offer-faction"><small><b>{dealFactionName(o.faction)}</b> · free favour: {favourWords(o.faction)}</small></span>}
          {o.status !== 'done' && <span className="ct-row">{want}</span>}
          <span className="ct-row"><span className="ct-arrow" aria-hidden="true">➜</span>{get}</span>
          {fill && <span className="ct-act">{fill}</span>}
        </span>} />
      {o.status === 'declined' && <span className="ct-stampbig no" {...tip(['Rerolled', 'a new offer comes next week'])}>🎲</span>}
      {/* D-1103 point 1120: an offer stands its weeks; a reroll (gold) brings a new one next week */}
      {open && o.until != null && <span className="ct-left" data-testid="offer-left" {...tip(['Stands until', `week ${o.until}`])}>⏳ {Math.max(1, o.until - s.week + 1)} wk</span>}
      {open && decline && <span className="ct-x"><IconBtn icon="🎲" size="sm" tip={['Reroll', decline.label]} c={decline} send={send} /></span>}
    </div>
  );
}

/** The head: the pay factor, this week's takings as stamps and their gold. */
function Head({ s }: { s: GameState }) {
  const c = s.contracts, pay = officePay(s);
  const taken = (['supply', 'loan', 'captive', 'relic'] as const).filter(k => (c.taken[k] ?? 0) > 0);
  return (
    <span className="ct-head">
      <Chip size="sm" n={`+${pay.gold} gold an offer`} tone={pay.eff >= pay.target ? 'ok' : 'plain'} tip={['Pay', payRule(s), `${boardSize(s)} notices a week`]} />
      {taken.length > 0 && <span className="ct-stamps" data-testid="taken">
        {taken.map(k => <span key={k} className="ct-stamp" {...tip([`${KIND[k].name} taken`, `${c.taken[k]} this week`])}>{KIND[k].icon}{(c.taken[k] ?? 0) > 1 ? `×${c.taken[k]}` : ''}</span>)}
        {c.taken.gold > 0 && gold(c.taken.gold, ['Taken this week', `${c.taken.gold} gold`])}
      </span>}
    </span>
  );
}

/** One side quest as a card (FT-109): the asked skill and star, the trait, the pay, the weeks left, who fills it (tap hands it over) or fits
 *  it once trained (tap: train it first and hand it over when trained, the weeks on it), ↻ reroll. */
function RequestCard({ s, cs, send, r, n }: Cs & { r: BrokerRequest; n: number }) {
  const fill = requestMatches(s, r).map(m => ({ m, c: cs.find(c => c.id === `hf${n}u${m.id.replace(/^\D+/, '')}`) })).filter(x => x.c);
  const near = requestNear(s, r).map(m => ({ m, c: cs.find(c => c.id === `ha${n}u${m.id.replace(/^\D+/, '')}`) }));
  const reroll = cs.find(c => c.id === `hr${n}`), stop = cs.find(c => c.id === `hs${n}`), weeks = requestWeeksLeft(s, r), aim = r.unit ? s.roster.pens.find(m => m.id === r.unit) : undefined;
  const want = <><Chip size="md" icon={<SkillIcon skill={r.skill} />} n={<StarRow n={r.star} size="xs" tip={false} />} tip={[r.skill, `${r.star}★ or better`]} />
    {r.trait && <span className="ct-tic" {...tip([r.trait.kind === 'race' ? raceWord(r.trait.value) : r.trait.value, r.trait.kind])}><TraitArt kind={r.trait.kind} name={r.trait.value} /></span>}
    <Chip size="sm" icon="⛓" text="trained" tip={['Fully trained', "the Broker's Hall's work on it done"]} /></>;
  const get = <>{gold(r.bonus, ['Pays', `the captive's price x${requestMult(r)} + ${r.bonus} gold`, ...(fill[0] ? [`${fill[0].m.name}: ${requestPay(r, fill[0].m).total} gold`] : [])])}
    <Chip size="sm" icon="➕" text={`price x${requestMult(r)}`} tip={["And the captive's price", `x${requestMult(r)}${r.harder ? ' (it asks a trait too)' : ''}`]} />
    <Pips n={Math.min(weeks, 12)} max={Math.max(weeks, P.contracts.weeks + 1)} icon="⏳" tip={['Weeks left', `${weeks}, through week ${r.until}`]} /></>;
  const kindIcon = <span className="ct-kind" tabIndex={0} {...tip([r.harder ? 'Harder side quest' : 'Side quest', 'A fully trained captive with the asked skill leaves the pens for good: its price and a bonus.'])}>{r.harder ? '🔴' : '⚖️'}<span className="ct-q" aria-hidden="true">?</span></span>;
  return (
    <div className="ct-notice" data-testid="request" data-harder={r.harder ? 'y' : 'n'}>
      <NodeCard icon={kindIcon} state={fill.length ? 'ready' : 'short'} title={<span className="ct-client" {...tip([r.client])}>{r.client}</span>}
        effect={<span className="ct-body">
          <span className="ct-row">{want}</span>
          <span className="ct-row"><span className="ct-arrow" aria-hidden="true">➜</span>{get}</span>
          <span className="ct-act"><span className="ct-fill">
            {fill.map(({ m, c }) => { const p = requestPay(r, m); return <PortraitCard key={m.id} m={m} size="sm" name={false} stars c={c} send={send} testid="request-fill"
              tip={[m.name, `${p.total} gold (its price ${p.price} x${requestMult(r)} + ${r.bonus})`, 'Tap to hand it over, for good']} />; })}
            {!fill.length && aim && <span className="ct-fc"><PortraitCard m={aim} size="xs" tip={[aim.name, `being trained for it: ${weeksWords(weeksFirst(s, aim))}`, stop ? 'tap ✕ to stop' : null]} /><span className="ct-fmark" aria-hidden="true">🎯</span></span>}
            {!fill.length && stop && <IconBtn icon="✕" size="sm" tip={['Stop', stop.label]} c={stop} send={send} />}
            {!fill.length && !aim && !near.length && <Slot state="ghost" size="sm" icon="⛓" label="No captive fits it" tip={['No captive in the pens fits it', requestAskText(r)]} />}
            {!fill.length && near.filter(x => x.m.id !== r.unit).map(({ m, c }) => <span key={m.id} className="ct-fc"><PortraitCard m={m} size="xs" dim c={c} send={send} testid="request-aim" tip={[m.name, `fits it once trained: ${firstWords(weeksFirst(s, m))}`, c ? 'Tap: train it first and hand it over when trained' : null]} /><span className="ct-fmark" aria-hidden="true">⛓</span></span>)}
          </span></span>
        </span>} />
      {reroll && <span className="ct-x"><IconBtn icon="↻" size="sm" tip={['Reroll', reroll.label]} c={reroll} send={send} /></span>}
    </div>
  );
}

/** The Broker's Hall's own screen (the designer, 2026-12-17: apart from the Contracts Office's): its Handlers (JobSlots and the place
 *  buys, as on its card), its work a week and queue, the side quests' rules, the cards. */
export function Broker({ s, cs, send }: ScreenProps) {
  const b = s.base.buildings[BROKER];
  if (!b) return <section className="screen ct" data-testid="broker-screen"><ScreenHead title={BROKER} cs={cs} send={send} /><p className="note">🔒 Build the {BROKER} first.</p></section>;
  const work = hallWork(s), q = trainQueue(s);
  return (
    <section className="screen ct" data-testid="broker-screen">
    <ScreenHead title={BROKER} cs={cs} send={send} />
    <div className="ct-hall" data-testid="broker">
      <h3 className="uh">⚖️ {BROKER} <Upgrades s={s} name={BROKER} cs={cs} send={send} label /></h3>
      <div className="ct-staff" data-testid="workers"><JobSlots s={s} b={b} cs={cs} send={send} /><PlaceBuys s={s} name={BROKER} cs={cs} send={send} /></div>
      <div className="ct-tiers">
        <Chip size="sm" icon="⛓" n={r1(work)} text="WP" tip={['Training', `${r1(work)} WP a week into the captives' Obedience`, `${q.length} in the queue`, q[0] ? `next: ${q[0].name}` : null]} />
        <Chip size="sm" icon="⭐" n={<StarRow n={askCap(s)} size="xs" tip={false} />} tip={['Asks up to', `${askCap(s)}★ at T${brokerTier(s)}`]} />
        <Chip size="sm" icon="🪙" n={`+${brokerBonus(s)}`} tip={['Bonus', `each side quest pays the captive's price x${P.broker.mult} (x${P.broker.harderMult} with a trait) + ${brokerBonus(s)} gold`]} />
        <Chip size="sm" icon="↻" n={P.contracts.reroll} tip={['A reroll', `${P.contracts.reroll} gold: a new side quest next week`]} />
      </div>
      <div className="ct-board">{openRequests(s).map(({ r, n }) => <RequestCard key={r.id} s={s} cs={cs} send={send} r={r} n={n} />)}</div>
      {!openRequests(s).length && <p className="note">⚖️ No side quests: they come once the pens (the Prison) stand.</p>}
    </div>
    <Rest cs={cs} send={send} handled={['open', 'brokerFill', 'brokerReroll', 'brokerAim', 'assign', 'unassign', 'buy', 'buyAndUpgrade']} />
    </section>
  );
}

export function Contracts({ s, cs, send }: ScreenProps) {
  const b = s.base.buildings[OFFICE];
  if (!b) return <section className="screen ct" data-testid="contracts"><ScreenHead title="Requests" cs={cs} send={send} /><p className="note">🔒 {closedReason(s)}</p></section>;
  const c = s.contracts;
  return (
    <section className="screen ct" data-testid="contracts">
      <ScreenHead title={OFFICE} cs={cs} send={send} right={<Head s={s} />} />
      <>
        <h3 className="uh">📜 {OFFICE} <Upgrades s={s} name={OFFICE} cs={cs} send={send} label /></h3>
        <div className="ct-tiers" data-testid="office-tiers">{officeLines(s).map(l => <p key={l} className="note">{l}</p>)}</div>
        <WorkDoes s={s} name={OFFICE} />
        {c.closed && <p className="ct-closed" data-testid="closed">📜 {c.closed}</p>}
        <div className="ct-board">{c.offers.map((o, i) => <Notice key={o.id} s={s} cs={cs} send={send} o={o} n={i + 1} />)}</div>
      </>
      <Rest cs={cs} send={send} handled={['offer', 'declineOffer', 'cancelLoan', 'open']} />
    </section>
  );
}

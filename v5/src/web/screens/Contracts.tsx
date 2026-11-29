// The requests screen (D-1096 point 19: one screen for every request): the Contracts Office's notice board (D-0405, D-0409; design/requests.md)
// and the Broker's Hall's captive requests (D-1094 points 25 to 35; design/captives.md section 4) and its one relic request (relics.md section 6). The office's head: the pay factor (its
// formula in the tip), this week's takings as stamps with the gold. One parchment notice per offer: the kind's big icon (its rule in the
// tip), the client as one italic line, what it wants (an icon and a have/need gauge, a skill level), what it pays, and how to fill it:
// Deliver (a Supply), a merc's face (a Merc loan, the card then shows who went with Cancel); ✕ declines. The Hall's head: the asked-level slider (its key number: what an easy
// request pays at that level), its Effectiveness, the reroll's gold; one card per request: its difficulty, each asked skill and level, the
// trait, what it pays (gold and loot, plus the captive's worth over the ask), the weeks left as ⏳ pips, the captives that fill it (a tap
// sells) or could train toward it, ↻ rerolls. The relic request: its "looking for" menu (Type tiles, difficulty, the Value star slider),
// the standing request's card (its asks, what it pays, the matching relics as tiles, a tap sells; the Materials that would fill it once
// forged). Every number is the engine's (the stamped terms, officePay, loanCandidates, relicMatches, relicPay, requestMatches,
// requestNear, requestPay, the choices' previews); every press a listed choice.

import { OFFICE, BROKER, P, askedLevel, baseLevel, boardSize, brokerTargeting, closedReason, officeLines, loanCandidates, officePay, payRule, relicDiffs, relicMatches, relicMenuOf, relicNear, relicPay, requestMatches, requestMult, requestNear, requestPay, requestWeeksLeft, sliderTop, openRequests, traitGlyph, dropLabel, dropWords, brokerEff, forgeOpen, qualityGlyph, valueStar, dealFactionName, favourWords, saleMatches, relicOfferMatches, captivePrice, thingPrice } from '../../engine/index';
import { RELIC_TYPES, raceWord, type SkillName } from '../../engine/data';
import type { BrokerRequest, Choice, GameState, Offer } from '../../engine/types';
import { SKILL_ICON, r1 } from '../look';
import { GoodIcon } from '../GoodIcon';
import { StarRow, ValueChip } from '../icons';
import { ChoiceBtn } from '../ui';
import { Badge, Chip, Gauge, IconBtn, NodeCard, Pips, PortraitCard, ScreenHead, Slot, tip, type NodeState } from '../kit';
import { WorkDoes } from './common';
import { Rest, unitOf } from './parts';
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
  relic: { icon: '🏺', name: 'Relic request', rule: 'A faction buys a relic with the Style, for good: its worth in gold and the loot, paid on the spot (a placed one leaves its slot).' }, // D-1137
};
const gold = (n: number, tipLines?: string[]) => <Chip size="sm" icon="🪙" n={n} tone="gold" tip={tipLines ?? ['Pays', `${n} gold`]} />;
/** D-1097 point 14: a request's pay: half its price in gold, the other half its loot (each thing with its rarity word in the tip). */
const pays = (o: Offer) => (o.kind === 'captive' || o.kind === 'relic'
  ? <><Chip size="sm" icon="🪙" text="its worth" tone="gold" tip={['Pays', `the ${o.kind}'s worth in gold`]} />{o.pay?.gold ? gold(o.pay.gold) : null}{(o.pay?.drops ?? []).map((d, i) => <Chip key={i} size="sm" icon={d.kind === 'goods' ? <GoodIcon good={d.good} /> : d.kind === 'box' ? '🎁' : d.kind === 'item' ? '🧪' : '🎴'} text={dropWords(d)} tip={['Loot', dropLabel(d)]} />)}</>
  : o.pay
  ? <>{gold(o.pay.gold, ['Pays', `${o.pay.gold} gold`, `and loot worth about ${(o.kind === 'loan' ? o.fee : o.price) - o.pay.gold} gold`])}{o.pay.drops.map((d, i) => <Chip key={i} size="sm" icon={d.kind === 'goods' ? <GoodIcon good={d.good} /> : d.kind === 'box' ? '🎁' : d.kind === 'item' ? '🧪' : '🎴'} text={dropWords(d)} tip={['Loot', dropLabel(d)]} />)}</>
  : gold(o.kind === 'loan' ? o.fee : o.price));

/** One notice: the kind icon, the client, WANT, GET and the way to fill it; ✕ declines. */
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
    want = <><Chip size="md" icon={<SkillIcon skill={o.skill} />} n={`Lv ${o.level}`} tip={[o.skill, `BASE level ${o.level} or better`]} />
      <span className="ct-tic" {...tip([o.trait.kind === 'race' ? raceWord(o.trait.value) : o.trait.value, o.trait.kind])}><TraitArt kind={o.trait.of} name={o.trait.value} /></span></>;
    get = pays(o);
    if (open) fill = fits.length
      ? <span className="ct-fill">{fits.map(({ m, c }) => <PortraitCard key={m.id} m={m} size="sm" name={false} stars c={c} send={send} testid="sale-pick" tip={[m.name, `worth ${captivePrice(m)} gold`, 'Tap to sell for good']} />)}</span>
      : <Slot state="ghost" size="sm" icon="⛓" label="No captive fills it" tip={['No captive fills it', `${o.skill} ${o.level} and the trait`]} />;
  } else if (o.kind === 'relic') { // D-1137: the relics with the Style (a tap sells)
    const fits = relicOfferMatches(s, o).map(x => ({ x, c: pick('relic', x.id) })).filter(y => y.c);
    ready = fits.length > 0;
    want = <Chip size="md" icon={qualityGlyph('Style', o.style)} text={o.style} tip={[`Style: ${o.style}`, 'any Type, any Value']} />;
    get = pays(o);
    if (open) fill = fits.length
      ? <span className="ct-fill">{fits.map(({ x, c }) => (
        <button key={x.id} type="button" className="ct-tile" data-testid="sale-relic" {...tip([x.name, `worth ${thingPrice(x)} gold`, x.slot ? 'it leaves its slot' : null, 'Tap to sell for good'], { named: true })} onClick={() => send(c!)}>
          <TypeIcon type={x.type} className="ct-tic" /><ValueChip value={x.value} /><b>Sell: {thingPrice(x)}🪙</b>
          {x.slot && <span className="k-corner"><Badge kind="pin" tip={['Placed', 'it leaves its slot']} /></span>}
        </button>))}</span>
      : <Slot state="ghost" size="sm" icon="🏺" label="No relic fills it" tip={['No relic fills it', `Style: ${o.style}`]} />;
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
      {o.status === 'declined' && <span className="ct-stampbig no" {...tip(['Declined'])}>✕</span>}
      {open && decline && <span className="ct-x"><IconBtn icon="✕" size="sm" tip={['Decline', decline.label]} c={decline} send={send} /></span>}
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

const DIFF_ICON: Record<string, string> = { easy: '🟢', medium: '🟡', hard: '🔴', nightmare: '💀' };
/** One captive request as a card: difficulty, asks, trait, pay, weeks left, who fills it (tap sells) or could train toward it, ↻ reroll. */
function RequestCard({ s, cs, send, r, n }: Cs & { r: BrokerRequest; n: number }) {
  const fill = requestMatches(s, r).map(m => ({ m, c: cs.find(c => c.id === `hf${n}u${m.id.replace(/^\D+/, '')}`) })).filter(x => x.c), near = requestNear(s, r);
  const reroll = cs.find(c => c.id === `hr${n}`), weeks = requestWeeksLeft(s, r);
  const want = <>{r.asks.map(a => <Chip key={a.skill} size="md" icon={<SkillIcon skill={a.skill} />} n={`Lv ${a.level}`} tip={[a.skill, `level ${a.level} or better`]} />)}
    {r.trait && <span className="ct-tic" {...tip([r.trait.kind === 'race' ? raceWord(r.trait.value) : r.trait.value, r.trait.kind])}><TraitArt kind={r.trait.kind} name={r.trait.value} /></span>}</>;
  const get = <>{gold(r.pay.gold, ['Pays', `${r.pay.gold} gold now`, `and loot worth about ${r.budget - r.pay.gold} gold`, `the ask: ${r.budget} gold (x${Math.round(requestMult(s, r.difficulty) * 100) / 100})`])}
    {r.pay.drops.map((d, i) => <Chip key={i} size="sm" icon={d.kind === 'goods' ? <GoodIcon good={d.good} /> : d.kind === 'box' ? '🎁' : d.kind === 'item' ? '🧪' : '🎴'} text={dropWords(d)} tip={['Loot', dropLabel(d)]} />)}
    <Chip size="sm" icon="➕" text="its worth" tip={["And the captive's worth", 'over the ask, in gold, when it is sold']} />
    <Pips n={Math.min(weeks, 12)} max={Math.min(12, Math.max(weeks, Math.ceil(r.weeks * P.broker.leeway)))} icon="⏳" tip={['Weeks left', `${weeks}, through week ${r.until}`]} /></>;
  const kindIcon = <span className="ct-kind" tabIndex={0} {...tip([`${r.difficulty} request, Lv ${r.level}`, 'A captive with every asked skill leaves the pens for good: its full worth and a bonus.'])}>{DIFF_ICON[r.difficulty] ?? '⚖️'}<span className="ct-q" aria-hidden="true">?</span></span>;
  return (
    <div className="ct-notice" data-testid="request" data-difficulty={r.difficulty}>
      <NodeCard icon={kindIcon} state={fill.length ? 'ready' : 'short'} title={<span className="ct-client" {...tip([r.client])}>{r.client}</span>}
        effect={<span className="ct-body">
          <span className="ct-row">{want}</span>
          <span className="ct-row"><span className="ct-arrow" aria-hidden="true">➜</span>{get}</span>
          <span className="ct-act"><span className="ct-fill">
            {fill.map(({ m, c }) => { const p = requestPay(r, m); return <PortraitCard key={m.id} m={m} size="sm" name={false} stars c={c} send={send} testid="request-fill"
              tip={[m.name, `${p.total} gold in all (${r.pay.gold} + loot + ${p.rest} for its worth over the ask)`, 'Tap to sell for good']} />; })}
            {!fill.length && <Slot state="ghost" size="sm" icon="⛓" label="No captive fills it" tip={['No captive fills it', 'train one at the Training Pit: Obedience first']} />}
            {!fill.length && near.map(m => <span key={m.id} className="ct-fc"><PortraitCard m={m} size="xs" dim tip={[m.name, `train it at the Training Pit by week ${r.until}`]} /><span className="ct-fmark" aria-hidden="true">🎯</span></span>)}
          </span></span>
        </span>} />
      {reroll && <span className="ct-x"><IconBtn icon="↻" size="sm" tip={['Reroll', reroll.label]} c={reroll} send={send} /></span>}
    </div>
  );
}

/** The Broker's Hall's part: the asked-level slider and its key number, the Effectiveness, the loot leans, the request cards. */
function BrokerHall({ s, cs, send }: Cs) {
  const at = askedLevel(s), top = sliderTop(s), min = P.broker.minLevel, eff = brokerEff(s), leans = cs.filter(c => c.cmd.t === 'brokerLean');
  const easy = (l: number): number | undefined => (cs.find(c => c.id === `hl${l}`)?.preview as { budget?: number } | undefined)?.budget;
  return (
    <div className="ct-hall" data-testid="broker">
      <h3 className="uh">⚖️ {BROKER}</h3>
      <div className="ct-tiers">
        <label className="ct-slider" {...tip(['Asked level', `new requests ask and pay at Lv ${at}`, `up to Lv ${top}, your best merc's level`])}>
          <span>Asked level <b>{at}</b></span>
          <input type="range" min={min} max={top} value={at} data-testid="broker-level" aria-label="Asked level"
            onChange={e => { const c = cs.find(x => x.id === `hl${e.currentTarget.value}`); if (c) send(c); }} />
        </label>
        <Chip size="sm" icon="⚖️" n={`+${Math.round(eff * 100)}%`} tip={['Effectiveness', 'raises every new request\'s budget']} />
        {easy(Math.min(top, at + 1)) != null && <Chip size="sm" icon="🪙" n={`Lv ${at + 1}: ${easy(at + 1)}`} tip={['An easy request one level up', `pays about ${easy(at + 1)} gold for the ask`]} />}
        <Chip size="sm" icon="↻" n={P.broker.reroll} tip={['A reroll', `${P.broker.reroll} gold: a new request next week`]} />
      </div>
      {brokerTargeting(s) && leans.length > 0 && <div className="row" data-testid="broker-leans">{leans.map(c => <ChoiceBtn key={c.id} c={c} send={send} kind={(c.preview as { on?: boolean }).on ? 'small' : 'small go'} title={c.label}>{(c.cmd as { kind: string }).kind}</ChoiceBtn>)}</div>}
      <div className="ct-board">{openRequests(s).map(({ r, n }) => <RequestCard key={r.id} s={s} cs={cs} send={send} r={r} n={n} />)}</div>
      {!openRequests(s).length && <p className="note">⚖️ No captive requests: they come once the pens (the Prison) stand.</p>}
      <RelicRequestCard s={s} cs={cs} send={send} />
    </div>
  );
}

/** relics.md section 6: the one relic request: its menu (Type, difficulty, Value star; a change brings a new one next week) and its card. */
function RelicRequestCard({ s, cs, send }: Cs) {
  if (!forgeOpen(s)) return <p className="note" data-testid="relic-request-none">🏺 No relic request: relic buyers come once the Forge stands.</p>;
  const m = relicMenuOf(s), r = s.broker?.relic?.status === 'open' ? s.broker.relic : null, by = (id: string): Choice | undefined => cs.find(c => c.id === id);
  const stars = by(`hys${m.star + 1}`) ?? by(`hys${m.star - 1}`), pay = (st: number): number | undefined => (by(`hys${st}`)?.preview as { pay?: number } | undefined)?.pay;
  const fill = r ? relicMatches(s, r).map(x => ({ x, c: by(`hy${x.id.replace(/^\D+/, '')}`) })).filter(y => y.c) : [];
  const near = r ? relicNear(s, r) : [];
  return (
    <div className="ct-relic" data-testid="relic-request">
      <h3 className="uh">🏺 Relic request</h3>
      <div className="ct-tiers" data-testid="relic-menu">
        <span className="row">{RELIC_TYPES.map((t, i) => { const c = by(`hyt${i + 1}`), on = t === m.type; return (
          <button key={t} type="button" className={`ct-tile${on ? ' on' : ''}`} data-testid="relic-type" aria-pressed={on} disabled={!on && !c} {...tip([on ? `Looking for a ${t}` : `Look for a ${t}`, 'a change brings a new request next week'])} onClick={() => c && send(c)}>
            <TypeIcon type={t} className="ct-tic" /></button>); })}</span>
        <span className="row">{relicDiffs(s).map(d => { const c = by(`hyd${d}`), on = d === m.difficulty; return (
          <button key={d} type="button" className={`btn small${on ? ' go' : ''}`} data-testid="relic-diff" aria-pressed={on} disabled={!on && !c} {...tip([`${d}: pays x${P.broker.relicMult[d]}`, 'a change brings a new request next week'])} onClick={() => c && send(c)}>
            {DIFF_ICON[d]} {d} x{P.broker.relicMult[d]}</button>); })}</span>
        <label className="ct-slider" {...tip(['Asked Value', `a relic of Value ${m.star}★ or more`, pay(m.star + 1) != null ? `Value ${m.star + 1}★ pays at least ${pay(m.star + 1)} gold` : null])}>
          <span>Value <b>{m.star}★</b> or more</span>
          <input type="range" min={1} max={P.relic.valueRows.length} value={m.star} data-testid="relic-star" aria-label="Asked Value" disabled={!stars}
            onChange={e => { const c = by(`hys${e.currentTarget.value}`); if (c) send(c); }} />
        </label>
      </div>
      {r ? (
        <div className="ct-notice" data-testid="relic-offer" data-difficulty={r.difficulty}>
          <NodeCard icon={<span className="ct-kind" tabIndex={0} {...tip([`${r.difficulty} relic request`, 'It stands until filled: a relic of the asked Type and Value, with every asked quality and trait, leaves for good.'])}>{DIFF_ICON[r.difficulty] ?? '⚖️'}<span className="ct-q" aria-hidden="true">?</span></span>}
            state={fill.length ? 'ready' : 'short'} title={<span className="ct-client" {...tip([r.client])}>{r.client}</span>}
            effect={<span className="ct-body">
              <span className="ct-row">
                <span className="ct-want" {...tip([`A ${r.type}`, `Value ${r.star}★ or more`])}><TypeIcon type={r.type} /> {r.type} <ValueChip value={P.relic.valueRows[r.star - 1] ?? 0} /></span>
                {r.qualities.map(q => <Chip key={`${q.group}${q.value}`} size="sm" icon={qualityGlyph(q.group, q.value)} text={q.value} tip={[`${q.group}: ${q.value}`, 'at any stars']} />)}
                {r.trait && <Chip size="sm" icon="✨" text={r.trait} tip={['Trait', r.trait]} />}
              </span>
              <span className="ct-row"><span className="ct-arrow" aria-hidden="true">➜</span>
                {gold(r.pay.gold, ['Pays', `${r.pay.gold} gold now`, `and loot worth about ${r.budget - r.pay.gold} gold`, `the ask: ${r.budget} gold (x${Math.round(r.mult * 100) / 100})`])}
                {r.pay.drops.map((d, i) => <Chip key={i} size="sm" icon={d.kind === 'goods' ? <GoodIcon good={d.good} /> : d.kind === 'box' ? '🎁' : d.kind === 'item' ? '🧪' : '🎴'} text={dropWords(d)} tip={['Loot', dropLabel(d)]} />)}
                <Chip size="sm" icon="➕" text="its worth" tip={["And the relic's worth", `over ${r.rowPrice} gold, x${Math.round(r.mult * 100) / 100}, in gold when it is sold`]} />
              </span>
              {(r.type !== m.type || r.difficulty !== m.difficulty || r.star !== m.star) && <span className="ct-row note" data-testid="relic-replaced">↻ The menu changed: a new request replaces this one next week (it can still be filled this week).</span>}
              <span className="ct-act"><span className="ct-fill">
                {fill.map(({ x, c }) => { const p = relicPay(r, x); return (
                  <button key={x.id} type="button" className="ct-tile" data-testid="relic-pick" {...tip([x.name, `${p.total} gold in all (${r.pay.gold} + loot + ${p.extra} for its worth over the ask)`, x.slot ? 'it leaves its slot' : null, 'Tap to sell for good'], { named: true })} onClick={() => send(c!)}>
                    <TypeIcon type={x.type} className="ct-tic" /><ValueChip value={x.value} /><b>Sell: {p.total}🪙</b>
                    {x.slot && <span className="k-corner"><Badge kind="pin" tip={['Placed', 'it leaves its slot']} /></span>}
                  </button>); })}
                {!fill.length && <Slot state="ghost" size="sm" icon={<TypeIcon type={r.type} className="k-slot-pic" />} label="No relic fills it" tip={['No relic fills it', near.length ? `forge a ${r.type} from ${near.map(g => g.name).join(', ')}` : 'a Material with the asks, forged as the Type']} />}
                {!fill.length && near.map(g => <span key={g.id} className="ct-fc" {...tip([g.name, `forge it as a ${r.type} to fill this`, `Value ${valueStar(g.value)}★`])}>🪨<span className="ct-fmark" aria-hidden="true">🎯</span></span>)}
              </span></span>
            </span>} />
        </div>
      ) : <p className="note" data-testid="relic-request-wait">🏺 A new relic request comes next week.</p>}
    </div>
  );
}

export function Contracts({ s, cs, send }: ScreenProps) {
  const b = s.base.buildings[OFFICE], hall = !!s.base.buildings[BROKER];
  if (!b && !hall) return <section className="screen ct" data-testid="contracts"><ScreenHead title="Requests" cs={cs} send={send} /><p className="note">🔒 {closedReason(s)}</p></section>;
  const c = s.contracts;
  return (
    <section className="screen ct" data-testid="contracts">
      <ScreenHead title="Requests" cs={cs} send={send} right={b ? <Head s={s} /> : undefined} />
      {b && <>
        <h3 className="uh">📜 {OFFICE}</h3>
        <div className="ct-tiers" data-testid="office-tiers">{officeLines(s).map(l => <p key={l} className="note">{l}</p>)}</div>
        <WorkDoes s={s} name={OFFICE} />
        {c.closed && <p className="ct-closed" data-testid="closed">📜 {c.closed}</p>}
        <div className="ct-board">{c.offers.map((o, i) => <Notice key={o.id} s={s} cs={cs} send={send} o={o} n={i + 1} />)}</div>
      </>}
      {hall && <BrokerHall s={s} cs={cs} send={send} />}
      <Rest cs={cs} send={send} handled={['offer', 'declineOffer', 'cancelLoan', 'open', 'brokerFill', 'brokerReroll', 'brokerLevel', 'brokerLean', 'relicMenu', 'relicFill']} />
    </section>
  );
}

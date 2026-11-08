// Contracts Office (D-0405, D-0409; design/requests.md): the week's board of offers (Supply, Merc loan, Relic buyer), each with its
// terms, what you hold toward it, and its listed choices (accept, pick the merc or relic, decline, cancel a loan). Plain screen:
// every button sends a listed choice; every number is the engine's (the offer's stamped terms, the choices' previews).

import { JOBS } from '../../engine/data';
import { OFFICE, P, baseLevel, boardSize, captiveDear, captiveMatches, captiveNear, captivePrice, closedReason, effLevelText, loanCandidates, payFactor, relicMatches, starText, unknownValue, unitStar } from '../../engine/index';
import type { Offer } from '../../engine/types';
import { goodIcon, r1 } from '../look';
import { ChoiceBtn, Face, Stars } from '../ui';
import { ScreenHead } from './common';
import { ChoiceSelect, Rest, unitOf } from './parts';
import type { ScreenProps } from './props';

const KIND = { supply: '📦 Supply', loan: '🧑‍🔧 Merc loan', relic: '🏺 Relic buyer', captive: '⛓ Captive buyer' } as const;

function OfferCard({ s, cs, send, o, n }: Pick<ScreenProps, 's' | 'cs' | 'send'> & { o: Offer; n: number }) {
  const decline = cs.find(c => c.id === `cd${n}`);
  const done = o.status === 'done' || o.status === 'declined';
  let body: JSX.Element;
  if (o.kind === 'supply') {
    const have = s.stock[o.good] ?? 0, accept = cs.find(c => c.id === `ca${n}`);
    body = <>
      <p>{goodIcon(o.good)} {o.text}</p>
      <p className="note">You have {r1(have)} {o.good}{have + 1e-9 < o.qty ? <> · <span className="warnline">short {r1(o.qty - have)}</span></> : null}. Pays {o.price} gold (stock is delivered and paid now).</p>
      {o.status === 'open' && <div className="row"><ChoiceBtn c={accept} send={send} kind="go" why={`Short of ${o.good}`}>Deliver {o.qty} {o.good} · +{o.price} gold</ChoiceBtn></div>}
    </>;
  } else if (o.kind === 'loan') {
    const pick = cs.filter(c => c.cmd.t === 'offer' && c.cmd.offer === o.id && c.cmd.unit), who = unitOf(s, o.unit ?? ''), cancel = cs.find(c => c.id === `cx${n}`);
    const cands = loanCandidates(s, o);
    body = <>
      <p>{o.text}</p>
      {o.status === 'accepted' && <div className="row"><Face m={who} away /><span><b>{who?.name}</b> goes for the week · fee {o.fee} gold and {o.xp} {o.skill} XP at End week. Their home Job idles.</span><ChoiceBtn c={cancel} send={send} kind="small">Cancel</ChoiceBtn></div>}
      {o.status === 'open' && <div className="row">
        {cands.map(m => <Face key={m.id} m={m} />)}
        {cands.length
          ? <ChoiceSelect list={pick} send={send} label={`Loan a merc for offer ${n}`} placeholder="+ Send a merc…" render={c => c.label.replace(/^Loan /, '').replace(/ to .* for the week:/, ':')} />
          : <span className="note">Nobody has {o.skill} {o.level} as a BASE level (training spreads a skill, work raises it).</span>}
      </div>}
    </>;
  } else if (o.kind === 'captive') { // D-0428: a captive from the pens leaves for good
    const held = captiveMatches(s, o), near = captiveNear(s, o), dear = captiveDear(s, o), pick = cs.filter(c => c.cmd.t === 'offer' && c.cmd.offer === o.id && c.cmd.unit);
    body = <>
      <p>{o.text}</p>
      {o.status === 'open' && (held.length
        ? <div className="row"><ChoiceSelect list={pick} send={send} label={`Sell a captive for offer ${n}`} placeholder="+ Sell a captive…" render={c => c.label.replace(/^Sell /, '').replace(/ to .* for /, ' for ')} />
          <span className="note row">{held.map(c => <span key={c.id} className="row">{c.name} <Stars n={unitStar(c)} size="xs" /> (Market floor {captivePrice(c)})</span>)}</span></div>
        : <p className="note">No captive in the pens fills it{near.length ? `; train toward it at the Training Pit by week ${o.until}: ${near.map(c => `${c.name} (${o.skill} ${baseLevel(c, o.skill as never)})`).join(', ')}` : ''}.</p>)}
      {o.status === 'open' && dear.length > 0 && <p className="note">Worth more at the Market than {o.price}: {dear.map(c => `${c.name} (floor ${captivePrice(c)})`).join(', ')}.</p>}
    </>;
  } else {
    const held = relicMatches(s, o), pick = cs.filter(c => c.cmd.t === 'offer' && c.cmd.offer === o.id && c.cmd.relic);
    body = <>
      <p>{o.text}</p>
      {o.status === 'open' && (held.length
        ? <div className="row"><ChoiceSelect list={pick} send={send} label={`Sell a relic for offer ${n}`} placeholder="+ Sell a relic…" render={c => c.label.replace(/^Sell /, '').replace(/ to .* for /, ' for ')} />
          <span className="note row">{held.map(r => <span key={r.id} className="row">{r.name} <Stars n={r.star} size="xs" /> (Market floor {unknownValue(r.star, r.level)})</span>)}</span></div>
        : <p className="note row">No {o.type} relic of <Stars n={o.star} size="xs" /> or better at home.</p>)}
    </>;
  }
  return (
    <div className={`jcard${done ? ' away' : ''}`}>
      <div className="jhead"><b>{n}. {KIND[o.kind]}</b><span className="note">{o.client}</span>{o.status === 'done' && <span className="chip">done</span>}{o.status === 'declined' && <span className="chip gold">declined</span>}{o.status === 'accepted' && <span className="chip">accepted</span>}</div>
      {o.status === 'done' ? <p>{o.result}</p> : body}
      {o.status === 'open' && <div className="row"><ChoiceBtn c={decline} send={send} kind="small">Decline</ChoiceBtn></div>}
    </div>
  );
}

export function Contracts({ s, cs, send }: ScreenProps) {
  const b = s.base.buildings[OFFICE];
  if (!b) return <section className="screen"><ScreenHead title="Contracts Office" crumb="Base › Contracts" cs={cs} send={send} /><p className="note">{closedReason(s)}</p></section>;
  const c = s.contracts, broker = b.jobs[0]?.workers.map(id => unitOf(s, id)).filter(Boolean) ?? [];
  return (
    <section className="screen">
      <ScreenHead title="Contracts Office" crumb={`Base › Contracts · week ${s.week}`} cs={cs} send={send} />
      <p className="note">Three offers a week. A Supply, a Relic buyer and a Captive buyer are delivered and paid when you accept. A Merc loan sends the merc away the whole week (their home Job idles) and pays the fee and skill XP at End week. Loans and Captive buyers ask for a BASE skill level. Offers vanish at End week; a Captive buyer stands until its last week ({P.contracts.captiveWeeks} weeks), so a captive can train toward it at the Training Pit.</p>
      <div className="box">
        <div className="row spread">
          <span><b>Broker</b>: {broker.length ? broker.map(m => `${m!.name} (${JOBS[OFFICE]![0]!.skill} ${effLevelText(m!, 'Negotiation')})`).join(', ') : 'none'} · output last week {r1(s.base.output[OFFICE] ?? 0)} WP</span>
          <span className="note">pay ×{payFactor(s).toFixed(2)} (+{Math.round(P.contracts.payPerWp * 100)}% a WP above 1, cap ×{P.contracts.payCap}) · {boardSize(s)} offers a week</span>
        </div>
        {c.closed && <p className="warnline">{c.closed}</p>}
      </div>
      <div className="jgrid">{c.offers.map((o, i) => <OfferCard key={o.id} s={s} cs={cs} send={send} o={o} n={i + 1} />)}</div>
      {!c.closed && !c.offers.length && <p className="note">No offers this week.</p>}
      {c.taken.gold > 0 && <p className="note">Taken this week: {c.taken.supply} supply, {c.taken.loan} loan, {c.taken.relic} relic, {c.taken.captive ?? 0} captive · {c.taken.gold} gold.</p>}
      <Rest cs={cs} send={send} handled={['offer', 'declineOffer', 'cancelLoan']} />
    </section>
  );
}

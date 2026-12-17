// D-1103 point 1139 (the designer: "unify the quest menu so it also holds the captive requests / goods requests from contract office / broker
// office -- all of them are "quests". aka the "fetch quest""): the quest board's fetch quests. Every Contracts Office offer but a Merc loan
// (a Supply, a faction's captive sale or relic request) and every open Broker's Hall side quest (FT-109), as small parchment tickets in the
// posters' look: the kind's tag, the client and where it came from, the weeks left, what it wants (big icons, a have/need gauge, the asked
// levels), what it pays (the coin and the loot pictures) and how to fill it (Deliver, or the faces that fill it: a tap sells). No squad, no
// map pin: a fetch quest is filled from home, paid on the spot. Every press is the listed choice the requests screen shows (the engine lists
// the same ids on the board, the Hall's train and fulfill too, in the ticket's pick panel); the Merc loans stay on the requests screen.

import { createContext, useContext, useState, type ReactNode } from 'react';
import type { BrokerRequest, Choice, GameState, Offer } from '../../engine/types';
import { BROKER, OFFICE, broughtBy, captivePrice, factionOf, favourWords, questWar, sideShown, openRequests, relicOfferMatches, requestAskText, requestMatches, requestMult, requestNear, requestPay, requestWeeksLeft, saleMatches, thingPrice, firstWords, weeksFirst, weeksWords } from '../../engine/index';
import { raceWord } from '../../engine/data';
import { FACTION } from '../../engine/data/factions';
import { r1 } from '../look';
import { GoodIcon } from '../GoodIcon';
import { StarRow } from '../icons';
import { RelicArt } from '../RelicBits';
import { ChoiceBtn } from '../ui';
import { Chip, Gauge, IconBtn, Modal, PortraitCard, num, tip } from '../kit';
import { SkillIcon } from '../SkillIcon';
import { TraitArt } from '../TraitArt';
import { TypeIcon } from '../TypeIcon';
import type { ScreenProps } from './props';
import { Coin, FactionRibbon, Loot, Skull, Tack } from './boardBits';
import './fetch.css';

type Cs = Pick<ScreenProps, 's' | 'cs' | 'send'>;
/** The commands the fetch tickets draw (the board leaves them out of Rest). */
export const FETCH_HANDLED = ['offer', 'declineOffer', 'brokerFill', 'brokerReroll', 'brokerAim', 'cancelLoan'];

/** One fetch quest: a Contracts Office offer (its place n on the office's board) or a Broker's Hall request (its place n among the open ones). */
export type Fetch = { key: string; o: Offer; n: number; r?: undefined } | { key: string; r: BrokerRequest; n: number; o?: undefined };
/** The board's fetch quests: the office's (open, or done this week: its stamp) in its order, then the Hall's open requests. */
export function fetchQuests(s: GameState): Fetch[] {
  const offers: Fetch[] = s.base.buildings[OFFICE] ? (s.contracts?.offers ?? []).map((o, i) => ({ key: o.id, o, n: i + 1 }))
    .filter(f => sideShown(f.o)) : [];
  const reqs: Fetch[] = s.base.buildings[BROKER] ? openRequests(s).map(({ r, n }) => ({ key: r.id, r, n })) : [];
  return [...offers, ...reqs];
}
/** Can it be filled now (Deliver listed, or a captive or relic that fills it)? */
const fillable = (cs: Choice[], f: Fetch): boolean => (f.o
  ? f.o.status === 'open' && cs.some(c => c.cmd.t === 'offer' && c.cmd.offer === f.o!.id)
  : cs.some(c => c.cmd.t === 'brokerFill' && c.cmd.request === f.r!.id));

const KIND: Record<'supply' | 'captive' | 'relic' | 'loan', { icon: string; name: string; rule: string }> = {
  loan: { icon: '🤝', name: 'Merc loan', rule: 'Send a merc with the skill to work for them this week: away from home and the squad, paid the fee and skill XP at End week.' }, // D-1103 point 1166
  supply: { icon: '📦', name: 'Supply', rule: 'Deliver the goods from your stock: paid on the spot.' },
  captive: { icon: '⛓', name: 'Captive sale', rule: 'A faction buys a captive with the skill level and the trait, for good: its worth in gold and the loot, paid on the spot.' },
  relic: { icon: '🏺', name: 'Relic', rule: 'A faction buys a relic of a Type, for good: its worth in gold and the loot, paid on the spot (a placed one leaves its slot).' },
};

/** FT-109: every captive ask asks a fully trained captive (the Broker's Hall's work done). */
const Trained = () => <Chip size="sm" icon="⛓" text="trained" tip={['Fully trained', "the Broker's Hall's work on it done"]} />;
const Trait = ({ kind, value, of }: { kind: string; value: string; of: string }) =>
  <span className="fq-trait" {...tip([kind === 'race' ? raceWord(value) : value, kind])}><TraitArt kind={of} name={value} /><b>{kind === 'race' ? raceWord(value) : value}</b></span>;

/** D-1103 point 1173 (the designer: "side quests should be clickable too, esp things like merc loan so i can pick better"): opens a ticket's pick panel. */
const OpenTicket = createContext<(key: string) => void>(() => {});
const WeekNow = createContext(0);

/** The pick panel: every way to fill a side quest (each merc a loan could take, each captive or relic that fills an ask, the delivery), with
 *  what each pays, best first; a loan's merc with its skill level, its XP and the home Job it leaves; Cancel for a loan under way. */
function FillPanel({ s, cs, send, f, onClose }: Cs & { f: Fetch; onClose: () => void }) {
  const mine = cs.filter(c => (f.o ? (c.cmd.t === 'offer' && c.cmd.offer === f.o.id) : ((c.cmd.t === 'brokerFill' || (c.cmd.t === 'brokerAim' && c.cmd.unit)) && c.cmd.request === f.r!.id)));
  const extra = f.o ? cs.filter(c => c.id === `cx${f.n}` || c.id === `cd${f.n}`) : cs.filter(c => c.id === `hr${f.n}` || c.id === `hs${f.n}`);
  const gold = (c: Choice): number => Number((c.preview as { total?: number; gold?: number } | undefined)?.total ?? (c.preview as { gold?: number } | undefined)?.gold ?? 0);
  const rows = [...mine].sort((a, b) => gold(b) - gold(a));
  const o = f.o, r = f.r, loan = o?.kind === 'loan' ? o : undefined;
  const unitOf = (c: Choice) => { const id = (c.cmd as { unit?: string }).unit; return id ? [...s.roster.mercs, ...s.roster.pens, ...s.roster.thralls].find(m => m.id === id) : undefined; };
  const relicOf = (c: Choice) => { const id = (c.cmd as { relic?: string }).relic; return id ? s.roster.relics.find(x => x.id === id) : undefined; };
  const away = loan && loan.status === 'accepted' ? s.roster.mercs.find(m => m.id === loan.unit) : undefined;
  return (
    <div className="fq-panel" data-testid="fill-panel">
      <p className="fq-ask">{(o ?? r)!.text}</p>
      {loan && <p className="fq-terms"><Chip size="sm" icon={<SkillIcon skill={loan.skill} />} n={`${loan.skill} Lv ${loan.level}+`} tip={[loan.skill, `BASE level ${loan.level} or better`]} /> away the whole week · pays at End week · +{loan.xp} {loan.skill} XP · a higher level pays more</p>}
      {away && <p className="fq-terms">🤝 {away.name} is away on it this week.</p>}
      {rows.length ? <ul className="fq-rows">{rows.map(c => {
        const m = unitOf(c), x = relicOf(c), p = (c.preview ?? {}) as { over?: number; xp?: number; idles?: string[]; cost?: string[]; worth?: number; total?: number; gold?: number; weeks?: number | null }, aim = c.cmd.t === 'brokerAim';
        const lv = loan && m ? m.skills[loan.skill as keyof typeof m.skills]?.level : undefined;
        return <li key={c.id} className="fq-row" data-testid="fill-row" {...tip([c.label])}>
          <span className="fq-rowpic">{m ? <PortraitCard m={m} size="sm" name={false} tip={[m.name, `🪙 ${num(gold(c))} gold`]} /> : x ? <RelicArt r={x} className="sm" /> : <GoodIcon good={o?.kind === 'supply' ? o.good : ''} />}</span>
          <span className="fq-rowtext"><b>{m?.name ?? x?.name ?? (o?.kind === 'supply' ? `${o.qty} ${o.good}` : '')}</b>
            <small>{[lv != null && loan ? `${loan.skill} ${lv}` : null, p.over ? `+${p.over} for its level` : null, p.xp ? `+${p.xp} XP` : null, p.idles?.length ? `leaves ${p.idles.join(', ')}` : null, p.worth != null ? `worth ${p.worth}` : null, aim ? `not trained yet: ${firstWords(p.weeks)}` : null, ...(p.cost ?? []).filter(x => !/^idles /.test(x))].filter(Boolean).join(' · ')}</small></span>
          <span className="fq-rowgold" data-testid="fill-gold"><Coin size={20} />{num(gold(c))}</span>
          <ChoiceBtn c={c} send={c2 => { onClose(); send(c2); }} kind="small go">{loan ? 'Send' : o?.kind === 'supply' ? 'Deliver' : aim ? 'Train and fulfill' : r ? 'Hand over' : 'Sell'}</ChoiceBtn>
        </li>;
      })}</ul> : !away && <p className="fq-terms">Nobody fills it now.</p>}
      {extra.length > 0 && <p className="fq-extra">{extra.map(c => <ChoiceBtn key={c.id} c={c} send={c2 => { onClose(); send(c2); }} kind="small">{c.id.startsWith('cx') ? 'Cancel the loan' : c.id.startsWith('hs') ? 'Stop training for it' : 'Reroll'}</ChoiceBtn>)}</p>}
    </div>
  );
}

/** The ticket's frame: the tag, the client and its building, the weeks left and the reroll; under them what it wants over what it pays, and the fill beside both. */
function Ticket({ f, tag, tagTone, client, source, left, reroll, send, ready, done, want, pay, fill, war }: {
  war?: ReturnType<typeof questWar>; // D-1103 point 1451: a conflict's work, marked as the quest posters mark theirs
  f: Fetch; tag: ReactNode; tagTone?: string; client: string; source: string; left?: { n: number; tip: string[] }; reroll?: { c: Choice; icon: string }; send: ScreenProps['send'];
  ready: boolean; done?: string; want: ReactNode; pay: ReactNode; fill: ReactNode;
}) {
  const openTicket = useContext(OpenTicket); // D-1103 point 1173: a click anywhere but a button opens the pick panel
  const week = useContext(WeekNow), fresh = (f.o ?? f.r)?.dealt === week && (f.o ? f.o.status === 'open' : true); // D-1103 point 1179 (the designer: "for side quests, there should be an eye catching indicator in the quest screen if it just got replaced with a new one")
  const fd = factionOf((f.o ?? f.r)?.faction) ? (f.o ?? f.r)!.faction : undefined; // D-1103 point 1199 (E-0469 direction A): a faction's ribbon and seal, company work's tack
  return (
    <article className={`fq-card clickable${fd ? ' fac' : ''}${ready ? ' ready' : ''}${done ? ' done' : ''}`} data-testid="fetch" data-kind={f.o ? f.o.kind : 'request'} data-status={f.o ? f.o.status : 'open'}
      tabIndex={0} role="button" aria-label={`${client}: open to pick`} onClick={e => { if (!(e.target as HTMLElement).closest('button')) openTicket(f.key); }}
      onKeyDown={e => { if (e.key === 'Enter' && e.target === e.currentTarget) openTicket(f.key); }}>
      {fresh && <span className="fq-new" data-testid="fetch-new" {...tip(['New this week', 'just dealt'])}>NEW</span>}{/* D-1103 point 1179 */}
      {fd ? <FactionRibbon d={fd} tipLines={[broughtBy(fd), `free favour when filled: ${favourWords(fd)}`]} /> : <Tack />}
      {war && fd && <span className="fq-war" data-testid="fetch-conflict" {...tip([`${war.shape}: ${war.client.name} against ${war.foe.name}`, `taking ${war.client.name}'s side`, `filled: ${favourWords(fd)}`])}>⚔️ {war.shape} · vs {war.foe.name}</span>}{/* D-1103 point 1451 (the designer: "the side quests are missing the banner") */}
      <span className="fq-head">
        <span className={`fq-tag${tagTone ? ` ${tagTone}` : ''}`}>{tag}</span>
        <span className="fq-who" data-source={source} {...tip([client, `from the ${source}`], { named: true })}>{client}</span>
        {left && <span className="fq-left" data-testid="fetch-left" {...tip(left.tip)}>⏳ {left.n} wk</span>}
        {reroll && <span className="fq-reroll" data-testid="fetch-reroll"><IconBtn icon={reroll.icon} size="sm" tip={['Reroll', reroll.c.label]} c={reroll.c} send={send} /></span>}
      </span>
      {/* the body: what it wants over ➜ what it pays, the way to fill it at the right across both (a done one: its stamp over what it paid) */}
      <span className="fq-body">
        {done ? <span className="fq-done" data-testid="fetch-done" {...tip([done])}>✔ Done</span> : <span className="fq-want">{want}</span>}
        <span className="fq-pay"><span className="fq-arrow" aria-hidden="true">➜</span>{pay}{fd && !done && <FavourChip d={fd} />}</span>
        {!done && <span className="fq-fill">{fill}</span>}
      </span>
    </article>
  );
}

/** A faction request's free favour when filled, as one chip a faction (a conflict's other side negative). */
const FavourChip = ({ d }: { d: NonNullable<Offer['faction']> }) => <>{Object.entries(d.favour).map(([id, n]) => <span key={id} className="fq-fav" data-testid="fetch-favour" data-faction={id}>
  <Chip size="sm" icon="🤝" n={`${n >= 0 ? '+' : '−'}${Math.abs(n)}`} tone={n >= 0 ? 'ok' : 'bad'} tip={['Favour when filled', `${n >= 0 ? '+' : '−'}${Math.abs(n)} ${FACTION[id]?.name ?? id} favour, free, outside the pay`]} /></span>)}</>;

/** The gold paid on the spot, big, with the coin; the loot as its pictures. */
const Pay = ({ gold, lines, drops, worth }: { gold: number; lines: string[]; drops: Parameters<typeof Loot>[0]['d'][]; worth?: string }) => <>
  <span className="fq-gold" data-testid="fetch-gold" {...tip(lines)}><Coin size={22} />{num(gold)}</span>
  {drops.map((d, i) => <Loot key={i} d={d} short note="part of the pay: comes home on the spot" testid="fetch-drop" />)}
  {worth && <span className="fq-worth" {...tip(['And its worth', worth])}>+ worth</span>}
</>;

/** No one fills it yet: a dashed pill ("None yet"), the reason in its tip. */
const Nobody = ({ icon, text, tipLines }: { icon: string; text: string; tipLines: string[] }) =>
  <span className="fq-none" {...tip(tipLines)}><span aria-hidden="true">{icon}</span>{text}</span>;

/** A Contracts Office offer as a fetch ticket: a Supply's good and have/need gauge with Deliver; a captive sale's or relic request's ask and the captives or relics that fill it. */
function OfferTicket({ s, cs, send, f }: Cs & { f: Extract<Fetch, { o: Offer }> }) {
  const o = f.o, n = f.n, k = KIND[o.kind], open = o.status === 'open';
  const reroll = open ? cs.find(c => c.id === `cd${n}`) : undefined, pick = (key: 'unit' | 'relic', id: string): Choice | undefined => cs.find(c => c.cmd.t === 'offer' && c.cmd.offer === o.id && (c.cmd as Record<string, unknown>)[key] === id);
  const left = open && o.until != null ? { n: Math.max(1, o.until - s.week + 1), tip: ['Stands until', `week ${o.until}`] } : undefined;
  const drops = o.pay?.drops ?? [], tag = <span {...tip([k.name, k.rule])}><span className="fq-ic" aria-hidden="true">{k.icon}</span>{k.name}</span>;
  const common = { f, tag, client: o.client, source: OFFICE, left, reroll: reroll ? { c: reroll, icon: '🎲' } : undefined, send, done: o.status === 'done' ? (o.result ?? 'Done') : undefined, war: questWar(s, o.faction) };
  if (o.kind === 'supply') {
    const have = s.stock[o.good] ?? 0, accept = cs.find(c => c.id === `ca${n}`), short = have + 1e-9 < o.qty, gold = o.pay?.gold ?? o.price;
    return <Ticket {...common} ready={!!accept}
      want={<>
        <span className="fq-good" {...tip([o.good, `${o.qty} wanted`])}><GoodIcon good={o.good} /><b>×{o.qty}</b><span>{o.good}</span></span>
        <span className="fq-gauge" data-testid="fetch-have"><Gauge size="md" tone={short ? 'warn' : 'ok'} value={Math.min(have, o.qty)} max={o.qty} label={`${r1(have)}/${o.qty}`}
          tip={[o.good, `have ${r1(have)}`, short ? `short ${r1(o.qty - have)}` : `${r1(have - o.qty)} left after`]} /></span>
      </>}
      pay={<Pay gold={gold} drops={drops} lines={['Pays on delivery', `${gold} gold`, o.pay ? `and loot worth about ${o.price - o.pay.gold} gold` : null].filter((x): x is string => !!x)} />}
      fill={<span data-testid="fetch-deliver"><ChoiceBtn c={accept} send={send} kind={`small${accept ? ' go' : ''}`} why={`Short ${r1(o.qty - have)} ${o.good}`} title={accept?.label}>Deliver</ChoiceBtn></span>} />;
  }
  if (o.kind === 'loan') { // D-1103 point 1166: a Merc loan on the board; accepted, its merc shows away with Cancel
    const cands = open ? cs.filter(c => c.cmd.t === 'offer' && c.cmd.offer === o.id && 'unit' in c.cmd) : [], away = o.status === 'accepted' ? s.roster.mercs.find(m => m.id === o.unit) : undefined;
    const cancel = cs.find(c => c.id === `cx${n}`);
    return <Ticket {...common} ready={cands.length > 0}
      want={<Chip size="sm" icon={<SkillIcon skill={o.skill} />} n={`Lv ${o.level}`} tip={[o.skill, `a merc with BASE level ${o.level} or better, away the whole week`]} />}
      pay={<Pay gold={o.pay?.gold ?? o.fee} drops={drops} lines={['Pays at End week', `${o.pay?.gold ?? o.fee} gold and ${o.xp} ${o.skill} XP`, 'a higher level pays more']} />}
      fill={away ? <span className="fq-faces"><PortraitCard m={away} size="xs" name={false} tip={[away.name, 'away on the loan this week']} />{cancel && <ChoiceBtn c={cancel} send={send} kind="small">Cancel</ChoiceBtn>}</span>
        : cands.length ? <span className="fq-faces">{cands.map(c => { const m = s.roster.mercs.find(x => x.id === (c.cmd as { unit?: string }).unit); return m ? <PortraitCard key={c.id} m={m} size="xs" name={false} c={c} send={send} testid="fetch-loan" tip={[m.name, `🪙 ${num(Number((c.preview as { gold?: number } | undefined)?.gold ?? 0))} gold + ${o.xp} ${o.skill} XP`, 'Tap to send them']} /> : null; })}</span>
        : <Nobody icon="🤝" text="None free" tipLines={['No merc can go', `${o.skill} ${o.level} or better, not on the squad`]} />} />;
  }
  if (o.kind === 'captive') {
    const fits = open ? saleMatches(s, o).map(m => ({ m, c: pick('unit', m.id) })).filter(x => x.c) : [];
    return <Ticket {...common} ready={fits.length > 0}
      want={<><Trained /><Chip size="sm" icon={<SkillIcon skill={o.skill} />} n={`Lv ${o.level}`} tip={[o.skill, `BASE level ${o.level} or better`]} /><Trait kind={o.trait.kind} value={o.trait.value} of={o.trait.of} /></>}
      pay={<Pay gold={o.pay?.gold ?? 0} drops={drops} lines={['Pays on the sale', `${o.pay?.gold ?? 0} gold and the loot`, "and the captive's worth in gold"]} worth="the captive's worth in gold, at the sale" />}
      fill={fits.length ? <span className="fq-faces">{fits.map(({ m, c }) => <PortraitCard key={m.id} m={m} size="xs" name={false} c={c} send={send} testid="fetch-sell" tip={[m.name, `worth ${captivePrice(m)} gold`, 'Tap to sell for good']} />)}</span>
        : <Nobody icon="⛓" text="None yet" tipLines={['No captive fills it', `fully trained, ${o.skill} ${o.level} and the trait`]} />} />;
  }
  if (o.kind === 'relic') {
    const fits = open ? relicOfferMatches(s, o).map(x => ({ x, c: pick('relic', x.id) })).filter(y => y.c) : [];
    return <Ticket {...common} ready={fits.length > 0}
      want={<span className="fq-good" {...tip([`A relic of the Type ${o.relicType}`, 'any star, any Value, any mods'])}><TypeIcon type={o.relicType} /><span>{o.relicType} relic</span></span>}
      pay={<Pay gold={o.pay?.gold ?? 0} drops={drops} lines={['Pays on the sale', `${o.pay?.gold ?? 0} gold and the loot`, "and the relic's worth in gold"]} worth="the relic's worth in gold, at the sale" />}
      fill={fits.length ? <span className="fq-faces">{fits.map(({ x, c }) => (
        <button key={x.id} type="button" className="fq-relic" data-testid="fetch-sell" {...tip([x.name, `worth ${thingPrice(x)} gold`, x.holder ? 'it comes off its unit' : null, 'Tap to sell for good'], { named: true })} onClick={() => send(c!)}>
          <RelicArt r={x} className="sm" /><StarRow n={x.star} size="xs" tip={false} /></button>))}</span>
        : <Nobody icon="🏺" text="None yet" tipLines={['No relic fills it', `Type: ${o.relicType}`]} />} />;
  }
  return null;
}

/** A Broker's Hall side quest as a fetch ticket (FT-109): harder in skulls, the asked skill and star, the trait, the pay, the weeks left,
 *  the captives that fill it (a tap hands it over) or fit it once trained (⛓; the one being trained for it 🎯). Open the ticket to pick
 *  "train and fulfill" with the weeks it takes. */
function RequestTicket({ s, cs, send, f }: Cs & { f: Extract<Fetch, { r: BrokerRequest }> }) {
  const r = f.r, n = f.n, reroll = cs.find(c => c.id === `hr${n}`), weeks = requestWeeksLeft(s, r);
  const fill = requestMatches(s, r).map(m => ({ m, c: cs.find(c => c.id === `hf${n}u${m.id.replace(/^\D+/, '')}`) })).filter(x => x.c), near = requestNear(s, r);
  const tag = <span {...tip([r.harder ? 'Harder side quest: a trait too' : 'Side quest', 'A fully trained captive with the asked skill leaves the pens for good: its price and a bonus.'])}>
    {Array.from({ length: r.harder ? 2 : 1 }, (_, i) => <Skull key={i} on />)}<span>Broker</span></span>;
  const best = fill[0]?.m ?? near[0];
  return <Ticket f={f} tag={tag} tagTone={r.harder ? 'd-hard' : 'd-easy'} client={r.client} source={BROKER} send={send} ready={fill.length > 0} war={questWar(s, r.faction)}
    left={{ n: weeks, tip: ['Weeks left', `${weeks}, through week ${r.until}`] }} reroll={reroll ? { c: reroll, icon: '↻' } : undefined}
    want={<><Trained /><Chip size="sm" icon={<SkillIcon skill={r.skill} />} n={<StarRow n={r.star} size="xs" tip={false} />} tip={[r.skill, `${r.star}★ or better`]} />
      {r.trait && <Trait kind={r.trait.kind} value={r.trait.value} of={r.trait.kind} />}</>}
    pay={<Pay gold={best ? requestPay(r, best).total : r.bonus} drops={[]} lines={['Pays on the hand-over', `the captive's price x${requestMult(r)} + ${r.bonus} gold`, best ? `${best.name}: ${requestPay(r, best).total} gold` : 'a better captive pays more']} />}
    fill={fill.length
      ? <span className="fq-faces">{fill.map(({ m, c }) => { const p = requestPay(r, m); return <PortraitCard key={m.id} m={m} size="xs" name={false} c={c} send={send} testid="fetch-sell"
        tip={[m.name, `${p.total} gold (its price ${p.price} x${requestMult(r)} + ${r.bonus})`, 'Tap to hand it over, for good']} />; })}</span>
      : near.length
        ? <span className="fq-train" {...tip(['No captive is trained for it yet', 'open the ticket: train one first and hand it over once trained', `it stands through week ${r.until}`])}>
          <span className="fq-faces">{near.slice(0, 3).map(m => <span key={m.id} className="fq-near" data-testid="fetch-near"><PortraitCard m={m} size="xs" dim tip={[m.name, r.unit === m.id ? `being trained for it: ${weeksWords(weeksFirst(s, m))}` : `fits it once trained: ${firstWords(weeksFirst(s, m))}`]} /><span className="fq-target" aria-hidden="true">{r.unit === m.id ? '🎯' : '⛓'}</span></span>)}</span>
          <small>{r.unit ? '🎯 training' : '⛓ train one'}</small></span>
        : <Nobody icon="⛓" text="None yet" tipLines={['No captive in the pens fits it', requestAskText(r)]} />} />;
}

/** The fetch quests on the board (no quest picked, or All quests): a written header, then the tickets. */
export function FetchStrip({ s, cs, send }: Cs) {
  const fs = fetchQuests(s), [open, setOpen] = useState<string | null>(null), picked = fs.find(f => f.key === open);
  if (!fs.length) return null;
  const ready = fs.filter(f => fillable(cs, f)).length;
  return (
    <OpenTicket.Provider value={setOpen}><WeekNow.Provider value={s.week}><section className="fq-strip" data-testid="fetch-strip" aria-label="Side quests">
      <span className="fq-title"><span className="fq-tic" aria-hidden="true">📦</span><b>Side quests</b><small>{OFFICE} and {BROKER} asks · no squad</small>
        {ready > 0 && <span className="fq-ready" data-testid="fetch-ready">{ready} ready</span>}</span>
      <span className="fq-list">{fs.map(f => (f.o ? <OfferTicket key={f.key} s={s} cs={cs} send={send} f={f} /> : <RequestTicket key={f.key} s={s} cs={cs} send={send} f={f as Extract<Fetch, { r: BrokerRequest }>} />))}</span>
    </section>
      <Modal open={!!picked} onClose={() => setOpen(null)} title={picked ? `${picked.o ? picked.o.client : picked.r!.client}` : ''} icon="📜" testid="fill-modal">
        {picked && <FillPanel s={s} cs={cs} send={send} f={picked} onClose={() => setOpen(null)} />}
      </Modal>
    </WeekNow.Provider></OpenTicket.Provider>
  );
}

/** The tab's written count by kind ("1 supply · 2 captive requests"). */
const tabSum = (fs: Fetch[]): string => {
  const n = (k: string): number => fs.filter(f => (f.o ? f.o.kind : 'request') === k).length;
  return [[n('supply'), 'supply', 'supplies'], [n('loan'), 'Merc loan', 'Merc loans'], [n('captive') + n('request'), 'captive request', 'captive requests'], [n('relic'), 'relic request', 'relic requests']]
    .filter(([c]) => (c as number) > 0).map(([c, one, many]) => `${c} ${c === 1 ? one : many}`).join(' · ');
};
/** Beside the picked quest: the fetch quests as one tab (what each wants, how many are ready); a press shows the whole board with them. */
export function FetchTab({ s, cs, onOpen }: { s: GameState; cs: Choice[]; onOpen: () => void }) {
  const fs = fetchQuests(s).filter(f => !f.o || f.o.status === 'open');
  if (!fs.length) return null;
  const fresh = fs.filter(f => (f.o ?? f.r)?.dealt === s.week).length; // D-1103 point 1179
  const ready = fs.filter(f => fillable(cs, f)).length;
  return (
    <button type="button" className="qb-qtab fq-tab" data-testid="fetch-tab" onClick={onOpen} {...tip(['Side quests', `${fs.length} open, ${ready} ready to fill`, 'see them with every quest on the board'], { named: true })}>
      <span className="fq-tabhead"><span aria-hidden="true">📦</span><b>Side quests</b>{fresh > 0 && <span className="fq-new static" data-testid="tab-new">{fresh} NEW</span>}{ready > 0 && <span className="fq-ready">{ready} ready</span>}</span>
      <span className="fq-tabsum">{tabSum(fs)}</span>
      <span className="fq-tabicons">{fs.map(f => <span key={f.key} className={`fq-tabic${fillable(cs, f) ? ' ready' : ''}`}>
        {f.o?.kind === 'supply' ? <GoodIcon good={f.o.good} /> : f.o?.kind === 'loan' ? <span aria-hidden="true">🤝</span> : f.o?.kind === 'relic' ? <TypeIcon type={f.o.relicType} /> : <span aria-hidden="true">⛓</span>}</span>)}</span>
    </button>
  );
}

// Market (D-0300, D-0304, D-0320, D-0329; ui-language.md): a shop. The head row: the Trader Slot (the face, or empty with 🤝; its tip
// the rule, a press the Market's card where that is listed) and the Unknowns fan with Pull all (rvall, or the one rv). The stall: a
// shelf of ware NodeCards (a good's icon and ×qty, or an Unknown's card back; premium ones in a gold frame), each with its price
// button (w<n>, wareOffer's price; greyed with the engine's reason in its tip); the goods that need the Trader on a second shelf
// under one lock banner; the line on how often an Unknown turns up (in the work box above the stall); ↻ the weekly restock. The bag: Tabs of what sells now (relics, thralls and captives, Materials, Unknowns),
// each a tile with its price button (sell<n>); a placed relic shows 📌 and asks to confirm in a Popover. No Market built: a locked
// shop sign, and the bag still sells. Goods never sell. In winter a ❄ Chip in the head says food costs more (the CLI's winter line).

import { useRef, useState, type ReactNode } from 'react';
import type { Choice, GameState, Merc, Ticket, Ware } from '../../engine/types';
import { JOBS } from '../../engine/data';
import { P, TYPE_GLYPH, awayIds, placeTier, choices, isHalt, marketMult, merchantStall, projectDims, slotName, ticketNo, unitStar, unplacePreview, starColor } from '../../engine/index';
import { traderAtWork, wareOffer } from '../../engine/roster';
import { KIND_ICON, buildingImg, cap, findChoice, goodIcon } from '../look';
import { GoodIcon } from '../GoodIcon';
import { TypeIcon } from '../TypeIcon';
import { ChoiceBtn } from '../ui';
import { IconKey, LeanChips, StarRow, TicketStar, starNum } from '../icons';
import { Badge, Chip, NodeCard, Panel, Popover, PortraitCard, ScreenHead, Slot, Tabs, num, tip, type NodeState, type TipLines } from '../kit';
import { WorkDoes } from './common';
import { MoreMenu } from './Stock';
import type { ScreenProps } from './props';
import './stock.css';

type Send = ScreenProps['send'];

/** An Unknown face down: its kind icon, its star (a Material's real base star; a unit ticket's label from its leans) and its level
 *  (D-0602: read without a hover; the small fan of waiting tickets shows the icon alone). */
function TicketBack({ t, size = 'md' }: { t: Pick<Ticket, 'kind' | 'star' | 'level'>; size?: 'sm' | 'md' }) {
  return (
    <span className={`mk-back ${size} rc-${starColor(t.star)}`} aria-hidden="true">
      <span className="mk-bkind">{KIND_ICON[t.kind] ?? '❔'}</span>
      <TicketStar kind={t.kind} star={t.star} size="xs" />
      {size === 'md' && <span className="mk-blv" data-testid="ticket-lv">Lv {t.level}</span>}
    </span>
  );
}
const ticketTip = (t: Ticket, no?: number): string[] => [`${no ? `#${no} ` : ''}${cap(t.kind)} Unknown ${starNum(t.star)}`, `Lv ${t.level}`, t.text];

// ------------------------------------------------------------ the head row

/** The Market's Job as one Slot: the Trader's face (dimmed while away), or empty with 🤝; the rule in its tip. */
function TraderSlot({ s, cs, send }: { s: GameState; cs: Choice[]; send: Send }) {
  const b = s.base.buildings.Market, job = JOBS.Market?.[0], id = b?.jobs[0]?.workers[0];
  const m = id ? [...s.roster.mercs, ...s.roster.thralls].find(x => x.id === id) : undefined;
  const away = !!id && awayIds(s).includes(id);
  const open = cs.find(c => c.cmd.t === 'open' && c.cmd.screen === 'building' && c.cmd.id === 'Market');
  const closed = !!b && b.tier < placeTier('Market'); // D-0780: no Trader place below its tier
  if (closed) return (
    <span className="mk-trader" data-testid="market-trader">
      <Slot state="locked" size="sm" icon="🤝" label={`Trader at Tier ${placeTier('Market')}`} tip={['Trader', `The Trader place opens at Tier ${placeTier('Market')}`, 'until then the stall sells the small stock of goods', 'Strangers turn up rarely, more often with a Trader']} />
    </span>
  );
  const lines: TipLines = [
    job?.name ?? 'Trader', m ? `${m.name}${away ? ', away on the quest' : ''}` : 'empty', `🤝 ${job?.skill ?? 'Negotiation'}`,
    'A Trader at work opens the full goods stall; Strangers turn up rarely, more often with a Trader; their work raises the quality, never the price.', open ? 'Tap to open the Market' : null,
  ];
  return (
    <span className="mk-trader" data-testid="market-trader">
      <Slot state={m ? 'filled' : 'empty'} size="sm" icon="🤝" label={job?.name ?? 'Trader'} tip={lines} onClick={open ? () => send(open) : undefined}>
        {m && <PortraitCard m={m} size="sm" name={false} dim={away} tip={[]} />}
      </Slot>
    </span>
  );
}

/** The waiting Unknowns as a fan of card backs, ×n and a link to the Unknowns screen, where they open (D-1102 point 6); the met Strangers wait there too. */
function Fan({ s, cs, send, act }: Pick<ScreenProps, 's' | 'cs' | 'send' | 'act'>) {
  const ts = s.roster.tickets, met = s.roster.met.length, back = cs.find(c => c.id === 'back');
  if (!ts.length && !met) return null;
  const toUnknowns = (): void => { const r = act(back!.cmd); const u = r && choices(r.state).find(c => c.cmd.t === 'open' && c.cmd.screen === 'unknowns'); if (u) act(u.cmd); };
  return (
    <span className="mk-fan" data-testid="market-pull">
      {ts.length > 0 && <span className="mk-fancards" {...tip([`${ts.length} Unknown${ts.length === 1 ? '' : 's'} waiting`, 'bought here, brought home, from the Inn'])}>
        {ts.slice(0, 5).map(t => <TicketBack key={t.id} t={t} size="sm" />)}
      </span>}
      {ts.length > 0 && <span className="mk-fann">❓×{ts.length}</span>}
      {ts.length > 0 && back && <button type="button" className="btn small" data-testid="market-to-unknowns" {...tip([`${ts.length} Unknown${ts.length === 1 ? '' : 's'} waiting`, 'open them on the Unknowns screen'], { named: true })} onClick={toUnknowns}>❓ Unknowns ›</button>}
      {met > 0 && back && <button type="button" className="btn small" {...tip([`${met} Stranger${met === 1 ? '' : 's'} met`, 'waiting on Unknowns'], { named: true })} onClick={toUnknowns}>🧑×{met} ›</button>}
    </span>
  );
}

// ------------------------------------------------------------ the stall

function WareCard({ s, w, c, send }: { s: GameState; w: Ware; c: Choice | undefined; send: Send }) {
  const o = wareOffer(s, w), trading = traderAtWork(s), t = w.ticket;
  const state: NodeState = w.sold ? 'owned' : c ? 'ready' : 'short';
  const winter = w.good ? marketMult(s, w.good) : 1;
  const lines: TipLines = t ? ticketTip(t) : [
    `${cap(w.good ?? '')} ×${num(o.qty)}`, !trading && w.small ? `${w.qty} with the Trader` : null, winter > 1 ? `winter price ×${num(winter)}` : null,
  ];
  return (
    <span className={`mk-ware${w.premium ? ' prem' : ''}`}>
      <NodeCard size="sm" state={state} testid={`ware-${w.kind}`} tip={w.premium ? [...lines, 'Premium'] : lines}
        icon={t ? <TicketBack t={t} /> : <GoodIcon good={w.good ?? ''} />}
        badge={w.premium && !w.sold ? { kind: 'new', tip: ['Premium', 'a better star than the plain wares'] } : undefined}
        title={t ? <><span className="mk-wname" data-testid="ware-name">{cap(t.kind)} Unknown</span><LeanChips leans={t.leans} material={t.kind === 'material'} /></> : <><span className="mk-wname" data-testid="ware-name">{cap(w.good ?? '')}</span><span className="mk-qty">×{num(o.qty)}</span></>}
        effect={w.sold ? undefined : <ChoiceBtn c={c} send={send} kind={`small${c ? ' go' : ''}`} why={o.why ?? 'Not now'}>🪙{o.price}</ChoiceBtn>} />
    </span>
  );
}

function Stall({ s, cs, send }: { s: GameState; cs: Choice[]; send: Send }) {
  const trading = traderAtWork(s), mb = s.base.buildings.Market, closed = !!mb && mb.tier < placeTier('Market'), traders = closed ? 0 : mb?.jobs[0]?.workers.length ?? 0;
  const ws = s.quest.market, locked = ws.filter(w => !w.sold && w.needsTrader && !trading), open = ws.filter(w => !locked.includes(w));
  const card = (w: Ware) => <WareCard key={w.id} s={s} w={w} c={findChoice(cs, 'buyWare', x => x.ware === w.id)} send={send} />;
  return (
    <Panel testid="market-stall">
      {ws.length ? <>
        {open.length > 0 && <div className="mk-shelf">{open.map(card)}</div>}
        {locked.length > 0 && <>
          <div className="mk-lock" data-testid="market-lock" {...tip(['Needs the Trader', 'the full goods stall needs a Trader at work', closed ? `the Trader place opens at Tier ${placeTier('Market')}` : traders ? 'the Trader is away on the quest this week' : 'put a worker on the Market\'s Job'])}>
            🔒 {locked.length} more: {closed ? `the Trader place opens at Tier ${placeTier('Market')}` : traders ? 'the Trader is away' : 'put a Trader to work'}
          </div>
          <div className="mk-shelf dim">{locked.map(card)}</div>
        </>}
      </> : <p className="st-empty">🛒 Empty until the week turns</p>}
    </Panel>
  );
}

/** No Market built: the shop sign, locked. */
function Sign() {
  return (
    <div className="mk-sign" data-testid="market-sign" {...tip(['Market', 'Research and build it to open the stall', 'Selling works without it'])}>
      <img src={buildingImg('Market', 1)} alt="" draggable={false} onError={e => { e.currentTarget.style.visibility = 'hidden'; }} />
      <span className="mk-signtx"><Badge kind="lock" tip={['Locked', 'Research and build the Market']} /> Build the Market</span>
    </div>
  );
}

// ------------------------------------------------------------ the bag

type BagKey = 'relic' | 'unit' | 'material' | 'ticket';
const BAG: { key: BagKey; icon: string; label: string }[] = [
  { key: 'relic', icon: '🏺', label: 'Relics' }, { key: 'unit', icon: '⛓', label: 'Thralls and captives' },
  { key: 'material', icon: '🪨', label: 'Materials' }, { key: 'ticket', icon: '❓', label: 'Unknowns' },
];
const bagOf = (c: Choice): BagKey => { const k = (c.cmd as { kind: string }).kind; return k === 'thrall' || k === 'captive' ? 'unit' : (k as BagKey); };

/** The price button; a placed relic first asks in a small Popover (the sale pulls it out of its slot), with the projected
 *  Prestige held before and after and the dims it causes (the engine's unplacePreview, as the unrel choice). */
function SellBtn({ s, c, send, placed }: { s: GameState; c: Choice; send: Send; placed?: string }) {
  const [open, setOpen] = useState(false);
  const at = useRef<HTMLSpanElement>(null);
  const price = `🪙${String(c.preview?.price ?? '')}`;
  if (!placed) return <ChoiceBtn c={c} send={send} kind="small">{price}</ChoiceBtn>;
  const held = projectDims(s, 0).held, p = unplacePreview(s, (c.cmd as { id: string }).id);
  return (
    <span ref={at}>
      <button type="button" className="btn small" {...tip([c.label], { named: true })} onClick={() => setOpen(o => !o)}>{price}</button>
      <Popover anchor={at} open={open} onClose={() => setOpen(false)} title="Sell?" testid="sell-confirm">
        <div className="mk-confirm"><span>📌 {placed}</span>
          <span data-testid="sell-effect">◆ {num(held)} → {num(p.held)}{p.dims.map(d => ` · 🔻 ${d.label} ${Math.round(d.eff * 100)}%`).join('')}</span>
          <ChoiceBtn c={c} send={c2 => { setOpen(false); send(c2); }} kind="small danger">Sell {price}</ChoiceBtn></div>
      </Popover>
    </span>
  );
}

function BagItem({ s, c, send }: { s: GameState; c: Choice; send: Send }) {
  const cmd = c.cmd as { kind: string; id: string }, ro = s.roster;
  let pic: ReactNode = null, lines: TipLines = [c.label], placed: string | undefined;
  if (cmd.kind === 'relic') {
    const r = ro.relics.find(x => x.id === cmd.id);
    if (r) {
      placed = r.slot ? slotName(s, r.slot) : undefined;
      lines = [r.name, `${TYPE_GLYPH[r.type] ?? ''} ${r.type}`, `Craftsmanship ${starNum(r.craftsmanship)} · Value ${r.value} gold · star ${starNum(r.star)}`, placed && `placed: ${placed}`];
      pic = <><span className="mk-ipic"><TypeIcon type={r.type} className="st-picic" />
        {placed && <span className="mk-ipin"><Badge kind="pin" tip={['Placed', placed]} /></span>}</span><StarRow n={r.craftsmanship} size="xs" tip={false} /></>;
    }
  } else if (cmd.kind === 'thrall' || cmd.kind === 'captive') {
    const m: Merc | undefined = [...ro.thralls, ...ro.pens, ...ro.met].find(x => x.id === cmd.id);
    if (m) {
      lines = [m.name, cmd.kind === 'thrall' ? `thrall, Lv ${m.level}` : ro.met.includes(m) ? 'met Stranger, a captive if kept' : 'captive', starNum(unitStar(m))];
      pic = <PortraitCard m={m} size="sm" name={false} stars tip={[]} />;
    }
  } else if (cmd.kind === 'material') {
    const g = ro.materials.find(x => x.id === cmd.id);
    if (g) { lines = [g.name, `Star ${starNum(g.star)}: its rarity`, `Value ${g.value} gold`]; pic = <><span className="mk-ipic"><span className="st-picic" aria-hidden="true">🪨</span></span><StarRow n={g.star} size="xs" tip={false} /></>; }
  } else if (cmd.kind === 'ticket') {
    const t = ro.tickets.find(x => x.id === cmd.id);
    if (t) { lines = [...ticketTip(t, ticketNo(s, t.id)), 'sells at its floor']; pic = <TicketBack t={t} />; }
  }
  return (
    <div className="mk-item" data-testid="bag-item">
      <span className="mk-ibody" role="img" tabIndex={0} {...tip(lines)}>{pic}</span>
      <SellBtn s={s} c={c} send={send} placed={placed} />
    </div>
  );
}

function Bag({ s, cs, send }: { s: GameState; cs: Choice[]; send: Send }) {
  const sells = cs.filter(c => c.cmd.t === 'sell');
  const n = (k: BagKey): number => sells.filter(c => bagOf(c) === k).length;
  const first = BAG.find(b => n(b.key))?.key ?? 'relic';
  const [pick, setPick] = useState<BagKey | null>(null);
  const tab = pick && n(pick) ? pick : first;
  return (
    <Panel testid="market-bag" icon="🎒" title={<Tabs items={BAG.map(b => ({ key: b.key, icon: b.icon, label: b.label, count: n(b.key) }))} value={tab} onChange={k => setPick(k as BagKey)} />}>
      {sells.length
        ? <div className="mk-bag">{sells.filter(c => bagOf(c) === tab).map(c => <BagItem key={c.id} s={s} c={c} send={send} />)}</div>
        : <p className="st-empty">🎒 Nothing to sell yet</p>}
    </Panel>
  );
}

// ------------------------------------------------------------ the screen

export function Market({ s, cs, send, act }: ScreenProps) {
  const b = s.base.buildings.Market;
  const open = cs.find(c => c.cmd.t === 'open' && c.cmd.screen === 'building' && c.cmd.id === 'Market');
  return (
    <section className="screen mk-screen">
      <ScreenHead title="Market" cs={cs} send={send}
        right={<><IconKey /><MoreMenu cs={cs} send={send} handled={['buyWare', 'sell', 'reveal']} skip={open ? [open.id] : []} testid="market-more" /></>} />
      <WorkDoes s={s} name="Market" />
      <div className="mk-head">
        <span className="mk-hl">
          {b && <TraderSlot s={s} cs={cs} send={send} />}
          {isHalt(s) && <span data-testid="market-winter"><Chip icon="❄️" text={`🍞 ×${num(P.calendar.winterFoodMult)}`} tone="warn" tip={['Winter', `food costs ×${num(P.calendar.winterFoodMult)} this week`, 'no food is gathered']} /></span>}
          {merchantStall(s) && <Chip icon="🧳" text="Merchant" tip={['Travelling Merchant', 'every ware sells this week, no Trader needed']} />}
          {(b || s.quest.market.length > 0) && <Chip icon="↻" tip={['Restock', 'new wares when the week turns']} />}
        </span>
        <Fan s={s} cs={cs} send={send} act={act} />
      </div>
      {b || s.quest.market.length ? <Stall s={s} cs={cs} send={send} /> : <Sign />}
      <Bag s={s} cs={cs} send={send} />
    </section>
  );
}

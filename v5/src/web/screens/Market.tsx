// Market (D-0300, D-0304, D-0320; D-1122: no Trader, no premium; D-1138: goods only, any amount; ui-language.md): a shop. The head row:
// the Unknowns fan with Pull all (rvall, or the one rv). The stall: one shelf a goods family's tier (base/stall.ts stallFamilies): an open
// one's goods as NodeCards (icon, unit price, an amount box and the Buy button: the buyGoods command, greyed with buyWhy's reason), a
// locked one dimmed with the upgrade that opens it. The bag: Tabs of what sells now (relics, thralls and captives, Materials, Unknowns),
// each a tile with its price button (sell<n>); a placed relic shows 📌 and asks to confirm in a Popover. No Market built: a locked
// shop sign, and the bag still sells. Goods never sell. In winter a ❄ Chip in the head says food costs more (the CLI's winter line).

import { useRef, useState, type ReactNode } from 'react';
import type { Choice, GameState, Merc, Ticket } from '../../engine/types';
import { P, TYPE_GLYPH, buyWhy, choices, isHalt, marketClosed, marketMult, projectDims, slotName, stallCost, stallFamilies, stallUnit, ticketNo, unitStar, unplacePreview, starColor } from '../../engine/index';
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

/** D-1138: one good on the stall: its icon, name, unit price and stock, an amount box and the Buy button (the buyGoods command, any amount). */
function GoodCard({ s, good, send }: { s: GameState; good: string; send: Send }) {
  const [n, setN] = useState(5);
  const qty = Math.max(1, Math.floor(n) || 1), why = buyWhy(s, good, qty), cost = stallCost(s, good, qty), winter = marketMult(s, good);
  const c: Choice | undefined = why ? undefined : { id: 'buyGoods', label: `Buy ${qty} ${good} for ${cost} gold`, cmd: { t: 'buyGoods', good, qty } };
  return (
    <span className="mk-ware" data-testid="stall-good" data-good={good}>
      <NodeCard size="sm" state={c ? 'ready' : 'short'} testid="ware-goods"
        tip={[cap(good), `${num(Math.round(stallUnit(s, good) * 100) / 100)} gold a unit`, `in stock: ${num(Math.round((s.stock[good] ?? 0) * 10) / 10)}`, winter > 1 ? `winter price x${num(winter)}` : null]}
        icon={<GoodIcon good={good} />}
        title={<><span className="mk-wname" data-testid="ware-name">{cap(good)}</span><span className="mk-qty">🪙{num(Math.round(stallUnit(s, good) * 100) / 100)}</span></>}
        effect={<span className="mk-buy">
          <input type="number" min={1} step={1} value={n} aria-label={`How many ${good}`} data-testid="stall-qty" className="mk-n" onChange={e => setN(Number(e.currentTarget.value))} />
          <ChoiceBtn c={c} send={send} kind={`small${c ? ' go' : ''}`} why={why ?? 'Not now'}>🪙{cost}</ChoiceBtn>
        </span>} />
    </span>
  );
}

/** D-1138 (FT-049): the stall, one shelf a family tier: the open ones' goods to buy in any amount, the locked ones dimmed with the upgrade that opens them. */
function Stall({ s, send }: { s: GameState; send: Send }) {
  const all = stallFamilies(s), fams = [...all.filter(f => f.open), ...all.filter(f => !f.open)], closed = marketClosed(s); // the open shelves first
  return (
    <Panel testid="market-stall">
      {fams.map(f => (
        <div key={`${f.family}${f.tier}`} className={`mk-fam${f.open ? '' : ' locked'}`} data-testid="stall-family" data-open={f.open ? 'yes' : 'no'}>
          <h3 className="uh" {...tip([`${f.family}, tier ${f.tier}`, f.open ? 'on the stall: buy any amount' : `opens with the upgrade ${f.label} (Research, the Market's tree)`])}>
            {f.icon} {f.family} T{f.tier}{!f.open && <> <Badge kind="lock" tip={['Locked', `${f.label} on the Market's research tree`]} /> <small>{f.label}</small></>}
          </h3>
          {f.open && !closed
            ? <div className="mk-shelf">{f.goods.map(g => <GoodCard key={g} s={s} good={g} send={send} />)}</div>
            : <div className="mk-shelf dim">{f.goods.map(g => <span key={g} className="mk-lockgood" {...tip([cap(g), f.open ? 'the Market is closed this week' : `opens with ${f.label}`])}><GoodIcon good={g} /> {cap(g)}</span>)}</div>}
        </div>
      ))}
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
        right={<><IconKey /><MoreMenu cs={cs} send={send} handled={['buyGoods', 'sell', 'reveal']} skip={open ? [open.id] : []} testid="market-more" /></>} />
      <WorkDoes s={s} name="Market" />
      <div className="mk-head">
        <span className="mk-hl">
          {isHalt(s) && <span data-testid="market-winter"><Chip icon="❄️" text={`🍞 ×${num(P.calendar.winterFoodMult)}`} tone="warn" tip={['Winter', `food costs ×${num(P.calendar.winterFoodMult)} this week`, 'no food is gathered']} /></span>}
          {marketClosed(s) && <Chip icon="🚫" text="Closed" tone="bad" tip={['Market Closed', 'a condition this week: no goods to buy; selling still works']} />}
        </span>
        <Fan s={s} cs={cs} send={send} act={act} />
      </div>
      {b ? <Stall s={s} send={send} /> : <Sign />}
      <Bag s={s} cs={cs} send={send} />
    </section>
  );
}

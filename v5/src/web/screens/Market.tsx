// Market (D-0300, D-0304, D-0320; D-1122: no Trader, no premium; D-1138: goods only, any amount; ui-language.md): a shop. D-1103 point 978
// (the designer: "pls improve the market ui" / "also annoying to buy the amount you want"; mock A of the Market mocks): Running short first
// (the goods this week uses that run out within P.food.lowWeeks, with +1 wk / +4 wk), the stall by family tabs (cards: held, price,
// − / count / + / +5, +1 wk), an order with its total and Buy all, the bag beside it. The rest of this note is the older layout's:
// The head row:
// the Unknowns fan with Pull all (rvall, or the one rv). The stall: one shelf a goods family's tier (base/stall.ts stallFamilies): an open
// one's goods as NodeCards (icon, unit price, an amount box and the Buy button: the buyGoods command, greyed with buyWhy's reason), a
// locked one dimmed with the upgrade that opens it. The bag: Tabs of what sells now (relics, thralls and captives, Unknowns),
// each a tile with its price button (sell<n>); a placed relic shows 📌 and asks to confirm in a Popover. No Market built: a locked
// shop sign, and the bag still sells. Goods never sell. In winter a ❄ Chip in the head says food costs more (the CLI's winter line).

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { Choice, GameState, Merc, Ticket } from '../../engine/types';
import { P, buyWhy, choices, isHalt, marketClosed, marketMult, projectDims, holderOf, stallCost, stallFamilies, stallUnit, stockView, previewWeek, weekNeed, ticketNo, unitStar, takeOffPreview, starColor } from '../../engine/index';
import { KIND_ICON, buildingImg, cap } from '../look';
import { GoodIcon } from '../GoodIcon';
import { RelicArt } from '../RelicBits';
import { modsLine } from '../../engine/roster/relics';
import { ChoiceBtn } from '../ui';
import { IconKey, StarRow, TicketStar, starNum } from '../icons';
import { Badge, Chip, Panel, Popover, PortraitCard, ScreenHead, Tabs, num, tip, type TipLines } from '../kit';
import { MoreMenu } from './Stock';
import { Upgrades } from './parts';
import type { ScreenProps } from './props';
import './stock.css';

type Send = ScreenProps['send'];

/** An Unknown face down: its kind icon, its star (a relic ticket's real star; a unit ticket's label from its leans) and its level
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

// ------------------------------------------------------------ the stall (D-1103 point 978: mock A, the shopping list)

/** One good's week as the stock rail reads it (stockView): what is held, what this week's work uses of it, the weeks it lasts. */
interface Held { stock: number; use: number; weeks: number | null; low: boolean; ne: boolean } // ne: not enough for this week (D-1103 point 1065)
type Order = Record<string, number>;
const wkOf = (h: Held | undefined): number => Math.max(1, Math.ceil(h?.use ?? 0)); // a week of what is used, in whole units
/** D-1103 point 1065 ("OUT and SHORTAGE are different"): what a week needs past the stock, in whole units (0: covered). */
const shortOf = (h: Held | undefined): number => (h ? Math.max(0, Math.ceil(h.use - h.stock - 1e-9)) : 0);
function WeekBadge({ h }: { h: Held }) {
  return h.stock <= 1e-9
    ? <span className="mk-wk out" data-testid="mk-out">OUT</span>
    : h.ne ? <span className="mk-wk" data-testid="mk-shortage">SHORTAGE</span>
    : h.weeks != null ? <span className="mk-wk calm" data-testid="mk-weeks">{h.weeks} wk left</span> : null;
}
/** The amount picker: − / the count (typed) / + / +5; the count lives in the order. */
function Amount({ good, n, set }: { good: string; n: number; set: (g: string, n: number) => void }) {
  return (
    <span className="mk-amt">
      <button type="button" className="btn small" aria-label={`One less ${good}`} disabled={!n} onClick={() => set(good, n - 1)}>−</button>
      <input type="number" min={0} step={1} value={n || ''} placeholder="0" aria-label={`How many ${good}`} data-testid="stall-qty" className="mk-n"
        onChange={e => set(good, Math.max(0, Math.floor(Number(e.currentTarget.value) || 0)))} />
      <button type="button" className="btn small" aria-label={`One more ${good}`} onClick={() => set(good, n + 1)}>+</button>
      <button type="button" className="btn small" onClick={() => set(good, n + 5)}>+5</button>
    </span>
  );
}
/** D-1138: one good on the stall: its picture, name, what is held (and its weeks if short), its unit price, the amount, and a week of what is used. */
function GoodCard({ s, good, h, n, set }: { s: GameState; good: string; h?: Held; n: number; set: (g: string, n: number) => void }) {
  const unit = stallUnit(s, good), winter = marketMult(s, good), wk = h && h.use > 0 ? wkOf(h) : 0;
  return (
    <div className={`mk-ware${h?.low ? h.stock <= 1e-9 ? ' out' : ' low' : ''}`} data-testid="stall-good" data-good={good}>
      <span className="mk-wpic" {...tip([cap(good), `${num(Math.round(unit * 100) / 100)} gold a unit${winter > 1 ? ` (winter x${num(winter)})` : ''}`, `held: ${num(Math.round((h?.stock ?? 0) * 10) / 10)}`, h?.use ? `this week uses ${num(Math.round(h.use * 10) / 10)}` : null])}><GoodIcon good={good} /></span>
      <span className="mk-wtx"><span className="mk-wnl"><b className="mk-wname" data-testid="ware-name">{cap(good)}</b>{h?.low && <WeekBadge h={h} />}</span>
        <span className="mk-have">have <b>{num(Math.round((h?.stock ?? 0) * 10) / 10)}</b> · <span className="mk-price">🪙{num(Math.round(unit * 10) / 10)}</span></span></span>
      <span className="mk-wbuy"><Amount good={good} n={n} set={set} /></span>
      {wk > 0 && <button type="button" className="btn small mk-wkbtn" data-testid="mk-week" {...tip(['A week of what you use', `${wk} ${good} for ${stallCost(s, good, wk)} gold`])} onClick={() => set(good, n + wk)}>+1 wk</button>}
    </div>
  );
}
/** Running short: the goods this week's work uses that run out within P.food.lowWeeks (or are out), each with its weeks and the week buttons;
 *  one the stall does not sell yet says which upgrade opens it. */
function Short({ s, held, order, set, rows }: { s: GameState; held: Map<string, Held>; order: Order; set: (g: string, n: number) => void; rows: string[] }) {
  if (!rows.length) return null;
  const fams = stallFamilies(s), built = !!s.base.buildings.Market, closed = marketClosed(s);
  return (
    <div className="mk-short" data-testid="mk-short">
      <h3 className="uh">⚠ Running short <small>run out within {P.food.lowWeeks} weeks · "Cover" buys what this week lacks, "+1 wk" a week of what you use</small></h3>
      {rows.map(g => {
        const h = held.get(g)!, f = fams.find(x => x.goods.includes(g)), sold = built && !closed && !!f?.open, wk = wkOf(h), cover = shortOf(h);
        return (
          <div key={g} className={`mk-srow${h.stock <= 1e-9 ? ' out' : ''}${sold ? '' : ' locked'}`} data-testid="mk-short-row" data-good={g}>
            <span className="mk-wpic"><GoodIcon good={g} /></span>
            <span className="mk-stx"><b>{cap(g)}</b><small>have {num(Math.round(h.stock * 10) / 10)} · use {num(Math.round(h.use * 10) / 10)} a week</small></span>
            <WeekBadge h={h} />
            {sold
              ? <span className="mk-sbtns">{cover > 0 // D-1103 point 1065: "the amount purchased at running short in market should buy to COVER SHORTAGE"
                  ? <button type="button" className="btn small" data-testid="mk-cover" onClick={() => set(g, Math.max(order[g] ?? 0, cover))}>Cover: {cover} · 🪙{stallCost(s, g, cover)}</button>
                  : <button type="button" className="btn small" data-testid="mk-short-1" onClick={() => set(g, (order[g] ?? 0) + wk)}>+1 wk: {wk} · 🪙{stallCost(s, g, wk)}</button>}
                  <button type="button" className="btn small" onClick={() => set(g, (order[g] ?? 0) + wk * 4)}>+4 wk: {wk * 4} · 🪙{stallCost(s, g, wk * 4)}</button></span>
              : <small className="mk-snot">🔒 {!built ? 'build the Market' : closed ? 'the Market is closed this week' : f?.label ? `not sold yet: ${f.label}` : 'the stall never sells it'}</small>}
          </div>
        );
      })}
    </div>
  );
}
/** D-1138 (FT-049): the stall by family (tabs), the open tiers' goods as cards, each locked tier one line with the upgrade that opens it. */
function Stall({ s, held, order, set, fam, setFam }: { s: GameState; held: Map<string, Held>; order: Order; set: (g: string, n: number) => void; fam: string; setFam: (f: string) => void }) {
  const all = stallFamilies(s), closed = marketClosed(s);
  const names = [...new Set(all.map(f => f.family))], tiers = all.filter(f => f.family === fam), open = tiers.filter(f => f.open), shut = tiers.filter(f => !f.open);
  return (
    <div className="mk-stall" data-testid="market-stall">
      <Tabs items={names.map(n => { const f = all.find(x => x.family === n)!, any = all.some(x => x.family === n && x.open); return { key: n, icon: f.icon, label: `${n}${any ? '' : ' 🔒'}` }; })} value={fam} onChange={setFam} />
      {closed && <p className="note bad">🚫 The Market is closed this week: nothing to buy (selling still works).</p>}
      {open.length > 0 && !closed && <div className="mk-shelf">{open.flatMap(f => f.goods.map(g => <GoodCard key={g} s={s} good={g} h={held.get(g)} n={order[g] ?? 0} set={set} />))}</div>}
      <div className="mk-locks">
        {open.map(f => <span key={f.tier} hidden data-testid="stall-family" data-open="yes" />)}
        {shut.map(f => <span key={f.tier} className="mk-lockline" data-testid="stall-family" data-open="no" {...tip([`${f.family}, tier ${f.tier}`, f.goods.map(cap).join(', '), `opens with ${f.label} (the Market's research)`])}>🔒 T{f.tier} · {f.goods.length} goods{open.length ? '' : <> · <b>{f.label}</b></>}</span>)}
      </div>
    </div>
  );
}
/** The order: each good and its gold, the total, the gold after, Buy all (one buyGoods a good, in order). */
function OrderPanel({ s, order, set, act, clear }: { s: GameState; order: Order; set: (g: string, n: number) => void; act: ScreenProps['act']; clear: () => void }) {
  const lines = Object.entries(order).filter(([, n]) => n > 0), total = lines.reduce((t, [g, n]) => t + stallCost(s, g, n), 0);
  const why = lines.map(([g, n]) => buyWhy(s, g, n)).find(Boolean) ?? (total > s.gold ? 'not enough gold' : null);
  const buy = (): void => { for (const [g, n] of lines) act({ t: 'buyGoods', good: g, qty: n }); clear(); };
  return (
    <Panel icon="🧺" title="Your order" testid="mk-order">
      {lines.length
        ? <div className="mk-olines">{lines.map(([g, n]) => (
            <div key={g} className="mk-oline" data-testid="mk-order-line" data-good={g}><span className="mk-wpic sm"><GoodIcon good={g} /></span><span>{cap(g)} × {n}</span>
              <span className="mk-price">🪙{stallCost(s, g, n)}</span><button type="button" className="btn small" aria-label={`Remove ${g}`} onClick={() => set(g, 0)}>✕</button></div>))}</div>
        : <p className="st-empty">Press + on a good, or a week button on a short one.</p>}
      <div className="mk-tot"><span>Total <b data-testid="mk-total">🪙{total}</b></span><span className={total > s.gold ? 'bad' : ''}>Gold after: 🪙{num(Math.round(s.gold - total))}</span></div>
      <button type="button" className="btn go big" data-testid="mk-buy-all" disabled={!lines.length || !!why} {...tip(why ? ['Buy all', why] : ['Buy all', `${lines.length} good${lines.length === 1 ? '' : 's'} for ${total} gold`], { named: true })} onClick={buy}>Buy all</button>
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

type BagKey = 'relic' | 'unit' | 'ticket';
const BAG: { key: BagKey; icon: string; label: string }[] = [
  { key: 'relic', icon: '🏺', label: 'Relics' }, { key: 'unit', icon: '⛓', label: 'Thralls and captives' },
  { key: 'ticket', icon: '❓', label: 'Unknowns' },
];
const bagOf = (c: Choice): BagKey => { const k = (c.cmd as { kind: string }).kind; return k === 'thrall' || k === 'captive' ? 'unit' : (k as BagKey); };

/** The price button; a placed relic first asks in a small Popover (the sale pulls it out of its slot), with the projected
 *  Prestige held before and after and the dims it causes (the engine's unplacePreview, as the unrel choice). */
function SellBtn({ s, c, send, placed }: { s: GameState; c: Choice; send: Send; placed?: string }) {
  const [open, setOpen] = useState(false);
  const at = useRef<HTMLSpanElement>(null);
  const price = `🪙${String(c.preview?.price ?? '')}`;
  if (!placed) return <ChoiceBtn c={c} send={send} kind="small">{price}</ChoiceBtn>;
  const held = projectDims(s, 0).held, p = takeOffPreview(s, (c.cmd as { id: string }).id);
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
      placed = r.holder ? `held by ${holderOf(s, r)?.name ?? '?'}` : undefined; // D-1179: a held relic comes off its unit
      lines = [r.name, `star ${starNum(r.star)} · Value ${r.value} gold`, modsLine(r), placed];
      pic = <><span className="mk-ipic"><RelicArt r={r} className="sm" />
        {placed && <span className="mk-ipin"><Badge kind="pin" tip={['Held', placed]} /></span>}</span><StarRow n={r.star} size="xs" tip={false} /></>;
    }
  } else if (cmd.kind === 'thrall' || cmd.kind === 'captive') {
    const m: Merc | undefined = [...ro.thralls, ...ro.pens, ...ro.met].find(x => x.id === cmd.id);
    if (m) {
      lines = [m.name, cmd.kind === 'thrall' ? `thrall, Lv ${m.level}` : ro.met.includes(m) ? 'met Stranger, a captive if kept' : 'captive', starNum(unitStar(m))];
      pic = <PortraitCard m={m} size="sm" name={false} stars tip={[]} />;
    }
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
  // D-1103 point 1049: a week's use is what the week would take with enough in stock (weekNeed), not what the short stock let it take
  const held = useMemo(() => { const e = previewWeek(s), need = weekNeed(s, e); return new Map(stockView(s, e).goods.map(g => [g.good, { stock: g.stock, use: need[g.good] ?? Math.max(0, -g.net), weeks: g.weeks, low: g.low || (e.notEnough ?? []).includes(g.good), ne: (e.notEnough ?? []).includes(g.good) }] as const)); }, [s]);
  const short = [...held].filter(([, h]) => h.low && h.use > 0).sort((a, c) => (a[1].stock - c[1].stock) || ((a[1].weeks ?? 0) - (c[1].weeks ?? 0))).map(([g]) => g);
  const fams = stallFamilies(s), firstShort = fams.find(f => f.open && short.some(g => f.goods.includes(g)))?.family;
  const [fam, setFam] = useState<string>(firstShort ?? fams.find(f => f.open)?.family ?? fams[0]?.family ?? '');
  const [order, setOrder] = useState<Order>({});
  const set = (g: string, n: number): void => setOrder(o => { const x = { ...o }; if (n > 0) x[g] = n; else delete x[g]; return x; });
  const mk = P.quest.goodsMarkup;
  return (
    <section className="screen mk-screen">
      <ScreenHead title="Market" cs={cs} send={send}
        right={<><span className="coin-chip" data-testid="mk-gold"><Chip icon="🪙" n={Math.round(s.gold)} tone="gold" tip={['Gold']} /></span>
          <Chip icon="🏷" text={`T1 ×${mk[0]} · T2 ×${mk[1]} · T3 ×${mk[2]} · T4 ×${mk[3]}`} tip={['Stall prices', "a good's value times its tier's markup", 'goods never sell back']} />
          <IconKey /><Upgrades s={s} name="Market" cs={cs} send={send} /><MoreMenu cs={cs} send={send} handled={['buyGoods', 'sell', 'reveal']} skip={[...(open ? [open.id] : []), 'research']} testid="market-more" /></>} />
      {(isHalt(s) || marketClosed(s) || s.roster.tickets.length > 0 || s.roster.met.length > 0) && <div className="mk-head">
        <span className="mk-hl">
          {isHalt(s) && <span data-testid="market-winter"><Chip icon="❄️" text={`🍞 ×${num(P.calendar.winterFoodMult)}`} tone="warn" tip={['Winter', `food costs ×${num(P.calendar.winterFoodMult)} this week`, 'no food is gathered']} /></span>}
          {marketClosed(s) && <Chip icon="🚫" text="Closed" tone="bad" tip={['Market Closed', 'a condition this week: no goods to buy; selling still works']} />}
        </span>
        <Fan s={s} cs={cs} send={send} act={act} />
      </div>}
      <div className="mk-body">
        <Panel className="mk-main">
          <Short s={s} held={held} order={order} set={set} rows={short} />
          {b ? <Stall s={s} held={held} order={order} set={set} fam={fam} setFam={setFam} /> : <Sign />}
        </Panel>
        <div className="mk-side">
          {b && <OrderPanel s={s} order={order} set={set} act={act} clear={() => setOrder({})} />}
          <Bag s={s} cs={cs} send={send} />
        </div>
      </div>
    </section>
  );
}

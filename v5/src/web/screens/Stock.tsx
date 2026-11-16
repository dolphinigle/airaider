// Stock (D-0308, D-0320; ui-language.md): the warehouse in three Tabs. Goods (D-0740, the goods breakdown): a card per good with its
// icon, name and stock (the key number), every line of its week in the open (green made, red used: who and how, D-0637), what went
// without for want of it, and the net a week with how long the stock lasts; running out or short first, then the goods moving, then
// the idle stock folded under one "Nothing made or used". Relics: inventory cards (the Type, Craftsmanship stars, quality
// icon chips, trait chips with their effect in the tip, a footer of where it sits); a loose relic glows and shows its best fitting
// slots (slotFits) as thumbnails with fit, gain and the projected Prestige (the choice's preview), each the listed place or swap choice (D-0426 item 5). Materials: the same
// cards (the level found at in the tip) and ⚒ Forge when that choice is listed. The left bar's Goods rows open it lit on a good
// (`focusStock`, D-0484). Numbers are the engine's: goodsBreakdown, previewWeek, slotFits, slotFit, equipText, projectDims.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Choice, GameState, Material, Relic, RelicSlotRef } from '../../engine/types';
import { BUILDINGS } from '../../engine/data';
import { TYPE_GLYPH, equipText, flowFig, goodsBreakdown, previewWeek, projectDims, slotFit, slotFits, slotName, slotUnit, slotWants, traitText, type GoodsCard, type SlotFit } from '../../engine/index';
import { buildingImg, cap, goodIcon } from '../look';
import { GoodIcon } from '../GoodIcon';
import { TypeIcon } from '../TypeIcon';
import { StarRow, starNum } from '../icons';
import { Chip, CountUp, IconBtn, Popover, PortraitCard, ScreenHead, Tabs, num, tip, type TipLines } from '../kit';
import { MaterialChips, QChip, Rest, sameSlot } from './parts';
import type { ScreenProps } from './props';
import { ToForge } from './common';
import './stock.css';

type Send = ScreenProps['send'];
type Tab = 'Goods' | 'Relics' | 'Materials';

// ------------------------------------------------------------ Goods

/** A building's small picture at its current step (step 1 while unbuilt); its initial while the file is missing. */
function BuildingThumb({ s, name, size = 'sm' }: { s: GameState; name: string; size?: 'xs' | 'sm' | 'md' }) {
  const src = buildingImg(name, s.base.buildings[name]?.tier ?? 1), [bad, setBad] = useState('');
  return (
    <span className={`st-thumb ${size}`} aria-hidden="true">
      {bad === src ? <span className="st-thini">{name[0]}</span> : <img src={src} alt="" draggable={false} onError={() => setBad(src)} />}
    </span>
  );
}

/** D-0740: who a flow line names: a building's picture, a ration's bowl. */
function WhoThumb({ s, who }: { s: GameState; who: string }) {
  return BUILDINGS[who] ? <BuildingThumb s={s} name={who} size="xs" /> : <span className="st-thumb xs st-thic" aria-hidden="true">🥣</span>;
}

/** D-0740: a good's week in the open: icon, name, the stock now (the key number), each line made (green) and used (red) with who and
 *  how, what went without for want of it, and the net a week with how long the stock lasts (red when falling). */
function GoodCard({ s, c, lit }: { s: GameState; c: GoodsCard; lit: boolean }) {
  const down = c.net < -0.005;
  return (
    <article className={`st-fcard${c.low ? ' low' : ''}${lit ? ' lit' : ''}`} data-testid="stock-good" data-good={c.good} tabIndex={0}>
      <header className="st-fhead">
        <span className="st-gic" aria-hidden="true"><GoodIcon good={c.good} /></span>
        <span className="st-fname">{cap(c.good)}</span>
        <b className="st-fn"><CountUp n={c.stock} float={false} /></b>
      </header>
      {(c.made.length > 0 || c.used.length > 0) && <ul className="st-flines">
        {[...c.made, ...c.used].map((l, i) => (
          <li key={i} className={`st-fl ${l.amount > 0 ? 'up' : 'down'}`} data-testid="flow-line">
            <b className="st-famt">{flowFig(l.amount)}</b><WhoThumb s={s} who={l.who} />
            <span className="st-fwhat"><b>{l.who}</b> {l.how}</span>
          </li>
        ))}
      </ul>}
      {c.short.map((l, i) => <p key={i} className="st-fshort" data-testid="flow-short"><span aria-hidden="true">⚠</span> {l.short} ({l.who})</p>)}
      <footer className={`st-fnet${down ? ' down' : c.net > 0.005 ? ' up' : ''}`} data-testid="flow-net">{c.netText}</footer>
    </article>
  );
}

function Goods({ s, focus }: { s: GameState; focus: string | null }) {
  const b = goodsBreakdown(s, previewWeek(s));
  if (!b.running.length && !b.moving.length && !b.idle.length) return <p className="st-empty">📦 Empty: Jobs fill it</p>;
  const idleOpen = !!focus && b.idle.some(c => c.good === focus);
  const cards = (cs: GoodsCard[]) => <div className="st-fcards">{cs.map(c => <GoodCard key={c.good} s={s} c={c} lit={focus === c.good} />)}</div>;
  return (
    <div className="st-flow">
      <p className="st-fnote">Each good this week, as planned now: what makes it, what uses it and how much. Quest finds, the Market and contracts come on top.</p>
      {b.running.length > 0 && <section className="st-fgroup" data-testid="goods-running"><h3 className="st-fgh bad">Running out or short</h3>{cards(b.running)}</section>}
      {b.moving.length > 0 && <section className="st-fgroup" data-testid="goods-moving"><h3 className="st-fgh">Made or used this week</h3>{cards(b.moving)}</section>}
      {b.idle.length > 0 && <details key={idleOpen ? 'open' : 'shut'} className="st-fgroup st-idle" data-testid="goods-idle" open={idleOpen}>
        <summary className="st-fgh">Nothing made or used ({b.idle.length})</summary>
        <div className="st-tiles">{b.idle.map(c => (
          <span key={c.good} className={`st-good${focus === c.good ? ' lit' : ''}`} data-testid="stock-good" data-good={c.good} tabIndex={0}>
            <span className="st-gic" aria-hidden="true"><GoodIcon good={c.good} /></span>
            <span className="st-iname">{cap(c.good)}</span>
            <span className="st-gn">{num(c.stock)}</span>
          </span>
        ))}</div>
      </details>}
    </div>
  );
}

// ------------------------------------------------------------ Relics

/** Who or what holds a slot: the building's picture, the merc's face, a room's or cell's occupant (else its bed or chain). */
function SlotThumb({ s, slot }: { s: GameState; slot: RelicSlotRef }) {
  if (slot.kind === 'building') return <BuildingThumb s={s} name={slot.building} />;
  const id = slot.kind === 'equip' ? slot.unit : s.base.buildings[slot.kind === 'room' ? 'Dormitory' : 'Captive Quarters']?.rooms[slot.index]?.occupant;
  const m = id ? [...s.roster.mercs, ...s.roster.thralls].find(x => x.id === id) : undefined;
  return m ? <PortraitCard m={m} size="xs" level={false} name={false} tip={[]} />
    : <span className="st-thumb sm st-thic" aria-hidden="true">{slot.kind === 'room' ? '🛏' : '⛓'}</span>;
}

/** Who or what holds a slot, in words beside its picture: the merc (a room's or cell's occupant), the building, or an empty room. */
function slotWho(s: GameState, slot: RelicSlotRef): string {
  if (slot.kind === 'building') return slot.building;
  return slotUnit(s, slot)?.name ?? (slot.kind === 'room' ? 'Empty room' : 'Empty cell');
}

/** The big picture of a relic or a Material: a relic's Type picture (D-0589), a Material's icon. */
function ItemPic({ icon, lines }: { icon: ReactNode; lines: TipLines }) {
  return (
    <span className="st-pic" role="img" {...tip(lines)}>
      {typeof icon === 'string' ? <span className="st-picic" aria-hidden="true">{icon}</span> : icon}
    </span>
  );
}

/** A relic trait as a chip, its effect in the tip (traitText's words, "slot score" read as fit). */
function TraitChip({ t }: { t: Relic['traits'][number] }) {
  const eff = /\((.*)\)$/.exec(traitText(t))?.[1]?.replace(/slot score/g, 'fit') ?? '';
  return <Chip size="sm" icon="✨" text={t} tip={[t, eff]} />;
}

/** One fitting slot of a loose relic: its picture, the fit, the gain over the relic there now and the Prestige held after placing
 *  (the choice's preview, against `held`, the same projection without the move); the dims it causes in the tip. It sends the place or swap choice. */
function FitThumb({ s, f, c, held, send, done }: { s: GameState; f: SlotFit; c: Choice; held: number; send: Send; done?: () => void }) {
  const pv = c.preview as { held?: number; dims?: { label: string; eff: number }[] } | undefined;
  const after = pv?.held, dp = after != null ? after - held : 0;
  const lines = [f.name, f.effect, f.cur ? `swaps out ${f.cur.name}` : 'empty slot', f.score != null ? `fit ${num(f.score)}${f.cur && f.gain != null ? `, ${f.gain >= 0 ? '+' : ''}${num(f.gain)} over now` : ''}` : null,
    after != null && dp !== 0 ? `◆ Prestige ${num(held)} → ${num(after)}` : null,
    ...(pv?.dims ?? []).map(d => `next week dims: ${d.label} ${Math.round(d.eff * 100)}%`)];
  return (
    <button type="button" className="st-fit" data-testid="fit-slot" {...tip(lines)} onClick={() => { done?.(); send(c); }}>
      <SlotThumb s={s} slot={f.slot} />
      <span className="st-fname">{slotWho(s, f.slot)}</span>
      {f.score != null && <Chip size="sm" icon="🎯" n={f.score} />}
      {f.cur && f.gain != null && f.gain !== 0 && <Chip size="sm" delta={f.gain} />}
      {dp !== 0 && <Chip size="sm" icon="◆" tone="prestige" delta={dp} />}
      {f.cur && <span className="st-swap" aria-hidden="true">⇄</span>}
    </button>
  );
}

const FIT_SHOWN = 4;
/** A loose relic's best fitting slots (slotFits' order) that have a listed choice; the rest behind a +n Popover. */
function Fits({ s, r, cs, send }: { s: GameState; r: Relic; cs: Choice[]; send: Send }) {
  const [open, setOpen] = useState(false);
  const at = useRef<HTMLSpanElement>(null);
  const fits = slotFits(s, r).filter(f => f.fits).flatMap(f => {
    const c = cs.find(x => x.cmd.t === 'placeRelic' && x.cmd.relic === r.id && sameSlot(x.cmd.slot, f.slot));
    return c ? [{ f, c }] : [];
  });
  const held = projectDims(s, 0).held;
  if (!fits.length) return <span className="st-nofit" data-testid="relic-nofit"><span className="st-nofic" aria-hidden="true">🚫</span>Fits no open slot</span>;
  const more = fits.slice(FIT_SHOWN);
  return (
    <div className="st-fits">
      {fits.slice(0, FIT_SHOWN).map(({ f, c }) => <FitThumb key={c.id} s={s} f={f} c={c} held={held} send={send} />)}
      {more.length > 0 && <span ref={at}><IconBtn icon={`+${more.length}`} size="sm" tip={['More slots', `${more.length} more fit`]} onClick={() => setOpen(o => !o)} />
        <Popover anchor={at} open={open} onClose={() => setOpen(false)} title="Place" testid="fit-more">
          <div className="st-fits">{more.map(({ f, c }) => <FitThumb key={c.id} s={s} f={f} c={c} held={held} send={send} done={() => setOpen(false)} />)}</div>
        </Popover></span>}
    </div>
  );
}

function RelicItem({ s, r, cs, send }: { s: GameState; r: Relic; cs: Choice[]; send: Send }) {
  const wants = r.slot ? slotWants(s, r.slot) : [], held = r.slot ? slotFit(r, wants).held : [];
  const hit = (i: number): boolean => wants.some((w, k) => held[k] && w.group === r.qualities[i]!.group && w.value === r.qualities[i]!.value);
  const m = r.slot?.kind === 'equip' ? s.roster.mercs.find(x => x.id === (r.slot as { unit: string }).unit) : undefined;
  const where = r.slot ? [slotName(s, r.slot), r.slot.kind === 'equip' ? equipText(r, m) : `fit ${num(slotFit(r, wants).score)}`] : [];
  return (
    <article className={`st-card${r.slot ? '' : ' loose'}`} data-testid="relic-card">
      <div className="st-top">
        <ItemPic icon={<TypeIcon type={r.type} className="st-picic" />} lines={[r.name, `${TYPE_GLYPH[r.type] ?? ''} ${r.type}`, `Craftsmanship ${starNum(r.craftsmanship)}`, r.text]} />
        <div className="st-id">
          <span className="st-name">{r.name}</span>
          <StarRow n={r.craftsmanship} size="md" tip={[`Craftsmanship ${starNum(r.craftsmanship)}`]} focus />
        </div>
      </div>
      {(r.qualities.length > 0 || r.traits.length > 0) && <div className="st-chips">
        {r.qualities.map((q, i) => <QChip key={i} q={q} hit={hit(i)} />)}
        {r.traits.map(t => <TraitChip key={t} t={t} />)}
      </div>}
      <footer className="st-foot">
        {r.slot
          ? <span className="st-where" data-testid="relic-where" {...tip(where)}><span className="st-pin" aria-hidden="true">📌</span><SlotThumb s={s} slot={r.slot} />
            {r.slot.kind !== 'equip' && <Chip size="sm" icon="🎯" n={slotFit(r, wants).score} />}</span>
          : <Fits s={s} r={r} cs={cs} send={send} />}
      </footer>
    </article>
  );
}

function Relics({ s, cs, send }: { s: GameState; cs: Choice[]; send: Send }) {
  const rs = [...s.roster.relics].sort((a, b) => (a.slot ? 1 : 0) - (b.slot ? 1 : 0)); // the loose ones first
  if (!rs.length) return <p className="st-empty">🏺 None yet: the Forge makes them from Materials</p>;
  return <div className="st-cards">{rs.map(r => <RelicItem key={r.id} s={s} r={r} cs={cs} send={send} />)}</div>;
}

function MaterialItem({ g }: { g: Material }) {
  return (
    <article className="st-card" data-testid="material-card">
      <div className="st-top">
        <ItemPic icon="🪨" lines={[g.name, `Base star ${starNum(g.star)}, real: it becomes Craftsmanship`, `found at Lv ${g.level}`, g.text]} />
        <div className="st-id">
          <span className="st-name">{g.name}</span>
          <StarRow n={g.star} size="md" tip={[`Base star ${starNum(g.star)}`, `found at Lv ${g.level}`]} focus />
        </div>
      </div>
      <div className="st-chips st-mchips"><MaterialChips g={g} /></div>
    </article>
  );
}

function Materials({ s, act }: { s: GameState; act: ScreenProps['act'] }) {
  return s.roster.materials.length
    ? <><ToForge s={s} act={act} className="st-forge" /><div className="st-cards">{s.roster.materials.map(g => <MaterialItem key={g.id} g={g} />)}</div></>
    : <p className="st-empty">🪨 None yet: quests drop them now and then</p>;
}

// ------------------------------------------------------------ the screen

/** ⋯: every listed choice the screen draws nowhere else (Rest), in a Popover. */
export function MoreMenu({ cs, send, handled, skip = [], testid }: { cs: Choice[]; send: Send; handled: string[]; skip?: string[]; testid: string }) {
  const [open, setOpen] = useState(false);
  const at = useRef<HTMLSpanElement>(null);
  if (!cs.some(c => c.id !== 'back' && !skip.includes(c.id) && !handled.includes(c.cmd.t))) return null;
  return (
    <span ref={at} data-testid={testid}>
      <IconBtn icon="⋯" tip={['More']} onClick={() => setOpen(o => !o)} />
      <Popover anchor={at} open={open} onClose={() => setOpen(false)} title="More">
        <Rest cs={cs} send={c => { setOpen(false); send(c); }} handled={handled} skip={skip} open />
      </Popover>
    </span>
  );
}

// The left bar's Goods list opens the Stock on a good (view state only, never game state): the good waits here until the Stock
// mounts, or goes straight to a Stock already open.
let pendingFocus: string | null = null;
const focusSubs = new Set<(good: string) => void>();
export function focusStock(good: string): void {
  if (focusSubs.size) focusSubs.forEach(f => f(good));
  else pendingFocus = good;
}

const isForge = (c: Choice): boolean => c.cmd.t === 'open' && c.cmd.screen === 'forge';

export function Stock({ s, cs, send, act }: ScreenProps) {
  // read here, cleared in the effect below (React's strict mode runs this initializer twice)
  const [focus, setFocus] = useState<{ good: string; n: number } | null>(() => (pendingFocus ? { good: pendingFocus, n: 0 } : null));
  // D-0426 item 5: a loose relic opens the Relics tab, so a new one is placed from here at once (unless a good was asked for)
  const [tab, setTab] = useState<Tab>(() => (!focus && s.roster.relics.some(r => !r.slot) ? 'Relics' : 'Goods'));
  useEffect(() => {
    const on = (good: string): void => { setTab('Goods'); setFocus(f => ({ good, n: (f?.n ?? 0) + 1 })); };
    pendingFocus = null;
    focusSubs.add(on);
    return () => { focusSubs.delete(on); };
  }, []);
  useEffect(() => { // after App's scroll to the top of a new screen
    if (!focus) return;
    const t = setTimeout(() => document.querySelector(`[data-testid="stock-good"][data-good="${CSS.escape(focus.good)}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80);
    return () => clearTimeout(t);
  }, [focus]);
  const n: Record<Tab, number> = { Goods: Object.values(s.stock).filter(x => x > 0.05).length, Relics: s.roster.relics.length, Materials: s.roster.materials.length };
  const forge = cs.find(isForge);
  const ICON: Record<Tab, string> = { Goods: '📦', Relics: '🏺', Materials: '🪨' };
  let body: ReactNode;
  if (tab === 'Goods') body = <Goods s={s} focus={focus?.good ?? null} />;
  else if (tab === 'Relics') body = <Relics s={s} cs={cs} send={send} />;
  else body = <Materials s={s} act={act} />;
  return (
    <section className="screen st-screen">
      <ScreenHead title="Stock" cs={cs} send={send}
        right={<>
          <Tabs items={(['Goods', 'Relics', 'Materials'] as const).map(t => ({ key: t, icon: ICON[t], label: t, count: n[t] }))} value={tab} onChange={k => setTab(k as Tab)} />
          {tab === 'Materials' && forge && <IconBtn icon="⚒" tip={['Forge', forge.label]} c={forge} send={send} />}
          <MoreMenu cs={cs} send={send} handled={['placeRelic']} skip={forge ? [forge.id] : []} testid="stock-more" />
        </>} />
      {body}
    </section>
  );
}

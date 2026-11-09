// Stock (D-0308, D-0320; ui-language.md): an icon warehouse in three Tabs. Goods: a tile per good (a big icon, the stock, a ▲/▼
// arrow, a weeks pip only when low, red under two weeks) grouped under the building that makes it (madeAt: its picture and name
// once); made, used, after and the buildings that use it in the tip. Relics: inventory cards (the Type, Craftsmanship stars, quality
// icon chips, trait chips with their effect in the tip, a footer of where it sits); a loose relic glows and shows its best fitting
// slots (slotFits) as thumbnails with fit and gain Chips, each the listed place or swap choice (D-0426 item 5). Materials: the same
// cards (the level found at in the tip) and ⚒ Forge when that choice is listed. The left bar's Goods rows open it lit on a good
// (`focusStock`, D-0484). Numbers are the engine's: stockView, previewWeek, slotFits, slotFit, equipText.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Choice, GameState, Material, Relic, RelicSlotRef } from '../../engine/types';
import { BUILDINGS, GOODS, LEDGER, NEED_BUILDING } from '../../engine/data';
import { RATION_GOOD, TYPE_GLYPH, equipText, previewWeek, slotFit, slotFits, slotName, slotWants, stockView, traitText, type GoodLine, type SlotFit } from '../../engine/index';
import { buildingImg, cap, goodIcon } from '../look';
import { StarRow, starNum } from '../icons';
import { Chip, CountUp, IconBtn, Popover, PortraitCard, ScreenHead, Tabs, num, tip, type TipLines } from '../kit';
import { MaterialChips, QChip, Rest, sameSlot } from './parts';
import type { ScreenProps } from './props';
import './stock.css';

type Send = ScreenProps['send'];
type Tab = 'Goods' | 'Relics' | 'Materials';

// ------------------------------------------------------------ Goods

/** The built buildings that draw on a good (the ledger's recipes, toggles, Prestige items and need items), and the ration it is. */
function usersOf(s: GameState, good: string): string[] {
  const uses = (b: string): boolean =>
    Object.values(GOODS).some(x => x.sources.some(src => src.building === b && src.recipes.some(r => r.includes(good))))
    || !!BUILDINGS[b]?.upgrades.some(u => u.kind === 'toggle' && u.consumes.includes(good))
    || !!LEDGER.prestige[b]?.some(i => i.goods.includes(good))
    || Object.entries(NEED_BUILDING).some(([n, nb]) => nb === b && (LEDGER.needs[n] ?? LEDGER.dreads[n] ?? []).some(i => i.goods.includes(good)));
  const rations = Object.entries(RATION_GOOD).filter(([, g]) => g === good).map(([n]) => `${n} ration`);
  return [...rations, ...Object.keys(s.base.buildings).filter(uses)];
}

/** A building's small picture at its current step (step 1 while unbuilt); its initial while the file is missing. */
function BuildingThumb({ s, name, size = 'sm' }: { s: GameState; name: string; size?: 'sm' | 'md' }) {
  const src = buildingImg(name, s.base.buildings[name]?.tier ?? 1), [bad, setBad] = useState('');
  return (
    <span className={`st-thumb ${size}`} aria-hidden="true">
      {bad === src ? <span className="st-thini">{name[0]}</span> : <img src={src} alt="" draggable={false} onError={() => setBad(src)} />}
    </span>
  );
}

function GoodTile({ s, g, lit }: { s: GameState; g: GoodLine; lit: boolean }) {
  const weeks = g.weeks ?? 0, red = g.low && weeks < 2, users = usersOf(s, g.good);
  const arrow = g.net > 0.05 ? '▲' : g.net < -0.05 ? '▼' : '';
  const lines: TipLines = [
    cap(g.good),
    `stock ${num(g.stock)}`,
    (g.made || g.used) ? `made ${num(g.made)} · used ${num(g.used)} · after ${num(g.after)}` : null,
    users.length ? `used by ${users.join(', ')}` : null,
    g.low ? (g.stock <= 1e-9 ? 'out' : `lasts ${weeks} wk at this week's use`) : null,
  ];
  return (
    <div className={`st-good${g.low ? ' low' : ''}${red ? ' red' : ''}${lit ? ' lit' : ''}`} data-testid="stock-good" data-good={g.good} tabIndex={0} {...tip(lines)}>
      <span className="st-gic" aria-hidden="true">{goodIcon(g.good)}</span>
      <span className="st-gn"><CountUp n={g.stock} float={false} />{arrow && <span className={`st-arr ${arrow === '▲' ? 'up' : 'down'}`} aria-hidden="true">{arrow}</span>}</span>
      {g.low && <span className="st-wk" aria-hidden="true">{weeks} wk</span>}
    </div>
  );
}

function Goods({ s, goods, focus }: { s: GameState; goods: GoodLine[]; focus: string | null }) {
  if (!goods.length) return <p className="st-empty">📦 Empty: Jobs fill it</p>;
  const groups = new Map<string, GoodLine[]>();
  for (const g of goods) groups.set(g.madeAt, [...(groups.get(g.madeAt) ?? []), g]);
  return (
    <div className="st-groups">
      {[...groups].map(([at, gs]) => {
        const bs = at.split(', ').filter(b => BUILDINGS[b]);
        return (
          <section key={at} className="st-group" data-testid="stock-group">
            <header className="st-ghead" {...tip([at, bs.length ? 'makes these goods' : 'from quests and the Market'])}>
              {bs.length ? bs.map(b => <BuildingThumb key={b} s={s} name={b} />) : <span className="st-thumb sm st-thic" aria-hidden="true">🎁</span>}
              <span className="st-gname">{at === 'drops, Market' ? 'Drops, Market' : at}</span>
            </header>
            <div className="st-tiles">{gs.map(g => <GoodTile key={g.good} s={s} g={g} lit={focus === g.good} />)}</div>
          </section>
        );
      })}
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

/** The big picture of a relic or a Material: its icon, with the relic's Type as a round corner token. */
function ItemPic({ icon, type, lines }: { icon: string; type?: string; lines: TipLines }) {
  return (
    <span className="st-pic" role="img" {...tip(lines)}>
      <span className="st-picic" aria-hidden="true">{icon}</span>
      {type && <span className="st-type" aria-hidden="true">{TYPE_GLYPH[type] ?? '🏺'}</span>}
    </span>
  );
}

/** A relic trait as a chip, its effect in the tip (traitText's words, "slot score" read as fit). */
function TraitChip({ t }: { t: Relic['traits'][number] }) {
  const eff = /\((.*)\)$/.exec(traitText(t))?.[1]?.replace(/slot score/g, 'fit') ?? '';
  return <Chip size="sm" icon="✨" text={t} tip={[t, eff]} />;
}

/** One fitting slot of a loose relic: its picture, the fit and the gain over the relic there now; it sends the place or swap choice. */
function FitThumb({ s, f, c, send, done }: { s: GameState; f: SlotFit; c: Choice; send: Send; done?: () => void }) {
  const lines = [f.name, f.effect, f.cur ? `swaps out ${f.cur.name}` : 'empty slot', f.score != null ? `fit ${num(f.score)}${f.cur && f.gain != null ? `, ${f.gain >= 0 ? '+' : ''}${num(f.gain)} over now` : ''}` : null];
  return (
    <button type="button" className="st-fit" data-testid="fit-slot" {...tip(lines)} onClick={() => { done?.(); send(c); }}>
      <SlotThumb s={s} slot={f.slot} />
      {f.score != null && <Chip size="sm" icon="🎯" n={f.score} />}
      {f.cur && f.gain != null && f.gain !== 0 && <Chip size="sm" delta={f.gain} />}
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
  if (!fits.length) return <span className="st-nofit" {...tip(['No open slot takes it', `a ${r.type} slot opens with Research`])}>🚫</span>;
  const more = fits.slice(FIT_SHOWN);
  return (
    <div className="st-fits">
      {fits.slice(0, FIT_SHOWN).map(({ f, c }) => <FitThumb key={c.id} s={s} f={f} c={c} send={send} />)}
      {more.length > 0 && <span ref={at}><IconBtn icon={`+${more.length}`} size="sm" tip={['More slots', `${more.length} more fit`]} onClick={() => setOpen(o => !o)} />
        <Popover anchor={at} open={open} onClose={() => setOpen(false)} title="Place" testid="fit-more">
          <div className="st-fits">{more.map(({ f, c }) => <FitThumb key={c.id} s={s} f={f} c={c} send={send} done={() => setOpen(false)} />)}</div>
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
        <ItemPic icon="🏺" type={r.type} lines={[r.name, `${TYPE_GLYPH[r.type] ?? ''} ${r.type}`, `Craftsmanship ${starNum(r.craftsmanship)}`, r.text]} />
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
  if (!rs.length) return <p className="st-empty">🏺 None yet: forge one at the Smithy</p>;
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

function Materials({ s }: { s: GameState }) {
  return s.roster.materials.length
    ? <div className="st-cards">{s.roster.materials.map(g => <MaterialItem key={g.id} g={g} />)}</div>
    : <p className="st-empty">🪨 None yet: quests drop them</p>;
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

export function Stock({ s, cs, send }: ScreenProps) {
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
  const goods = stockView(s, previewWeek(s)).goods;
  const n: Record<Tab, number> = { Goods: Object.values(s.stock).filter(x => x > 0.05).length, Relics: s.roster.relics.length, Materials: s.roster.materials.length };
  const forge = cs.find(isForge);
  const ICON: Record<Tab, string> = { Goods: '📦', Relics: '🏺', Materials: '🪨' };
  let body: ReactNode;
  if (tab === 'Goods') body = <Goods s={s} goods={goods} focus={focus?.good ?? null} />;
  else if (tab === 'Relics') body = <Relics s={s} cs={cs} send={send} />;
  else body = <Materials s={s} />;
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

// Stock (D-0308, D-0320; ui-language.md): the warehouse in two Tabs. Goods (D-0740, the goods breakdown): a card per good with its
// icon, name and stock (the key number), every line of its week in the open (green made, red used: who and how, D-0637), what went
// without for want of it, and the net a week with how long the stock lasts; running out or short first, then the goods moving, then
// the idle stock folded under one "Nothing made or used". Relics: inventory cards (the Type, the star, quality icon chips, a footer
// of who holds it), read only (D-1179: every relic action is on the Relic menu; a loose relic links there once the Reliquary stands,
// else says what opens it). The left bar's Goods rows open it lit on a good (`focusStock`, D-0484). Numbers are the engine's:
// goodsBreakdown, previewWeek, relicFor.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Choice, GameState, Relic } from '../../engine/types';
import { BUILDINGS } from '../../engine/data';
import { TYPE_GLYPH, flowFig, goodsBreakdown, holderOf, previewWeek, relicFor, relicMenuOpen, relicMenuState, type GoodsCard } from '../../engine/index';
import { buildingImg, cap, goodIcon } from '../look';
import { GoodIcon } from '../GoodIcon';
import { TypeIcon } from '../TypeIcon';
import { StarRow, ValueChip, starNum } from '../icons';
import { Chip, CountUp, IconBtn, Popover, PortraitCard, ScreenHead, Tabs, num, tip, type TipLines } from '../kit';
import { QChip, Rest, walkToRelics } from './parts';
import type { ScreenProps } from './props';
import './stock.css';

type Send = ScreenProps['send'];
type Tab = 'Goods' | 'Relics';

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

/** The big picture of a relic: its Type picture (D-0589). */
function ItemPic({ icon, lines }: { icon: ReactNode; lines: TipLines }) {
  return (
    <span className="st-pic" role="img" {...tip(lines)}>
      {typeof icon === 'string' ? <span className="st-picic" aria-hidden="true">{icon}</span> : icon}
    </span>
  );
}


function RelicItem({ s, r, toMenu }: { s: GameState; r: Relic; toMenu?: () => void }) {
  const u = holderOf(s, r), f = u ? relicFor(s, u, r) : null;
  return (
    <article className={`st-card${r.holder ? '' : ' loose'}`} data-testid="relic-card">
      <div className="st-top">
        <ItemPic icon={<TypeIcon type={r.type} className="st-picic" />} lines={[r.name, `${TYPE_GLYPH[r.type] ?? ''} ${r.type}${r.subtype ? ` (${r.subtype})` : ''}`, `Star ${starNum(r.star)}: its rarity`, r.text]} />
        <div className="st-id">
          <span className="st-name">{r.name}</span>
          <StarRow n={r.star} size="md" tip={[`Star ${starNum(r.star)}`, 'its rarity']} focus />
        </div>
      </div>
      {r.qualities.length > 0 && <div className="st-chips">
        <ValueChip value={r.value} />
        {r.qualities.map((q, i) => <QChip key={i} q={q} />)}
      </div>}
      <footer className="st-foot">
        {u && f
          ? <span className="st-where" data-testid="relic-where"><PortraitCard m={u} size="xs" level={false} name={false} tip={[]} /><span className="st-fname">{u.name}</span>
            <Chip size="sm" icon="⚡" n={f.power} tip={['Power', `${f.power}`, f.effect]} />
            {f.wrong && <span className="st-wrong">Wrong Type: half effect</span>}{f.works && <span className="st-works">works from week {f.works}</span>}</span>
          : toMenu ? <button type="button" className="btn small go" data-testid="relic-to-menu" onClick={toMenu}>🏺 Give it on the Relic menu ▸</button>
            : <span className="st-nofit note small" data-testid="relic-nofit">{relicMenuState(s).state}</span>}
      </footer>
    </article>
  );
}

function Relics({ s, cs, act }: { s: GameState; cs: Choice[]; act: ScreenProps['act'] }) {
  const rs = [...s.roster.relics].sort((a, b) => (a.holder ? 1 : 0) - (b.holder ? 1 : 0)); // the loose ones first
  if (!rs.length) return <p className="st-empty">🏺 None yet: quests drop relic Unknowns now and then</p>;
  const toMenu = relicMenuOpen(s) ? () => walkToRelics(cs, act) : undefined;
  return <div className="st-cards">{rs.map(r => <RelicItem key={r.id} s={s} r={r} toMenu={toMenu} />)}</div>;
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

export function Stock({ s, cs, send, act }: ScreenProps) {
  // read here, cleared in the effect below (React's strict mode runs this initializer twice)
  const [focus, setFocus] = useState<{ good: string; n: number } | null>(() => (pendingFocus ? { good: pendingFocus, n: 0 } : null));
  const [tab, setTab] = useState<Tab>('Goods'); // D-1179: relics are given on the Relic menu, so the Stock opens on its goods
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
  const n: Record<Tab, number> = { Goods: Object.values(s.stock).filter(x => x > 0.05).length, Relics: s.roster.relics.length };
  const ICON: Record<Tab, string> = { Goods: '📦', Relics: '🏺' };
  const body: ReactNode = tab === 'Goods' ? <Goods s={s} focus={focus?.good ?? null} /> : <Relics s={s} cs={cs} act={act} />;
  return (
    <section className="screen st-screen">
      <ScreenHead title="Stock" cs={cs} send={send}
        right={<>
          <Tabs items={(['Goods', 'Relics'] as const).map(t => ({ key: t, icon: ICON[t], label: t, count: n[t] }))} value={tab} onChange={k => setTab(k as Tab)} />
          <MoreMenu cs={cs} send={send} handled={[]} testid="stock-more" />
        </>} />
      {body}
    </section>
  );
}

// D-1103 point 1419 (the designer: "goods should be clickable into a goods detail screen where you can see where its produced and used"):
// a good's card over any screen, as the unit card (unitcard.tsx): what makes it (each building, built or not, and what each recipe takes),
// what uses it (recipes, need and dread items, battle items) and its week (the Stock's lines). The engine view is goodInfo. Opened by a
// press on a goods panel row, a click on a good's icon outside a button, or a right-click on any good's icon; a good on the card opens its own.

import { useCallback, useMemo, useState, type ReactNode } from 'react';
import type { GameState } from '../engine/types';
import { NEED_GLYPH, flowFig, goodInfo, needName, type GoodInfo } from '../engine/index';
import { buildingImg, cap } from './look';
import { GoodCardContext, GoodIcon, type GoodCardApi } from './GoodIcon';
import { Modal, num, tip } from './kit';
import './goodcard.css';


function Bld({ name, built }: { name: string; built: boolean }) {
  const [bad, setBad] = useState(false), src = buildingImg(name, 1);
  return (
    <span className={`gc-bld${built ? '' : ' shut'}`} {...tip([name, built ? 'built' : 'not built yet'])}>
      {bad ? <span className="gc-bpic none" aria-hidden="true" /> : <img className="gc-bpic" src={src} alt="" draggable={false} onError={() => setBad(true)} />}
      <b>{name}</b>{!built && <span className="gc-lock" aria-label="not built">🔒</span>}
    </span>
  );
}
const Goods = ({ gs }: { gs: string[] }) => <span className="gc-goods">{gs.map((g, i) => <span key={g} className="gc-g">{i > 0 && <i>+</i>}<GoodIcon good={g} /><span>{cap(g)}</span></span>)}</span>;

function GoodDetail({ s, i, toStock }: { s: GameState; i: GoodInfo; toStock?: (() => void) | null }) {
  const recipes = i.users.filter(u => u.kind === 'recipe'), needs = i.users.filter(u => u.kind === 'need'), items = i.users.filter(u => u.kind === 'item'), toggles = i.users.filter(u => u.kind === 'toggle');
  const w = i.week;
  return (
    <div className="gc" data-testid="good-card" data-good={i.good}>
      <header className="gc-head">
        <span className="gc-pic"><GoodIcon good={i.good} /></span>
        <span className="gc-id"><b className="gc-name">{cap(i.good)}</b><span className="gc-sub">Tier {i.tier}{i.raw ? ' · raw' : ''} · worth {num(i.value)} WP</span></span>
        <span className="gc-stock" {...tip(['In stock', num(i.stock)])}><b>{num(i.stock)}</b><span>in stock</span></span>
        {toStock && <button type="button" className="btn small" data-testid="good-card-stock" onClick={toStock}>📦 Stock ▸</button>}
      </header>
      <section className="gc-sec" data-testid="good-made">
        <h4>🔨 Made at</h4>
        {i.makers.length ? <ul>{i.makers.map(m => (
          <li key={m.building}><Bld name={m.building} built={m.built} />
            <span className="gc-how">{m.gathered || !m.inputs.length ? 'gathered, from nothing' : <>from {m.inputs.map((r, k) => <span key={k}>{k > 0 && <em> or </em>}<Goods gs={r} /></span>)}</>}</span></li>
        ))}</ul> : <p className="gc-none">Not made: it comes from quests, the Market or contracts.</p>}
      </section>
      <section className="gc-sec" data-testid="good-used">
        <h4>📤 Used by</h4>
        {!i.users.length && <p className="gc-none">Nothing uses it: sell it, or keep it for a request.</p>}
        {recipes.length > 0 && <><h5>To make</h5><ul>{recipes.map((u, k) => (
          <li key={k}><span className="gc-g gc-out"><GoodIcon good={u.makes!} /><span>{cap(u.makes!)}</span></span><span className="gc-how">at</span><Bld name={u.building!} built={u.had} /></li>
        ))}</ul></>}
        {needs.length > 0 && <><h5>Needs</h5><ul>{needs.map((u, k) => (
          <li key={k} className={u.had ? '' : 'shut'}><span className="gc-need" aria-hidden="true">{NEED_GLYPH[u.need!] ?? '•'}</span><b>{u.label}</b><span className="gc-how">{needName(u.need!)}, at the {u.building}{u.had ? '' : ' (not had yet)'}</span></li>
        ))}</ul></>}
        {toggles.length > 0 && <><h5>Toggles</h5><ul>{toggles.map((u, k) => (
          <li key={k} className={u.had ? '' : 'shut'}><span className="gc-need" aria-hidden="true">⚙️</span><b>{u.label}</b><span className="gc-how">switched on at</span><Bld name={u.building!} built={u.had} /></li>
        ))}</ul></>}{/* D-1103 point 1430 */}
        {items.length > 0 && <><h5>Battle items</h5><ul>{items.map((u, k) => (
          <li key={k} className={u.had ? '' : 'shut'}><span className="gc-need" aria-hidden="true">⚔</span><b>{u.label}</b><span className="gc-how">packed for a quest, from the Arsenal{u.had ? '' : ' (locked)'}</span></li>
        ))}</ul></>}
      </section>
      {w && (w.made.length + w.used.length + w.short.length > 0) && <section className="gc-sec" data-testid="good-week">
        <h4>📅 This week</h4>
        <ul>{[...w.made, ...w.used].map((l, k) => <li key={k} className={l.amount > 0 ? 'up' : 'down'}><b className="gc-amt">{flowFig(l.amount)}</b><b>{l.who}</b><span className="gc-how">{l.how}</span></li>)}</ul>
        {w.short.map((l, k) => <p key={k} className="gc-short">⚠ {l.short} ({l.who})</p>)}
        <p className={`gc-net${w.net < -0.005 ? ' down' : w.net > 0.005 ? ' up' : ''}`}>{w.netText}</p>
      </section>}
    </div>
  );
}

/** The good card's host, around the game's screens (App.tsx), as UnitCardHost. */
export function GoodCardHost({ s, children }: { s: GameState; children?: ReactNode }) {
  const [open, setOpen] = useState<{ good: string; toStock?: ((good: string) => void) | null } | null>(null);
  const api = useMemo<GoodCardApi>(() => ({ openGood: (good, toStock) => setOpen({ good, toStock }) }), []);
  const close = useCallback(() => setOpen(null), []);
  const info = useMemo(() => (open ? goodInfo(s, open.good) : null), [s, open]);
  return (
    <GoodCardContext.Provider value={api}>
      {children}
      <Modal open={!!info} onClose={close} title={info ? cap(info.good) : ''} icon="📦" testid="good-popup">
        {info && <GoodDetail s={s} i={info} toStock={open?.toStock ? () => { const f = open.toStock!, g = open.good; close(); f(g); } : null} />}
      </Modal>
    </GoodCardContext.Provider>
  );
}

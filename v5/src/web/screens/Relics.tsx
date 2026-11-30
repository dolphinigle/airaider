// D-1179 (D-1103 points 700-704), D-1182 (point 722: "do amke the relic ui gameified and good to use"): the Relic menu as a game screen.
// Top, the company: every unit that can hold a relic (the mercs, the thralls from the Reliquary's tier 2) as a portrait with its relic
// socket under the face: the relic it holds (its subtype picture with a small Type badge, E-0417; stars, ⚡ power, a green ring on the
// right Type, an orange dashed one and "½" on the wrong Type, an hourglass "wk N" while it waits for next week) or, empty, the silhouette
// of the Type it wants. Below, the shelf: every relic as a tile (big subtype picture with its Type badge, star row, Value coins, quality icons with their names, Made by), filtered by Type
// chips and sorted (best for the picked unit / by star / by value). Picking a unit (its listed rpu choice) lights the tiles that fit it
// (green the right Type, orange dashed the wrong one at half), writes each tile's ⚡ power and its change against the unit's relic now
// (⚡ +2.3) and lights the quality icons that land; Give / Swap in is on the tile (rgv). Dragging a tile onto a socket gives it (the
// screen walks the listed rpu then rgv choices, and back); while a tile is dragged every socket shows that relic's change on its unit.
// With no unit picked a tile carries Sell (rsl) and ♻️ Sacrifice (rmt: into the Reliquary's material slot from its tier 2; a tile also
// drops on that slot), and its best unit. A give pops the socket. D-1181: Made by with the crafter's face, the lore (the AI's); D-1182:
// ♻️ marks what carried from the material, and the slot writes what may carry. Every number is the engine's; none is hover-only.

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import type { Choice, GameEvent, GameState, Merc, Quality, Relic, Ticket } from '../../engine/types';
import { RELIC_TYPES } from '../../engine/data';
import { P, TYPE_GLYPH, carryText, choices, craftPlan, materialOpen, relicFor, relicHolders, relicMenuState, relicOf, relicsFor, reliquaryMaterial, thrallRelicsOpen, ticketCarryText } from '../../engine/index';
import { TypeIcon } from '../TypeIcon';
import { LeanChips, StarRow, ValueChip, starNum } from '../icons';
import { ChoiceBtn, Face } from '../ui';
import { byId, subtypeImg } from '../look';
import { Chip, PortraitCard, ScreenHead, tip } from '../kit';
import { QChip, unitOf } from './parts';
import { sfx } from '../sound';
import type { ScreenProps } from './props';
import './relics.css';

type Send = ScreenProps['send'];
type RelicFor = ReturnType<typeof relicFor>; // the engine's RelicFor (roster/relics.ts; not re-exported by the index)
type Sort = 'best' | 'star' | 'value';
const idn = (id: string): string => id.replace(/^\D+/, '');
const num = (cs: Choice[], prefix: string, id: string): Choice | undefined => cs.find(c => c.id === `${prefix}${idn(id)}`);
const one = (x: number): string => `${Math.round(x * 10) / 10}`;
const signed = (x: number): string => (x > 0.05 ? `+${one(x)}` : x < -0.05 ? `−${one(-x)}` : '±0');
/** The power a unit's own relic gives it now (0 with none). */
const ownPower = (s: GameState, u: Merc): number => { const r = relicOf(s, u.id); return r ? relicFor(s, u, r).power : 0; };
const sameQ = (a: Quality | undefined, b: Quality): boolean => !!a && a.group === b.group && a.value === b.value && a.star === b.star;

/** A drag of a relic tile (pointer events on the window, as the tray's drag: a press moved past 6 px; a release over a socket drops). */
interface RelicDrag { relic: string; over: string | null }
function dropAt(x: number, y: number): { kind: 'unit'; unit: string } | { kind: 'mat' } | null {
  for (const e of document.elementsFromPoint(x, y) as HTMLElement[]) {
    const el = e.closest<HTMLElement>('[data-rdrop]');
    if (el) return el.dataset.rdrop === 'mat' ? { kind: 'mat' } : { kind: 'unit', unit: el.dataset.u ?? '' };
    if (e.closest('.k-layer')) break;
  }
  return null;
}
const dropKey = (d: ReturnType<typeof dropAt>): string | null => (!d ? null : d.kind === 'mat' ? 'mat' : `u:${d.unit}`);

/** A relic's picture (E-0417): its subtype's, with its Type's icon as a small badge in the corner (the Type decides the fit); a subtype
 *  with no picture draws its Type's, with no badge. */
function RelicPic({ r, className }: { r: Relic; className: string }) {
  return <span className="rl-pic"><TypeIcon type={r.type} subtype={r.subtype} className={className} />{subtypeImg(r.subtype, r.type).startsWith('img/relics/sub/') && <TypeIcon type={r.type} className="rl-tbadge" />}</span>;
}

/** One unit: its portrait (a press picks it), name, and its relic socket; while a relic is dragged, that relic's change on it. */
function UnitSocket({ s, u, picked, drag, hot, pop, onPick }: { s: GameState; u: Merc; picked: boolean; drag: Relic | null; hot: boolean; pop: boolean; onPick: () => void }) {
  const r = relicOf(s, u.id), f = r ? relicFor(s, u, r) : null;
  const d = drag && drag.holder !== u.id ? relicFor(s, u, drag) : null, gain = d ? d.power - (f?.power ?? 0) : 0;
  const cls = ['rl-u', picked && 'on', d && (d.wrong ? 'drop-wrong' : 'drop-fit'), hot && d && 'over', pop && 'pop'].filter(Boolean).join(' ');
  return (
    <div className={cls} data-testid="relic-unit-slot" data-rdrop="unit" data-u={u.id}>
      <button type="button" className="rl-ubtn" data-testid="relic-unit" onClick={onPick} aria-pressed={picked} {...tip([u.name, `wants ${u.relicType}`, picked ? 'press again for every unit' : 'press to see every relic sorted for this unit'])}>
        <PortraitCard m={u} size="sm" level={false} name={false} tip={[]} />
        <b className="rl-uname">{u.name}</b>
      </button>
      <div className={`rl-sock${f ? (f.wrong ? ' wrong' : ' fit') : ' none'}`} data-testid="relic-socket">
        {r && f ? <>
          <RelicPic r={r} className="rl-sockic" />
          <span className="rl-sockinfo"><StarRow n={r.star} size="xs" tip={false} /><b className="rl-pow">⚡{f.power}</b></span>
          {f.wrong && <span className="rl-half" data-testid="relic-half">½</span>}
          {f.works && <span className="rl-wait" data-testid="relic-works">⏳ wk {f.works}</span>}
        </> : <>
          <TypeIcon type={u.relicType} className="rl-sockic ghost" />
          <span className="rl-sockinfo none">empty</span>
        </>}
      </div>
      <span className="rl-want"><TypeIcon type={u.relicType} className="rl-wic" />wants <b>{u.relicType}</b></span>
      {r && <span className="rl-hname" data-testid="relic-held-name">{r.name}</span>}
      {d && <span className={`rl-delta${gain > 0.05 ? ' up' : gain < -0.05 ? ' down' : ''}`} data-testid="relic-drop-delta">⚡ {signed(gain)}{d.wrong ? ' · ½' : ''}</span>}
    </div>
  );
}

/** D-1181: "Made by" with the crafter's face; D-1182: the material it came from (♻️). */
function MadeBy({ s, r }: { s: GameState; r: Relic }) {
  if (!r.made) return null;
  const who = unitOf(s, r.made.by);
  return (
    <p className="rl-made" data-testid="relic-made">
      <span className="rl-maker">{who ? <Face m={who} /> : <span className="rl-gone" aria-hidden="true">🕯️</span>}Made by <b>{r.made.name}</b></span>
      {r.made.material && <span className="rl-mat" data-testid="relic-material">♻️ from <b>{r.made.material.name}</b>{r.made.carried?.shrink ? ` (value −${Math.round(r.made.carried.shrink * 100)}%)` : ''}</span>}
    </p>
  );
}

/** One quality on a tile: its icon and stars, its name written (no hover-only facts); lit when it lands on the picked unit; ♻️ when it came from the material. */
function QualityPip({ q, lands, carried }: { q: Quality; lands: boolean | null; carried: boolean }) {
  return (
    <span className={`rl-q${lands === true ? ' hit' : lands === false ? ' miss' : ''}`} data-testid={lands ? 'relic-q-hit' : 'relic-q'}>
      <QChip q={q} hit={lands === true} /><span className="rl-qn">{q.value}</span>{carried && <span className="rl-carried" aria-label="from the material">♻️</span>}
    </span>
  );
}

/**
 * A relic on the shelf: its Type picture big, name, stars, Value, qualities; with a unit picked its ⚡ power and change and the fit glow,
 * else its best unit. Draggable onto a socket. `children` are its buttons.
 */
function RelicTile({ s, r, f, best, own, matNow, dragging, grab, children }: {
  s: GameState; r: Relic; f: RelicFor | null; best: { u: Merc; power: number } | null; own: number; matNow: boolean; dragging: boolean;
  grab: (e: ReactPointerEvent) => void; children?: ReactNode;
}) {
  const c = r.made?.carried, gain = f ? f.power - own : 0;
  const cls = ['rl-tile', f && (f.wrong ? 'wrong' : 'fit'), matNow && 'mat', dragging && 'lifted'].filter(Boolean).join(' ');
  return (
    <article className={cls} data-testid="relic-offer" data-relic={r.id} onPointerDown={grab}>
      <div className="rl-art">
        <RelicPic r={r} className="rl-artic" />
        {f?.wrong && <span className="rl-half big" data-testid="relic-wrong">½</span>}
      </div>
      <div className="rl-tinfo">
        <b className="rl-name">{r.name}</b>
        <span className="rl-type">{TYPE_GLYPH[r.type] ?? ''} {r.type}{r.subtype ? ` · ${r.subtype}` : ''}</span>
        <span className="rl-stars"><StarRow n={r.star} size="sm" tip={[`Star ${starNum(r.star)}`, 'its rarity']} /><ValueChip value={r.value} /></span>
      </div>
      {f ? <div className="rl-key" data-testid="relic-power"><b>⚡{f.power}</b><span className={`rl-gain${gain > 0.05 ? ' up' : gain < -0.05 ? ' down' : ''}`} data-testid="relic-gain">{signed(gain)}</span></div>
        : best && <div className="rl-key best" data-testid="relic-best"><Face m={best.u} /><b>⚡{best.power}</b></div>}
      <div className="rl-qs">{r.qualities.map((q, i) => <QualityPip key={i} q={q} lands={f ? f.lands[i]! : null} carried={sameQ(c?.quality, q)} />)}</div>
      {f && (f.wrong ? <p className="rl-fitline wrong">Wrong Type: half effect</p> : <p className="rl-fitline fit">✓ Right Type</p>)}
      {f && <p className="rl-effect" data-testid="relic-effect">{f.effect}</p>}
      {!f && best && <p className="rl-effect note">best on {best.u.name}{best.u.relicType === r.type ? ' (wants it)' : ''}</p>}
      <MadeBy s={s} r={r} />
      {r.made && r.text && <p className="rl-lore" data-testid="relic-lore">{r.text}</p>}
      {(f?.holder || (!f && r.holder)) && <p className="rl-heldby note small">held by {(f?.holder ?? unitOf(s, r.holder!))?.name}{f?.works ? ` · ⏳ works from week ${f.works}` : ''}</p>}
      {matNow && <p className="rl-matnow" data-testid="relic-is-material">♻️ In the material slot</p>}
      {children && <div className="rl-btns" onPointerDown={e => e.stopPropagation()}>{children}</div>}
    </article>
  );
}

/** The Reliquary's material slot (D-1181, its tier 2): a socket a stock tile drops on; what may carry (D-1182). */
function MaterialSlot({ s, cs, send, drag }: { s: GameState; cs: Choice[]; send: Send; drag: Relic | null }) {
  const mat = reliquaryMaterial(s), plan = craftPlan(s), keep = byId(cs, 'rmtx');
  if (!materialOpen(s)) return <div className="rl-matslot off" data-testid="relic-material-slot"><span className="rl-matsock">♻️</span><span className="note">Material slot: opens at the Reliquary&apos;s tier {P.relic.materialTier}.</span></div>;
  const can = !!drag && !drag.holder;
  return (
    <div className={`rl-matslot${can ? ' drop-fit' : ''}`} data-testid="relic-material-slot" data-rdrop="mat">
      <span className={`rl-matsock${mat ? ' full' : ''}`}>{mat ? <RelicPic r={mat} className="rl-sockic" /> : '♻️'}</span>
      <span className="rl-matinfo">
        <b>Reliquary material</b>
        {mat ? <><span className="rl-matname">{mat.name} <StarRow n={mat.star} size="xs" tip={false} /> <ValueChip value={mat.value} /></span>
          {plan.carry && <span className="rl-carryline" data-testid="material-carry">{carryText(plan.carry)}; it is gone at End week if the Artisan works.</span>}</>
          : <span className="note small">Empty. Drop a stock relic here (or press ♻️ Sacrifice): the Reliquary&apos;s next relic takes its value, and maybe a quality or its Type.</span>}
      </span>
      {mat && keep && <span onPointerDown={e => e.stopPropagation()}><ChoiceBtn c={keep} send={send} kind="small">Keep it</ChoiceBtn></span>}
    </div>
  );
}

/** A relic Unknown: its star, its leans, what may carry from a material, and Reveal. */
function UnknownTile({ t, c, send }: { t: Ticket; c?: Choice; send: Send }) {
  const carry = ticketCarryText(t);
  return (
    <article className="rl-tile unknown" data-testid="relic-ticket">
      <div className="rl-art"><TypeIcon className="rl-artic ghost" /><span className="rl-qmark">?</span></div>
      <div className="rl-tinfo"><b className="rl-name">{t.text}</b><span className="rl-stars"><StarRow n={t.star} size="sm" tip={false} /></span></div>
      <div className="rl-qs"><LeanChips leans={t.leans ?? []} /></div>
      {carry && <p className="rl-carryline">♻️ {carry}</p>}
      <div className="rl-btns"><ChoiceBtn c={c} send={send} kind="small go" why="Not listed now">Reveal</ChoiceBtn></div>
    </article>
  );
}

export function Relics({ s, cs, send, act, toast }: ScreenProps) {
  const st = relicMenuState(s), units = relicHolders(s), picked = units.find(u => u.id === s.screen.id) ?? null;
  const held = s.roster.relics.filter(r => r.holder).length;
  const [type, setType] = useState<string | null>(null), [sort, setSort] = useState<Sort>('best');
  const [drag, setDrag] = useState<RelicDrag | null>(null), [pop, setPop] = useState<{ unit: string; n: number } | null>(null);
  const ghost = useRef<HTMLDivElement | null>(null), pos = useRef({ x: 0, y: 0 }), live = useRef(s); live.current = s;
  useEffect(() => { if (!pop) return; const t = setTimeout(() => setPop(null), 900); return () => clearTimeout(t); }, [pop]);

  /** Walk listed choices from the live state (each found by id after the last step), as the tray's drop walks a door. */
  const walk = (ids: string[]): GameEvent[] | null => {
    let g = live.current, out: GameEvent[] | null = [];
    for (const id of ids) {
      const c = choices(g).find(x => x.id === id);
      if (!c) return null;
      const r = act(c.cmd);
      if (!r) return null;
      g = r.state; live.current = g; out = r.events; // the next walk reads the state this one left (no render in between)
    }
    return out;
  };
  const back = (): void => { walk(['rpux']); if (picked) walk([`rpu${idn(picked.id)}`]); };
  /** Give a relic to a unit: its rgv on the picked unit; another unit: pick it, give, and back to where the screen was. */
  const giveTo = (relic: string, unit: string): void => {
    const g = live.current, r = g.roster.relics.find(x => x.id === relic);
    if (!r || r.holder === unit) return;
    let ev: GameEvent[] | null;
    if (picked?.id === unit) ev = walk([`rgv${idn(relic)}`]);
    else { ev = walk([...(picked ? ['rpux'] : []), `rpu${idn(unit)}`, `rgv${idn(relic)}`]); back(); }
    if (ev) { sfx('drop'); toast(ev); setPop({ unit, n: Date.now() }); } else toast([{ t: 'error', text: 'That relic cannot be given now.' }]);
  };
  /** Sacrifice a stock relic into the material slot (rmt, listed with no unit picked). */
  const sacrifice = (relic: string): void => {
    const ev = walk([...(picked ? ['rpux'] : []), `rmt${idn(relic)}`]);
    if (picked) walk([`rpu${idn(picked.id)}`]);
    if (ev) { sfx('drop'); toast(ev); } else toast([{ t: 'error', text: 'Only a stock relic can be the material (the slot opens at the Reliquary\'s tier 2).' }]);
  };
  const pick = (u: Merc): void => {
    const c = picked?.id === u.id ? byId(cs, 'rpux') : num(cs, 'rpu', u.id);
    if (c) { send(c); return; }
    walk(['rpux', `rpu${idn(u.id)}`]);
  };

  const grab = (relic: string) => (e: ReactPointerEvent): void => {
    if (e.button !== 0) return;
    if (e.pointerType === 'mouse') e.preventDefault(); // no text selection while dragging
    const id = e.pointerId, x0 = e.clientX, y0 = e.clientY;
    let moving = false;
    const move = (ev: PointerEvent): void => {
      if (ev.pointerId !== id) return;
      if (!moving && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      if (!moving) { moving = true; sfx('pick-up'); }
      pos.current = { x: ev.clientX, y: ev.clientY };
      if (ghost.current) ghost.current.style.transform = `translate(${ev.clientX}px, ${ev.clientY}px)`;
      setDrag({ relic, over: dropKey(dropAt(ev.clientX, ev.clientY)) });
    };
    const end = (ev: PointerEvent): void => {
      if (ev.pointerId !== id) return;
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      setDrag(null);
      if (!moving) return; // a press: the buttons on the tile take it
      const swallow = (c: MouseEvent): void => { c.stopPropagation(); c.preventDefault(); };
      window.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 350);
      const at = ev.type === 'pointerup' ? dropAt(ev.clientX, ev.clientY) : null;
      if (at?.kind === 'unit') giveTo(relic, at.unit);
      else if (at?.kind === 'mat') sacrifice(relic);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  };

  const dragRelic = drag ? s.roster.relics.find(r => r.id === drag.relic) ?? null : null;
  const own = picked ? relicOf(s, picked.id) : undefined, ownPow = picked ? ownPower(s, picked) : 0, mat = reliquaryMaterial(s);
  // the shelf: with a unit picked every relic it does not hold (the engine's order: best first), else the stock
  const shelf = useMemo(() => {
    const rows = picked ? relicsFor(s, picked).map(f => ({ r: f.relic, f })) : s.roster.relics.filter(r => !r.holder).map(r => ({ r, f: null as RelicFor | null }));
    const shown = rows.filter(x => !type || x.r.type === type);
    if (sort === 'star' || (!picked && sort === 'best')) shown.sort((a, b) => b.r.star - a.r.star || b.r.value - a.r.value);
    else if (sort === 'value') shown.sort((a, b) => b.r.value - a.r.value || b.r.star - a.r.star);
    return shown;
  }, [s, picked, type, sort]);
  const bestOf = (r: Relic): { u: Merc; power: number } | null => {
    let b: { u: Merc; power: number } | null = null;
    for (const u of units) { const p = relicFor(s, u, r).power; if (!b || p > b.power) b = { u, power: p }; }
    return b;
  };
  const pool = picked ? relicsFor(s, picked).map(f => f.relic) : s.roster.relics.filter(r => !r.holder);
  const counts = RELIC_TYPES.map(t => [t, pool.filter(r => r.type === t).length] as const).filter(([, n]) => n > 0);
  const tickets = s.roster.tickets.filter(t => t.kind === 'relic');

  return (
    <section className={`screen rl-screen${drag ? ' dragging' : ''}`} data-testid="relics-screen">
      <ScreenHead title="Relics" icon="🏺" cs={cs} send={send} right={<Chip icon="🏺" n={`${held}/${units.length}`} text="held" tip={['Relics held', `${held} of ${units.length} units hold one`]} />} />
      <p className="note" data-testid="relic-menu-state">{st.state}</p>
      {st.open && <>
        <div className="rl-company" data-testid="relic-units">
          {units.map(u => <UnitSocket key={u.id} s={s} u={u} picked={u.id === picked?.id} drag={dragRelic} hot={drag?.over === `u:${u.id}`} pop={pop?.unit === u.id} onPick={() => pick(u)} />)}
          {!thrallRelicsOpen(s) && s.roster.thralls.length > 0 && <p className="note small rl-thrallnote">⛓ Thralls hold relics from the Reliquary&apos;s tier 2.</p>}
        </div>

        {picked ? <div className="rl-picked" data-testid="relic-picked">
          <Face m={picked} />
          <span className="rl-pickedtx">Relics for <b>{picked.name}</b> · wants <TypeIcon type={picked.relicType} className="rl-wic" /><b>{picked.relicType}</b> · now ⚡<b>{ownPow}</b>{own ? ` (${own.name})` : ' (no relic)'} · a relic given works from week {s.week + 1}</span>
          <span className="rl-pickedbtns">
            {own && <ChoiceBtn c={num(cs, 'rtk', own.id)} send={send} kind="small" why="Not listed now">Take off</ChoiceBtn>}
            <ChoiceBtn c={byId(cs, 'rpux')} send={send} kind="small">Every unit</ChoiceBtn>
          </span>
        </div> : <p className="note rl-hint">Drag a relic onto a unit&apos;s socket to give it, or press a unit to see every relic sorted for it.</p>}

        <div className="rl-bar">
          <span className="rl-chips" role="group" aria-label="Filter by Type">
            <button type="button" className={`rl-fchip${!type ? ' on' : ''}`} data-testid="relic-filter-all" onClick={() => setType(null)}>All <b>{pool.length}</b></button>
            {counts.map(([t, n]) => <button key={t} type="button" className={`rl-fchip${type === t ? ' on' : ''}`} data-testid="relic-filter" onClick={() => setType(type === t ? null : t)}><TypeIcon type={t} className="rl-fic" />{t} <b>{n}</b></button>)}
          </span>
          <span className="rl-sort" role="group" aria-label="Sort">
            {picked && <button type="button" className={`rl-fchip${sort === 'best' ? ' on' : ''}`} data-testid="relic-sort-best" onClick={() => setSort('best')}>⚡ Best for {picked.name.split(' ')[0]}</button>}
            <button type="button" className={`rl-fchip${sort === 'star' || (!picked && sort === 'best') ? ' on' : ''}`} data-testid="relic-sort-star" onClick={() => setSort('star')}>★ Star</button>
            <button type="button" className={`rl-fchip${sort === 'value' ? ' on' : ''}`} data-testid="relic-sort-value" onClick={() => setSort('value')}>🪙 Value</button>
          </span>
        </div>

        <div className="rl-shelf" data-testid={picked ? 'relic-offers' : 'relic-stock'}>
          {shelf.map(({ r, f }) => {
            const isMat = mat?.id === r.id, sell = num(cs, 'rsl', r.id), sac = num(cs, 'rmt', r.id), give = picked ? num(cs, 'rgv', r.id) : undefined;
            const price = (sell?.preview as { gold?: number } | undefined)?.gold;
            return (
              <RelicTile key={r.id} s={s} r={r} f={f} best={picked ? null : bestOf(r)} own={ownPow} matNow={isMat} dragging={drag?.relic === r.id} grab={grab(r.id)}>
                {give && <ChoiceBtn c={give} send={send} kind="small go" why="Not listed now">{own ? 'Swap in' : 'Give'}</ChoiceBtn>}
                {!picked && sac && <ChoiceBtn c={sac} send={send} kind="small">♻️ Sacrifice</ChoiceBtn>}
                {!picked && isMat && <ChoiceBtn c={byId(cs, 'rmtx')} send={send} kind="small">Keep it</ChoiceBtn>}
                {!picked && <ChoiceBtn c={sell} send={send} kind="small" why="Not listed now">Sell 🪙{price ?? ''}</ChoiceBtn>}
              </RelicTile>
            );
          })}
          {!shelf.length && <p className="note">{picked ? 'No other relic: quests, the ladder and the Reliquary bring relic Unknowns.' : pool.length ? 'No relic of that Type.' : 'Every relic is held.'}</p>}
        </div>

        {!picked && <div className="rl-lower">
          <MaterialSlot s={s} cs={cs} send={send} drag={dragRelic} />
          {tickets.length > 0 && <div className="rl-unknowns"><h4 className="rl-h">Relic Unknowns</h4><div className="rl-shelf">{tickets.map(t => <UnknownTile key={t.id} t={t} c={num(cs, 'rid', t.id)} send={send} />)}</div></div>}
        </div>}
      </>}
      {dragRelic && <div className="dragghost rl-ghost" ref={ghost} style={{ transform: `translate(${pos.current.x}px, ${pos.current.y}px)` }} aria-hidden><TypeIcon type={dragRelic.type} subtype={dragRelic.subtype} className="rl-artic" /></div>}
    </section>
  );
}

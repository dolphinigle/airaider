// D-0549: the production building's tiles on its card (the approved mock, docs/mocks/production-tiles): "Hands on the Field" drawn as a
// gapless fenced grid (each tile its top view with the crop icon as a corner chip, the faces of the workers whose work fills it, an away
// worker as a ghost on idle tiles, greyed unbought land and the dashed next tile to buy in place), and the read-only production summary
// (crop cards; tap one for its make-until target). Not-done tiles keep their colour: a border, a badge and a caption bar. Display only:
// every number is tileView's (engine/week/views.ts); a press sends the free `paint` command, the listed tb choice or `makeUntil`.

import { useState, type ReactNode } from 'react';
import type { BuildingState, Choice, GameState } from '../../engine/types';
import { AUTO_NODE, RESOURCE_GLYPH, autoNodeCost, autoNodeReady, autoOn, buildingFlows, previewWeek, stockView, tileView, tileWaste, type TileCell, type TileGood, type TileView } from '../../engine/index';
import { goodBg, goodImg, mercImg, mercPlay, tileImg } from '../look';
import { Frames } from '../ui';
import { GoodIcon } from '../GoodIcon';
import { Chip, Gauge, Panel, Popover, Stepper, num, tip } from '../kit';
import type { ScreenProps } from './props';
import './tiles.css';

type Send = ScreenProps['send'];
const cap1 = (g: string): string => g.charAt(0).toUpperCase() + g.slice(1);
const pct = (x: number): string => `${Math.round(x * 100)}%`;
const allUnits = (s: GameState) => [...s.roster.mercs, ...s.roster.thralls];

/** A tile's look: the state class (border, caption tint) and its background picture or the good's emoji on a flat tile. */
function cellClass(c: TileCell): string {
  return `tl ${c.state}${c.why ? ` w-${c.why}` : ''}${c.needs?.length ? ' input' : ''}`;
}
function Face({ s, id, ghost }: { s: GameState; id: string; ghost?: boolean }) {
  const m = allUnits(s).find(u => u.id === id), src = mercImg(m, 'face'), work = !ghost ? mercPlay(m, 'work') : null;
  // D-0565 art: a worker stands on the tile playing its work loop (D-0572); an away worker stays a ghost face
  if (work) return <span className="tl-worker" {...tip([m?.name ?? id, 'Works this tile'])}><Frames play={work} alt={m?.name ?? id} fx={m} /></span>;
  return <span className={`tl-face${ghost ? ' ghost' : ''}`} {...tip([m?.name ?? id, ghost ? 'Away this week: this tile idles' : 'Works this tile'])}>
    {src ? <img src={src} alt="" draggable={false} /> : <span>{(m?.name ?? '?').slice(0, 1)}</span>}
  </span>;
}

function Tile({ s, b, c, v, auto, onPick }: { s: GameState; b: BuildingState; c: TileCell; v: TileView; auto: boolean; onPick: (el: HTMLElement) => void }) {
  // E-0441: a recipe tile shows its own recipe's picture (its tile key), a single-recipe one its good's
  const key = c.state === 'empty' ? 'empty' : c.why === 'winter' ? (tileImg(b.name, 'winter') ? 'winter' : c.key ?? c.good!) : c.key ?? c.good!;
  // the top view where the building has one; else the good's icon on its ground (an empty tile: the empty-plot icon)
  const top = tileImg(b.name, key), flat = !top ? goodImg(c.good ?? 'empty') : null;
  const shade = c.state === 'part' || c.state === 'target' || c.state === 'idle'; // designer: "no hands" greys like a part-worked tile's unworked part
  const ghost = c.state === 'idle' && v.away[0];
  const look = top ? { backgroundImage: `url(${top})` } : { backgroundImage: `url(${flat})`, backgroundColor: c.good ? goodBg(c.good) : undefined };
  return (
    <button type="button" className={`${cellClass(c)}${top ? '' : ' flat'}`} data-testid="tile" data-state={c.state} style={look}
      {...tip([...c.tip, c.workers.length ? `work: ${c.workers.map(id => allUnits(s).find(u => u.id === id)?.name ?? id).join(', ')}` : null, auto ? 'On Auto: the planner paints it (switch to Manual to paint)' : 'Tap to paint'])} onClick={e => onPick(e.currentTarget)}>
      {!c.good && <span className="tl-plus" aria-hidden="true">+</span>}
      {shade && <span className="tl-shade" style={{ width: pct(1 - c.share) }} />}
      {top && c.good && <span className="tl-chip" style={{ background: goodBg(c.good) }}><GoodIcon good={c.good} /></span>}
      {shade && c.state !== 'idle' && <span className="tl-pct">{pct(c.share)}</span>}
      <span className="tl-num">{c.index + 1}</span>
      {c.gate && v.skill && <span className="tl-gate" {...tip([`Needs ${v.skill} ${c.gate}`])}>{v.skill} {c.gate}</span>}
      {c.state === 'idle' && <span className="tl-badge" aria-hidden="true">💤</span>}
      {(c.state === 'target' || (c.state === 'skip' && c.why === 'target')) && <span className="tl-badge ok" aria-hidden="true">✓</span>}
      {c.state === 'skip' && c.why === 'winter' && <span className="tl-badge" aria-hidden="true">❄️</span>}
      {(c.needs?.length || c.why === 'locked' || c.why === 'skill') ? <span className="tl-badge" aria-hidden="true">⚠️</span> : null}
      {(c.workers.length > 0 || ghost) && <span className="tl-faces">{c.workers.map(id => <Face key={id} s={s} id={id} />)}{ghost && <Face s={s} id={v.away[0]!} ghost />}</span>}
      {/* D-1103 point 632: an out-of-inputs caption draws the inputs' pictures (the engine's caption keeps the emoji for the text UI) */}
      {c.caption && <span className="tl-cap">{c.state === 'part' && c.needs?.length ? <>⚠ Out of {c.needs.map(g => <GoodIcon key={g} good={g} />)}</> : c.caption}</span>}
      {c.share > 0 && <span className="tl-gauge"><i style={{ width: pct(c.share) }} /></span>}
    </button>
  );
}

/** Manual / Auto (D-0549): Auto is a paid Research unlock; before it, the tab is locked and its tip names the unlock and its price. */
function Mode({ s, b, cs, send }: { s: GameState; b: BuildingState; cs: Choice[]; send: Send }) {
  const ta = cs.find(c => c.cmd.t === 'tileMode'), on = autoOn(s, b);
  if (!s.base.autoTiles) {
    const lock = [AUTO_NODE, `A Research unlock: ${autoNodeCost().gold} gold, no Prestige`, autoNodeReady(s) ? 'Ready to buy in Research' : 'Opens once a gatherer or workshop reaches its second step', 'Auto makes the lowest stock first until its target'];
    return <span className="k-tabs tl-mode" data-testid="tile-mode"><button type="button" className="k-tab on" aria-pressed="true">Manual</button>
      <button type="button" className="k-tab tl-lock" aria-disabled="true" data-testid="tile-auto-lock" {...tip(lock)}>🔒 Auto</button></span>;
  }
  return (
    <span className="k-tabs tl-mode" data-testid="tile-mode">
      <button type="button" className={`k-tab${on ? '' : ' on'}`} aria-pressed={!on} onClick={() => on && ta && send(ta)} {...tip(['Manual', 'You paint each tile'])}>Manual</button>
      <button type="button" className={`k-tab${on ? ' on' : ''}`} aria-pressed={on} onClick={() => !on && ta && send(ta)} {...tip(['Auto', 'Paints the tiles itself: the lowest stock first until its target'])}>Auto</button>
    </span>
  );
}

/** The tile picker: the building's recipe tiles (D-0871: one a recipe, "oil ← fish"; icon, name, a full tile's units) and Clear. */
function Picker({ b, v, at, tile, onClose, send }: { b: BuildingState; v: TileView; at: HTMLElement | null; tile: number; onClose: () => void; send: Send }) {
  const paint = (key: string | null, label?: string): void => { onClose(); send({ id: 'paint', label: `Paint tile ${tile + 1} ${label ?? 'empty'}`, cmd: { t: 'paint', building: b.name, tile, good: key } }); };
  return (
    <Popover anchor={at} open={!!at} onClose={onClose} title={`Tile ${tile + 1}`} testid="tile-picker">
      <div className="tl-picks">
        {v.picks.map(g => {
          return (
            <button key={g.key} type="button" className={`tl-pick${b.tiles[tile] === g.key ? ' on' : ''}`} onClick={() => paint(g.key, g.label)} data-testid="tile-pick" data-key={g.key}
              {...tip([cap1(g.label), g.ratio ?? 'made from nothing', g.inputs.length ? `in stock: ${g.inputs.map(x => `${x.good} ${num(x.have)}`).join(', ')}` : null])}>
              {/* E-0441: a recipe's row shows its own tile picture (the cow, the goat), a single-recipe good its icon */}
              {g.key.includes('/') && tileImg(b.name, g.key)?.includes('--')
                ? <span className="tl-pic tl-ptile" style={{ backgroundImage: `url(${tileImg(b.name, g.key)})` }} aria-hidden="true" />
                : <span className="tl-pic" style={{ background: goodBg(g.good) }}><GoodIcon good={g.good} /></span>}
              <span className="tl-pname">{cap1(g.label)}{g.gateText && <small className={`tl-pgate${g.met ? '' : ' no'}`}>{g.met ? g.gateText : `Needs ${g.gateText} · best here ${v.best}`}</small>}</span>
              <Chip size="sm" icon={<GoodIcon good={g.good} />} n={`+${num(g.perTile)}`} tip={[cap1(g.label), `a full tile makes ${num(g.perTile)} a week`]} />
            </button>
          );
        })}
        <button type="button" className="tl-pick" onClick={() => paint(null)}><span className="tl-pic" aria-hidden="true">✖</span><span className="tl-pname">Clear tile</span></button>
      </div>
    </Popover>
  );
}

/**
 * D-1103 point 1119 (the designer: "next to the hands on the field, add something very similar to the goods bar, but just for that
 * building. so we know if we need to swap tiles around"): beside the tiles, the goods bar's rows for this building's goods: what it
 * makes (every good its tiles may hold) and what it draws: icon, stock, this week's change for the whole company, ⛔ out / ⚠ short;
 * the names, what is made and used here, and how long the stock lasts in each row's tip.
 */
function BuildingGoods({ s, b, v }: { s: GameState; b: BuildingState; v: TileView }) {
  const lines = new Map(stockView(s, previewWeek(s)).goods.map(x => [x.good, x])), here = new Map(buildingFlows(s, b.name).map(x => [x.good, x]));
  const goods = [...new Set([...v.goods.map(g => g.good), ...[...here.values()].filter(x => x.used > 0.005 || x.short).map(x => x.good)])];
  if (!goods.length) return null;
  return (
    <div className="tl-goods" data-testid="building-goods">
      {goods.map(g => {
        const x = lines.get(g), h = here.get(g), stock = x?.stock ?? s.stock[g] ?? 0, out = (!!x?.low || stock <= 1e-9) && stock <= 1e-9 && (x?.used ?? 0) > 0, short = !!x?.notEnough && stock > 1e-9, net = x?.net ?? 0;
        const input = !v.goods.some(t => t.good === g);
        return (
          <div key={g} className={`tl-gl${out ? ' out' : short ? ' short' : ''}${input ? ' in' : ''}`} data-testid="building-good" data-good={g}
            {...tip([g.charAt(0).toUpperCase() + g.slice(1), input ? 'an input this building draws' : 'made here', h && h.made > 0.005 && `made here +${num(h.made)}`, h && h.used > 0.005 && `used here −${num(h.used)}`,
              `${num(stock)} in stock`, `this week ${Math.abs(net) < 0.05 ? '0' : (net > 0 ? '+' : '−') + num(Math.abs(net))} (the whole company)`, x?.weeks != null && `lasts ${x.weeks} wk`, out && 'out', short && 'not enough this week', h?.short && h.short])}>
            <span className="tl-gic" aria-hidden="true"><GoodIcon good={g} /></span>
            <b className="tl-gn">{num(stock)}</b>
            <span className={`tl-gd${net > 0.05 ? ' up' : net < -0.05 ? ' down' : ''}`}>{Math.abs(net) < 0.05 ? '' : `${net > 0 ? '▲' : '▼'}${num(Math.abs(net))}`}</span>
            <span className="tl-gm">{out ? '⛔' : short ? '⚠' : ''}</span>
          </div>
        );
      })}
    </div>
  );
}

/** `cols` fixes the grid's columns, `side` replaces the goods rows beside it and `under` sits below the grid (the Embassy: its favour rows and rules, Embassy.tsx). */
export function TileGrid({ s, b, cs, send, cols: fixed, side, under }: { s: GameState; b: BuildingState; cs: Choice[]; send: Send; cols?: number; side?: ReactNode; under?: ReactNode }) {
  const v = tileView(s, b.name), [at, setAt] = useState<{ el: HTMLElement; i: number } | null>(null);
  if (!v) return null;
  const waste = tileWaste(s, b.name), ghosts = waste?.need ?? 0; // D-1154: the work past its tiles, said at the tiles' head with the buy next to it; point 1153: that many ghost tiles
  const auto = autoOn(s, b), n = v.cells.length, slots = n + Math.max(1, ghosts), cols = fixed ?? (slots > 12 ? 8 : 6), total = Math.ceil(slots / cols) * cols, buy = cs.find(c => c.cmd.t === 'buyTile');
  const map = (
    <div className="tl-map" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, maxWidth: `${cols * 118}px` }}>
      {v.cells.map(c => <Tile key={c.index} s={s} b={b} c={c} v={v} auto={auto} onPick={el => !auto && setAt({ el, i: c.index })} />)}
      <button type="button" className={`tl-land buy${ghosts ? ' ghost' : ''}`} data-testid="tile-buy" disabled={!buy} onClick={() => buy && send(buy)}
        {...tip(['Buy a tile', `${v.price} gold; it starts as ${v.next ?? 'empty'}`, ghosts ? `${ghosts} more tile${ghosts === 1 ? '' : 's'} would use all the work${waste!.skips.length ? ' (or repaint the tiles that skip)' : ''}` : null, 'Each tile costs more than the last', buy ? null : `short of gold (have ${s.gold})`])}>
        <span className="tl-buyplus">+ Tile</span>
        <Chip size="sm" icon={RESOURCE_GLYPH.gold} n={v.price} short={!buy} />
      </button>
      {/* D-1103 point 1153 (the designer: "if a workplace needs more tiles, it should show a "ghost" of the amount of tiles you need to purchase"):
          the buy is the first ghost; the rest stand where the further tiles would go */}
      {Array.from({ length: Math.max(0, ghosts - 1) }, (_, i) => <span key={`g${i}`} className="tl-land ghost" data-testid="tile-ghost" {...tip(['A tile needed', `the work needs ${ghosts} more tile${ghosts === 1 ? '' : 's'}`, 'buy them with + Tile'])}><span>needed</span></span>)}
      {Array.from({ length: total - n - Math.max(1, ghosts) }, (_, i) => <span key={i} className="tl-land" aria-hidden="true" />)}
    </div>
  );
  return (
    <Panel className="tl-panel" testid="tiles" title="Hands on the field" icon="⚒️"
      right={<>
        <Chip size="sm" icon={RESOURCE_GLYPH.work} n={`${num(v.used)} / ${n}`} tip={['Work on the tiles', `${num(v.used)} of the workers' ${num(v.raw)} fills ${n} tiles`, 'One tile takes one work a week, in grid order']} />
        <Mode s={s} b={b} cs={cs} send={send} />
      </>}>
      {waste && <p className="tl-need" data-testid="tile-need-line"><span>⚠ {waste.text}</span>
        <button type="button" className="btn sm" data-testid="tile-need-buy" disabled={!buy} onClick={() => buy && send(buy)}
          {...tip(['Buy a tile', `${v.price} gold; it starts as ${v.next ?? 'empty'}`, buy ? null : `short of gold (have ${s.gold})`])}>+ Tile {v.price} g</button></p>}
      <div className="tl-row">
      {under ? <div className="tl-left">{map}{under}</div> : map}
      {side === undefined ? <BuildingGoods s={s} b={b} v={v} /> : side}
      </div>
      {v.warns.length > 0 && <p className="tl-warn" data-testid="tile-warn">{v.warns.join(' · ')}</p>}
      {at && <Picker b={b} v={v} at={at.el} tile={at.i} onClose={() => setAt(null)} send={send} />}
    </Panel>
  );
}

/** One crop card: its icon, tiles, the tiles' state pips, this week's units, the inputs it eats, stock against target; tap to set the target. */
function CropCard({ s, b, g, v, cs, send }: { s: GameState; b: BuildingState; g: TileGood; v: TileView; cs: Choice[]; send: Send }) {
  const [open, setOpen] = useState(false);
  const mine = v.cells.filter(c => c.good === g.good);
  const up = cs.find(c => c.cmd.t === 'makeUntil' && c.cmd.good === g.good && c.cmd.n != null);
  const set = (n: number): void => { if (n >= 0) send({ id: 'makeUntil', label: `Make ${g.good} until ${n}`, cmd: { t: 'makeUntil', building: b.name, good: g.good, n } }); };
  const down: Choice | undefined = g.target != null && g.target > 0 ? { id: 'makeUntil', label: `Make ${g.good} until ${Math.max(0, g.target - 5)}`, cmd: { t: 'makeUntil', building: b.name, good: g.good, n: Math.max(0, g.target - 5) } } : undefined;
  return (
    <div className={`tl-card${g.tiles ? '' : ' zero'}`} data-testid="crop-card" data-good={g.good}>
      <button type="button" className="tl-chead" onClick={() => setOpen(o => !o)} {...tip([cap1(g.good), `${g.tiles} tile${g.tiles === 1 ? '' : 's'}`, `target ${g.target ?? 'none'}`, 'Tap to set its make-until target'])}>
        <span className="tl-pic" style={{ background: goodBg(g.good) }}><GoodIcon good={g.good} /></span>
        <span className="tl-cname"><b>{cap1(g.good)}</b><small>×{g.tiles} tile{g.tiles === 1 ? '' : 's'}</small></span>
      </button>
      <span className="tl-pips">{mine.length ? mine.map(c => <span key={c.index} className={`tl-pip ${c.state}`} style={{ ['--f' as string]: c.share }} {...tip(c.tip)} />) : <small className="tl-none">no tiles</small>}</span>
      <span className="tl-units"><b>{g.units > 0.004 ? `+${num(g.units)}` : '0'}</b> <small>/ wk</small></span>
      {/* the designer, 2026-11-15: a converting building says its ratio, in the open; and what one full tile makes */}
      {g.picks.length > 1
        ? g.picks.map(k => <small key={k.key} className="tl-ratio" data-testid="crop-ratio">{k.ratio} · {num(k.perTile)} a full tile · ×{k.tiles}</small>)
        : <small className="tl-ratio" data-testid="crop-ratio">{g.ratio ? `${g.ratio} · ` : ''}{num(g.perTile)} a full tile</small>}
      {g.inputs.length > 0 && <span className="tl-eats"><small>eats</small>{g.inputs.map(x => <Chip key={x.good} size="sm" icon={<GoodIcon good={x.good} />} n={x.have} short={x.have < 0.05} tip={[x.good, `${num(x.have)} in stock`]} />)}</span>}
      <Gauge size="sm" tone="ok" value={g.stock} max={Math.max(1, g.stock, g.target ?? 0) * 1.15} target={g.target ?? undefined} tip={[g.good, `stock ${num(g.stock)}`, g.target != null ? `make until ${g.target}` : 'no target']} />
      <small className="tl-stock">{num(g.stock)} / {g.target ?? '–'}</small>
      {open && <span className="tl-target"><Stepper value={g.target ?? '–'} minusC={down} plusC={up} send={send} onEdit={set} tip={['Make until', g.target != null ? `${g.target}` : 'no target', 'Tap the number to type one']} /><small>make until</small></span>}
    </div>
  );
}

export function CropCards({ s, b, cs, send }: { s: GameState; b: BuildingState; cs: Choice[]; send: Send }) {
  const v = tileView(s, b.name);
  if (!v) return null;
  const total = v.goods.reduce((a, g) => a + g.units, 0);
  return (
    <Panel className="tl-sum" testid="crop-cards" title="This week's production" right={<Chip size="sm" n={`+${num(total)}`} text="/ wk" tip={['Made this week', ...v.goods.filter(g => g.units > 0.004).map(g => `${g.icon} ${g.good} +${num(g.units)}`)]} />}>
      <div className="tl-cards">{v.goods.map(g => <CropCard key={g.good} s={s} b={b} g={g} v={v} cs={cs} send={send} />)}</div>
    </Panel>
  );
}

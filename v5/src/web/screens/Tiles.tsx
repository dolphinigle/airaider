// D-0549: the production building's tiles on its card (the approved mock, docs/mocks/production-tiles): "Hands on the Field" drawn as a
// gapless fenced grid (each tile its top view with the crop icon as a corner chip, the faces of the workers whose work fills it, an away
// worker as a ghost on idle tiles, greyed unbought land and the dashed next tile to buy in place), and the read-only production summary
// (crop cards; tap one for its make-until target). Not-done tiles keep their colour: a border, a badge and a caption bar. Display only:
// every number is tileView's (engine/week/views.ts); a press sends the free `paint` command, the listed tb choice or `makeUntil`.

import { useState, type ReactNode } from 'react';
import type { BuildingState, Choice, GameState } from '../../engine/types';
import { AUTO_NODE, AUTO_WHAT, RESOURCE_GLYPH, autoLevel, autoNodeCost, autoNodeName, autoNodeReady, autoOn, stallUnlock, stepName, buildingFlows, previewWeek, stockView, tileView, tileWaste, type TileCell, type TileGood, type TilePick, type TileView } from '../../engine/index';
import { GOODS } from '../../engine/data';
import { factionOfGood, goodBg, goodImg, mercImg, mercPlay, tileImg } from '../look';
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
  const fac = c.good ? factionOfGood(c.good) : undefined; // D-1103 point 1261: an Embassy tile framed in its faction's main colour
  const look = top ? { backgroundImage: `url(${top})` } : { backgroundImage: `url(${flat})`, backgroundColor: c.good ? goodBg(c.good) : undefined };
  return (
    <button type="button" className={`${cellClass(c)}${top ? '' : ' flat'}`} data-testid="tile" data-state={c.state} style={look}
      {...tip([...c.tip, c.workers.length ? `work: ${c.workers.map(id => allUnits(s).find(u => u.id === id)?.name ?? id).join(', ')}` : null, auto ? 'On Auto: the planner paints it (switch to Manual to paint)' : 'Tap to paint'])} onClick={e => onPick(e.currentTarget)}>
      {!c.good && <span className="tl-plus" aria-hidden="true">+</span>}
      {fac && <span className="tl-fac" style={{ borderColor: fac.colors.main }} aria-hidden="true" />}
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

/** D-1103 point 1224: the building's next own Auto tiles upgrade: its buy (the listed at<n> choice) with its price on the face, or locked with its gate. */
function AutoBuy({ s, b, cs, send }: { s: GameState; b: BuildingState; cs: Choice[]; send: Send }) {
  const lv = autoLevel(b) + 1;
  if (lv > 2) return null;
  const c = cs.find(x => x.cmd.t === 'autoTiles'), cost = autoNodeCost(lv), tier = cost.tier, open = autoNodeReady(b, lv);
  const why = !open ? `Opens at ${stepName(b.name, tier)} (step ${tier})` : c ? null : `Short of gold (have ${s.gold})`;
  return (
    <button type="button" className={`btn sm tl-abuy${c ? '' : ' lock'}`} disabled={!c} data-testid="auto-buy" data-level={lv} onClick={() => c && send(c)}
      {...tip([autoNodeName(lv), `${cost.gold} gold, this building only`, `Unlocks ${AUTO_WHAT[lv - 1]}`, why])}>
      {c ? '🤖' : '🔒'} {autoNodeName(lv)} · {cost.gold} g{open ? '' : ` · step ${tier}`}
    </button>
  );
}

/** Manual / Auto (D-0549; D-1103 point 1224: once the building's own Auto tiles is bought; before it, the tab is locked). */
function Mode({ s, b, cs, send }: { s: GameState; b: BuildingState; cs: Choice[]; send: Send }) {
  const ta = cs.find(c => c.cmd.t === 'tileMode'), on = autoOn(s, b);
  if (autoLevel(b) < 1) {
    return <span className="k-tabs tl-mode" data-testid="tile-mode"><button type="button" className="k-tab on" aria-pressed="true">Manual</button>
      <button type="button" className="k-tab tl-lock" aria-disabled="true" data-testid="tile-auto-lock" {...tip([AUTO_NODE, `Buy ${AUTO_NODE} for this building first (beside its goods)`, `Unlocks ${AUTO_WHAT[0]}`])}>🔒 Auto</button></span>;
  }
  return (
    <span className="k-tabs tl-mode" data-testid="tile-mode">
      <button type="button" className={`k-tab${on ? '' : ' on'}`} aria-pressed={!on} onClick={() => on && ta && send(ta)} {...tip(['Manual', 'You paint each tile'])}>Manual</button>
      <button type="button" className={`k-tab${on ? ' on' : ''}`} aria-pressed={on} onClick={() => !on && ta && send(ta)} {...tip(['Auto', 'Paints the checked recipe tiles itself: the lowest stock first until its target'])}>🤖 Auto</button>
    </span>
  );
}

/** The tile picker: the building's recipe tiles (D-0871: one a recipe, "oil ← fish"; icon, name, a full tile's units) and Clear. */
function Picker({ s, b, v, at, tile, onClose, send }: { s: GameState; b: BuildingState; v: TileView; at: HTMLElement | null; tile: number; onClose: () => void; send: Send }) {
  const paint = (key: string | null, label?: string): void => { onClose(); send({ id: 'paint', label: `Paint tile ${tile + 1} ${label ?? 'empty'}`, cmd: { t: 'paint', building: b.name, tile, good: key } }); };
  return (
    <Popover anchor={at} open={!!at} onClose={onClose} title={`Tile ${tile + 1}`} testid="tile-picker">
      <div className="tl-picks">
        {v.picks.map(g => {
          const un = stallUnlock(s, g.good); // point 1299: a tile that would open a Market good says so
          return (
            <button key={g.key} type="button" className={`tl-pick${b.tiles[tile] === g.key ? ' on' : ''}`} onClick={() => paint(g.key, g.label)} data-testid="tile-pick" data-key={g.key}
              {...tip([cap1(g.label), g.ratio ?? 'made from nothing', g.inputs.length ? `in stock: ${g.inputs.map(x => `${x.good} ${num(x.have)}`).join(', ')}` : null, un?.text])}>
              {/* E-0441: a recipe's row shows its own tile picture (the cow, the goat), a single-recipe good its icon */}
              {g.key.includes('/') && tileImg(b.name, g.key)?.includes('--')
                ? <span className="tl-pic tl-ptile" style={{ backgroundImage: `url(${tileImg(b.name, g.key)})` }} aria-hidden="true" />
                : <span className="tl-pic" style={{ background: goodBg(g.good) }}><GoodIcon good={g.good} /></span>}
              <span className="tl-pname">{cap1(g.label)}{g.gateText && <small className={`tl-pgate${g.met ? '' : ' no'}`}>{g.met ? g.gateText : `Needs ${g.gateText} · best here ${v.best}`}</small>}{un && <small className={`tl-pmk${un.now ? '' : ' later'}`} data-testid="tile-pick-market">🏪 {un.now ? 'new at the Market' : `Market tier ${GOODS[g.good]?.tier ?? ''}`}</small>}</span>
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
 * D-1103 point 1222 (the designer: "on farm, i may want to toggle certain goods off. or have a lower limit"): each good made here also
 * carries its Auto switch and its make-until limit. Before the research the switches are locked (the limits still stop Manual tiles);
 * on Manual the switches wait for Auto.
 */
function BuildingGoods({ s, b, v, cs, send }: { s: GameState; b: BuildingState; v: TileView; cs: Choice[]; send: Send }) {
  const lines = new Map(stockView(s, previewWeek(s)).goods.map(x => [x.good, x])), here = new Map(buildingFlows(s, b.name).map(x => [x.good, x]));
  const goods = [...new Set([...v.goods.map(g => g.good), ...[...here.values()].filter(x => x.used > 0.005 || x.short).map(x => x.good)])];
  if (!goods.length) return null;
  const on = autoOn(s, b), lv = autoLevel(b);
  const note = lv < 1 ? null : `${on ? '🤖 Auto paints the checked tiles, the lowest stock after a week of use first' : '🤖 The checks work once the tiles are on Auto'}${lv >= 2 ? '; below its lower limit a good goes first, the higher priority first' : ''}`;
  return (
    <div className={`tl-goods${on ? ' live' : ''} lv${lv}`} data-testid="building-goods">
      {note && <small className="tl-anote" data-testid="auto-note">{note}</small>}
      {lv >= 1 && <span className="tl-gl tl-acols" aria-hidden="true"><span>Stock</span><span>Auto</span>{lv >= 2 && <><span>Lower limit</span><span>Priority</span></>}</span>}
      {goods.map(g => {
        const x = lines.get(g), h = here.get(g), stock = x?.stock ?? s.stock[g] ?? 0, out = (!!x?.low || stock <= 1e-9) && stock <= 1e-9 && (x?.used ?? 0) > 0, short = !!x?.notEnough && stock > 1e-9, net = x?.net ?? 0;
        const made = v.goods.find(t => t.good === g), input = !made, off = !!made && lv >= 1 && made.picks.every(k => !k.on);
        return (
          <div key={g} className={`tl-gl${out ? ' out' : short ? ' short' : ''}${input ? ' in' : ''}${off ? ' off' : ''}`} data-testid="building-good" data-good={g}
            {...tip([g.charAt(0).toUpperCase() + g.slice(1), input ? 'an input this building draws' : 'made here', h && h.made > 0.005 && `made here +${num(h.made)}`, h && h.used > 0.005 && `used here −${num(h.used)}`,
              `${num(stock)} in stock`, `this week ${Math.abs(net) < 0.05 ? '0' : (net > 0 ? '+' : '−') + num(Math.abs(net))} (the whole company)`, x?.weeks != null && `lasts ${x.weeks} wk`, out && 'out', short && 'not enough this week', h?.short && h.short,
              made && lv >= 2 && `lower limit ${made.floor || 'none'} · priority ${made.prio}`])}>
            <span className="tl-gic" aria-hidden="true"><GoodIcon good={g} /></span>
            <b className="tl-gn">{num(stock)}</b>
            <span className={`tl-gd${net > 0.05 ? ' up' : net < -0.05 ? ' down' : ''}`}>{Math.abs(net) < 0.05 ? '' : `${net > 0 ? '▲' : '▼'}${num(Math.abs(net))}`}{out ? '⛔' : short ? '⚠' : ''}</span>
            {lv >= 1 && (made ? <span className="tl-keys">{made.picks.map(k => <KeyCheck key={k.key} b={b} k={k} many={made.picks.length > 1} cs={cs} send={send} />)}</span> : <small className="tl-gin">input</small>)}
            {lv >= 2 && made && <><FloorStepper b={b} g={made} cs={cs} send={send} /><PrioButton b={b} g={made} cs={cs} send={send} /></>}
          </div>
        );
      })}
      <AutoBuy s={s} b={b} cs={cs} send={send} />
    </div>
  );
}

/** D-1103 point 1224 (Auto tiles): one recipe tile's check (the listed ak<n> choice): ✓ / ✕ on its face, with the recipe's inputs where a good has several. */
export function KeyCheck({ b, k, many, cs, send }: { b: BuildingState; k: TilePick; many: boolean; cs: Choice[]; send: Send }) {
  const c = cs.find(x => x.cmd.t === 'autoKey' && x.cmd.building === b.name && x.cmd.key === k.key);
  return (
    <button type="button" className={`tl-aon${k.on ? ' on' : ''}`} aria-pressed={k.on} disabled={!c} data-testid="auto-key" data-key={k.key} onClick={() => c && send(c)}
      {...tip([cap1(k.label), k.on ? 'Checked: Auto may paint it' : 'Unchecked: Auto never paints it', c?.label ?? null])}>
      {k.on ? '✓' : '✕'}{many ? <>{' '}{k.inputs.map(x => <GoodIcon key={x.good} good={x.good} />)}</> : k.on ? ' On' : ' Off'}
    </button>
  );
}

/** D-1103 point 1224 (Auto tiles II): a good's lower limit: − / the number (– for none; tap to type) / +; the listed lo<n>d and lo<n>, a typed one the free autoFloor. */
function FloorStepper({ b, g, cs, send }: { b: BuildingState; g: TileGood; cs: Choice[]; send: Send }) {
  const lo = (re: RegExp): Choice | undefined => cs.find(c => c.cmd.t === 'autoFloor' && c.cmd.building === b.name && c.cmd.good === g.good && re.test(c.id));
  const set = (n: number): void => { if (n >= 0) send({ id: 'autoFloor', label: `${g.good}'s lower limit ${Math.round(n)}`, cmd: { t: 'autoFloor', building: b.name, good: g.good, n: Math.round(n) } }); };
  return <span className="tl-lim" data-testid="auto-floor" data-good={g.good}><Stepper value={g.floor || '–'} minusC={lo(/^lo\d+d$/)} plusC={lo(/^lo\d+$/)} send={send} onEdit={set} why={g.floor ? undefined : 'No lower limit'}
    tip={['Lower limit', g.floor ? `below ${g.floor} left after a week's use, Auto makes it first` : 'none', 'Tap the number to type one']} /></span>;
}

/** D-1103 point 1224 (Auto tiles II): a good's priority, a tap the next (1 to 3, round to 1; the listed pr<n>), the number with a flag. */
function PrioButton({ b, g, cs, send }: { b: BuildingState; g: TileGood; cs: Choice[]; send: Send }) {
  const c = cs.find(x => x.cmd.t === 'autoPrio' && x.cmd.building === b.name && x.cmd.good === g.good);
  return (
    <button type="button" className={`tl-prio p${g.prio}`} disabled={!c} data-testid="auto-prio" data-good={g.good} onClick={() => c && send(c)}
      {...tip(['Priority', `${g.prio}: below their lower limits the higher goes first`, c?.label ?? null])}>⚑ {g.prio}</button>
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
      {side === undefined ? <BuildingGoods s={s} b={b} v={v} cs={cs} send={send} /> : side}
      </div>
      {v.warns.length > 0 && <p className="tl-warn" data-testid="tile-warn">{v.warns.join(' · ')}</p>}
      {at && <Picker s={s} b={b} v={v} at={at.el} tile={at.i} onClose={() => setAt(null)} send={send} />}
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
      <button type="button" className="tl-chead" onClick={() => setOpen(o => !o)} {...tip([cap1(g.good), `${g.tiles} tile${g.tiles === 1 ? '' : 's'}`, `target ${g.target ?? 'none'}`, autoLevel(b) >= 2 ? 'Tap to set its make-until target' : `${autoNodeName(2)} sets its make-until target`])}>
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
      {open && autoLevel(b) >= 2 && <span className="tl-target"><Stepper value={g.target ?? '–'} minusC={down} plusC={up} send={send} onEdit={set} tip={['Make until', g.target != null ? `${g.target}` : 'no target', 'Tap the number to type one']} /><small>make until</small></span>}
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

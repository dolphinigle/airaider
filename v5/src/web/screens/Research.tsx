// Research (D-0453, D-0462; evidence E-0122; rules D-0455, payback D-0461): one screen, no tabs, no zoom, no canvas. A sticky
// toolbar (the Prestige meter, gold, next week's projection, Open all / Close all / Hide bought); the outline (the relic-slot node,
// the six groups in a collapsible research tree, each built building's panel with its boost strip, its tree by tier and what it
// unlocks; the Prestige in use row); and the Gold sinks dock (beside the outline at 1200 px and wider, above it below that).
// Every buy is a listed engine choice with the text UI's id (ru bo rs bd rsrelic dis en rsb). The view state is the browser's
// (researchView.ts), never the game's. The engine's read helpers (researchOutline, treeView, sinkList) give every row and number.

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Choice, GameState } from '../../engine/types';
import type { BoostView, NodeView, OutlineGroup, OutlineRow, TierView } from '../../engine/index';
import type { Cost } from '../../engine/base/tree';
import {
  P, RELIC_NODE, costText, foldText, libraryOpen, prestigeInUse, projectDims, relicNodeCost, relicNodeReady, researchOutline, shortOf, sinkList, sinkPayback, treeView,
} from '../../engine/index';
import { byId, findChoice, goodIcon, pct, r1 } from '../look';
import { ChoiceBtn } from '../ui';
import { ScreenHead } from './common';
import { Rest } from './parts';
import type { ScreenProps } from './props';
import { clearFocus, peekFocus, setView, toggleBuilding, toggleGroup, useResearchView, type ResearchView } from '../researchView';

type Send = ScreenProps['send'];
const WIDE_PANE = 880, NODE_W = 212, COL_GAP = 14; // D-0462 item 3: web layout values, not game tunables

/** The cost split (D-0462 item 4): a violet ◆n chip, then the goods and gold in brass. */
function CostSplit({ c, s, muted }: { c: Cost; s?: GameState; muted?: boolean }) {
  const rest = costText({ ...c, prestige: 0 }, s);
  return (
    <span className={`rcost${muted ? ' muted' : ''}`}>
      {c.prestige > 0 && <span className="pchip">◆{c.prestige}</span>}
      {rest !== 'free' && <span className="gpart">{rest}</span>}
      {c.prestige <= 0 && rest === 'free' && <span className="gpart">free</span>}
    </span>
  );
}
const NoP = () => <span className="nop" title="Costs no Prestige (◆ is limited; endless buys never use it, D-0453, D-0455)">no ◆</span>;
const Caret = ({ open }: { open: boolean }) => <span className="caret" aria-hidden>{open ? '▾' : '▸'}</span>;

/** The toolbar's Prestige meter: held · in use · free, the in-use share as a violet bar. */
function Meter({ s }: { s: GameState }) {
  const held = s.base.prestige.held, inUse = prestigeInUse(s), free = held - inUse;
  return (
    <div className="pmeter" data-testid="pmeter">
      <span className="lbl">Prestige ◆</span>
      <span className="big"><b>{held}</b> held · <b>{inUse}</b> in use · <b className={free < 0 ? 'bad' : ''}>{free}</b> free</span>
      <span className="ptrack" aria-hidden><i style={{ width: `${held > 0 ? Math.min(100, (100 * inUse) / held) : 0}%` }} /></span>
    </div>
  );
}

/** One output boost in a building's strip (D-0462 item 3a): full good name, copies and factor, output now → next, gold, gain, payback, no ◆, Buy. */
function BoostRow({ v, cs, buy, hi }: { v: BoostView; cs: Choice[]; buy: (c: Choice, boost?: string) => void; hi: boolean }) {
  const c = byId(cs, v.id);
  return (
    <div className={`rboost${hi ? ' hi' : ''}`} data-boost={v.id}>
      <span className="f nm">{goodIcon(v.good)} +{pct(P.base.boost.pct)} {v.good}</span>
      <span className="f mono">×{v.copies} · ×{v.factor} → ×{v.next}</span>
      <span className="f mono">{r1(v.made)} → {r1(v.nextMade)} /wk</span>
      <span className="f mono">next {v.cost.gold} g</span>
      <span className="f mono">+{v.gainGold} g/wk</span>
      <span className={`f${v.payback == null ? ' muted' : ''}`}>{sinkPayback(v)}</span>
      <NoP />
      <ChoiceBtn c={c} send={x => buy(x, v.id)} kind="small go" why={v.blocked ?? ''}>Buy</ChoiceBtn>
      {v.blocked && <span className="f why">{v.blocked}</span>}
    </div>
  );
}

/** One tree node (D-0462 item 4): label, T<n>, copies (2/4 capped, ×3 unlimited), state, the split cost, no ◆ on an unlimited Job's slot. */
function NodeItem({ s, v, buyC, buy, card }: { s: GameState; v: NodeView; buyC: Choice | undefined; buy: (c: Choice) => void; card: boolean }) {
  const n = v.node;
  const copies = n.max === 1 ? '' : n.max != null ? `${v.copies}/${n.max}` : `×${v.copies}`;
  const dark = v.copies > 0 && v.on < v.copies ? (n.max === 1 ? 'dark' : `${v.on} on`) : '';
  const what = n.good && n.good !== n.label ? `${goodIcon(n.good)} ${n.good}` : n.consumes ? `uses ${n.consumes.join(' or ')}` : '';
  return (
    <div className={`rnode st-${v.state}${card ? ' card' : ''}${n.kind === 'tier' ? ' step' : ''}`} data-node={`${n.id}`}>
      <div className="l1">
        <b>{n.kind === 'yield' ? `Yield: ${n.label}` : n.label}</b>
        <span className="t">T{n.tier}</span>
        {copies && <span className="mono cp">{copies}</span>}
        {v.noPrestige && <NoP />}
      </div>
      {(what || dark) && <div className="sub">{what}{what && dark ? ' · ' : ''}{dark && <span className="why">{dark}</span>}</div>}
      <div className="l2">
        {v.state === 'bought' ? <span className="got">✓ bought</span>
          : v.state === 'buy' ? <button type="button" className="btn small go" disabled={!buyC} title={buyC?.label} onClick={() => buyC && buy(buyC)}>Buy <CostSplit c={v.cost} s={s} /></button>
            : <><CostSplit c={v.cost} s={s} muted={v.state === 'locked'} /><span className={v.state === 'short' ? 'why' : 'lockw'}>{v.why}</span></>}
      </div>
    </div>
  );
}

/** A tier's nodes with Hide bought's fold (the maxed ones as one "k bought" line). */
function TierNodes({ s, b, t, cs, buy, hide, card }: { s: GameState; b: string; t: TierView; cs: Choice[]; buy: (c: Choice) => void; hide: boolean; card: boolean }) {
  const shown = hide ? t.nodes.filter(v => v.state !== 'bought') : t.nodes, got = t.nodes.length - shown.length;
  return <>
    {shown.map(v => <NodeItem key={v.node.id} s={s} v={v} card={card} buy={buy} buyC={findChoice(cs, 'buy', c => c.building === b && c.node === v.node.id)} />)}
    {hide && got > 0 && <div className="rbought">✓ {got} bought</div>}
  </>;
}
const tierSummary = (t: TierView): string => {
  const got = t.nodes.filter(v => v.state === 'bought').length, buy = t.nodes.filter(v => v.state === 'buy').length, short = t.nodes.filter(v => v.state === 'short').length;
  return [`${t.nodes.length} node${t.nodes.length === 1 ? '' : 's'}`, got ? `${got} bought` : '', buy ? `${buy} to buy` : '', short ? `${short} short` : ''].filter(Boolean).join(' · ');
};

/** An open building's tree (D-0462 item 3b): A's tier columns when wide, C's nesting (Tier 2 › Tier 3 › Tier 4) when narrow. */
function TreePart({ s, r, cs, buy, view, paneWide }: { s: GameState; r: OutlineRow; cs: Choice[]; buy: (c: Choice) => void; view: ResearchView; paneWide: boolean }) {
  const tiers = treeView(s, r.b!);
  // opening a building opens the tiers that have something to buy; the rest stay folded (the reader opens them)
  const [over, setOver] = useState<Record<number, boolean>>(() => Object.fromEntries(tiers.map(t => [t.tier, t.toBuy])));
  const isOpen = (t: TierView): boolean => {
    if (view.hideBought && t.nodes.every(v => v.state === 'bought')) return false; // Hide bought closes the fully bought tiers
    return over[t.tier] ?? t.toBuy;
  };
  const flip = (t: TierView): void => setOver(o => ({ ...o, [t.tier]: !isOpen(t) }));
  const ref = useRef<HTMLDivElement>(null), [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setW(el.clientWidth);
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const wide = paneWide && w >= tiers.length * NODE_W + (tiers.length - 1) * COL_GAP;
  const head = (t: TierView) => (
    <button type="button" className={`rthead${t.opened ? '' : ' stub'}`} aria-expanded={isOpen(t)} onClick={() => flip(t)}>
      <Caret open={isOpen(t)} />{t.opened ? <><span>{t.label}</span><span className="note small">{tierSummary(t)}</span></> : <span>{foldText(t)}</span>}
    </button>
  );
  if (wide) return (
    <div ref={ref} className="rtree wide" style={{ '--cols': tiers.length } as CSSProperties} data-testid="tree-wide">
      {tiers.map(t => (
        <div key={t.tier} className="rtcol">
          {head(t)}
          {isOpen(t) && <div className="rtbody"><TierNodes s={s} b={r.name} t={t} cs={cs} buy={buy} hide={view.hideBought} card /></div>}
        </div>
      ))}
    </div>
  );
  const nest = (k: number): ReactNode => {
    const t = tiers[k];
    if (!t) return null;
    return (
      <div className="rtier">
        {head(t)}
        <div className="rtbody">
          {isOpen(t) && <TierNodes s={s} b={r.name} t={t} cs={cs} buy={buy} hide={view.hideBought} card={false} />}
          {nest(k + 1)}
        </div>
      </div>
    );
  };
  return <div ref={ref} className="rtree narrow" data-testid="tree-narrow">{nest(0)}</div>;
}

interface Ctx { s: GameState; cs: Choice[]; send: Send; buy: (c: Choice, boost?: string) => void; view: ResearchView; paneWide: boolean; hiBoost: string | null; hiRow: string | null; rows: Map<string, OutlineRow> }

/** One building row (D-0462 item 2), its panel when open, then the buildings it unlocks in the same group, indented under it. */
function BuildingNode({ r, x }: { r: OutlineRow; x: Ctx }) {
  const { s, cs, send, buy, view } = x;
  const open = !!r.b && view.buildings.includes(r.name);
  const res = findChoice(cs, 'research', c => c.building === r.name), bd = findChoice(cs, 'build', c => c.building === r.name);
  const card = findChoice(cs, 'open', c => c.screen === 'building' && c.id === r.name);
  let body: ReactNode;
  if (r.b) {
    body = <>
      <span className="chip">Tier {r.tier}{r.runTier < r.tier ? ` (runs at T${r.runTier})` : ''}</span>
      {r.b.eff < 1 && <span className="chip warn">{pct(r.b.eff)}</span>}
      {r.entry?.disabled && <span className="chip warn">research disabled</span>}
      <span className={`chip${r.canBuy ? ' gold' : ''}`}>{r.canBuy} can buy</span>
      {r.boosts.length > 0 && <span className="chip boostc">∞ {r.boosts.length} boost{r.boosts.length === 1 ? '' : 's'}{r.best != null ? `, best pays back in ${r.best} wk` : ', none made last week'}</span>}
      {card && <button type="button" className="lnk" title={`[${card.id}] ${card.label}`} onClick={e => { e.stopPropagation(); send(card); }}>card</button>}
    </>;
  } else if (r.state === 'researched') {
    body = <>
      <span className="note">researched, not built</span>
      <ChoiceBtn c={bd} send={c => buy(c)} kind="small go" why={r.why ?? ''}>Build <CostSplit c={r.build} s={s} /></ChoiceBtn>
      {r.why && <span className="why">{r.why}</span>}
    </>;
  } else if (r.state === 'open') {
    body = <>
      <ChoiceBtn c={res} send={c => buy(c)} kind="small go" why={r.why ?? ''}>Research <span className="pchip">◆{r.cost}</span></ChoiceBtn>
      {r.why && <span className="why">{r.why}</span>}
      <span className="note small">then build <CostSplit c={r.build} s={s} /></span>
    </>;
  } else body = <span className="lockw">research {r.lockedBy ?? '?'} first · <span className="pchip">◆{r.cost}</span></span>;
  return (
    <div className="rbnode">
      <div className={`rrow bld st-${r.state}${x.hiRow === r.name ? ' hi' : ''}`} data-building={r.name}>
        {r.b ? <button type="button" className="rname" aria-expanded={open} onClick={() => toggleBuilding(r.name)}><Caret open={open} /><b>{r.name}</b></button>
          : <span className="rname"><span className="caret" aria-hidden /> <b>{r.name}</b></span>}
        <span className="rstate">{body}</span>
      </div>
      {open && (
        <div className="rkids panel" data-panel={r.name}>
          {r.boosts.length > 0 && (
            <div className="rstrip">
              <span className="uh">Output boosts · endless · gold only</span>
              {r.boosts.map(v => <BoostRow key={v.id} v={v} cs={cs} buy={buy} hi={x.hiBoost === v.id} />)}
            </div>
          )}
          <TreePart s={s} r={r} cs={cs} buy={c => buy(c)} view={view} paneWide={x.paneWide} />
        </div>
      )}
      {r.children.length > 0 && (
        <div className="rkids">
          {open && <span className="uh unl">Unlocks</span>}
          {r.children.map(c => <BuildingNode key={c} r={x.rows.get(c)!} x={x} />)}
        </div>
      )}
    </div>
  );
}

function GroupNode({ g, x }: { g: OutlineGroup; x: Ctx }) {
  const open = x.view.groups.includes(g.name);
  return (
    <div className="rgroup" data-group={g.name}>
      <button type="button" className="rrow grp" aria-expanded={open} onClick={() => toggleGroup(g.name)}>
        <Caret open={open} /><b>{g.label}</b>
        <span className="note">{g.built}/{g.total} built · {g.canBuy} can buy · ∞ {g.boosts} boost{g.boosts === 1 ? '' : 's'} ({g.affordable} affordable)</span>
      </button>
      {open && <div className="rkids top">{g.rows.filter(r => r.depth === 0).map(r => <BuildingNode key={r.name} r={r} x={x} />)}</div>}
    </div>
  );
}

/** The Gold sinks dock (D-0462 item 5): sorted by payback (default), next cost or building; Affordable only; a click finds the boost. */
function Dock({ s, cs, buy, view, flash, find, listRef }: { s: GameState; cs: Choice[]; buy: (c: Choice, boost?: string) => void; view: ResearchView; flash: string | null; find: (v: BoostView) => void; listRef: React.RefObject<HTMLOListElement> }) {
  const all = sinkList(s, view.sort, false), list = view.affordable ? all.filter(v => !v.blocked) : all, aff = all.filter(v => !v.blocked).length;
  const sorts: [ResearchView['sort'], string][] = [['payback', 'Payback'], ['cost', 'Next cost'], ['building', 'Building']];
  return (
    <aside className={`rdock${view.dockClosed ? ' closed' : ''}`} data-testid="dock">
      <header>
        <button type="button" className="rdhead" aria-expanded={!view.dockClosed} onClick={() => setView(v => ({ dockClosed: !v.dockClosed }))}>
          <Caret open={!view.dockClosed} /><h3>Gold sinks</h3><span className="note small">{view.dockClosed ? 'show' : 'hide'}</span>
        </button>
        {!view.dockClosed && <>
          <p className="note">Gold only: none uses Prestige. {all.length} open, {aff} affordable.</p>
          <div className="row">
            <span className="seg" role="group" aria-label="Sort">{sorts.map(([k, l]) => <button key={k} type="button" aria-pressed={view.sort === k} onClick={() => setView({ sort: k })}>{l}</button>)}</span>
            <label className="toggle small"><input type="checkbox" checked={view.affordable} onChange={() => setView(v => ({ affordable: !v.affordable }))} /> Affordable only</label>
          </div>
        </>}
      </header>
      {!view.dockClosed && (
        <ol className="rsinks" ref={listRef} data-testid="sinks">
          {list.map(v => (
            <li key={v.id} className={flash === v.id ? 'flash' : ''} data-sink={v.id}>
              <span className="fs">
                <button type="button" className="lnk f nm" onClick={() => find(v)}>{goodIcon(v.good)} {v.good}</button>
                <button type="button" className="lnk f" onClick={() => find(v)}>{v.building}</button>
                <span className="f mono">×{v.copies}</span>
                <span className="f mono">next {v.cost.gold} g</span>
                <span className="f mono">+{v.gainGold} g/wk</span>
                <span className={`f${v.payback == null ? ' muted' : ''}`}>{v.payback != null ? <>payback <b className="mono">{v.payback} wk</b></> : v.made > 0 ? 'no gain last week' : 'not made last week'}</span>
                {v.blocked && <span className="f why">{v.blocked}</span>}
              </span>
              <ChoiceBtn c={byId(cs, v.id)} send={c => buy(c, v.id)} kind="small go" why={v.blocked ?? ''}>Buy</ChoiceBtn>
            </li>
          ))}
          {!list.length && <li className="note">{all.length ? 'None affordable now.' : 'None yet: a built gatherer or workshop opens one for each good it makes.'}</li>}
        </ol>
      )}
    </aside>
  );
}

export function Research({ s, cs, send }: ScreenProps) {
  const view = useResearchView();
  const groups = useMemo(() => researchOutline(s), [s]);
  const rows = useMemo(() => new Map(groups.flatMap(g => g.rows).map(r => [r.name, r])), [groups]);
  const lib = libraryOpen(s), proj = lib ? projectDims(s, 0) : null;
  const [flash, setFlash] = useState<string | null>(null), [hiBoost, setHiBoost] = useState<string | null>(null), [hiRow, setHiRow] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  const later = (f: () => void, ms: number): void => { timers.current.push(window.setTimeout(f, ms)); };
  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);

  // the outline pane's width picks the tree's form (A's columns at 880 px and wider, C's nesting below)
  const paneRef = useRef<HTMLDivElement>(null), [paneWide, setPaneWide] = useState(false);
  useLayoutEffect(() => {
    const el = paneRef.current;
    if (!el) return;
    const look = (): void => setPaneWide(el.clientWidth >= WIDE_PANE);
    look();
    const ro = new ResizeObserver(look);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // the toolbar's height places the sticky dock under it
  const toolRef = useRef<HTMLDivElement>(null), [toolH, setToolH] = useState(0);
  useLayoutEffect(() => {
    const el = toolRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setToolH(el.offsetHeight));
    setToolH(el.offsetHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scrollTo = (sel: string): void => { later(() => document.querySelector(sel)?.scrollIntoView({ block: 'center' }), 30); };
  // "Upgrades on Research" from a building card: that building open and in view (after the App's scroll to the top)
  useEffect(() => {
    const f = peekFocus();
    if (!f) return;
    later(() => { document.querySelector(`[data-building="${CSS.escape(f.building)}"]`)?.scrollIntoView({ block: 'center' }); clearFocus(); }, 30);
    setHiRow(f.building);
    later(() => setHiRow(null), 1500);
  }, []);

  /** a buy: the listed choice; the dock and the outline keep their scroll, the bought boost's dock row flashes in its new place */
  const buy = (c: Choice, boost?: string): void => {
    send(c);
    if (boost) { setFlash(boost); later(() => setFlash(f => (f === boost ? null : f)), 1500); }
  };
  /** a dock row's good or building: open its group and building, scroll to its boost row and light it for 1.5 s */
  const find = (v: BoostView): void => {
    const r = rows.get(v.building);
    if (r) { toggleGroup(r.group, true); toggleBuilding(r.name, true); } // a child building shows under its parent, open or not
    setHiBoost(v.id);
    scrollTo(`[data-boost="${v.id}"]`);
    later(() => setHiBoost(h => (h === v.id ? null : h)), 1500);
  };
  const listRef = useRef<HTMLOListElement>(null);

  const allOpen = (): void => setView({ groups: groups.map(g => g.name), buildings: groups.flatMap(g => g.rows.filter(r => r.b).map(r => r.name)) });
  const relic = byId(cs, 'rsrelic'), rc = relicNodeCost(), rsh = shortOf(s, rc), libBuild = findChoice(cs, 'build', c => c.building === 'Library');
  const aff = sinkList(s).filter(v => !v.blocked).length;
  const x: Ctx = { s, cs, send, buy, view, paneWide, hiBoost, hiRow, rows };
  const entries = s.base.prestige.entries;

  return (
    <section className="screen research" style={{ '--rtool': `${toolH}px` } as CSSProperties}>
      <ScreenHead title="Research" crumb="Base › Library · every purchase: research, Build, upgrades, output boosts" cs={cs} send={send} />
      {!lib && <div className="alert">Research is closed: build the Library first (it opens Prestige, research, the upgrades and the output boosts). {libBuild ? <ChoiceBtn c={libBuild} send={send} kind="small go">{libBuild.label}</ChoiceBtn> : null}</div>}
      <div className="rtool" ref={toolRef} data-testid="rtool">
        <Meter s={s} />
        <div className="stat"><span>Gold</span><b>{s.gold} g</b></div>
        {proj && <div className="stat proj"><span>Next week</span><b>◆{proj.held} held</b>{proj.dims.length > 0 && <em>would dim: {proj.dims.map(d => `${d.label} ${pct(d.eff)}`).join(', ')}</em>}</div>}
        <div className="row tbtns">
          <button type="button" className="btn small" onClick={allOpen}>Open all</button>
          <button type="button" className="btn small" onClick={() => setView({ groups: [], buildings: [], inUse: false })}>Close all</button>
          <button type="button" className="btn small" aria-pressed={view.hideBought} onClick={() => setView(v => ({ hideBought: !v.hideBought }))}>{view.hideBought ? '✓ ' : ''}Hide bought</button>
          {view.dockClosed && <button type="button" className="btn small go" onClick={() => setView({ dockClosed: false })}>Gold sinks ({aff})</button>}
        </div>
      </div>
      <p className="note small">Research costs ◆ only and opens Build (goods and gold). A built building's upgrades cost ◆, goods and gold; an unlimited Job's slot and every output boost cost no ◆ (◆ is limited: endless buys never use it).</p>
      <div className={`rlay${view.dockClosed ? ' dockclosed' : ''}`}>
        <Dock s={s} cs={cs} buy={buy} view={view} flash={flash} find={find} listRef={listRef} />
        <div className="rout" ref={paneRef} data-testid="outline">
          <div className="rrow relic" data-building={RELIC_NODE}>
            <span className="rname"><span className="caret" aria-hidden /> <b>{RELIC_NODE}</b></span>
            <span className="rstate">
              {s.base.relicSlots ? <span className="got">✓ owned: a relic slot in every building</span> : <>
                {relicNodeReady(s)
                  ? <ChoiceBtn c={relic} send={c => buy(c)} kind="small go" why={rsh.length ? `short of ${rsh.join(', ')}` : ''}>Research <CostSplit c={rc} s={s} /></ChoiceBtn>
                  : <CostSplit c={rc} muted />}
                {!relicNodeReady(s) ? <span className="lockw">opens once any building reaches tier 2</span> : !relic && rsh.length ? <span className="why">short of {rsh.join(', ')}</span> : null}
              </>}
            </span>
          </div>
          {groups.map(g => <GroupNode key={g.name} g={g} x={x} />)}
          {lib && (
            <div className="rgroup" data-group="in-use">
              <button type="button" className="rrow grp" aria-expanded={view.inUse} onClick={() => setView(v => ({ inUse: !v.inUse }))}>
                <Caret open={view.inUse} /><b>Prestige in use ({entries.length})</b><span className="note">oldest first · a shortfall dims the newest first</span>
              </button>
              {view.inUse && (
                <ol className="rkids top inuse">{entries.map((e, i) => {
                  const c = findChoice(cs, e.disabled ? 'enable' : 'disable', y => y.entry === e.id), free = s.base.prestige.held - prestigeInUse(s);
                  return (
                    <li key={e.id}>
                      <span className="n">{i + 1}</span><span>{e.label}</span><span className="pchip">◆{e.cost}</span>
                      <span className={`e${!e.disabled && e.eff < 1 ? ' low' : ''}`}>{e.disabled ? 'off' : pct(e.eff)}</span>
                      <ChoiceBtn c={c} send={send} kind="small tg" why={e.disabled ? `needs ◆${e.cost} free (${free} free)` : ''}>{e.disabled ? 'Enable' : 'Disable'}</ChoiceBtn>
                      {e.disabled && !c && <span className="why">needs ◆{e.cost} free</span>}
                    </li>
                  );
                })}</ol>
              )}
            </div>
          )}
        </div>
      </div>
      <Rest cs={cs} send={send} handled={['research', 'build', 'open', 'disable', 'enable', 'buy', 'boost']} />
    </section>
  );
}

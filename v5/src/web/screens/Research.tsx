// Research (D-0292, D-0300, D-0303, D-0307, D-0308; docs/research-mock.html): the Prestige bar (held, in use, free, gold, next
// week's projection); one tab per section of the building tree, drawn left to right with its edges; a side card for the
// picked node (Research with Prestige, then Build with goods and gold, or open its own tree: the Building card); the relic-slot
// node; and the in-use list, oldest first, with Disable / Enable (a shortfall hits the newest first).

import { useMemo, useState } from 'react';
import type { GameState } from '../../engine/types';
import { JOBS, RESEARCH, RESEARCH_NODES, type ResearchNode } from '../../engine/data';
import { P, RELIC_NODE, boostText, boostView, buildCost, costText, libraryOpen, prestigeInUse, projectDims, researchOpen, shortOf } from '../../engine/index';
import { byId, findChoice } from '../look';
import { ChoiceBtn } from '../ui';
import { ScreenHead } from './common';
import { Rest } from './parts';
import type { ScreenProps } from './props';

const W = 172, H = 62, GX = 214, GY = 74, PAD = 14;

/** The research mock's layout: each node a column right of its first parent, leaves stacked, parents centred on their children. */
function layout(nodes: ResearchNode[]): Record<string, { x: number; y: number }> {
  const ids = new Set(nodes.map(n => n.id)), kids: Record<string, string[]> = {};
  for (const n of nodes) { const p = n.parents.find(x => ids.has(x)) ?? '__root'; (kids[p] ??= []).push(n.id); }
  const pos: Record<string, { x: number; y: number }> = {};
  let row = 0;
  const walk = (id: string, d: number): void => {
    const k = kids[id] ?? [];
    if (!k.length) { pos[id] = { x: d, y: row++ }; return; }
    k.forEach(c => walk(c, d + 1));
    const ys = k.map(c => pos[c]!.y);
    pos[id] = { x: d, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
  };
  (kids.__root ?? []).forEach(r => { walk(r, 0); row += 0.3; });
  return pos;
}

type NodeLook = { cls: string; st: string };
function look(s: GameState, id: string, open: Map<string, { ready: boolean; cost: number }>, can: boolean): NodeLook {
  const e = s.base.prestige.entries.find(x => x.kind === 'research' && x.building === id), b = s.base.buildings[id];
  if (s.base.research.includes(id)) {
    if (e?.disabled) return { cls: 'owned off', st: '⏻ disabled' };
    if (b) return { cls: 'owned', st: `✓ built · T${b.tier}${e && e.eff < 1 ? ` · ${Math.round(e.eff * 100)}%` : ''}` };
    return { cls: 'owned unbuilt', st: '✓ researched · not built' };
  }
  const o = open.get(id);
  if (o?.ready) return { cls: can ? 'avail' : 'avail short', st: `◆ ${o.cost} Prestige${can ? '' : ' (short)'}` };
  return { cls: 'locked', st: `needs ${RESEARCH_NODES[id]?.parents.join(' / ') ?? '?'}` };
}

function Detail({ s, id, cs, send }: { s: GameState; id: string } & Pick<ScreenProps, 'cs' | 'send'>) {
  const n = RESEARCH_NODES[id]!, b = s.base.buildings[id], o = researchOpen(s).find(x => x.id === id);
  const res = findChoice(cs, 'research', c => c.building === id), build = findChoice(cs, 'build', c => c.building === id);
  const tree = findChoice(cs, 'open', c => c.screen === 'building' && c.id === id);
  const e = s.base.prestige.entries.find(x => x.kind === 'research' && x.building === id);
  const toggle = e && findChoice(cs, e.disabled ? 'enable' : 'disable', c => c.entry === e.id);
  const free = s.base.prestige.held - prestigeInUse(s);
  return (
    <div className="box rcard">
      <h3>{id}</h3>
      <p className="note">{n.subtitle} · {n.section}</p>
      {s.base.research.includes(id) ? <>
        <div className="kv"><span>Status</span><span>{n.start ? 'starting base' : 'researched'}{b ? ` · built, tier ${b.tier}` : ' · not built'}</span></div>
        {e && <div className="kv"><span>Holds</span><span className="mono">◆{e.cost} · {e.disabled ? 'off' : `${Math.round(e.eff * 100)}%`}</span></div>}
        {!b && <div className="kv"><span>Build</span><span className="mono">{costText(buildCost(id), s)}</span></div>}
        {!b && !build && <p className="warnline">Short of {shortOf(s, buildCost(id)).join(', ') || 'something'}.</p>}
        <div className="row">
          {!b && <ChoiceBtn c={build} send={send} kind="small go" why="Can't afford yet">Build {id}</ChoiceBtn>}
          {b && <ChoiceBtn c={tree} send={send} kind="small go" why="Research is closed">Open its tree ▸</ChoiceBtn>}
          {toggle && <ChoiceBtn c={toggle} send={send} kind="small">{e!.disabled ? `Enable (◆${e!.cost})` : 'Disable'}</ChoiceBtn>}
          {e && !toggle && e.disabled && <span className="note small">Enable needs ◆{e.cost} free.</span>}
        </div>
        {e && !e.disabled && <p className="note small">Disable frees its Prestige; the building stays built and goes dark (D-0307).</p>}
      </> : o ? <>
        <div className="kv"><span>Prestige cost</span><span className="mono">◆{o.cost}</span></div>
        <div className="kv"><span>Free now</span><span className="mono">◆{free}{o.cost <= free ? ` → ${free - o.cost}` : ''}</span></div>
        <div className="kv"><span>Then build</span><span className="mono">{costText(buildCost(id), s)}</span></div>
        {(JOBS[id] ?? []).length > 0 && <div className="kv"><span>Job</span><span>{JOBS[id]!.map(j => `${j.name}${j.skill ? ` (${j.skill})` : ''}`).join(', ')}</span></div>}
        {!o.ready && <p className="note">Needs {n.parents.join(' / ')} first.</p>}
        {o.ready && !res && <p className="warnline">{libraryOpen(s) ? `Needs ◆${o.cost} free (has ${free}).` : 'Build the Library to open research.'}</p>}
        <ChoiceBtn c={res} send={send} kind="go" why="Not yet">Research {id}</ChoiceBtn>
      </> : null}
    </div>
  );
}

/**
 * D-0453: the endless gold-only output boosts, a plain list until the Research layout (E-0122, D-0454) is built: each good a built
 * gatherer or workshop makes, best payback first, with its Buy (the `boost` choice). The tree's upgrades stay on the building cards
 * meanwhile (their `buy` choices are listed here too, for the text UI).
 */
function Boosts({ s, cs, send }: Pick<ScreenProps, 's' | 'cs' | 'send'>) {
  const bv = boostView(s).sort((a, z) => (a.payback ?? Infinity) - (z.payback ?? Infinity));
  if (!bv.length) return null;
  return (
    <div className="box">
      <h3>Output boosts</h3>
      <p className="note small">Endless, gold only: each copy +{Math.round(P.base.boost.pct * 100)}% of that good's base output at that building, each next copy dearer. No Prestige: Prestige is limited, endless buys never use it.</p>
      {bv.map(v => (
        <div key={v.id} className="row spread">
          <span>{boostText(v)}</span>
          <ChoiceBtn c={byId(cs, v.id)} send={send} kind="small go" why={v.blocked ?? ''}>Buy {v.cost.gold} g</ChoiceBtn>
        </div>
      ))}
    </div>
  );
}

export function Research({ s, cs, send }: ScreenProps) {
  const sections = RESEARCH.sections;
  const [tab, setTab] = useState(sections.find(x => x.name === 'Production')?.name ?? sections[0]!.name);
  const [sel, setSel] = useState<string | null>(null);
  const sec = sections.find(x => x.name === tab)!;
  const pos = useMemo(() => layout(sec.nodes), [sec]);
  const open = new Map(researchOpen(s).map(o => [o.id, o]));
  const held = s.base.prestige.held, inUse = prestigeInUse(s), free = held - inUse, proj = libraryOpen(s) ? projectDims(s, 0) : null;
  const maxX = Math.max(...Object.values(pos).map(p => p.x)), maxY = Math.max(...Object.values(pos).map(p => p.y));
  const w = PAD * 2 + maxX * GX + W, h = PAD * 2 + maxY * GY + H;
  const px = (id: string): number => PAD + pos[id]!.x * GX, py = (id: string): number => PAD + pos[id]!.y * GY;
  const relic = byId(cs, 'rsrelic'), lib = findChoice(cs, 'build', c => c.building === 'Library');
  return (
    <section className="screen">
      <ScreenHead title="Research" crumb="Base › Library" cs={cs} send={send} />
      <div className="pbar">
        <div className="stat"><span>Prestige held</span><b>{held}</b></div>
        <div className="stat"><span>In use</span><b>{inUse}</b></div>
        <div className="stat"><span>Free</span><b className={free < 0 ? 'bad' : ''}>{free}</b></div>
        <div className="stat"><span>Gold</span><b>{s.gold}g</b></div>
        {proj && <div className="stat"><span>Next week</span><b>{proj.held}</b></div>}
        <span className="note small">{Object.entries(s.base.prestige.sources).map(([k, v]) => `${k} ${Math.round(v * 10) / 10}`).join(' · ')}</span>
      </div>
      {!libraryOpen(s) && <div className="alert">Research is closed: build the Library first (it opens Prestige and research). {lib ? <ChoiceBtn c={lib} send={send} kind="small go">{lib.label}</ChoiceBtn> : null}</div>}
      {proj && proj.dims.length > 0 && <div className="alert">Next week would dim: {proj.dims.map(d => `${d.label} ${Math.round(d.eff * 100)}%`).join(', ')}</div>}
      <div className="row">
        <span className="tabs" role="tablist">{sections.map(x => <button key={x.name} type="button" role="tab" className="tab" aria-selected={x.name === tab} onClick={() => { setTab(x.name); setSel(null); }}>{x.name}</button>)}</span>
        <span className={`chip ${s.base.relicSlots ? 'ok' : ''}`}>{RELIC_NODE}: {s.base.relicSlots ? 'owned' : relic ? 'open' : 'once a building reaches tier 2'}</span>
        {relic && <ChoiceBtn c={relic} send={send} kind="small go">{relic.label}</ChoiceBtn>}
      </div>
      <p className="note">{sec.note}</p>
      <div className="rmain">
        <div className="canvasbox">
          <div className="canvas" style={{ width: w, height: h }}>
            <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
              {sec.nodes.flatMap(n => n.parents.filter(p => pos[p]).map(p => {
                const x1 = px(p) + W, y1 = py(p) + H / 2, x2 = px(n.id), y2 = py(n.id) + H / 2, mx = (x1 + x2) / 2;
                return <path key={`${p}-${n.id}`} className={s.base.research.includes(n.id) ? 'on' : ''} d={`M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`} />;
              }))}
            </svg>
            {sec.nodes.map(n => {
              const l = look(s, n.id, open, !!findChoice(cs, 'research', c => c.building === n.id));
              return (
                <button key={n.id} type="button" className={`rnode ${l.cls}${sel === n.id ? ' sel' : ''}`} style={{ left: px(n.id), top: py(n.id) }} onClick={() => setSel(n.id)}>
                  <b>{n.id}</b><small>{n.subtitle}</small><span className="st">{l.st}</span>
                </button>
              );
            })}
          </div>
          <div className="legend"><span>green: owned</span><span>gold border: can research</span><span>dashed: needs its parent</span><span>faded: disabled</span></div>
        </div>
        <aside className="rside">
          {sel ? <Detail s={s} id={sel} cs={cs} send={send} /> : <div className="box rcard"><h3>Pick a node</h3><p className="note">Research costs only Prestige and only unlocks; then build with goods and gold. A built building opens its own tree (its card): every upgrade there costs Prestige and materials.</p></div>}
          <div className="box">
            <h3>Prestige in use, oldest first</h3>
            <p className="note small">A shortfall hits the newest first. Disable frees an entry's Prestige; Enable makes it the newest.</p>
            <ol className="inuse">{s.base.prestige.entries.map((e, i) => {
              const c = findChoice(cs, e.disabled ? 'enable' : 'disable', x => x.entry === e.id);
              return (
                <li key={e.id}>
                  <span className="n">{i + 1}</span><span>{e.label}</span><span className="c">◆{e.cost}</span>
                  <span className={`e${!e.disabled && e.eff < 1 ? ' low' : ''}`}>{e.disabled ? 'off' : `${Math.round(e.eff * 100)}%`}</span>
                  <ChoiceBtn c={c} send={send} kind="small tg" why={e.disabled ? `Needs ◆${e.cost} free` : ''}>{e.disabled ? 'Enable' : 'Disable'}</ChoiceBtn>
                </li>
              );
            })}</ol>
            {!s.base.prestige.entries.length && <p className="note">Nothing yet.</p>}
          </div>
        </aside>
      </div>
      <Boosts s={s} cs={cs} send={send} />
      <Rest cs={cs} send={send} handled={['research', 'build', 'open', 'disable', 'enable', 'buy', 'boost']} />
    </section>
  );
}

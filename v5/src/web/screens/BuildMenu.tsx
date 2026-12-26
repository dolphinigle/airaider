// The build menu (D-1192; D-1103 points 778, 796, 797): which building to build, as a tree from the centre. Opened from the hold's
// bottom bar (hold/Hold.tsx); a build lands in the first open slot it may stand on (engine base/hold.ts firstSlotFor). From an open
// slot's "+ Build here" (Build mode) it carries that slot: a building that can't stand there shows why instead of its Build button.

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Choice } from '../../engine/types';
import { BUILDINGS, DREADS, JOBS } from '../../engine/data';
import { GoodIcon } from '../GoodIcon';
import { companyName, NEED_GLYPH, NEED_OF, P, bedWord, RESOURCE_GLYPH, needName, nodeRecipes, placeWhy, recipeText, buildMenu, type BuildCard, type BuildSector, type Cell, namesOf } from '../../engine/index';
import { buildingImg, byId, findChoice } from '../look';
import { Chip, Cost, Modal, tip, useNarrow } from '../kit';
import { ChoiceBtn } from '../ui';
import { SkillIcon } from '../SkillIcon';
import type { ScreenProps } from './props';
import './build-menu.css';

/** The Build palette's one effect chip: what kind of building it is (the key number's icon buildingKey gives it once built). */
function effectChip(name: string): ReactNode {
  const d = BUILDINGS[name], need = NEED_OF[name];
  const t = [name, d?.base.text];
  if (name === 'Dormitory') return <Chip size="sm" icon={RESOURCE_GLYPH.room} text="rooms" tip={t} />;
  if (name === 'Prison') return <Chip size="sm" icon={RESOURCE_GLYPH.cell} text="cells" tip={t} />;
  if (need) return <Chip size="sm" icon={NEED_GLYPH[need] ?? RESOURCE_GLYPH.work} text={`serves ${needName(need)}${(DREADS as readonly string[]).includes(need) ? ' (thralls)' : ''}`} tip={t} />;
  if (d?.category === 'Prestige') return <Chip size="sm" icon={RESOURCE_GLYPH.prestige} text="Prestige" tone="prestige" tip={t} />;
  const goods = d?.base.goods ?? [];
  // D-1103 point 318: a made good says its materials (the build menu card's tip; the text UI's build line)
  if (goods.length) return <Chip size="sm" icon={<>{goods.map(g => <GoodIcon key={g} good={g} />)}</>} text={`makes ${goods.join(', ')}`} tip={[...t, recipeText(nodeRecipes(name, 'build'), true) || null]} />; // D-1192: the materials in the tip (the menu's card stays one line)
  const skill = JOBS[name]?.[0]?.skill; // a service building: its Job's skill (what it takes to run it), the role in the tip
  return <Chip size="sm" icon={skill ? <SkillIcon skill={skill} /> : RESOURCE_GLYPH.work} tip={t} />;
}

/** D-1103 point 930: the build menu's button for a standing Dormitory's (Prison's) next room. */
const roomWord = (name: string): string => `Another ${name} (+${P.base.housing.beds} ${bedWord(name)})`; // D-1103 point 936
const cap = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);

/** A building's picture at its first step, grey until built (its glyph while the art is missing). */
function MenuArt({ name, grey }: { name: string; grey: boolean }) {
  const src = buildingImg(name, 1), [bad, setBad] = useState('');
  return bad === src ? <span className="bm-noart" aria-hidden="true">{namesOf(name).icon}</span> : <img className={grey ? 'grey' : undefined} src={src} alt="" draggable={false} onError={() => setBad(src)} />;
}

const ORDER = ['quests', 'farmland', 'industry', 'prestige', 'morale', 'thralls'];
/** A sector's colour (D-1103 point 797: each area its own specialisation, name, icon and colour). */
export const SECTOR_TONE: Record<string, string> = { morale: 'var(--morale)', farmland: 'var(--ok)', industry: 'var(--attr-str)', prestige: 'var(--prestige)', quests: 'var(--xp)', thralls: 'var(--terror)' };

/** Where every node of the tree sits, in percent of the board (display only): the hub in the middle; each sector a wedge sized by
 *  its leaves; a leaf on one of two staggered outer rings, a parent at the mean angle of its leaves on its depth's ring, so a root
 *  sits nearest the centre and its children further out. */
interface Spot { x: number; y: number }
function treeLayout(sectors: BuildSector[], W = 1146, H = 640): { at: Map<string, Spot>; label: Map<string, Spot & { a: number }> } {
  const at = new Map<string, Spot>(), label = new Map<string, Spot & { a: number }>(), spans = new Map<string, [number, number]>(), GAP = 1;
  if (!sectors.length) return { at, label }; // the menu shut
  const kids = (sec: BuildSector, b: string): BuildCard[] => sec.cards.filter(c => c.after === b);
  const leaves = (sec: BuildSector): BuildCard[] => sec.cards.filter(c => !kids(sec, c.building).length);
  // a leaf's share of the circle: a lone root (the Warehouse, the Reliquary) and a leaf behind a chain (the Apothecary behind the
  // Tailor) take more, so the roots and the single-child parents beside them keep their room
  const weight = (c: BuildCard): number => (c.depth === 0 || c.depth >= 2 ? 1.6 : 1);
  const span = (sec: BuildSector): number => leaves(sec).reduce((a, c) => a + weight(c), 0) + GAP;
  const total = sectors.reduce((a, sec) => a + span(sec), 0), step = (Math.PI * 2) / total;
  // the board is wide: at the sides the circle is short of room between neighbours, so there a leaf (and a lone root) alternates two rings
  const ring = (c: BuildCard, leaf: boolean, k: number, a: number): number => { const side = Math.abs(Math.cos(a)) > 0.55 && k % 2 === 1;
    return leaf ? (c.depth > 0 ? (side ? 0.78 : 0.95) : (side ? 0.6 : 0.47)) : [0.33, 0.57, 0.72, 0.8][Math.min(3, c.depth)]!; };
  const spot = (a: number, r: number): Spot => ({ x: Math.max(7, Math.min(93, 50 + 43 * r * Math.cos(a))), y: Math.max(3, Math.min(97, 50 + 40 * r * Math.sin(a))) });
  let t = -Math.PI / 2 - (span(sectors[0]!) / 2) * step, k = 0;
  for (const sec of sectors) {
    const from = t, ang = new Map<string, number>(); // the sector's wedge: from .. t
    t += step * (GAP / 2);
    for (const l of leaves(sec)) { ang.set(l.building, t + (weight(l) * step) / 2); t += weight(l) * step; }
    t += step * (GAP / 2);
    const angle = (b: string): number => ang.get(b) ?? (ang.set(b, kids(sec, b).reduce((s, c) => s + angle(c.building), 0) / kids(sec, b).length), ang.get(b)!);
    for (const c of sec.cards) { const leaf = !kids(sec, c.building).length; const a = angle(c.building); at.set(c.building, spot(a, ring(c, leaf, leaf ? k++ : 0, a))); }
    spans.set(sec.name, [from, t]);
  }
  // two nodes whose boxes touch (a picture and its two-line name, at the board's usual size) push apart along their rays: the outer
  // one out, the inner one in, a few px a round, inside the board, so the tree keeps its shape and no name lies over another
  const f = scaleOf(W, H), BW = 90 * f, BH = 66 * f, XM = W / 2 - 50, YT = H / 2 - 30, YB = H / 2 - 48;
  const ps = [...at.entries()].map(([b, q]) => ({ b, x: (q.x - 50) * W / 100, y: (q.y - 50) * H / 100 }));
  const clamp = (q: { x: number; y: number }): void => { q.x = Math.max(-XM, Math.min(XM, q.x)); q.y = Math.max(-YT, Math.min(YB, q.y)); };
  const TW = 150, TH = 34; // a sector name's box
  const relax = (rounds: number, tags: { x: number; y: number }[]): void => {
  for (let round = 0; round < rounds; round++) {
    let moved = false;
    for (const q of ps) for (const g of tags) { // off the sector names: a node under one moves in
      if (Math.abs(q.x - g.x) >= (BW + TW) / 2 || Math.abs(q.y + 9 * f - g.y) >= (BH + TH) / 2) continue;
      const r = Math.hypot(q.x, q.y) || 1; q.x -= (q.x / r) * 3; q.y -= (q.y / r) * 3; moved = true;
    }
    for (let i = 0; i < ps.length; i++) for (let k2 = i + 1; k2 < ps.length; k2++) {
      const p1 = ps[i]!, p2 = ps[k2]!;
      if (Math.abs(p1.x - p2.x) >= BW || Math.abs(p1.y - p2.y) >= BH) continue;
      const [o, n] = Math.hypot(p1.x, p1.y / 0.6) >= Math.hypot(p2.x, p2.y / 0.6) ? [p1, p2] : [p2, p1];
      const ro = Math.hypot(o.x, o.y) || 1, rn = Math.hypot(n.x, n.y) || 1;
      const dx = o.x - n.x, dy = o.y - n.y, dd = Math.hypot(dx, dy) || 1; // and apart from each other, so a pair jammed on a wall slides along it
      o.x += (o.x / ro) * 3 + (dx / dd) * 2; o.y += (o.y / ro) * 3 + (dy / dd) * 2; clamp(o);
      n.x -= (dx / dd) * 2; n.y -= (dy / dd) * 2;
      if (rn > 110) { n.x -= (n.x / rn) * 2; n.y -= (n.y / rn) * 2; }
      clamp(n);
      moved = true;
    }
    if (!moved) break;
  }
  };
  relax(300, []);
  // each sector's name, large, at the free spot nearest its middle along its rim (a name never lies over a node or another name)
  const used: { x: number; y: number }[] = [];
  const hits = (x: number, y: number): number => ps.filter(q => Math.abs(q.x - x) < (BW + TW) / 2 && Math.abs(q.y + 9 * f - y) < (BH + TH) / 2).length;
  const clear = (x: number, y: number): boolean => used.every(u => Math.abs(u.x - x) >= TW || Math.abs(u.y - y) >= TH);
  for (const [name, [a0, a1]] of spans) {
    const mid = (a0 + a1) / 2, tries: (Spot & { score: number })[] = [];
    for (let r = 1.2; r >= 0.35; r -= 0.05) for (let d = -8; d <= 8; d++) {
      const q = spot(mid + (d * (a1 - a0)) / 16, r);
      tries.push({ x: (q.x - 50) * W / 100, y: (q.y - 50) * H / 100, score: Math.abs(d) / 8 + (1.2 - r) * 1.5 }); // near its middle, out at its rim first
    }
    // free of nodes if it can be, else over the fewest; never over another sector's name
    const got = tries.filter(q => clear(q.x, q.y)).sort((u, v) => hits(u.x, u.y) - hits(v.x, v.y) || u.score - v.score)[0] ?? tries[0]!;
    used.push(got);
    label.set(name, { x: 50 + (got.x * 100) / W, y: 50 + (got.y * 100) / H, a: mid });
  }
  relax(200, used); // then the nodes make room for the names
  for (const q of ps) at.set(q.b, { x: 50 + (q.x * 100) / W, y: 50 + (q.y * 100) / H });
  return { at, label };
}

/** The nodes' size on a smaller board (a 1024 x 768 window): down to 0.8, so the tree still fits without a scroll. */
const scaleOf = (w: number, h: number): number => Math.max(0.8, Math.min(1, Math.sqrt((w * h) / (1146 * 640))));

/** The node's one mark: ▲N a built building's buys ready, 🔨 can build now, a red coin short, 🔒 behind its parent. */
const nodeMark = (c: BuildCard): ReactNode => (c.built ? (c.room && c.state === 'ready' ? <b className="bt-mk ready">🔨</b> : c.ready ? <b className="bt-up">▲{c.ready}</b> : null) // D-1103 point 930: another room can be built
  : c.state === 'ready' ? <b className="bt-mk ready">🔨</b> : c.state === 'short' ? <b className="bt-mk short">🪙</b> : <b className="bt-mk lock">🔒</b>);

/**
 * D-1192 (D-1103 points 778, 796, 797: "choosing "which building you want to build?" and it should immediately cost both prestige and
 * the building cost"; "the build menu for offering building should be a tree ish, eg kitchen locked behind farm"; "best if gamified too,
 * eg it stars in center and spread out"; "each area with tis own specializtion"): the build menu as a tree from the centre. The hub is
 * the company; each sector (Morale, Farmland, Industry, Prestige, Quests, Thralls) spreads out in its own colour with its name large;
 * every building is a node behind the one it needs, joined by a line. A press selects a node: the bar under the tree carries its
 * facts (what it is for, its one price, what it lacks) with Build (goods and gold, no ◆: point 2793), Buy & build when only stall goods are
 * short, and Open its upgrades (its own screen, built or not). A phone lists the sectors instead.
 */
export function BuildMenu({ s, cs, send, open, at: slot, onClose, onPick }: Pick<ScreenProps, 's' | 'cs' | 'send'> & { open: boolean; at?: Cell; onClose: () => void; onPick: (c: Choice) => void }) {
  // the sector with the most roots (Quests) at the top, where the wide board has the most room between neighbours
  const sectors = useMemo(() => (open ? [...buildMenu(s)].sort((a, z) => ORDER.indexOf(a.name) - ORDER.indexOf(z.name)) : []), [s, open]);
  const narrow = useNarrow();
  // the layout reads the board's real size (its nodes and names are px, so a smaller window spreads them to fit)
  const board = useRef<HTMLDivElement | null>(null), [size, setSize] = useState({ w: 1146, h: 640 });
  useEffect(() => {
    const el = board.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => { const r = el.getBoundingClientRect(); if (r.width > 0) setSize(z => (Math.abs(z.w - r.width) > 4 || Math.abs(z.h - r.height) > 4 ? { w: r.width, h: r.height } : z)); });
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, narrow]);
  const { at, label } = useMemo(() => treeLayout(sectors, size.w, size.h), [sectors, size]);
  const cards = sectors.flatMap(x => x.cards.map(c => ({ c, sec: x })));
  const [sel, setSel] = useState<string | null>(null);
  const picked = cards.find(x => x.c.building === sel) ?? cards.find(x => x.c.state === 'ready') ?? null;
  const door = (b: string): Choice | undefined => findChoice(cs, 'open', x => x.screen === 'research' && x.id === b);
  const go = (b: string): void => { const c = door(b); if (c) { onClose(); send(c); } };
  const pick = (c: Choice): void => { onPick(c); onClose(); };
  const built = cards.filter(x => x.c.built).length;
  const node = ({ c, sec }: { c: BuildCard; sec: BuildSector }, style?: { left: string; top: string }) => (
    <button key={c.building} type="button" className={`bt-node st-${c.state}${c.built ? ' built' : ''}${picked?.c.building === c.building ? ' on' : ''}`} style={{ ...style, ['--tone' as string]: SECTOR_TONE[sec.name] }}
      data-testid={`${c.built ? 'built' : c.state === 'locked' ? 'later' : 'build'}-${c.building}`} data-state={c.state} aria-pressed={picked?.c.building === c.building}
      onClick={() => setSel(c.building)} onDoubleClick={() => go(c.building)} {...tip([c.building, c.line, c.room ? `${c.room}: ${c.gate ?? c.why[0] ?? 'can be built'}` : c.built ? null : c.gate ?? c.why[0] ?? null], { named: true })}>
      <span className="bt-pic"><MenuArt name={c.building} grey={!c.built} />{nodeMark(c)}</span>
      <span className="bt-name">{c.building}</span>
    </button>
  );
  const p = picked?.c, here = p && slot && (!p.built || p.room) ? placeWhy(p.building, slot) : ''; // D-1200: the slot's own rule (Farm on the ground, the Mine below); D-1103 point 930: another room too
  const b = p?.choice && !here ? byId(cs, p.choice) : undefined, tu = p?.topUp && !here ? byId(cs, p.topUp.choice) : undefined;
  return (
    <Modal open={open} onClose={onClose} title={slot ? 'Which building goes here?' : 'Which building do you want to build?'} icon="🔨" wide testid="build">
      {narrow ? (
        <div className="bt-list">{sectors.map(x => (
          <section key={x.name} className="bt-lsec" data-lane={x.name} style={{ ['--tone' as string]: SECTOR_TONE[x.name] }}>
            <h4 className="bt-lhead">{x.icon} {x.label}</h4>
            <div className="bt-lnodes">{x.cards.map(c => node({ c, sec: x }))}</div>
          </section>
        ))}</div>
      ) : (
        <div className="btree" data-testid="build-tree" ref={board} style={{ ['--bts' as string]: scaleOf(size.w, size.h) }}>
          <svg className="bt-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {sectors.flatMap(x => x.cards.map(c => {
              const a = at.get(c.building)!, f = c.after && at.get(c.after) ? at.get(c.after)! : { x: 50, y: 50 };
              return <line key={c.building} x1={f.x} y1={f.y} x2={a.x} y2={a.y} stroke={SECTOR_TONE[x.name]} className={c.state === 'locked' && !c.built ? 'lock' : c.built ? 'got' : 'open'} />;
            }))}
          </svg>
          {sectors.map(x => { const l = label.get(x.name)!; return (
            <span key={x.name} className="bt-sector" data-lane={x.name} style={{ left: `${l.x}%`, top: `${l.y}%`, ['--tone' as string]: SECTOR_TONE[x.name] }}><span aria-hidden="true">{x.icon}</span> {x.label}</span>
          ); })}
          <span className="bt-hub" {...tip([companyName(s), `${built} buildings stand`])}><b>🏰</b><small>{built} built</small></span>
          {cards.map(x => { const a = at.get(x.c.building)!; return node(x, { left: `${a.x}%`, top: `${a.y}%` }); })}
        </div>
      )}
      {p && picked && (
        <div className="bt-bar" data-testid="build-picked" style={{ ['--tone' as string]: SECTOR_TONE[picked.sec.name] }}>
          <span className="bt-bpic"><MenuArt name={p.building} grey={!p.built} /></span>
          <div className="bt-bwhat">
            <b className="bt-bname">{p.building}</b> <span className="bt-bsec">{picked.sec.icon} {picked.sec.label}{p.after ? ` · after the ${p.after}` : ''}</span>
            <span className="bt-beff">{effectChip(p.building)} <span className="bt-bline">{p.line}{p.recipeLine ? ` · ${p.recipeLine}` : ''}</span></span>
          </div>
          <div className="bt-bbuy">
            {p.built && <span className="bt-bstate ok">✓ Built{p.ready ? ` · ▲${p.ready} upgrades ready` : ''}</span>}
            {/* D-1103 point 930 (the designer: "it should be built from the build menu"): a standing Dormitory or Prison builds another room here */}
            {p.built && !p.room ? null
              : b ? <ChoiceBtn c={b} send={pick} kind="go bm-btn" title={p.room ? cap(p.room) : undefined}>🔨 {p.room ? roomWord(p.building) : 'Build'} <Cost items={p.chips} size="sm" /></ChoiceBtn>
                : here ? <><button type="button" className="btn go bm-btn" disabled data-testid="build-here-no">🔨 {p.room ? roomWord(p.building) : 'Build'}</button><span className="bt-bwhy" data-testid="build-here-why">{p.building} {here}</span></>
                : <><Cost items={p.chips} size="sm" /><span className="bt-bwhy">{(p.gate ? [p.gate.charAt(0).toUpperCase() + p.gate.slice(1)] : p.why).join(' · ')}</span></>}
            {tu && p.topUp && <ChoiceBtn c={tu} send={pick} kind="small topup-btn" title="Buy & build"
              more={['Buys the missing goods at the stall first:', p.topUp.text, `then builds it (${p.topUp.gold} g at the stall on top of its price)`]}>🛒 Buy & build +{p.topUp.gold} g</ChoiceBtn>}{/* D-1157: short only of stall goods */}
            <button type="button" className="btn small" data-testid="bm-open" onClick={() => go(p.building)}>🌳 {p.built ? 'Its upgrades' : 'What it becomes'} ▸</button>
          </div>
        </div>
      )}
    </Modal>
  );
}

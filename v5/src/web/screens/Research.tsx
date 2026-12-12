// One building's upgrade screen (docs/design/research-screen.md; D-1192, D-1103 points 778, 796; D-0491, D-0492): opened from the
// Base screen's build menu (built or not), a building card's 🌳 or a tile's ▲N. One board that fits the view: the hero (its picture,
// step, role, key number), four step columns (each named step's picture on top, the extras it opens under it as compact tiles), the
// gold levels as coins, and the side panel (the picked node, its before and after from the engine, its costs, Build or Buy). An
// unbuilt building shows its whole board greyed with Build first: one purchase of its Prestige and its build. Every number and word
// comes from the engine's view models (week/research.ts); every buy is a listed engine choice with the text UI's id.

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Choice, GameState } from '../../engine/types';
import {
  buildingTree, gaugeScale, limitLines, prestigeBar, previewBuy, workChange, treeNodes, jobLine, treeJob, namesOf,
  type BuyPreview, type RNode, type RTree,
} from '../../engine/index';
import { buildingImg, byId } from '../look';
import { ChoiceBtn } from '../ui';
import { Chip, Cost, Delta, Drawer, Gauge, IconBtn, Panel, Pips, ScreenHead, num, tip, useNarrow } from '../kit';
import { Rest, TopUpBtn } from './parts';
import { RecipeNote } from './common';
import { JobWhoIcons } from '../icons';
import { GoodIcon, GoodLink, GoodOr } from '../GoodIcon';
import { GOODS } from '../../engine/data';
import { treeOf } from '../../engine/base/tree';
import { InUse } from './Building';
import type { ScreenProps } from './props';
import { setView, useResearchView } from '../researchView';
import './research.css';

type Send = ScreenProps['send'];
const MARK: Record<RNode['state'], string> = { owned: '✓', ready: '▲', short: '🪙', locked: '🔒', off: '⏸' };
const STATE_WORD: Record<RNode['state'], string> = { owned: 'Owned', ready: 'Can buy now', short: 'Short', locked: 'Locked', off: 'Switched off' };
const pickId = (n: RNode): string => `${n.building}/${n.key}`;
/** A step's or a building's picture: the building's art at that step (D-0317 sheets), grey until built. */
const art = (b: string, tier: number): string => buildingImg(b, Math.max(1, Math.min(4, tier)));

/** A building's picture at a step, grey until built; a building with no art yet shows its glyph instead. */
function BArt({ b, tier, grey, className }: { b: string; tier: number; grey?: boolean; className?: string }) {
  const src = art(b, tier), [bad, setBad] = useState('');
  if (bad === src) return <span className={`rs-noart${className ? ` ${className}` : ''}`} aria-hidden="true">{namesOf(b).icon}</span>;
  return <img className={`${className ?? ''}${grey ? ' grey' : ''}`.trim() || undefined} src={src} alt="" draggable={false} onError={() => setBad(src)} />;
}

/** D-1103 point 318: a Build node names each good it opens before its materials; a yield's line already names it. */
const named = (n: RNode): boolean => n.branch === 'research' || n.branch === 'build';
/** A node's tip lines: its name, its effect, then its gate or what it is short of, then where a missing good comes from. */
const nodeTip = (n: RNode): string[] => [n.name, n.line, ...(n.recipeLine ? [n.recipeLine] : []), ...(n.state === 'locked' && n.gate ? [n.gate] : n.why), ...(n.note ? [`${n.note}: ${n.sources.join(', ')}`] : []), ...(n.flavour ? [n.flavour] : [])];
/** The one number a tile wears (ui-language.md section 11 rule 2: facts as chips): "+10%", "+3.8", "+1 👤"; '' for none. */
function gain(n: RNode): string {
  const e = n.effect, a = e.amount;
  if (!(a > 0)) return '';
  if (e.unit === '%') return `+${num(a)}%`;
  if (e.unit === 'places') return `+${num(a)}`;
  return `+${num(a)}`;
}

/** One compact tile (a step's extra, a place, a gold coin): its icon, name, one gain chip and the state mark (▲ can buy now, a red
 *  coin short of its price); the effect line, the price and the rest are in the tip and the bar under the board. */
function Tile({ n, on, pick, coin }: { n: RNode; on: boolean; pick: (n: RNode) => void; coin?: boolean }) {
  const g = gain(n);
  return (
    <button type="button" className={`ub-tile st-${n.state}${coin ? ' coin' : ''}${on ? ' on' : ''}${n.idle ? ' idle' : ''}`} data-node={n.key} data-state={n.state} aria-pressed={on}
      onClick={() => pick(n)} {...tip(nodeTip(n), { named: true })}>
      <span className="ub-ic" aria-hidden="true"><GoodOr good={n.good ?? (n.key.startsWith('gold:') ? n.key.slice(5) : undefined)} icon={n.icon} /></span>
      {coin && n.key.startsWith('gold:') ? null : <span className="ub-tname">{n.name}</span>}{/* a good's coin: its picture says which good (the name is in the tip) */}
      <span className="ub-tside">
        {n.branch === 'gold' && !n.key.startsWith('auto') ? <span className="ub-lv">Lv {n.copies}</span> : MARK[n.state] && <span className={`ub-mark m-${n.state}`} aria-hidden="true">{MARK[n.state]}</span>}
        {g && <b className="ub-gain">{g}</b>}
        {n.note && <span className="ub-note" aria-hidden="true">!</span>}
      </span>
    </button>
  );
}

/** A column's head: the step's picture (grey until owned), its name, its gain and its price or gate; Build on an unbuilt building's
 *  first column (D-1192: one purchase of its Prestige and its build). */
function StepHead({ t, n, tier, on, pick }: { t: RTree; n: RNode | null; tier: number; on: boolean; pick: (n: RNode) => void }) {
  const built = t.state === 'built';
  if (!n) return (
    <div className="ub-step st-owned st-base" data-node="base">
      <span className="ub-pic"><BArt b={t.building} tier={1} grey={!built} /></span>
      <span className="ub-sname">{t.building}</span>
    </div>
  );
  const g = gain(n), priced = n.state === 'ready' || n.state === 'short';
  return (
    <button type="button" className={`ub-step st-${n.state}${on ? ' on' : ''}`} data-node={n.key} data-state={n.state} aria-pressed={on} onClick={() => pick(n)} {...tip(nodeTip(n), { named: true })}>
      <span className="ub-pic"><BArt b={t.building} tier={tier} grey={n.state !== 'owned'} />{MARK[n.state] && <span className={`ub-mark m-${n.state}`} aria-hidden="true">{MARK[n.state]}</span>}</span>
      <span className="ub-sname">{n.branch === 'build' ? `🔨 ${n.name}` : n.name}{g && <b className="ub-gain">{g}</b>}</span>
      {priced && n.chips.length > 0 ? <span className="ub-price"><Cost items={n.chips} size="sm" /></span>
        : n.state === 'locked' && n.gate ? <span className="ub-gate">{n.gate}</span> : null}
    </button>
  );
}

/** The before and after, from the engine's preview (the state stepped by the buy): the key number as a gauge with its ghost. */
function PreviewBox({ s, p, n }: { s: GameState; p: BuyPreview; n: RNode }) {
  if (!p.ok) return null;
  const k = p.key, full = n.building && s.base.buildings[n.building] ? gaugeScale(s, n.building, k.good ?? undefined) : 0, top = Math.max(full, k.before, k.after, 1);
  const changed = (a: number, z: number): boolean => Math.abs(a - z) > 0.05;
  return (
    <div className="rs-preview" data-testid="rs-preview">
      {k.label && changed(k.before, k.after) && (
        <div className="rs-pkey">
          <span className="rs-plabel"><GoodOr good={k.good} icon={k.icon} /> {k.label}{k.unit ? ` ${k.unit}` : ''}</span>
          <Gauge value={k.before} ghost={k.after} max={top} tone={n.goals.includes('Morale') ? 'morale' : n.goals.includes('Prestige') ? 'prestige' : 'gold'} size="md"
            label={<Delta from={k.before} to={k.after} />} tip={[`${k.label} now ${num(k.before)}`, `after ${num(k.after)}`, full ? `full at this step: ${num(full)}` : null]} />
        </div>
      )}
      {p.goods.length > 1 && <div className="rs-pgoods">{p.goods.filter(g => changed(g.before, g.after)).map(g => <Chip key={g.good} icon={<GoodOr good={g.good} icon={g.icon} />} n={g.after} delta={g.after - g.before} size="sm" tip={[g.good, `${num(g.before)} → ${num(g.after)} a week`]} />)}</div>}
      {workChange(p) && <div className="rs-pline" data-testid="rs-pwork">⚒️ {workChange(p)}</div>}
      {changed(p.morale.before, p.morale.after) && <div className="rs-pline">🙂 Morale a merc <Delta from={p.morale.before} to={p.morale.after} /></div>}
      {p.levelling > 0 && <div className="rs-pline ok">⤒ {p.levelling} reach their next level</div>}
      {p.held.before !== p.held.after && <div className="rs-pline">◆ held <Delta from={p.held.before} to={p.held.after} /> <span className="rs-when">counts at End week</span></div>}
      {p.free.before !== p.free.after && <div className="rs-pline">◆ free <Delta from={p.free.before} to={p.free.after} /></div>}
      {p.topped && <div className="rs-when">with the gold and goods it is short of</div>}
    </div>
  );
}

/** The side panel (research-screen.md "Picking a node"), in the text UI's order: name, effect, the before and after, what it needs,
 *  the costs, the button (a verb and its price, or the reasons it can't be bought, one a line). */
function SidePanel({ s, cs, send, n, t }: { s: GameState; cs: Choice[]; send: Send; n: RNode | null; t: RTree }) {
  if (!n) return <Panel className="rs-side" testid="rs-side"><p className="rs-empty">Pick anything to see what it does.</p></Panel>;
  const p = previewBuy(s, n), c = n.choice ? byId(cs, n.choice) : undefined;
  const step = n.row > 0 && n.row < 4 && n.branch !== 'step' && n.branch !== 'gold' ? t.rows.find(r => r.tier === n.row + 1) : undefined;
  const where = [t.building, n.branch === 'gold' ? 'Gold levels' : step?.name].filter(Boolean).join(' · ');
  const verb = n.branch === 'build' ? 'Build' : n.branch === 'research' ? 'Research' : 'Buy';
  // D-1103 point 1420: the good the node is about (its own, else its key's: "yield:woodenware", "gold:wheat")
  const uses = treeOf(t.building).find(x => x.id === n.key)?.consumes ?? []; // D-1103 point 1434 (the designer: "toggles in upgrade screen should also be clickable the goods")
  const kg = /^(yield|gold):/.test(n.key) ? n.key.slice(n.key.indexOf(':') + 1) : undefined, ng = n.good ?? (kg && GOODS[kg] ? kg : undefined);
  return (
    <Panel className="rs-side" testid="rs-side">
      <div className="rs-c1">
        <div className="rs-shead">
          <span className="rs-sic" aria-hidden="true"><GoodOr good={n.good} icon={n.icon} /></span>
          <div><h3 className="rs-sname">{n.name}</h3><span className="rs-where">{where}</span> <span className={`rs-state st-${n.state}`}>{STATE_WORD[n.state]}</span></div>
        </div>
        {n.flavour && <p className="rs-flavour">{n.flavour}</p>}
        {ng && <GoodLink good={ng} className="rs-goodlink"><GoodIcon good={ng} /> What is {ng} for? ▸</GoodLink>}{/* D-1103 point 1420 */}
        {uses.length > 0 && <p className="rs-uses" data-testid="rs-uses">Uses {uses.map((g, i) => <span key={g}>{i > 0 && ' or '}<GoodLink good={g} /></span>)}</p>}{/* D-1103 point 1434: a toggle's goods, each a link to its card */}
      </div>
      <div className="rs-c2">
        <p className="rs-sline">{n.line}</p>
        <RecipeNote rs={n.recipes} named={named(n)} />
        <PreviewBox s={s} p={p} n={n} />
      </div>
      <div className="rs-c3">
        {(step?.step || n.gate || n.note) && (
          <ul className="rs-needs" aria-label="Needs">
            {step?.step && <li className={step.step.state === 'owned' ? 'ok' : 'no'}>{step.step.state === 'owned' ? '✓' : '🔒'} {step.step.name}</li>}
            {n.state === 'locked' && n.gate && !step?.step && <li className="no">🔒 {n.gate}</li>}
            {n.note && <li className="warn">! {n.note}: {n.sources.join(', ')}</li>}
          </ul>
        )}
        {n.state === 'owned' ? <p className="rs-owned">✓ Owned</p>
          : c ? <ChoiceBtn c={c} send={send} kind="go rs-buy">{verb} <Cost items={n.chips} size="sm" /></ChoiceBtn>
            : <>{n.chips.length > 0 && <div className="rs-costs"><Cost items={n.chips} size="sm" /></div>}
              <ul className="rs-why" data-testid="rs-why">{(n.why.length ? n.why : ['Not now']).map((w, i) => <li key={i}>{w}</li>)}</ul>
              {n.topUp && <TopUpBtn c={byId(cs, n.topUp.choice)} send={send} kind="go rs-buy" verb={n.branch === 'build' ? 'build' : 'upgrade'} />}</>}
      </div>
    </Panel>
  );
}

/** The hero (ui-language.md section 11 rule 1: lead with the outcome): the picture at its step, the name, the step pips, the role,
 *  who works it, and the one key number as a gauge (the picked buy's after as its ghost). */
function Hero({ s, t, preview }: { s: GameState; t: RTree; preview: BuyPreview | null }) {
  const k = t.key, built = t.state === 'built';
  const same = !!preview?.ok && !!preview.key.label && (k.kind !== 'goods' || preview.key.icon === k.icon);
  const after = same ? preview!.key.after : null, full = built ? gaugeScale(s, t.building) : 0, top = Math.max(full, k.value, after ?? 0, 1);
  const tj = treeJob(t.building);
  return (
    <header className="ub-hero" data-testid="rs-hero">
      <BArt className="ub-hart" b={t.building} tier={t.tier || 1} grey={!built} />
      <div className="ub-hinfo">
        <h3 className="ub-hname">{built ? <>{t.stepName} <Pips n={t.tier} max={4} tip={[t.stepName]} /></> : <span className="ub-hstep">not built yet</span>}</h3>
        <p className="rs-role">{t.role}</p>
        {tj && <p className="rs-job" data-testid="rs-job"><span aria-hidden="true">👤</span> {jobLine(t.building)} <JobWhoIcons j={tj} small /></p>}
        {(t.building === 'Dormitory' || t.building === 'Prison') && <p className="rs-limits" data-testid="rs-limits">{limitLines(s).join(' · ')}</p>}
      </div>
      {built && (
        <div className="ub-key">
          <span className="ub-klabel"><GoodOr good={k.good} icon={k.icon} /> {k.kind === 'goods' ? 'a week' : `${k.label}${k.unit ? ` ${k.unit}` : ''}`}</span>
          <Gauge value={k.value} max={top} ghost={after ?? undefined} tone={k.kind === 'need' ? 'morale' : k.kind === 'prestige' ? 'prestige' : 'gold'} size="md"
            label={after != null && Math.abs(after - k.value) > 0.05 ? <Delta from={k.value} to={after} /> : num(k.value)} tip={[`${k.label} this week ${num(k.value)}`, `${t.stepName}: full at ${num(full)}`]} />
          <span className="rs-kend" data-testid="rs-kend">{t.stepName}: full{k.atTarget ? ' · at target' : ''}</span>
        </div>
      )}
    </header>
  );
}

/** The board: four step columns (the step's picture, then what it opens) and the gold coins under them. */
function Board({ t, pickKey, pick }: { t: RTree; pickKey: string | null; pick: (n: RNode) => void }) {
  const col = (tier: number) => {
    const r = t.rows.find(x => x.tier === tier), build = tier === 1 ? r?.nodes.find(n => n.branch === 'build') ?? null : null;
    const head = tier === 1 ? build : r?.step ?? null, rest = (r?.nodes ?? []).filter(n => n !== head);
    return (
      <section key={tier} className={`ub-col${head?.state === 'owned' || (tier === 1 && t.state === 'built') ? ' got' : ''}`} data-row={tier}>
        {(head || tier === 1) && <StepHead t={t} n={head} tier={tier} on={!!head && pickKey === pickId(head)} pick={pick} />}
        <div className="ub-list">{rest.map(n => <Tile key={n.key} n={n} on={pickKey === pickId(n)} pick={pick} />)}</div>
      </section>
    );
  };
  return (
    <div className="ub-board" data-testid="rs-tree" data-building={t.building}>
      <div className="ub-cols">{[1, 2, 3, 4].map(col)}</div>
      {t.gold.length > 0 && (
        <div className="ub-gold" data-row="gold">
          <span className="ub-gtitle" {...tip(['Gold levels', 'again and again'])}>🪙</span>
          {t.gold.map(n => <Tile key={n.key} n={n} coin on={pickKey === pickId(n)} pick={pick} />)}
        </div>
      )}
    </div>
  );
}

/** The upgrade selector (the board, the picked node's side panel, the reveal): the upgrade screen's body, and embedded in a building's
 *  card (D-1103 point 1445, the designer: "pls embed the upgrade selector in buildings directly"). `hero`: the upgrade screen's head. */
export function UpgradeBoard({ s, cs, send, name, hero = false }: { s: GameState; cs: Choice[]; send: Send; name: string; hero?: boolean }) {
  const view = useResearchView(), narrow = useNarrow();
  const tree = useMemo(() => buildingTree(s, name), [s, name]);
  const nodes = useMemo(() => treeNodes(tree), [tree]);
  // the pick: the viewer's, else Build on an unbuilt building, else the first buy that can be made now
  const picked = useMemo(() => nodes.find(n => pickId(n) === view.pick) ?? nodes.find(n => n.branch === 'build') ?? nodes.find(n => n.state === 'ready') ?? null, [nodes, view.pick]);
  const preview = useMemo(() => (picked ? previewBuy(s, picked) : null), [s, picked]);
  const [reveal, setReveal] = useState<{ img: string | null; text: string } | null>(null);
  const [sheet, setSheet] = useState(false);
  const last = useRef<{ key: string; branch: RNode['branch']; name: string } | null>(null);

  const pick = (n: RNode): void => { setView({ pick: pickId(n) }); if (narrow) setSheet(true); };
  // a buy: the node flips; the pick moves to the next buy (repeat buys are one click each); a named step or a new building plays its reveal
  const sendBuy: Send = c => {
    const n = nodes.find(x => x.choice === c.id || x.topUp?.choice === c.id);
    if (n) last.current = { key: n.key, branch: n.branch, name: n.name };
    send(c);
  };
  useEffect(() => {
    const l = last.current;
    if (!l) return;
    last.current = null;
    const n = nodes.find(x => x.key === l.key);
    if (l.branch === 'build' && tree.state === 'built') setReveal({ img: art(name, 1), text: `Your ${name} stands!` });
    else if (n?.branch === 'step' && n.state === 'owned') setReveal({ img: art(name, tree.tier || 1), text: `Your ${name} is now a ${n.name}!` });
    if (!n || n.state === 'owned' || n.state === 'locked') setView({ pick: null });
  }, [s]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!reveal) return;
    const t = window.setTimeout(() => setReveal(null), 2600);
    return () => window.clearTimeout(t);
  }, [reveal]);

  const side = <SidePanel s={s} cs={cs} send={sendBuy} n={picked} t={tree} />;
  return (
    <>
      {hero && <Hero s={s} t={tree} preview={preview} />}
      <Board t={tree} pickKey={picked ? pickId(picked) : null} pick={pick} />
      {!narrow && side}
      {narrow && <Drawer open={sheet && !!picked} onClose={() => setSheet(false)} title={picked?.name ?? ''} testid="rs-sheet">{side}</Drawer>}
      {reveal && (
        <button type="button" className="rs-reveal" onClick={() => setReveal(null)} data-testid="rs-reveal" aria-live="polite">
          {reveal.img && <img src={reveal.img} alt="" draggable={false} />}
          <span>{reveal.text}</span>
        </button>
      )}
    </>
  );
}

export function Research({ s, cs, send }: ScreenProps) {
  const name = s.screen.id ?? '', pb = prestigeBar(s), card = byId(cs, 'card');
  return (
    <section className="screen research" data-testid="research">
      <ScreenHead title={name} icon="🌳" cs={cs} send={send} right={
        <div className="rs-top" data-testid="rs-top">
          <Chip icon="◆" n={pb.free} text="free" size="sm" tone="prestige" tip={['Prestige', `${pb.free} free of ${pb.held} held · ${pb.inUse} in use`, `after this week ${pb.projected}`]} />
          <InUse s={s} name={name} cs={cs} send={send} />
          {card && <span data-testid="rs-card"><IconBtn icon="⋯" tip={[`${name}: card`]} c={card} send={send} /></span>}
        </div>
      } />
      <UpgradeBoard s={s} cs={cs} send={send} name={name} hero />
      <Rest cs={cs} send={send} handled={['research', 'build', 'open', 'disable', 'enable', 'buy', 'buyAndUpgrade', 'boost', 'goldLevel']} />
    </section>
  );
}

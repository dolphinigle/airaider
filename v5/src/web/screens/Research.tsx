// Research (docs/design/research-screen.md; D-0491, D-0492, D-0453): one screen, no tabs. A top bar (gold, the Prestige gauge that
// opens the upkeep drawer, the next prize, Map), the "I want more" chips (Morale shows the six needs), the Ready now strip, the rail
// of buildings by lane, the centre (one building's tree: Build, each named step with its extras, the gold row; or the research
// map), and the side panel (the picked node, its before and after from the engine, what it needs, its costs, Buy). Every number and
// word comes from the engine's view models (week/research.ts); every buy is a listed engine choice with the text UI's id.

import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKey } from 'react';
import type { Choice, GameState } from '../../engine/types';
import {
  GOALS, LANE_BUILDINGS, buildingTree, gaugeScale, limitLines, manpowerWords, mpText, pastCapText, namesOf, defaultBuilding, libraryOpen, needsBar, prestigeBar, previewBuy, workChange, readyCount, readyList, globalNodes, GLOBAL_LANE, researchMap, treeNodes, upkeep, upkeepState,
  type BuyPreview, type CostItem, type Goal, type MapCard, type RNode, type RTree, jobLine, treeJob
} from '../../engine/index';
import { buildingImg, byId } from '../look';
import { ChoiceBtn } from '../ui';
import { Badge, Chip, Cost, Delta, Drawer, Gauge, IconBtn, Panel, Pips, ScreenHead, num, tip, useNarrow } from '../kit';
import { Rest, TopUpBtn } from './parts';
import { RecipeNote } from './common';
import { JobWhoIcons } from '../icons';
import { GoodOr } from '../GoodIcon';
import type { ScreenProps } from './props';
import { getView, setView, useResearchView } from '../researchView';
import './research.css';

type Send = ScreenProps['send'];
const MARK: Record<RNode['state'], string> = { owned: '✓', ready: '▲', short: '', locked: '🔒', off: '⏸' };
const STATE_WORD: Record<RNode['state'], string> = { owned: 'Owned', ready: 'Can buy now', short: 'Short', locked: 'Locked', off: 'Switched off' };
const pickId = (n: RNode): string => `${n.building}/${n.key}`;
const GOAL_ICON = Object.fromEntries(GOALS.map(g => [g.goal, g.icon])) as Record<Goal, string>;
/** With an "I want more" chip on (research-screen.md "States"): matches keep full colour and show the goal icon, the rest fade. */
const goalAttr = (goal: Goal | null, goals: Goal[]): { 'data-goal-match'?: '1' | '0' } => (goal ? { 'data-goal-match': goals.includes(goal) ? '1' : '0' } : {});
const GoalMark = ({ goal, goals }: { goal: Goal | null; goals: Goal[] }) => (goal && goals.includes(goal) ? <span className="rs-gmark" aria-hidden="true">{GOAL_ICON[goal]}</span> : null);
/** A step's or a building's picture: the building's art at that step (D-0317 sheets), grey until built. */
const art = (b: string, tier: number): string => buildingImg(b, Math.max(1, Math.min(4, tier)));

/** A building's picture at a step, grey until built; a building with no art yet shows its glyph instead. */
function BArt({ b, tier, grey, className }: { b: string; tier: number; grey?: boolean; className?: string }) {
  const src = art(b, tier), [bad, setBad] = useState('');
  if (bad === src) return <span className={`rs-noart${className ? ` ${className}` : ''}`} aria-hidden="true">{namesOf(b).icon}</span>;
  return <img className={`${className ?? ''}${grey ? ' grey' : ''}`.trim() || undefined} src={src} alt="" draggable={false} onError={() => setBad(src)} />;
}

/** A building's build cost beside its research price ("then build 🪵0.8 🪙17"): paid after the research, on the Base screen. */
const ThenBuild = ({ items, word = 'then build' }: { items?: readonly CostItem[]; word?: string }) =>
  (items?.length ? <span className="rs-then" data-testid="rs-then">{word} <Cost items={items} size="sm" /></span> : null);

/** The node a pick names, in its building's tree (or the relic-slot research). */
function findPick(s: GameState, id: string | null): RNode | null {
  if (!id) return null;
  const [b, key] = [id.slice(0, id.indexOf('/')), id.slice(id.indexOf('/') + 1)];
  if (!b) return globalNodes(s).find(n => n.key === key) ?? null;
  return treeNodes(buildingTree(s, b)).find(n => n.key === key) ?? null;
}

/** D-1103 point 318: a research or Build node names each good it opens before its materials; a yield's line already names it. */
const named = (n: RNode): boolean => n.branch === 'research' || n.branch === 'build';

/** A node's tip lines: its name, its effect, then its gate or what it is short of, then where a missing good comes from. */
const nodeTip = (n: RNode): string[] => [n.name, n.line, ...(n.recipeLine ? [n.recipeLine] : []), ...(n.state === 'locked' && n.gate ? [n.gate] : n.why), ...(n.note ? [`${n.note}: ${n.sources.join(', ')}`] : []), ...(n.flavour ? [n.flavour] : [])];

/** One node of a tree (research-screen.md "Node anatomy"): its icon (a step's picture), name, effect line, price chips until owned
 *  (a locked node's too, so the price is known before the buys that open it; Research adds the build cost), its gate when locked,
 *  at most two badges (the state mark; an amber note, or a gold level's pips). */
function NodeTile({ n, on, pick, size = 'md', goal = null }: { n: RNode; on: boolean; pick: (n: RNode) => void; size?: 'lg' | 'md' | 'pill'; goal?: Goal | null }) {
  const priced = n.state !== 'owned';
  return (
    <button type="button" className={`rs-node ${size} st-${n.state}${on ? ' on' : ''}${n.idle ? ' idle' : ''}`} data-node={n.key} data-state={n.state} aria-pressed={on} {...goalAttr(goal, n.goals)}
      onClick={() => pick(n)} {...tip(nodeTip(n), { named: true })}>
      {size === 'lg' && n.tier != null && n.building
        ? <span className="rsx-pic"><BArt b={n.building} tier={n.tier} /></span>
        : <span className="rsx-ic" aria-hidden="true"><GoodOr good={n.good} icon={n.icon} /></span>}
      <span className="rs-nbody">
        <span className="rs-nname">{n.name}</span>
        <span className="rs-line">{n.line}</span>
        <RecipeNote rs={n.recipes} named={named(n)} />
        {priced && n.chips.length > 0 && <span className="rs-chips"><Cost items={n.chips} size="sm" /><ThenBuild items={n.then} /></span>}
        {n.state === 'locked' && n.gate && <span className="rs-gate">{n.gate}</span>}
      </span>
      <span className="rs-marks">
        <GoalMark goal={goal} goals={n.goals} />
        {n.branch === 'gold' ? <span className="rs-lv">Lv {n.copies}</span> : MARK[n.state] && <span className={`rs-mark m-${n.state}`} aria-hidden="true">{MARK[n.state]}</span>}
        {n.note && <span className="rs-note" aria-hidden="true">!</span>}
      </span>
    </button>
  );
}

/** The before and after, from the engine's preview (the state stepped by the buy): the key number as a gauge with its ghost. */
function PreviewBox({ s, p, n }: { s: GameState; p: BuyPreview; n: RNode }) {
  if (!p.ok) return null;
  const k = p.key, full = n.building ? gaugeScale(s, n.building, k.good ?? undefined) : 0, top = Math.max(full, k.before, k.after, 1);
  const changed = (a: number, z: number): boolean => Math.abs(a - z) > 0.05;
  return (
    <div className="rs-preview" data-testid="rs-preview">
      {k.label && (
        <div className="rs-pkey">
          <span className="rs-plabel"><GoodOr good={k.good} icon={k.icon} /> {k.label}{k.unit ? ` ${k.unit}` : ''}</span>
          <Gauge value={k.before} ghost={k.after} max={top} tone={n.goals.includes('Morale') ? 'morale' : n.goals.includes('Prestige') ? 'prestige' : 'gold'} size="lg"
            label={<Delta from={k.before} to={k.after} />} tip={[`${k.label} now ${num(k.before)}`, `after ${num(k.after)}`, n.building ? `full at this step: ${num(full)}` : null]} />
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
function SidePanel({ s, cs, send, n, tree, open, away }: { s: GameState; cs: Choice[]; send: Send; n: RNode | null; tree: RTree | null; open: (b: string) => void; away: boolean }) {
  if (!n) return <Panel className="rs-side" testid="rs-side"><p className="rs-empty">Pick anything to see what it does.</p></Panel>;
  const p = previewBuy(s, n), c = n.choice ? byId(cs, n.choice) : undefined;
  const where = n.building ? [n.building, n.branch !== 'step' && n.row > 0 && n.branch !== 'gold' ? tree?.rows.find(r => r.tier === n.row + 1)?.name : n.branch === 'gold' ? 'Gold levels' : null].filter(Boolean).join(' · ') : 'every building';
  const parentStep = tree && n.row > 0 && n.branch !== 'step' && n.branch !== 'gold' ? tree.rows.find(r => r.tier === n.row + 1)?.step : null;
  const verb = n.branch === 'research' ? 'Research' : n.branch === 'build' ? 'Build' : 'Buy';
  return (
    <Panel className="rs-side" testid="rs-side">
      <div className="rs-shead">
        <span className="rs-sic" aria-hidden="true"><GoodOr good={n.good} icon={n.icon} /></span>
        <div><h3 className="rs-sname">{n.name}</h3><span className="rs-where">{where}</span></div>
        <span className={`rs-state st-${n.state}`}>{n.branch === 'build' && n.state === 'locked' && n.gate === 'build it on the Base screen' ? 'On the Base' : STATE_WORD[n.state]}</span>
      </div>
      {n.flavour && <p className="rs-flavour">{n.flavour}</p>}
      <p className="rs-sline">{n.line}</p>
      <RecipeNote rs={n.recipes} named={named(n)} />
      <PreviewBox s={s} p={p} n={n} />
      {(parentStep || n.gate || n.note) && (
        <ul className="rs-needs" aria-label="Needs">
          {parentStep && <li className={parentStep.state === 'owned' ? 'ok' : 'no'}>{parentStep.state === 'owned' ? '✓' : '🔒'} {parentStep.name}</li>}
          {n.state === 'locked' && n.gate && !parentStep && <li className="no">🔒 {n.gate}</li>}
          {n.note && <li className="warn">! {n.note}: {n.sources.join(', ')}</li>}
        </ul>
      )}
      {n.chips.length > 0 && n.state !== 'owned' && <div className="rs-costs"><Cost items={n.chips} /><ThenBuild items={n.then} /></div>}
      {n.state === 'owned' ? <p className="rs-owned">✓ Owned</p>
        : c ? <ChoiceBtn c={c} send={send} kind="go rs-buy">{verb} <Cost items={n.chips} size="sm" /></ChoiceBtn>
          : <><ul className="rs-why" data-testid="rs-why">{(n.why.length ? n.why : ['Not now']).map((w, i) => <li key={i}>{w}</li>)}</ul>
            {n.topUp && <TopUpBtn c={byId(cs, n.topUp.choice)} send={send} kind="go rs-buy" />}</>}
      {n.building && away && <button type="button" className="btn small" data-testid="rs-open" onClick={() => open(n.building)}>Open {n.building} ▸</button>}
    </Panel>
  );
}

/** One building's tree (research-screen.md "Desktop, building view"): the header with its picture, role and key number, then one
 *  row per step (the step tile left, the extras it opens right), then the gold row. */
function TreeView({ s, t, pickKey, pick, preview, cs, send, goal }: { s: GameState; t: RTree; pickKey: string | null; pick: (n: RNode) => void; preview: BuyPreview | null; cs: Choice[]; send: Send; goal: Goal | null }) {
  const k = t.key, built = t.state === 'built';
  const card = cs.find(c => c.cmd.t === 'open' && c.cmd.screen === 'building' && c.cmd.id === t.building);
  // the preview's key is this tree's key number only when it reads the same good (a gold level on another good has its own)
  const same = !!preview?.ok && !!preview.key.label && (k.kind !== 'goods' || preview.key.icon === k.icon);
  const after = same ? preview!.key.after : null, full = built ? gaugeScale(s, t.building) : 0, top = Math.max(full, k.value, after ?? 0, 1);
  return (
    <div className="rs-tree" data-testid="rs-tree" data-building={t.building}>
      <header className="rs-thead">
        <BArt className="rs-tart" b={t.building} tier={t.tier || 1} grey={!built} />
        <div className="rs-tinfo">
          <h3 className="rs-tname">{t.building}{built && t.tier > 1 && <span className="rs-step"> · {t.stepName}</span>}
            {card && <span className="rs-tcard" data-testid="rs-card"><IconBtn icon="⋯" size="sm" tip={[`${t.building}: card`]} c={card} send={send} /></span>}</h3>
          <p className="rs-role">{t.role}</p>
          {treeJob(t.building) && <p className="rs-job" data-testid="rs-job"><span aria-hidden="true">👤</span> {jobLine(t.building)} <JobWhoIcons j={treeJob(t.building)!} small /></p>}
          {(t.building === 'Dormitory' || t.building === 'Prison') && <ul className="rs-limits" data-testid="rs-limits">{limitLines(s).map(l => <li key={l}>{l}</li>)}{pastCapText(s, t.building) && <li className="warn">{pastCapText(s, t.building)}</li>}</ul>}
          {built && (
            <div className="rs-key">
              <span className="rs-klabel"><GoodOr good={k.good} icon={k.icon} /> {k.kind === 'goods' ? 'a week' : `${k.label}${k.unit ? ` ${k.unit}` : ''}`}</span>
              <Gauge value={k.value} max={top} ghost={after ?? undefined} tone={k.kind === 'need' ? 'morale' : k.kind === 'prestige' ? 'prestige' : 'gold'} size="md"
                label={after != null && Math.abs(after - k.value) > 0.05 ? <Delta from={k.value} to={after} /> : num(k.value)} tip={[`${k.label} this week ${num(k.value)}`, `${t.stepName}: full at ${num(full)}`]} />
              <span className="rs-kend" data-testid="rs-kend">{t.stepName}: full</span>
              {k.atTarget && <span className="rs-attarget" data-testid="rs-attarget" {...tip(['At target', 'Its make-until target stops it this week', 'The number is what it can make'])}>at target</span>}
              <Pips n={t.tier} max={4} tip={[t.stepName]} />
            </div>
          )}
          {t.ready > 0 && <span className="rs-ready-n"><Badge kind="count" n={t.ready} tip={[`${t.ready} can be bought now`]} /> ready</span>}
        </div>
      </header>
      {t.rows.map(r => (
        <section key={r.tier} className={`rs-row${r.step && r.step.state === 'owned' ? ' got' : ''}`} data-row={r.tier}>
          <div className="rs-rstep">
            {r.step ? <NodeTile n={r.step} size="lg" on={pickKey === pickId(r.step)} pick={pick} goal={goal} />
              : <div className="rs-node lg st-base"><span className="rsx-pic"><BArt b={t.building} tier={1} grey={!built} /></span><span className="rs-nbody"><span className="rs-nname">{t.building}</span></span></div>}
          </div>
          <div className="rs-extras">{r.nodes.map(n => <NodeTile key={n.key} n={n} on={pickKey === pickId(n)} pick={pick} goal={goal} />)}</div>
        </section>
      ))}
      {t.gold.length > 0 && (
        <section className="rs-row gold" data-row="gold">
          <h4 className="rs-gtitle">🪙 Gold levels, again and again</h4>
          <div className="rs-extras">{t.gold.map(n => <NodeTile key={n.key} n={n} size="pill" on={pickKey === pickId(n)} pick={pick} goal={goal} />)}</div>
        </section>
      )}
    </div>
  );
}

/** The research map (research-screen.md "map view"): the five lanes, each building's card in its column (your start, next, later). */
function MapView({ s, pickB, pickCard, goal }: { s: GameState; pickB: string | null; pickCard: (c: MapCard) => void; goal: Goal | null }) {
  const lanes = useMemo(() => researchMap(s), [s]);
  const gn = globalNodes(s);
  return (
    <div className="rs-map" data-testid="rs-map">
      <div className="rs-mcols" aria-hidden="true"><span /><span>Your start</span><span>Next</span><span>Later</span></div>
      {lanes.map(l => (
        <section key={l.name} className="rs-lane" data-lane={l.name}>
          <h4 className="rs-lhead">{l.icon} {l.label}{l.next != null && <span className="rs-ramp">next research ◆{l.next}, each one +{l.ramp}</span>}</h4>
          <div className="rs-lcols">
            {[0, 1, 2].map(d => (
              <div key={d} className="rs-lcol">
                {l.cards.filter(c => Math.min(2, c.depth) === d).map(c => (
                  <button key={c.building} type="button" className={`rs-card st-${c.state}${pickB === c.building ? ' on' : ''}`} data-card={c.building} onClick={() => pickCard(c)} {...goalAttr(goal, c.goals)}
                    {...tip([c.building, c.line, c.recipeLine || null, c.state === 'locked' ? `after ${c.parent ?? ''}` : c.badge], { named: true })}>
                    <BArt b={c.building} tier={c.tier || 1} grey={c.state !== 'built'} />
                    <span className="rs-cbody"><span className="rs-cname">{c.building}<GoalMark goal={goal} goals={c.goals} /></span><span className="rs-cline">{c.line}{c.badge && <b className={`rs-cbadge${c.ready ? ' hot' : ''}`}> · {c.badge}</b>}</span><RecipeNote rs={c.recipes} named /><ThenBuild items={c.build} word={c.state === 'researched' ? 'build' : 'then build'} /></span>
                  </button>
                ))}
                {d === 1 && gn.filter(rn => GLOBAL_LANE[rn.key] === l.name).map(rn => (
                  <button key={rn.key} type="button" className={`rs-card st-${rn.state === 'owned' ? 'built' : rn.state === 'locked' ? 'locked' : 'open'}${pickB === rn.key ? ' on' : ''}`} data-card={rn.key} {...goalAttr(goal, rn.goals)}
                    {...tip([rn.name, rn.line, ...(rn.state === 'locked' && rn.gate ? [rn.gate] : rn.why)], { named: true })}
                    onClick={() => pickCard({ building: rn.key, lane: l.name, depth: 1, parent: null, icon: rn.icon, state: 'open', tier: 0, stepName: '', line: rn.line, research: 0, ready: 0, badge: '', goals: rn.goals })}>
                    <span className="rs-cic" aria-hidden="true">{rn.icon}</span>
                    <span className="rs-cbody"><span className="rs-cname">{rn.name}</span><span className="rs-cline">{rn.line}</span></span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/** The rail (research-screen.md "Navigation"): Map, then every building in the five lanes, each with its thumbnail and one mark. */
function Rail({ s, current, map, open, toggleMap, goal }: { s: GameState; current: string; map: boolean; open: (b: string) => void; toggleMap: () => void; goal: Goal | null }) {
  const lanes = useMemo(() => researchMap(s), [s]);
  return (
    <nav className="rs-rail" aria-label="Buildings" data-testid="rs-rail">
      <button type="button" className={`rs-rmap${map ? ' on' : ''}`} aria-pressed={map} onClick={toggleMap}>🗺️ Map</button>
      {lanes.map(l => (
        <div key={l.name} className="rs-rlane">
          <span className="rs-rlname">{l.icon} {l.label}</span>
          {l.cards.map(c => (
            <button key={c.building} type="button" className={`rs-rb st-${c.state}${!map && current === c.building ? ' on' : ''}`} data-rail={c.building} onClick={() => open(c.building)} {...goalAttr(goal, c.goals)}
              {...tip([c.building, c.line, c.state === 'locked' ? `after ${c.parent ?? ''}` : c.state === 'open' ? `research ◆${c.research}` : c.ready ? `${c.ready} ready` : null], { named: true })}
              aria-current={!map && current === c.building ? 'true' : undefined}>
              <BArt b={c.building} tier={c.tier || 1} grey={c.state !== 'built'} />
              <span className="rs-rbname">{c.building}<GoalMark goal={goal} goals={c.goals} />{c.build?.length ? <span className="rs-rbcost"><Cost items={c.build} size="sm" /></span> : null}</span>
              {c.badge && <span className={`rs-rbadge${c.state === 'built' && c.ready ? ' hot' : ''}`}>{c.badge}</span>}
            </button>
          ))}
        </div>
      ))}
    </nav>
  );
}

/** "I want more: Morale": the six needs (research-screen.md "Navigation"), the mean Morale now and after, and who is below the mark. */
function NeedsStrip({ s, open }: { s: GameState; open: (b: string) => void }) {
  const nb = needsBar(s);
  return (
    <div className="rs-needsbar" data-testid="rs-needsbar">
      {nb.needs.map(n => (
        <button key={n.need} type="button" className={`rs-need st-${n.state}${n.lowest ? ' low' : ''}`} onClick={() => open(n.building)} {...tip([n.need, n.line, n.lowest ? 'lowest' : null], { named: true })}>
          <span aria-hidden="true">{n.icon}</span> {n.line}
        </button>
      ))}
      <span className="rs-nmorale">🙂 <Delta from={nb.morale.now} to={nb.morale.projected} /> · {nb.below} of {nb.mercs} below their next level</span>
    </div>
  );
}

/** One Ready now card: icon, name, its building, one before → after, price chips and the buy (research-screen.md "First glance"). */
function ReadyCard({ s, cs, send, n, on, pick }: { s: GameState; cs: Choice[]; send: Send; n: RNode; on: boolean; pick: (n: RNode) => void }) {
  const p = previewBuy(s, n), c = n.choice ? byId(cs, n.choice) : undefined;
  return (
    <div className={`rs-rcard${on ? ' on' : ''}`} data-ready={n.choice ?? ''} role="group" aria-label={n.name}>
      <button type="button" className="rs-rcpick" onClick={() => pick(n)} {...tip(nodeTip(n), { named: true })}>
        <span className="rsx-ic" aria-hidden="true"><GoodOr good={n.good} icon={n.icon} /></span>
        <span className="rs-nbody">
          <span className="rs-nname">{n.name}</span>
          <span className="rs-where">{n.building || 'Research'}</span>
          {p.ok && p.key.label && Math.abs(p.key.after - p.key.before) > 0.05
            ? <span className="rs-line"><GoodOr good={p.key.good} icon={p.key.icon} /> <Delta from={p.key.before} to={p.key.after} unit={p.key.unit ? ` ${p.key.unit}` : undefined} /></span>
            : p.ok && p.held.before !== p.held.after ? <span className="rs-line">◆ held <Delta from={p.held.before} to={p.held.after} /></span>
              : <span className="rs-line">{n.line}</span>}
          <RecipeNote rs={n.recipes} named={named(n)} />
          <ThenBuild items={n.then} />
        </span>
        {n.note && <span className="rs-note" aria-hidden="true">!</span>}
      </button>
      <ChoiceBtn c={c} send={send} kind="small go">{n.branch === 'research' ? 'Research' : n.branch === 'build' ? 'Build' : 'Buy'} <Cost items={n.chips} size="sm" /></ChoiceBtn>
    </div>
  );
}

export function Research({ s, cs, send }: ScreenProps) {
  const view = useResearchView(), narrow = useNarrow();
  const known = view.building != null && LANE_BUILDINGS.includes(view.building);
  const current = known ? view.building! : defaultBuilding(s, view.goal);
  const tree = useMemo(() => buildingTree(s, current), [s, current]);
  const ready = useMemo(() => readyList(s, view.goal), [s, view.goal]);
  const all = useMemo(() => readyCount(s), [s]);
  const picked = useMemo(() => findPick(s, view.pick), [s, view.pick]);
  const preview = useMemo(() => (picked && picked.building === current ? previewBuy(s, picked) : null), [s, picked, current]);
  const pb = prestigeBar(s), lib = libraryOpen(s);
  const [reveal, setReveal] = useState<{ img: string | null; text: string } | null>(null);
  const [railOpen, setRailOpen] = useState(false);
  const last = useRef<{ id: string; was: RNode['state']; building: string; branch: RNode['branch']; name: string } | null>(null);

  const open = (b: string): void => { setView({ building: b, map: false, pick: null }); setRailOpen(false); };
  const pick = (n: RNode): void => setView(v => ({ pick: v.pick === pickId(n) && !narrow ? null : pickId(n), ...(n.building && n.building !== current ? { building: n.building, map: false } : {}) }));
  const toggleMap = (): void => setView(v => ({ map: !v.map }));

  // a buy: the node flips; the next node of its building is picked (so repeat buys are one click each); a named step or a new
  // building plays its reveal card
  const buy = (c: Choice): void => {
    const n = [...treeNodes(tree), ...ready, ...globalNodes(s)].find(x => x.choice === c.id);
    if (n) last.current = { id: pickId(n), was: n.state, building: n.building, branch: n.branch, name: n.name };
    send(c);
  };
  useEffect(() => {
    const l = last.current;
    if (!l) return;
    last.current = null;
    const n = findPick(s, l.id), b = l.building, firstReady = (): RNode | undefined => treeNodes(buildingTree(s, b || current)).find(x => x.state === 'ready');
    // a Research or a Build buy takes its node out of the tree: Research picks the Build node next, Build plays the reveal
    if (!n) {
      if (!b) return;
      const t = buildingTree(s, b);
      if (l.branch === 'research') { const bd = treeNodes(t).find(x => x.branch === 'build'); setView({ pick: bd ? pickId(bd) : null }); return; }
      if (l.branch === 'build' && t.state === 'built') setReveal({ img: art(b, t.tier || 1), text: `Your ${b} stands!` });
      const next = firstReady();
      setView({ pick: next ? pickId(next) : null });
      return;
    }
    if (n.branch === 'step' && n.state === 'owned' && b) {
      const t = buildingTree(s, b);
      setReveal({ img: art(b, t.tier || 1), text: `Your ${b} is now a ${n.name}!` });
    }
    if (n.state === 'owned' || n.state === 'locked') {
      const next = firstReady();
      setView({ pick: next ? pickId(next) : null });
    }
  }, [s]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!reveal) return;
    const t = window.setTimeout(() => setReveal(null), 2600);
    return () => window.clearTimeout(t);
  }, [reveal]);

  // keys (research-screen.md "Navigation"): M toggles the map, Esc clears the pick, Enter buys the picked node, arrows move the pick
  const onKey = (e: ReactKey<HTMLElement>): void => {
    if ((e.target as HTMLElement).closest('input, textarea, select')) return;
    if (e.key === 'm' || e.key === 'M') { e.preventDefault(); toggleMap(); }
    else if (e.key === 'Escape' && getView().pick) { setView({ pick: null }); }
    else if (e.key === 'Enter' && picked?.choice && !(e.target as HTMLElement).closest('button')) { const c = byId(cs, picked.choice); if (c) { e.preventDefault(); buy(c); } }
    else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !view.map && !(e.target as HTMLElement).closest('button')) {
      const ns = treeNodes(tree), i = picked ? ns.findIndex(x => pickId(x) === pickId(picked)) : -1;
      const j = Math.max(0, Math.min(ns.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1)));
      if (ns[j]) { e.preventDefault(); setView({ pick: pickId(ns[j]!) }); }
    }
  };

  const sendBuy: Send = c => (c.cmd.t === 'research' || c.cmd.t === 'build' || c.cmd.t === 'buy' || c.cmd.t === 'boost' || c.cmd.t === 'goldLevel' ? buy(c) : send(c));
  const side = <SidePanel s={s} cs={cs} send={sendBuy} n={picked} tree={picked?.building ? buildingTree(s, picked.building) : null} open={open} away={view.map || (!!picked && picked.building !== current)} />;
  const rows = upkeep(s);

  return (
    <section className="screen research" onKeyDown={onKey} data-testid="research">
      <ScreenHead title="Research" icon="🌳" cs={cs} send={send} right={
        <div className="rs-top" data-testid="rs-top">
          <Chip icon="🪙" n={s.gold} size="lg" tone="gold" tip={['Gold', `${s.gold} now`]} />
          {lib ? (
            <button type="button" className="rs-pgauge" data-testid="rs-prestige" onClick={() => setView({ upkeep: true })}
              {...tip(['Prestige', `${pb.free} free of ${pb.held} held · ${pb.inUse} in use`, `after this week ${pb.projected}`, 'Press for the upkeep list'], { named: true })}>
              <span className="rs-pnum">◆ {pb.free} <small>free of {pb.held}</small></span>
              <Gauge value={pb.held} max={Math.max(pb.held, pb.projected, pb.next.at, 1) * 1.05} ghost={pb.projected} target={{ at: pb.next.at, icon: '🎁' }}
                segments={[{ n: Math.min(pb.inUse, pb.held), hatch: true, tone: 'prestige', tip: ['in use'] }, { n: Math.max(0, pb.free), tone: 'prestige' }]} tone="prestige" size="sm" />
            </button>
          ) : <Chip icon="◆" text="build the Library" size="md" tone="prestige" tip={['Prestige', 'The Library opens research and Prestige']} />}
          <Chip icon="🎁" n={`◆${pb.next.at}`} text={pb.next.reward} size="sm" tip={['Next prize', `at ◆${pb.next.at}: ${pb.next.reward}`, `${manpowerWords(pb.next.manpower)} (to ${mpText(pb.next.limit)})`, `${pb.next.left} to go`]} />
          <button type="button" className={`btn small rs-maptg${view.map ? ' on' : ''}`} aria-pressed={view.map} data-testid="rs-maptoggle" onClick={toggleMap} {...tip(['Research map', 'M'], { named: true })}>🗺️ Map</button>
        </div>
      } />

      <div className="rs-goals" role="group" aria-label="I want more">
        <span className="rs-glabel">I want more</span>
        {GOALS.map(g => (
          <button key={g.goal} type="button" className={`rs-goal${view.goal === g.goal ? ' on' : ''}`} aria-pressed={view.goal === g.goal} data-goal={g.goal}
            onClick={() => setView(v => ({ goal: v.goal === g.goal ? null : g.goal, building: null, pick: null }))}>{g.icon} {g.goal}</button>
        ))}
      </div>
      {view.goal === 'Morale' && <NeedsStrip s={s} open={open} />}

      <div className="rs-ready" data-testid="rs-ready">
        <span className="rs-rtitle">Ready now <Badge kind="count" n={all} tip={[`${all} can be bought now`]} /></span>
        <div className="rs-rlist">
          {ready.slice(0, 5).map(n => <ReadyCard key={pickId(n)} s={s} cs={cs} send={sendBuy} n={n} on={view.pick === pickId(n)} pick={pick} />)}
          {!ready.length && <span className="rs-empty">{lib ? 'Nothing to buy this week' : '📚 Build the Library first'}</span>}
        </div>
      </div>

      {narrow && (
        <div className="rs-switch">
          <button type="button" className="btn small" onClick={() => setRailOpen(true)} data-testid="rs-all">🏛️ {view.map ? 'Map' : current} ▾</button>
        </div>
      )}
      <div className={`rs-body${view.goal ? ' goal' : ''}`}>
        {!narrow && <Rail s={s} current={current} map={view.map} open={open} toggleMap={toggleMap} goal={view.goal} />}
        <div className="rs-centre">
          {view.map
            ? <MapView s={s} goal={view.goal} pickB={picked ? (picked.building || picked.key) : null} pickCard={c => {
              const gnode = globalNodes(s).find(n => n.key === c.building); // a global node's card carries its key
              if (gnode) { setView({ pick: pickId(gnode) }); return; }
              if (picked?.building === c.building && view.map) { open(c.building); return; }
              const t = buildingTree(s, c.building), first = treeNodes(t).find(x => x.state === 'ready') ?? t.rows[0]?.nodes[0] ?? t.rows[0]?.step;
              setView({ building: c.building, pick: first ? pickId(first) : null });
            }} />
            : <TreeView s={s} t={tree} pickKey={view.pick} pick={pick} preview={preview} cs={cs} send={send} goal={view.goal} />}
        </div>
        {!narrow && side}
      </div>
      {narrow && <Drawer open={!!picked} onClose={() => setView({ pick: null })} title={picked?.name ?? ''} testid="rs-sheet">{side}</Drawer>}
      {narrow && (
        <Drawer open={railOpen} onClose={() => setRailOpen(false)} title="Buildings" testid="rs-railsheet">
          <Rail s={s} current={current} map={view.map} open={open} toggleMap={() => { toggleMap(); setRailOpen(false); }} goal={view.goal} />
        </Drawer>
      )}

      <Drawer open={view.upkeep} onClose={() => setView({ upkeep: false })} title="Prestige upkeep" icon="◆" testid="rs-upkeep">
        <p className="rs-unote">◆ {pb.inUse} in use of {pb.held}. If you fall short, the newest switch off first.</p>
        <ul className="rs-ulist">
          {rows.map(r => {
            const c = r.choice ? byId(cs, r.choice) : undefined;
            return (
              <li key={r.id} className={r.disabled ? 'off' : r.eff < 1 ? 'dim' : ''}>
                <span className="rs-uic" aria-hidden="true">{r.icon}</span>
                <span className="rs-uname">{r.name}{r.building && !r.name.includes(r.building) && <small> · {r.building}</small>}{upkeepState(r) && <small className="rs-ust"> · {upkeepState(r)}</small>}</span>
                <span className="rs-ucost">◆{r.cost}</span>
                <ChoiceBtn c={c} send={send} kind="small" why={r.disabled ? `Needs ◆${r.cost} free` : ''}>{r.switchOn === 'off' ? 'Switch off' : 'Switch on'}</ChoiceBtn>
              </li>
            );
          })}
          {!rows.length && <li className="rs-empty">◆ Nothing holds Prestige yet</li>}
        </ul>
      </Drawer>

      {reveal && (
        <button type="button" className="rs-reveal" onClick={() => setReveal(null)} data-testid="rs-reveal" aria-live="polite">
          {reveal.img && <img src={reveal.img} alt="" draggable={false} />}
          <span>{reveal.text}</span>
        </button>
      )}
      <Rest cs={cs} send={send} handled={['research', 'build', 'open', 'disable', 'enable', 'buy', 'buyAndUpgrade', 'boost', 'goldLevel']} />
    </section>
  );
}

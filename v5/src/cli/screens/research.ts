// Text view of the Research screen (docs/design/research-screen.md "Text UI"; D-0491, D-0492, D-0453): the same view models as the
// GUI (engine week/research.ts), in the same order as its panel, with the same markers. Views (`show research <view>`):
//   (none)               Ready now and the buildings by lane
//   <building>           that building's tree: Build, each named step with its extras, the gold row
//   look <id>            one node: its effect, the before and after, what it needs, its costs, the buy
//   want <goal>          "I want more": morale (with the six needs), prestige, goods, recruits, quests
//   map                  the research map: the five lanes, each building as a card under its parent
//   upkeep               the Prestige in use, newest first, with switch off / on
// Every buy is a listed choice with the GUI's id (rs bd ru bo rsrelic dis en); `do <id>` buys it.

import type { GameState } from '../../engine/types';
import { BUILDINGS } from '../../engine/data';
import {
  GOALS, buildingTree, buyPreviewText, jobLine, jobWho, treeJob, gaugeScale, choices, laneOf, libraryOpen, needsBar, prestigeInUse, previewBuy, readyCount, readyList, globalNodes, GLOBAL_LANE, researchMap,
  limitLines, manpowerWords, pastCapText, topBar, treeNodes, upkeep, upkeepState, type CostItem, type Goal, type RNode, type RTree,
} from '../../engine/index';
import { r1, type Render } from './common';

const MARK: Record<RNode['state'], string> = { owned: '[v]', ready: '[^]', short: '[$]', locked: '[#]', off: '[~]' };
/** A node's state marker: a gold level shows its level ("[oo Lv2]"), a repeatable its copies. */
const mark = (n: RNode): string => (n.branch === 'gold' ? `[oo Lv${n.copies}]` : MARK[n.state]);

/** A cost as chips in words: "◆2 · 🪵 wood 1.5 · 🪙 60", a short chip with what is held. */
export function chipsText(items: readonly CostItem[]): string {
  return items.map(it => {
    const what = it.kind === 'prestige' ? `◆${r1(it.need)}` : it.kind === 'gold' ? `🪙 ${r1(it.need)}` : `${it.icons.join('')} ${it.tip[0] === 'Build materials' ? `${it.tip[2]?.replace(/^any (mix )?of /, '') ?? ''} worth` : it.tip[0]!.replace(/ \(the seed\)$/, '')} ${r1(it.need)}`;
    return it.short ? `${what} (have ${r1(it.have)})` : what;
  }).join(' · ');
}

/** A node's effect line with the materials of the good it opens (D-1103 point 318, the GUI's recipe note): "also bakes bread · from flour + water". */
const lineOf = (n: { line: string; recipeLine?: string }): string => (n.recipeLine ? `${n.line} · ${n.recipeLine}` : n.line);

/** One node on one line: marker, icon, name, effect line, its cost until owned (a locked node's too; Research adds the build
 *  cost), its note, its id or gate. */
function nodeLine(n: RNode): string {
  const cost = n.state !== 'owned' && n.chips.length ? ` · ${chipsText(n.chips)}${n.then?.length ? `; then build ${chipsText(n.then)}` : ''}` : '';
  const note = n.note ? ` · ! ${n.note}${n.sources.length ? ` (${n.sources.join(', ')})` : ''}` : '';
  const tail = n.choice ? ` [${n.choice}]` : n.state === 'locked' && n.gate ? ` · ${n.gate}` : n.state === 'short' ? ` · ${n.why.join('; ')}${n.topUp ? ` · or ${n.topUp.label} [${n.topUp.choice}]` : ''}` : n.state === 'off' ? ' · switched off' : ''; // D-1157
  return `${mark(n)} ${n.icon} ${n.name}: ${lineOf(n)}${cost}${note}${tail}`;
}

const keyText = (t: RTree): string => {
  const v = r1(t.key.value);
  if (t.state !== 'built') return '';
  if (t.key.kind === 'need') return `${t.key.icon} ${t.key.label} ${t.key.value >= 0 ? '+' : ''}${v} ${t.key.unit}`;
  if (t.key.kind === 'housing') return `${t.key.icon} ${v} ${t.key.label}`;
  if (t.key.kind === 'goods') return `${t.key.icon} ${v} a week${t.key.atTarget ? ' (at target)' : ''}`;
  if (t.key.kind === 'service') return `${t.key.icon} ${t.key.label} ${v}${t.key.unit.startsWith('%') ? t.key.unit : ` ${t.key.unit}`}`;
  return `${t.key.icon} ${v}`;
};

/** A building's tree, the GUI's centre column line for line. */
function treeLines(s: GameState, t: RTree): string[] {
  const out = [`${t.icon} ${t.building.toUpperCase()}${t.state === 'built' ? ` · ${t.stepName}` : ''} · ${t.role}`];
  const tj = treeJob(t.building);
  if (tj) out.push(`👤 ${jobLine(t.building)} (${jobWho(tj).text})`); // the GUI's Job line under the role, its who icons as words (D-0842, D-0844)
  const key = keyText(t), full = t.state === 'built' ? `${t.stepName}: full at ${r1(gaugeScale(s, t.building))}` : '';
  out.push([key, full, `${t.ready} ready`, t.gate ? `research ${t.gate}` : ''].filter(Boolean).join(' · '));
  if (t.building === 'Dormitory' || t.building === 'Prison') out.push(`Limits: ${limitLines(s).join(' · ')}${pastCapText(s, t.building) ? ` · ${pastCapText(s, t.building)}` : ''}`); // D-0813, D-0809 point 3
  for (const r of t.rows) {
    if (r.step) out.push(nodeLine(r.step).replace(`${r.step.icon} `, ''));
    else out.push(r.name);
    for (const n of r.nodes) out.push(`    ${nodeLine(n)}`);
  }
  if (t.gold.length) { out.push('Gold levels, again and again'); for (const n of t.gold) out.push(`    ${nodeLine(n)}`); }
  const card = choices(s).find(c => c.cmd.t === 'open' && c.cmd.screen === 'building' && c.cmd.id === t.building);
  out.push(`show research look <id> shows the before and after · do <id> buys it${card ? ` · its card: do ${card.id}` : ''}`);
  return out;
}

/** One node in full (the GUI's side panel, in its order): name and place, the effect, the preview, what it needs, costs, the buy. */
function lookLines(s: GameState, n: RNode, t: RTree | null): string[] {
  const where = t ? `${t.building}${n.row > 0 && n.branch !== 'step' && n.branch !== 'gold' ? ` · ${t.rows.find(r => r.tier === n.row + 1)?.name ?? ''}` : n.branch === 'gold' ? ' · Gold levels' : ''}` : 'Research';
  const out = [`${n.icon} ${n.name.toUpperCase()} · ${where} · ${mark(n)}`];
  if (n.flavour) out.push(`"${n.flavour}"`);
  out.push(lineOf(n));
  const p = previewBuy(s, n);
  if (p.ok) out.push(`After: ${buyPreviewText(p)}${p.topped ? ' (with the gold or goods it is short of)' : ''} · counts at End week`);
  const needs: string[] = [];
  if (t && n.row > 0 && n.branch !== 'step' && n.branch !== 'gold') { const st = t.rows.find(r => r.tier === n.row + 1)?.step; if (st) needs.push(`${st.state === 'owned' ? '[v]' : '[#]'} ${st.name}`); }
  if (n.gate) needs.push(`[#] ${n.gate}`);
  if (n.note) needs.push(`! ${n.note}${n.sources.length ? ` (${n.sources.join(', ')})` : ''}`);
  if (needs.length) out.push(`Needs: ${needs.join(' · ')}`);
  const costs = (items: readonly CostItem[]): string => items.map(it => `${chipsText([{ ...it, short: false }])} (${it.kind === 'prestige' ? 'free' : 'have'} ${r1(it.have)})`).join(' · ');
  if (n.chips.length && n.state !== 'owned') out.push(`Costs: ${costs(n.chips)}${n.then?.length ? `; then build ${costs(n.then)}` : ''}`);
  out.push(n.choice ? `Buy: do ${n.choice}` : n.state === 'owned' ? 'Owned.' : n.why.join('\n'));
  if (n.topUp) out.push(`Or: ${n.topUp.label}: do ${n.topUp.choice}`); // D-1157
  return out;
}

/** Find a node by its choice id or its name, in every building's tree (and the relic-slot research). */
function findNode(s: GameState, word: string): { n: RNode; t: RTree | null } | null {
  const w = word.toLowerCase();
  for (const rn of globalNodes(s)) if (rn.choice === word || rn.name.toLowerCase() === w) return { n: rn, t: null };
  for (const b of Object.keys(BUILDINGS)) {
    const t = buildingTree(s, b);
    const n = treeNodes(t).find(x => x.choice === word || x.name.toLowerCase() === w || `${x.cmd?.t === 'buy' ? (x.cmd as { node: string }).node : x.key}`.toLowerCase() === w);
    if (n) return { n, t };
  }
  return null;
}

const readyLines = (s: GameState, goal: Goal | null, k = 5): string[] => {
  const rl = readyList(s, goal), all = readyCount(s);
  if (!rl.length) return [libraryOpen(s) ? 'READY NOW: nothing this week' : 'READY NOW: build a Prestige building first (the Library, on the Base screen)'];
  return [`READY NOW (${Math.min(k, rl.length)} of ${all})`, ...rl.slice(0, k).map(n => {
    const p = previewBuy(s, n), pv = buyPreviewText(p);
    return `  ${mark(n)} ${n.icon} ${n.name} · ${n.building || 'Research'}: ${lineOf(n)}${pv ? ` · ${pv}` : ''} · ${chipsText(n.chips)}${n.then?.length ? `; then build ${chipsText(n.then)}` : ''}${n.note ? ` · ! ${n.note}` : ''} [${n.choice}]`;
  })];
};

/** The buildings by lane, one line a lane: each built one with its key number and ready count, then what is open to research. */
function laneLines(s: GameState, goal: Goal | null): string[] {
  const out: string[] = [];
  for (const l of researchMap(s)) {
    const cards = l.cards.filter(c => !goal || c.goals.includes(goal));
    if (!cards.length) continue;
    const built = cards.filter(c => c.state === 'built' || c.state === 'researched').map(c => `${c.building}${c.state === 'researched' ? ' (to build)' : ''}${c.ready ? ` ▲${c.ready}` : ''}`);
    const open = cards.filter(c => c.state === 'open').map(c => c.building);
    out.push(`  ${l.icon} ${l.label.padEnd(10)} ${[built.join(' · '), open.length ? `research${l.next != null ? ` ◆${l.next}, each one +${l.ramp}` : ''}: ${open.join(', ')}` : ''].filter(Boolean).join(' · ')}`);
  }
  return out;
}

const GOAL_WORDS: Record<string, Goal> = Object.fromEntries(GOALS.map(g => [g.goal.toLowerCase(), g.goal]));

export const RESEARCH_SCREEN: Render = (s, viewArg) => {
  const words = (viewArg ?? []).map(w => w.toLowerCase()), text = words.join(' ');
  const tb = topBar(s), lib = libraryOpen(s), held = s.base.prestige.held, free = held - prestigeInUse(s);
  const head = `RESEARCH · 🪙 ${s.gold} · ${lib ? `◆ ${free} free of ${held}` : '◆ closed (build the Library)'} · next prize at ◆${tb.goal.at}: ${tb.goal.reward}, ${manpowerWords(tb.goal.manpower)} (${tb.goal.left} to go)`;
  const out: string[] = [head];
  const name = Object.keys(BUILDINGS).find(b => b.toLowerCase() === text);
  if (name) return [...out, ...treeLines(s, buildingTree(s, name))];
  if (words[0] === 'look') {
    const f = findNode(s, (viewArg ?? []).slice(1).join(' '));
    return [...out, ...(f ? lookLines(s, f.n, f.t) : [`! No node "${(viewArg ?? []).slice(1).join(' ')}": give its id (ru25n5) or its name.`])];
  }
  if (words[0] === 'map') {
    for (const l of researchMap(s)) {
      out.push(`${l.icon} ${l.label.toUpperCase()}${l.next != null ? ` · next research ◆${l.next}, each one +${l.ramp}` : ''}`);
      for (const c of l.cards) {
        const t = c.state === 'built' ? '[v]' : c.state === 'researched' ? '[^]' : c.state === 'open' ? (c.badge.startsWith('◆') ? '[^]' : '[$]') : '[#]';
        out.push(`${'  '.repeat(c.depth + 1)}${c.parent && laneOf(c.parent) === l.name ? '└ ' : ''}${t} ${c.icon} ${c.building}${c.state === 'built' && c.tier > 1 ? ` (${c.stepName})` : ''} · ${lineOf(c)}${c.badge ? ` · ${c.badge}` : ''}${c.build?.length ? ` · ${c.state === 'researched' ? 'build' : 'then build'} ${chipsText(c.build)}` : ''}`);
      }
      for (const rn of globalNodes(s).filter(n => GLOBAL_LANE[n.key] === l.name)) out.push(`    ${nodeLine(rn)}`);
    }
    return out;
  }
  if (words[0] === 'upkeep') {
    const rows = upkeep(s);
    out.push(`PRESTIGE UPKEEP · ◆ ${prestigeInUse(s)} in use of ${held} · if you fall short, the newest switch off first`);
    for (const r of rows) out.push(`  ◆${r.cost} ${r.icon} ${r.name}${r.building && !r.name.includes(r.building) ? ` · ${r.building}` : ''}${upkeepState(r) ? ` · ${upkeepState(r)}` : ''}${r.choice ? ` [${r.choice}] switch ${r.switchOn}` : r.disabled ? ` · needs ◆${r.cost} free to switch on` : ''}`);
    if (!rows.length) out.push('  nothing holds Prestige yet');
    return out;
  }
  const goal = words[0] === 'want' ? GOAL_WORDS[words[1] ?? ''] ?? null : null;
  if (words.length && !goal) out.push(`! No Research view "${(viewArg ?? []).join(' ')}": name a building, look <id>, want <${GOALS.map(g => g.goal.toLowerCase()).join('|')}>, map or upkeep.`);
  if (goal === 'Morale') {
    const nb = needsBar(s);
    out.push(`NEEDS: ${nb.needs.map(n => `${n.icon} ${n.line}${n.lowest ? ' (lowest)' : ''}`).join(' · ')}`);
    out.push(`Morale a merc ${r1(nb.morale.now)} → ${r1(nb.morale.projected)} after this week · ${nb.below} of ${nb.mercs} below their next level's mark`);
  }
  out.push(`I want more: ${GOALS.map(g => `${g.icon} ${goal === g.goal ? `[${g.goal}]` : g.goal}`).join(' · ')} (show research want <goal>)`);
  out.push(...readyLines(s, goal));
  out.push(`BUILDINGS (show research <building> opens its tree)`, ...laneLines(s, goal));
  out.push('More: show research map · show research upkeep · show research look <id>');
  return out;
};

/** The choice ids the Research text view prints inline (the buys and the upkeep switches): its numbered list keeps only the rest. */
export const RESEARCH_INLINE = new Set(['research', 'build', 'buy', 'boost', 'goldLevel', 'disable', 'enable']);

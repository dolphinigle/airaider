// Text views of the build menu and of one building's own upgrade screen (docs/design/research-screen.md "Text UI"; D-0491, D-0492,
// D-0453, D-1192): the same view models as the GUI (engine week/research.ts), in the same order, with the same markers.
//   buildMenuLines      the Base screen's build menu: each lane's buildings, each with its one purchase (◆ and the build) and the
//                       door to its own upgrade screen (rs<n>)
//   research screen     one building (s.screen.id): Build (until built), each named step with its extras, the gold row, the
//                       Prestige it holds with switch off / on; `show research look <id>` shows one node in full
// Every buy is a listed choice with the GUI's id (bd ru bo gb rsauto dis en); `do <id>` buys it.

import type { GameState } from '../../engine/types';
import {
  buildMenu, buildingTree, buyPreviewText, jobLine, jobWho, treeJob, gaugeScale, choices, libraryOpen, prestigeInUse, previewBuy,
  limitLines, manpowerWords, pastCapText, topBar, treeNodes, upkeep, upkeepState, type CostItem, type RNode, type RTree,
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

/** One node on one line: marker, icon, name, effect line, its cost until owned (a locked node's too), its note, its id or gate. */
function nodeLine(n: RNode): string {
  const cost = n.state !== 'owned' && n.chips.length ? ` · ${chipsText(n.chips)}` : '';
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

/** A building's own screen, the GUI's board line for line: its head, Build (until built), each step with its extras, the gold row,
 *  the Prestige it holds with its switches. */
function treeLines(s: GameState, t: RTree): string[] {
  const out = [`${t.icon} ${t.building.toUpperCase()}${t.state === 'built' ? ` · ${t.stepName} ${'●'.repeat(t.tier)}${'○'.repeat(4 - t.tier)}` : ' · not built'} · ${t.role}`];
  const tj = treeJob(t.building);
  if (tj) out.push(`👤 ${jobLine(t.building)} (${jobWho(tj).text})`); // the GUI's Job line under the role, its who icons as words (D-0842, D-0844)
  const key = keyText(t), full = t.state === 'built' ? `${t.stepName}: full at ${r1(gaugeScale(s, t.building))}` : '';
  out.push([key, full, `${t.ready} ready`].filter(Boolean).join(' · '));
  if (t.building === 'Dormitory' || t.building === 'Prison') out.push(`Limits: ${limitLines(s).join(' · ')}${pastCapText(s, t.building) ? ` · ${pastCapText(s, t.building)}` : ''}`); // D-0813, D-0809 point 3
  t.rows.forEach((r, i) => {
    out.push(`STEP ${i + 1}${r.step ? ` · ${nodeLine(r.step).replace(`${r.step.icon} `, '')}` : ` · ${r.name}`}`);
    for (const n of r.nodes) out.push(`    ${nodeLine(n)}`);
  });
  if (t.gold.length) { out.push('GOLD LEVELS, again and again'); for (const n of t.gold) out.push(`    ${nodeLine(n)}`); }
  const held = upkeep(s).filter(r => r.building === t.building);
  if (held.length) out.push(`PRESTIGE HELD HERE (◆ ${held.filter(r => !r.disabled).reduce((a, r) => a + r.cost, 0)}; if the base falls short, the newest switch off first)`, ...held.map(r => `    ◆${r.cost} ${r.name}${upkeepState(r) ? ` · ${upkeepState(r)}` : ''}${r.choice ? ` [${r.choice}] switch ${r.switchOn}` : r.disabled ? ` · needs ◆${r.cost} free to switch on` : ''}`));
  const card = choices(s).find(c => c.cmd.t === 'open' && c.cmd.screen === 'building' && c.cmd.id === t.building);
  out.push(`show research look <id> shows the before and after · do <id> buys it${card ? ` · its card: do ${card.id}` : ''}`);
  return out;
}

/** One node in full (the GUI's side panel, in its order): name and place, the effect, the preview, what it needs, costs, the buy. */
function lookLines(s: GameState, n: RNode, t: RTree): string[] {
  const where = `${t.building}${n.row > 0 && n.branch !== 'step' && n.branch !== 'gold' && n.row < 4 ? ` · ${t.rows.find(r => r.tier === n.row + 1)?.name ?? ''}` : n.branch === 'gold' ? ' · Gold levels' : ''}`;
  const out = [`${n.icon} ${n.name.toUpperCase()} · ${where} · ${mark(n)}`];
  if (n.flavour) out.push(`"${n.flavour}"`);
  out.push(lineOf(n));
  const p = previewBuy(s, n);
  if (p.ok) out.push(`After: ${buyPreviewText(p)}${p.topped ? ' (with the gold or goods it is short of)' : ''} · counts at End week`);
  const needs: string[] = [];
  if (n.row > 0 && n.row < 4 && n.branch !== 'step' && n.branch !== 'gold') { const st = t.rows.find(r => r.tier === n.row + 1)?.step; if (st) needs.push(`${st.state === 'owned' ? '[v]' : '[#]'} ${st.name}`); }
  if (n.gate) needs.push(`[#] ${n.gate}`);
  if (n.note) needs.push(`! ${n.note}${n.sources.length ? ` (${n.sources.join(', ')})` : ''}`);
  if (needs.length) out.push(`Needs: ${needs.join(' · ')}`);
  const costs = (items: readonly CostItem[]): string => items.map(it => `${chipsText([{ ...it, short: false }])} (${it.kind === 'prestige' ? 'free' : 'have'} ${r1(it.have)})`).join(' · ');
  if (n.chips.length && n.state !== 'owned') out.push(`Costs: ${costs(n.chips)}`);
  out.push(n.choice ? `${n.branch === 'build' ? 'Build' : 'Buy'}: do ${n.choice}` : n.state === 'owned' ? 'Owned.' : n.why.join('\n'));
  if (n.topUp) out.push(`Or: ${n.topUp.label}: do ${n.topUp.choice}`); // D-1157
  return out;
}

/** D-1192: the build menu on the Base screen, one line a lane: each building to build with its one purchase (◆ and the build) and
 *  its id, or what it lacks; the ones still behind a parent; and every building's own upgrade screen's door (rs<n>). */
export function buildMenuLines(s: GameState): string[] {
  const out = ['BUILD MENU, a tree from the centre (one purchase pays its ◆ and its build · do <bd id> builds; a standing Dormitory or Prison\'s bd id builds another room · do <rs id> opens a building\'s upgrades, built or not)'];
  for (const x of buildMenu(s)) {
    out.push(`  ${x.icon} ${x.label.toUpperCase()}`);
    // D-1103 point 797: each building under the one it needs (the Kitchen behind the Farm), in tree order
    for (const c of x.cards) {
      const pad = '    ' + '  '.repeat(c.depth) + (c.depth ? '└ ' : '');
      // D-1103 point 930: a standing Dormitory or Prison sells its next room here (its build id)
      const room = c.room ? ` · ${MARK[c.state]} ${c.room}: ${chipsText(c.chips)}${c.choice ? ` [${c.choice}]` : ` · ${c.why.join('; ')}${c.topUp ? ` · or ${c.topUp.label} [${c.topUp.choice}]` : ''}`}` : '';
      const what = c.built ? `[v] ${c.building}${c.ready ? ` ▲${c.ready}` : ''}${room}`
        : c.state === 'locked' ? `[#] ${c.building} · ${c.gate}`
          : `${MARK[c.state]} ${c.building} ${chipsText(c.chips)}${lineOf(c) ? ` (${lineOf(c)})` : ''}${c.choice ? ` [${c.choice}]` : ` · ${c.why.join('; ')}${c.topUp ? ` · or ${c.topUp.label} [${c.topUp.choice}]` : ''}`}`;
      out.push(`${pad}${what} [${c.door}]`);
    }
  }
  return out;
}

export const RESEARCH_SCREEN: Render = (s, viewArg) => {
  const words = viewArg ?? [], name = s.screen.id ?? '';
  const tb = topBar(s), lib = libraryOpen(s), held = s.base.prestige.held, free = held - prestigeInUse(s);
  const head = `UPGRADES · 🪙 ${s.gold} · ${lib ? `◆ ${free} free of ${held}` : '◆ closed (build the Library)'} · next prize at ◆${tb.goal.at}: ${tb.goal.reward}, ${manpowerWords(tb.goal.manpower)} (${tb.goal.left} to go)`;
  if (!name) return [head, '! No building: open one from the Base screen\'s build menu (show research <building>).'];
  const t = buildingTree(s, name);
  if (words[0]?.toLowerCase() === 'look') {
    const w = words.slice(1).join(' '), lw = w.toLowerCase();
    const n = treeNodes(t).find(x => x.choice === w || x.name.toLowerCase() === lw || `${x.cmd?.t === 'buy' ? (x.cmd as { node: string }).node : x.key}`.toLowerCase() === lw);
    return [head, ...(n ? lookLines(s, n, t) : [`! No node "${w}" on the ${name}: give its id (ru25n5) or its name.`])];
  }
  return [head, ...treeLines(s, t)];
};

/** The choice ids the upgrade screen prints inline (the buys and the Prestige switches): its numbered list keeps only the rest. */
export const RESEARCH_INLINE = new Set(['research', 'build', 'buyAndUpgrade', 'buy', 'boost', 'goldLevel', 'disable', 'enable']);

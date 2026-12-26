// Text views of the base module's screens: base grid, jobs, building card, dorm, cells, needs, stock, research (base agent's
// file). Reads state and the engine's read helpers only; no rules here (ui-ai.md "Screens", D-0317, D-0318, D-0320).

import type { BuildingState, Choice, GameState, Merc } from '../../engine/types';
import { traitMoraleOf } from '../../engine/base/week';
import { EMBASSY, levelWords, stallUnlock, buildingFlows, buildingFlowsText, embassyLines } from '../../engine/index';
import { payWords } from '../../engine/contracts';
import { BATTLE_ITEMS, BUILDINGS, COMMON_SKILLS, DREADS, JOBS, LEDGER, NEED_BUILDING, NEEDS, decorName, needName } from '../../engine/data';
import {
  P, SHORTAGE_RULE, slotOf, CONTROL_ROOMS, controlLine, defianceOf, limitLines, manpowerView, manpowerWords, mpText, prestigeBar, placeTier, placeName, placeShut, accessLock, accessView, hasAccess, needNotes, shortAfterWork, rationItems, activeNodes, activeTier, buildCost, buildable, nodeRecipes, recipeText, costText, dreadStatus, housingCap, idleUnits, libraryOpen, needServing,
  relicLine, reliquaryE, servedItems, shortOf, effLevelText, treeOf, heldRelicLine, holderOf, relicMenuState, RELIQUARY,
  unlockedGoods, prestigeBreakdown, prestigeFormula, workDoes, standingOf, previewWeek, goodsBreakdown, goodsCardText, NEED_OF, unmetMercs, moraleBreakdown, needToggles, futureNeedItems, moraleArrowText,
  OFFICE, officeLines, PIT, penCap, pitXp, skillCapWhy, teacherSkill, trainerPlaces, trainerPlacesLocked, traineeOf, lessonScreen,
  choices, buildingTree, canOpen, cellKey, floorName, holdOrder, openPrice, tileView, tileWaste, healFeeText, injuryLabel, worstInjury,
  assignAdd, buildingKey, jobWho, whoRefusedText, workNote, effLevel, jobOutput, levelWhy, skillGlyph, trainedLevel, type BuildingKey,
  assignEffect, conditions, effectText, needFree, outputMult, outputWhy, awayIds, loansOf, baseLevel, lessonFor, lessonLine, lessonStatus, lessonsOf, studentsOf, teachable, trainerOutput, trainersOf, learnable, noTeacherWhy, canLearnHere, TRAINING,
  autoOn, autoLevel, autoNodeName, autoNodeCost, AUTO_WHAT, stepName as stepNameOf, supported, placeBuys, placeBuyName, ladderView, roomBuy,
} from '../../engine/index';
import { PORTIONS_NAME, SUPPLIES_NAME, goodLevel, levelCap, levelText, tileLabel, toggleCap, toggleLevel, toggleText, toggleUnits, toggleWork } from '../../engine/base';
import { gateText, r1, unitName, type Render } from './common';
import { RESEARCH_SCREEN, buildMenuLines, chipsText } from './research';
import { INVENTORY, warehouseLines } from './inventory';
import { RELICS } from './relics';
import { baseBiomeLine, inventoryLine, arsenalE, unlockedItems, raceLabel, CAPTIVE_MARKET, kinOf, kinOpen, kinStrength, gendersWord, ticketShown, workJob } from '../../engine/index';

const pct = (x: number): string => `${Math.round(x * 100)}%`;
const byPos = (s: GameState): BuildingState[] => holdOrder(s).map(n => s.base.buildings[n]!);
const away = (s: GameState): Set<string> => new Set(awayIds(s)); // the planned squad and the mercs on a Merc loan (D-0405)
const unit = (s: GameState, id: string): Merc | undefined => [...s.roster.mercs, ...s.roster.thralls].find(m => m.id === id);

/** D-0491, ui-language.md section 4: a building's step as Pips ("●●○○"), never a tier number. */
const STEPS = 4;
const pips = (tier: number): string => '●'.repeat(tier) + '○'.repeat(Math.max(0, STEPS - tier));
/** A single-Job building names no Job (the designer, 2026-11-09: "Work Yard: Laborer ... why is the laborer even necessary here?"). */
const singleJob = (b: BuildingState): boolean => (JOBS[b.name]?.length ?? 0) === 1;

/**
 * One worker in a Job: "Ulla Dunmore 🏃 Athletics Lv 4 (works at Lv 3.8 with CON 9.7, INT 7.3) · 2.1 WP a week" (the Job skill and level, no stars,
 * D-0320; the work it adds a week, jobOutput; the attribute math as a tail when the level it works at differs, D-0325); away marked.
 */
function workerText(s: GameState, b: BuildingState, k: number, id: string, gone: Set<string>): string {
  const m = unit(s, id), off = gone.has(id) ? ' (away)' : '', job = JOBS[b.name]![k]!, def = m ? workJob(s, b.name, job, m) : job; // a Trainer at the skill it teaches
  if (m && def.kind === 'patient') return `${m.name} · ${m.injuries.length ? `${injuryLabel(worstInjury(m)!)}, ${healFeeText(s, m)}` : 'healed'}${off}`; // D-0662: the fee in the open
  if (!m || !def.skill) return `${m?.name ?? id}${off}`;
  const lv = r1(trainedLevel(m, def.skill)), eff = r1(effLevel(m, def.skill));
  const wp = def.kind === 'worker' && !off ? ` · ${r1(jobOutput(s, id, b.name, k))} WP a week` : ''; // an away worker adds nothing this week
  // D-1143: the level reads "Lv", the work "WP a week", so the two figures for one worker never read as one thing
  return `${m.name} ${skillGlyph(def.skill)} ${def.skill} Lv ${lv}${eff !== lv ? ` (works at Lv ${eff} with ${levelWhy(m, def.skill)})` : ''}${wp}${off}`;
}

/** One building's Jobs: "(mercs or thralls) 9/9 [Ulla Dunmore 🏃4 · 2.1 WP; …]", a Job's name only where the building has more than one, who can take it always (D-0842). */
export function jobsLine(s: GameState, b: BuildingState): string {
  const gone = away(s), one = singleJob(b);
  return b.jobs.map((j, k) => {
    const def = JOBS[b.name]![k]!, who = j.workers.map(w => workerText(s, b, k, w, gone)), tag = `${one ? '' : `${def.name} `}(${jobWho(def).text}) `;
    // D-1016: a Morale building has no worker place before its place upgrade (at its place tier); it serves with nobody in it
    if (def.kind === 'worker' && placeShut(b) && !j.workers.length) return b.name === 'Market' // D-0780
      ? `${tag}no Trader place until Tier ${placeTier(b.name)} (the stall sells the small stock of goods; Strangers turn up rarely, more often with a Trader)`
      : `${tag}no place until the ${placeName(b.name)} upgrade${b.tier < placeTier(b.name) ? ` (Tier ${placeTier(b.name)})` : ''}; it serves with nobody in it`;
    if (def.kind === 'patient' && j.slots === 0 && !j.workers.length) return `${def.name} (${jobWho(def).text}): no bed until the Patient Beds upgrade`; // D-0799
    return `${tag}${j.workers.length}/${j.slots}${def.max == null ? '' : ` (max ${def.max})`}${j.slots === 0 ? ` [${def.note}]` : ''}${who.length ? ` [${who.join('; ')}]` : ''}`;
  }).join(' · ');
}

/**
 * A building's key number this week (buildingKey, ui-language.md section 6): goods made in their units ("🪵 +12.1 · 💧 +5.7"),
 * its Prestige ("◆ 126.3 ▲0.8"), a need building's work and whether it serves, a service's work. Housing and a Job-less building: none.
 */
function keyText(k: BuildingKey): string {
  if (k.kind === 'goods') {
    const made = k.goods.filter(g => g.units > 0.05);
    return made.length ? made.map(g => `${g.icon} +${r1(g.units)}`).join(' · ') : `${k.icon} +0`;
  }
  if (k.kind === 'prestige') { const d = k.value - k.last; return `${k.icon} ${r1(k.value)}${d > 0.05 ? ` ▲${r1(d)}` : d < -0.05 ? ` ▼${r1(-d)}` : ''}`; } // its Prestige after this week, with the change
  if (k.kind === 'need') return `${k.icon} ${r1(k.wp)} ${k.serves ? 'served' : 'NOT SERVED'}`;
  if (k.kind === 'service' && (k.slots || k.wp)) return `${k.icon} ${r1(k.wp)}`;
  return '';
}
/** The key number, or, when every assigned worker is away (squad, loan, lesson), that it makes nothing this week (buildingKey's idle and away). */
const keyOf = (s: GameState, b: BuildingState): string => {
  const k = buildingKey(s, b.name);
  if (!k.idle) return keyText(k);
  return b.jobs.some(j => j.workers.length) ? `makes nothing this week${k.away.length ? ` (${k.away.length} away)` : ''}` : '';
};

/** D-1200: the hold, one line per floor top-down (columns 1-5): each slot's building, an open room, a slot to open with its price, air
 *  or earth; then the stairs. Text parity with the hold screen and its Build mode (the ho choices, `cli move`, `cli stair`). */
function holdLines(s: GameState): string[] {
  const h = s.base.hold, out = ['Hold (columns 1-5; open a slot: its ho choice; cli move <col>,<floor> <col>,<floor> moves or swaps a room, free; cli demolish <col>,<floor> takes down a Dormitory or Prison room with its beds free; where a room stands changes no number):'];
  for (let floor = P.hold.high; floor >= P.hold.low; floor--) {
    const cells = Array.from({ length: P.hold.cols }, (_, col) => {
      const v = h.slots[cellKey({ col, floor })], c = { col, floor };
      if (v) { const b = s.base.buildings[v]; return b ? `${v} T${b.tier}` : v; }
      if (v === '') return floor > 0 ? 'open frame' : floor < 0 ? 'open dug room' : 'open lot';
      return canOpen(s, c) ? `${floor < 0 ? 'dig' : 'frame'} ${openPrice(c)} g` : floor < 0 ? 'earth' : 'air';
    });
    if (cells.every(x => x === 'air' || x === 'earth')) continue;
    out.push(`${floor > 0 ? '+' : floor < 0 ? '' : ' '}${floor} | ${cells.join(' | ')}`);
  }
  const st = Object.entries(h.stairs).map(([f, x]) => `${floorName(Number(f))} to ${floorName(Number(f) + 1)} at column ${Math.round((x + 0.5) * 10) / 10}`);
  if (st.length) out.push(`Stairs: ${st.join('; ')} (cli stair <floor> <col>: flavour only)`);
  // D-1200: the decorations (Prestige prizes): where each stands, and the chest (cli decor <n> <floor> <col> | cli decor <n> chest)
  const col = (x: number): number => Math.round((x + 0.5) * 10) / 10;
  if (h.decor.length || h.chest.length) out.push(`Decorations (cli decor <n> <floor> <col> places or moves one, the ground's dirt walk columns 0 and 6; cli decor <n> chest puts it away): ${[
    ...h.decor.map(d => `${decorName(d.n)} [${d.n}] on ${floorName(d.floor)} at column ${col(d.x)}`), ...h.chest.map(n => `${decorName(n)} [${n}] in the chest`)].join('; ')}`);
  return out;
}

const BASE: Render = s => {
  const out = byPos(s).map((b, i) => {
    const jobs = jobsLine(s, b), extra = b.rooms.length ? ` · ${b.rooms.filter(r => r.occupant).length}/${b.rooms.length} ${b.name === 'Dormitory' ? 'beds' : 'cells'}` : '';
    const idle = b.jobs.some(j => j.slots > 0) && !b.jobs.some(j => j.workers.length), key = idle ? '' : keyOf(s, b);
    const w = tileWaste(s, b.name), waste = w ? ` · ⚠ ${w.short} (b${i + 1}, then tb)` : ''; // D-1154: work past its tiles
    return `b${i + 1} ${b.name} ${pips(b.tier)}${b.eff < 1 ? ` eff ${pct(b.eff)}` : ''}${jobs ? ' · ' + jobs : ''}${extra}${idle ? ' · IDLE (no worker: makes nothing)' : ''}${key ? ` · ${key}` : ''}${waste}`;
  });
  out.unshift(`${baseBiomeLine(s)} · \`show map\`: this week's quests by region and biome`); // D-1125: the base's biome and its effect
  const idle = idleUnits(s);
  if (idle.length) out.push(`No Job: ${idle.map(id => unitName(s, id)).join(', ')}`);
  out.push(inventoryLine(s)); // D-0968, D-0970: the Inventory, or the lock until the Warehouse stands
  out.push(...holdLines(s));
  // D-1192: the build menu (E-0039 playtest r2: an unaffordable build says what it lacks; D-1103 point 318: what it makes, from what)
  out.push(...buildMenuLines(s));
  const stock = Object.entries(s.stock).filter(([, n]) => n > 0.05).map(([g, n]) => `${g} ${r1(n)}`).join(', ');
  out.push(`Stock: ${stock || 'empty'}`);
  const warn = shortWarning(s);
  if (warn) out.push(warn);
  out.push(`Plan: ${s.quest.plan.quest ? `${s.quest.board.find(q => q.id === s.quest.plan.quest)?.title} with ${s.quest.plan.squad.map(id => unitName(s, id)).join(', ')}` : 'no quest'}`);
  for (const o of loansOf(s)) out.push(`On loan: ${unitName(s, o.unit!)} to ${o.client} (${o.skill}, ${payWords(o)} at End week; their Job idles)`);
  return out;
};

const JOBS_BOARD: Render = s => {
  const out = byPos(s).filter(b => b.jobs.length).map(b => { const key = keyOf(s, b); return `${b.name} ${pips(b.tier)}: ${jobsLine(s, b)}${key ? ` · ${key}` : ''}`; });
  const idle = idleUnits(s);
  out.push(idle.length ? `No Job: ${idle.map(id => unitName(s, id)).join(', ')}` : 'Everyone has a Job.');
  const short = Object.entries(s.base.flows).filter(([g]) => (s.stock[g] ?? 0) < 0.05 && (s.base.flows[g]?.used ?? 0) > 0).map(([g]) => g);
  if (short.length) out.push(`Alert: out of ${short.join(', ')} (used last week).`);
  out.push('(Assign here lists idle units; a building card lists everyone who can take its Job.)');
  return out;
};

/**
 * D-0549: the tile grid (index, good, fill bar, share, status, whose work) and the production summary (the GUI's crop cards), from
 * tileView (this week's projected plan). Paint and buy: the free `tile` command and the listed tb choice.
 */
function tileLines(s: GameState, b: BuildingState, cs: Choice[]): string[] {
  const v = tileView(s, b.name);
  if (!v) return [];
  const lab = (c: { key: string | null }): string => (c.key ? tileLabel(c.key) : '(empty)');
  const w = Math.max(5, ...v.cells.map(c => lab(c).length)), bar = (x: number): string => '█'.repeat(Math.round(x * 10)) + '░'.repeat(10 - Math.round(x * 10));
  const lv = autoLevel(b), mode = autoOn(s, b) ? 'Auto: lowest stock first until its target' : `Manual${lv ? '' : `; Auto is its own ${autoNodeName(1)} upgrade`}`;
  const out = [`  Tiles (${mode}): work ${r1(v.used)} of ${v.cells.length} tiles (the workers have ${r1(v.raw)})${v.spare ? ` · unused ${v.spare}` : ''}`];
  const waste = tileWaste(s, b.name), tb0 = cs.find(c => c.cmd.t === 'buyTile'); // D-1154: work past its tiles, with the buy's id
  if (waste) out.push(`  ⚠ ${waste.text}: ${waste.need} more tile${waste.need === 1 ? '' : 's'} would use it all${tb0 ? ` [${tb0.id}]` : ' (short of gold)'}`); // D-1103 point 1153: the ghost tiles' count
  for (const c of v.cells) out.push(`    ${String(c.index + 1).padStart(2)} ${lab(c).padEnd(w)} ${c.good ? bar(c.share) : '          '} ${c.status}${c.workers.length ? ` [${c.workers.map(id => unitName(s, id)).join(', ')}]` : ''}`);
  const tb = cs.find(c => c.cmd.t === 'buyTile');
  out.push(`    + tile ${v.cells.length + 1}: ${v.price} g, starts as ${v.next ?? 'empty'}${tb ? ` [${tb.id}]` : ' (short of gold)'}`);
  if (v.warns.length) out.push(`  ${v.warns.join(' · ')}`);
  out.push('  Production this week:');
  for (const g of v.goods) {
    const ins = g.inputs.length ? ` · ${g.ratio ?? 'eats'} (in stock: ${g.inputs.map(x => `${x.good} ${r1(x.have)}`).join(', ')})` : '';
    const many = g.picks.length > 1, un = stallUnlock(s, g.good); // D-1103 point 1299: a good never made that opens at the Market
    out.push(`    ${g.good}${un ? ` [${un.text}]` : ''}${g.gateText ? ` [${g.gateText}${g.met ? '' : `; best here ${v.best}`}]` : ''}: ${g.tiles} tile${g.tiles === 1 ? '' : 's'}${many ? '' : ` (+${r1(g.perTile)} a full tile)`} · +${r1(g.units)} this week · stock ${r1(g.stock)}${g.target != null ? `/${g.target}` : ' (no target)'}${many ? '' : ins}`);
    // D-0871: a good with several recipes here: one tile pick a recipe, each with its key to paint
    if (many) for (const k of g.picks) out.push(`      ${k.label} [paint "${k.key}"]: ${k.tiles} tile${k.tiles === 1 ? '' : 's'} (+${r1(k.perTile)} a full tile) · ${k.ratio} (in stock: ${k.inputs.map(x => `${x.good} ${r1(x.have)}`).join(', ')})`);
  }
  // D-1103 point 1224: the building's own Auto tiles upgrades (their buys' ids), the recipe checklist (ak<n>) and, with Auto tiles II,
  // each good's lower limit (lo<n> up, lo<n>d down) and priority (pr<n>: the next, round to 1)
  const buyAt = cs.find(c => c.cmd.t === 'autoTiles');
  out.push(`  ${autoNodeName(1)} ${lv >= 1 ? 'bought' : 'not bought'} · ${autoNodeName(2)} ${lv >= 2 ? 'bought' : 'not bought'}${buyAt ? ` · ${buyAt.label} [${buyAt.id}]` : lv < 2 ? ` · ${autoNodeName(lv + 1)} (${autoNodeCost(lv + 1).gold} g) opens at ${stepNameOf(b.name, P.base.tile.autoTier[lv]!)}: ${AUTO_WHAT[lv]}` : ''}`);
  if (lv >= 1) {
    out.push(`  Auto checklist${autoOn(s, b) ? '' : ' (used once the tiles are on Auto)'}: Auto paints only the checked recipe tiles`);
    for (const k of v.picks) { const c = cs.find(x => x.cmd.t === 'autoKey' && x.cmd.key === k.key); out.push(`    [${k.on ? 'x' : ' '}] ${k.label}${c ? ` [${c.id} ${k.on ? 'unchecks' : 'checks'}]` : ''}`); }
  }
  if (lv >= 2) {
    out.push('  Auto limits: below its lower limit a good is made first, the higher priority first (then the lowest stock); make until stops it at its target');
    for (const g of v.goods) {
      const ids = cs.filter(c => (c.cmd.t === 'autoFloor' || c.cmd.t === 'autoPrio' || c.cmd.t === 'makeUntil') && c.cmd.building === b.name && c.cmd.good === g.good)
        .map(c => `${c.id} ${c.cmd.t === 'autoFloor' ? `lower limit ${c.cmd.n || 'none'}` : c.cmd.t === 'autoPrio' ? `priority ${c.cmd.n}` : c.cmd.t === 'makeUntil' && c.cmd.n != null ? `until ${c.cmd.n}` : 'no target'}`);
      out.push(`    ${g.good}: stock ${r1(g.stock)} · lower limit ${g.floor || 'none'} · priority ${g.prio} · make until ${g.target ?? 'none'} [${ids.join(' · ')}]`);
    }
  }
  const ta = cs.find(c => c.cmd.t === 'tileMode');
  out.push(`  ${autoOn(s, b) ? '' : `Paint: tile "${b.name}" <n|a-b|all> <good|recipe key|none> · `}target "${b.name}" <good> <n|off>${ta ? ` · tile auto "${b.name}" ${b.auto ? 'off' : 'on'} [${ta.id}] · tile key "${b.name}" <recipe key> on|off` : ''}${lv >= 2 ? ` · tile floor "${b.name}" <good> <n> · tile prio "${b.name}" <good> <1-${P.base.tile.autoPrioMax}>` : ''}`);
  return out;
}

/** D-0978: the Arsenal card's own lines: its effectiveness on the items' goods, the items unlocked, and what the next upgrades unlock. */
function arsenalLines(s: GameState): string[] {
  const e = arsenalE(s), on = unlockedItems(s), rest = BATTLE_ITEMS.filter(d => !on.includes(d));
  const groups = [...new Set(rest.map(d => `${d.unlock} (tier ${d.tier})`))];
  return [
    `  Effectiveness ${pct(e)}: every packed battle item takes × 1/${Math.round(e * 100) / 100} of its goods (each tier step +${pct(P.items.tierStep)})`,
    `  Unlocked: ${on.length ? on.map(d => `${d.name} (${d.who === 'any' ? 'anyone' : d.who}; ${d.goods.join(' + ')})`).join(', ') : 'nothing yet'}`,
    ...(groups.length ? [`  Still to unlock (Research, gold and goods, no Prestige): ${groups.join(', ')}`] : []),
    '  Pack items on the quest board (medium and harder quests): one a merc, its goods taken from this week\'s stock.',
  ];
}

/**
 * The designer, 2026-11-20 ("buy a room directly from dormitory, instead of in research"; "same with job slots"): the building's place
 * buys (engine placeBuys, as Research draws them), each with its price and the listed buy choice's id, or why it can't be bought now.
 */
export function placeBuyLines(s: GameState, name: string, cs: Choice[] = choices(s)): string[] {
  return placeBuys(s, name).map(n => {
    const c = cs.find(x => x.cmd.t === 'buy' && x.cmd.building === name && x.cmd.node === n.key);
    const tu = c ? undefined : cs.find(x => x.cmd.t === 'buyAndUpgrade' && x.cmd.building === name && x.cmd.node === n.key); // D-1157
    return `  Buy ${placeBuyName(name, n.key)}: ${n.cost ? costText(n.cost, s) : ''}${c ? ` [${c.id}]` : ` · not now: ${n.why.join('; ') || 'not listed'}`}${tu ? ` · or ${tu.label} [${tu.id}]` : ''} · ${n.line}`;
  });
}

const BUILDING: Render = s => {
  const b = s.base.buildings[s.screen.id ?? ''], def = BUILDINGS[s.screen.id ?? ''];
  if (!b || !def) return [`${s.screen.id}: not built`];
  const act = activeNodes(s, b), tier = activeTier(act), k = buildingKey(s, b.name), cs = choices(s);
  const note = workNote(k, assignAdd(cs, b.name));
  const out = [
    `${b.name} (${def.category}) ${pips(b.tier)}${tier < b.tier ? ` (runs at ${pips(tier)})` : ''}${b.eff < 1 ? ` · efficiency ${pct(b.eff)}` : ''}${k.workText ? ` · ${k.workText} this week (${r1(s.base.output[b.name] ?? 0)} last week)` : ''}`,
    ...(note ? [`  ${note}`] : []),
    ...(() => { const why = outputWhy(s, b.name), was = s.base.output[b.name] ?? 0; return why ? [`  CONDITIONS on its goods: ${why}${was > 0 ? ` (its goods ${r1(was)} → ${r1(was * outputMult(s, b.name))} at last week's work)` : ''}`] : []; })(), // D-1126: the "why"
    ...(b.name === P.inventory.building ? warehouseLines(s) : []), // D-0968: the Warehouse's decay and combinator
    ...(b.name === P.items.building ? arsenalLines(s) : []), // D-0978: the Arsenal's effectiveness and its items
    ...(b.name === EMBASSY ? embassyLines(s, buildingFlows(s, EMBASSY)) : []), // the Embassy page (Mock C): favour, the week's net and decay, the ladder, the lanes
    // buildingKey: the key number this week and last, the workers, the efficiency the week runs at (the GUI tile's tip)
    ...(b.jobs.length || k.kind === 'housing' ? [`  ${k.tip.slice(1).filter(l => l !== k.workText).join(' · ')}`] : []),
    ...(() => { const t = buildingFlowsText(buildingFlows(s, b.name)); return t ? [`  ${t}`] : []; })(), // D-1103 point 1113: the goods made and used here this week
    ...(workDoes(s, b.name) ?? []).map(l => `  ${l}`), // what a service building's work buys (the Inn, the Market)
    ...(() => { const pf = k.kind === 'prestige' ? prestigeFormula(s, b.name) : null; return pf ? [`  Prestige ${r1(pf.total)} = ${pf.parts.map(x => `${r1(x.amount)} ${x.label.toLowerCase()} (${x.how})`).join(' + ')}`] : []; })(), // D-0664
    // E-0039 playtest r2: the Prestige buildings' data text is empty; say what they do
    `  ${def.base.text || (def.category === 'Prestige' ? 'Its Job\'s work adds Prestige held each week.' : '')}${b.theme ? ` · theme "${b.theme.text}"` : ''}`,
  ];
  // the Job's skill when only its holders may work it (a common skill takes anyone; D-0574: the Mage Tower's Mage needs Magic)
  const needs = JOBS[b.name]!.filter(j => j.kind === 'worker' && j.skill && !(COMMON_SKILLS as readonly string[]).includes(j.skill)).map(j => `${j.name} ${j.anyHand ? 'works at' : 'needs'} ${j.skill}`).join(', ');
  if (b.jobs.length) out.push(`  ${singleJob(b) ? 'Workers' : 'Jobs'}: ${jobsLine(s, b)}${needs ? ` · ${needs}` : ''}`);
  // the projected work if the best free workers were added (the GUI's assign picker shows the same before and after)
  const adds = cs.filter(c => c.cmd.t === 'assign' && c.cmd.building === b.name && c.cmd.job === (JOBS[b.name]!.findIndex(j => j.kind === 'worker'))).slice(0, 3).map(c => ({ c, p: c.preview as { wp?: number; from?: number; to?: number } }));
  for (const j of JOBS[b.name]!) if (whoRefusedText(s, j)) out.push(`  ${j.name}: ${whoRefusedText(s, j)}`); // D-0842: whom the Job's assign list leaves out, and why
  const wj = JOBS[b.name]!.find(j => j.kind === 'worker'), lvOf = (id: string): string => { const m = unit(s, id), k = m && wj ? workJob(s, b.name, wj, m).skill : null; return m && k ? ` at ${k} Lv ${r1(effLevel(m, k))}` : ''; };
  if (adds.length && adds[0]!.p.to != null) out.push(`  A free worker adds: ${adds.map(({ c, p }) => `${unitName(s, (c.cmd as { unit: string }).unit)} +${r1(p.wp ?? 0)} WP a week${lvOf((c.cmd as { unit: string }).unit)} (the building's work ${r1(p.from ?? 0)} → ${r1(p.to ?? 0)}) [${c.id}]`).join(' · ')}`);
  if (!b.jobs.length) out.push('  No Job: it runs on its effectiveness alone.');
  out.push(...placeBuyLines(s, b.name, cs));
  if (CONTROL_ROOMS.includes(b.name)) out.push(`  ${controlLine(s)} (Control = ${P.captives.controlPerWp} x the Thrall masters' work, summed over ${CONTROL_ROOMS.join(', ')}; a thrall's Defiance grows with its level; short, every thrall's Terror falls in proportion)`); // D-1063
  out.push(...tileLines(s, b, cs));
  const toggles = treeOf(b.name).filter(n => n.kind === 'toggle' && act[n.id]), items = toggles.filter(n => n.item), outs = toggles.filter(n => !n.item);
  if (items.length) out.push(`  Toggles: ${items.map(n => `${n.label} ${b.toggles[n.id] !== false ? 'ON' : 'off'}${n.consumes ? ` (${n.consumes.join('/')})` : ''}`).join(' · ')}`);
  // D-1023, D-1024: an output toggle's step on a bar from its own tier to 4 (# set, + open to raise, . locked behind a supplies upgrade), as the Needs screen's goods
  if (outs.length) {
    const cap = toggleCap(act), work = toggleWork(s, b.name);
    for (const n of outs) {
      const l = toggleLevel(b, n, act), g = n.consumes?.find(x => (s.stock[x] ?? 0) > 0) ?? n.consumes?.[0];
      const bar = [2, 3, 4].filter(t => t >= n.tier).map(t => (t <= l ? '#' : t <= cap ? '+' : '.')).join('');
      const ids = cs.filter(c => (c.cmd.t === 'toggle' || c.cmd.t === 'toggleLevel') && c.cmd.toggle === n.id).map(c => `${c.id}${c.cmd.t === 'toggleLevel' ? (c.cmd.level > l ? ' +' : ' -') : ' switch'}`).join(', ');
      out.push(`  Toggle ${n.label} ${b.toggles[n.id] !== false ? 'ON' : 'off'} · step ${l} [${bar}] ${toggleText(n, l)}${g ? ` (${r1(toggleUnits(g, work, l))} ${g} a week now)` : ''}${ids ? ` [${ids}]` : ''}`);
    }
    const next = [3, 4].find(t => t > cap && outs.some(n => n.tier < t));
    if (next) out.push(`    To raise a step: buy ${SUPPLIES_NAME(next)} on Research (tier ${next}).`);
  }
  // D-1179: the workers' relics, read only (the Relic menu gives them: show relics)
  const workers = b.jobs.flatMap(j => j.workers).map(id => [...s.roster.mercs, ...s.roster.thralls].find(u => u.id === id)).filter(u => !!u);
  if (workers.length && relicMenuState(s).open) out.push(`  Relics (read only; show relics): ${workers.map(u => `${u.name}: ${heldRelicLine(s, u)}`).join(' | ')}`);
  if (b.name === RELIQUARY) {
    out.push(`  Held relics' mods ×${Math.round(reliquaryE(s) * 100) / 100}. ${relicMenuState(s).state} (show relics: orbs and the hunt)`); // D-1236: staffless
  }
  if (b.rooms.length) out.push(`  ${b.name === 'Dormitory' ? 'Beds' : 'Cells'}: ${b.rooms.length} (see ${b.name === 'Dormitory' ? 'dorm' : 'cells'})`);
  if (b.name === 'Inn' || b.name === CAPTIVE_MARKET) { // D-0669, D-0690, D-0939, D-1068: the bought notices (what each looks for is in the work lines above)
    const hint = [['innSeek', 'sk<n> names a skill, skx stops'], ['kinTick', 'rc<n> ticks or unticks a race, gd<n> a gender'], ['kinScope', 'ksa / kso: every Unknown of its kind or its own'], ['kinStrength', 'kst<n> picks the strength']].filter(([t]) => cs.some(c => c.cmd.t === t)).map(([, h]) => h);
    if (hint.length) out.push(`  Notices: ${hint.join(' · ')}`);
    const k = kinOf(s, b.name);
    if (kinOpen(s, b.name)) out.push(`  Kin ticks: races ${k.races.map(r => raceLabel(r)).join(', ') || 'none'} · genders ${k.genders.map(gendersWord).join(', ') || 'none'} · on ${k.all ? 'every Unknown of its kind' : 'its own only'} · ${Math.round(P.tickets.strength[kinStrength(s, b.name)] * 100)}%`);
  }
  if (b.name === OFFICE) out.push(...officeLines(s).map(l => `  ${l}`)); // D-0644: the office's offers by tier
  if (b.name === 'Prison') out.push(`  Pens: ${s.roster.pens.length}/${penCap(s)} captives (see pens; +${P.captives.pens} for each Prison)`); // D-0428, D-1063: the pens are the Prison's
  if (b.name === PIT) out.push(`  Lessons: ${lessonsOf(s, PIT).map(l => lessonLine(s, l)).join(' | ') || 'none (set them on the Pens: show pens)'} · ${pitXp(s)} skill XP this week`); // D-1096 point 40
  // D-1192: its upgrades are bought on its own upgrade screen; the card sums up what can be bought there now
  const ready = buildingTree(s, b.name).ready; // the same count as the build menu's and the Base tile's ▲N
  out.push(`  Upgrades${ready ? ` ▲${ready}` : ''} (do research)`);
  const es = s.base.prestige.entries.filter(e => e.building === b.name);
  if (es.length) out.push(`  In use: ${es.map(e => `${e.label} ◆${e.cost} ${e.disabled ? 'DISABLED' : pct(e.eff)}`).join(' · ')}`);
  return out;
};

/**
 * A lesson building's text (D-1096 point 40, captives.md section 3): its Trainer places, each Trainer's lesson to the one trainee, and
 * who could learn; a trainee's id opens the picker (each skill with its best Trainers at their top targets). D-1103 point 1472: a Trainer
 * teaches from its own seat (nobody sits in a Trainer place); while the lesson runs both seats idle, as a squad merc's do. The Training
 * Ground's screen and the Pens' Pit part print it.
 */
export function lessonBlock(s: GameState, building: string): string[] {
  const b = s.base.buildings[building];
  if (!b) return [`${building}: not built`];
  const trainers = trainersOf(s, building), places = trainerPlaces(s, building), locked = trainerPlacesLocked(s, building);
  const scr = lessonScreen(building), pickedId = s.screen.name === scr ? s.screen.id : undefined, picked = pickedId ? studentsOf(s, building).find(m => m.id === pickedId) : undefined;
  const cur = traineeOf(s, building), curName = cur ? [...s.roster.mercs, ...s.roster.thralls, ...(s.roster.pens ?? [])].find(m => m.id === cur)?.name : null;
  const out = [`${building} ${pips(b.tier)}${b.eff < 1 ? ` eff ${pct(b.eff)}` : ''} · Trainer places ${trainers.length}/${places}${locked ? ` (a second opens with the tier-3 upgrade)` : ''} · one trainee: ${curName ?? 'none'} · a Trainer teaches from its own seat (both seats idle that week, as on a quest) and works at the skill it teaches, ${P.training.xpPerWp} skill XP a week per point of its work, up to its own level`];
  if (picked) {
    const have = Object.keys(picked.skills).map(k => `${k} ${baseLevel(picked, k)}`).join(', ');
    out.push(`Pick a lesson for ${picked.name} (Lv ${picked.level}; ${have}; capped by ${skillCapWhy(picked)}): each option is a skill with one of its best Trainers at its top target${picked.captive ? '; or its conversion with the best Trainer for it (pp…th make a thrall, pp…wo win over)' : ''}.`);
    for (const k of learnable(picked, building)) { const why = noTeacherWhy(s, building, picked, k); if (why) out.push(`  ${k} ${baseLevel(picked, k)}: ${why}`); }
    for (const l of lessonsOf(s, building).filter(x => x.student === picked.id)) out.push(`  now: ${lessonLine(s, l)}`);
    return out;
  }
  if (!trainers.length) out.push(`No lesson: pick a trainee below, then a skill and its Trainer (any free merc${building === TRAINING ? '' : ' or thrall'} who knows it better).`);
  for (const t of trainers) {
    const l = lessonsOf(s, building).find(x => x.trainer === t.id);
    out.push(`Trainer ${t.name}${s.quest.plan.squad.includes(t.id) ? ' (on the quest plan)' : ''}: ${l ? lessonLine(s, l) : 'no lesson'}${l && !l.convert ? ` (${teacherSkill(l.skill)} ${effLevelText(t, teacherSkill(l.skill))}, ${r1(trainerOutput(s, t, l.skill, building))} work)` : ''}`);
  }
  for (const l of lessonsOf(s, building).filter(l => !trainers.some(t => t.id === l.trainer))) out.push(`  ${lessonLine(s, l)}`); // its Trainer gone
  // D-1188 (D-1103 point 775), D-1244: the conversion, said plainly where the lessons are set
  if (building === PIT) out.push(`Make a captive a thrall or a merc here, a lesson of its own: make a thrall with a Trainer holding Intimidation (any level; it works Intimidation; 1 week, into a free cell), or win it over as a merc with a Trainer holding Leadership, working Leadership (1 + ${P.captives.slope} x (1 - that work / its Resistance) weeks; under ${Math.round(P.captives.minShare * 100)}% refused; into a free Dormitory bed). Start it from a captive (pp<captive>t<trainer>th / wo); px<trainer> stops it (its progress is lost).`);
  const free = studentsOf(s, building).filter(m => canLearnHere(s, building, m));
  if (free.length) out.push(`Could learn now: ${free.map(m => m.name).join(', ')}${cur ? ' (a new trainee replaces the current one)' : ''}`);
  out.push('A lesson idles the trainee\'s and the Trainer\'s home Jobs that week; a paused lesson costs nothing.');
  return out;
}

/** The Training Ground screen (D-0405, D-1096 point 40). */
const TRAINING_SCREEN: Render = s => lessonBlock(s, 'Training Ground');
const PIT_SCREEN: Render = s => (s.base.buildings[PIT] ? lessonBlock(s, PIT) : [`Build the ${PIT} first.`]);

const housing = (name: 'Dormitory' | 'Prison'): Render => s => {
  const h = s.base.buildings[name];
  if (!h) return [`${name}: not built`];
  const kind = name === 'Dormitory' ? 'bed' : 'cell', cap = housingCap(s, name);
  const out = [`${name} ${pips(h.tier)}: ${h.rooms.length} ${kind}s in ${slotOf(s, name).length} slot(s) of ${P.base.housing.beds} (up to ${cap} at this tier) · ${h.rooms.filter(r => r.occupant).length} occupied`]; // D-1200
  h.rooms.forEach((r, i) => {
    // D-1179: the unit's own relic, read only (the Relic menu gives it: show relics)
    const u = r.occupant ? [...s.roster.mercs, ...s.roster.thralls].find(x => x.id === r.occupant) : undefined;
    out.push(`  ${kind} ${i + 1} (image ${r.variant + 1}): ${r.occupant ? unitName(s, r.occupant) : '(empty)'}${u ? ` · ${heldRelicLine(s, u)}` : ''}`);
  });
  // E-0039 playtest: the next room's price and what stops it; D-1103 point 930: it is built from the Base screen's build menu (its bd id there)
  const rb = roomBuy(s, name);
  if (rb) out.push(`  Next: ${rb.label}: ${chipsText(rb.chips)} · ${rb.choice ? `from the build menu (back to the Base screen, do ${rb.choice})` : rb.why.join('; ')}`);
  out.push(`  Limits: ${limitLines(s).join(' · ')}`); // D-0813: the three limits and what is used
  if (name === 'Prison') out.push(`  Pens: ${s.roster.pens.length}/${penCap(s)} captives (see pens; +${P.captives.pens} for each Prison)`, terrorLine(s)); // D-1063: the pens are the Prison's
  return out;
};

/** E-0043 r8b: where Terror comes from, and what is missing (base's dreadStatus). */
export const terrorLine = (s: GameState): string =>
  `  Terror (caps each thrall's level as Morale does): ${dreadStatus(s).map(d => `${d.name} from the ${d.building} ${d.serving ? 'served' : d.built ? 'built, not serving (dark)' : 'not built'}`).join(' · ')} · ${controlLine(s)}`;

/**
 * The shortage warning before End week (base.md Open details "Shortage"): base's needsShort, this week's baskets and rations
 * (D-0451) against the stock less what recipes drew. Shown on the base grid too.
 */
function shortWarning(s: GameState): string | null {
  const short = shortAfterWork(s).map(x => /* D-1103 point 770: after the week's work */ `${x.good} (have ${x.have}${x.recipes ? ` after recipes take ${x.recipes}` : ''}, the needs draw ${x.need})`);
  return short.length ? `Warning: short this week: ${short.join(', ')}; ${SHORTAGE_RULE} (Needs).` : null;
}

/** The Morale screen (the mercs' needs) and, D-1103 point 1082, the Terror screen (the thralls' dreads, Control): the same lines for each. */
const needsScreen = (who: 'mercs' | 'thralls'): Render => s => {
  const dreadTab = !!s.screen.id && (DREADS as readonly string[]).includes(s.screen.id);
  const tab = s.screen.id && dreadTab === (who === 'thralls') ? s.screen.id : undefined, out: string[] = [], unmet = unmetMercs(s);
  const line = (need: string): string => {
    const bname = Object.keys(NEED_OF).find(b => NEED_OF[b] === need)!, b = s.base.buildings[bname];
    // this week: served at End week once built and lit, staffed or not (D-0495; a worker adds service points)
    const free = needFree(s, need) && !!b && b.eff > 0;
    const state = !s.base.research.includes(bname) ? 'not researched' : !b ? 'not built' : b.eff <= 0 ? 'NOT SERVING (dark: Prestige short)' : free ? 'serving this week, met free by the event' : `serving this week, ${pct(b.eff)}${needServing(s, need) ? '' : ' (not last week)'}`;
    const items = b ? servedItems(s, need, free).map(i => `T${i.tier} ${i.label}${i.goods.length ? ` (${i.goods.map(g => `${g} ${r1(s.stock[g] ?? 0)}`).join('/')})` : ''}`).join(', ') : '';
    // D-0449..D-0451: the ration, leave and Medicine notes (the engine's needNotes, the GUI's Needs row says the same)
    const notes = needNotes(s, need, unmet[need]).map(x => ` · ${x}`).join(''); // D-0546: the mercs it leaves unmet this week
    // D-1126 (the "why"): the conditions on this need, by name
    const cs = conditions(s).filter(c => (c.effect.kind === 'drain' || c.effect.kind === 'free') && c.effect.need === need);
    const ev = cs.length ? ` · CONDITION: ${cs.map(c => `${c.name} (${effectText(c.effect)})`).join(', ')}` : '';
    return `${needName(need)} · ${bname}: ${state}${items ? ` · ${items}` : ''}${notes}${ev}`;
  };
  // D-0591: the base's mean Morale (Terror) and the sources it adds up from, after this week as planned (the GUI's Needs head)
  const bd = (who: 'mercs' | 'thralls'): string | null => {
    const b = moraleBreakdown(s, who), sg = (x: number): string => (Math.abs(x) < 0.05 ? '0' : `${x < 0 ? '−' : '+'}${r1(Math.abs(x))}`);
    return b.n ? `${b.stat} ${moraleArrowText(b.now, b.after)}: ${b.rows.map(r => `${r.label} ${sg(r.value)}`).join(', ')}` : null;
  };
  const head = bd(who);
  if (head) out.push(head);
  if (who === 'mercs') out.push('Needs (mercs):', ...NEEDS.map(n => '  ' + line(n)));
  else out.push('Dreads (thralls):', ...DREADS.map(n => '  ' + line(n)), `  ${controlLine(s)}`); // D-1063
  // D-1103 point 1392: every item the need buildings have, on / partial / off, and what each gives this week (the units' mean)
  const tg = needToggles(s, who);
  if (tg.length) out.push(`Items (${tg.filter(r => r.state === 'on').length} on, ${tg.filter(r => r.state === 'partial').length} partial, ${tg.filter(r => r.state === 'off').length} off):`,
    // D-1103 point 1418: grouped a need, its heading then its items
    ...[...new Set(tg.map(r => r.need))].flatMap(n => [`  ${needName(n)}:`, ...tg.filter(r => r.need === n).map(r => `    [${r.state.toUpperCase()}] ${r.label}${r.goods.length ? ` (${r.goods.join('/')})` : ''} ${r.gives >= 0.05 ? `+${r1(r.gives)}` : '0'}${r.state !== 'off' ? ` · ${r.got}/${r.total} whole${r.some ? `, ${r.some} part` : ''}` : ''}${r.why ? ` · ${r.why}` : ''}${r.fixed ? ' · comes with the building' : ''}`)]));
  // D-1103 point 1405: the items not had yet, one line a need: its tier, what it gives one unit whole, and what opens it
  const fu = futureNeedItems(s, who);
  if (fu.length) out.push(`Future items (${fu.length} not had yet; ${who === 'thralls' ? 'Terror' : 'Morale'} a week to each who gets it whole):`,
    ...[...new Set(fu.map(r => r.need))].map(n => `  ${needName(n)}: ${fu.filter(r => r.need === n).map(r => `T${r.tier} ${r.label}${r.goods.length ? ` (${r.goods.join('/')})` : ''} +${r1(r.full)}, ${r.how}`).join('; ')}`));
  const warn = shortWarning(s);
  if (warn) out.push(warn);
  // D-0931: each served good's spending level, a bar from its own tier to 4 (# set, + open to raise, . locked until a portions node)
  if (tab && s.base.buildings[NEED_BUILDING[tab as keyof typeof NEED_BUILDING]]) {
    const cap = levelCap(s, tab), rows = servedItems(s, tab).flatMap(i => i.goods.map(g => {
      const l = goodLevel(s, tab, g, i.tier), bar = [1, 2, 3, 4].map(t => (t < i.tier ? ' ' : t <= l ? '#' : t <= cap ? '+' : '.')).join('');
      return `  ${g} [${bar}] tier ${l}: ${levelText(tab, g, l, s)}`;
    }));
    if (rows.length) out.push(`Spending levels (raise with lvu<n>, lower with lvd<n>; ${cap > 1 ? `up to tier ${cap}` : `buy ${PORTIONS_NAME(2)} to raise`}):`, ...rows);
  }
  const units = who === 'thralls' ? s.roster.thralls : s.roster.mercs;
  // D-1189 (D-1103 point 773): each good's who-draws-it mode (everyone ae<n> / nobody an<n> / custom ac<n>; new recruits ar<n> under custom)
  if (tab) {
    const rows = [...new Set(rationItems(s, tab).flatMap(i => i.goods))].map(g => {
      const v = accessView(s, tab, g), word = { everyone: 'EVERYONE', nobody: 'NOBODY', custom: 'CUSTOM' }[v.mode];
      const kept = v.kept.length ? ` · kept on by the basic-need floor: ${v.kept.map(k => k.name).join(', ')}` : '';
      return `  ${g}: ${word} (${v.on}/${v.total} draw it)${v.mode === 'custom' ? ` · new recruits ${v.recruits ? 'get it' : 'go without'}` : ''}${kept}`;
    });
    if (rows.length) out.push('Who draws each good (everyone / nobody / custom; under custom, what new recruits get):', ...rows);
  }
  out.push(tab ? `${who === 'thralls' ? "Thralls' " : ''}${needName(tab)} tab (access per unit; [#] the last good of a basic need: always on):` : `Scores last week (${who === 'thralls' ? 'Terror' : 'Morale'} / what the next level needs):`);
  for (const m of units) {
    const gate = gateText(s, m); // the designer, 2026-11-09: the Morale the next level needs and this week's projection
    // E-0039 playtest: the parts that are not needs, so the scores add up to the Morale (traits; room relic and the unmet needs' penalties, D-0546)
    const needSum = Object.values(m.needs).reduce((a, b) => a + b, 0);
    const traits = m.thrall ? 0 : traitMoraleOf(m), rest = m.morale - needSum - traits;
    const sign = (x: number): string => `${x > 0 ? '+' : ''}${r1(x)}`;
    const scores = [...Object.entries(m.needs).map(([k, v]) => `${needName(k)} ${r1(v)}`), ...(traits ? [`traits ${sign(traits)}`] : []), ...(Math.abs(rest) >= 0.05 ? [`${m.thrall ? 'relic/Control' : 'relic/unmet'} ${sign(rest)}${m.unmet?.length ? ` (no ${m.unmet.join(', no ')})` : ''}`] : [])].join(', ') || 'none';
    // D-0450: [#] marks a good that cannot be switched off (the merc's last good of a basic need)
    const acc = tab ? [...new Set(rationItems(s, tab).flatMap(i => i.goods))].map(g => `${!hasAccess(s, m.id, g) ? '[ ]' : accessLock(s, m.id, g) ? '[#]' : '[x]'} ${g}`).join(' ') || '(no goods)' : '';
    out.push(`  ${m.name} Lv${m.level}: ${gate} · supports ${levelWords(supported(m))}${m.thrall ? ` · Defiance ${r1(defianceOf(m))}` : ''} · ${tab ? acc : scores}`);
  }
  return out;
};

const STOCK: Render = s => {
  const e = previewWeek(s), signed = (n: number): string => `${n > 1e-9 ? '+' : n < -1e-9 ? '-' : ''}${r1(Math.abs(n))}`;
  // D-0740: the goods breakdown, the GUI Stock screen's Goods tab: each good's week line by line (who makes it, who uses it, how much)
  const gb = goodsBreakdown(s, e), lines = [...gb.running, ...gb.moving, ...gb.idle];
  const out = [
    'Expected this week (current Jobs and upkeep; quest rewards and casualties may change the result):',
    `  Prestige held ${e.prestige.before} → ${e.prestige.held} (${signed(e.prestige.change)}), ${e.prestige.inUse} in use`,
    `  Gold ${e.gold.before} → ${e.gold.after} (wages −${e.wages})`,
    'Goods this week (what makes each, what uses it, a week; quest drops, the Market and contracts not counted):',
    ...(gb.running.length ? ['  Running out or short:', ...gb.running.map(c => `    ${goodsCardText(c)}`)] : []),
    ...(gb.moving.length ? ['  Made or used:', ...gb.moving.map(c => `    ${goodsCardText(c)}`)] : []),
    ...(gb.idle.length ? [`  Nothing made or used: ${gb.idle.map(c => `${c.good} ${r1(c.stock)}`).join(', ')}`] : []),
  ];
  if (!lines.length) out.push('  (no goods)');
  // D-1179: read only; every relic action is on the Relic menu (show relics) once the Reliquary stands
  out.push(`Relics (${relicMenuState(s).open ? 'give them on the Relic menu: show relics' : relicMenuState(s).state}):`);
  for (const r of s.roster.relics) out.push(`  ${r.name} ${relicLine(r)}: ${r.holder ? `held by ${holderOf(s, r)?.name ?? '?'}` : 'in the stock'}`);
  return out;
};

/**
 * The ladder (the GUI's Prestige screen ladder, text parity; `show ladder` prints it alone): every rung paid (✓, what it paid, the
 * week), Prestige held, the next rung (▶) and the ones ahead with what each pays; a rung that adds manpower carries
 * "👥 +2 → limit 9"; the company's standings as headers where they change.
 */
export function ladderLines(s: GameState): string[] {
  const v = ladderView(s), mp = v.manpower, out = [`The ladder (Prestige tier ${v.tier}: ${v.standing})`, v.summary, `🛡 ${v.tierText}`,
    mp ? `👥 New manpower at ◆${mp.at}: +${mpText(mp.adds)}, limit ${mpText(v.limit)} → ${mpText(mp.limit)} (${r1(mp.left)} Prestige to go, ${mp.rungs === 1 ? 'the next rung' : `${mp.rungs} rungs up`})` : `👥 No rung left on the ladder adds manpower (limit ${mpText(v.limit)})`];
  for (const r of v.rows) {
    if (r.state === 'next') out.push(`  ● ◆${r1(v.held)} held now · 🏅 ${v.standing}`);
    if (r.standing) out.push(`  🏅 Tier ${r.tier}: ${r.standing} · quests Lv ${r.tier}${r.state === 'paid' ? '' : ` (at ◆${r.at})`}`);
    const mark = r.state === 'paid' ? '✓' : r.state === 'next' ? '▶' : '·';
    const when = r.state === 'paid' ? (r.week != null ? `paid week ${r.week}` : 'paid') : `${r1(r.left)} to go`;
    out.push(`    ${mark} ◆${r.at} ${r.prize ? '🎁 ' : ''}${r.reward}${r.manpower > 0 ? ` · 👥 +${mpText(r.manpower)} → limit ${mpText(r.limit)}` : ''} · ${when}`);
    // D-1099 point 4: a box rung between this rung and the next
    const nextAt = v.rows[v.rows.indexOf(r) + 1]?.at ?? Infinity;
    for (const b of v.boxes.filter(x => x.at > r.at && x.at < nextAt)) out.push(`    ${b.paid ? '✓' : '·'} ◆${b.at} 🎁 ${b.text}${b.paid ? ' · paid' : ` · ${r1(Math.max(0, b.at - v.held))} to go`}`);
  }
  if (v.locked) out.push(`  🔒 Tiers ${v.locked.from} to ${v.locked.to} (${v.locked.first} to ${v.locked.last}): the late game, not open yet`); // D-1103 point 1603
  return out;
}

const PRESTIGE: Render = (s, view) => {
  if (view?.[0] === 'ladder') return ladderLines(s);
  const p = prestigeBreakdown(s);
  return [
    'Prestige sources',
    `Prestige tier ${standingOf(s).index + 1}: ${standingOf(s).name}, ${standingOf(s).height}. Quests are made at Lv ${standingOf(s).index + 1}.`, // D-0629, D-1103 point 1603
    `Held ${p.held} · in use ${p.inUse} · free ${p.free} · expected after this week ${p.expected}`,
    `${manpowerView(s).text} (${manpowerView(s).breakdown})`,
    ...(libraryOpen(s) ? [] : ['Build a Prestige building (any) to use Prestige for research and upgrades.']),
    'Source: held now → expected after this week',
    ...p.sources.flatMap(x => [`  ${x.name}: ${r1(x.now)} → ${r1(x.expected)}`, ...x.details.map(d => `    ${d.name}: ${d.now == null ? '–' : r1(d.now)} → ${r1(d.expected)}`)]),
    'Current sources are from the last recount; expected sources use this week’s Jobs. Figures are rounded; held rounds down after summing. A dash means old-save detail becomes available at the next recount.',
    '',
    ...ladderLines(s), // the GUI's ladder under the source tiles
  ];
};

export const BASE_SCREENS: Partial<Record<GameState['screen']['name'], Render>> = {
  base: BASE, jobs: JOBS_BOARD, training: TRAINING_SCREEN, pit: PIT_SCREEN, building: BUILDING, dorm: housing('Dormitory'), cells: housing('Prison'),
  needs: needsScreen('mercs'), terror: needsScreen('thralls'), stock: STOCK, research: RESEARCH_SCREEN, prestige: PRESTIGE, inventory: INVENTORY, relics: RELICS,
};

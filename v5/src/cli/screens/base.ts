// Text views of the base module's screens: base grid, jobs, building card, dorm, cells, needs, stock, research (base agent's
// file). Reads state and the engine's read helpers only; no rules here (ui-ai.md "Screens", D-0317, D-0318, D-0320).

import type { BuildingState, GameState, Merc } from '../../engine/types';
import { BASIC_NEEDS, BUILDINGS, DREADS, JOBS, NEEDS, RESEARCH } from '../../engine/data';
import {
  P, SHORTAGE_RULE, RATION_GOOD, accessLock, medicineOut, needsShort, rationItems, activeNodes, activeTier, buildCost, buildable, costText, dreadStatus, idleUnits, libraryOpen, needServing, nodeState, prestigeInUse, projectDims,
  materialSummary, relicSummary, relicIn, relicNodeReady, relicSlotsOpen, researchOpen, servedItems, shortOf, effLevelText, slotName, slotOpen, slotWants, treeOf, askText, unfitText,
  unlockedGoods, prestigeBreakdown, previewWeek, fitLines, NEED_OF, RELIC_NODE,
  PIT, YARD, captiveLesson, penCap, pitOutput, pitStudents,
  drainMult, needFree, awayIds, loansOf, baseLevel, lessonFor, lessonLine, lessonStatus, lessonsOf, placesLeft, placesPerTrainer, studentsOf, teachable, trainerOutput, trainersOf,
} from '../../engine/index';
import { slotScore } from '../../engine/base';
import { nodeCost, relicNodeCost } from '../../engine/base/tree';
import { r1, unitName, type Render } from './common';

const pct = (x: number): string => `${Math.round(x * 100)}%`;
const byPos = (s: GameState): BuildingState[] => Object.values(s.base.buildings).sort((a, b) => a.pos - b.pos);
const away = (s: GameState): Set<string> => new Set(awayIds(s)); // the planned squad and the mercs on a Merc loan (D-0405)
const unit = (s: GameState, id: string): Merc | undefined => [...s.roster.mercs, ...s.roster.thralls].find(m => m.id === id);

/** One building's Jobs: "Farmer 1/2 [Pell 1.4]" (level in the Job's skill, no stars, D-0320; away marked). */
function jobsLine(s: GameState, b: BuildingState): string {
  const gone = away(s);
  return b.jobs.map((j, k) => {
    const def = JOBS[b.name]![k]!;
    const who = j.workers.map(w => { const m = unit(s, w); return `${m?.name ?? w}${def.skill && m ? ` ${effLevelText(m, def.skill)}` : ''}${gone.has(w) ? ' (away)' : ''}`; });
    return `${def.name} ${j.workers.length}/${j.slots}${def.max == null ? '' : ` (max ${def.max})`}${j.slots === 0 ? ` [${def.note}]` : ''}${who.length ? ` [${who.join(', ')}]` : ''}`;
  }).join(' · ');
}

const BASE: Render = s => {
  const out = byPos(s).map((b, i) => {
    const jobs = jobsLine(s, b), extra = b.rooms.length ? ` · ${b.rooms.filter(r => r.occupant).length}/${b.rooms.length} ${b.name === 'Dormitory' ? 'rooms' : 'cells'}` : '';
    return `b${i + 1} ${b.name} T${b.tier}${b.eff < 1 ? ` eff ${pct(b.eff)}` : ''}${jobs ? ' · ' + jobs : ''}${extra}${b.jobs.some(j => j.slots > 0) && !b.jobs.some(j => j.workers.length) ? ' · IDLE (no worker: makes nothing)' : ''}`;
  });
  const idle = idleUnits(s);
  if (idle.length) out.push(`No Job: ${idle.map(id => unitName(s, id)).join(', ')}`);
  const bl = buildable(s);
  // E-0039 playtest r2: an unaffordable build said nothing of what it lacked (its choice just stayed off the list)
  if (bl.length) out.push(`+ Build: ${bl.map(n => { const c = buildCost(n), sh = shortOf(s, c); return `${n} (${costText(c, s)}${sh.length ? `; short of ${sh.join(', ')}` : ''})`; }).join(' · ')}`);
  const stock = Object.entries(s.stock).filter(([, n]) => n > 0.05).map(([g, n]) => `${g} ${r1(n)}`).join(', ');
  out.push(`Stock: ${stock || 'empty'}`);
  const warn = shortWarning(s);
  if (warn) out.push(warn);
  out.push(`Plan: ${s.quest.plan.quest ? `${s.quest.board.find(q => q.id === s.quest.plan.quest)?.title} with ${s.quest.plan.squad.map(id => unitName(s, id)).join(', ')}` : 'no quest'}`);
  for (const o of loansOf(s)) out.push(`On loan: ${unitName(s, o.unit!)} to ${o.client} (${o.skill}, ${o.fee} gold at End week; their Job idles)`);
  return out;
};

const JOBS_BOARD: Render = s => {
  const out = byPos(s).filter(b => b.jobs.length).map(b => `${b.name} T${b.tier}: ${jobsLine(s, b)}`);
  const idle = idleUnits(s);
  out.push(idle.length ? `No Job: ${idle.map(id => unitName(s, id)).join(', ')}` : 'Everyone has a Job.');
  const short = Object.entries(s.base.flows).filter(([g]) => (s.stock[g] ?? 0) < 0.05 && (s.base.flows[g]?.used ?? 0) > 0).map(([g]) => g);
  if (short.length) out.push(`Alert: out of ${short.join(', ')} (used last week).`);
  out.push('(Assign here lists idle units; a building card lists everyone who can take its Job.)');
  return out;
};

const BUILDING: Render = s => {
  const b = s.base.buildings[s.screen.id ?? ''], def = BUILDINGS[s.screen.id ?? ''];
  if (!b || !def) return [`${s.screen.id}: not built`];
  const act = activeNodes(s, b), tier = activeTier(act);
  const out = [
    `${b.name} (${def.category}) · tier ${b.tier}${tier < b.tier ? ` (runs at T${tier})` : ''} · images [${[1, 2, 3, 4].map(t => (t === b.tier ? `*T${t}*` : `T${t}`)).join(' ')}] · efficiency ${pct(b.eff)} · output last week ${r1(s.base.output[b.name] ?? 0)}`,
    // E-0039 playtest r2: the Prestige buildings' data text is empty; say what they do
    `  ${def.base.text || (def.category === 'Prestige' ? 'Its Job\'s work adds Prestige held each week.' : '')}${b.theme ? ` · theme "${b.theme.text}"` : ''}`,
  ];
  if (b.jobs.length) out.push(`  Jobs: ${jobsLine(s, b)}`);
  else out.push('  No Job: it runs on its effectiveness alone.');
  if (unlockedGoods(s, b).length && ['Gatherers', 'Workshops'].includes(def.category)) {
    // D-0324: a ticked good with a target is made only below it ("wood 23/100")
    out.push(`  Makes (ticked, below target, lowest stock first): ${unlockedGoods(s, b).map(g => `${b.ticks.includes(g) ? '[x]' : '[ ]'} ${g} ${r1(s.stock[g] ?? 0)}${b.targets?.[g] != null ? `/${b.targets[g]}` : ''}`).join(' · ')}`);
    out.push(`  Set any target: target "${b.name}" <good> <n|off> (mk<n> raises one by a step)`);
  }
  const toggles = treeOf(b.name).filter(n => n.kind === 'toggle' && act[n.id]);
  if (toggles.length) out.push(`  Toggles: ${toggles.map(n => `${n.label} ${b.toggles[n.id] !== false ? 'ON' : 'off'}${n.consumes ? ` (${n.consumes.join('/')})` : ''}`).join(' · ')}`);
  const slot = { kind: 'building', building: b.name } as const;
  if (slotOpen(s, slot)) {
    const r = relicIn(s, slot), wants = slotWants(s, slot);
    out.push(`  Relic slot (takes ${askText(s, slot)}; wants ${wants.map(w => `${w.group} ${w.value}`).join(', ') || '-'}): ${r ? `${r.name} ${r.star}★ ${r.type}, score ${r1(slotScore(r, wants))}` : 'empty'}`);
    if (unfitText(s, slot)) out.push(`    ${unfitText(s, slot)}`);
  } else if (!b.rooms.length) out.push(`  Relic slot: closed (research ${RELIC_NODE}; it will take ${askText(s, slot)})`);
  if (b.rooms.length) out.push(`  ${b.name === 'Dormitory' ? 'Rooms' : 'Cells'}: ${b.rooms.length} (see ${b.name === 'Dormitory' ? 'dorm' : 'cells'})`);
  if (b.name === YARD) out.push(`  Pens: ${s.roster.pens.length}/${penCap(s)} captives (see pens; +${P.captives.pensPerTier} a tier)`); // D-0428
  if (b.name === PIT) { // D-0428: the Pit's captive lessons (cpt / cpx choices below)
    const seated = pitStudents(s);
    out.push(`  Captive lessons: ${seated.length}/${P.captives.pitSeats} seats, about ${Math.round(pitOutput(s) * P.captives.xpPerWp)} skill XP a week each (${P.captives.xpPerWp} a WP of the Trainer's output): ${seated.map(c => `${c.name} ${c.pitSkill} ${c.skills[c.pitSkill!]?.level ?? '?'}${captiveLesson(s, c).why ? ` (paused: ${captiveLesson(s, c).why})` : ''}`).join(', ') || 'none'}${s.roster.pens.length ? '' : ' (no captives in the pens)'}`);
  }
  out.push('  Tree (T = opens at tier; ◆ Prestige):');
  for (const n of treeOf(b.name)) {
    const st = nodeState(s, b, n, act);
    const own = n.max === 1 ? (st.copies ? (act[n.id] ? 'OWNED' : 'DARK') : '') : `${st.copies}${n.max != null ? `/${n.max}` : ''}${(act[n.id] ?? 0) < st.copies ? ` (${act[n.id] ?? 0} on)` : ''}`;
    const what = n.good && n.good !== n.label ? ` → ${n.good}` : n.consumes ? ` uses ${n.consumes.join('/')}` : '';
    const shownCost = st.blocked === 'maxed' ? nodeCost(b.name, n, Math.max(0, st.copies - 1)) : st.cost;
    out.push(`    ${n.parent === 'b' ? '' : '  '}${n.label}${what} T${n.tier} ${own} · ${st.blocked === 'maxed' ? 'cost' : 'next'} ${costText(shownCost, s)}${st.blocked && st.blocked !== 'maxed' ? ` (${st.blocked})` : ''}`);
  }
  const es = s.base.prestige.entries.filter(e => e.building === b.name);
  if (es.length) out.push(`  In use: ${es.map(e => `${e.label} ◆${e.cost} ${e.disabled ? 'DISABLED' : pct(e.eff)}`).join(' · ')}`);
  return out;
};

/** The Training Ground screen (D-0405): trainers with their student places and programs; a student's id opens the program picker. */
const TRAINING_SCREEN: Render = s => {
  const b = s.base.buildings['Training Ground'];
  if (!b) return ['Training Ground: not built'];
  const trainers = trainersOf(s), per = placesPerTrainer(s), picked = s.screen.id ? s.roster.mercs.find(m => m.id === s.screen.id) : undefined;
  const out = [`Training Ground T${b.tier}${b.eff < 1 ? ` eff ${pct(b.eff)}` : ''} · trainer slots ${b.jobs[0]?.workers.length ?? 0}/${b.jobs[0]?.slots ?? 0} · ${per} student place${per > 1 ? 's' : ''} per trainer · a trainer teaches a skill only up to the trainer's own BASE level; ${P.training.xpPerWp} XP a week per WP of the trainer's output (working the skill gives ${P.roster.skillXpWork})`];
  if (picked) {
    const have = Object.keys(picked.skills).map(k => `${k} ${baseLevel(picked, k as never)}`).join(', ');
    out.push(`Pick a lesson for ${picked.name} (holds ${have}); each option below is a trainer, a skill they know better than ${picked.name}, and a target from the next level up to the trainer's level (the trainer's level first; the target can be changed later with the Set target choices).`);
    const cur = lessonFor(s, picked.id);
    if (cur) out.push(`  now: ${lessonLine(s, cur)}`);
    return out;
  }
  if (!trainers.length) out.push('No trainer: assign a unit to the Trainer Job (Job board or this building card); a staffed trainer opens a student place.');
  for (const t of trainers) {
    const mine = lessonsOf(s).filter(l => l.trainer === t.id), left = placesLeft(s, t.id);
    out.push(`Trainer ${t.name} (Leadership ${effLevelText(t, 'Leadership')}; ${r1(trainerOutput(s, t))} WP = ${r1(P.training.xpPerWp * trainerOutput(s, t))} XP a week for each student)${s.quest.plan.squad.includes(t.id) ? ' (on the quest plan)' : ''} · places ${mine.length}/${per}`);
    for (const l of mine) out.push(`    ${lessonLine(s, l)}`);
    for (let i = 0; i < left; i++) out.push('    (free student place)');
  }
  const stale = lessonsOf(s).filter(l => !trainers.some(t => t.id === l.trainer));
  for (const l of stale) out.push(`  Unattached: ${lessonLine(s, l)}`);
  const free = studentsOf(s).filter(m => !lessonFor(s, m.id) && trainers.some(t => placesLeft(s, t.id) > 0 && teachable(m, t).length));
  if (free.length) out.push(`Could learn now: ${free.map(m => m.name).join(', ')}`);
  out.push('A taught student\'s home Job idles that week and the trainer does nothing else; a paused program costs nothing (the student keeps working).');
  return out;
};

const housing = (name: 'Dormitory' | 'Captive Quarters'): Render => s => {
  const h = s.base.buildings[name];
  if (!h) return [`${name}: not built`];
  const kind = name === 'Dormitory' ? 'room' : 'cell', cap = (name === 'Dormitory' ? P.base.dormRooms : P.base.cells)[activeTier(activeNodes(s, h))]!;
  const out = [`${name} T${h.tier}: ${h.rooms.length} ${kind}s (up to ${cap} at this tier) · ${h.rooms.filter(r => r.occupant).length} occupied`];
  h.rooms.forEach((r, i) => {
    const slot = { kind, index: i } as const, rel = relicIn(s, slot);
    const relic = slotOpen(s, slot) ? `relic slot takes ${askText(s, slot)}: ${rel ? `${rel.name} ${rel.star}★ ${rel.type} (score ${r1(slotScore(rel, slotWants(s, slot)))})` : 'empty'}` : `no relic slot yet (takes ${askText(s, slot)})`;
    out.push(`  ${kind} ${i + 1} (image ${r.variant + 1}): ${r.occupant ? unitName(s, r.occupant) : '(empty)'} · ${relic}`);
    if (slotOpen(s, slot) && r.occupant && !rel && unfitText(s, slot)) out.push(`    ${unfitText(s, slot)}`);
  });
  // E-0039 playtest: the next room's price and what stops it (the buy choice alone vanished when short)
  const node = treeOf(name).find(n => n.kind === 'room'), st = node && nodeState(s, h, node);
  if (st?.blocked) out.push(`  next ${kind}: ${costText(st.cost, s)} · ${st.blocked}`);
  if (name === 'Captive Quarters') out.push(terrorLine(s));
  return out;
};

/** E-0043 r8b: where Terror comes from, and what is missing (base's dreadStatus). */
export const terrorLine = (s: GameState): string =>
  `  Terror (caps each thrall's level as Morale does): ${dreadStatus(s).map(d => `${d.dread} from the ${d.building} ${d.serving ? 'served' : d.built ? 'built, not serving (its goods or worker)' : 'not built'}`).join(' · ')}`;

/**
 * The shortage warning before End week (base.md Open details "Shortage"): base's needsShort, this week's baskets and rations
 * (D-0451) against the stock less what recipes drew. Shown on the base grid too.
 */
function shortWarning(s: GameState): string | null {
  const short = needsShort(s).map(x => `${x.good} (have ${x.have}${x.recipes ? ` after recipes take ${x.recipes}` : ''}, the needs draw ${x.need})`);
  return short.length ? `Warning: short this week: ${short.join(', ')}; ${SHORTAGE_RULE} (Needs).` : null;
}

const NEEDS_SCREEN: Render = s => {
  const tab = s.screen.id, out: string[] = [];
  const line = (need: string): string => {
    const bname = Object.keys(NEED_OF).find(b => NEED_OF[b] === need)!, b = s.base.buildings[bname];
    // this week: served at End week if it runs and its Job is staffed by someone home (the engine's needServing reads last week)
    const free = needFree(s, need) && !!b && b.eff > 0, staffed = free || !b?.jobs.length || b.jobs.some(j => j.workers.some(w => !away(s).has(w))); // D-0406: met free serves with nobody home
    const state = !s.base.research.includes(bname) ? 'not researched' : !b ? 'not built' : b.eff <= 0 ? 'NOT SERVING (dark: Prestige short)' : !staffed ? 'NOT SERVING (no worker home this week)' : free ? 'serving this week, met free by the event' : `serving this week, ${pct(b.eff)}${needServing(s, need) ? '' : ' (not last week)'}`;
    const items = b ? servedItems(s, need, free).map(i => `T${i.tier} ${i.label}${i.goods.length ? ` (${i.goods.map(g => `${g} ${r1(s.stock[g] ?? 0)}`).join('/')})` : ''}`).join(', ') : '';
    // D-0451: a basic need draws its ration with no building, its tier-1 good, and gives no Morale until the building serves
    const basic = (BASIC_NEEDS as readonly string[]).includes(need), serves = !!b && b.eff > 0 && staffed;
    const ration = basic && !serves ? ` · RATION ONLY: each merc draws ${P.morale.basketQ} ${RATION_GOOD[need]} a week (stock ${r1(s.stock[RATION_GOOD[need]!] ?? 0)}${(s.stock[RATION_GOOD[need]!] ?? 0) > 1e-9 ? '' : ': OUT, nothing drawn'}), no Morale until the ${bname} is built and staffed`
      : !basic && need === 'Entertainment' && !serves ? ' · no ration (Entertainment only through the Common Room; may be fully off)' : '';
    const leave = need === 'Food' || need === 'Drink' ? ` · ${P.food.leaveAt} short weeks in a row and a merc leaves` : need === 'Medicine' && medicineOut(s) ? ' · NO MEDICINE: the wounded stay wounded (D-0451)' : '';
    const ev = needFree(s, need) ? ' · EVENT: met free this week, every item on, nothing drawn' : drainMult(s, need) > 1 ? ` · EVENT: draws ×${drainMult(s, need)} this week` : '';
    return `${need} · ${bname}: ${state}${items ? ` · ${items}` : ''}${ration}${leave}${ev}`;
  };
  out.push('Needs (mercs):', ...NEEDS.map(n => '  ' + line(n)));
  if (s.roster.thralls.length || s.base.buildings['Captive Quarters']) out.push('Dreads (thralls):', ...DREADS.map(n => '  ' + line(n)));
  const warn = shortWarning(s);
  if (warn) out.push(warn);
  const units = tab ? ((DREADS as readonly string[]).includes(tab) ? s.roster.thralls : s.roster.mercs) : [...s.roster.mercs, ...s.roster.thralls];
  out.push(tab ? `${tab} tab (access per unit; [#] the last good of a basic need: always on, D-0450):` : 'Scores last week (next level needs):');
  for (const m of units) {
    const next = P.morale.forLevel[m.level + 1];
    // E-0039 playtest: the parts that are not needs, so the scores add up to the Morale (traits; room relic and the Food penalty)
    const needSum = Object.values(m.needs).reduce((a, b) => a + b, 0);
    const traits = m.thrall ? 0 : m.traits.reduce((a, t) => a + (P.morale.traitMorale[t.name] ?? 0), 0), rest = m.morale - needSum - traits;
    const sign = (x: number): string => `${x > 0 ? '+' : ''}${r1(x)}`;
    const scores = [...Object.entries(m.needs).map(([k, v]) => `${k} ${r1(v)}`), ...(traits ? [`traits ${sign(traits)}`] : []), ...(Math.abs(rest) >= 0.05 ? [`relic/Food penalty ${sign(rest)}`] : [])].join(', ') || 'none';
    // D-0450: [#] marks a good that cannot be switched off (the merc's last good of a basic need)
    const acc = tab ? [...new Set(rationItems(s, tab).flatMap(i => i.goods))].map(g => `${(s.base.noAccess[m.id] ?? []).includes(g) ? '[ ]' : accessLock(s, m.id, g) ? '[#]' : '[x]'} ${g}`).join(' ') || '(no goods)' : '';
    out.push(`  ${m.name} Lv${m.level}: ${m.thrall ? 'Terror' : 'Morale'} ${r1(m.morale)} (supports Lv${m.moraleLevel}${next != null ? `; Lv${m.level + 1} needs ${next}` : ''}) · ${tab ? acc : scores}`);
  }
  return out;
};

const STOCK: Render = s => {
  const e = previewWeek(s), forecasts = new Map(e.goods.map(g => [g.good, g]));
  const goods = [...new Set([...Object.keys(s.stock), ...forecasts.keys()])].filter(g => (s.stock[g] ?? 0) > 0.05 || forecasts.has(g));
  const signed = (n: number): string => `${n > 1e-9 ? '+' : ''}${r1(n)}`;
  const out = [
    'Expected this week (current Jobs and upkeep; quest rewards and casualties may change the result):',
    `  Prestige held ${e.prestige.before} → ${e.prestige.held} (${signed(e.prestige.change)}), ${e.prestige.inUse} in use`,
    `  Gold ${e.gold.before} → ${e.gold.after} (wages −${e.wages})`,
    'Goods (stock · forecast made / wk · used / wk · net · after · where made):',
    ...goods.sort().map(g => {
      const f = forecasts.get(g), stock = s.stock[g] ?? 0;
      return `  ${g}: ${r1(stock)} · made ${r1(f?.made ?? 0)} · used ${r1(f?.used ?? 0)} · net ${signed(f?.net ?? 0)} · after ${r1(f?.after ?? stock)} · from ${goodSources(g)}`;
    }),
  ];
  if (!goods.length) out.push('  (no goods)');
  out.push(`Relics (${relicSlotsOpen(s) ? 'building slots open' : 'building slots closed'}):`);
  for (const r of s.roster.relics) {
    out.push(`  ${r.name} ${r.star}★ (${relicSummary(r)}): ${r.slot ? `in ${slotName(s, r.slot)}` : 'not placed; where it fits (the rel choices place it or swap one out):'}`);
    if (!r.slot) out.push(...fitLines(s, r, '    ')); // D-0426 item 5: the relic assignment
  }
  if (s.roster.materials.length) out.push('Materials (D-0427: forge at the Smithy, or sell at the Market):', ...s.roster.materials.map(g => `  ${g.name} ${g.star}★ (${materialSummary(g)})`));
  return out;
};
const goodSources = (g: string): string => Object.values(BUILDINGS).filter(b => b.base.goods.includes(g) && ['Gatherers', 'Workshops'].includes(b.category) || b.upgrades.some(u => u.kind === 'yield' && u.good === g)).map(b => b.name).join('/') || 'drops, Market';

const PRESTIGE: Render = s => {
  const p = prestigeBreakdown(s);
  return [
    'Prestige sources',
    `Held ${p.held} · in use ${p.inUse} · free ${p.free} · expected after this week ${p.expected}`,
    ...(libraryOpen(s) ? [] : ['Build the Library to use Prestige for research and upgrades.']),
    'Source: held now → expected after this week',
    ...p.sources.flatMap(x => [`  ${x.name}: ${r1(x.now)} → ${r1(x.expected)}`, ...x.details.map(d => `    ${d.name}: ${d.now == null ? '–' : r1(d.now)} → ${r1(d.expected)}`)]),
    'Current sources are from the last recount; expected sources use this week’s Jobs. Figures are rounded; held rounds down after summing. A dash means old-save detail becomes available at the next recount.',
  ];
};

const RESEARCH_SCREEN: Render = s => {
  const inUse = prestigeInUse(s), held = s.base.prestige.held;
  if (!libraryOpen(s)) return ['Research is closed: build the Library first (it opens Prestige and research, unstaffed).'];
  const proj = projectDims(s, 0);
  const out = [`Prestige held ${held} · in use ${inUse} · free ${held - inUse} · gold ${s.gold} · next week's projection ${proj.held}${proj.dims.length ? ` (would dim: ${proj.dims.map(d => `${d.label} ${pct(d.eff)}`).join(', ')})` : ''}`];
  const sources = Object.entries(s.base.prestige.sources).map(([k, v]) => `${k} ${v}`).join(', ');
  if (sources) out.push(`  Sources last count: ${sources}`);
  const open = researchOpen(s);
  for (const sec of RESEARCH.sections) {
    const owned = sec.nodes.filter(n => s.base.research.includes(n.id)).map(n => `${n.id}${s.base.buildings[n.id] ? '' : ' (unbuilt)'}`);
    const next = open.filter(r => r.section === sec.name).map(r => `${r.id} ◆${r.cost}${r.ready ? '' : ` (after ${RESEARCH.sections.flatMap(x => x.nodes).find(n => n.id === r.id)?.parents.join('/')})`}`);
    out.push(`${sec.name}: owned ${owned.join(', ') || '-'}${next.length ? ` · open ${next.join(', ')}` : ''}`);
  }
  const rc = relicNodeCost(), rsh = shortOf(s, rc); // the cost shows here too: its choice is listed only once affordable (playtest round 6)
  out.push(`${RELIC_NODE}: ${s.base.relicSlots ? 'owned' : relicNodeReady(s) ? `open · ${costText(rc, s)}${rsh.length ? ` (short of ${rsh.join(', ')})` : ''}` : 'opens once any building reaches tier 2'}`);
  out.push('In use (oldest first):');
  s.base.prestige.entries.forEach((e, i) => out.push(`  ${i + 1}. ${e.label} ◆${e.cost} ${e.disabled ? 'DISABLED' : pct(e.eff)}`));
  out.push('(Open a building\'s own tree: rsb<n>; Buy, Disable and Enable work on its card too.)');
  return out;
};

export const BASE_SCREENS: Partial<Record<GameState['screen']['name'], Render>> = {
  base: BASE, jobs: JOBS_BOARD, training: TRAINING_SCREEN, building: BUILDING, dorm: housing('Dormitory'), cells: housing('Captive Quarters'),
  needs: NEEDS_SCREEN, stock: STOCK, research: RESEARCH_SCREEN, prestige: PRESTIGE,
};

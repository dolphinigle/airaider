// Text views of the base module's screens: base grid, jobs, building card, dorm, cells, needs, stock, research (base agent's
// file). Reads state and the engine's read helpers only; no rules here (ui-ai.md "Screens", D-0317, D-0318, D-0320).

import type { BuildingState, Choice, GameState, Merc } from '../../engine/types';
import { BUILDINGS, DREADS, JOBS, LEDGER, NEEDS, RESEARCH } from '../../engine/data';
import {
  P, SHORTAGE_RULE, accessLock, hasAccess, needNotes, needsShort, rationItems, activeNodes, activeTier, buildCost, buildable, costText, dreadStatus, idleUnits, libraryOpen, needServing, nodeState, prestigeInUse, projectDims,
  materialSummary, relicSummary, relicIn, relicNodeReady, relicSlotsOpen, researchOpen, servedItems, shortOf, effLevelText, slotName, slotOpen, slotWants, treeOf, askText, unfitText,
  unlockedGoods, prestigeBreakdown, previewWeek, stockView, fitLines, NEED_OF, RELIC_NODE,
  PIT, YARD, captiveLesson, penCap, pitOutput, pitStudents,
  boostTotals, boostView, choices, RESEARCH_GROUPS, RESEARCH_ORDER, foldText, groupLabel, researchOutline, sinkList, sinkPayback, treeView,
  type BoostView, type NodeView, type OutlineRow,
  buildingKey, effLevel, jobOutput, levelWhy, skillGlyph, trainedLevel, type BuildingKey,
  drainMult, needFree, awayIds, loansOf, baseLevel, lessonFor, lessonLine, lessonStatus, lessonsOf, placesLeft, placesPerTrainer, studentsOf, teachable, trainerOutput, trainersOf,
} from '../../engine/index';
import { slotScore } from '../../engine/base';
import { relicNodeCost } from '../../engine/base/tree';
import { gateText, r1, unitName, type Render } from './common';

const pct = (x: number): string => `${Math.round(x * 100)}%`;
const byPos = (s: GameState): BuildingState[] => Object.values(s.base.buildings).sort((a, b) => a.pos - b.pos);
const away = (s: GameState): Set<string> => new Set(awayIds(s)); // the planned squad and the mercs on a Merc loan (D-0405)
const unit = (s: GameState, id: string): Merc | undefined => [...s.roster.mercs, ...s.roster.thralls].find(m => m.id === id);

/** D-0491, ui-language.md section 4: a building's step as Pips ("●●○○"), never a tier number. */
const STEPS = 4;
const pips = (tier: number): string => '●'.repeat(tier) + '○'.repeat(Math.max(0, STEPS - tier));
/** A single-Job building names no Job (the designer, 2026-11-09: "Work Yard: Laborer ... why is the laborer even necessary here?"). */
const singleJob = (b: BuildingState): boolean => (JOBS[b.name]?.length ?? 0) === 1;

/**
 * One worker in a Job: "Ulla Dunmore 🏃4 · 2.1 WP · works at 3.8 with CON 9.7, INT 7.3" (the Job skill's glyph and level, no stars,
 * D-0320; the work it adds a week, jobOutput; the attribute math as a tail when the level it works at differs, D-0325); away marked.
 */
function workerText(s: GameState, b: BuildingState, k: number, id: string, gone: Set<string>): string {
  const def = JOBS[b.name]![k]!, m = unit(s, id), off = gone.has(id) ? ' (away)' : '';
  if (!m || !def.skill) return `${m?.name ?? id}${off}`;
  const lv = r1(trainedLevel(m, def.skill)), eff = r1(effLevel(m, def.skill));
  const wp = def.kind === 'worker' && !off ? ` · ${r1(jobOutput(s, id, b.name, k))} WP` : ''; // an away worker adds nothing this week
  return `${m.name} ${skillGlyph(def.skill)}${lv}${wp}${eff !== lv ? ` · works at ${eff} with ${levelWhy(m, def.skill)}` : ''}${off}`;
}

/** One building's Jobs: "9/9 [Ulla Dunmore 🏃4 · 2.1 WP; …]", a Job's name only where the building has more than one. */
function jobsLine(s: GameState, b: BuildingState): string {
  const gone = away(s), one = singleJob(b);
  return b.jobs.map((j, k) => {
    const def = JOBS[b.name]![k]!, who = j.workers.map(w => workerText(s, b, k, w, gone));
    return `${one ? '' : `${def.name} `}${j.workers.length}/${j.slots}${def.max == null ? '' : ` (max ${def.max})`}${j.slots === 0 ? ` [${def.note}]` : ''}${who.length ? ` [${who.join('; ')}]` : ''}`;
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

const BASE: Render = s => {
  const out = byPos(s).map((b, i) => {
    const jobs = jobsLine(s, b), extra = b.rooms.length ? ` · ${b.rooms.filter(r => r.occupant).length}/${b.rooms.length} ${b.name === 'Dormitory' ? 'rooms' : 'cells'}` : '';
    const idle = b.jobs.some(j => j.slots > 0) && !b.jobs.some(j => j.workers.length), key = idle ? '' : keyOf(s, b);
    return `b${i + 1} ${b.name} ${pips(b.tier)}${b.eff < 1 ? ` eff ${pct(b.eff)}` : ''}${jobs ? ' · ' + jobs : ''}${extra}${idle ? ' · IDLE (no worker: makes nothing)' : ''}${key ? ` · ${key}` : ''}`;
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
  const out = byPos(s).filter(b => b.jobs.length).map(b => { const key = keyOf(s, b); return `${b.name} ${pips(b.tier)}: ${jobsLine(s, b)}${key ? ` · ${key}` : ''}`; });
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
  const act = activeNodes(s, b), tier = activeTier(act), k = buildingKey(s, b.name);
  const out = [
    `${b.name} (${def.category}) ${pips(b.tier)}${tier < b.tier ? ` (runs at ${pips(tier)})` : ''}${b.eff < 1 ? ` · efficiency ${pct(b.eff)}` : ''} · output ${r1(k.wp)} WP this week (${r1(s.base.output[b.name] ?? 0)} last week)`,
    // buildingKey: the key number this week and last, the workers, the efficiency the week runs at (the GUI tile's tip)
    ...(b.jobs.length || k.kind === 'housing' ? [`  ${k.tip.slice(1).join(' · ')}`] : []),
    // E-0039 playtest r2: the Prestige buildings' data text is empty; say what they do
    `  ${def.base.text || (def.category === 'Prestige' ? 'Its Job\'s work adds Prestige held each week.' : '')}${b.theme ? ` · theme "${b.theme.text}"` : ''}`,
  ];
  if (b.jobs.length) out.push(`  ${singleJob(b) ? 'Workers' : 'Jobs'}: ${jobsLine(s, b)}`);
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
  } // a closed slot prints nothing (ui-language.md section 4: no empty rows); Research lists the slot's node
  if (b.rooms.length) out.push(`  ${b.name === 'Dormitory' ? 'Rooms' : 'Cells'}: ${b.rooms.length} (see ${b.name === 'Dormitory' ? 'dorm' : 'cells'})`);
  if (b.name === YARD) out.push(`  Pens: ${s.roster.pens.length}/${penCap(s)} captives (see pens; +${P.captives.pensPerTier} a tier)`); // D-0428
  if (b.name === PIT) { // D-0428: the Pit's captive lessons (cpt / cpx choices below)
    const seated = pitStudents(s);
    out.push(`  Captive lessons: ${seated.length}/${P.captives.pitSeats} seats, about ${Math.round(pitOutput(s) * P.captives.xpPerWp)} skill XP a week each (${P.captives.xpPerWp} a WP of the Trainer's output): ${seated.map(c => `${c.name} ${c.pitSkill} ${c.skills[c.pitSkill!]?.level ?? '?'}${captiveLesson(s, c).why ? ` (paused: ${captiveLesson(s, c).why})` : ''}`).join(', ') || 'none'}${s.roster.pens.length ? '' : ' (no captives in the pens)'}`);
  }
  // D-0453, D-0462 item 7: every purchase is on Research; the card sums up what can be bought there now
  const row = researchOutline(s).flatMap(g => g.rows).find(r => r.name === b.name)!;
  out.push(`  Upgrades on Research (show research ${b.name}): ${row.canBuy} can buy · ∞ ${row.boosts.length} boost${row.boosts.length === 1 ? '' : 's'}${row.boosts.length ? ` (${row.boosts.map(v => `${v.good} ×${v.factor}`).join(', ')})` : ''}`);
  const es = s.base.prestige.entries.filter(e => e.building === b.name);
  if (es.length) out.push(`  In use: ${es.map(e => `${e.label} ◆${e.cost} ${e.disabled ? 'DISABLED' : pct(e.eff)}`).join(' · ')}`);
  return out;
};

/** The Training Ground screen (D-0405): trainers with their student places and programs; a student's id opens the program picker. */
const TRAINING_SCREEN: Render = s => {
  const b = s.base.buildings['Training Ground'];
  if (!b) return ['Training Ground: not built'];
  const trainers = trainersOf(s), per = placesPerTrainer(s), picked = s.screen.id ? s.roster.mercs.find(m => m.id === s.screen.id) : undefined;
  const out = [`Training Ground ${pips(b.tier)}${b.eff < 1 ? ` eff ${pct(b.eff)}` : ''} · trainer slots ${b.jobs[0]?.workers.length ?? 0}/${b.jobs[0]?.slots ?? 0} · ${per} student place${per > 1 ? 's' : ''} per trainer · a trainer teaches a skill only up to the trainer's own BASE level; ${P.training.xpPerWp} XP a week per WP of the trainer's output (working the skill gives ${P.roster.skillXpWork})`];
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
  const out = [`${name} ${pips(h.tier)}: ${h.rooms.length} ${kind}s (up to ${cap} at this tier) · ${h.rooms.filter(r => r.occupant).length} occupied`];
  h.rooms.forEach((r, i) => {
    const slot = { kind, index: i } as const, rel = relicIn(s, slot);
    const relic = slotOpen(s, slot) ? `relic slot takes ${askText(s, slot)}: ${rel ? `${rel.name} ${rel.star}★ ${rel.type} (score ${r1(slotScore(rel, slotWants(s, slot)))})` : 'empty'}` : `no relic slot yet (takes ${askText(s, slot)})`;
    out.push(`  ${kind} ${i + 1} (image ${r.variant + 1}): ${r.occupant ? unitName(s, r.occupant) : '(empty)'} · ${relic}`);
    if (slotOpen(s, slot) && r.occupant && !rel && unfitText(s, slot)) out.push(`    ${unfitText(s, slot)}`);
  });
  // E-0039 playtest: the next room's price and what stops it (the buy choice alone vanished when short)
  const node = treeOf(name).find(n => n.kind === 'room'), st = node && nodeState(s, h, node);
  if (st) out.push(`  next ${kind}: ${costText(st.cost, s)}${st.blocked ? ` · ${st.blocked}` : ''} · bought on Research (show research ${name})`); // D-0462 item 7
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
    // D-0449..D-0451: the ration, leave and Medicine notes (the engine's needNotes, the GUI's Needs row says the same)
    const notes = needNotes(s, need).map(x => ` · ${x}`).join('');
    const ev = needFree(s, need) ? ' · EVENT: met free this week, every item on, nothing drawn' : drainMult(s, need) > 1 ? ` · EVENT: draws ×${drainMult(s, need)} this week` : '';
    return `${need} · ${bname}: ${state}${items ? ` · ${items}` : ''}${notes}${ev}`;
  };
  out.push('Needs (mercs):', ...NEEDS.map(n => '  ' + line(n)));
  if (s.roster.thralls.length || s.base.buildings['Captive Quarters']) out.push('Dreads (thralls):', ...DREADS.map(n => '  ' + line(n)));
  const warn = shortWarning(s);
  if (warn) out.push(warn);
  const units = tab ? ((DREADS as readonly string[]).includes(tab) ? s.roster.thralls : s.roster.mercs) : [...s.roster.mercs, ...s.roster.thralls];
  out.push(tab ? `${tab} tab (access per unit; [#] the last good of a basic need: always on, D-0450):` : 'Scores last week (Morale / what the next level needs):');
  for (const m of units) {
    const gate = gateText(s, m); // the designer, 2026-11-09: the Morale the next level needs and this week's projection
    // E-0039 playtest: the parts that are not needs, so the scores add up to the Morale (traits; room relic and the Food penalty)
    const needSum = Object.values(m.needs).reduce((a, b) => a + b, 0);
    const traits = m.thrall ? 0 : m.traits.reduce((a, t) => a + (P.morale.traitMorale[t.name] ?? 0), 0), rest = m.morale - needSum - traits;
    const sign = (x: number): string => `${x > 0 ? '+' : ''}${r1(x)}`;
    const scores = [...Object.entries(m.needs).map(([k, v]) => `${k} ${r1(v)}`), ...(traits ? [`traits ${sign(traits)}`] : []), ...(Math.abs(rest) >= 0.05 ? [`relic/Food penalty ${sign(rest)}`] : [])].join(', ') || 'none';
    // D-0450: [#] marks a good that cannot be switched off (the merc's last good of a basic need)
    const acc = tab ? [...new Set(rationItems(s, tab).flatMap(i => i.goods))].map(g => `${!hasAccess(s, m.id, g) ? '[ ]' : accessLock(s, m.id, g) ? '[#]' : '[x]'} ${g}`).join(' ') || '(no goods)' : '';
    out.push(`  ${m.name} Lv${m.level}: ${gate} · supports Lv${m.moraleLevel} · ${tab ? acc : scores}`);
  }
  return out;
};

const STOCK: Render = s => {
  const e = previewWeek(s), { goods: lines, groups } = stockView(s, e); // D-0451: the GUI resource panel's detailed list, the same read
  const signed = (n: number): string => `${n > 1e-9 ? '+' : n < -1e-9 ? '-' : ''}${r1(Math.abs(n))}`;
  const line = (g: (typeof lines)[number]): string => `    ${g.good} (T${g.tier}): ${r1(g.stock)} · made ${r1(g.made)} · used ${r1(g.used)} · net ${signed(g.net)} · after ${r1(g.after)}${g.weeks != null ? ` · ~${g.weeks} wk` : ''}${g.low ? (g.stock <= 1e-9 ? ' · OUT' : ' · LOW') : ''} · from ${g.madeAt}`;
  // the GUI left bar's Goods groups (stockView's), each with its total and change, its goods under it
  const grouped = new Set(groups.flatMap(g => g.goods.map(x => x.good))), loose = lines.filter(g => !grouped.has(g.good));
  const out = [
    'Expected this week (current Jobs and upkeep; quest rewards and casualties may change the result):',
    `  Prestige held ${e.prestige.before} → ${e.prestige.held} (${signed(e.prestige.change)}), ${e.prestige.inUse} in use`,
    `  Gold ${e.gold.before} → ${e.gold.after} (wages −${e.wages})`,
    'Goods by group (stock · forecast made / wk · used / wk · net · after · weeks it lasts · where made):',
    ...groups.filter(g => g.goods.length).flatMap(g => [`  ${g.name} ${r1(g.total)} (${signed(g.change)} this week${g.weeks != null ? `, ~${g.weeks} wk` : ''}${g.low ? ', LOW' : ''}):`, ...g.goods.map(line)]),
    ...(loose.length ? ['  Other goods:', ...loose.map(line)] : []),
  ];
  if (!lines.length) out.push('  (no goods)');
  out.push(`Relics (${relicSlotsOpen(s) ? 'building slots open' : 'building slots closed'}):`);
  for (const r of s.roster.relics) {
    out.push(`  ${r.name} ${r.star}★ (${relicSummary(r)}): ${r.slot ? `in ${slotName(s, r.slot)}` : 'not placed; where it fits (the rel choices place it or swap one out):'}`);
    if (!r.slot) out.push(...fitLines(s, r, '    ')); // D-0426 item 5: the relic assignment
  }
  if (s.roster.materials.length) out.push('Materials (D-0427: forge at the Smithy, or sell at the Market):', ...s.roster.materials.map(g => `  ${g.name} ${g.star}★ (${materialSummary(g)})`));
  return out;
};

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

// ------------------------------------------------------------ Research (D-0453, D-0462: one outline, the same buys and ids as the GUI)

const plural = (n: number, w: string): string => `${n} ${w}${n === 1 ? '' : 's'}`;
/** A boost as one line (D-0462 items 3 and 5): the full good name, copies and factor, output now → next, next gold, gain, payback, no ◆. */
function boostLine(v: BoostView, cs: Choice[], at = true): string {
  const c = cs.find(x => x.id === v.id);
  return `${c ? `[${c.id}] ` : ''}+${pct(P.base.boost.pct)} ${v.good}${at ? ` at ${v.building}` : ''} ×${v.copies} (×${v.factor} → ×${v.next}) · ${v.made} → ${v.nextMade} /wk · next ${v.cost.gold} g · +${v.gainGold} g/wk · ${sinkPayback(v)} · no ◆${v.blocked ? ` (${v.blocked})` : ''}`;
}
/** One building on one line (D-0462 item 8): its state, its research or build id and its chips. */
function rowLine(s: GameState, r: OutlineRow, cs: Choice[]): string {
  const res = cs.find(c => c.cmd.t === 'research' && c.cmd.building === r.name), bd = cs.find(c => c.cmd.t === 'build' && c.cmd.building === r.name);
  const card = cs.find(c => c.cmd.t === 'open' && c.cmd.screen === 'building' && c.cmd.id === r.name);
  if (r.b) {
    const boosts = r.boosts.length ? ` · ∞ ${plural(r.boosts.length, 'boost')}${r.best != null ? `, best pays back in ${r.best} wk` : ', none made last week'}` : '';
    return `${r.name} · built T${r.tier}${r.runTier < r.tier ? ` (runs at T${r.runTier})` : ''}${r.b.eff < 1 ? ` eff ${pct(r.b.eff)}` : ''}${r.entry?.disabled ? ' · research DISABLED' : ''} · ${r.canBuy} can buy${boosts}${card ? ` · card [${card.id}]` : ''}`;
  }
  if (r.state === 'researched') return `${r.name} · researched, not built · ${bd ? `[${bd.id}] build` : 'build'} ${costText(r.build, s)}${r.why ? ` (${r.why})` : ''}`;
  if (r.state === 'open') return `${r.name} · ${res ? `[${res.id}] research` : 'research'} ◆${r.cost}${r.why ? ` (${r.why})` : ''}; then build ${costText(r.build, s)}`;
  return `${r.name} · locked: research ${r.lockedBy ?? '?'} first · ◆${r.cost}`;
}
/** One tree node (D-0462 item 4): label, tier, copies (2/4 capped, ×3 unlimited), state, cost, and its buy id or why not. */
function nodeLine(s: GameState, building: string, v: NodeView, cs: Choice[]): string {
  const n = v.node, buy = cs.find(c => c.cmd.t === 'buy' && c.cmd.building === building && c.cmd.node === n.id);
  const own = n.max === 1 ? (v.copies && !v.on ? ' DARK' : '') : n.max != null ? ` ${v.copies}/${n.max}` : ` ×${v.copies}`;
  const dark = n.max !== 1 && v.on < v.copies ? ` (${v.on} on)` : '';
  const what = n.good && n.good !== n.label ? ` → ${n.good}` : n.consumes ? ` uses ${n.consumes.join('/')}` : '';
  const state = v.state === 'bought' ? '✓ bought · cost' : v.state === 'buy' && buy ? `[${buy.id}] buy` : 'next';
  return `${n.kind === 'yield' ? 'Yield: ' : ''}${n.label}${what} T${n.tier}${own}${dark} · ${state} ${costText(v.cost, v.state === 'bought' ? undefined : s)}${v.noPrestige ? ' · no ◆' : ''}${v.why ? ` (${v.why})` : ''}`;
}
/**
 * A built building's panel (D-0462 item 3): its boosts, its tree nested by tier with the fold stub, and what it unlocks. `full`
 * (the `all` view, D-0462 item 8: the old full listing) prints a folded tier's nodes too, under its stub, as the GUI's stub opens it.
 */
function panelLines(s: GameState, r: OutlineRow, cs: Choice[], pad: string, full = false): string[] {
  const out: string[] = [];
  if (!r.b) return [`${pad}(not built: its tree opens once it stands)`, ...(r.children.length ? [`${pad}Unlocks: ${r.children.join(', ')}`] : [])];
  if (r.boosts.length) out.push(`${pad}Output boosts · endless · gold only:`, ...r.boosts.map(v => `${pad}  ${boostLine(v, cs, false)}`));
  treeView(s, r.b).forEach((t, k) => {
    const p = pad + '  '.repeat(k);
    if (!t.opened && !full) { out.push(`${p}${foldText(t)}`); return; }
    out.push(t.opened ? `${p}${t.label}:` : `${p}${foldText(t)} (not yet bought):`, ...t.nodes.map(v => `${p}  ${nodeLine(s, r.name, v, cs)}`));
  });
  if (r.children.length) out.push(`${pad}Unlocks: ${r.children.join(', ')}`);
  return out;
}
type ResearchView = { kind: 'outline' } | { kind: 'group'; group: string } | { kind: 'building'; name: string } | { kind: 'boosts'; sort: 'payback' | 'cost' | 'building'; affordable: boolean } | { kind: 'all' } | { kind: 'bad'; text: string };
/** `show research <view>` (D-0462 item 8): a group (its name or label), a building, `boosts [cost|building] [affordable]` or `all`. */
function researchView(view: string[] | undefined): ResearchView {
  const words = (view ?? []).map(w => w.toLowerCase()), text = words.join(' ');
  if (!words.length) return { kind: 'outline' };
  if (text === 'all') return { kind: 'all' };
  if (words[0] === 'boosts') return { kind: 'boosts', sort: words.includes('cost') ? 'cost' : words.includes('building') ? 'building' : 'payback', affordable: words.includes('affordable') };
  const name = Object.keys(BUILDINGS).find(b => b.toLowerCase() === text);
  if (name) return { kind: 'building', name };
  const group = RESEARCH_GROUPS.find(g => g.toLowerCase() === text || groupLabel(g).toLowerCase() === text);
  return group ? { kind: 'group', group } : { kind: 'bad', text: view!.join(' ') };
}
/**
 * D-0453, D-0462: Research is the one place every purchase is bought: research (◆ only), Build, each built building's tree, the
 * relic-slot node and the output boosts. The default view is the collapsed outline (the six groups, a building a line, children
 * indented under their parent), the top gold sinks and the in-use list; the view argument opens a group's panels, one building's
 * panel, the whole sink list, or everything. The ids are the GUI's (ru bo rs bd rsrelic dis en rsb).
 */
const RESEARCH_SCREEN: Render = (s, viewArg) => {
  const inUse = prestigeInUse(s), held = s.base.prestige.held, lib = libraryOpen(s), cs = choices(s), asked = researchView(viewArg);
  const view: Exclude<ResearchView, { kind: 'bad' }> = asked.kind === 'bad' ? { kind: 'outline' } : asked; // D-0462 item 8: an unknown word prints the default view after the error
  const out: string[] = [];
  if (lib) {
    const proj = projectDims(s, 0);
    out.push(`Prestige held ${held} · in use ${inUse} · free ${held - inUse} · gold ${s.gold} · next week's projection ${proj.held}${proj.dims.length ? ` (would dim: ${proj.dims.map(d => `${d.label} ${pct(d.eff)}`).join(', ')})` : ''}`);
    const sources = Object.entries(s.base.prestige.sources).map(([k, v]) => `${k} ${v}`).join(', ');
    if (sources) out.push(`  Sources last count: ${sources}`);
  } else out.push(`Research is closed: build the Library first (it opens Prestige, research, the upgrades and the output boosts). Gold ${s.gold}.`);
  out.push('Every purchase is here: research costs ◆ only and opens Build (goods and gold); a built building\'s upgrades cost ◆, goods and gold (an unlimited Job\'s slot no ◆); output boosts gold only. ◆ is limited: endless buys never use it.');
  if (asked.kind === 'bad') out.push(`! No Research view "${asked.text}": name a group (${RESEARCH_GROUPS.map(groupLabel).join(', ')}), a building, boosts [cost|building] [affordable], or all.`);
  const groups = researchOutline(s);
  if (view.kind === 'building') {
    const r = groups.flatMap(g => g.rows).find(x => x.name === view.name)!;
    out.push(`== ${r.name} (${groupLabel(r.group)}) ==`, `  ${rowLine(s, r, cs)}`, ...panelLines(s, r, cs, '    '));
    for (const c of r.children) out.push(`    ${rowLine(s, groups.flatMap(g => g.rows).find(x => x.name === c)!, cs)}`);
    return out;
  }
  if (view.kind === 'boosts') {
    const list = sinkList(s, view.sort, view.affordable), all = boostView(s);
    out.push(`Gold sinks (gold only: none uses Prestige; ${all.length} open, ${all.filter(v => !v.blocked).length} affordable; ${boostTotals(s).gold} g spent so far), by ${view.sort === 'payback' ? 'best payback (none made last week last)' : view.sort === 'cost' ? 'next cost' : 'building'}${view.affordable ? ', affordable only' : ''}:`);
    out.push(...list.map(v => `  ${boostLine(v, cs)}`));
    if (!list.length) out.push(all.length ? '  (none affordable now)' : '  (none yet: a built gatherer or workshop opens one for each good it makes)');
    return out;
  }
  const rc = relicNodeCost(), rsh = shortOf(s, rc), rn = cs.find(c => c.id === 'rsrelic'); // the cost shows here too: its choice is listed only once affordable (playtest round 6)
  out.push(`${RELIC_NODE}: ${s.base.relicSlots ? 'owned' : relicNodeReady(s) ? `${rn ? `[${rn.id}] research` : 'open'} · ${costText(rc, s)}${rsh.length ? ` (short of ${rsh.join(', ')})` : ''}` : `opens once any building reaches tier 2 · ${costText(rc)}`}`);
  for (const g of groups) {
    if (view.kind === 'group' && g.name !== view.group) continue;
    out.push(`== ${g.label} (${g.built}/${g.total} built · ${g.canBuy} can buy · ∞ ${plural(g.boosts, 'boost')}, ${g.affordable} affordable) ==`);
    for (const r of g.rows) {
      const pad = '  ' + '  '.repeat(r.depth);
      out.push(`${pad}${rowLine(s, r, cs)}`);
      if (view.kind !== 'outline' && r.b) out.push(...panelLines(s, r, cs, pad + '    ', view.kind === 'all'));
    }
  }
  const bv = sinkList(s);
  if (view.kind === 'all') {
    out.push(`Gold sinks, best payback first (all ${bv.length}; ${boostTotals(s).gold} g spent so far):`, ...bv.map(v => `  ${boostLine(v, cs)}`));
  } else if (view.kind === 'outline') {
    out.push(bv.length ? `Gold sinks, best payback first: top ${Math.min(5, bv.length)} (show research boosts lists all ${bv.length}):` : 'Gold sinks: none yet (a built gatherer or workshop opens one for each good it makes)', ...bv.slice(0, 5).map(v => `  ${boostLine(v, cs)}`));
  }
  if (lib && view.kind !== 'group') {
    out.push(`Prestige in use (${s.base.prestige.entries.length}, oldest first; a shortfall dims the newest first):`);
    s.base.prestige.entries.forEach((e, i) => { const c = cs.find(x => (x.cmd.t === 'disable' || x.cmd.t === 'enable') && (x.cmd as { entry: string }).entry === e.id); out.push(`  ${i + 1}. ${e.label} ◆${e.cost} ${e.disabled ? 'DISABLED' : pct(e.eff)}${c ? ` [${c.id}] ${c.cmd.t}` : ''}`); });
  }
  if (view.kind === 'outline') out.push('(show research <group> opens its built buildings\' boosts and trees; show research <building> one; show research all everything.)');
  return out;
};

export const BASE_SCREENS: Partial<Record<GameState['screen']['name'], Render>> = {
  base: BASE, jobs: JOBS_BOARD, training: TRAINING_SCREEN, building: BUILDING, dorm: housing('Dormitory'), cells: housing('Captive Quarters'),
  needs: NEEDS_SCREEN, stock: STOCK, research: RESEARCH_SCREEN, prestige: PRESTIGE,
};

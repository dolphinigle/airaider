// Text rendering of the open screen (ARCHITECTURE.md "Text UI"): a header line with the top bar, the open screen's renderer,
// then the numbered choices. Reads state + choices only; no rules here. Each system's renderers live in screens/<system>.ts
// (its agent's file); this file holds the header, the report (the week's own screen) and the merge.

import type { Choice, GameEvent, GameState } from '../engine/types';
import { NEED_OF, P, controlView, decayText, itemMoment, ticketShown, bannerLines, choices, goodsView, healFeeText, injuryLabel, worstInjury, isHalt, isPlaceNode, levelSummary, graceView, manpowerView, manpowerWords, moraleArrowText, mpText, nextManpowerText, prestigeBar, previewWeek, rationView, sectionLines, topBar, xpPct } from '../engine/index';
import { BATTLE_ITEMS, BUILDINGS, JOBS } from '../engine/data';
import { FACTION } from '../engine/data/factions';
import { HOME_BACK, atHome, trainingResults, blueprintNews, calendarLines, conditionLines, factionLines, mapLines, nextThreat, paperLines, questRoute } from '../engine/index';
/** D-1146: where the week's squad went (the report's quest line; the run stays on the state until next week's board). */
const wentTo = (s: GameState, id: string): string => { const run = s.quest.run, mine = !!run && run.quest.id === id, r = mine ? questRoute(s, run!.quest) : null; return r ? ` · the squad went to ${r.place.name}, ${r.where}, and back` : mine && atHome(run!.quest) ? ` · ${HOME_BACK.toLowerCase()}` : ''; }; // D-1103 point 887: a raid fought at home
import { r1, skillXpLines, unitName, type Render } from './screens/common';
import { BASE_SCREENS } from './screens/base';
import { RESEARCH_INLINE } from './screens/research';
import { ROSTER_SCREENS } from './screens/roster';
import { QUEST_SCREENS } from './screens/quest';
import { FIGHT_EXTRAS } from './screens/fight';
import { CONTRACT_SCREENS } from './screens/contracts';
import { CHRONICLE_SCREENS } from './screens/chronicle';

export { mercLine } from './screens/common';

/**
 * D-0320 top bar: Week, Gold, Prestige held (in use, free; while planning, → the projection after this week), the next rung, Morale
 * and how many can level (levelSummary, the GUI's "▲N can level"), Terror only with thralls, the lowest level cap and who holds it (D-1143); D-0426: the season, week of
 * the year and the winter forecast.
 */
export function header(s: GameState): string {
  const b = topBar(s), p = b.prestige, plan = s.phase === 'plan';
  const pres = p ? `Prestige ${p.held} (${p.inUse} in use, ${p.held - p.inUse} free)${plan ? ` → ${prestigeBar(s).projected}` : ''}` : 'Prestige closed (build a Prestige building)';
  const grace = graceView(s); // D-1103 point 612: the Prestige grace pool, beside the Prestige held
  const goal = `next ◆${b.goal.at} (${b.goal.left} to go): ${b.goal.reward}${b.goal.prize ? ' (a prize!)' : ''}, ${manpowerWords(b.goal.manpower)} (to ${mpText(b.goal.limit)})${b.goal.next ? ` · prize at ◆${b.goal.next.at}: ${b.goal.next.reward}` : ''}`;
  const lv = levelSummary(s).ready.length, mp = manpowerView(s); // D-0813, D-0815: manpower used against the limit
  const forecast = plan ? previewWeek(s) : null;
  const short = forecast?.notEnough?.length ? `Short this week: ${forecast.notEnough.join(', ')}\n` : '';
  const threat = nextThreat(s); // D-1126 (point 469): the date and the next threat on the top bar
  return `Week ${b.week} · ${s.phase}/${s.screen.name}${s.screen.id ? ':' + s.screen.id : ''} · Gold ${b.gold} · ${pres} · ${grace.text}${grace.on ? ' (on grace this week)' : ''}; ${goal} · ${mp.cost ? `👥 ${mpText(mp.used)} / ${mpText(mp.limit)} manpower: ${mp.cost} (OVER the limit; ${mp.breakdown})` : `${mp.text} (${mp.breakdown})${mp.full ? ' at the limit' : ''}`}${mp.next ? `, ${nextManpowerText(mp.next)}` : ''} · Morale ${r1(b.morale)} · ${lv} can level${b.terror == null ? '' : ` · Terror ${r1(b.terror)}`}${s.roster.thralls.length ? ` · 🔗 ${controlView(s).text}${controlView(s).share < 1 - 1e-9 ? ' (SHORT)' : ''}` : ''} · Level cap Lv ${b.levelCap} ${b.levelCapOf.length ? `for ${b.levelCapOf.join(', ')} (the lowest, by Morale)` : '(every merc)'}\n${b.calendar.short} (${b.calendar.label})${threat ? ` · next threat: ${threat}` : ''}${b.calendar.forecast ? ` · ${b.calendar.halt ? 'NOW' : 'FORECAST'}: ${b.calendar.forecast}` : ''}\n${short}${rationLine(s, forecast)}\n${goodsLine(s, forecast)}`;
}

/**
 * D-0451, D-0452: the five basic rations (the GUI's resource panel, text parity): each need's stock of the goods its ration draws
 * and, while planning, the change this week expects (previewWeek) and about how many weeks it lasts; OUT when the need is out
 * (Medicine: every Medicine good, so nobody heals) and rationView's note (another Medicine good still heals).
 */
function rationLine(s: GameState, forecast: ReturnType<typeof previewWeek> | null): string {
  const plan = s.phase === 'plan', rs = rationView(s, forecast);
  return `Rations: ${rs.map(r => `${r.need} ${r1(r.stock)} ${r.goods.join('/')}${plan ? ` (${sign(r.change)} this week${r.weeks != null ? `, ~${r.weeks} wk` : ''})` : ''}${r.out ? ' OUT' : plan && r.notEnough ? ' SHORTAGE' : r.low && (plan || r.stock <= 1e-9) ? ' LOW' : ''}${r.note ? ` (${r.note})` : ''}`).join(' · ')}`;
}
const sign = (n: number): string => `${n > 1e-9 ? '+' : n < -1e-9 ? '-' : ''}${r1(Math.abs(n))}`; // the magnitude rounded, as the GUI's
/**
 * D-0348, D-0484: the Goods beyond the rations (goodsView, the GUI left bar's group headers): each group's own goods' total and, while
 * planning, this week's expected change, the soonest weeks left and LOW while one of them is short; the ration goods only on the line above.
 */
function goodsLine(s: GameState, forecast: ReturnType<typeof previewWeek> | null): string {
  const plan = s.phase === 'plan', groups = goodsView(s, forecast);
  return `Goods: ${groups.map(g => `${g.name} ${r1(g.total)}${plan && (Math.abs(g.change) > 0.05 || g.low || g.notEnough) ? ` (${sign(g.change)}${g.weeks != null ? `, ~${g.weeks} wk` : ''}${g.notEnough ? ' SHORTAGE' : g.low ? ' LOW' : ''})` : ''}`).join(' · ') || 'nothing beyond the rations yet'}`;
}

/** What a Job that makes no goods did this week, for the report (E-0039 playtest: "→ nothing" hid service and Prestige). */
function effectOf(s: GameState, building: string, w?: { unit: string; note?: string; skill?: string }): string {
  if (w?.note === 'patient') { // E-0039 playtest r3: a Patient read "serves Medicine"; show the healing left (D-0305, balance.md)
    const m = s.roster.mercs.find(u => u.id === w.unit), inj = m && worstInjury(m);
    if (!m || !inj) return 'healed';
    return `in bed: ${injuryLabel(inj)} next (${m.injuries.length} injur${m.injuries.length > 1 ? 'ies' : 'y'} left, one a week; ${healFeeText(s, m)})`; // D-0671
  }
  // E-0043 playtest r9: a Trainee's line read "trains the Trainees" (the Trainer's words); the GUI says "training" (text parity)
  if (w?.note === 'lesson') return `learns ${w.skill} (its XP shows in the week's XP lines)`; // D-0405
  if (w?.note === 'convert') return 'is being made a thrall or won over (the Training Pit)'; // D-1244
  if (w?.note === 'trainee') return 'training (its XP shows in the week\'s XP lines)';
  if (NEED_OF[building]) return `serves ${NEED_OF[building]}`;
  if (isHalt(s) && P.calendar.haltBuildings.includes(building)) return 'gathers no food in winter (its other ticked goods go on)';
  if (BUILDINGS[building]?.category === 'Prestige') return `Prestige ${r1(s.base.prestige.sources[building] ?? 0)}`;
  // a gatherer or workshop whose work made no goods says so (E-0042 r7: a T1 Smithy's Smith read "→ its effect" for weeks)
  const cat = BUILDINGS[building]?.category;
  if (cat === 'Gatherers' || cat === 'Workshops') return 'made nothing (no ticked good it can make now: see its card)';
  return ({ Inn: 'recruits (Strangers at the Inn next week)', Embassy: 'made no favour (set its tiles to the factions it lobbies: see its card)', 'Training Ground': 'teaches its students', 'Training Pit': 'trains the Trainees and the captives\' lessons', 'Contracts Office': 'raises what next week\'s offers pay' } as Record<string, string>)[building] ?? 'its effect';
}

const arrow = (d: number): string => (d > 0.05 ? ` ▲${r1(d)}` : d < -0.05 ? ` ▼${r1(-d)}` : '');
const plus = (d: number): string => `${d > 0 ? '+' : d < 0 ? '−' : '±'}${Math.abs(d)}`;
/**
 * The report's first line (the GUI's result strip): gold with the week's change (the report's gold as the week resolved, so the
 * planning's buys are not counted), Prestige and the mercs' mean Morale with their change (the week's history lines), and how many
 * can level now (levelSummary). An old save's report, or a week with no line before it, prints the totals alone.
 */
function resultLine(s: GameState): string {
  const r = s.report!, h = s.history.find(x => x.week === r.week), was = s.history.find(x => x.week === r.week - 1);
  const gold = r.gold ? `gold ${plus(r.gold.after - r.gold.before)}` : `gold ${s.gold}`; // the week's own change, as the report's Gold line
  const pres = `◆ ${r.prestige.held}${was ? ` (${plus(r.prestige.held - was.prestigeHeld)})` : ''}`;
  const morale = h ? `Morale ${r1(h.moraleAvg)}${was ? arrow(h.moraleAvg - was.moraleAvg) : ''}` : '';
  return `Result: ${[gold, pres, morale, `${levelSummary(s).ready.length} can level`].filter(Boolean).join(' · ')}`;
}

/**
 * D-0540: the GUI's 'XP this week' strip: a line per unit that gained XP or holds a full bar (a thrall only when it gained), with
 * what it did and its bar, then the week's skill XP (D-1020). D-1180: the level-ups, the held level-ups and the skill-ups are written out
 * in the Level ups and Skill ups sections with the comments (sectionLines).
 */
const DID: Record<string, string> = { quest: 'quest', work: 'worked', lesson: 'lesson', patient: 'patient', loan: 'on loan', idle: 'no Job' };
function xpLines(s: GameState): string[] {
  const r = s.report!, xp = r.xp;
  if (!xp) return [];
  const ups = r.skillUps ?? [];
  const rows = [...s.roster.mercs, ...s.roster.thralls].flatMap(m => {
    const x = xp[m.id];
    if (!x || !(x.got > 0 || x.leveled || (!m.thrall && x.need != null && x.after >= x.need))) return [];
    const pct = x.got > 0 ? xpPct(x.got, x.need) : null, fill = xpPct(Math.min(x.after, x.need ?? x.after), x.need); // D-1103 point 751: the percentages too
    return [`    ${m.name} +${x.got} skill XP${pct != null ? ` (+${pct}%)` : ''} (top skill ${Math.round(x.after)}${x.need != null ? `/${x.need}${fill != null ? ` ${fill}%` : ''}` : ''}; ${DID[x.did] ?? x.did}${x.at ? `: ${x.at}` : ''})`];
  });
  // D-0544, D-1180: the level-ups, the held and the skill-ups are the Level ups and Skill ups sections (sectionLines)
  // D-1020 (D-0543's level-ups marked in it): every skill trained this week, by unit, with what the unit did
  const did = (id: string): string => { const x = xp[id]; return x ? `${DID[x.did] ?? x.did}${x.at ? `: ${x.at}` : ''}` : ''; };
  const skillRows = r.skillXp?.length ? skillXpLines(s, `SKILL XP this week${ups.length ? ` (▲ ${ups.length} skill level-up${ups.length === 1 ? '' : 's'})` : ''}:`, undefined, did) : [];
  return [...(rows.length ? ['  XP this week:', ...rows] : []), ...skillRows];
}

const WEEK_SCREENS: Partial<Record<GameState['screen']['name'], Render>> = {
  report: s => {
    const r = s.report;
    if (!r) return ['(no report)'];
    // a Job's name only where the building shows more than one role this week (a single-Job building names none; the
    // Training Ground's Trainer and its lesson Students keep theirs), the rule the Base and Job board follow
    const roles = (b: string) => new Set([...(JOBS[b] ?? []).map(j => j.name), ...r.work.filter(w => w.building === b).map(w => w.job)]).size;
    return [
      resultLine(s),
      `Week ${r.week} report${r.quest ? ` · quest: ${r.quest.title} (${r.quest.outcome})${wentTo(s, r.quest.quest)}` : ' · no quest'}`,
      ...(r.events?.length ? [`  Events this week: ${r.events.join(', ')}`] : []),
      ...(r.gifts ?? []).map(g => `  🎁 A GIFT FROM ${(FACTION[g.faction]?.name ?? g.faction).toUpperCase()}: ${g.items.join(' + ') || 'nothing this time'}`), // D-1103 point 1528
      ...(r.blueprints ?? []).flatMap(b => { const w = blueprintNews(b); return [`  📐 ${w.title.toUpperCase()} ${w.headline}. ${w.lines.join(' ')}`]; }), // D-1103 point 1305: once a playthrough, at the top
      ...xpLines(s),
      ...trainingResults(s).map(x => `  🎓 ${x.building}: ${unitName(s, x.unit)}${x.kind === 'lesson' ? ` ${x.skill}${x.gained > 0 ? ` +${Math.round(x.gained)} XP` : ''} Lv ${x.to > x.from ? `${x.from} → ${x.to}` : x.to}` : ` ${x.what}`} with ${unitName(s, x.trainer)} · ${x.done ? '✓ ' : ''}${x.state}`), // D-1103 point 1523
      ...(r.story ? [`  📖 A story from the ${r.story.building}: ${r.story.text} (${r.story.up ? '+1' : '−1'} Morale next week)`] : []), // D-1103 point 1461
      ...sectionLines(s, r), // D-1180: the topic sections, each its facts then its comments ("Name: line"); D-0607: a held level-up marked "!"; D-1123: the relationship notices in The company
      ...r.work.map(w => `  ${unitName(s, w.unit)} (${roles(w.building) > 1 ? `${w.job} @ ${w.building}` : w.building}): ${r1(w.wp)} WP → ${Object.entries(w.made).map(([g, n]) => `${r1(n)} ${g}`).join(', ') || effectOf(s, w.building, w)}`),
      `  Made: ${Object.entries(r.made).map(([g, n]) => `${r1(n)} ${g}`).join(', ') || 'nothing'} · Used: ${Object.entries(r.used).map(([g, n]) => `${r1(n)} ${g}`).join(', ') || 'nothing'}`,
      ...(decayText(r.decay) ? [`  ${decayText(r.decay)}`] : []), // D-0790
      ...(r.net ? [`  Stock this week: ${Object.entries(r.net).filter(([g, n]) => Math.abs(n) >= 0.05 && Math.abs(n + (r.decay?.goods[g] ?? 0)) >= 0.05).sort((a, b) => a[1] - b[1]).map(([g, n]) => `${g} ${n > 0 ? '+' : '−'}${r1(Math.abs(n))}`).join(', ') || 'no change'}`] : []),
      `  Morale: ${r.morale.map(m => `${unitName(s, m.unit)} ${moraleArrowText(m.before, m.after)} (Lv${m.level})`).join(', ')}`,
      `  Wages ${r.wages}${r.treatment ? ` · Treatment ${r.treatment}` : ''} · Prestige ${r.prestige.held} (${r.prestige.inUse} in use, ${r.prestige.held - r.prestige.inUse} free)`,
      ...r.lines.filter(l => !/^Prestige \d+ reached: /.test(l) && !/ LEFT: \w+ was short /.test(l)).map(l => '  ' + l), // D-1180: a rung paid is the Prestige section, a hunger leave The company's
    ];
  },
};

const RENDER: Partial<Record<GameState['screen']['name'], Render>> = { ...WEEK_SCREENS, ...BASE_SCREENS, ...ROSTER_SCREENS, ...QUEST_SCREENS, ...CONTRACT_SCREENS, ...CHRONICLE_SCREENS, factions: factionLines, map: mapLines, paper: paperLines, conditions: conditionLines, calendar: calendarLines }; // D-1122: the engine words the Factions screen; D-1125: the world map's places; D-1126: the paper, the Conditions panel and the calendar

/** The whole screen: header, the screen's lines (generic fallback: the screen name), numbered choices. */
/** D-1103 point 1296 (the designer: "make it possible to reread last weeks end of week report"): the last week's report, read only (the
 *  engine keeps s.report until the next week resolves). */
export function lastReportText(s: GameState): string {
  return s.report ? (WEEK_SCREENS.report!(s) ?? []).join('\n') : '(no report yet: no week has ended)';
}
export function renderScreen(s: GameState, cs: Choice[], view?: string[]): string {
  const body = [...(RENDER[s.screen.name] ?? (() => [`(${s.screen.name}: no text view yet)`]))(s, view), ...(FIGHT_EXTRAS[s.screen.name]?.(s) ?? [])];
  // A building's upgrade screen prints its buys and Prestige switches inline with their ids, and the Base screen's build menu its
  // builds and the upgrade screens' doors (research-screen.md "Text UI", D-1192): the list keeps the rest, each with its own number
  // in the full list, so `do <n>` still means the same choice
  const inline = (c: Choice): boolean => (s.screen.name === 'research' && (RESEARCH_INLINE.has(c.cmd.t) || (c.cmd.t === 'open' && c.cmd.screen === 'building')))
    || (s.screen.name === 'base' && (c.cmd.t === 'build' || c.cmd.t === 'buy' || c.cmd.t === 'buyAndUpgrade' || (c.cmd.t === 'open' && c.cmd.screen === 'research'))); // D-1103 point 930: a room's buy in the build menu
  const list = cs.flatMap((c, i) => (inline(c) ? [] : [`${String(i + 1).padStart(2)}. [${c.id}] ${c.label}`]));
  const guide = !s.base.buildings.Library && ['board', 'base'].includes(s.screen.name)
    ? ['Build the Library next. It opens Prestige and research for more rooms.'] : [];
  // D-0406: the week's event banner, on the screens where the week is planned; D-1126: all the week's headlines (the popup), then the paper's door
  const heads = s.phase === 'plan' && ['board', 'base'].includes(s.screen.name) ? bannerLines(s) : [];
  const banner = heads.length ? ['HEADLINES', ...heads, "(the week's paper: show paper · the conditions in force: show conditions · the year: show calendar)"] : [];
  // D-1143: the choices are this screen's (ids repeat across screens), so the list says where `do` runs
  const where = `${s.phase}/${s.screen.name}${s.screen.id ? ':' + s.screen.id : ''}`;
  return [header(s), ...guide, ...banner, ...body, '', ...(list.length ? [`Choices on ${where} (do <id or number> runs here):`, ...list] : [`(no choices on ${where})`])].join('\n');
}

/**
 * The choices the text UI lists and accepts (by id or number): the engine's, less the upgrade buys of a building card and of the
 * Dormitory's and Prison's grids (D-0453, D-1192: purchases are bought on the building's own upgrade screen, `do research`), but for the place
 * buys (the designer, 2026-11-20: a room, a cell or a Job's place is bought from the building itself too; the GUI cards show the same).
 */
const CARD_SCREENS = new Set(['building', 'dorm', 'cells']);
export const textChoices = (s: GameState): Choice[] => choices(s).filter(c => !(CARD_SCREENS.has(s.screen.name) && (c.cmd.t === 'buy' || (c.cmd.t === 'buyAndUpgrade' && c.cmd.node != null)) && !isPlaceNode(c.cmd.building, c.cmd.node!))); // D-1157: its buy-and-upgrade beside it

/**
 * `show <screen>` (ui-ai.md Open details): open a screen by name with the listed choices the GUI sends: `back` for the screen's
 * home, or its open choice; from a planning sub-screen with neither, `back` and then that screen's open choice. `id`: the screen's
 * id (D-1192: `show research <building>` opens that building's upgrade screen from the Base screen's build menu). `go` applies one
 * choice. Null when no listed choice reaches it.
 */
export async function openByName(s: GameState, name: string, go: (s: GameState, c: Choice) => Promise<GameState>, id?: string): Promise<GameState | null> {
  const direct = (t: GameState): Choice | undefined => {
    const cs = textChoices(t), home = t.screen.from ?? (t.phase === 'plan' ? 'base' : t.phase);
    if (id) return cs.find(x => x.cmd.t === 'open' && x.cmd.screen === name && x.cmd.id === id);
    return (name === home ? cs.find(x => x.cmd.t === 'back') : undefined)
      ?? cs.find(x => x.cmd.t === 'open' && x.cmd.screen === name && !x.cmd.id) ?? cs.find(x => x.id === name && x.cmd.t === 'open');
  };
  const c = direct(s);
  if (c) return go(s, c);
  const back = s.phase === 'plan' ? textChoices(s).find(x => x.cmd.t === 'back') : undefined;
  if (!back) return null;
  const t = await go(s, back), then = direct(t);
  return then ? go(t, then) : null;
}

/** One event as a line (empty to skip). */
export const eventLine = (e: GameEvent): string => {
  if (e.t === 'error') return `! ${e.text}`;
  if (e.t === 'speech' || e.t === 'bark') return e.text ? `💬 ${e.text}` : ''; // a thrall's bark is its voice alone (D-1103 point 1385)
  return [e.text, ...itemLines(e)].join('\n');
};
/** The units' names by id, from each fight's start (an item line names its carrier). */
const fightNames = new Map<string, string>();
/**
 * D-1119 (text-UI parity with the quest player's item pops): a battle item taking effect gets its own line under the event: a fight
 * start's items at work (every fight), a draught, salts or the Bandages' part of a patch-up, the Map on a check, a bomb's opening throw.
 */
export function itemLines(e: GameEvent): string[] {
  const pre = '  ';
  if (e.t === 'fightStart') {
    for (const u of e.units) fightNames.set(u.id, u.name);
    return e.units.flatMap(u => (u.passive ? [pre + itemMoment(u.passive, u.name)] : []));
  }
  const who = (id: string): string => fightNames.get(id) ?? '';
  if (e.t === 'heal' && e.cause) return [pre + itemMoment(e.cause, who(e.unit), { amount: e.amount, ...(e.boost != null ? { boost: e.boost } : {}) })];
  if (e.t === 'injury' && e.cause && e.injury) return [pre + itemMoment(e.cause, who(e.unit))]; // D-1103 point 1407 (a scratch's own line says it)
  if (e.t === 'check' && e.item) return [pre + itemMoment(e.item)]; // the check's own line names who tried
  if (e.t === 'act' && e.kind === 'item' && !e.hits.length) { const d = BATTLE_ITEMS.find(x => x.name === e.move); return d ? [pre + itemMoment(d.id, who(e.unit))] : []; }
  return [];
}

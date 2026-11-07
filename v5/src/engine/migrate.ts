// Save migrations (pure: no IO). A loader reads `migrationNotes(raw, save)` on the loaded save first: when it is not empty the
// loader makes its own backup copy (the CLI a .bak-<n> file, the GUI a localStorage backup key), shows the notes, then
// runs `upgradeSave` (index.ts) and writes the result.
import { P } from './params';
import { JOBS, QUALITY_VALUES, RELIC_SKILLS, RELIC_TYPES, SKILL_ATTR, type RelicType } from './data';
import { pick, seedRng } from './rng';
import { hash } from './util';
import { rollMaterial } from './roster/forge';
import { dealAsk } from './roster';
import type { GameState, Merc } from './types';
import { calendarView } from './calendar';

/** D-0410: the skill Performance is now Artistry (the old name is only ever the skill in a save). */
export const RENAMED_SKILLS: Readonly<Record<string, string>> = { Performance: 'Artistry' };

const WORDS = new RegExp(`\\b(${Object.keys(RENAMED_SKILLS).join('|')})\\b`, 'g');
const swap = (text: string): string => text.replace(WORDS, w => RENAMED_SKILLS[w]!);

/** True when the save text still holds an old skill name (the loaders back it up before migrating). */
export const needsRename = (raw: string): boolean => { WORDS.lastIndex = 0; return WORDS.test(raw); };

/**
 * A copy of the value with every old skill name renamed, in object keys (a merc's `skills`, requests' maps, history sums) and in
 * strings (jobs, goals, requests, AI requests, history lines): whole words only, so other text is left alone.
 */
export function renameSkills<T>(value: T): T {
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return swap(v);
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [swap(k), walk(x)]));
    return v;
  };
  return walk(value) as T;
}

// ------------------------------------------------------------ D-0428: the shipped captive is the thrall

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
const list = (v: unknown): Obj[] => (Array.isArray(v) ? v.filter(isObj) : []);
/** Every unit in a save, old shape or new: mercs, kept captives (the shipped shape) or thralls, the pens' captives (D-0428), met Strangers. */
const rawUnits = (s: unknown): Obj[] => {
  const ro = isObj(s) && isObj(s.roster) ? s.roster : {};
  return [...list(ro.mercs), ...list(ro.captives), ...list(ro.thralls), ...list(ro.pens), ...list(ro.met)];
};
/** A unit in the shipped (pre-rename) shape: a `captive` flag and no `thrall` key. A pen captive (D-0428) has both keys. */
const shippedUnit = (m: Obj): boolean => 'captive' in m && !('thrall' in m);

/**
 * D-0428: true when a save still names the shipped captive (now the thrall) in its keys: `roster.captives`, a unit's `captive`
 * flag, a recruit AI request's `captive` or a history line's `captives` count. Ticket kinds and building names stay.
 */
export function needsThrallRename(s: unknown): boolean {
  if (!isObj(s)) return false;
  if (isObj(s.roster) && 'captives' in s.roster) return true;
  if (rawUnits(s).some(shippedUnit)) return true;
  if (isObj(s.ai) && list(s.ai.requests).some(r => 'captive' in r)) return true;
  return list(s.history).some(h => 'captives' in h);
}

/** D-0428: a copy with the shipped captives moved to the thrall keys (the input is not mutated; nothing else changes). */
export function renameThralls<T>(input: T): T {
  if (!needsThrallRename(input)) return input;
  const s = JSON.parse(JSON.stringify(input)) as Obj;
  const ro = s.roster as Obj;
  if ('captives' in ro) { ro.thralls = [...list(ro.thralls), ...list(ro.captives)]; delete ro.captives; }
  for (const m of rawUnits(s)) if (shippedUnit(m)) { m.thrall = !!m.captive; delete m.captive; }
  if (isObj(s.ai)) for (const r of list(s.ai.requests)) if ('captive' in r) { r.thrall = !!r.captive; delete r.captive; }
  s.history = list(s.history).map(h => {
    if (!('captives' in h)) return h;
    const { captives, ...rest } = h;
    return { ...rest, thralls: captives };
  });
  return s as T;
}

// ------------------------------------------------------------ D-0428: captives are pen stock; a thrall only by upgrade

/** D-0428: the met captive Strangers that wait as thralls-to-be (the interim shape S0 left): they become captives, kept into a pen. */
const metThralls = (s: unknown): Obj[] => (isObj(s) && isObj(s.roster) ? list(s.roster.met) : []).filter(m => m.thrall === true);
/** D-0435: the board's Captive buyers with no last week (S4's first build dealt them for one week). */
const undatedBuyers = (s: unknown): Obj[] => (isObj(s) && isObj(s.contracts) ? list(s.contracts.offers) : []).filter(o => o.kind === 'captive' && typeof o.until !== 'number');
/** D-0428: true when a save has no pens list yet, a met Stranger still waits as a thrall-to-be, its board's takings lack the captive count, or a Captive buyer lacks its last week (D-0435). */
export function needsCaptiveMigration(s: unknown): boolean {
  if (!isObj(s) || !isObj(s.roster)) return false;
  if (!Array.isArray(s.roster.pens) || metThralls(s).length || undatedBuyers(s).length) return true;
  return isObj(s.contracts) && isObj(s.contracts.taken) && !('captive' in s.contracts.taken);
}
/**
 * D-0428: a copy with empty pens (a save with no Captives' Yard has none until it is built), each met captive Stranger made a captive
 * (kept into a pen, sold or let go; no longer kept into a cell), and the board's takings given a captive count. Thralls keep everything;
 * old captive Unknowns stay and keep working (their Strangers are captives); an old board has no Captive buyer. D-0435: a Captive
 * buyer dealt before it had a last week ends with the week its board was dealt for, as it was dealt.
 */
export function migrateCaptives<T>(input: T): T {
  if (!needsCaptiveMigration(input)) return input;
  const s = JSON.parse(JSON.stringify(input)) as Obj, ro = s.roster as Obj;
  if (!Array.isArray(ro.pens)) ro.pens = [];
  for (const m of metThralls(s)) { m.thrall = false; m.captive = true; }
  if (isObj(s.contracts) && isObj(s.contracts.taken) && !('captive' in s.contracts.taken)) s.contracts.taken.captive = 0;
  for (const o of undatedBuyers(s)) o.until = Number((s.contracts as Obj).week) || 0;
  return s as T;
}

// ------------------------------------------------------------ D-0427: Gear is removed; relics lose subtypes; no relic Unknowns

/** The old subtypes' Types (D-0299's table, retired by D-0427): an old Subtype want becomes a Type want. */
const OLD_SUBTYPE_TYPE: Readonly<Record<string, string>> = {
  Bed: 'Furniture', Seat: 'Furniture', Table: 'Furniture', Storage: 'Furniture', Workbench: 'Furniture', Light: 'Furniture',
  Painting: 'Decor', Statue: 'Decor', Tapestry: 'Decor', Trophy: 'Decor', Tabletop: 'Decor', Greenery: 'Decor',
  Book: 'Literature', Scroll: 'Literature', Map: 'Literature', Tablet: 'Literature',
  Toy: 'Baubles', Charm: 'Baubles', Curio: 'Baubles', Tableware: 'Baubles', Treasure: 'Baubles', Accessory: 'Baubles',
  Cage: 'Restraint', Chains: 'Restraint', Punishment: 'Restraint', Bindings: 'Restraint', Weapon: 'Equipment', Armor: 'Equipment', Clothes: 'Equipment',
};
/** Every plain object in a value, depth first (the save's tickets sit in the roster, the board's drops and the Market). */
function eachObj(v: unknown, f: (o: Obj) => void): void {
  if (Array.isArray(v)) { for (const x of v) eachObj(x, f); return; }
  if (!isObj(v)) return;
  f(v);
  for (const x of Object.values(v)) eachObj(x, f);
}
const isOldTicket = (o: Obj): boolean => o.kind === 'relic' && typeof o.from === 'string' && 'star' in o && 'level' in o && typeof o.text === 'string';

/** What D-0427's migration would change in a save (all zero: nothing). */
export function forgeChanges(s: unknown): { kits: string[]; materials: number; relics: number; tickets: number; wants: number; requests: number } {
  const out = { kits: [] as string[], materials: 0, relics: 0, tickets: 0, wants: 0, requests: 0 };
  if (!isObj(s)) return out;
  const ro = isObj(s.roster) ? s.roster : {};
  for (const m of rawUnits(s)) if ('gear' in m) for (const g of list(isObj(m.gear) ? m.gear.locker : [])) out.kits.push(`${String(g.name ?? 'a kit')} (${String(m.name ?? '')})`);
  out.materials = list(ro.materials).filter(g => 'mods' in g || !('affinities' in g)).length;
  out.relics = list(ro.relics).filter(r => 'subtype' in r || 'deal' in r || !Array.isArray(r.traits)).length;
  eachObj(s, o => { if (isOldTicket(o)) out.tickets++; if (o.group === 'Subtype') out.wants++; });
  if (isObj(s.quest) && isObj(s.quest.target) && Array.isArray(s.quest.target.kinds) && s.quest.target.kinds.includes('relic')) out.tickets++;
  if (isObj(s.ai)) out.requests = list(s.ai.requests).filter(oldRequest).length;
  return out;
}
const oldRequest = (r: Obj): boolean => r.kind === 'relic' || (r.kind === 'forge' && 'who' in r) || (r.kind === 'material' && 'mods' in r);
/** D-0427: true when a save still holds Gear, an old material, a subtyped relic, a relic Unknown or an old relic/kit AI request. */
export function needsForgeMigration(s: unknown): boolean {
  const c = forgeChanges(s);
  return !!(c.kits.length || c.materials || c.relics || c.tickets || c.wants || c.requests) || rawUnits(s).some(m => 'gear' in m);
}

/**
 * D-0427: a copy with Gear removed (forged kits discarded, a unit's `gear` dropped), each old unforged material made a Material
 * (its mods' skills kept as its leanings where they are Skill qualities; found qualities and Types rolled from a local rng, never
 * s.rng), relics without subtype or deal and with no traits, relic Unknowns made material Unknowns, Subtype wants made Type wants,
 * the War Room's relic target made a material one, and the old relic, kit and material AI requests dropped (their text stays).
 */
export function migrateForge<T>(input: T): T {
  if (!needsForgeMigration(input)) return input;
  const s = JSON.parse(JSON.stringify(input)) as Obj, ro = (isObj(s.roster) ? s.roster : {}) as Obj, seed = Number(s.seed ?? 0);
  for (const m of rawUnits(s)) delete m.gear;
  ro.materials = list(ro.materials).map(g => {
    if (!('mods' in g) && 'affinities' in g) return g;
    const id = String(g.id), star = Number(g.star ?? 1), level = Number(g.level ?? 1), rolled = rollMaterial(seedRng(hash(`${seed}:${id}:material`)), star, level);
    const kept = [...new Set(list(g.mods).map(x => String(x.skill)).filter(k => RELIC_SKILLS.includes(k)))].slice(0, 2);
    return { id, name: String(g.name ?? id), star, level, qualities: rolled.qualities, affinities: rolled.affinities, leans: kept.length ? kept : rolled.leans, text: String(g.flavor ?? g.text ?? '') };
  });
  ro.relics = list(ro.relics).map(r => {
    const { subtype: _sub, deal: _deal, ...rest } = r;
    return { ...rest, type: RELIC_TYPES.includes(rest.type as never) ? rest.type : 'Furniture', traits: Array.isArray(r.traits) ? r.traits : [] };
  });
  eachObj(s, o => {
    if (isOldTicket(o)) { o.kind = 'material'; o.text = String(o.text).replace(/^Unidentified relic/, 'Unidentified material'); }
    if (o.group === 'Subtype' && typeof o.value === 'string') { o.group = 'Type'; o.value = OLD_SUBTYPE_TYPE[o.value] ?? 'Furniture'; }
  });
  if (isObj(s.quest) && isObj(s.quest.target) && Array.isArray(s.quest.target.kinds)) s.quest.target.kinds = [...new Set(s.quest.target.kinds.map(k => (k === 'relic' ? 'material' : k)))];
  if (isObj(s.ai)) s.ai.requests = list(s.ai.requests).filter(r => !oldRequest(r));
  return s as T;
}

// ------------------------------------------------------------ D-0426 item 4: a Material is a rare find, never a War Room target

/** D-0426 item 4: true when the War Room still ticks Materials (a ticked kind guaranteed one a week; Materials are rare finds now). */
export function needsTargetMigration(s: unknown): boolean {
  return isObj(s) && isObj(s.quest) && isObj(s.quest.target) && Array.isArray(s.quest.target.kinds) && s.quest.target.kinds.includes('material');
}
/** D-0426 item 4: a copy with the War Room's Material tick cleared (its other ticks and wanted good stay; Unknowns held are untouched). */
export function migrateTargets<T>(input: T): T {
  if (!needsTargetMigration(input)) return input;
  const s = JSON.parse(JSON.stringify(input)) as Obj, q = s.quest as Obj, t = q.target as Obj;
  t.kinds = (t.kinds as unknown[]).filter(k => k !== 'material');
  return s as T;
}

// ------------------------------------------------------------ D-0427 (D-0431): Type-gated slots, the equipped slot

const HOUSING = ['Dormitory', 'Captive Quarters'];
const isTypeWant = (w: Obj): boolean => w.group === 'Type';
const askOk = (v: unknown): boolean => Array.isArray(v) && v.every(x => RELIC_TYPES.includes(x as never));
/** D-0431: true when a save's slots have no dealt Type yet (a building's `relicAsk`, a unit's `roomAsk`/`equipAsk`) or a want still names a Type. */
export function needsSlotMigration(s: unknown): boolean {
  if (!isObj(s)) return false;
  const bs = isObj(s.base) && isObj(s.base.buildings) ? Object.values(s.base.buildings).filter(isObj) : [];
  if (bs.some(b => !askOk(b.relicAsk) || list(b.relicWants).some(isTypeWant))) return true;
  return rawUnits(s).some(m => !askOk(m.roomAsk) || !askOk(m.equipAsk) || list(m.wants).some(isTypeWant));
}

/** What the slot migration changes: slots dealt a Type, placed relics whose slot was dealt to take them, mercs given an equipped slot. */
export function slotChanges(s: unknown): { dealt: number; kept: number; mercs: number } {
  if (!needsSlotMigration(s)) return { dealt: 0, kept: 0, mercs: 0 };
  return migrateSlotsCount(JSON.parse(JSON.stringify(s)) as Obj);
}

/**
 * D-0427 (D-0431): a copy where every relic slot asks a Type: an old Type want becomes its slot's ask (it was the slot's random
 * want), else the Type is dealt from a local rng (seed, id), never s.rng; a room and a building keep their random want (the Type
 * want's place takes a random quality want, D-0432). A building's slot also wants its Job skill's attribute. A placed relic keeps its place: a slot whose ask
 * does not take it asks "A or its Type". Every merc gets an equipped slot, empty; a thrall none.
 */
export function migrateSlots<T>(input: T): T {
  if (!needsSlotMigration(input)) return input;
  const s = JSON.parse(JSON.stringify(input)) as Obj;
  migrateSlotsCount(s);
  return s as T;
}

function migrateSlotsCount(s: Obj): { dealt: number; kept: number; mercs: number } {
  const seed = Number(s.seed ?? 0), out = { dealt: 0, kept: 0, mercs: 0 };
  const fromWants = (ws: Obj[]): RelicType[] => [...new Set(ws.filter(isTypeWant).map(w => String(w.value)).filter(v => RELIC_TYPES.includes(v as never)))].slice(0, 2) as RelicType[];
  for (const m of rawUnits(s)) {
    const r = seedRng(hash(`${seed}:${String(m.id)}:ask`)), ws = list(m.wants), thrall = m.thrall === true;
    if (!askOk(m.roomAsk)) {
      const old = fromWants(ws);
      m.roomAsk = old.length ? old : dealAsk(r, thrall ? 'cell' : 'room');
      out.dealt++;
    }
    if (!askOk(m.equipAsk)) { m.equipAsk = thrall ? [] : dealAsk(r, 'equip'); if (!thrall) out.mercs++; }
    if (ws.some(isTypeWant)) {
      m.wants = ws.map(w => {
        if (!isTypeWant(w)) return w;
        const group = pick(r, ['Attribute', 'Skill', 'Element', 'Style'] as const);
        return { group, value: pick(r, QUALITY_VALUES[group]) };
      });
    }
  }
  const bs = isObj(s.base) && isObj(s.base.buildings) ? s.base.buildings : {};
  for (const [name, b] of Object.entries(bs)) {
    if (!isObj(b)) continue;
    const ws = list(b.relicWants);
    if (!askOk(b.relicAsk)) {
      const old = fromWants(ws);
      b.relicAsk = HOUSING.includes(name) ? [] : old.length ? old : dealAsk(seedRng(hash(`${seed}:${name}:ask`)), 'building');
      if (!HOUSING.includes(name)) out.dealt++;
    }
    const kept = ws.filter(w => !isTypeWant(w)), skill = JOBS[name]?.find(j => j.kind === 'worker')?.skill;
    const attr = !HOUSING.includes(name) && skill && skill in SKILL_ATTR ? SKILL_ATTR[skill as keyof typeof SKILL_ATTR] : null;
    if (attr && !kept.some(w => w.group === 'Attribute' && w.value === attr)) kept.splice(Math.min(1, kept.length), 0, { group: 'Attribute', value: attr });
    // D-0432: the old random Type want's place takes a random quality want (never Style: the theme's), as a new building's does
    const at = ws.findIndex(isTypeWant);
    if (at >= 0 && !HOUSING.includes(name)) {
      const r = seedRng(hash(`${seed}:${name}:want`)), group = pick(r, P.slots.buildingWantGroups);
      const free = QUALITY_VALUES[group].filter(v => !kept.some(w => w.group === group && w.value === v));
      const style = kept.findIndex(w => w.group === 'Style');
      kept.splice(style >= 0 ? style : kept.length, 0, { group, value: pick(r, free) });
    }
    b.relicWants = kept;
  }
  // a placed relic keeps its place: its slot's ask takes its Type ("A or B"), never a silent unplace
  const ro = isObj(s.roster) ? s.roster : {}, units = rawUnits(s);
  const room = (house: string, i: number): Obj | undefined => {
    const h = bs[house];
    const occ = isObj(h) ? list(h.rooms)[i]?.occupant : undefined;
    return occ ? units.find(u => u.id === occ) : undefined;
  };
  for (const r of list(ro.relics)) {
    const slot = isObj(r.slot) ? r.slot : null, type = String(r.type);
    if (!slot) continue;
    const holder: Obj | undefined = slot.kind === 'building' ? (isObj(bs[String(slot.building)]) ? bs[String(slot.building)] as Obj : undefined)
      : slot.kind === 'room' ? room('Dormitory', Number(slot.index)) : slot.kind === 'cell' ? room('Captive Quarters', Number(slot.index)) : undefined;
    const key = slot.kind === 'building' ? 'relicAsk' : 'roomAsk';
    if (!holder) continue;
    const ask = (Array.isArray(holder[key]) ? holder[key] : []) as string[];
    if (ask.includes(type)) continue;
    holder[key] = ask.length ? [ask[0]!, type] : [type];
    out.kept++;
  }
  return out;
}

// ------------------------------------------------------------ D-0390: the XP bar holds one level

export interface XpClamp { unit: string; name: string; skill: string | null; from: number; to: number }

/**
 * D-0390: every XP bar in a save that holds more than one full bar (merc XP before D-0390 banked without limit): the unit, the
 * skill (null for the merc's own bar), what it held and what the bar keeps. Thralls and mercs; the top level has no bar.
 */
export function xpExcess(s: GameState): XpClamp[] {
  const out: XpClamp[] = [], room = (need: number | undefined): number => (need ?? Infinity) * P.roster.xpBank;
  for (const m of [...s.roster.mercs, ...s.roster.thralls] as Merc[]) {
    if (m.level < P.roster.maxLevel && m.xp > room(P.roster.xpToNext[m.level])) out.push({ unit: m.id, name: m.name, skill: null, from: m.xp, to: room(P.roster.xpToNext[m.level]) });
    for (const [k, sk] of Object.entries(m.skills)) {
      if (sk && sk.level < P.roster.maxLevel && sk.xp > room(P.roster.skillXpToNext[sk.level])) out.push({ unit: m.id, name: m.name, skill: k, from: sk.xp, to: room(P.roster.skillXpToNext[sk.level]) });
    }
  }
  return out;
}

/** A copy with those bars cut to one full bar (the excess is only in the backup the loader made). */
export function clampXp(s: GameState): GameState {
  const cuts = xpExcess(s);
  if (!cuts.length) return s;
  const c = JSON.parse(JSON.stringify(s)) as GameState;
  for (const m of [...c.roster.mercs, ...c.roster.thralls]) {
    for (const x of cuts) if (x.unit === m.id) { if (x.skill == null) m.xp = x.to; else m.skills[x.skill as keyof Merc['skills']]!.xp = x.to; }
  }
  return c;
}

/**
 * What a save needs a backup for, as ready lines (empty: nothing to migrate). The loader backs the file up and shows these.
 * `raw` is the save text (the rename is found in it), `s` the parsed save.
 */
export function migrationNotes(raw: string, s: GameState): string[] {
  const notes: string[] = [];
  if (needsRename(raw)) notes.push('Performance is now Artistry (D-0410).');
  if (needsThrallRename(s)) {
    const n = rawUnits(s).filter(m => shippedUnit(m) && m.captive === true).length;
    notes.push(`Captives are now thralls (D-0428)${n ? `: ${n} kept or met captive${n === 1 ? ' is a thrall' : 's are thralls'}` : ''}; nothing else changes (the Captive Quarters keeps its name, captive tickets stay).`);
  }
  const met = metThralls(renameThralls(s)).length;
  if (met) notes.push(`Captives are pen stock now (D-0428): ${met} met captive Stranger${met === 1 ? ' waits' : 's wait'} as a captive, kept into a pen once the Captives' Yard stands (no longer into a cell), sold or let go; thralls come only from upgrading a captive.`);
  if (needsForgeMigration(s)) {
    const c = forgeChanges(s), parts = [
      c.kits.length ? `${c.kits.length} forged kit${c.kits.length === 1 ? ' is' : 's are'} discarded (${c.kits.slice(0, 6).join(', ')}${c.kits.length > 6 ? ', …' : ''})` : 'no kit was forged',
      ...(c.materials ? [`${c.materials} unforged material${c.materials === 1 ? ' becomes a Material' : 's become Materials'} for the Smithy's forge`] : []),
      ...(c.relics ? [`${c.relics} relic${c.relics === 1 ? ' loses its' : 's lose their'} subtype (Type, star, Craftsmanship and qualities stay)`] : []),
      ...(c.tickets ? ['relic Unknowns (and a relic War Room target) become material ones'] : []),
      ...(c.wants ? [`${c.wants} Subtype want${c.wants === 1 ? ' becomes a Type want' : 's become Type wants'}`] : []),
    ];
    notes.push(`Gear is removed and relics are forged from Materials (D-0427): ${parts.join('; ')}.`);
  }
  if (needsSlotMigration(migrateForge(renameThralls(s)))) {
    const c = slotChanges(migrateForge(renameThralls(s)));
    notes.push(`Relic slots ask for a Type again (D-0427): ${c.dealt} slot${c.dealt === 1 ? ' is' : 's are'} dealt a Type (an old Type want becomes its slot's Type, and a random quality want takes its place)${c.kept ? `; ${c.kept} placed relic${c.kept === 1 ? ' keeps its place' : 's keep their place'} (the slot also takes its Type)` : ''}; ${c.mercs ? `${c.mercs} merc${c.mercs === 1 ? ' gets' : 's get'} an empty equipped relic slot` : 'every merc has an equipped relic slot'}.`);
  }
  if (needsTargetMigration(migrateForge(renameThralls(s)))) notes.push('Materials are rare finds now (D-0426): the War Room no longer targets them, so its Material tick is cleared (Materials still drop from quests and sell at the Market, rarely; material Unknowns you hold stay).');
  if (!s.calendar) { // D-0426
    const v = calendarView(s);
    notes.push(`The calendar starts (D-0426): week ${s.week} is ${v.label}; in ${P.calendar.seasons.filter(x => x.halt).map(x => x.name).join(', ')} no food is gathered${v.next ? ` (next: weeks ${v.next.from} to ${v.next.to})` : ''}, so stock Food. Food is now a requirement: a merc short of Food ${P.food.leaveAt} weeks in a row leaves (the count starts at 0 now).`);
  }
  const cuts = xpExcess(migrateForge(renameThralls(s)));
  if (cuts.length) {
    const lost = Math.round(cuts.reduce((a, x) => a + x.from - x.to, 0));
    notes.push(`The XP bar holds one level (D-0390): ${cuts.length} bar${cuts.length === 1 ? '' : 's'} cut to a full bar, ${lost} XP dropped: ${cuts.slice(0, 6).map(x => `${x.name}${x.skill ? ` ${x.skill}` : ''} ${Math.round(x.from)} to ${x.to}`).join('; ')}${cuts.length > 6 ? `; and ${cuts.length - 6} more` : ''}.`);
  }
  return notes;
}

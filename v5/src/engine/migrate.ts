// Save migrations (pure: no IO). A loader reads `migrationNotes(raw, save)` on the loaded save first: when it is not empty the
// loader makes its own backup copy (the CLI a .bak-<n> file, the GUI a localStorage backup key), shows the notes, then
// runs `upgradeSave` (index.ts) and writes the result.
import { P } from './params';
import { RELIC_SKILLS, RELIC_TYPES } from './data';
import { seedRng } from './rng';
import { hash } from './util';
import { rollMaterial } from './roster/forge';
import type { GameState, Merc } from './types';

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
/** Every unit in a save, old shape or new: mercs, kept captives or thralls, met Strangers. */
const rawUnits = (s: unknown): Obj[] => {
  const ro = isObj(s) && isObj(s.roster) ? s.roster : {};
  return [...list(ro.mercs), ...list(ro.captives), ...list(ro.thralls), ...list(ro.met)];
};

/**
 * D-0428: true when a save still names the shipped captive (now the thrall) in its keys: `roster.captives`, a unit's `captive`
 * flag, a recruit AI request's `captive` or a history line's `captives` count. Ticket kinds and building names stay.
 */
export function needsThrallRename(s: unknown): boolean {
  if (!isObj(s)) return false;
  if (isObj(s.roster) && 'captives' in s.roster) return true;
  if (rawUnits(s).some(m => 'captive' in m)) return true;
  if (isObj(s.ai) && list(s.ai.requests).some(r => 'captive' in r)) return true;
  return list(s.history).some(h => 'captives' in h);
}

/** D-0428: a copy with the shipped captives moved to the thrall keys (the input is not mutated; nothing else changes). */
export function renameThralls<T>(input: T): T {
  if (!needsThrallRename(input)) return input;
  const s = JSON.parse(JSON.stringify(input)) as Obj;
  const ro = s.roster as Obj;
  if ('captives' in ro) { ro.thralls = [...list(ro.thralls), ...list(ro.captives)]; delete ro.captives; }
  for (const m of rawUnits(s)) if ('captive' in m) { m.thrall = !!m.captive; delete m.captive; }
  if (isObj(s.ai)) for (const r of list(s.ai.requests)) if ('captive' in r) { r.thrall = !!r.captive; delete r.captive; }
  s.history = list(s.history).map(h => {
    if (!('captives' in h)) return h;
    const { captives, ...rest } = h;
    return { ...rest, thralls: captives };
  });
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
    const n = rawUnits(s).filter(m => m.captive === true).length;
    notes.push(`Captives are now thralls (D-0428)${n ? `: ${n} kept or met captive${n === 1 ? ' is a thrall' : 's are thralls'}` : ''}; nothing else changes (the Captive Quarters keeps its name, captive tickets stay).`);
  }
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
  const cuts = xpExcess(migrateForge(renameThralls(s)));
  if (cuts.length) {
    const lost = Math.round(cuts.reduce((a, x) => a + x.from - x.to, 0));
    notes.push(`The XP bar holds one level (D-0390): ${cuts.length} bar${cuts.length === 1 ? '' : 's'} cut to a full bar, ${lost} XP dropped: ${cuts.slice(0, 6).map(x => `${x.name}${x.skill ? ` ${x.skill}` : ''} ${Math.round(x.from)} to ${x.to}`).join('; ')}${cuts.length > 6 ? `; and ${cuts.length - 6} more` : ''}.`);
  }
  return notes;
}

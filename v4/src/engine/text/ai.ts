// AI text requests (step 4, D-0208; design/ai.md): the engine records what it made that wants AI text, with the inputs it dealt
// (engine facts, keyword atoms, menus), and keeps its fallback text meanwhile. The orchestrator (src/ai) answers with
// { t: 'aiText', id, out }; this module checks `out` against the request field by field and stores what passes.
// Rules: the engine owns every number and every menu, the AI writes flavor and picks only from dealt menus (D-0120, D-0122);
// applying AI text never draws from the game's rng, so the game plays the same with AI on or off (a recruit's AI skill picks
// rebuild it from the rng state saved at its pull).

import { pick, seedRng, shuffle, type RngState } from '../rng';
import type {
  Ability, AiDealt, AiFoe, AiRequest, AiSkillPicks, Campaign, DamageType, Effect, GameEvent, GameState, Kit, Quest, QuestRun, Rank, StackKind, Ticket, Unit,
} from '../types';
import { DAMAGE_TYPES } from '../params';
import { SKILLS, SKILL_ABILITIES, ability, isDamaging } from '../data/abilities';
import { ABILITY_LEVELS, isWM, legalBattle, seedOf, zeroCdBases, usableAfter, hidesYou, type PrerolledAbility, type Race } from '../data/mercgen';
import { KIT_MODS } from '../data/kitmods';
import { fitMods, liveMod } from '../data/abilityMods';
import { actsFront, newMerc, rebuild } from '../campaign/career';
import { plainAbility } from './plain-ability';
import { ATOMS, FAMILY_EMOJI, HABITS, INITIALS, INITIALS_FOR, KEEPSAKES, MATERIAL_STUFF, PLURAL, SKILL_EMOJI } from './index';

const clone = <X>(x: X): X => JSON.parse(JSON.stringify(x)) as X;
const queue = (camp: Campaign): AiRequest[] => (camp.ai ??= []);
/** add or replace a request (one per artifact) */
function put(camp: Campaign, r: AiRequest): void {
  const q = queue(camp), i = q.findIndex(x => x.id === r.id);
  if (i >= 0) q[i] = r; else q.push(r);
}
/** every request still waiting for AI text (the orchestrator's input) */
export const aiRequests = (s: GameState): AiRequest[] => (s.campaign?.ai ?? []).filter(current);
/** an old save's single abilities call (D-0235, no deal) is no request any more (D-0279) */
const current = (r: AiRequest): boolean => r.kind !== 'abilities' || Array.isArray(r.deal);
/** emoji and tags out of an engine line, for the model (it sees words, never the engine's numbers) */
const plain = (line: string): string => line.replace(/\p{Extended_Pictographic}|️/gu, '').replace(/\([^)]*\d[^)]*\)/g, '')
  .replace(/\b(Lv|level)\s*\d+\S*/gi, '').replace(/\S*\d\S*/g, '').replace(/\s+([.,;:!?])/g, '$1').replace(/\s+/g, ' ').trim();

// ------------------------------------------------------------ requests

export function questRequest(camp: Campaign, q: Quest): void {
  put(camp, { id: `quest:${q.id}`, kind: 'quest', quest: q.id, family: q.family, place: q.place, goal: q.goal, atoms: [...q.atoms] });
}

const fightKinds = new Set(['fight', 'room', 'boss']);
/** the run's tickets in the request's order: the quest's, then those its checks pay on a pass (D-0276) */
const runTickets = (q: Quest): { t: Ticket; node: number; pass?: boolean }[] => [
  ...q.tickets.map((t, k) => ({ t, node: q.nodes.findIndex(n => n.ticket === k) })),
  ...q.nodes.flatMap((n, node) => (n.check?.ticket ? [{ t: n.check.ticket, node, pass: true }] : [])),
];
/** a ticket's core facts in words (D-0160): the ticket line may not contradict them */
function ticketFacts(t: Ticket): string {
  if (t.kind !== 'recruit') return 'a forging material';
  const f = t.facts;
  return `${f.race} ${f.gender}, ${String(f.background).toLowerCase()}${f.weapon ? `, ${weaponWords(String(f.weapon))}` : ''}`;
}
/** a weapon or magic skill as plain words for a prompt ("fights with a polearm"); a skin (the merc's own word) passes as it is */
const WEAPON_WORDS: Record<string, string> = {
  'Two-handed': 'a two-handed weapon', Polearm: 'a polearm', 'Weapon and Shield': 'a weapon and shield', 'Dual Wield': 'two weapons',
  'Single Weapon': 'a single weapon', Unarmed: 'bare hands', Shooting: 'a bow', Throwing: 'thrown weapons',
};
export function weaponWords(skill: string): string {
  if (!skill) return 'bare hands';
  if (WEAPON_WORDS[skill]) return WEAPON_WORDS[skill]!;
  return SKILLS[skill]?.kind === 'magic' ? `${skill.toLowerCase()} magic` : skill.toLowerCase();
}

/** at departure, after the packs are built (D-0120): the run's lines, the ticket lines, the foe names and flavor picks */
export function runRequest(camp: Campaign, run: QuestRun): void {
  const q = run.quest;
  put(camp, {
    id: `run:${q.id}`, kind: 'run', quest: q.id, title: q.text.title, hook: q.text.hook, family: q.family, place: q.place, goal: q.goal, atoms: [...q.atoms],
    nodes: q.nodes.map((n, i) => (fightKinds.has(n.kind) ? { kind: n.kind, fight: `${run.packs[i]?.units.length ?? 0} ${PLURAL[q.family] ?? q.family}` }
      : { kind: n.kind, skill: n.check?.skill ?? '', ...(n.check ? { pass: n.check.pass, fail: n.check.fail } : {}) })),
    tickets: runTickets(q).map(({ t, node, pass }) => ({ node, kind: t.kind, facts: ticketFacts(t), ...(pass ? { pass } : {}) })),
    foes: foeMenus(run),
  });
}

/** a recruit at its pull (or a starter, `fixed`): the deals, the engine's picks, and what rebuilds it on the AI's picks (D-0114, D-0149) */
export function recruitRequest(camp: Campaign, u: Unit, o: { rng: RngState; star: number; facts: Record<string, string>; found: string | null; fixed: boolean }): void {
  const i = u.career!.info, salt = [...u.id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7); // starters share one rng state
  put(camp, {
    id: `recruit:${u.id}`, kind: 'recruit', merc: u.id, race: i.race, people: i.people, gender: i.gender, background: i.background,
    traits: i.traits.filter(t => t !== i.background), found: o.found ? plain(o.found) : null, weapon: o.facts.weapon ?? null, fixed: o.fixed,
    keepsake: KEEPSAKES[((o.rng[0] ^ salt) >>> 0) % KEEPSAKES.length]!, // dealt from the pull's rng state without drawing from the game's rng
    initial: dealInitial(INITIALS_FOR[i.people ?? i.race] ?? INITIALS, (o.rng[1] ^ salt) >>> 0, (o.rng[3] ^ salt) >>> 0),
    atom: ATOMS[((o.rng[2] ^ salt) >>> 0) % ATOMS.length]!,
    habit: HABITS[(((o.rng[2] >>> 7) ^ salt) >>> 0) % HABITS.length]!,
    syllables: 1 + ((((o.rng[3] >>> 5) ^ salt) >>> 0) % 3),
    deal: { battle: [...(i.deal?.battle ?? i.battle.map(k => k.name))], check: [...(i.deal?.check ?? i.checks.map(k => k.name))] },
    picks: enginePicks(u), regen: { rng: [...o.rng] as RngState, star: o.star, facts: { ...o.facts } },
  });
}
/** a name's opening: a letter, and after a consonant a vowel too ("Ka"), since a cheap model gives one name per people and letter */
const dealInitial = (letters: string[], a: number, b: number): string => {
  const c = letters[a % letters.length]!;
  return c.length > 1 || /[AEIOUY]/.test(c) ? c : c + 'aeiou'[b % 5]!;
};
const enginePicks = (u: Unit): AiSkillPicks => {
  const i = u.career!.info;
  return { battle: i.battle.filter(k => k.from === 1).map(k => k.name), lv3: [...i.lv3Offer], checks: i.checks.map(k => k.name), lv5: [...i.lv5Offer] };
};

/** a material at its pull: the count is the engine's, the traits a pick from the deal of count + 2 (D-0143, D-0144) */
export function materialRequest(camp: Campaign, id: number, count: number, deal: string[], found: string | null): void {
  const h = deal.join('').split('').reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, id * 7919); // dealt without drawing from the game's rng
  put(camp, { id: `material:${id}`, kind: 'material', material: id, found: found ? plain(found) : null, count, deal: [...deal], stuff: MATERIAL_STUFF[h % MATERIAL_STUFF.length]! });
}

/** a forged kit: the mods are the engine's; the AI only names and flavors it (equipment.md). Mods go out as words, no numbers. */
export function kitRequest(camp: Campaign, u: Unit, k: Kit, material: string): void {
  const i = u.career?.info;
  const mods = k.mods.map(m => (m.skill ? `better ${m.skill}` : (KIT_MODS[m.id]?.text ?? m.id).replace(/[+−-]?\d+(\.\d+)?%?\s*/g, '').trim()));
  const wm = i?.battle.find(b => isWM(b.name))?.name, skin = wm ? u.career?.skins?.[wm] : undefined;
  const weapon = skin && skin !== wm ? skin.toLowerCase() : weaponWords(wm ?? '');
  put(camp, { id: `kit:${k.id}`, kind: 'kit', merc: u.id, kit: k.id, material, traits: [...k.traits], mods, who: i ? `${i.race} ${i.gender}` : u.name, weapon });
}

// ------------------------------------------------------------ foe flavor menus (D-0120: equal-price menus, the AI picks one per slot)

/**
 * Working (step 4): a slot's menu changes only its damage type and the ailment that goes with it, which cost the same: mercs have no
 * type Defense, and Bleed / Burn / Poison share one potency rule (statuses.md). A slot whose hit carries one ailment of its own type
 * picks among Bleed, Burn, Poison; a plain typed hit among the five types; slots with any other type-bound effect get no menu.
 */
const AILMENT: Record<string, { type: DamageType; stack: StackKind }> = {
  Bleed: { type: 'Physical', stack: 'bleed' }, Burn: { type: 'Fire', stack: 'burn' }, Poison: { type: 'Chaos', stack: 'poison' },
};
const AIL_STACKS = new Set<string>(['bleed', 'burn', 'poison']);
const allEffects = (a: Ability): Effect[] => {
  const out: Effect[] = [], walk = (es: Effect[] | undefined): void => {
    for (const e of es ?? []) { out.push(e); if ('then' in e) walk(e.then); if (e.k === 'if') walk(e.else); }
  };
  walk(a.effects); walk(a.rider?.effects);
  return out;
};
export function flavorMenu(a: Ability): string[] | null {
  const type = a.hit?.type;
  if (!type || !(DAMAGE_TYPES as readonly string[]).includes(type) || a.byRank) return null;
  const es = allEffects(a);
  const typeBound = es.some(e => (e.k === 'token' && /Vuln$/.test(e.token)) || (e.k === 'stack' && (e.stack === 'chilled' || e.stack === 'shocked'))
    || (e.k === 'state' && e.state === 'frostguard') || e.k === 'elementStack');
  if (typeBound) return null;
  const ail = es.filter((e): e is Extract<Effect, { k: 'stack' }> => e.k === 'stack' && AIL_STACKS.has(e.stack));
  if (ail.length > 1 || ail.some(e => e.stack !== ail[0]!.stack)) return null;
  if (ail.length) {
    const cur = Object.keys(AILMENT).find(k => AILMENT[k]!.stack === ail[0]!.stack)!;
    if (AILMENT[cur]!.type !== type) return null; // a hit of another type than its ailment: no equal-price swap
    return [cur, ...Object.keys(AILMENT).filter(k => k !== cur)];
  }
  return [type, ...DAMAGE_TYPES.filter(t => t !== type)];
}
function setFlavor(a: Ability, pick: string): void {
  if (!a.hit) return;
  const ail = AILMENT[pick];
  if (ail) {
    a.hit.type = ail.type;
    const fix = (es: Effect[] | undefined): void => { for (const e of es ?? []) {
      if (e.k === 'stack' && AIL_STACKS.has(e.stack)) e.stack = ail.stack;
      if ('then' in e) fix(e.then); if (e.k === 'if') fix(e.else);
    } };
    fix(a.effects); fix(a.rider?.effects);
  } else if ((DAMAGE_TYPES as readonly string[]).includes(pick)) a.hit.type = pick as DamageType;
}

/** every foe unit of the run not yet met (packs ahead and their summon templates), grouped by design name */
function unitsAhead(run: QuestRun, from: number): Unit[] {
  const out: Unit[] = [];
  for (const [k, p] of Object.entries(run.packs)) if (Number(k) >= from) out.push(...p.units, ...Object.values(p.templates ?? {}));
  return out;
}
/** one entry per foe design (named once per quest; working: every unit of a design shares its name and picks) */
function foeMenus(run: QuestRun): AiFoe[] {
  const by = new Map<string, Unit[]>(), at = new Map<string, Set<number>>();
  for (const u of unitsAhead(run, 0)) by.set(u.name, [...(by.get(u.name) ?? []), u]);
  for (const [k, p] of Object.entries(run.packs)) for (const u of p.units) at.set(u.name, (at.get(u.name) ?? new Set()).add(Number(k)));
  const out: AiFoe[] = [];
  for (const [key, us] of by) {
    const slots = new Map<string, { ability: string; name: string; menu: string[] }>();
    for (const u of us) for (const a of u.abilities) { const m = a.ai?.fallback ? null : flavorMenu(a); if (m && !slots.has(a.id)) slots.set(a.id, { ability: a.id, name: a.name, menu: m }); } // the fallback Flail stays plain
    out.push({ key, role: us[0]!.boss ? 'boss' : us[0]!.role ?? 'foe', slots: [...slots.values()], family: us[0]!.family ?? run.quest.family, at: [...(at.get(key) ?? [])].sort((a, b) => a - b) });
  }
  return out;
}

// ------------------------------------------------------------ checking the model's output (each field on its own; a bad field keeps the fallback)

/** a clean line or null: a string, within length, no numbers (the engine prints every number), no markup */
export function line(x: unknown, max: number, o: { min?: number; digits?: boolean; m?: boolean } = {}): string | null {
  if (typeof x !== 'string') return null;
  const s = x.replace(/\s+/g, ' ').trim().replace(/^["'“”]+|["'“”]+$/g, '');
  if (s.length < (o.min ?? 2) || s.length > max) return null;
  if (!o.digits && /\d/.test(s)) return null;
  if (/[{}<>[\]]/.test(o.m ? s.replace(/\{m\}/g, '') : s)) return null;
  if (o.m && !s.includes('{m}')) return null;
  return s;
}
/** names: letters, spaces, hyphens and apostrophes */
export const NAME = /^[\p{Script=Latin}\p{M}'’ -]+$/u; // Latin letters: the game's names are romanized
const EMOJI_LEAD = /^(\p{Extended_Pictographic}|\p{Regional_Indicator})/u;
/** a scene line opens with one emoji (quests.md Text); the engine's icon when the model gave none */
const withEmoji = (s: string, icon: string): string => {
  const t = s.replace(/^((?:\p{Extended_Pictographic}|\p{Regional_Indicator}|\uFE0F|\u200D)+)\s*!+\s*/u, '$1 '); // "🐾! Beasts" → "🐾 Beasts"
  return EMOJI_LEAD.test(t) ? t : `${icon} ${t}`;
};
/** a line's own leading emoji off, where the engine prints its fixed icon (🏁 QUEST COMPLETE., 🎟) */
const noEmoji = (s: string): string => s.replace(/^(?:[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D]+\s*)+/u, '');
/** one emoji, nothing else */
export function oneEmoji(x: unknown): string | null {
  if (typeof x !== 'string') return null;
  const s = x.trim();
  return s.length <= 8 && EMOJI_LEAD.test(s) && !/[\p{L}\p{N}]/u.test(s) ? s : null;
}
const str = (o: Record<string, unknown> | undefined, k: string): unknown => o?.[k];
const obj = (x: unknown): Record<string, unknown> | undefined => (x && typeof x === 'object' && !Array.isArray(x) ? x as Record<string, unknown> : undefined);
const names = (x: unknown): string[] | null => (Array.isArray(x) && x.every(v => typeof v === 'string') ? x as string[] : null);
const distinct = (xs: string[]): boolean => new Set(xs).size === xs.length;

// ------------------------------------------------------------ applying

/** the aiText command: check `out` against the request, store what passes, drop the request. Never throws, never draws rng. */
export function applyAiText(s: GameState, id: string, out: Record<string, unknown> | null, ev: GameEvent[]): void {
  const camp = s.campaign;
  if (!camp) return;
  const q = queue(camp), i = q.findIndex(r => r.id === id);
  if (i < 0) return;
  const req = q.splice(i, 1)[0]!;
  if (!out) return;
  switch (req.kind) {
    case 'quest': return applyQuest(camp, req, out);
    case 'run': return applyRun(s, camp, req, out, ev);
    case 'recruit': return applyRecruit(camp, req, out, ev);
    case 'abilities': return applyAbilities(camp, req, out, ev);
    case 'material': return applyMaterial(camp, req, out, ev);
    case 'kit': return applyKit(camp, req, out, ev);
  }
}

function applyQuest(camp: Campaign, req: Extract<AiRequest, { kind: 'quest' }>, out: Record<string, unknown>): void {
  const qs = [...camp.board, ...(camp.reserve ? [camp.reserve] : [])].filter(x => x.id === req.quest);
  const title = line(out.title, 40, { min: 3 }), hook = line(out.hook, 170, { min: 10 }), emoji = oneEmoji(out.emoji), image = line(out.image, 320, { min: 10 });
  for (const x of qs) {
    if (title && !camp.board.concat(camp.reserve ?? []).some(o => o.id !== x.id && o.text.title === title)) x.text.title = title;
    if (hook && hook.includes('!')) x.text.hook = hook;
    if (emoji) x.text.emoji = emoji;
    if (image) x.text.image = image;
  }
}

function applyRun(s: GameState, camp: Campaign, req: Extract<AiRequest, { kind: 'run' }>, out: Record<string, unknown>, ev: GameEvent[]): void {
  const run = camp.run;
  if (!run || run.quest.id !== req.quest) return;
  const q = run.quest, text = (run.text ??= {});
  // nodes not yet entered (the node in a fight right now is already met)
  const from = run.at + (s.screen === 'fight' ? 1 : 0);
  q.nodes.forEach((n, k) => {
    const o = obj(out[`n${k + 1}`]);
    if (!o || k < from) return;
    const l = line(o.line, 150);
    if (n.check) {
      const icon = SKILL_EMOJI[n.check.skill] ?? '🎲', pass = line(noEmoji(String(o.pass ?? '')), 130, { m: true }), fail = line(noEmoji(String(o.fail ?? '')), 130, { m: true });
      if (l) n.check.line = withEmoji(l, icon);
      if (pass) n.check.passLine = pass;
      if (fail) n.check.failLine = fail; // the engine's outcome tag follows (✘ … ❤ −20%): the line says only what the merc did
    } else if (l) n.aiLine = withEmoji(l, FAMILY_EMOJI[q.family] ?? '⚔');
  });
  const start = line(out.start, 150), win = line(out.win, 150), retreat = line(out.retreat, 150), wipe = line(out.wipe, 150);
  if (win) text.win = noEmoji(win);                 // finishQuest prints the engine's icon before each end line
  if (retreat) text.retreat = noEmoji(retreat);
  if (wipe) text.wipe = noEmoji(wipe);
  if (start) {
    text.start = withEmoji(start, '🚩');
    if (run.at === 0 && run.lines.length && s.screen !== 'fight') { run.lines[0] = text.start; ev.push({ t: 'info', text: text.start }); }
  }
  runTickets(q).forEach(({ t }, k) => {
    const l = line(out[`t${k + 1}`], 170);
    if (l && !run.tickets.some(x => x.line === t.line)) t.line = `🎟 ${noEmoji(l)}`;
  });
  // foes: a name per design, one flavor per slot from its menu (D-0120); only packs not yet met. Kept on the run by design, so a pack
  // rebuilt later (a failed check's +1★) gets them too.
  const ahead = unitsAhead(run, from), taken = new Set<string>(), keep: NonNullable<typeof text.foes> = {};
  req.foes.forEach((f, k) => {
    const o = obj(out[`f${k + 1}`]);
    if (!o) return;
    const us = ahead.filter(u => u.name === f.key), e: { name?: string; picks: Record<string, string> } = { picks: {} };
    f.slots.forEach((sl, j) => {
      const pick = str(o, `s${j + 1}`);
      if (typeof pick !== 'string' || !sl.menu.includes(pick)) return;
      e.picks[sl.ability] = pick;
      for (const u of us) for (const a of u.abilities) if (a.id === sl.ability) setFlavor(a, pick);
    });
    const nm = line(o.name, 28, { min: 3 });
    if (nm && nm !== f.key && !taken.has(nm) && NAME.test(nm)) { taken.add(nm); e.name = nm; for (const u of us) u.name = nm; }
    keep[f.key] = e;
  });
  text.foes = keep;
}

/** a pack rebuilt after the run call (a failed check's +1★): its units take the AI names and flavor picks of their designs */
export function reapplyFoeText(run: QuestRun, node: number): void {
  const foes = run.text?.foes, p = run.packs[node];
  if (!foes || !p) return;
  for (const u of [...p.units, ...Object.values(p.templates ?? {})]) {
    const e = foes[u.name];
    if (!e) continue;
    for (const a of u.abilities) if (e.picks[a.id]) setFlavor(a, e.picks[a.id]!);
    if (e.name) u.name = e.name;
  }
}

/** D-0114 checks: picks from the deals, two starting battle skills with one weapon or magic, at most one weapon and one blood skill, the
 *  ticket's weapon kept (D-0160); offers from the rest of the deal and legal beside the starting two */
export function validPicks(req: Extract<AiRequest, { kind: 'recruit' }>, x: unknown): AiSkillPicks | null {
  const o = obj(x);
  const battle = names(o?.battle), lv3 = names(o?.lv3), checks = names(o?.checks), lv5 = names(o?.lv5);
  if (!battle || !lv3 || !checks || !lv5) return null;
  const race = req.race as Race, bd = req.deal.battle, cd = req.deal.check;
  if (battle.length !== 2 || !distinct(battle) || !battle.every(b => bd.includes(b))) return null;
  if (!battle.some(isWM) || battle.filter(b => SKILLS[b]?.kind === 'weapon').length > 1 || battle.filter(b => SKILLS[b]?.blood).length > 1) return null;
  if (battle.some(b => SKILLS[b]?.blood && !SKILLS[b]!.blood!.includes(race))) return null;
  if (req.weapon && !battle.includes(req.weapon)) return null;
  const legal3 = legalBattle(race, battle).filter(b => bd.includes(b));
  if (lv3.length !== Math.min(3, legal3.length) || !distinct(lv3) || !lv3.every(b => legal3.includes(b))) return null;
  if (checks.length !== 2 || !distinct(checks) || !checks.every(c => cd.includes(c))) return null;
  const rest = cd.filter(c => !checks.includes(c));
  if (lv5.length !== Math.min(3, rest.length) || !distinct(lv5) || !lv5.every(c => rest.includes(c))) return null;
  return { battle, lv3, checks, lv5 };
}

/** where the recruit is: waiting for its hire, or a merc who has done nothing yet (a starter, a fresh hire) */
function findRecruit(camp: Campaign, id: string): { u: Unit; put: (n: Unit) => void } | null {
  const p = (camp.pending ?? []).find(x => x.kind === 'recruit' && x.unit?.id === id);
  if (p) return { u: p.unit!, put: n => { p.unit = n; } };
  const i = camp.roster.findIndex(u => u.id === id);
  const u = camp.roster[i];
  if (!u || !fresh(u)) return null;
  return { u, put: n => { camp.roster[i] = n; } };
}
const fresh = (u: Unit): boolean => !u.dead && u.level === 1 && (u.career?.xp ?? 0) === 0 && (u.career?.quests ?? 0) === 0;

function applyRecruit(camp: Campaign, req: Extract<AiRequest, { kind: 'recruit' }>, out: Record<string, unknown>, ev: GameEvent[]): void {
  const at = findRecruit(camp, req.merc);
  if (!at) return;
  let u = at.u;
  const was = u.name;
  // the AI's skill picks rebuild the recruit from its pull's rng state: same stats, traits and deals, other skills (D-0114)
  const picks = req.fixed ? null : validPicks(req, out.skills);
  if (picks && JSON.stringify(picks) !== JSON.stringify(req.picks)) {
    const others = new Set([...camp.roster, ...(camp.pending ?? []).flatMap(p => (p.unit ? [p.unit] : []))].filter(x => x.id !== u.id).map(x => x.name));
    const f = req.regen.facts;
    const n = newMerc(clone(req.regen.rng), u.id, req.regen.star, others, {
      ...(f.race ? { race: f.race as Race } : {}), ...(f.gender ? { gender: f.gender as 'man' | 'woman' } : {}),
      ...(f.background ? { background: f.background } : {}), ...(f.weapon ? { weapon: f.weapon } : {}), picks,
    });
    n.name = u.name;
    if (u.kit) n.kit = u.kit; // the kit rolled at the pull stays
    n.career!.locker = u.career?.locker ?? [];
    n.career!.line = u.career?.line;
    at.put(n);
    u = n;
  }
  const c = u.career!;
  const all = new Set([...Object.keys(u.skills ?? {}), ...c.info.lv3Offer, ...Object.keys(c.checks), ...c.info.lv5Offer]);
  const nm = line(out.name, 24, { min: 2 });
  const taken = new Set([...camp.roster, ...(camp.pending ?? []).flatMap(p => (p.unit ? [p.unit] : []))].filter(x => x.id !== u.id).map(x => x.name));
  if (nm && NAME.test(nm) && !taken.has(nm) && !c.renamed) u.name = nm;
  const desc = descLine(out.description, req.traits), image = line(out.image, 320, { min: 10 });
  if (desc) c.line = desc;
  if (image) c.image = image;
  const skins = Array.isArray(out.skins) ? out.skins : [];
  for (const sk of skins) {
    const o = obj(sk), core = o?.skill, exact = line(o?.skin ?? o?.name, 28, { min: 2 });
    if (typeof core === 'string' && all.has(core) && exact && NAME.test(exact)) (c.skins ??= {})[core] = exact.charAt(0).toUpperCase() + exact.slice(1);
  }
  const skills = Object.keys(u.skills ?? {}).map(k => skinned(u, k)).join(', ');
  ev.push({ t: 'info', text: `✍ ${was === u.name ? u.name : `${was} is ${u.name}`}: ${c.line ?? ''} Skills: ${skills}; ${Object.keys(c.checks).map(k => skinned(u, k)).join(', ')}.` });
  for (const k of c.info.battle) if (k.from === 1) abilitiesRequest(camp, u, k.name); // D-0279: then one call per starting battle skill
}

/**
 * D-0279: a battle skill's call, after the recruit call (the starting skills: they need its name, hire card and skins) or when the Lv 3 skill is
 * picked: the merc's facts, the skill, and its deal of 12 bases, each a plain line (D-0278: no numbers), its mod count and its mod offer;
 * the abilities already learned (kept), the names the other skills use and the starting card's ranks, so the call log checks as the apply does.
 * A skill from an old save has no deal: its abilities stay.
 */
export function abilitiesRequest(camp: Campaign, u: Unit, core: string): void {
  const c = u.career, k = c?.info.battle.find(x => x.name === core);
  if (!c || !k?.deal?.length) return;
  const i = c.info, pp = i.people ? `${i.people} human` : i.race, ex = `ex-${i.background.toLowerCase()}`;
  // the hire card is the voice the recruit call already set; a fact it already says is not said twice
  const who = c.line ? `${pp} ${i.gender}${c.line.toLowerCase().includes(ex) ? '' : `, ${ex}`}. Their hire card: ${c.line}` : `${pp} ${i.gender}, ${ex}.`;
  const known = learnedOf(camp, u, k), home = homeOf(k);
  put(camp, {
    id: `abilities:${u.id}:${core}`, kind: 'abilities', merc: u.id, name: u.name, who, skill: c.skins?.[core] ?? core, core,
    deal: k.deal.map(d => { // an old deal drops its cut mods (D-0284); take stays what fits together from what is left
      const a = ability(d.id), offer = d.offer.filter(liveMod);
      return { id: d.id, base: a.name, line: plainAbility(a), take: Math.min(d.take, fitMods(seedRng(0), a, offer, d.take, offer).length), offer };
    }),
    known: clone(known), taken: takenOf(c, k), ...(home ? { home } : {}),
  });
}

type BattleInfo = NonNullable<Unit['career']>['info']['battle'][number];
/** D-0244: what a merc has learned in a skill; a recruit not hired yet, or one who has done nothing, has only previewed its cards (as findRecruit) */
function learnedOf(camp: Campaign, u: Unit, k: BattleInfo): PrerolledAbility[] {
  const pending = (camp.pending ?? []).some(p => p.kind === 'recruit' && p.unit?.id === u.id);
  const lv = pending || fresh(u) ? 0 : (u.skills?.[k.name]?.level ?? 0);
  return (k.abilities ?? []).filter(pa => pa.at <= lv);
}
/** names the merc's other battle skills already use */
const takenOf = (c: NonNullable<Unit['career']>, k: BattleInfo): string[] => c.info.battle.filter(x => x !== k).flatMap(x => (x.abilities ?? []).flatMap(pa => (pa.name ? [pa.name] : [])));
/** a weapon or magic skill's starting card's ranks (D-0163: the AI's first card keeps the merc's place, the front if it had it) */
const homeOf = (k: BattleInfo): Rank[] | undefined => { const f = k.abilities?.[0]; return isWM(k.name) && f ? [...ability(f.id).from] : undefined; };
/** a card reaching `home`: one of its ranks, and the front if home has it */
const reaches = (from: Rank[], home?: Rank[]): boolean => !home?.length || (from.some(r => home.includes(r)) && (!home.some(r => r <= 2) || from.some(r => r <= 2)));

/** a living merc, pending or hired, by id */
function findMerc(camp: Campaign, id: string): Unit | null {
  const u = (camp.pending ?? []).find(x => x.kind === 'recruit' && x.unit?.id === id)?.unit ?? camp.roster.find(x => x.id === id);
  return u && !u.dead ? u : null;
}

/**
 * D-0279: the AI's picks for a battle skill, checked and fixed (draws only from `rng`): unknown or repeated moves are dropped, extra ones cut,
 * missing ones filled at random from the deal; each pick's mods come from its own offer at its count (wrong or illegal ones replaced at random);
 * a name fails on the NAME rules or a repeat (the base name shows). A weapon or magic skill's first ability is a 0-cd attack reaching `home`
 * (D-0104, D-0163): the first such pick in the answer moves first, or a random one from the deal (else the skill's) takes the first slot and the
 * last pick drops; `front` (the merc would lose its place in front, D-0163): any skill's first is a damaging card reaching rank 1 or 2, with no use
 * condition. A card usable only from Stealth comes after a card that hides you, else gives way to one (D-0281).
 * `learned`: abilities the merc has, kept in their slots; the answer fills the rest and may name them. `taken`: names the
 * merc's other skills already use. `bad`: the refused fields, for the call log.
 */
export function fixAbilityPicks(req: Extract<AiRequest, { kind: 'abilities' }>, out: Record<string, unknown>, rng: RngState,
  learned: PrerolledAbility[] = req.known ?? [], taken: string[] = req.taken ?? [], home: Rank[] | undefined = req.home, front = false): { picks: PrerolledAbility[]; bad: string[] } {
  const bad: string[] = [], N = ABILITY_LEVELS.length, key = (x: unknown): string => (typeof x === 'string' ? x.trim().toLowerCase() : '');
  const raw = Array.isArray(out.picks) ? out.picks : [];
  if (raw.length !== N) bad.push(`picks (${raw.length} of ${N})`);
  interface Slot { d: AiDealt; mods: unknown; name: unknown; asked: boolean }
  const asked: Slot[] = [];
  raw.forEach((x, j) => {
    const o = obj(x), d = req.deal.find(e => e.base.toLowerCase() === key(o?.move));
    if (!d || asked.some(a => a.d === d)) { bad.push(`picks.${j + 1}.move`); return; }
    asked.push({ d, mods: o!.mods, name: o!.name, asked: true });
  });
  const has = (id: string): boolean => learned.some(l => l.id === id), room = N - learned.length;
  const wm = isWM(req.core), pool = asked.filter(a => !has(a.d.id)), lead: Slot[] = [];
  if ((wm || front) && !learned.length) {
    const strike = (id: string): boolean => (wm ? zeroCdBases([id]).length > 0 : isDamaging(ability(id)) && !ability(id).cost?.only) && (!front || ability(id).from.some(r => r <= 2)); // a card with a use condition (only from Stealth) is no strike
    const fits = (id: string): boolean => strike(id) && reaches(ability(id).from, home);
    const z = pool.findIndex(sl => fits(sl.d.id)); // every pick in the answer, before extras are cut
    if (z >= 0) lead.push(...pool.splice(z, 1));
    else {
      const all = SKILL_ABILITIES[req.core] ?? [], asDeal = (id: string): AiDealt => req.deal.find(e => e.id === id) ?? (a => ({ id, base: a.name, line: '', take: 0, offer: [] }))(ability(id));
      const src = [req.deal.map(e => e.id).filter(fits), all.filter(fits), ...(front ? [] : [req.deal.map(e => e.id).filter(strike), all.filter(strike)])].find(x => x.length);
      if (src) { bad.push(front ? 'picks (no front attack)' : 'picks (no starting attack)'); lead.push({ d: asDeal(pick(rng, src)), mods: null, name: null, asked: false }); }
    }
  }
  const slots = [...lead, ...pool.filter(sl => !lead.some(l => l.d === sl.d))].slice(0, room); // a replaced first card drops the last pick
  for (const d of shuffle(rng, req.deal.filter(e => !has(e.id) && !slots.some(sl => sl.d === e)))) if (slots.length < room) slots.push({ d, mods: null, name: null, asked: false });
  // D-0281: a card usable only from Stealth comes after a card that hides you: a later pick that hides moves up; with none, the card gives way
  // to a dealt card that hides you, else to a dealt card with no such need (no draw: the deal's order)
  for (let j = 0; j < slots.length; j++) {
    const before = [...learned.map(l => l.id), ...slots.slice(0, j).map(sl => sl.d.id)];
    if (usableAfter(slots[j]!.d.id, before)) continue;
    const k = slots.findIndex((sl, i) => i > j && hidesYou(sl.d.id));
    if (k > j) { slots.splice(j, 0, ...slots.splice(k, 1)); continue; }
    const free = req.deal.filter(e => !has(e.id) && !slots.some(sl => sl.d === e));
    const sub = free.find(e => hidesYou(e.id)) ?? free.find(e => usableAfter(e.id, before));
    if (sub) { bad.push(`picks.${slots[j]!.d.base}.move (no card hides you)`); slots[j] = { d: sub, mods: null, name: null, asked: false }; }
  }
  const seen = new Set(taken.map(t => t.toLowerCase())), named = new Map(asked.map(a => [a.d.id, a.name]));
  const nameOf = (id: string, base: string): string | undefined => {
    if (!named.has(id)) return undefined;
    const nm = line(named.get(id), 28, { min: 3 });
    if (!nm || !NAME.test(nm) || seen.has(nm.toLowerCase()) || nm.toLowerCase() === base.toLowerCase()) { bad.push(`picks.${base}.name`); return undefined; } // the base name again is no name
    seen.add(nm.toLowerCase());
    return nm.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '); // title case by word (Hurtman's, not Hurtman'S)
  };
  const picks: PrerolledAbility[] = learned.map((l, i) => { const nm = nameOf(l.id, ability(l.id).name); return { ...l, at: ABILITY_LEVELS[i]!, ...(nm ? { name: nm } : {}) }; });
  slots.forEach((sl, j) => {
    const i = learned.length + j, offer = sl.d.offer, want = names(sl.mods) ?? [];
    const wanted = want.map(w => offer.find(o => o.toLowerCase() === key(w)));
    const mods = fitMods(rng, ability(sl.d.id), offer, sl.d.take, wanted.filter((x): x is string => !!x), { zeroCd: wm && i === 0 });
    if (sl.asked && (want.length !== sl.d.take || JSON.stringify(wanted) !== JSON.stringify(mods))) bad.push(`picks.${sl.d.base}.mods`);
    const nm = nameOf(sl.d.id, sl.d.base);
    picks.push({ id: sl.d.id, at: ABILITY_LEVELS[i]!, mods, ...(nm ? { name: nm } : {}) });
  });
  return { picks, bad };
}

/** D-0279: a battle skill's picks become its six abilities (the fixes seeded from the merc's own seed, drawing nothing from the game's rng), the merc rebuilt */
function applyAbilities(camp: Campaign, req: Extract<AiRequest, { kind: 'abilities' }>, out: Record<string, unknown>, ev: GameEvent[]): void {
  if (!current(req)) return; // an old save's single naming call: dropped
  const u = findMerc(camp, req.merc), c = u?.career, k = c?.info.battle.find(x => x.name === req.core);
  if (!u || !c || !k) return;
  const learned = learnedOf(camp, u, k), home = homeOf(k), front = actsFront(u);
  const rng = (): RngState => seedRng(seedOf([c.info.seed ?? 0, ...[...req.core].map(ch => ch.charCodeAt(0))]));
  k.abilities = fixAbilityPicks(req, out, rng(), learned, takenOf(c, k), home).picks;
  rebuild(u);
  // D-0163: a merc who could strike from rank 1 or 2 still can: else this skill's first card is a damaging one reaching the front
  if (front && !actsFront(u)) { k.abilities = fixAbilityPicks(req, out, rng(), learned, takenOf(c, k), home, true).picks; rebuild(u); }
  ev.push({ t: 'info', text: `✍ ${u.name}'s ${skinned(u, k.name)} moves: ${k.abilities.map(pa => { const b = ability(pa.id).name; return pa.name ? `${pa.name} (${b})` : b; }).join(', ')}.` });
}

/** the recruit's description, unless it just lists the traits it was given (an input echoed back is no description) */
function descLine(x: unknown, traits: string[]): string | null {
  const s = line(x, 140, { min: 8 });
  if (!s) return null;
  const echoed = traits.filter(t => new RegExp(`\\b${t}\\b`, 'i').test(s)).length;
  return echoed >= 2 ? null : s;
}

/** a skill as the merc names it: "Swords (Single Weapon)" (D-0021: the exact name colors text, the core skill counts) */
export const skinned = (u: Unit, core: string): string => { const x = u.career?.skins?.[core]; return x && x !== core ? `${x} (${core})` : core; };

function applyMaterial(camp: Campaign, req: Extract<AiRequest, { kind: 'material' }>, out: Record<string, unknown>, ev: GameEvent[]): void {
  const m = (camp.pending ?? []).find(p => p.kind === 'material' && p.material?.id === req.material)?.material ?? (camp.materials ?? []).find(x => x.id === req.material);
  if (!m) return;
  const traits = names(out.traits);
  if (!traits || traits.length !== req.count || !distinct(traits) || !traits.every(t => req.deal.includes(t))) return; // the name fits the picks: both or neither
  m.traits = [...traits];
  const nm = line(out.name, 32, { min: 3 });
  if (nm && NAME.test(nm)) m.name = nm;
  ev.push({ t: 'info', text: `✍ The material is ${m.name}: ${m.traits.join(', ')}.` });
}

function applyKit(camp: Campaign, req: Extract<AiRequest, { kind: 'kit' }>, out: Record<string, unknown>, ev: GameEvent[]): void {
  const u = camp.roster.find(x => x.id === req.merc);
  const k = u && [u.kit, ...(u.career?.locker ?? [])].find(x => x?.id === req.kit);
  if (!u || !k) return;
  const nm = line(out.name, 40, { min: 3 }), fl = line(out.line, 150, { min: 8 });
  if (nm && NAME.test(nm)) k.name = nm;
  if (fl) k.line = fl;
  if (nm || fl) ev.push({ t: 'info', text: `✍ ${u.name}'s new kit: ${k.name}.${k.line ? ' ' + k.line : ''}` });
}

// ------------------------------------------------------------ housekeeping

/** drop requests whose artifact is gone (an expired quest, a run that ended, a recruit who left or started questing), so a game
 *  played with AI off keeps a small queue */
export function pruneAi(s: GameState): void {
  const camp = s.campaign;
  if (!camp?.ai?.length) return;
  const onBoard = new Set([...camp.board, ...(camp.reserve ? [camp.reserve] : [])].map(q => q.id));
  camp.ai = camp.ai.filter(r => {
    switch (r.kind) {
      case 'quest': return onBoard.has(r.quest);
      case 'run': return camp.run?.quest.id === r.quest;
      case 'recruit': return !!findRecruit(camp, r.merc);
      case 'abilities': return current(r) && unlearned(camp, r);
      case 'material': return (camp.pending ?? []).some(p => p.material?.id === r.material) || (camp.materials ?? []).some(m => m.id === r.material);
      case 'kit': { const u = camp.roster.find(x => x.id === r.merc); return !!u && !u.dead && [u.kit, ...(u.career?.locker ?? [])].some(k => k?.id === r.kit); }
    }
  });
}

/** an abilities call still has a slot to fill: its merc lives and has not learned all six (a Lv 3 call queued with AI off waits until then) */
function unlearned(camp: Campaign, r: Extract<AiRequest, { kind: 'abilities' }>): boolean {
  const u = findMerc(camp, r.merc), k = u?.career?.info.battle.find(x => x.name === r.core);
  return !!u && !!k && learnedOf(camp, u, k).length < ABILITY_LEVELS.length;
}

/** the fields of `out` the engine will refuse (they keep the fallback): for the call log, with the same checks the apply runs */
export function auditAi(req: AiRequest, out: Record<string, unknown>): string[] {
  const bad: string[] = [], need = (k: string, ok: unknown): void => { if (!ok) bad.push(k); };
  const nm = (x: unknown, max: number): boolean => { const s = line(x, max, { min: 2 }); return !!s && NAME.test(s); };
  switch (req.kind) {
    case 'quest': need('title', line(out.title, 40, { min: 3 })); need('hook', line(out.hook, 170, { min: 10 })?.includes('!')); need('emoji', oneEmoji(out.emoji)); need('image', line(out.image, 320, { min: 10 })); break;
    case 'run':
      need('start', line(out.start, 150)); need('win', line(out.win, 150)); need('retreat', line(out.retreat, 150)); need('wipe', line(out.wipe, 150));
      req.nodes.forEach((n, k) => { const o = obj(out[`n${k + 1}`]); need(`n${k + 1}.line`, line(o?.line, 150)); if (n.skill) { need(`n${k + 1}.pass`, line(o?.pass, 130, { m: true })); need(`n${k + 1}.fail`, line(o?.fail, 130, { m: true })); } });
      req.tickets.forEach((_, k) => need(`t${k + 1}`, line(out[`t${k + 1}`], 170)));
      req.foes.forEach((f, k) => { const o = obj(out[`f${k + 1}`]); need(`f${k + 1}.name`, nm(o?.name, 28)); f.slots.forEach((sl, j) => need(`f${k + 1}.s${j + 1}`, sl.menu.includes(String(o?.[`s${j + 1}`])))); });
      break;
    case 'recruit': {
      need('name', nm(out.name, 24)); need('description', descLine(out.description, req.traits)); need('image', line(out.image, 320, { min: 10 }));
      if (!req.fixed && out.skills !== undefined) need('skills', validPicks(req, out.skills));
      const sk = Array.isArray(out.skins) ? out.skins : [];
      sk.forEach((x, k) => need(`skins.${k}`, nm(obj(x)?.skin ?? obj(x)?.name, 28)));
      break;
    }
    case 'abilities': if (current(req)) bad.push(...fixAbilityPicks(req, out, seedRng(0)).bad); break;
    case 'material': { const t = names(out.traits); need('traits', t && t.length === req.count && distinct(t) && t.every(x => req.deal.includes(x))); need('name', nm(out.name, 32)); break; }
    case 'kit': need('name', nm(out.name, 40)); need('line', line(out.line, 150, { min: 8 })); break;
  }
  return bad;
}

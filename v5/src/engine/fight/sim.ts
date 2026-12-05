// engine/fight/sim: the autobattle (D-0556, D-0561; combat.md). One ability and one timer per unit, mercs and foes alike, through one
// `use` (R102, D-1103 points 165-166, D-1109: one ability and mod system, read mirrored: a merc's foes are the foes, a foe's the mercs).
// Every reach starts at the front foe (no queue, no tokens, no random targets). A pure function of its input and the rng it is handed: a
// fixed time step (P.fight.dt), so the same input and rng replay the same fight; cheap enough for a bench of thousands. R99 (Enemy Mods
// sections 3-5): the quest's counter mods on every foe, at their fixed numbers (P.fight.counter); the squad's pack answers them squad-wide,
// carrier down or not: a T3 counter disables its mod and the squad deals +20% to the foes, a ward scroll cuts its element, a bomb breaks
// its skin and hits every foe on its own timer, a T4 item mitigates the elite mod and the squad deals +69%.

import { P } from '../params';
import { chance, float, type RngState } from '../rng';
import { BATTLE_ITEM, SKINNED, TOUCHED, typeLabel, type BattleItemDef, type BattleMod, type DamageType } from '../data';
import type { Difficulty, FightEvent, FightHelp, FightHit, FightInput, FightMerc, FightOutcome, FightResult, FightStat, FightUnit, Foe } from '../types';
import { abilityOf, MERC_USER, partsOf, ruleOf, type FoeRule } from './abilities';
import { effectiveness } from './foes';

/** D-0583 (D-1103 point 1035): a class's place passive at position `pos` (0 the front, among the living mercs; past the table, its last). */
export const placeAt = (cls: string, pos: number): number => { const t = P.fight.place[cls]; return t?.length ? t[Math.min(pos, t.length - 1)] ?? 0 : 0; };


const EPS = 1e-6;

/** A mark on a unit until a time: Weak (deals less), Marked (takes more), Strength (deals more). */
interface Timed { until: number; k: number }
/** A DoT on a unit: the total left, paid in equal ticks once a second; on a foe, the merc who put it there (its credit and its type). */
interface Dot { left: number; per: number; by?: MercRt; type?: DamageType }
/**
 * What both sides share (R102): a unit's ability and the marks on it. `next` its ready time on its own clock (a merc's the squad's, D-1001's
 * Ambush; a foe's the fight's); `cd` its cooldown; `hit` its ability's 100% hit; `hps` its HPS (Foe Archetypes section 4: a merc's own damage a
 * second, a foe's the squad's mean merc damage a second); `parts` its ability's shares for it; `fxK` its effects' size (D-0631: an
 * improvised merc's × 0.5); `block`/`brace` off its next hit taken; `spikes` armed by its own use; `uses` its uses (Slow Start, Lumbering).
 */
interface Unit {
  side: 'merc' | 'foe'; id: string; name: string; maxHp: number; hp: number; out: boolean;
  next: number; cd: number; hit: number; hps: number; crit: number; fxK: number;
  ab: string; rule: FoeRule; parts: [number, number]; scale: number; mods: Set<string>;
  block: number; blockBy: MercRt | null; brace: number; str: Timed | null; weak: Timed | null; mark: Timed | null; spikes: boolean; dots: Dot[]; uses: number;
}
// D-0977: `it` the battle item it carries; `spent` its once-a-quest item used (now or before); `statics` the folded mods' tags
interface MercRt extends Unit { side: 'merc'; m: FightMerc; downed: boolean; dealt: number; taken: number; healed: number; it?: BattleItemDef; spent: boolean; usedNow: boolean; statics: string[] }
// D-0982: `rose` an Undying foe that rose once. R99: `skin` its skin stands (a skinned quest; only its bomb breaks it), `broken` its bomb broke it
interface FoeRt extends Unit { side: 'foe'; f: Foe; healAcc: number; rose?: boolean; skin: boolean; broken: boolean }

/** A merc's mods as the sim reads them: the ability mods by name (an Element is 'Element'); the passives are its attributes', never here. */
const modSet = (m: FightMerc): Set<string> => new Set(m.mods.map(x => (x.mod === 'to' ? 'Element' : x.mod)));

const r1 = (x: number): number => Math.round(x * 10) / 10;
/** A shown amount: whole numbers, one decimal below 10 (early foes hit for under 1). */
const num = (x: number): string => (x < 10 ? String(r1(x)) : String(Math.round(x)));
const ts = (t: number): string => `${t.toFixed(1)}s`;
const hpText = (hp: number, max: number): string => `${Math.max(0, Math.round(hp))}/${Math.round(max)}`;
const pc = (x: number): string => `${Math.round(x * 100)}%`;

/**
 * Run one fight to its end: one side down (D-0315) or the hard stop (P.fight.hardStop, a lost fight). No input reaches it
 * (D-0730: no Retreat).
 */
export function runFight(input: FightInput, rng: RngState, opts: { quiet?: boolean } = {}): FightResult {
  // quiet (E-0043 r8a): no events, for the odds' sims; the fight itself plays the same
  const F = P.fight, dt = F.dt, events: FightEvent[] = [], quiet = !!opts.quiet, AM = P.foes.abilityMods;
  // R99 (Enemy Mods sections 3-5): the quest's counter mods, on every foe; the pack answers them squad-wide (a carrier down or out of the
  // line counts): a T3 counter disables its mod and the squad deals × (1 + t3Gain) to the foes; a ward scroll leaves its touched mod on and
  // the squad takes × ward of it; a bomb leaves the skin on and breaks it; a T4 item (soft) mitigates the elite mod and the squad deals × (1 + t4Gain)
  const I = P.items, C = F.counter, packed = [...new Set(Object.values(input.pack ?? {}))].map(id => BATTLE_ITEM[id]).filter((d): d is BattleItemDef => !!d);
  const mods = new Set<BattleMod>();
  let gain = 1, warded = false, bomb: BattleItemDef | undefined;
  for (const mod of input.mods) {
    const d = packed.find(x => x.mod === mod);
    if (d?.effect === 'counter') { gain *= 1 + I.t3Gain; continue; }
    mods.add(mod);
    if (d?.effect === 'ward') warded = true;
    if (d?.effect === 'bomb') bomb = d;
  }
  if (input.elite && input.soft) gain *= 1 + I.t4Gain;
  const resistK = F.typeResist;
  const touched = [...mods].map(m => TOUCHED[m]).find(Boolean), touchK = touched ? C.touched * (warded ? I.ward : 1) : 1;
  const skinType = [...mods].map(m => SKINNED[m]).find(Boolean);
  // Vampiric: (1 + E) ÷ vampDiv of the damage the foes deal, E the balanced squad's combat Effectiveness at the card (R93)
  const vampK = (1 + (input.difficulty ? effectiveness(input.difficulty as Difficulty, input.level) : 0)) / C.vampDiv;
  // D-1001: Ambush: the squad's timers run at half speed for its first seconds (mc: fight time to the squad's clock; tm: back); R99: the
  // fight's own length (10 s, the boss fight 20 s)
  const boss = input.foes.some(f => f.boss);
  const ambush = mods.has('Ambush') ? (boss ? P.foes.length.boss! : P.foes.length.normal!) : 0, sp = F.ambushSpeed;
  const mc = (t: number): number => (t < ambush ? t * sp : t - ambush * (1 - sp));
  const tm = (x: number): number => (x < ambush * sp ? x / sp : x + ambush * (1 - sp));
  // D-0982, R99: the nightmare's elite mod, left on or mitigated (P.items.elite [left on, mitigated])
  const elite = input.elite ? I.elite[input.elite]![input.soft ? 1 : 0]! : 0;
  const ironclad = input.elite === 'Ironclad' ? elite : 1, frenzy = input.elite === 'Frenzied' ? elite : 1, herc = input.elite === 'Herculean' ? elite : 1;
  const marks = { block: 0, blockBy: null, brace: 0, str: null, weak: null, mark: null, spikes: false, uses: 0 };
  const mercs: MercRt[] = input.mercs.map(m => {
    const it = m.item ? BATTLE_ITEM[m.item] : undefined, ms = modSet(m), ab = abilityOf(m.ability);
    return {
      side: 'merc', id: m.id, name: m.name, maxHp: m.maxHp, hp: Math.min(m.hp, m.maxHp), out: m.hp <= 0,
      next: m.cooldown * F.opening, // a merc's first use comes after its cooldown × P.fight.opening (D-0575: two thirds)
      cd: m.cooldown, hit: m.hit, hps: m.dps, crit: m.crit, fxK: m.improvised ? F.improvised : 1,
      ab: m.ability, rule: ruleOf(m.ability), parts: partsOf(m.ability, MERC_USER), scale: ab.scale ?? 0, mods: ms, ...marks, dots: [],
      m, downed: false, dealt: 0, taken: 0, healed: 0, ...(it ? { it } : {}), spent: !!m.spent, usedNow: false,
      statics: [ms.has('Potent') ? 'Potent' : '', ms.has('Element') ? `to ${typeLabel(m.type)}` : '', ms.has('Heavy') ? 'Heavy' : ''].filter(Boolean),
    };
  });
  // E-0387 section 3: a foe's HPS (its heals' and blocks' unit): 100 HPS = the squad's mean merc damage a second (the mercs who start the fight)
  const startMercs = input.mercs.filter(m => m.hp > 0), squadDps = startMercs.reduce((a, m) => a + m.dps, 0), hps = startMercs.length ? squadDps / startMercs.length : 0;
  // combat.md Open details "Form" (E-0043 r8b): the foes' form this fight, a factor on every foe hit, log-uniform (R88: formSpread 0, none)
  const form = Math.exp(F.formSpread * Math.sqrt(3) * (2 * float(rng) - 1));
  // D-0315: each foe's first timer starts at a random offset, so its first hit lands within its timer × P.fight.opening, then on its timer
  // D-0982: Frenzied foes attack on a shorter timer, Herculean ones hit harder
  const foes: FoeRt[] = input.foes.map(f => {
    const g = form === 1 && frenzy === 1 && herc === 1 ? f : { ...f, hit: f.hit * form * herc, timer: f.timer / frenzy }, ab = abilityOf(f.ability);
    return {
      side: 'foe', id: f.id, name: f.name, maxHp: f.maxHp, hp: f.hp, out: f.hp <= 0, next: g.timer * F.opening * (1 - float(rng)),
      cd: g.timer, hit: g.hit, hps, crit: f.mods?.includes('Keen') ? AM.Keen!.crit! : 0, fxK: 1,
      ab: f.ability ?? 'attack', rule: ruleOf(f.ability), parts: partsOf(f.ability, f.arch), scale: ab.scale ?? 0, mods: new Set(f.mods ?? []), ...marks, dots: [],
      f: g, healAcc: 0, skin: !!skinType, broken: false,
    };
  });
  // R99: Regenerating: each foe heals by itself regen × the squad's mean merc damage a second (Claude's reading: the mercs who start the fight)
  const regen = C.regen * hps;
  // R99: the bomb's carrier (credited; the squad throws it carrier down or not) and its hit on each foe, a whole number: bombShare × the squad's damage a second × bombEvery
  const bombBy = bomb ? mercs.find(u => input.pack?.[u.m.id] === bomb!.id) ?? mercs[0] : undefined, bombHit = Math.max(1, Math.round(I.bombShare * squadDps * I.bombEvery));
  let tNow = 0;
  const live = (x: Timed | null, t: number): number => (x && x.until > t + EPS ? x.k : 0);
  const clockAt = boss ? F.clockBoss : F.clockAt;
  const up = (x: { out: boolean }): boolean => !x.out;
  const livingFoes = (): FoeRt[] => foes.filter(up);
  const livingMercs = (): MercRt[] => mercs.filter(up);
  const byId = (id: string): Unit | undefined => mercs.find(x => x.id === id) ?? foes.find(x => x.id === id);
  const clock = (t: number): number => 1 + Math.max(0, t - clockAt) * F.clockRate; // D-0561 item 6
  /** a unit's own clock: the squad's (D-1001's Ambush) for a merc, the fight's for a foe */
  const own = (u: Unit, t: number): number => (u.side === 'merc' ? mc(t) : t);
  const shown = (u: Unit, x: number): number => (u.side === 'merc' ? tm(x) : x);

  if (!quiet) {
    // D-1119, display only: a carrier's item that works all fight on its own (the T1 buffs; a counter, a ward scroll or a T4 item answering this quest)
    const atWork = (id: string | undefined): boolean => {
      const d = id ? BATTLE_ITEM[id] : undefined;
      if (!d) return false;
      if (d.effect === 'whetstone' || d.effect === 'jack') return true;
      if (d.effect === 'counter' || d.effect === 'ward') return input.mods.includes(d.mod!);
      return d.effect === 'soften' && !!input.elite && !!input.soft && d.elite === input.elite;
    };
    const units: FightUnit[] = [
      ...mercs.map((u): FightUnit => ({ id: u.id, name: u.name, side: 'merc', hp: Math.round(u.hp), maxHp: u.maxHp, cooldown: r1(u.cd), first: r1(tm(u.next)), cls: u.m.cls, ability: u.m.ability, moveName: u.m.moveName, type: u.m.type, ...(atWork(u.m.item) ? { passive: u.m.item } : {}) })),
      ...foes.map((x): FightUnit => ({ id: x.id, name: x.name, side: 'foe', hp: Math.round(x.hp), maxHp: x.maxHp, cooldown: x.cd, first: r1(x.next), boss: x.f.boss })),
    ];
    events.push({ t: 'fightStart', at: 0, units, clockAt, text: `The fight starts: ${mercs.map(u => u.name).join(', ')} against ${foes.map(x => x.name).join(', ')}. The clock starts at ${clockAt}s.` });
  }

  // D-0295, D-1000, D-1185: Weak a flat x2, Resist a flat x0.5; null: a foe's hit (untyped)
  const typeMult = (type: DamageType | null): number => (!type ? 1 : type === input.weak ? F.typeWeak : type === input.resist ? resistK : 1);
  const typeTag = (type: DamageType | null): string => {
    const k = type === input.weak ? F.typeWeak : type === input.resist ? resistK : 1;
    return !type || k === 1 ? '' : k > 1 ? `weak to ${typeLabel(type)}` : `resists ${typeLabel(type)}`;
  };

  // a unit's fall: out at once, its 'down' event held until the action that felled it is logged (flush)
  const downs: FightEvent[] = [];
  function downFoe(t: number, fo: FoeRt): void {
    // D-0982: an Undying foe rises once, at its share of max HP (softened: P.items.elite)
    if (input.elite === 'Undying' && !fo.rose) {
      fo.rose = true; fo.hp = Math.max(1, fo.maxHp * elite);
      quiet || downs.push({ t: 'heal', at: r1(t), unit: fo.id, amount: Math.round(fo.hp), hp: Math.round(fo.hp), text: `${ts(t)} ${fo.name} rises again (Undying).` });
      return;
    }
    fo.out = true; fo.hp = 0;
    quiet || downs.push({ t: 'down', at: r1(t), unit: fo.id, side: 'foe', text: `${ts(t)} ${fo.name} falls.` });
  }
  function downMerc(t: number, u: MercRt): void { // D-0305: 0 HP is out of the fight (the quest adds the injury)
    // the artifact (Smelling salts): once a quest, it stands up at its share of max HP and takes no injury
    if (u.it?.effect === 'salts' && !u.spent) {
      u.spent = true; u.usedNow = true; u.hp = u.maxHp * P.items.saltsHp;
      quiet || downs.push({ t: 'heal', at: r1(t), unit: u.id, amount: Math.round(u.hp), hp: Math.round(u.hp), text: `${ts(t)} ${u.name} gets up (Smelling salts): ${hpText(u.hp, u.maxHp)}.`, cause: u.it.id });
      return;
    }
    u.hp = 0; u.out = true; u.downed = true;
    quiet || downs.push({ t: 'down', at: r1(t), unit: u.id, side: 'merc', text: `${ts(t)} ${u.name} is down.` });
  }
  /** D-0982: the Healing draught: once a quest, a carrier hurt below its line heals its share of max HP. */
  function draught(t: number, u: MercRt): void {
    if (u.it?.effect !== 'draught' || u.spent || u.out || u.hp >= u.maxHp * P.items.draughtBelow) return;
    const h = Math.min(u.maxHp - u.hp, u.maxHp * P.items.draughtHeal);
    u.spent = true; u.usedNow = true; u.hp += h;
    quiet || downs.push({ t: 'heal', at: r1(t), unit: u.id, amount: Math.round(h), hp: Math.round(u.hp), text: `${ts(t)} ${u.name} drinks a Healing draught: +${num(h)} (${hpText(u.hp, u.maxHp)}).`, cause: u.it.id });
  }
  /** a hit's aftermath on a unit: down, or (a merc) its draught */
  const after = (t: number, x: Unit, h: FightHit): void => { if (h.down) { if (x.side === 'merc') downMerc(t, x as MercRt); else downFoe(t, x as FoeRt); } else if (x.side === 'merc') draught(t, x as MercRt); };
  const flush = (): void => { if (downs.length) { events.push(...downs); downs.length = 0; } };

  /**
   * Damage to a foe (damage cuts multiply, never add: point 127): its type, Ironclad, the counters' gain, Ethereal on a Melee or Ranged hit,
   * a standing skin, a bomb on its broken skin; then Resistant, its Mark; on a hit or a throw, a Brace and a Block off it. Overkill is not
   * counted. `kind`: 'hit' an ability's hit, 'shot' a bomb's throw (no class, never Ethereal's), 'tick' a DoT's, 'back' a Spikes strike back.
   */
  function hurtFoe(u: MercRt | undefined, fo: FoeRt, raw: number, tags: string[], type: DamageType, kind: 'hit' | 'shot' | 'tick' | 'back'): FightHit {
    const shot = kind === 'shot';
    let dmg = raw * typeMult(type) * ironclad * gain; // D-0982: Ironclad foes take less; R99: a counter's +20% / +69%
    const ether = !shot && !!u && mods.has('Ethereal') && (u.m.cls === 'Melee' || u.m.cls === 'Ranged');
    if (ether) dmg *= C.ethereal;
    if (fo.skin) dmg *= C.skin;
    if (shot && fo.broken && type === skinType) dmg *= I.bombSkin;
    const mk = live(fo.mark, tNow);
    if (!quiet) {
      const tt = typeTag(type); if (tt) tags.push(tt);
      if (ether) tags.push(`ethereal −${pc(1 - C.ethereal)}`);
      if (fo.skin) tags.push(`skin −${pc(1 - C.skin)}`);
      if (shot && fo.broken && type === skinType) tags.push(`broken skin ×${I.bombSkin}`);
      if (ironclad !== 1) tags.push(`ironclad −${pc(1 - ironclad)}`);
      if (gain > 1 + EPS) tags.push(`countered +${pc(gain - 1)}`);
      if (mk) tags.push(`marked +${pc(mk)}`);
    }
    // E-0387: Resistant takes its share of every hit; Marked takes more; a Brace, then a Block, come off the next hit taken
    dmg *= (fo.f.taken ?? 1) * (1 + mk);
    if (kind === 'hit' || shot) {
      if (fo.brace > 0) { dmg *= 1 - fo.brace; quiet || tags.push(`brace −${pc(fo.brace)}`); fo.brace = 0; }
      if (fo.block > 0) { const b = Math.min(dmg, fo.block); dmg -= b; fo.block = 0; quiet || tags.push(`block −${num(b)}`); }
    }
    dmg = Math.min(dmg, fo.hp);
    fo.hp -= dmg; if (u) u.dealt += dmg;
    const down = fo.hp <= EPS;
    if (down) fo.hp = 0;
    return { to: fo.id, amount: r1(dmg), hp: Math.round(fo.hp), tags, ...(down ? { down: true } : {}) };
  }

  /**
   * R99: Vampiric: the damage the foes deal heals the most hurt foe vampK of it (pooled: a foe at full HP would waste its own drink).
   */
  function drink(amt: number): void {
    const x = livingFoes().filter(y => y.hp < y.maxHp - EPS).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (!x || amt <= 0) return;
    const h = Math.min(x.maxHp - x.hp, amt);
    x.hp += h;
    if (!quiet && h >= 0.5) downs.push({ t: 'heal', at: r1(tNow), unit: x.id, amount: Math.round(h), hp: Math.round(x.hp), text: `${ts(tNow)} ${x.name} drinks ${Math.round(h)} (Vampiric) (${hpText(x.hp, x.maxHp)}).` });
  }
  /**
   * Damage to a merc (all of it the foes': a hit, Spikes, Thorns, a DoT): R99: a touched quest's element × touched (× the ward scroll's 5/9
   * when packed); its Mark on a hit or a tick; on a hit, a Brace and then a Block (its own, or a Ward's: D-0556 item 13a) off it. Vampiric
   * drinks what lands. `kind` as hurtFoe's.
   */
  function hurtMerc(u: MercRt, dmg: number, tags: string[], kind: 'hit' | 'tick' | 'back'): FightHit {
    if (touchK !== 1) { dmg *= touchK; quiet || tags.push(`${typeLabel(touched!)} ×${r1(touchK)}`); }
    const mk = kind === 'back' ? 0 : live(u.mark, tNow);
    if (mk) { dmg *= 1 + mk; quiet || tags.push(`marked +${pc(mk)}`); }
    if (kind === 'hit') {
      if (u.brace > 0) { dmg *= 1 - u.brace; quiet || tags.push(`brace −${pc(u.brace)}`); u.brace = 0; }
      if (u.block > 0) {
        const w = Math.min(dmg, u.block);
        dmg -= w; u.block = 0;
        if (u.blockBy) u.blockBy.healed += w;
        quiet || tags.push(`${u.blockBy ? 'ward' : 'block'} −${num(w)}`);
        u.blockBy = null;
      }
    }
    dmg = Math.min(dmg, u.hp);
    u.hp -= dmg; u.taken += dmg;
    if (mods.has('Vampiric')) drink(vampK * dmg);
    const down = u.hp <= EPS;
    if (down) u.hp = 0;
    return { to: u.id, amount: r1(dmg), hp: Math.round(u.hp), tags, ...(down ? { down: true } : {}) };
  }
  /** One unit's damage on another, by side (a merc's on a foe in its type; a foe's on a merc untyped). */
  const hurt = (by: Unit, x: Unit, raw: number, tags: string[], kind: 'hit' | 'tick' | 'back'): FightHit =>
    x.side === 'foe' ? hurtFoe(by as MercRt, x as FoeRt, raw, tags, (by as MercRt).m.type, kind) : hurtMerc(x as MercRt, raw, tags, kind);

  /**
   * A unit struck by an ability's hit, after it lands: its Spikes (E-0387: armed by its own use, the first strike on it deals its share of
   * its hit back), then, struck by a merc, the quest's Thorns or Mirrored (D-0295, D-0315; R99): a Melee or Ranged hit on a Thorns foe, a
   * Magic or Spirit hit on a Mirrored one, hurts its attacker reflect × the foe's hit; its coating or charm switches it off (mods). Bomb
   * throws and DoT ticks never reach here.
   */
  function struck(t: number, by: Unit, x: Unit, hits: FightHit[]): void {
    if (by.out) return;
    if (x.spikes && !x.out) {
      x.spikes = false;
      const h = hurt(x, by, x.parts[1] * x.hit * (x.side === 'foe' ? clock(t) : 1), ['thorns', 'spikes'], 'back');
      hits.push(h); after(t, by, h);
      if (by.out) return;
    }
    if (by.side !== 'merc' || x.side !== 'foe') return;
    const u = by as MercRt, mod = u.m.cls === 'Melee' || u.m.cls === 'Ranged' ? 'Thorns' : 'Mirrored';
    if (!mods.has(mod)) return;
    const h = hurtMerc(u, C.reflect * (x as FoeRt).hit * clock(t), ['thorns'], 'back');
    hits.push(h); after(t, u, h);
  }

  /** The text line of one action (D-0556 item 8: one line an action, a reason tag where a rule fired). */
  function line(t: number, who: string, move: string, hits: FightHit[], help: FightHelp[], tags: string[], self = ''): string {
    const name = (id: string): string => byId(id)?.name ?? id;
    const max = (id: string): number => byId(id)?.maxHp ?? 0;
    const parts = hits.map(h => `${h.tags.includes('thorns') ? 'thorns → ' : ''}${name(h.to)} ${h.dodged ? 'dodges' : `−${num(h.amount)}`}${h.tags.filter(x => x !== 'thorns').length ? ` [${h.tags.filter(x => x !== 'thorns').join(', ')}]` : ''} (${hpText(h.hp, max(h.to))})${h.down ? ' DOWN' : ''}`);
    const helps = help.map(h => h.kind === 'heal' ? `heals ${name(h.to)} +${num(h.amount)} (${hpText(h.hp, max(h.to))})` : h.kind === 'ward' ? (h.to === self ? `blocks (${num(h.amount)})` : `wards ${name(h.to)} (${num(h.amount)})`) : h.kind === 'push' ? `pushes ${name(h.to)}'s bar back` : `rallies ${name(h.to)}`);
    return `${ts(t)} ${who} · ${move} → ${[...parts, ...helps].join(', ')}${tags.length ? ` {${tags.join(', ')}}` : ''}`;
  }

  /** A heal on a unit, capped at its max HP; it rides on the action as help (a merc's credited to its giver). */
  function heal(by: Unit, x: Unit, amt: number, help: FightHelp[]): void {
    const h = Math.min(amt, x.maxHp - x.hp);
    if (h <= 0.01 || x.out) return;
    x.hp += h;
    if (by.side === 'merc') (by as MercRt).healed += h;
    help.push({ kind: 'heal', to: x.id, amount: r1(h), hp: Math.round(x.hp) });
  }

  /**
   * One unit's timed action, its ability (R102; Foe Archetypes sections 4-5, 5b; the build spec section 3), the same for a merc and a foe,
   * read from the user's side. The damage part on its reach (the front foe; the front and the next; the front two; every foe), × the clock
   * (a foe's), its Strength and Weak, a crit, its place (a merc's, D-0583), Berserk or Execute, and the dynamic mods (Berserking,
   * Executioner, Slow Start, Lumbering); each struck foe's cuts and its Spikes or the quest's Thorns. Then the ability's effect on the struck
   * (Knock back, Weak, Mark, a DoT) or on its own side (Block, Brace, Spikes, a heal, Ward, Rally, Strength), and its mods' (Poisonous,
   * Stunning, Weakening on the front foe hit; Strengthening, Guarded, Leeching on its side). Effects' sizes × fxK (D-0631). A merc's help
   * to an ally never reaches a Spirit merc (D-0556 item 11b); its own (Self Heal, Block, Leeching) is its own. No dodging (point 108).
   */
  function use(t: number, u: Unit): void {
    const enemies: Unit[] = u.side === 'merc' ? livingFoes() : livingMercs();
    if (!enemies.length) return;
    const R = u.rule, [p0, p1] = u.parts, K = u.fxK, has = (m: string): boolean => u.mods.has(m), merc = u.side === 'merc';
    const hits: FightHit[] = [], help: FightHelp[] = [], tags: string[] = quiet || !merc ? [] : [...(u as MercRt).statics];
    // the user's multipliers: on a merc's action as tags, on each of a foe's hits (as the log had them)
    const own0: string[] = [];
    let mult = 1;
    if (!merc) { const c = clock(t); mult *= c; if (c > 1 && !quiet) own0.push(`clock ×${r1(c)}`); }
    const str = live(u.str, t), weak = live(u.weak, t);
    if (str) { mult *= 1 + str; quiet || own0.push(`strength +${pc(str)}`); }
    if (weak) { mult *= 1 - weak; quiet || own0.push(`weak −${pc(weak)}`); }
    const lost = 1 - u.hp / u.maxHp;
    if (R.scale === 'own') mult *= 1 + u.scale * lost;
    if (has('Berserking')) { mult *= 1 + AM.Berserking!.scale! * lost; if (lost > EPS && !quiet) own0.push('Berserking'); }
    u.uses++;
    if (has('Slow Start')) { const k = Math.min(AM['Slow Start']!.max!, AM['Slow Start']!.step! * u.uses); mult *= 1 + k; quiet || own0.push(`Slow Start +${pc(k)}`); }
    if (has('Lumbering')) { const L = AM.Lumbering!, k = Math.max(L.min!, L.start! + L.step! * (u.uses - 1)); mult *= 1 + k; quiet || own0.push(`Lumbering +${pc(k)}`); }
    if (merc) { const pl = placeAt((u as MercRt).m.cls, mercs.filter(up).indexOf(u as MercRt)); if (pl) mult *= 1 + pl; } // D-0583 (D-1103 point 1035): by its place among the living, read at each use
    const crit = chance(rng, u.crit);
    if (crit) mult *= F.critMult;
    if (merc) tags.push(...own0);
    const front = enemies[0]!;
    const reach: [Unit, number][] = R.reach === 'all' ? enemies.map(x => [x, p0]) : R.reach === 'two' ? enemies.slice(0, 2).map(x => [x, p0])
      : R.reach === 'cleave' ? enemies.slice(0, 2).map((x, i) => [x, i ? p1 : p0]) : [[front, p0]];
    if (merc && !quiet && R.reach === 'all') tags.unshift('every foe');
    if (merc && !quiet && R.reach === 'two' && reach.length > 1) tags.unshift('two foes');
    const poison = (has('Poisonous') ? AM.Poisonous!.dot! : 0) + (merc ? 0 : (u as FoeRt).f.poison ?? 0);
    const struckList: Unit[] = [];
    for (const [x, share] of reach) {
      if (x.out || u.out) continue;
      const xLost = 1 - x.hp / x.maxHp;
      const exe = (R.scale === 'target' ? 1 + u.scale * xLost : 1) * (has('Executioner') ? 1 + AM.Executioner!.scale! * xLost : 1);
      const raw = u.hit * share * mult * exe;
      const tg = quiet ? [] : [...(crit ? ['crit'] : []), ...(merc ? [] : own0), ...(R.reach === 'cleave' && x !== front ? ['cleave'] : []), ...(has('Executioner') && xLost > EPS ? ['Executioner'] : [])];
      const h = hurt(u, x, raw, tg, 'hit');
      hits.push(h);
      // the DoTs: the ability's own (its second part's share of the hit) and Poisonous's (its share of this hit), each over P.foes.dotSeconds
      const dot = (R.fx === 'dot' ? u.hit * p1 * mult * exe : 0) + poison * raw;
      if (dot > 0 && !h.down) { x.dots.push({ left: dot, per: dot / P.foes.dotSeconds, ...(merc ? { by: u as MercRt, type: (u as MercRt).m.type } : {}) }); quiet || h.tags.push('DoT'); }
      after(t, x, h);
      if (!x.out) struckList.push(x);
      struck(t, u, x, hits);
    }
    // the effects on the struck: Knock back (its bar back p1 of the user's cooldown), Weak, Mark (for the user's cooldown); the front foe's mods
    const knock = (x: Unit, q: number): void => { x.next = Math.min(x.next + q * u.cd, own(x, t) + x.cd); help.push({ kind: 'push', to: x.id, next: r1(shown(x, x.next)) }); };
    for (const x of struckList) {
      if (x.out || !(R.fxAll || x === front)) continue;
      if (R.fx === 'knock') knock(x, p1 * K);
      if (R.fx === 'weak') x.weak = { until: t + u.cd, k: p1 * K };
      if (R.fx === 'mark') x.mark = { until: t + u.cd, k: p1 * K };
    }
    if (!front.out && struckList.includes(front)) {
      if (has('Stunning')) knock(front, AM.Stunning!.knock! * K);
      if (has('Weakening')) front.weak = { until: t + AM.Weakening!.time! * u.cd, k: AM.Weakening!.weak! * K };
    }
    // the effects on its own side (help rides on its action): a block or heal is "X% of its HPS × its cooldown" (one a use)
    if (!u.out) {
      const side: Unit[] = merc ? livingMercs() : livingFoes();
      const helps = (x: Unit): boolean => !merc || (x as MercRt).m.cls !== 'Spirit'; // D-0556 item 11b: a merc's help never reaches a Spirit merc
      const others = side.filter(x => x !== u && helps(x)), give = p1 * u.hps * u.cd;
      if (R.fx === 'block') { u.block = give; u.blockBy = null; help.push({ kind: 'ward', to: u.id, amount: r1(give) }); }
      if (R.fx === 'ward') { const x = side.find(helps); if (x) { x.block = give; x.blockBy = merc && x !== u ? u as MercRt : null; help.push({ kind: 'ward', to: x.id, amount: r1(give) }); } }
      if (R.fx === 'brace') u.brace = p1 * K;
      if (R.fx === 'spikes') u.spikes = true;
      if (R.fx === 'selfheal') heal(u, u, give, help);
      if (R.fx === 'heal') { const x = side.filter(y => helps(y) && y.hp < y.maxHp - EPS).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if (x) heal(u, x, give, help); }
      if (R.fx === 'rally') for (const x of others) { x.next = Math.max(own(x, t), x.next - p1 * K * u.cd); help.push({ kind: 'rally', to: x.id, next: r1(shown(x, x.next)) }); }
      if (R.fx === 'inspire') for (const x of others) x.str = { until: t + u.cd, k: p1 * K };
      if (R.fx === 'empower' && others[0]) others[0].str = { until: t + u.cd, k: p1 * K }; // "another ally": the front-most other (Claude's, flagged)
      if (has('Strengthening') && others[0]) others[0].str = { until: t + AM.Strengthening!.time! * u.cd, k: AM.Strengthening!.str! * K };
      if (has('Guarded')) u.block += AM.Guarded!.block! * u.hps * u.cd;
      if (has('Leeching')) heal(u, u, AM.Leeching!.heal! * u.hps * u.cd, help);
    }
    if (!quiet) {
      if (merc) {
        const m = (u as MercRt).m;
        events.push({ t: 'act', at: r1(t), unit: u.id, side: 'merc', kind: 'attack', move: m.moveName, cls: m.cls, type: m.type, hits, help, next: r1(tm(u.next)), tags, text: line(t, u.name, m.moveName, hits, help, tags, u.id) });
      } else {
        const move = abilityOf(u.ab).name;
        events.push({ t: 'act', at: r1(t), unit: u.id, side: 'foe', kind: 'attack', move, hits, help, next: r1(u.next), tags: [], text: line(t, u.name, move, hits, help, [], u.id) });
      }
      flush();
    }
  }

  /**
   * R99 (Enemy Mods section 4, points 125, 128): the squad's bomb on a skinned quest, on its own timer in fight time: its first throw opens
   * the fight and breaks every foe's skin; then each throw (every bombEvery s) hits every foe for bombHit in its element, × bombSkin on the
   * broken skin of its element. Credited to its carrier; thrown carrier down or not.
   */
  function throwBomb(t: number, first: boolean): void {
    const fs = livingFoes(), d = bomb!, u = bombBy!, hits: FightHit[] = [];
    if (!fs.length) return;
    if (first) for (const fo of foes) { if (fo.skin) { fo.skin = false; fo.broken = true; } }
    else for (const fo of fs) { if (fo.out) continue; const h = hurtFoe(u, fo, bombHit, quiet ? [] : [d.name], d.type!, 'shot'); hits.push(h); if (h.down) downFoe(t, fo); }
    if (!quiet) {
      events.push({ t: 'act', at: r1(t), unit: u.id, side: 'merc', kind: 'item', move: d.name, cls: u.m.cls, type: d.type!, hits, help: [], next: r1(t + I.bombEvery), tags: [first ? 'breaks every skin' : d.name], text: first ? `${ts(t)} ${u.name} · ${d.name} → every foe's skin breaks` : line(t, u.name, d.name, hits, [], []) });
      flush();
    }
  }

  /** E-0387, D-1109: the damage over time, once a second, both sides: a tick of each DoT a second until paid. */
  function ticks1s(t: number): void {
    for (const x of [...mercs, ...foes] as Unit[]) {
      if (x.out || !x.dots.length) continue;
      let amt = 0, last: FightHit | null = null, downBy: string | undefined; // D-1117: the merc whose DoT tick felled a foe (the run's tally)
      if (x.side === 'merc') {
        const pay = x.dots.reduce((a, d) => a + Math.min(d.left, d.per), 0);
        for (const d of x.dots) d.left -= Math.min(d.left, d.per);
        last = hurtMerc(x as MercRt, pay, ['DoT'], 'tick'); amt = last.amount;
      } else for (const d of x.dots) {
        const pay = Math.min(d.left, d.per);
        d.left -= pay;
        if (x.out) continue;
        last = hurtFoe(d.by, x as FoeRt, pay, ['DoT'], d.type ?? 'Physical', 'tick'); amt += last.amount;
        if (last.down) { downFoe(t, x as FoeRt); if (x.out) { downBy = d.by?.id; break; } last = { ...last, down: false }; } // an Undying foe rises and ticks on
      }
      x.dots = x.dots.filter(d => d.left > EPS);
      quiet || events.push({ t: 'hurt', at: r1(t), unit: x.id, side: x.side, amount: r1(amt), hp: Math.round(x.hp), cause: 'DoT', ...(downBy ? { downBy } : {}), text: `${ts(t)} ${x.name} −${num(amt)} (DoT) (${hpText(x.hp, x.maxHp)}).` });
      if (x.side === 'merc' && last) after(t, x, last);
      flush();
    }
  }

  let outcome: FightOutcome | null = null, t = 0, clocked = false, bombNext = I.bombEvery;
  const ticks = Math.ceil(F.hardStop / dt), perSec = Math.round(1 / dt), clockTick = Math.round(clockAt / dt);
  if (!livingFoes().length) outcome = 'win';
  else if (!livingMercs().length) outcome = 'wipe';
  if (!outcome && bomb) throwBomb(0, true); // R99: the bomb's first throw opens the fight
  // E-0043 r8a (speed only): with no foe regenerating, a tick where no unit acts changes nothing, so the loop jumps to a tick or
  // two before the next one that can (the clock's start, the next second while a DoT runs and the bomb's next throw included)
  const skip = !mods.has('Regenerating');
  const dots = (): boolean => mercs.some(u => !u.out && u.dots.length > 0) || foes.some(u => !u.out && u.dots.length > 0);
  const quietUntil = (k: number): number => {
    let x = bomb ? bombNext : Infinity;
    for (const u of mercs) if (!u.out) x = Math.min(x, tm(u.next));
    for (const fo of foes) if (!fo.out) x = Math.min(x, fo.next);
    let next = Math.max(k + 1, Math.floor((x - EPS) / dt) - 1);
    if (!clocked) next = Math.min(next, Math.max(k + 1, clockTick));
    if (dots()) next = Math.min(next, (Math.floor(k / perSec) + 1) * perSec);
    return Math.min(next, ticks + 1);
  };
  const ended = (): FightOutcome | null => (!livingFoes().length ? 'win' : !livingMercs().length ? 'wipe' : null);
  for (let k = 1; k <= ticks && !outcome; k++) {
    t = k * dt; tNow = t;
    if (!clocked && k >= clockTick) { clocked = true; quiet || events.push({ t: 'clock', at: r1(t), rate: F.clockRate, text: `${ts(t)} The clock: the foes enrage, their hits grow ${Math.round(F.clockRate * 100)}% a second.` }); }
    if (mods.has('Regenerating')) for (const fo of foes) { // R99: each foe heals regen a second by itself
      if (fo.out) continue;
      const h = Math.min(fo.maxHp - fo.hp, regen * dt);
      fo.hp += h; fo.healAcc += h;
      if (k % perSec === 0 && fo.healAcc >= 0.5) {
        quiet || events.push({ t: 'heal', at: r1(t), unit: fo.id, amount: Math.round(fo.healAcc), hp: Math.round(fo.hp), text: `${ts(t)} ${fo.name} regenerates ${Math.round(fo.healAcc)}.` });
        fo.healAcc = 0;
      }
    }
    if (k % perSec === 0) { ticks1s(t); if ((outcome = ended())) break; } // the DoTs, once a second
    // mercs in squad order, then foes: each acts when its one timer is up, and the timer restarts (D-0556 item 2); D-1001: the squad's on its own clock
    const now = mc(t);
    for (const u of mercs) {
      if (u.out || now < u.next - EPS) continue;
      u.next = now + u.cd;
      use(t, u);
      if ((outcome = ended())) break;
    }
    if (outcome) break;
    if (bomb && t >= bombNext - EPS) { // R99: the bomb, every bombEvery s of fight time
      bombNext += I.bombEvery;
      throwBomb(t, false);
      if (!livingFoes().length) { outcome = 'win'; break; }
    }
    for (const fo of foes) {
      if (fo.out || t < fo.next - EPS) continue;
      fo.next += fo.cd;
      use(t, fo);
      if ((outcome = ended())) break;
    }
    if (!outcome && skip) k = quietUntil(k) - 1;
  }
  if (!outcome) { outcome = 'stall'; t = ticks * dt; } // D-0561 item 6: the hard stop, a lost fight
  const stats: FightStat[] = mercs.map(u => ({ id: u.id, dealt: Math.round(u.dealt), taken: Math.round(u.taken), healed: Math.round(u.healed) }));
  const endText = outcome === 'win' ? 'The squad wins' : outcome === 'wipe' ? 'The squad is down' : 'The fight runs too long; the squad pulls back';
  const table = quiet ? '' : `\n${mercs.map(u => `    ${u.name.padEnd(14)} dealt ${String(Math.round(u.dealt)).padStart(5)} · taken ${String(Math.round(u.taken)).padStart(5)} · healed ${String(Math.round(u.healed)).padStart(4)} · HP ${hpText(u.hp, u.maxHp)}${u.downed ? ' (down)' : ''}`).join('\n')}`;
  events.push({ t: 'fightEnd', at: r1(t), outcome, stats, text: `${ts(t)} ${endText}.${table}` });
  return {
    outcome, won: outcome === 'win', seconds: r1(t), events,
    mercs: mercs.map((u, i) => ({ ...stats[i]!, hp: u.downed ? 0 : Math.max(u.out ? 0 : 1, Math.round(u.hp)), downed: u.downed, ...(u.usedNow ? { spent: true } : {}) })),
    skillUse: Object.fromEntries(mercs.map(u => [u.m.id, [u.m.skill]])),
  };
}

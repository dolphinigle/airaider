// engine/fight/sim: the autobattle (D-0556, D-0561; combat.md). One attack and one timer per unit, mercs and foes alike; every
// single-target attack hits the front foe (no queue, no tokens, no random targets). A pure function of its input and the rng
// it is handed: a fixed time step (P.fight.dt), so the same input and rng replay the same fight; cheap enough for a bench of
// thousands. The rules are the toy's (docs/mocks/combat-overhaul/core.js), in the game's numbers. D-1000 to D-1003: the quest mods
// bite by their star (fight/mods.ts), a Melee poison debuffs the foe its carrier hits (its element a second, that foe's mod off while it
// lasts), a Spirit blessing switches its mod off for the whole fight.

import { P } from '../params';
import { chance, float, type RngState } from '../rng';
import { BATTLE_ITEM, typeLabel, type BattleItemDef, type BattleMod, type DamageType } from '../data';
import type { FightEvent, FightHelp, FightHit, FightInput, FightMerc, FightOutcome, FightResult, FightStat, FightUnit, Foe } from '../types';
import { rulesFor, type Rules } from './classes';
import { foeAbility, foeParts, foeRule, type FoeRule } from './foes';
import { modValue } from './mods';

const EPS = 1e-6;

/** The mods on a fighter's attack, read once per fight (D-0294; D-0556: Leech is gone). */
interface ModFlags {
  bonus: number;           // static damage bonus: Potent, the conversion's +8%, Heavy's +65%
  statics: string[];       // the names of those (a tag on every hit they change)
  keen: number; cleave: number;
  focused: boolean; slayer: boolean; accurate: boolean; warded: boolean; wounding: boolean; charging: boolean; slowStart: boolean;
}
// D-0977: `it` the battle item it carries; `itemNext` an attack item's next shot; `spent` its once-a-quest item used (now or before).
// D-1001: `next` and `itemNext` run on the squad's clock (Ambush slows it); `venom` a Venomous foe's poison on it (until, HP a second)
// E-0387: a foe ability's marks on a merc: `weak` deals less, `mark` takes more, each until a time; `dots` the damage over time on it (each a total left, paid in equal ticks once a second)
interface Timed { until: number; k: number }
interface MercRt { m: FightMerc; r: Rules; fl: ModFlags; hp: number; out: boolean; downed: boolean; next: number; ward: number; wardBy: MercRt | null; dealt: number; taken: number; healed: number; it?: BattleItemDef; itemNext: number; spent: boolean; usedNow: boolean; venom: { until: number; dps: number } | null; weak: Timed | null; mark: Timed | null; dots: { left: number; per: number }[] }
// D-1001: `pois` the Melee poisons on it, by item id (until, damage a second, its element and mod, the carrier credited); D-0982: `rose` an Undying foe that rose once
interface Poison { until: number; dps: number; type: DamageType; mod: BattleMod; by: MercRt; name: string }
// E-0387: `rule`/`parts` its ability's; `block` a flat Block off its next hit taken, `brace` a share off it; `str` its Strength (deals more until);
// `spikes` armed by its own hit, spent by the first strike on it; `crit` its Keen chance
interface FoeRt { f: Foe; hp: number; out: boolean; next: number; noHealUntil: number; shield: boolean; healAcc: number; pois: Record<string, Poison>; rose?: boolean; rule: FoeRule; parts: [number, number]; block: number; brace: number; str: Timed | null; spikes: boolean; crit: number }

function modFlags(m: FightMerc): ModFlags {
  const M = P.fight.mods, has = (n: string): boolean => m.mods.some(x => x.mod === n);
  const conv = m.mods.find(x => x.mod === 'to');
  return {
    bonus: (has('Potent') ? M.potent : 0) + (conv ? M.convert : 0) + (has('Heavy') ? M.heavyDmg : 0),
    statics: [has('Potent') ? 'Potent' : '', conv ? `to ${typeLabel(conv.type)}` : '', has('Heavy') ? 'Heavy' : ''].filter(Boolean),
    keen: has('Keen') ? M.keen : 0, cleave: has('Cleaving') ? M.cleaving : 0,
    focused: has('Focused'), slayer: has('Slayer'), accurate: has('Accurate'), warded: has('Warded'), wounding: has('Wounding'),
    charging: has('Charging'), slowStart: has('Slow Start'),
  };
}

const r1 = (x: number): number => Math.round(x * 10) / 10;
/** A shown amount: whole numbers, one decimal below 10 (early foes hit for under 1). */
const num = (x: number): string => (x < 10 ? String(r1(x)) : String(Math.round(x)));
const ts = (t: number): string => `${t.toFixed(1)}s`;
const hpText = (hp: number, max: number): string => `${Math.max(0, Math.round(hp))}/${Math.round(max)}`;

/**
 * Run one fight to its end: one side down (D-0315) or the hard stop (P.fight.hardStop, a lost fight). No input reaches it
 * (D-0730: no Retreat).
 */
export function runFight(input: FightInput, rng: RngState, opts: { quiet?: boolean } = {}): FightResult {
  // quiet (E-0043 r8a): no events, for the odds' sims; the fight itself plays the same
  const F = P.fight, dt = F.dt, events: FightEvent[] = [], quiet = !!opts.quiet;
  // D-1003: a blessing switches its mod off for the whole squad, all quest (its carrier down or not); D-1000, D-1001: each mod's bite by its star
  const I = P.items, blessOff = new Set((input.bless ?? []).map(i => BATTLE_ITEM[i]?.mod).filter(Boolean));
  const mods = new Set(input.mods.filter(x => !blessOff.has(x)));
  const regen = modValue(input, 'Regenerating'), vamp = modValue(input, 'Vampiric'), evCut = modValue(input, 'Evasive cut', 'Evasive'), evEvery = modValue(input, 'Evasive every', 'Evasive');
  const thornsK = modValue(input, 'Thorns'), mirrorK = modValue(input, 'Mirrored'), volatileK = modValue(input, 'Volatile'), etherK = modValue(input, 'Ethereal');
  const venomK = modValue(input, 'Venomous'), resistK = modValue(input, 'Resist');
  // D-1001: Ambush: the squad's timers run at half speed for its first seconds (mc: fight time to the squad's clock; tm: back)
  const ambush = mods.has('Ambush') ? modValue(input, 'Ambush') : 0, sp = F.ambushSpeed;
  const mc = (t: number): number => (t < ambush ? t * sp : t - ambush * (1 - sp));
  const tm = (x: number): number => (x < ambush * sp ? x / sp : x + ambush * (1 - sp));
  // D-0982, D-0990: the nightmare's elite mod, at its full or softened strength (P.items.elite [full, softened])
  const elite = input.elite ? I.elite[input.elite]![input.soft ? 1 : 0]! : 0;
  const ironclad = input.elite === 'Ironclad' ? 1 - elite : 1, frenzy = input.elite === 'Frenzied' ? elite : 1, herc = input.elite === 'Herculean' ? elite : 1;
  const mercs: MercRt[] = input.mercs.map(m => {
    const it = m.item ? BATTLE_ITEM[m.item] : undefined;
    return {
      m, r: rulesFor(m), fl: modFlags(m), hp: Math.min(m.hp, m.maxHp), out: m.hp <= 0, downed: false,
      next: m.cooldown * F.opening, // a merc's first attack comes after its cooldown × P.fight.opening (D-0575: two thirds)
      ward: 0, wardBy: null, dealt: 0, taken: 0, healed: 0,
      ...(it ? { it } : {}), itemNext: I.itemCd * F.opening, spent: !!m.spent, usedNow: false, venom: null, weak: null, mark: null, dots: [], // D-0983: an attack item's first shot after its cd × the opening
    };
  });
  const shoots = (u: MercRt): boolean => !!u.it && (u.it.effect === 'bomb' || u.it.effect === 'explosion' || u.it.effect === 'arcana');
  // combat.md Open details "Form" (E-0043 r8b): the foes' form this fight, a factor on every foe hit, log-uniform
  const form = Math.exp(F.formSpread * Math.sqrt(3) * (2 * float(rng) - 1));
  // D-0315: each foe's first timer starts at a random offset, so its first hit lands within its timer × P.fight.opening, then on its timer
  // D-0982: Frenzied foes attack on a shorter timer, Herculean ones hit harder
  const foes: FoeRt[] = input.foes.map(f => {
    const g = form === 1 && frenzy === 1 && herc === 1 ? f : { ...f, hit: f.hit * form * herc, timer: f.timer / frenzy };
    return { f: g, hp: f.hp, out: f.hp <= 0, next: g.timer * F.opening * (1 - float(rng)), noHealUntil: 0, shield: mods.has('Evasive'), healAcc: 0, pois: {},
      rule: foeRule(f), parts: foeParts(f), block: 0, brace: 0, str: null, spikes: false, crit: f.mods?.includes('Keen') ? P.foes.abilityMods.Keen!.crit! : 0 };
  });
  // E-0387 section 3: a foe's HPS (its heals' and blocks' unit): 100 HPS = the squad's mean merc damage a second (the mercs who start the fight; Claude's reading, flagged)
  const startMercs = input.mercs.filter(m => m.hp > 0), hps = startMercs.length ? startMercs.reduce((a, m) => a + m.hit / m.cooldown, 0) / startMercs.length : 0;
  const AM = P.foes.abilityMods, live = (x: Timed | null, t: number): number => (x && x.until > t + EPS ? x.k : 0);
  const lone = foes.length === 1; // Focused counts only in fights that started with one foe
  const boss = input.foes.some(f => f.boss), clockAt = boss ? F.clockBoss : F.clockAt;
  const up = (x: { out: boolean }): boolean => !x.out;
  const livingFoes = (): FoeRt[] => foes.filter(up);
  const livingMercs = (): MercRt[] => mercs.filter(up);
  const foeById = (id: string): FoeRt | undefined => foes.find(x => x.f.id === id);
  const clock = (t: number): number => 1 + Math.max(0, t - clockAt) * F.clockRate; // D-0561 item 6

  if (!quiet) {
    const units: FightUnit[] = [
      ...mercs.map((u): FightUnit => ({ id: u.m.id, name: u.m.name, side: 'merc', hp: Math.round(u.hp), maxHp: u.m.maxHp, cooldown: r1(u.m.cooldown), first: r1(tm(u.next)), cls: u.m.cls, move: u.m.move, moveName: u.m.moveName, type: u.m.type })),
      ...foes.map((x): FightUnit => ({ id: x.f.id, name: x.f.name, side: 'foe', hp: Math.round(x.hp), maxHp: x.f.maxHp, cooldown: x.f.timer, first: r1(x.next), boss: x.f.boss })),
    ];
    events.push({ t: 'fightStart', at: 0, units, clockAt, text: `The fight starts: ${mercs.map(u => u.m.name).join(', ')} against ${foes.map(x => x.f.name).join(', ')}. The clock starts at ${clockAt}s.` });
  }

  /** D-1001: a Melee poison on this foe switches `mod` off while it lasts. */
  const offOn = (fo: FoeRt, mod: BattleMod, t: number): boolean => Object.values(fo.pois).some(p => p.mod === mod && p.until > t + EPS);
  // D-0295, D-1000: Weak a flat x2, Resist by its star; D-1001: Ethereal cuts physical damage (not while Soulbane Poison is on the foe); null: a foe's hit (untyped)
  const typeMult = (type: DamageType | null, fo?: FoeRt, t = 0): number =>
    !type ? 1 : (type === input.weak ? F.typeWeak : type === input.resist ? resistK : 1) * (type === 'Physical' && mods.has('Ethereal') && !(fo && offOn(fo, 'Ethereal', t)) ? 1 - etherK : 1);
  const typeTag = (type: DamageType | null): string => {
    const k = type === input.weak ? F.typeWeak : type === input.resist ? resistK : 1;
    return !type || k === 1 ? '' : k > 1 ? `weak to ${typeLabel(type)}` : `resists ${typeLabel(type)}`;
  };

  // a unit's fall: out at once, its 'down' event held until the action that felled it is logged (flush)
  const downs: FightEvent[] = [];
  function downFoe(t: number, fo: FoeRt): void {
    // D-0982: an Undying foe rises once, at its share of max HP (softened: P.items.elite)
    if (input.elite === 'Undying' && !fo.rose) {
      fo.rose = true; fo.hp = Math.max(1, fo.f.maxHp * elite);
      quiet || downs.push({ t: 'heal', at: r1(t), unit: fo.f.id, amount: Math.round(fo.hp), hp: Math.round(fo.hp), text: `${ts(t)} ${fo.f.name} rises again (Undying).` });
      return;
    }
    fo.out = true; fo.hp = 0;
    quiet || downs.push({ t: 'down', at: r1(t), unit: fo.f.id, side: 'foe', text: `${ts(t)} ${fo.f.name} falls.` });
    // D-1001: a Volatile foe bursts on the front merc as it dies, a share of its max HP (not while Numbing Poison is on it)
    if (mods.has('Volatile') && !offOn(fo, 'Volatile', t)) {
      const u = mercs.find(up);
      if (u) {
        const h = hurtMerc(u, volatileK * fo.f.maxHp * u.m.damageTaken, ['burst'], false);
        quiet || downs.push({ t: 'hurt', at: r1(t), unit: u.m.id, side: 'merc', amount: h.amount, hp: h.hp, cause: 'Volatile', text: `${ts(t)} ${fo.f.name} bursts (Volatile): ${u.m.name} −${num(h.amount)} (${hpText(h.hp, u.m.maxHp)}).` });
        if (h.down) downMerc(t, u); else draught(t, u);
      }
    }
  }
  function downMerc(t: number, u: MercRt): void { // D-0305: 0 HP is out of the fight (the quest adds the injury)
    // the artifact (Smelling salts): once a quest, it stands up at its share of max HP and takes no injury
    if (u.it?.effect === 'salts' && !u.spent) {
      u.spent = true; u.usedNow = true; u.hp = u.m.maxHp * P.items.saltsHp;
      quiet || downs.push({ t: 'heal', at: r1(t), unit: u.m.id, amount: Math.round(u.hp), hp: Math.round(u.hp), text: `${ts(t)} ${u.m.name} gets up (Smelling salts): ${hpText(u.hp, u.m.maxHp)}.` });
      return;
    }
    u.hp = 0; u.out = true; u.downed = true;
    quiet || downs.push({ t: 'down', at: r1(t), unit: u.m.id, side: 'merc', text: `${ts(t)} ${u.m.name} is down.` });
  }
  /** D-0982: the Healing draught: once a quest, a carrier hurt below its line heals its share of max HP. */
  function draught(t: number, u: MercRt): void {
    if (u.it?.effect !== 'draught' || u.spent || u.out || u.hp >= u.m.maxHp * P.items.draughtBelow) return;
    const h = Math.min(u.m.maxHp - u.hp, u.m.maxHp * P.items.draughtHeal);
    u.spent = true; u.usedNow = true; u.hp += h;
    quiet || downs.push({ t: 'heal', at: r1(t), unit: u.m.id, amount: Math.round(h), hp: Math.round(u.hp), text: `${ts(t)} ${u.m.name} drinks a Healing draught: +${num(h)} (${hpText(u.hp, u.m.maxHp)}).` });
  }
  const flush = (): void => { if (downs.length) { events.push(...downs); downs.length = 0; } };

  /**
   * Damage to a foe: its type, then Evasive's cut on the next hit (a sure hit ignores it and leaves the shield up; a splash
   * never meets it). Overkill is not counted. Returns the hit for the event.
   */
  function hurtFoe(t: number, u: MercRt, fo: FoeRt, raw: number, sure: boolean, tags: string[], splash = false, type: DamageType = u.m.type): FightHit {
    let dmg = raw * typeMult(type, fo, t) * ironclad; // D-0982: Ironclad foes take less
    if (!quiet) {
      const tt = typeTag(type); if (tt) tags.push(tt);
      if (type === 'Physical' && mods.has('Ethereal') && !offOn(fo, 'Ethereal', t)) tags.push(`ethereal −${Math.round(etherK * 100)}%`);
      if (ironclad < 1) tags.push(`ironclad −${Math.round((1 - ironclad) * 100)}%`);
    }
    // D-1000: Evasive's cut by its star; D-1001: no shield while Paralytic Poison is on the foe; item shots and splashes never meet it
    if (fo.shield && !splash && !offOn(fo, 'Evasive', t)) {
      if (!sure) { dmg *= 1 - evCut; fo.shield = false; quiet || tags.push(`evasive −${Math.round(evCut * 100)}%`); }
      else if (u.fl.accurate && !u.r.sure && !quiet) tags.push('Accurate');
    }
    // E-0387: Resistant takes its share of every hit; a Brace, then a Block, come off the next hit taken (damage cuts multiply, then the flat block)
    dmg *= fo.f.taken ?? 1;
    if (fo.brace > 0) { dmg *= 1 - fo.brace; quiet || tags.push(`brace −${Math.round(fo.brace * 100)}%`); fo.brace = 0; }
    if (fo.block > 0) { const b = Math.min(dmg, fo.block); dmg -= b; fo.block = 0; quiet || tags.push(`block −${num(b)}`); }
    dmg = Math.min(dmg, fo.hp);
    fo.hp -= dmg; u.dealt += dmg;
    const down = fo.hp <= EPS;
    if (down) fo.hp = 0;
    return { to: fo.f.id, amount: r1(dmg), hp: Math.round(fo.hp), tags, ...(down ? { down: true } : {}) };
  }

  /** Damage to a merc (a foe's hit or Thorns): already cut by its damage taken. A ward soaks a foe's hit first (D-0556 item 13a). */
  function hurtMerc(u: MercRt, dmg: number, tags: string[], warded: boolean): FightHit {
    if (warded && u.ward > 0) {
      const w = Math.min(dmg, u.ward);
      dmg -= w; u.ward = 0;
      if (u.wardBy) u.wardBy.healed += w;
      quiet || tags.push(`ward −${num(w)}`);
    }
    dmg = Math.min(dmg, u.hp);
    u.hp -= dmg; u.taken += dmg;
    const down = u.hp <= EPS;
    if (down) u.hp = 0;
    return { to: u.m.id, amount: r1(dmg), hp: Math.round(u.hp), tags, ...(down ? { down: true } : {}) };
  }

  /**
   * Thorns and Mirrored (D-0295, D-0315; D-1001: by star): a Melee or Ranged hit on a Thorns foe, a Magic or Spirit hit on a Mirrored
   * one, hurts its attacker a share of the foe's hit; Warded takes none; Corrosive Poison on the foe stops its thorns. Item shots never reach here.
   */
  function thorns(t: number, u: MercRt, fo: FoeRt, hits: FightHit[], actTags: string[]): void {
    if (u.out) return;
    // E-0387: Spikes: once a cooldown (armed by its own hit), struck, it deals its share of its hit back to the striker
    if (fo.spikes && !fo.out) {
      fo.spikes = false;
      const h = hurtMerc(u, fo.parts[1] * fo.f.hit * clock(t) * u.m.damageTaken, ['thorns', 'spikes'], false);
      hits.push(h);
      if (h.down) { downMerc(t, u); return; } else draught(t, u);
    }
    const phys = u.m.cls === 'Melee' || u.m.cls === 'Ranged', mod = phys ? 'Thorns' : 'Mirrored';
    if (!mods.has(mod) || (phys && offOn(fo, 'Thorns', t))) return;
    if (u.fl.warded) { if (!actTags.includes('Warded')) actTags.push('Warded'); return; }
    const h = hurtMerc(u, (phys ? thornsK : mirrorK) * fo.f.hit * clock(t) * u.m.damageTaken, ['thorns'], false);
    hits.push(h);
    if (h.down) downMerc(t, u); else draught(t, u);
  }

  /** The text line of one action (D-0556 item 8: one line an action, a reason tag where a rule fired). */
  function line(t: number, who: string, move: string, hits: FightHit[], help: FightHelp[], tags: string[]): string {
    const name = (id: string): string => mercs.find(x => x.m.id === id)?.m.name ?? foeById(id)?.f.name ?? id;
    const max = (id: string): number => mercs.find(x => x.m.id === id)?.m.maxHp ?? foeById(id)?.f.maxHp ?? 0;
    const parts = hits.map(h => `${h.tags.includes('thorns') ? 'thorns → ' : ''}${name(h.to)} ${h.dodged ? 'dodges' : `−${num(h.amount)}`}${h.tags.filter(x => x !== 'thorns').length ? ` [${h.tags.filter(x => x !== 'thorns').join(', ')}]` : ''} (${hpText(h.hp, max(h.to))})${h.down ? ' DOWN' : ''}`);
    const helps = help.map(h => h.kind === 'heal' ? `heals ${name(h.to)} +${num(h.amount)} (${hpText(h.hp, max(h.to))})` : h.kind === 'ward' ? `wards ${name(h.to)} (${num(h.amount)})` : h.kind === 'push' ? `pushes ${name(h.to)}'s bar back` : `rallies ${name(h.to)}`);
    return `${ts(t)} ${who} · ${move} → ${[...parts, ...helps].join(', ')}${tags.length ? ` {${tags.join(', ')}}` : ''}`;
  }

  /** One merc attack (D-0556, the toy's act): its hit on its target(s), then its move's help. A counter is a share of it, with no help. */
  function act(t: number, u: MercRt, counter: { share: number; at: FoeRt } | null = null): void {
    const fs = livingFoes();
    if (!fs.length) return;
    const R = u.r, fl = u.fl, M = F.mods, hits: FightHit[] = [], help: FightHelp[] = [], tags: string[] = quiet ? [] : [...fl.statics];
    // D-0583: the class's place passive, read at each attack (the front is the first living merc; counters and cleaves follow the hit)
    let hit = u.m.hit * (R.front ? 1 + (mercs.find(up) === u ? R.front : -R.front) : 1);
    if (R.rage && !counter) { hit *= 1 + R.rage * (1 - u.hp / u.m.maxHp); if (!quiet && u.hp < u.m.maxHp - EPS) tags.push('furious'); }
    let mult = 1 + fl.bonus;
    const pois = u.it?.effect === 'poison' ? u.it : undefined; // D-1001: the carrier's hits poison the foe they land on
    if (fl.charging && t < M.chargeSeconds) { mult += M.charging; tags.push('Charging'); }
    if (fl.slowStart) { mult += t < M.chargeSeconds ? -M.slowStart : M.slowStart; tags.push('Slow Start'); }
    if (fl.focused && lone) { mult += M.focused; tags.push('Focused'); }
    const crit = !counter && chance(rng, u.m.crit + fl.keen);
    if (crit && fl.keen) tags.push('Keen');
    const sure = !!R.sure || fl.accurate;
    const base = hit * (counter ? counter.share : 1) * (crit ? F.critMult : 1) * (1 - live(u.weak, t)); // E-0387: Weak (a foe's Weaken) deals less
    if (live(u.weak, t) && !quiet) tags.push(`weak −${Math.round(live(u.weak, t) * 100)}%`);
    const strike = (fo: FoeRt, raw: number, extra: string[], splash = false): FightHit => {
      const slay = fl.slayer && fo.f.boss ? M.slayer : 0;
      if (slay) extra.push('Slayer');
      // D-1001: a poisoned foe's mod is off from this hit on (Paralytic: this hit is not dodged)
      if (pois && !fo.out) fo.pois[pois.id] = { until: t + I.poisonSeconds, dps: I.poisonDps * u.m.hit, type: pois.type!, mod: pois.mod!, by: u, name: pois.name };
      const h = hurtFoe(t, u, fo, raw * (mult + slay), sure, quiet ? extra : [...(crit ? ['crit'] : []), ...extra, ...(pois ? [pois.name] : [])], splash);
      if (h.down) downFoe(t, fo);
      return h;
    };
    // the targets: a counter the foe that hit it; every foe (Magic); the front two (Double Shot); the weakest (Finishing Shot); else the front foe
    const first = counter ? counter.at : R.weakest ? fs.slice().sort((a, b) => a.hp - b.hp)[0]! : fs[0]!;
    const targets = counter ? [first] : R.all ? fs : R.two ? fs.slice(0, 2) : [first];
    if (!counter && R.all) tags.unshift('every foe');
    if (!counter && R.two && targets.length > 1) tags.unshift('two foes');
    if (!counter && R.weakest && first !== fs[0]) tags.unshift('weakest');
    for (const fo of targets) {
      if (fo.out) continue;
      hits.push(strike(fo, base, []));
      if (!counter && R.push && !fo.out) { fo.next = Math.min(fo.next + R.push, t + fo.f.timer); help.push({ kind: 'push', to: fo.f.id, next: r1(fo.next) }); }
      if (!counter && R.noHeal && !fo.out) fo.noHealUntil = Math.max(fo.noHealUntil, t + R.noHeal);
      if (fl.wounding && !fo.out) { fo.noHealUntil = Math.max(fo.noHealUntil, t + F.noHealSeconds); if (!tags.includes('Wounding')) tags.push('Wounding'); }
      thorns(t, u, fo, hits, tags);
      if (u.out) break;
    }
    if (!counter && R.noHeal) tags.push('no heal');
    // Cleaving Strike: the next foe after the first takes a share of the hit (it touches: Thorns)
    if (!counter && R.cleave && !u.out) {
      const nx = livingFoes().find(f => f !== first);
      if (nx) { hits.push(strike(nx, base * R.cleave, ['cleave'])); thorns(t, u, nx, hits, tags); }
    }
    // the Cleaving mod (D-0294): 10% of the hit to every foe the attack did not hit; it meets neither Evasive nor Thorns
    if (fl.cleave && !u.out) for (const o of livingFoes()) if (!hits.some(h => h.to === o.f.id)) hits.push(strike(o, base * fl.cleave, ['Cleaving'], true));
    // Spirit's help rides on its hit (D-0556 item 11a): no heal without an attack, and a Spirit merc is never the one helped (11b)
    if (!counter && !u.out) {
      const helpable = (x: MercRt): boolean => !x.out && x.m.cls !== 'Spirit';
      const give = (x: MercRt, amt: number): void => {
        const h = Math.min(amt, x.m.maxHp - x.hp);
        if (h <= 0.01) return;
        x.hp += h; u.healed += h;
        help.push({ kind: 'heal', to: x.m.id, amount: r1(h), hp: Math.round(x.hp) });
      };
      if (R.heal) { const x = mercs.filter(x => helpable(x) && x.hp < x.m.maxHp - EPS).sort((a, b) => a.hp / a.m.maxHp - b.hp / b.m.maxHp)[0]; if (x) give(x, hit * R.heal); }
      if (R.regrow) for (const x of mercs) if (helpable(x) && x.hp < x.m.maxHp - EPS) give(x, hit * R.regrow);
      if (R.ward) { const x = mercs.find(helpable); if (x) { x.ward = hit * R.ward; x.wardBy = u; help.push({ kind: 'ward', to: x.m.id, amount: r1(x.ward) }); } }
      if (R.rally) for (const x of mercs) if (x !== u && helpable(x)) { x.next = Math.max(mc(t), x.next - R.rally * x.m.cooldown); help.push({ kind: 'rally', to: x.m.id, next: r1(tm(x.next)) }); }
    }
    if (!quiet) {
      const move = counter ? `${u.m.moveName} (counter)` : u.m.moveName;
      events.push({ t: 'act', at: r1(t), unit: u.m.id, side: 'merc', kind: counter ? 'counter' : 'attack', move: u.m.moveName, cls: u.m.cls, type: u.m.type, hits, help, next: r1(tm(u.next)), tags, text: line(t, u.m.name, move, hits, help, tags) });
      flush();
    }
  }

  /** E-0387: a foe heals another foe (or itself) `amt`, capped at its max HP; the heal rides on its action as help. */
  function foeHeal(x: FoeRt, amt: number, help: FightHelp[]): void {
    const h = Math.min(amt, x.f.maxHp - x.hp);
    if (h <= 0.01 || x.out) return;
    x.hp += h;
    help.push({ kind: 'heal', to: x.f.id, amount: r1(h), hp: Math.round(x.hp) });
  }
  /**
   * D-0315, E-0387 (Foe Archetypes section 5, the build spec section 3): a foe's one timed action, its ability: the damage part on its reach
   * (the front merc; the front and the next; the front two; every merc), × its Strength, Berserk or Execute, a Keen crit, the clock; each
   * target's damage taken (Tough, Guarded), its Mark; a ward soaks it. Then the ability's effect (Knock back, Weak, Mark, Block, Brace, Spikes,
   * a heal, Ward, Rally, Strength, a DoT), its ability mods (Guarded, Leeching, Poisonous) and a starred Poisonous. No dodging (point 108).
   */
  function attack(t: number, fo: FoeRt): void {
    const front = mercs.find(up);
    if (!front) return;
    const R = fo.rule, [p0, p1] = fo.parts, c = clock(t), tags: string[] = [], help: FightHelp[] = [], hits: FightHit[] = [], now = mc(t);
    if (c > 1 && !quiet) tags.push(`clock ×${r1(c)}`);
    const strength = live(fo.str, t), crit = chance(rng, fo.crit);
    if (strength && !quiet) tags.push(`strength +${Math.round(strength * 100)}%`);
    if (crit && !quiet) tags.push('crit');
    const ab = foeAbility(fo.f), scale = ab.scale ?? 0;
    let mult = c * (1 + strength) * (crit ? F.critMult : 1);
    if (R.scale === 'own') mult *= 1 + scale * (1 - fo.hp / fo.f.maxHp);
    const alive = livingMercs();
    const reach: [MercRt, number][] = R.reach === 'all' ? alive.map(u => [u, p0]) : R.reach === 'two' ? alive.slice(0, 2).map(u => [u, p0])
      : R.reach === 'cleave' ? alive.slice(0, 2).map((u, i) => [u, i ? p1 : p0]) : [[front, p0]];
    const poison = (fo.f.mods?.includes('Poisonous') ? AM.Poisonous!.dot! : 0) + (fo.f.poison ?? 0);
    let drank = 0;
    for (const [u, share] of reach) {
      if (u.out) continue;
      const exe = R.scale === 'target' ? 1 + scale * (1 - u.hp / u.m.maxHp) : 1, mk = live(u.mark, t);
      const raw = fo.f.hit * share * mult * exe * u.m.damageTaken * (1 + mk), tg: string[] = quiet ? [] : [...tags];
      if (!quiet && u.m.damageTaken < 1 - EPS) tg.push(u.r.tough ? `tough −${Math.round((1 - u.m.damageTaken) * 100)}%` : `guarded −${Math.round((1 - u.m.damageTaken) * 100)}%`);
      if (!quiet && mk) tg.push(`marked +${Math.round(mk * 100)}%`);
      const h = hurtMerc(u, raw, tg, true);
      hits.push(h);
      // the DoTs: the ability's own (the second part's share of the hit), the Poisonous mod's and a starred Poisonous's, each over P.foes.dotSeconds
      const dot = (R.fx === 'dot' ? (fo.f.hit * p1 * mult * u.m.damageTaken * (1 + mk)) : 0) + poison * raw;
      if (dot > 0 && !u.out && !h.down) { u.dots.push({ left: dot, per: dot / P.foes.dotSeconds }); quiet || h.tags.push('DoT'); }
      // D-1001: Venomous: a hit on the front merc poisons it (Purifying incense removes the mod); Vampiric: the foe drinks a share of its damage
      if (u === front && mods.has('Venomous') && !u.out) { u.venom = { until: t + F.venomSeconds, dps: venomK * u.m.maxHp }; if (!quiet) h.tags.push('venom'); }
      if (h.amount > 0 && mods.has('Vampiric') && !offOn(fo, 'Vampiric', t)) drank += vamp * h.amount;
      // the debuffs on the hit merc(s): Knock back (its bar back p1 of the foe's cooldown), Weak, Mark (for the foe's cooldown)
      if (!u.out && (R.fxAll || u === front)) {
        if (R.fx === 'knock') { u.next = Math.min(u.next + p1 * fo.f.timer, now + u.m.cooldown); help.push({ kind: 'push', to: u.m.id, next: r1(tm(u.next)) }); }
        if (R.fx === 'weak') u.weak = { until: t + fo.f.timer, k: p1 };
        if (R.fx === 'mark') u.mark = { until: t + fo.f.timer, k: p1 };
      }
      if (h.down) downMerc(t, u); else draught(t, u);
    }
    if (drank > 0) { drank = Math.min(fo.f.maxHp - fo.hp, drank); fo.hp += drank; }
    // the effects on its own side (help rides on its action, as the mercs' Spirit help)
    const others = livingFoes().filter(x => x !== fo), give = p1 * hps * fo.f.timer; // "X%" of its HPS, × its cooldown (one heal or block a hit)
    if (R.fx === 'block') { fo.block = give; help.push({ kind: 'ward', to: fo.f.id, amount: r1(give) }); }
    if (R.fx === 'ward') { const x = livingFoes()[0]!; x.block = give; help.push({ kind: 'ward', to: x.f.id, amount: r1(give) }); }
    if (R.fx === 'brace') fo.brace = p1;
    if (R.fx === 'spikes') fo.spikes = true;
    if (R.fx === 'selfheal') foeHeal(fo, give, help);
    if (R.fx === 'heal') { const x = livingFoes().filter(y => y.hp < y.f.maxHp - EPS).sort((a, b) => a.hp / a.f.maxHp - b.hp / b.f.maxHp)[0]; if (x) foeHeal(x, give, help); }
    if (R.fx === 'rally') for (const x of others) { x.next = Math.max(t, x.next - p1 * fo.f.timer); help.push({ kind: 'rally', to: x.f.id, next: r1(x.next) }); }
    if (R.fx === 'inspire') for (const x of others) x.str = { until: t + fo.f.timer, k: p1 };
    if (R.fx === 'empower' && others[0]) others[0].str = { until: t + fo.f.timer, k: p1 }; // "another ally": the front-most other (Claude's, flagged)
    // its ability mods: Guarded (a Block on its own next hit), Leeching (heals itself)
    if (fo.f.mods?.includes('Guarded')) fo.block += AM.Guarded!.block! * hps * fo.f.timer;
    if (fo.f.mods?.includes('Leeching')) foeHeal(fo, AM.Leeching!.heal! * hps * fo.f.timer, help);
    if (!quiet) {
      const move = ab.name;
      events.push({ t: 'act', at: r1(t), unit: fo.f.id, side: 'foe', kind: 'attack', move, hits, help, next: r1(fo.next + fo.f.timer), tags: [], text: line(t, fo.f.name, move, hits, help, []) });
      if (drank >= 0.5) events.push({ t: 'heal', at: r1(t), unit: fo.f.id, amount: Math.round(drank), hp: Math.round(fo.hp), text: `${ts(t)} ${fo.f.name} drinks ${Math.round(drank)} (Vampiric).` });
      flush();
    }
    // Counter Strike (D-0556 item 13a): struck, it strikes back at the foe that hit it, a share of its hit
    if (!front.out && !fo.out && front.r.counter && hits.some(h => h.to === front.m.id)) act(t, front, { share: front.r.counter, at: fo });
  }

  /** D-0977, D-0983: an attack item's shot on its own timer, from its carrier's damage a second (a Bomb in its element, a Scroll in the caster's). */
  function shoot(t: number, u: MercRt): void {
    const fs = livingFoes(), it = u.it!;
    if (!fs.length) return;
    const dps = u.m.hit / u.m.cooldown, I = P.items, hits: FightHit[] = [];
    const type = it.effect === 'bomb' ? it.type! : u.m.type;
    const targets = it.effect === 'arcana' ? [fs.slice().sort((a, b) => b.hp - a.hp)[0]!] : fs;
    const raw = dps * I.itemCd * (it.effect === 'bomb' ? I.bombPerFoe : it.effect === 'explosion' ? I.explosionPerFoe : I.arcana);
    for (const fo of targets) { if (fo.out) continue; const h = hurtFoe(t, u, fo, raw, true, [], true, type); hits.push(h); if (h.down) downFoe(t, fo); }
    if (!quiet) {
      events.push({ t: 'act', at: r1(t), unit: u.m.id, side: 'merc', kind: 'item', move: it.name, cls: u.m.cls, type, hits, help: [], next: r1(tm(u.next)), tags: [it.name], text: line(t, u.m.name, it.name, hits, [], []) });
      flush();
    }
  }

  /** D-1001: the damage over time, once a second: each Melee poison on a foe (its element, credited to its carrier) and each Venomous poison on a merc. */
  function ticks1s(t: number): void {
    for (const fo of foes) {
      if (fo.out) continue;
      const on = Object.entries(fo.pois).filter(([, p]) => p.until > t + EPS);
      if (!on.length) continue;
      let sum = 0;
      for (const [, p] of on) { const d = Math.min(fo.hp, p.dps * typeMult(p.type, fo, t) * ironclad * (fo.f.taken ?? 1)); fo.hp -= d; p.by.dealt += d; sum += d; }
      const down = fo.hp <= EPS;
      if (down) fo.hp = 0;
      quiet || events.push({ t: 'hurt', at: r1(t), unit: fo.f.id, side: 'foe', amount: r1(sum), hp: Math.round(fo.hp), cause: on.map(([, p]) => p.name).join(', '), text: `${ts(t)} ${fo.f.name} −${num(sum)} (${on.map(([, p]) => p.name).join(', ')}) (${hpText(fo.hp, fo.f.maxHp)}).` });
      if (down) downFoe(t, fo);
      flush();
    }
    for (const u of mercs) { // E-0387: the foes' DoTs, a tick of each a second until paid
      if (u.out || !u.dots.length) continue;
      const amt = u.dots.reduce((a, d) => a + Math.min(d.left, d.per), 0);
      for (const d of u.dots) d.left -= Math.min(d.left, d.per);
      u.dots = u.dots.filter(d => d.left > EPS);
      const h = hurtMerc(u, amt, ['DoT'], false);
      quiet || events.push({ t: 'hurt', at: r1(t), unit: u.m.id, side: 'merc', amount: h.amount, hp: h.hp, cause: 'DoT', text: `${ts(t)} ${u.m.name} −${num(h.amount)} (DoT) (${hpText(h.hp, u.m.maxHp)}).` });
      if (h.down) downMerc(t, u); else draught(t, u);
      flush();
    }
    for (const u of mercs) {
      if (u.out || !u.venom || u.venom.until <= t + EPS) continue;
      const h = hurtMerc(u, u.venom.dps, ['venom'], false);
      quiet || events.push({ t: 'hurt', at: r1(t), unit: u.m.id, side: 'merc', amount: h.amount, hp: h.hp, cause: 'Venomous', text: `${ts(t)} ${u.m.name} −${num(h.amount)} (Venomous) (${hpText(h.hp, u.m.maxHp)}).` });
      if (h.down) downMerc(t, u); else draught(t, u);
      flush();
    }
  }

  let outcome: FightOutcome | null = null, t = 0, clocked = false;
  const ticks = Math.ceil(F.hardStop / dt), perSec = Math.round(1 / dt), renew = Math.max(1, Math.round(evEvery / dt)), clockTick = Math.round(clockAt / dt);
  if (!livingFoes().length) outcome = 'win';
  else if (!livingMercs().length) outcome = 'wipe';
  // E-0043 r8a (speed only): with no foe regenerating, a tick where no unit acts changes nothing, so the loop jumps to a tick or
  // two before the next one that can (Evasive's renewal, the clock's start and, D-1001, the next second while a poison runs, included)
  const skip = !mods.has('Regenerating');
  const dots = (k: number): boolean => foes.some(fo => !fo.out && Object.values(fo.pois).some(p => p.until > k * dt + EPS)) || mercs.some(u => !u.out && ((!!u.venom && u.venom.until > k * dt + EPS) || u.dots.length > 0));
  const quietUntil = (k: number): number => {
    let x = Infinity;
    for (const u of mercs) if (!u.out) x = Math.min(x, tm(u.next), shoots(u) ? tm(u.itemNext) : Infinity);
    for (const fo of foes) if (!fo.out) x = Math.min(x, fo.next);
    let next = Math.max(k + 1, Math.floor((x - EPS) / dt) - 1);
    if (mods.has('Evasive')) next = Math.min(next, (Math.floor(k / renew) + 1) * renew);
    if (!clocked) next = Math.min(next, Math.max(k + 1, clockTick));
    if (dots(k)) next = Math.min(next, (Math.floor(k / perSec) + 1) * perSec);
    return Math.min(next, ticks + 1);
  };
  for (let k = 1; k <= ticks && !outcome; k++) {
    t = k * dt;
    if (!clocked && k >= clockTick) { clocked = true; quiet || events.push({ t: 'clock', at: r1(t), rate: F.clockRate, text: `${ts(t)} The clock: the foes enrage, their hits grow ${Math.round(F.clockRate * 100)}% a second.` }); }
    if (mods.has('Evasive') && k % renew === 0) for (const fo of foes) if (!fo.out && !offOn(fo, 'Evasive', t)) fo.shield = true; // D-1000: renewed by its star (not under Paralytic Poison)
    if (mods.has('Regenerating')) for (const fo of foes) { // foes heal over time (D-1000: by star), none under no-heal (D-0294, D-0315)
      if (fo.out || fo.noHealUntil > t + EPS) continue;
      const heal = Math.min(fo.f.maxHp - fo.hp, regen * fo.f.maxHp * dt);
      fo.hp += heal; fo.healAcc += heal;
      if (k % perSec === 0 && fo.healAcc >= 0.5) {
        quiet || events.push({ t: 'heal', at: r1(t), unit: fo.f.id, amount: Math.round(fo.healAcc), hp: Math.round(fo.hp), text: `${ts(t)} ${fo.f.name} regenerates ${Math.round(fo.healAcc)}.` });
        fo.healAcc = 0;
      }
    }
    if (k % perSec === 0) { // D-1001: the poisons, once a second
      ticks1s(t);
      if (!livingFoes().length) { outcome = 'win'; break; }
      if (!livingMercs().length) { outcome = 'wipe'; break; }
    }
    // mercs in squad order, then foes: each acts when its one timer is up, and the timer restarts (D-0556 item 2); D-1001: the squad's on its own clock
    const now = mc(t);
    for (const u of mercs) {
      if (u.out || now < u.next - EPS) continue;
      u.next = now + u.m.cooldown;
      act(t, u);
      if (!livingFoes().length) { outcome = 'win'; break; }
      if (!livingMercs().length) { outcome = 'wipe'; break; }
    }
    if (outcome) break;
    for (const u of mercs) { // D-0977: the attack items, each on its own timer ("the one time rule ... should depend on the items")
      if (u.out || !shoots(u) || now < u.itemNext - EPS) continue;
      u.itemNext = now + P.items.itemCd;
      shoot(t, u);
      if (!livingFoes().length) { outcome = 'win'; break; }
      if (!livingMercs().length) { outcome = 'wipe'; break; }
    }
    if (outcome) break;
    for (const fo of foes) {
      if (fo.out || t < fo.next - EPS) continue;
      attack(t, fo);
      fo.next += fo.f.timer;
      if (!livingFoes().length) { outcome = 'win'; break; }
      if (!livingMercs().length) { outcome = 'wipe'; break; }
    }
    if (!outcome && skip) k = quietUntil(k) - 1;
  }
  if (!outcome) { outcome = 'stall'; t = ticks * dt; } // D-0561 item 6: the hard stop, a lost fight
  const stats: FightStat[] = mercs.map(u => ({ id: u.m.id, dealt: Math.round(u.dealt), taken: Math.round(u.taken), healed: Math.round(u.healed) }));
  const endText = outcome === 'win' ? 'The squad wins' : outcome === 'wipe' ? 'The squad is down' : 'The fight runs too long; the squad pulls back';
  const table = quiet ? '' : `\n${mercs.map(u => `    ${u.m.name.padEnd(14)} dealt ${String(Math.round(u.dealt)).padStart(5)} · taken ${String(Math.round(u.taken)).padStart(5)} · healed ${String(Math.round(u.healed)).padStart(4)} · HP ${hpText(u.hp, u.m.maxHp)}${u.downed ? ' (down)' : ''}`).join('\n')}`;
  events.push({ t: 'fightEnd', at: r1(t), outcome, stats, text: `${ts(t)} ${endText}.${table}` });
  return {
    outcome, won: outcome === 'win', seconds: r1(t), events,
    mercs: mercs.map((u, i) => ({ ...stats[i]!, hp: u.downed ? 0 : Math.max(u.out ? 0 : 1, Math.round(u.hp)), downed: u.downed, ...(u.usedNow ? { spent: true } : {}) })),
    skillUse: Object.fromEntries(mercs.map(u => [u.m.id, [u.m.skill]])),
  };
}

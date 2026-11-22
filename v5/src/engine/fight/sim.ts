// engine/fight/sim: the autobattle (D-0556, D-0561; combat.md). One attack and one timer per unit, mercs and foes alike; every
// single-target attack hits the front foe (no queue, no tokens, no random targets). A pure function of its input and the rng
// it is handed: a fixed time step (P.fight.dt), so the same input and rng replay the same fight; cheap enough for a bench of
// thousands. The rules are the toy's (docs/mocks/combat-overhaul/core.js), in the game's numbers. R99 (Enemy Mods sections 3-5): the
// quest's counter mods on every foe, at their fixed numbers (P.fight.counter); the squad's pack answers them squad-wide, carrier down or
// not: a T3 counter disables its mod and the squad deals +20% to the foes, a ward scroll cuts its element, a bomb breaks its skin and hits
// every foe on its own timer, a T4 item mitigates the elite mod and the squad deals +69%.

import { P } from '../params';
import { chance, float, type RngState } from '../rng';
import { BATTLE_ITEM, SKINNED, TOUCHED, typeLabel, type BattleItemDef, type BattleMod, type DamageType } from '../data';
import type { Difficulty, FightEvent, FightHelp, FightHit, FightInput, FightMerc, FightOutcome, FightResult, FightStat, FightUnit, Foe } from '../types';
import { rulesFor, type Rules } from './classes';
import { effectiveness, foeAbility, foeParts, foeRule, type FoeRule } from './foes';
import { modValue } from './mods';

const EPS = 1e-6;

/** The mods on a fighter's attack, read once per fight (D-0294; D-0556: Leech is gone). */
interface ModFlags {
  bonus: number;           // static damage bonus: Potent, the conversion's +8%, Heavy's +65%
  statics: string[];       // the names of those (a tag on every hit they change)
  keen: number; cleave: number;
  focused: boolean; slayer: boolean; accurate: boolean; warded: boolean; wounding: boolean; charging: boolean; slowStart: boolean;
}
// D-0977: `it` the battle item it carries; `spent` its once-a-quest item used (now or before). D-1001: `next` runs on the squad's clock
// (Ambush slows it). E-0387: a foe ability's marks on a merc: `weak` deals less, `mark` takes more, each until a time; `dots` the damage
// over time on it (each a total left, paid in equal ticks once a second)
interface Timed { until: number; k: number }
interface MercRt { m: FightMerc; r: Rules; fl: ModFlags; hp: number; out: boolean; downed: boolean; next: number; ward: number; wardBy: MercRt | null; dealt: number; taken: number; healed: number; it?: BattleItemDef; spent: boolean; usedNow: boolean; weak: Timed | null; mark: Timed | null; dots: { left: number; per: number }[] }
// D-0982: `rose` an Undying foe that rose once. E-0387: `rule`/`parts` its ability's; `block` a flat Block off its next hit taken, `brace` a
// share off it; `str` its Strength (deals more until); `spikes` armed by its own hit, spent by the first strike on it; `crit` its Keen chance.
// R99: `skin` its skin stands (a skinned quest; only its bomb breaks it), `broken` its bomb broke it (that element's bombs × 2)
interface FoeRt { f: Foe; hp: number; out: boolean; next: number; noHealUntil: number; healAcc: number; rose?: boolean; rule: FoeRule; parts: [number, number]; block: number; brace: number; str: Timed | null; spikes: boolean; crit: number; skin: boolean; broken: boolean }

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
  const resistK = modValue(input, 'Resist');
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
  const mercs: MercRt[] = input.mercs.map(m => {
    const it = m.item ? BATTLE_ITEM[m.item] : undefined;
    return {
      m, r: rulesFor(m), fl: modFlags(m), hp: Math.min(m.hp, m.maxHp), out: m.hp <= 0, downed: false,
      next: m.cooldown * F.opening, // a merc's first attack comes after its cooldown × P.fight.opening (D-0575: two thirds)
      ward: 0, wardBy: null, dealt: 0, taken: 0, healed: 0,
      ...(it ? { it } : {}), spent: !!m.spent, usedNow: false, weak: null, mark: null, dots: [],
    };
  });
  // combat.md Open details "Form" (E-0043 r8b): the foes' form this fight, a factor on every foe hit, log-uniform (R88: formSpread 0, none)
  const form = Math.exp(F.formSpread * Math.sqrt(3) * (2 * float(rng) - 1));
  // D-0315: each foe's first timer starts at a random offset, so its first hit lands within its timer × P.fight.opening, then on its timer
  // D-0982: Frenzied foes attack on a shorter timer, Herculean ones hit harder
  const foes: FoeRt[] = input.foes.map(f => {
    const g = form === 1 && frenzy === 1 && herc === 1 ? f : { ...f, hit: f.hit * form * herc, timer: f.timer / frenzy };
    return { f: g, hp: f.hp, out: f.hp <= 0, next: g.timer * F.opening * (1 - float(rng)), noHealUntil: 0, healAcc: 0,
      rule: foeRule(f), parts: foeParts(f), block: 0, brace: 0, str: null, spikes: false, crit: f.mods?.includes('Keen') ? P.foes.abilityMods.Keen!.crit! : 0, skin: !!skinType, broken: false };
  });
  // E-0387 section 3: a foe's HPS (its heals' and blocks' unit): 100 HPS = the squad's mean merc damage a second (the mercs who start the fight; Claude's reading, flagged)
  const startMercs = input.mercs.filter(m => m.hp > 0), squadDps = startMercs.reduce((a, m) => a + m.hit / m.cooldown, 0), hps = startMercs.length ? squadDps / startMercs.length : 0;
  // R99: Regenerating: each foe heals by itself regen × the squad's mean merc damage a second (Claude's reading: the mercs who start the fight)
  const regen = C.regen * hps;
  // R99: the bomb's carrier (credited; the squad throws it carrier down or not) and its hit on each foe, a whole number: bombShare × the squad's damage a second × bombEvery
  const bombBy = bomb ? mercs.find(u => input.pack?.[u.m.id] === bomb!.id) ?? mercs[0] : undefined, bombHit = Math.max(1, Math.round(I.bombShare * squadDps * I.bombEvery));
  let tNow = 0;
  const AM = P.foes.abilityMods, live = (x: Timed | null, t: number): number => (x && x.until > t + EPS ? x.k : 0);
  const lone = foes.length === 1; // Focused counts only in fights that started with one foe
  const clockAt = boss ? F.clockBoss : F.clockAt;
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

  // D-0295, D-1000: Weak a flat x2, Resist by its star; null: a foe's hit (untyped)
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
      fo.rose = true; fo.hp = Math.max(1, fo.f.maxHp * elite);
      quiet || downs.push({ t: 'heal', at: r1(t), unit: fo.f.id, amount: Math.round(fo.hp), hp: Math.round(fo.hp), text: `${ts(t)} ${fo.f.name} rises again (Undying).` });
      return;
    }
    fo.out = true; fo.hp = 0;
    quiet || downs.push({ t: 'down', at: r1(t), unit: fo.f.id, side: 'foe', text: `${ts(t)} ${fo.f.name} falls.` });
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
   * Damage to a foe (damage cuts multiply, never add: point 127): its type, Ironclad, the counters' gain, Ethereal on a Melee or Ranged
   * hit, a standing skin, a bomb on its broken skin; then Resistant, a Brace and a Block. Overkill is not counted. Returns the hit for the event.
   * `shot`: a bomb's throw (no class, never Ethereal's).
   */
  function hurtFoe(u: MercRt | undefined, fo: FoeRt, raw: number, tags: string[], type: DamageType, shot = false): FightHit {
    let dmg = raw * typeMult(type) * ironclad * gain; // D-0982: Ironclad foes take less; R99: a counter's +20% / +69%
    const ether = !shot && !!u && mods.has('Ethereal') && (u.m.cls === 'Melee' || u.m.cls === 'Ranged');
    if (ether) dmg *= C.ethereal;
    if (fo.skin) dmg *= C.skin;
    if (shot && fo.broken && type === skinType) dmg *= I.bombSkin;
    if (!quiet) {
      const tt = typeTag(type); if (tt) tags.push(tt);
      if (ether) tags.push(`ethereal −${Math.round((1 - C.ethereal) * 100)}%`);
      if (fo.skin) tags.push(`skin −${Math.round((1 - C.skin) * 100)}%`);
      if (shot && fo.broken && type === skinType) tags.push(`broken skin ×${I.bombSkin}`);
      if (ironclad !== 1) tags.push(`ironclad −${Math.round((1 - ironclad) * 100)}%`);
      if (gain > 1 + EPS) tags.push(`countered +${Math.round((gain - 1) * 100)}%`);
    }
    // E-0387: Resistant takes its share of every hit; a Brace, then a Block, come off the next hit taken (damage cuts multiply, then the flat block)
    dmg *= fo.f.taken ?? 1;
    if (fo.brace > 0) { dmg *= 1 - fo.brace; quiet || tags.push(`brace −${Math.round(fo.brace * 100)}%`); fo.brace = 0; }
    if (fo.block > 0) { const b = Math.min(dmg, fo.block); dmg -= b; fo.block = 0; quiet || tags.push(`block −${num(b)}`); }
    dmg = Math.min(dmg, fo.hp);
    fo.hp -= dmg; if (u) u.dealt += dmg;
    const down = fo.hp <= EPS;
    if (down) fo.hp = 0;
    return { to: fo.f.id, amount: r1(dmg), hp: Math.round(fo.hp), tags, ...(down ? { down: true } : {}) };
  }

  /**
   * R99: Vampiric: the damage the foes deal heals the most hurt foe vampK of it (pooled: a foe at full HP would waste its own drink).
   */
  function drink(amt: number): void {
    const x = livingFoes().filter(y => y.hp < y.f.maxHp - EPS).sort((a, b) => a.hp / a.f.maxHp - b.hp / b.f.maxHp)[0];
    if (!x || amt <= 0) return;
    const h = Math.min(x.f.maxHp - x.hp, amt);
    x.hp += h;
    if (!quiet && h >= 0.5) downs.push({ t: 'heal', at: r1(tNow), unit: x.f.id, amount: Math.round(h), hp: Math.round(x.hp), text: `${ts(tNow)} ${x.f.name} drinks ${Math.round(h)} (Vampiric) (${hpText(x.hp, x.f.maxHp)}).` });
  }
  /**
   * Damage to a merc (all of it the foes': a hit, Spikes, Thorns, a DoT): already cut by its damage taken; R99: a touched quest's element
   * × touched (× the ward scroll's 5/9 when packed). A ward soaks a foe's hit first (D-0556 item 13a). Vampiric drinks what lands.
   */
  function hurtMerc(u: MercRt, dmg: number, tags: string[], warded: boolean): FightHit {
    if (touchK !== 1) { dmg *= touchK; quiet || tags.push(`${typeLabel(touched!)} ×${r1(touchK)}`); }
    if (warded && u.ward > 0) {
      const w = Math.min(dmg, u.ward);
      dmg -= w; u.ward = 0;
      if (u.wardBy) u.wardBy.healed += w;
      quiet || tags.push(`ward −${num(w)}`);
    }
    dmg = Math.min(dmg, u.hp);
    u.hp -= dmg; u.taken += dmg;
    if (mods.has('Vampiric')) drink(vampK * dmg);
    const down = u.hp <= EPS;
    if (down) u.hp = 0;
    return { to: u.m.id, amount: r1(dmg), hp: Math.round(u.hp), tags, ...(down ? { down: true } : {}) };
  }

  /**
   * Thorns and Mirrored (D-0295, D-0315; R99): a Melee or Ranged hit on a Thorns foe, a Magic or Spirit hit on a Mirrored one, hurts its
   * attacker reflect × the foe's hit; Warded takes none; its coating or charm switches it off (mods). Bomb throws never reach here.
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
    if (!mods.has(mod)) return;
    if (u.fl.warded) { if (!actTags.includes('Warded')) actTags.push('Warded'); return; }
    const h = hurtMerc(u, C.reflect * fo.f.hit * clock(t) * u.m.damageTaken, ['thorns'], false);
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
    if (fl.charging && t < M.chargeSeconds) { mult += M.charging; tags.push('Charging'); }
    if (fl.slowStart) { mult += t < M.chargeSeconds ? -M.slowStart : M.slowStart; tags.push('Slow Start'); }
    if (fl.focused && lone) { mult += M.focused; tags.push('Focused'); }
    const crit = !counter && chance(rng, u.m.crit + fl.keen);
    if (crit && fl.keen) tags.push('Keen');
    const base = hit * (counter ? counter.share : 1) * (crit ? F.critMult : 1) * (1 - live(u.weak, t)); // E-0387: Weak (a foe's Weaken) deals less
    if (live(u.weak, t) && !quiet) tags.push(`weak −${Math.round(live(u.weak, t) * 100)}%`);
    const strike = (fo: FoeRt, raw: number, extra: string[]): FightHit => {
      const slay = fl.slayer && fo.f.boss ? M.slayer : 0;
      if (slay) extra.push('Slayer');
      const h = hurtFoe(u, fo, raw * (mult + slay), quiet ? extra : [...(crit ? ['crit'] : []), ...extra], u.m.type);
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
    // the Cleaving mod (D-0294): 10% of the hit to every foe the attack did not hit; it never meets Thorns
    if (fl.cleave && !u.out) for (const o of livingFoes()) if (!hits.some(h => h.to === o.f.id)) hits.push(strike(o, base * fl.cleave, ['Cleaving']));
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
      // the debuffs on the hit merc(s): Knock back (its bar back p1 of the foe's cooldown), Weak, Mark (for the foe's cooldown)
      if (!u.out && (R.fxAll || u === front)) {
        if (R.fx === 'knock') { u.next = Math.min(u.next + p1 * fo.f.timer, now + u.m.cooldown); help.push({ kind: 'push', to: u.m.id, next: r1(tm(u.next)) }); }
        if (R.fx === 'weak') u.weak = { until: t + fo.f.timer, k: p1 };
        if (R.fx === 'mark') u.mark = { until: t + fo.f.timer, k: p1 };
      }
      if (h.down) downMerc(t, u); else draught(t, u);
    }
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
      flush();
    }
    // Counter Strike (D-0556 item 13a): struck, it strikes back at the foe that hit it, a share of its hit
    if (!front.out && !fo.out && front.r.counter && hits.some(h => h.to === front.m.id)) act(t, front, { share: front.r.counter, at: fo });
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
    else for (const fo of fs) { if (fo.out) continue; const h = hurtFoe(u, fo, bombHit, quiet ? [] : [d.name], d.type!, true); hits.push(h); if (h.down) downFoe(t, fo); }
    if (!quiet) {
      events.push({ t: 'act', at: r1(t), unit: u.m.id, side: 'merc', kind: 'item', move: d.name, cls: u.m.cls, type: d.type!, hits, help: [], next: r1(t + I.bombEvery), tags: [first ? 'breaks every skin' : d.name], text: first ? `${ts(t)} ${u.m.name} · ${d.name} → every foe's skin breaks` : line(t, u.m.name, d.name, hits, [], []) });
      flush();
    }
  }

  /** E-0387: the damage over time, once a second: the foes' DoTs on the mercs. */
  function ticks1s(t: number): void {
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
  }

  let outcome: FightOutcome | null = null, t = 0, clocked = false, bombNext = I.bombEvery;
  const ticks = Math.ceil(F.hardStop / dt), perSec = Math.round(1 / dt), clockTick = Math.round(clockAt / dt);
  if (!livingFoes().length) outcome = 'win';
  else if (!livingMercs().length) outcome = 'wipe';
  if (!outcome && bomb) throwBomb(0, true); // R99: the bomb's first throw opens the fight
  // E-0043 r8a (speed only): with no foe regenerating, a tick where no unit acts changes nothing, so the loop jumps to a tick or
  // two before the next one that can (the clock's start, the next second while a DoT runs and the bomb's next throw included)
  const skip = !mods.has('Regenerating');
  const dots = (): boolean => mercs.some(u => !u.out && u.dots.length > 0);
  const quietUntil = (k: number): number => {
    let x = bomb ? bombNext : Infinity;
    for (const u of mercs) if (!u.out) x = Math.min(x, tm(u.next));
    for (const fo of foes) if (!fo.out) x = Math.min(x, fo.next);
    let next = Math.max(k + 1, Math.floor((x - EPS) / dt) - 1);
    if (!clocked) next = Math.min(next, Math.max(k + 1, clockTick));
    if (dots()) next = Math.min(next, (Math.floor(k / perSec) + 1) * perSec);
    return Math.min(next, ticks + 1);
  };
  for (let k = 1; k <= ticks && !outcome; k++) {
    t = k * dt; tNow = t;
    if (!clocked && k >= clockTick) { clocked = true; quiet || events.push({ t: 'clock', at: r1(t), rate: F.clockRate, text: `${ts(t)} The clock: the foes enrage, their hits grow ${Math.round(F.clockRate * 100)}% a second.` }); }
    if (mods.has('Regenerating')) for (const fo of foes) { // R99: each foe heals regen a second by itself, none under no-heal (D-0294, D-0315)
      if (fo.out || fo.noHealUntil > t + EPS) continue;
      const heal = Math.min(fo.f.maxHp - fo.hp, regen * dt);
      fo.hp += heal; fo.healAcc += heal;
      if (k % perSec === 0 && fo.healAcc >= 0.5) {
        quiet || events.push({ t: 'heal', at: r1(t), unit: fo.f.id, amount: Math.round(fo.healAcc), hp: Math.round(fo.hp), text: `${ts(t)} ${fo.f.name} regenerates ${Math.round(fo.healAcc)}.` });
        fo.healAcc = 0;
      }
    }
    if (k % perSec === 0) { // the DoTs, once a second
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
    if (bomb && t >= bombNext - EPS) { // R99: the bomb, every bombEvery s of fight time
      bombNext += I.bombEvery;
      throwBomb(t, false);
      if (!livingFoes().length) { outcome = 'win'; break; }
    }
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

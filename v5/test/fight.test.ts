// Fight checklist tests: docs/design/combat.md "Build checklist" (C1–C30), plus Power and the estimate.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { choices, newGame, P, plainEffect, step } from '../src/engine';
import { estimateFight, estimateQuest, fightMerc, makeFoes, power, runFight, SPECS, worthOf } from '../src/engine/fight';
import { attr, maxHp, newMerc, rollBattleSkill } from '../src/engine/roster';
import { ABILITIES, ABILITY_DATA, ATTRS, BATTLE_SKILLS, FAMILY_TYPES, SKILL_ABILITIES, SKILL_ATTR, WEAK_IDS, type BattleMod, type DamageType } from '../src/engine/data';
import { seedRng } from '../src/engine/rng';
import { eventLine } from '../src/cli/screen';
import type { FightEvent, FightInput, FightMerc, Foe, GameState, Merc, Quest } from '../src/engine/types';

// the mechanics tests read exact foe hits: the foes' form roll (E-0043 r8b) is off here, and tested on its own below
const FORM = P.fight.formSpread;
beforeAll(() => { P.fight.formSpread = 0; });
afterAll(() => { P.fight.formSpread = FORM; });

// ------------------------------------------------------------ helpers: a bare merc (Lv 1 base damage 10, no crit) and foes

function fm(id: string, abilities: string[], o: Partial<FightMerc> = {}): FightMerc {
  return {
    id, name: id, hp: 100, maxHp: 100, damageMult: 1, dodge: 0, damageTaken: 1, crit: 0, ...o,
    abilities: abilities.map(a => {
      const def = ABILITIES[a]!, skill = ABILITY_DATA.skills.find(sk => sk.abilities.includes(def))!;
      return { id: a, name: def.name, skill: skill.skill, level: 1, baseDps: 10, damageType: skill.damageType as DamageType, cooldown: def.cooldown, hit: (def.pctPerSec / 100) * def.cooldown * 10, mods: [] };
    }),
  };
}
const foe = (id: string, hp = 1e6, hit = 1, timer = 3, boss = false): Foe => ({ id, name: id, hp, maxHp: hp, hit, timer, boss });
const fin = (mercs: FightMerc[], foes: Foe[], o: Partial<FightInput> = {}): FightInput => ({ level: 1, star: 1, mercs, foes, mods: [], weak: null, resist: null, immune: false, ...o });
const run = (i: FightInput, seed = 1) => runFight(i, seedRng(seed));
type Hit = Extract<FightEvent, { t: 'hit' }>;
const hits = (ev: FightEvent[], from?: string, to?: string): Hit[] => ev.filter((e): e is Hit => e.t === 'hit' && !e.thorns && (!from || e.from === from) && (!to || e.to === to));
const near = (a: number, b: number, eps = 0.06): boolean => Math.abs(a - b) <= eps;

/** A game merc with given abilities at a level (skills trained to it, Morale allowing it). */
function gameMerc(s: GameState, abilities: string[], level = 1): Merc {
  const m = newMerc(s, { battle: 0, level });
  m.weak = []; // D-0331: only the abilities asked for
  m.battle = abilities.map(a => {
    const skill = ABILITY_DATA.skills.find(sk => sk.abilities.some(x => x.id === a))!.skill as Merc['battle'][number]['skill'];
    m.skills[skill] = { star: 2, level, xp: 0 };
    return { skill, ability: a, mods: [], name: ABILITIES[a]!.name, skin: null };
  });
  m.moraleLevel = level;
  m.traits = m.traits.filter(t => t.kind !== 'body' && t.kind !== 'mark'); // no Tall/Short/Sharp-eyed in the numbers
  m.hp = maxHp(m);
  return m;
}

describe('combat.md checklist: the fight runs itself', () => {
  it('C1: no input but the squad, foes and rng: same input + rng replays the same fight; only Retreat (retreatAt) cuts it short', () => {
    const i = fin([fm('a', ['dual-wield/quick-strike', 'two-handed/heavy-strike'])], [foe('x', 200, 2), foe('y', 200, 2)]);
    expect(run(i, 7)).toEqual(run(i, 7));
    const r = run({ ...i, retreatAt: 5 });
    expect(r.outcome).toBe('retreat');
    expect(r.seconds).toBeCloseTo(5, 5);
    expect(r.events.every(e => e.at <= 5)).toBe(true);
    expect(run(i).outcome).toBe('win');
  });

  it('C1: a fight still running at the stall limit ends as a stall (a Retreat)', () => {
    const r = run(fin([fm('a', ['fire-magic/quick-strike'])], [foe('x', 1000, 0.01)], { resist: 'Fire', immune: true }));
    expect(r.outcome).toBe('stall');
    expect(r.won).toBe(false);
    expect(r.seconds).toBeCloseTo(P.fight.stallSeconds, 5);
  });

  it('C2/C6: squad order holds: foe attacks always hit the first living merc, then the next once it is down', () => {
    const r = run(fin([fm('a', [], { hp: 10 }), fm('b', [], { hp: 10 }), fm('c', [])], [foe('x', 1e6, 4, 1)]));
    const order = hits(r.events, 'x').map(h => h.to);
    const firstB = order.indexOf('b'), firstC = order.indexOf('c');
    expect(order.slice(0, firstB).every(t => t === 'a')).toBe(true);
    expect(order.slice(firstB, firstC).every(t => t === 'b')).toBe(true);
    expect(r.events.findIndex(e => e.t === 'down' && e.unit === 'a')).toBeLessThan(r.events.findIndex(e => e.t === 'hit' && e.to === 'b'));
    expect(r.outcome).toBe('wipe');
  });

  it('C2: the quest sets the squad size (1 to 3); a full squad takes no more mercs, and the run keeps the player\'s order', () => {
    for (let seed = 1; seed <= 4; seed++) {
      let s = newGame({ seed });
      const q = s.quest.board[0]!;
      for (const size of [1, 2, 3] as const) {
        q.size = size;
        let t = step(s, choices(s).find(c => c.id === 'q1')!.cmd).state;
        t = step(t, choices(t).find(c => c.id === 'fill')!.cmd).state;
        expect(t.quest.plan!.squad).toHaveLength(size);
        expect(choices(t).some(c => c.group === 'squad' && c.cmd.t === 'squad' && c.cmd.op === 'add')).toBe(false);
        const order = [...t.quest.plan!.squad];
        t = step(t, choices(t).find(c => c.id === 'ok')!.cmd).state;
        t = step(t, choices(t).find(c => c.id === 'end')!.cmd).state;
        expect(t.quest.run!.squad).toEqual(order);
      }
      s = newGame({ seed });
      for (const b of s.quest.board) { expect(b.size).toBeGreaterThanOrEqual(1); expect(b.size).toBeLessThanOrEqual(3); }
    }
  });

  it('C3: a merc fires only its locked abilities; with none it never deals damage', () => {
    const r = run(fin([fm('idle', []), fm('b', ['dual-wield/quick-strike', 'polearm/sure-strike'])], [foe('x', 3000, 0.1)]));
    expect(hits(r.events, 'idle')).toEqual([]);
    expect(new Set(hits(r.events, 'b').map(h => h.ability))).toEqual(new Set(['Quick Strike', 'Sure Strike']));
    expect(r.skillUse.idle).toEqual([]);
    expect(r.skillUse.b!.sort()).toEqual(['Dual Wield', 'Polearm']);
  });

  it('C4: an ability fires when its cooldown is up (starting on a full cooldown) and restarts when it fires', () => {
    const r = run(fin([fm('a', ['two-handed/heavy-strike'])], [foe('x', 1e6, 0.1)], { retreatAt: 50 }));
    const at = hits(r.events, 'a').map(h => h.at);
    expect(at).toEqual([12, 24, 36, 48]);
  });

  it('C5: two abilities ready at once fire one after the other through the queue, never on the same instant', () => {
    const r = run(fin([fm('a', ['single-weapon/sure-strike', 'single-weapon/evasive-attack'])], [foe('x', 1e6, 0.1)], { retreatAt: 30 }));
    const at = hits(r.events, 'a').map(h => h.at);
    expect(new Set(at).size).toBe(at.length);
    expect(at.slice(0, 2)).toEqual([5, 5 + P.fight.queueGap]);
    for (let i = 1; i < at.length; i++) expect(at[i]! - at[i - 1]!).toBeGreaterThanOrEqual(P.fight.queueGap - 1e-9);
  });

  it('C6: a single-target ability hits the first living foe, a back-line one the last', () => {
    const fr = run(fin([fm('a', ['dual-wield/quick-strike'])], [foe('x', 50), foe('y', 50), foe('z', 50)], { retreatAt: 9 }));
    expect(hits(fr.events, 'a').map(h => h.to)).toEqual(['x', 'x', 'x', 'y']); // 20 a hit: 3 hits a 50 HP foe, front first
    const br = run(fin([fm('a', ['shooting/back-line-strike'])], [foe('x'), foe('y'), foe('z')], { retreatAt: 30 }));
    expect(hits(br.events, 'a').every(h => h.to === 'z')).toBe(true);
  });

  it('C7: each Random Hits hit picks its own random living foe; a non-random ability hits each target once a use', () => {
    const foes = [foe('x'), foe('y'), foe('z')];
    const r = run(fin([fm('a', ['shooting/random-hits'])], foes, { retreatAt: 81 }));
    const rh = hits(r.events, 'a');
    expect(rh.length).toBe(4 * 10); // 4 hits a use, a use every 8 s
    expect(new Set(rh.map(h => h.to)).size).toBe(3);
    for (let k = 0; k < rh.length; k += 4) expect(new Set(rh.slice(k, k + 4).map(h => h.at)).size).toBe(1);
    const all = run(fin([fm('a', ['two-handed/attack-all-foes'])], foes, { retreatAt: 15 }));
    const uses = hits(all.events, 'a');
    expect(uses.map(h => h.to)).toEqual(['x', 'y', 'z', 'x', 'y', 'z']);
    const two = run(fin([fm('a', ['polearm/two-foe-attack'])], foes, { retreatAt: 7 }));
    expect(hits(two.events, 'a').map(h => h.to)).toEqual(['x', 'y']);
  });
});

describe('combat.md checklist: hits, levels and the budget', () => {
  it('C8: hit size = %/s × cooldown × base damage, before mods, tokens and types', () => {
    for (const id of ['two-handed/heavy-strike', 'dual-wield/quick-strike', 'polearm/two-foe-attack', 'fire-magic/splash-attack']) {
      const def = ABILITIES[id]!, m = fm('a', [id]);
      expect(m.abilities[0]!.hit).toBeCloseTo((def.pctPerSec / 100) * def.cooldown * 10, 6);
      const r = run(fin([m], [foe('x')], { retreatAt: def.cooldown + 0.05 }));
      expect(hits(r.events, 'a', 'x')[0]!.amount).toBeCloseTo(m.abilities[0]!.hit, 1);
    }
    // splash: the others take the splash share (35 of 65)
    const r = run(fin([fm('a', ['two-handed/splash-attack'])], [foe('x'), foe('y')], { retreatAt: 6.05 }));
    const [x, y] = hits(r.events, 'a');
    expect(y!.amount / x!.amount).toBeCloseTo(35 / 65, 2);
  });

  it('C9: every ported ability has a spec that matches its effect text, and sits at 85–115%/s on D-0306\'s table', () => {
    const ids = ABILITY_DATA.skills.flatMap(sk => sk.abilities.map(a => a.id));
    expect(ids.length).toBe(47); // the 44 and D-0333's Berserk three
    expect(new Set(Object.keys(SPECS))).toEqual(new Set(Object.keys(ABILITIES)));
    const [lo, hi] = P.fight.price.budget as [number, number];
    for (const id of ids) {
      const def = ABILITIES[id]!, spec = SPECS[id]!, text = def.effect;
      expect(worthOf(id), id).toBeGreaterThanOrEqual(lo);
      expect(worthOf(id), id).toBeLessThanOrEqual(hi);
      // the page scores Unarmed's abilities without the skill passive they pay for (+10%/s here)
      expect(Math.abs(worthOf(id) - def.worth - (id.startsWith('unarmed/') ? 10 : 0)), `${id} page worth`).toBeLessThanOrEqual(1);
      expect(!!spec.sure, id).toBe(/can't be dodged/.test(text));
      expect(spec.shape === 'back', id).toBe(/last foe/.test(text));
      expect(spec.shape === 'random', id).toBe(/random foe/.test(text));
      expect(spec.shape === 'two', id).toBe(/one behind it/.test(text));
      if (spec.hits) expect(text, id).toMatch(spec.hits > 1 ? new RegExp(`split into ${spec.hits} hits`) : /to a random foe/);
      if (spec.splash) expect(text, id).toContain(`${spec.splash}%/s to every other foe`);
      expect(spec.shape === 'all', id).toBe(/^\d+%\/s( \w+)? to every foe/.test(text));
      const tk = spec.token?.kind;
      expect(tk === 'weak+', id).toBe(/Weak\+/.test(text));
      expect(tk === 'weak', id).toBe(/Weak on/.test(text));
      expect(tk === 'strength', id).toBe(/Strength on/.test(text));
      expect(!!spec.self?.includes('strength+'), id).toBe(/Strength\+/.test(text)); // D-0333: tokens on the merc itself
      expect(!!spec.self?.includes('block+'), id).toBe(/Block\+/.test(text));
      expect(tk === 'noHeal', id).toBe(/can't heal/.test(text));
      expect(!!spec.passive, id).toBe(/Passive/.test(text));
    }
  });

  it('C9 (D-0331): the five weak abilities sit at 50%/s, match their effect text, and fight Physical with no mods at the base skill\'s level', () => {
    expect(WEAK_IDS).toHaveLength(5);
    for (const id of WEAK_IDS) {
      const def = ABILITIES[id]!, spec = SPECS[id]!, text = def.effect;
      expect(worthOf(id), id).toBeCloseTo(50, 6);
      expect(spec.shape === 'random', id).toBe(/random foe/.test(text));
      expect(spec.shape === 'two', id).toBe(/one behind it/.test(text));
      if (spec.hits) expect(text, id).toMatch(new RegExp(`split into ${spec.hits} hits`));
      expect(spec.token?.kind === 'weak', id).toBe(/Weak on/.test(text));
      expect(!!spec.sure || !!spec.passive, id).toBe(false);
    }
    // the decision's table, per use: Quick 100% every 2 s, Heavy 400% every 8 s, Random 2 × 125% every 4 s, Two-Foe 200% each every 6 s, Weakening 140% every 4 s
    const perUse = (id: string): number => (ABILITIES[id]!.pctPerSec * ABILITIES[id]!.cooldown) / (SPECS[id]!.hits ?? 1);
    expect([perUse('weak/quick-strike'), perUse('weak/heavy-strike'), perUse('weak/random-hits'), perUse('weak/two-foe-attack'), perUse('weak/weakening-strike')].map(Math.round)).toEqual([100, 400, 125, 200, 140]);
    const s = newGame({ seed: 4 }), m = newMerc(s, { battle: 0, level: 6 });
    m.moraleLevel = 6;
    const [w0, w1] = m.weak;
    m.skills[w0!.base]!.level = 5;
    const fa = fightMerc(s, m, 100).abilities;
    expect(fa).toHaveLength(2);
    expect(fa.every(a => a.weak && a.damageType === 'Physical' && a.mods.length === 0)).toBe(true);
    // D-0332 (replacing D-0331's "no attribute factor"): the base skill's level × its attribute factor
    expect(fa[0]!.level).toBeCloseTo(5 * (1 + P.roster.skillAttr * (attr(m, SKILL_ATTR[w0!.base]) - 10)), 6);
    expect(fa[0]!.skill).toBe(w0!.base);
    expect(fa[1]!.skill).toBe(w1!.base);
    expect(fa[0]!.hit).toBeCloseTo((ABILITIES[w0!.ability]!.pctPerSec / 100) * ABILITIES[w0!.ability]!.cooldown * fa[0]!.baseDps, 6);
    expect(fa[0]!.hit).toBeGreaterThan(fightMerc(s, { ...m, skills: { ...m.skills, [w0!.base]: { star: 1, level: 1, xp: 0 } } }, 100).abilities[0]!.hit);
    // the sim reports battle skills only; the run trains the weak bases (roster.test)
    const r = runFight(fin([fightMerc(s, m, 500)], [foe('x', 300, 1)]), seedRng(3));
    expect(r.won).toBe(true);
    expect(r.skillUse[m.id]).toEqual([]);
  });

  it('C10: damage scales with the ability\'s skill level, gear decimals included', () => {
    const s = newGame({ seed: 2 }), m = gameMerc(s, ['dual-wield/quick-strike'], 5);
    m.attrs.DEX += 10 - attr(m, 'DEX'); // Dual Wield's attribute at 10: the factor is 1 (D-0332, tested below)
    const at = (lv: number): number => { m.skills['Dual Wield']!.level = lv; return fightMerc(s, m, 100).abilities[0]!.hit; };
    expect(at(4)).toBeGreaterThan(at(3));
    const h3 = at(3), h4 = at(4);
    m.skills['Dual Wield']!.level = 3;
    m.gear.locker.push({ id: 'g1', name: 'kit', star: 1, level: 5, mods: [{ skill: 'Dual Wield', star: 1 }], forged: true, owner: m.id, flavor: '' });
    m.gear.worn = 'g1';
    const fa = fightMerc(s, m, 100).abilities[0]!;
    expect(fa.level).toBeCloseTo(3 + P.gear.modPerStar, 6);
    expect(fa.hit).toBeGreaterThan(h3);
    expect(fa.hit).toBeLessThan(h4);
  });

  it('D-0332: every battle skill has an attribute; its ability fights at the factored level; STR still adds damage fight-wide', () => {
    for (const k of BATTLE_SKILLS) expect(ATTRS, k).toContain(SKILL_ATTR[k]);
    const table = Object.fromEntries(ATTRS.map(a => [a, BATTLE_SKILLS.filter(k => SKILL_ATTR[k] === a).sort()]));
    expect(table).toEqual({ // D-0332's table; D-0333's Berserk makes CON three
      STR: ['Polearm', 'Throwing', 'Two-handed'], DEX: ['Dual Wield', 'Shooting', 'Single Weapon'], INT: ['Fire Magic', 'Frost Magic', 'Lightning Magic'],
      CHA: ['Animal Companion', 'Dark Magic', 'Holy Magic'], CON: ['Berserk', 'Unarmed', 'Weapon and Shield'],
    });
    const s = newGame({ seed: 2 }), m = gameMerc(s, ['two-handed/heavy-strike'], 5);
    m.skills['Two-handed']!.level = 4;
    m.attrs.STR += 10 - attr(m, 'STR');
    const at10 = fightMerc(s, m, 100).abilities[0]!;
    expect(at10.level).toBeCloseTo(4, 6);
    m.attrs.STR += 3; // STR 13: the level × 1.3, and the fight-wide +1% a point on top
    const at13 = fightMerc(s, m, 100), ab = at13.abilities[0]!;
    expect(ab.level).toBeCloseTo(4 * (1 + 3 * P.roster.skillAttr), 6);
    expect(at13.damageMult).toBeCloseTo(fightMerc(s, { ...m, attrs: { ...m.attrs, STR: m.attrs.STR - 3 } }, 100).damageMult + 3 * P.fight.attrDamage, 6);
    expect(ab.hit).toBeGreaterThan(at10.hit * (1 + 3 * P.fight.attrDamage)); // more than STR's fight-wide share alone
  });

  it('C11: a sure hit ignores Evasive\'s cut; a plain hit takes it', () => {
    const r = run(fin([fm('s', ['polearm/sure-strike']), fm('p', ['animal-companion/quick-strike'])], [foe('x')], { mods: ['Evasive'], retreatAt: 7.05 }));
    const sure = hits(r.events, 's')[0]!, plain = hits(r.events, 'p')[0]!;
    expect(sure.amount).toBeCloseTo(fm('s', ['polearm/sure-strike']).abilities[0]!.hit, 1);
    expect(plain.amount).toBeCloseTo(fm('p', ['animal-companion/quick-strike']).abilities[0]!.hit * (1 - P.fight.evasiveCut), 1);
  });

  it('C12: foes never dodge; a merc\'s dodge is rolled per hit it takes', () => {
    const r = run(fin([fm('a', ['dual-wield/quick-strike'], { dodge: 0.5 })], [foe('x', 1e6, 0.1, 1)], { retreatAt: 170 }));
    expect(hits(r.events, 'a').some(h => h.dodged)).toBe(false);
    const taken = hits(r.events, 'x'), dodged = taken.filter(h => h.dodged).length;
    expect(dodged / taken.length).toBeGreaterThan(0.4);
    expect(dodged / taken.length).toBeLessThan(0.6);
    const none = run(fin([fm('a', [], { dodge: 0 })], [foe('x', 1e6, 0.1, 1)], { retreatAt: 50 }));
    expect(hits(none.events, 'x').some(h => h.dodged)).toBe(false);
  });
});

describe('combat.md checklist: tokens and passives', () => {
  /** Foe x's hits on mercs, each marked whether a token landed on x since its last hit. */
  function tokenedFoeHits(ev: FightEvent[], token: string): { hit: number; tok: boolean }[] {
    const out: { hit: number; tok: boolean }[] = [];
    let held = false;
    for (const e of ev) {
      if (e.t === 'token' && e.unit === 'x' && e.token === token) held = true;
      if (e.t === 'hit' && e.from === 'x' && !e.thorns && !e.dodged) { out.push({ hit: e.amount, tok: held }); held = false; }
    }
    return out;
  }

  it('C13: Weak cuts the holder\'s next hit by 15%, Weak+ by 30%, each then spent', () => {
    for (const [ab, token, cut] of [['throwing/weakening-quick-strike', 'weak', P.fight.weak], ['throwing/crippling-attack', 'weak+', P.fight.weakPlus]] as const) {
      const r = run(fin([fm('a', [ab], { hp: 1e6, maxHp: 1e6 })], [foe('x', 1e6, 10, 1)], { retreatAt: 60 }));
      const fh = tokenedFoeHits(r.events, token);
      expect(fh.some(h => h.tok) && fh.some(h => !h.tok)).toBe(true);
      for (const h of fh) expect(h.hit).toBeCloseTo(h.tok ? 10 * (1 - cut) : 10, 1);
    }
  });

  it('C13: Strength adds 15% to the holder\'s next hit, then is spent', () => {
    const r = run(fin([fm('h', ['holy-magic/empowering-attack']), fm('b', ['dual-wield/quick-strike'])], [foe('x', 1e6, 0.1)], { retreatAt: 40 }));
    const base = fm('b', ['dual-wield/quick-strike']).abilities[0]!.hit;
    let held = false, boosted = 0, plain = 0;
    for (const e of r.events) {
      if (e.t === 'token' && e.unit === 'b' && e.token === 'strength') held = true;
      if (e.t === 'hit' && e.from === 'b') {
        expect(e.amount).toBeCloseTo(held ? base * (1 + P.fight.strength) : base, 1);
        held ? boosted++ : plain++;
        held = false;
      }
    }
    expect(boosted).toBeGreaterThan(0);
    expect(plain).toBeGreaterThan(0);
  });

  it('C14: passives are on from the first second and never grow with use', () => {
    const s = newGame({ seed: 3 });
    const guard = fightMerc(s, gameMerc(s, ['weapon-and-shield/guarding-attack']), 100);
    expect(guard.damageTaken).toBeCloseTo(0.9, 6);
    const unarmed = fightMerc(s, gameMerc(s, ['unarmed/evasive-quick-strike']), 100);
    expect(unarmed.dodge).toBeCloseTo(0.2, 6); // the skill's +10% and the ability's +10%
    // in the fight: the first foe hit (before the 5 s cooldown is up) is already cut, and later hits are cut the same
    const r = run(fin([{ ...guard, hp: 1e5, maxHp: 1e5 }], [foe('x', 1e6, 10, 1)], { retreatAt: 30 }));
    const taken = hits(r.events, 'x');
    expect(taken[0]!.at).toBeLessThan(5);
    for (const h of taken) expect(h.amount).toBeCloseTo(9, 1);
  });
});

describe('D-0333: Berserk (CON, self-buffs)', () => {
  it('is a CON battle skill with no minimum star; the deal hands it out and its merc fights', () => {
    expect(SKILL_ATTR.Berserk).toBe('CON');
    expect(SKILL_ABILITIES.Berserk!.abilities.map(a => a.name)).toEqual(['Mighty Attack', 'Desperate Attack', 'Mighty Bracing Attack']);
    expect(SKILL_ABILITIES.Berserk!.damageType).toBe('Physical');
    let found: Merc | undefined, s!: GameState;
    for (let seed = 1; seed <= 80 && !found; seed++) {
      s = newGame({ seed });
      for (let k = 0; k < 6 && !found; k++) { const m = newMerc(s, { battle: 2, level: 4 }); if (m.battle.some(b => b.skill === 'Berserk')) found = m; }
    }
    expect(found).toBeDefined();
    const m = found!, b = m.battle.find(x => x.skill === 'Berserk')!;
    expect(b.ability).toMatch(/^berserk\//);
    expect(m.skills.Berserk!.star).toBeGreaterThanOrEqual(1);
    // Give both generated abilities time to fire before the target falls.
    const r = runFight(fin([fightMerc(s, m, maxHp(m))], [foe('x', 300, 0.1)]), seedRng(1));
    expect(r.won).toBe(true);
    expect(r.skillUse[m.id]).toContain('Berserk');
  });

  it('Mighty Attack: Strength+ lands on the merc after its hit and adds 30% to its next hit, then is spent', () => {
    const r = run(fin([fm('a', ['berserk/mighty-attack'])], [foe('x', 1e6, 0.1)], { retreatAt: 31 }));
    const base = fm('a', ['berserk/mighty-attack']).abilities[0]!.hit;
    let held = false, boosted = 0, plain = 0;
    for (const e of r.events) {
      if (e.t === 'token' && e.unit === 'a' && e.token === 'strength+') held = true;
      if (e.t === 'hit' && e.from === 'a') {
        expect(e.amount).toBeCloseTo(held ? base * (1 + P.fight.strengthPlus) : base, 1);
        held ? boosted++ : plain++;
        held = false;
      }
    }
    expect(plain).toBe(1); // only the first: each hit leaves the next one boosted
    expect(boosted).toBeGreaterThan(5);
    // Strength (Holy Magic's) stays at 15%; a held Strength+ is not overwritten by the weaker one
    expect(P.fight.strength).toBe(0.15);
  });

  it('Mighty Bracing Attack: Block+ cuts the next foe hit the merc takes by 30%, then is spent', () => {
    const r = run(fin([fm('a', ['berserk/mighty-bracing-attack'], { hp: 1e6, maxHp: 1e6 })], [foe('x', 1e6, 10, 1)], { retreatAt: 60 }));
    let held = false, cut = 0, full = 0;
    for (const e of r.events) {
      if (e.t === 'token' && e.unit === 'a' && e.token === 'block+') held = true;
      if (e.t === 'hit' && e.to === 'a' && !e.dodged) {
        expect(e.amount).toBeCloseTo(held ? 10 * (1 - P.fight.blockPlus) : 10, 1);
        held ? cut++ : full++;
        held = false;
      }
    }
    expect(cut).toBe(r.events.filter(e => e.t === 'token' && e.token === 'block+').length);
    expect(cut).toBeGreaterThan(3);
    expect(full).toBeGreaterThan(cut);
    // its own hits after the first carry Strength+ too
    const own = hits(r.events, 'a'), base = fm('a', ['berserk/mighty-bracing-attack']).abilities[0]!.hit;
    expect(own[0]!.amount).toBeCloseTo(base, 1);
    expect(own[1]!.amount).toBeCloseTo(base * (1 + P.fight.strengthPlus), 1);
  });

  it('Desperate Attack: only below half max HP, every cooldown of its merc runs twice as fast', () => {
    const gaps = (hp: number, abs: string[], name: string, hit = 0, timer = 3): number[] => {
      const r = run(fin([fm('a', abs, { hp, maxHp: 100 })], [foe('x', 1e6, hit, timer)], { retreatAt: 60 }));
      const at = hits(r.events, 'a').filter(h => h.ability === name).map(h => h.at);
      return at.slice(1).map((x, i) => Math.round((x - at[i]!) * 10) / 10);
    };
    // alone: 5 s at full HP, 2.5 s from the start below half
    expect(new Set(gaps(100, ['berserk/desperate-attack'], 'Desperate Attack'))).toEqual(new Set([5]));
    expect(new Set(gaps(40, ['berserk/desperate-attack'], 'Desperate Attack'))).toEqual(new Set([2.5]));
    expect(new Set(gaps(50, ['berserk/desperate-attack'], 'Desperate Attack'))).toEqual(new Set([5])); // half is not below half
    // all its cooldowns: the merc's other ability speeds up too; without the passive nothing changes
    const mean = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
    expect(mean(gaps(40, ['berserk/desperate-attack', 'dual-wield/quick-strike'], 'Quick Strike'))).toBeLessThan(1.3);
    expect(mean(gaps(100, ['berserk/desperate-attack', 'dual-wield/quick-strike'], 'Quick Strike'))).toBeGreaterThan(1.9);
    expect(new Set(gaps(40, ['dual-wield/quick-strike'], 'Quick Strike'))).toEqual(new Set([2]));
    // crossing mid-fight: 1 HP a second from 60 crosses below 50 near 10 s; slow before, fast after
    const r = run(fin([fm('a', ['berserk/desperate-attack'], { hp: 60, maxHp: 100 })], [foe('x', 1e6, 1, 1)], { retreatAt: 40 }));
    const on = r.events.find(e => e.t === 'token' && e.token === 'haste')!;
    expect(on.at).toBeGreaterThan(9);
    expect(on.at).toBeLessThan(12.5);
    const at = hits(r.events, 'a').map(h => h.at);
    expect(at[0]).toBeCloseTo(5, 1);
    expect(at[1]).toBeCloseTo(10, 1);
    for (let i = 3; i < at.length; i++) expect(at[i]! - at[i - 1]!).toBeCloseTo(2.5, 1);
  });

  it('prices: each sits at 100%/s on the table; the effect text the AI sees has no numbers or token names', () => {
    for (const a of SKILL_ABILITIES.Berserk!.abilities) {
      expect(worthOf(a.id), a.id).toBeCloseTo(100, 6);
      expect(plainEffect(a.effect), a.id).not.toMatch(/\d|Strength|Block|Passive|HP/);
    }
    expect(plainEffect(ABILITIES['berserk/mighty-attack']!.effect)).toBe("hits the target, makes the merc's own next hit much stronger");
  });
});

describe('combat.md checklist: mods', () => {
  const rolls = (star: number) => { const r = seedRng(star * 100); return Array.from({ length: 400 }, (_, i) => rollBattleSkill(r, BATTLE_SKILLS[i % BATTLE_SKILLS.length]!, star)); };

  it('C15: a mod count never exceeds 5, and zero mods appear only at 1★ or 1½★', () => {
    for (let st = 1; st <= 5; st += 0.5) for (const b of rolls(st)) {
      expect(b.mods.length).toBeLessThanOrEqual(5);
      if (st >= 2) expect(b.mods.length).toBeGreaterThan(0);
    }
    expect(rolls(1).some(b => b.mods.length === 0)).toBe(true);
  });

  it('C16: no ability has two conversion mods, or a conversion to its own type', () => {
    for (let st = 1; st <= 5; st += 0.5) for (const b of rolls(st)) {
      const conv = b.mods.filter(m => m.mod === 'to');
      expect(conv.length).toBeLessThanOrEqual(1);
      if (conv[0]) expect(conv[0].type).not.toBe(SKILL_ABILITIES[b.skill]!.damageType);
    }
  });

  it('D-0294: a conversion changes the hit\'s type (+8%); Heavy lengthens the cooldown and enlarges the hit', () => {
    const s = newGame({ seed: 4 }), m = gameMerc(s, ['dual-wield/quick-strike']);
    m.battle[0]!.mods = [{ mod: 'to', type: 'Fire' }, { mod: 'Heavy' }];
    const fa = fightMerc(s, m, 100).abilities[0]!;
    expect(fa.damageType).toBe('Fire');
    expect(fa.cooldown).toBeCloseTo(fightMerc(s, { ...m, battle: [{ ...m.battle[0]!, mods: [] }] }, 100).abilities[0]!.cooldown * 1.5, 6);
    const r = run(fin([{ ...fm('a', []), abilities: [{ ...fa, cooldown: 3 }] }], [foe('x')], { weak: 'Fire', retreatAt: 3.05 }));
    expect(hits(r.events, 'a')[0]!.amount).toBeCloseTo(fa.hit * (1 + P.fight.mods.convert + P.fight.mods.heavyDmg) * P.fight.typeWeak, 1);
  });
});

describe('combat.md checklist: foes and battle mods', () => {
  const boards = (): Quest[] => Array.from({ length: 40 }, (_, i) => newGame({ seed: 100 + i }).quest.board).flat();

  it('C17: Swarm fights have 5 foes, Single target fights 1, others 2–4', () => {
    for (const q of boards()) q.nodes.forEach((n, i) => {
      if (n.kind !== 'fight') return;
      const foes = makeFoes(q, i);
      expect(foes.length).toBe(n.foes);
      if (q.mods.includes('Swarm')) expect(n.foes).toBe(5);
      else if (q.mods.includes('Single target')) expect(n.foes).toBe(1);
      else { expect(n.foes).toBeGreaterThanOrEqual(2); expect(n.foes).toBeLessThanOrEqual(4); }
    });
  });

  it('C18: Weak, Resistant and Immune come from the family table; Unknown takes a dealt pair or none', () => {
    for (const q of boards()) {
      if (q.family === 'Unknown') { if (q.weak) expect(q.resist).not.toBe(q.weak); else expect(q.resist).toBeNull(); }
      else expect({ weak: q.weak, resist: q.resist }).toEqual(FAMILY_TYPES[q.family]);
      if (q.immune) expect(q.difficulty).toBe('hard');
    }
  });

  it('C19: Evasive cuts the next hit on a foe by 75% and renews every 4 s', () => {
    const m = fm('a', ['dual-wield/quick-strike']), full = m.abilities[0]!.hit;
    const r = run(fin([m], [foe('x')], { mods: ['Evasive'], retreatAt: 16.05 }));
    const amounts = hits(r.events, 'a').map(h => [h.at, h.amount] as const);
    // hits at 2, 4, 6 … ; shields up at the start and at 4, 8, 12, 16: the hits at 2 and every 4 s are cut, the rest land full
    for (const [at, amt] of amounts) expect(amt).toBeCloseTo(at === 2 || at % 4 === 0 ? full * (1 - P.fight.evasiveCut) : full, 1);
    expect(amounts.some(([, a]) => near(a, full, 0.1))).toBe(true);
  });

  it('D-0294: Cleaving sends 10% of the hit (mods included) to every other foe; Evasive never cuts it', () => {
    const m = fm('a', ['dual-wield/quick-strike']), full = m.abilities[0]!.hit;
    const cm = { ...m, abilities: [{ ...m.abilities[0]!, mods: [{ mod: 'Cleaving' as const }, { mod: 'Potent' as const }] }] };
    const r = run(fin([cm], [foe('x'), foe('y'), foe('z')], { mods: ['Evasive'], retreatAt: 2.05 }));
    const [x, y, z] = hits(r.events, 'a');
    const hit = full * (1 + P.fight.mods.potent);
    expect(x!.amount).toBeCloseTo(hit * (1 - P.fight.evasiveCut), 1);
    for (const h of [y!, z!]) expect(h.amount).toBeCloseTo(full * (1 + P.fight.mods.potent) * P.fight.mods.cleaving, 1);
  });

  it('C20: Thorns hurts the attacker on every landed hit, except a Warded ability', () => {
    const m = fm('a', ['dual-wield/quick-strike']);
    const r = run(fin([m], [foe('x', 1e6, 5)], { mods: ['Thorns'], retreatAt: 20 }));
    const thorns = r.events.filter(e => e.t === 'hit' && e.thorns);
    expect(thorns.length).toBe(hits(r.events, 'a').length);
    for (const t of thorns) expect(t.t === 'hit' && t.amount).toBeCloseTo(P.fight.thornsShare * 5, 1);
    const warded = { ...m, abilities: [{ ...m.abilities[0]!, mods: [{ mod: 'Warded' as const }] }] };
    expect(run(fin([warded], [foe('x', 1e6, 5)], { mods: ['Thorns'], retreatAt: 20 })).events.some(e => e.t === 'hit' && e.thorns)).toBe(false);
  });

  it('C21: Regenerating foes heal over time, and none heals under a no-heal effect', () => {
    const heals = (ab: string, mods: BattleMod[] = ['Regenerating']) => run(fin([fm('a', [ab])], [foe('x', 5000, 0.1)], { mods, retreatAt: 30 })).events.filter(e => e.t === 'heal' && e.unit === 'x');
    expect(heals('dual-wield/quick-strike').length).toBeGreaterThan(0);
    expect(heals('dual-wield/quick-strike', [])).toEqual([]);
    expect(heals('dual-wield/wounding-quick-strike')).toEqual([]); // no heal for 3 s on a 2 s cooldown: never heals
    // the Wounding mod does the same
    const m = fm('a', ['dual-wield/quick-strike']);
    const wm = { ...m, abilities: [{ ...m.abilities[0]!, mods: [{ mod: 'Wounding' as const }] }] };
    expect(run(fin([wm], [foe('x', 5000, 0.1)], { mods: ['Regenerating'], retreatAt: 30 })).events.some(e => e.t === 'heal' && e.unit === 'x')).toBe(false);
  });

  it('C22: normal foes share HP, hit and timer from the level table; the boss has bigger ones', () => {
    const q = newGame({ seed: 9 }).quest.board[2]!;
    q.size = 2; q.star = 2; q.level = 8; q.difficulty = 'easy'; q.mods = []; // E-0039 r7: no difficulty or mod threat (balance-r7.test)
    q.nodes = [{ kind: 'fight', foes: 4, boss: false, gold: 0, drop: null }, { kind: 'fight', foes: 3, boss: true, gold: 0, drop: null }];
    const row = P.fight.table[7]!, g = 2 * P.quest.starFoeFactor * P.quest.sizeThreat[1]!; // BT-003: a squad of 2's foes
    const plain = makeFoes(q, 0);
    expect(new Set(plain.map(f => `${f.hp}/${f.hit}/${f.timer}`)).size).toBe(1);
    expect(plain.reduce((a, f) => a + f.hp, 0)).toBeCloseTo(row.foeHp * g, -1);
    expect(plain[0]!.hit / plain[0]!.timer * 4).toBeCloseTo(row.foeDps * g, 0);
    const bossFight = makeFoes(q, 1), boss = bossFight.find(f => f.boss)!, normal = bossFight.find(f => !f.boss)!;
    expect(bossFight.filter(f => f.boss).length).toBe(1);
    expect(boss.hp).toBeGreaterThan(normal.hp);
    expect(boss.hit).toBeGreaterThan(normal.hit);
    expect(boss.name).toBe(q.bossName);
  });

  it('D-0295: the boss\'s place in the line depends on the boss, not always the back; the same quest gives the same line', () => {
    const places = new Set<number>();
    for (const q of boards()) q.nodes.forEach((n, i) => {
      if (n.kind !== 'fight' || !n.boss) return;
      const foes = makeFoes(q, i);
      expect(foes.filter(f => f.boss)).toHaveLength(1);
      expect(foes.map(f => f.name)).toEqual(makeFoes(q, i).map(f => f.name));
      if (foes.length >= 3) places.add(foes.findIndex(f => f.boss) / (foes.length - 1));
    });
    expect(places.has(0)).toBe(true);
    expect(places.has(1)).toBe(true);
  });

  it('C23: each foe\'s first attack comes at a random offset within its timer, then on its timer', () => {
    const r = run(fin([fm('a', [], { hp: 1e6, maxHp: 1e6 })], [foe('x', 1, 1, 3), foe('y', 1, 1, 3), foe('z', 1, 1, 3), foe('w', 1, 1, 3)], { retreatAt: 20 }));
    const firsts = ['x', 'y', 'z', 'w'].map(id => hits(r.events, id)[0]!.at);
    for (const f of firsts) { expect(f).toBeGreaterThan(0); expect(f).toBeLessThanOrEqual(3); }
    expect(new Set(firsts).size).toBeGreaterThan(1);
    for (const id of ['x', 'y']) { const at = hits(r.events, id).map(h => h.at); for (let i = 1; i < at.length; i++) expect(at[i]! - at[i - 1]!).toBeCloseTo(3, 5); }
  });

  it('C30: a hit of type X does more to a foe Weak to X, less to one Resistant, nothing to one Immune; foe hits are untyped', () => {
    const m = fm('a', ['fire-magic/quick-strike']), base = m.abilities[0]!.hit;
    const first = (o: Partial<FightInput>) => run(fin([m], [foe('x', 1e6, 7)], { ...o, retreatAt: 2.05 }));
    expect(hits(first({ weak: 'Fire' }).events, 'a')[0]!.amount).toBeCloseTo(base * P.fight.typeWeak, 1);
    expect(hits(first({ resist: 'Fire' }).events, 'a')[0]!.amount).toBeCloseTo(base * P.fight.typeResist, 1);
    expect(hits(first({ resist: 'Fire', immune: true }).events, 'a')[0]!.amount).toBe(0);
    expect(hits(first({ resist: 'Physical' }).events, 'a')[0]!.amount).toBeCloseTo(base, 1);
    for (const o of [{ weak: 'Physical' as const }, { resist: 'Physical' as const, immune: true }, {}]) {
      for (const h of hits(run(fin([fm('b', [])], [foe('x', 1e6, 7)], { ...o, retreatAt: 10 })).events, 'x')) expect(h.amount).toBe(7);
    }
  });
});

describe('combat.md checklist: HP, injuries, wipes (with the quest run)', () => {
  it('C24/C27: a merc at 0 HP leaves the fight downed; every merc out is a wipe', () => {
    const r = run(fin([fm('a', ['two-handed/heavy-strike'], { hp: 5 }), fm('b', [], { hp: 5 })], [foe('x', 1e6, 10, 1)]));
    expect(r.outcome).toBe('wipe');
    expect(r.mercs).toEqual([{ id: 'a', hp: 0, downed: true }, { id: 'b', hp: 0, downed: true }]);
    const after = r.events.findIndex(e => e.t === 'down' && e.unit === 'a');
    expect(r.events.slice(after + 1).some(e => e.t === 'hit' && (e.from === 'a' || e.to === 'a'))).toBe(false);
  });

  /** A game on its run screen: board quest 1 at squad size `size`, the squad by fill, the run's foes at `level`. */
  function inRun(seed: number, level: number, size: 1 | 2 = 1): GameState {
    let s = newGame({ seed });
    s.quest.board[0]!.size = size;
    for (const id of ['q1', 'fill', 'ok', 'end']) {
      const c = choices(s).find(x => x.id === id);
      expect(c, `${id}: ${choices(s).map(x => x.id).join(' ')}`).toBeDefined();
      s = step(s, c!.cmd).state;
    }
    s.quest.run!.quest.level = level;
    return s;
  }
  const go = (s: GameState): { s: GameState; ev: FightEvent[] } => { const r = step(s, choices(s).find(c => c.id === 'go')!.cmd); return { s: r.state, ev: r.events as FightEvent[] }; };

  it('C25: HP carries between a quest\'s fights and is full again at the base', () => {
    let seen = 0;
    for (let seed = 1; seed <= 6; seed++) {
      let s = inRun(seed, 2);
      const id = s.quest.run!.squad[0]!;
      let fights = 0;
      for (let k = 0; k < 12 && !s.quest.run!.result; k++) {
        const isFight = s.quest.run!.quest.nodes[s.quest.run!.at]!.kind === 'fight', before = s.quest.run!.hp[id]!;
        const r = go(s); s = r.s;
        if (!isFight) continue;
        const first = r.ev.find(e => e.t === 'hit' && e.to === id && !e.dodged);
        if (fights++ > 0 && first && first.t === 'hit' && !s.quest.run!.injuries[id]?.length) { expect(first.hp).toBeCloseTo(before - first.amount, -0.5); seen++; }
      }
      for (let k = 0; k < 4 && s.phase !== 'plan'; k++) s = step(s, choices(s).find(c => c.id === 'next')!.cmd).state;
      for (const m of s.roster.mercs) expect(m.hp).toBe(maxHp(m));
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('C24: a merc at 0 HP gains 1 injury and starts the next fight at 1 HP (+ D-0324\'s heal after a won fight)', () => {
    let seen = 0;
    for (let seed = 1; seed <= 30 && seen < 2; seed++) {
      let s = inRun(seed, 4, 2);
      for (let k = 0; k < 12 && !s.quest.run!.result; k++) {
        const isFight = s.quest.run!.quest.nodes[s.quest.run!.at]!.kind === 'fight';
        const before = Object.fromEntries(s.roster.mercs.map(m => [m.id, m.injuries.length]));
        s = go(s).s;
        if (!isFight || s.quest.run!.result) continue;
        for (const [id, inj] of Object.entries(s.quest.run!.injuries)) {
          const m = s.roster.mercs.find(x => x.id === id);
          if (!m || m.injuries.length === before[id]) continue;
          expect(m.injuries.length).toBe(before[id]! + 1);
          expect(s.quest.run!.hp[id]).toBeCloseTo(Math.min(maxHp(m), 1 + Math.round(P.fight.healAfterFight * maxHp(m))));
          expect(inj.length).toBeGreaterThan(0);
          seen++;
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('C26/C27: the 4th injury kills; when every merc is out the quest ends as a wipe', () => {
    let s = inRun(12, 14);
    const id = s.quest.run!.squad[0]!;
    s.roster.mercs.find(m => m.id === id)!.injuries = [0, 1, 2].map(i => ({ name: 'Fever', attr: 'CON' as const, wp: 0, week: i }));
    for (let k = 0; k < 12 && !s.quest.run!.result; k++) s = go(s).s;
    expect(s.quest.run!.result).toBe('wipe');
    expect(s.roster.mercs.some(m => m.id === id)).toBe(false);
  });
});

describe('combat.md checklist: AI off, the log', () => {
  it('C28: with the AI off, fights, foe names and ability picks resolve from the engine\'s deals', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const s = newGame({ seed });
      for (const q of s.quest.board) {
        expect(q.foeNames.length).toBeGreaterThan(0);
        expect(q.bossName).toBeTruthy();
        q.nodes.forEach((n, i) => { if (n.kind === 'fight') for (const f of makeFoes(q, i)) expect(f.name).toBeTruthy(); });
      }
      for (const m of s.roster.mercs) for (const b of m.battle) expect(SKILL_ABILITIES[b.skill]!.abilities.some(a => a.id === b.ability)).toBe(true);
    }
  });

  it('C29: the text UI logs every hit as a line', () => {
    const r = run(fin([fm('a', ['two-handed/splash-attack', 'throwing/random-hits'])], [foe('x', 300, 2), foe('y', 300, 2)], { mods: ['Thorns'] }));
    const hs = r.events.filter(e => e.t === 'hit');
    expect(hs.length).toBeGreaterThan(5);
    for (const e of r.events) expect(eventLine(e).length).toBeGreaterThan(0);
    for (const h of hs) expect(eventLine(h)).toMatch(/^\d+\.\ds /);
  });
});

describe('Power and the estimate', () => {
  it('Power: 0 with no ability; about 20 for a bare Lv 1 merc with two abilities, 10 with two weak ones (D-0331); grows with level and mods', () => {
    const s = newGame({ seed: 5 });
    const idle = newMerc(s, { battle: 0 });
    idle.attrs = { STR: 10, DEX: 10, INT: 10, CHA: 10, CON: 10 }; idle.traits = [];
    expect(idle.weak).toHaveLength(2);
    expect(power(s, idle)).toBe(10);
    expect(power(s, { ...idle, weak: [] })).toBe(0);
    const m = gameMerc(s, ['dual-wield/quick-strike', 'two-handed/heavy-strike']);
    m.attrs = { STR: 10, DEX: 10, INT: 10, CHA: 10, CON: 10 }; m.traits = [];
    expect(power(s, m)).toBe(20);
    const hi = gameMerc(s, ['dual-wield/quick-strike', 'two-handed/heavy-strike'], 8);
    hi.attrs = m.attrs; hi.traits = [];
    expect(power(s, hi)).toBeGreaterThan(power(s, m) * 3);
    m.battle[0]!.mods = [{ mod: 'Potent' }];
    expect(power(s, m)).toBe(21);
  });

  it('estimateFight: draws no rng, rises with the squad, falls with the foes, and tracks the sim', () => {
    const squad = (n: number) => Array.from({ length: n }, (_, i) => fm(`m${i}`, ['dual-wield/quick-strike', 'polearm/sure-strike']));
    const foes = (hp: number) => [foe('x', hp, 6), foe('y', hp, 6)];
    const e1 = estimateFight(fin(squad(1), foes(800))), e3 = estimateFight(fin(squad(3), foes(800)));
    expect(e3.win).toBeGreaterThan(e1.win);
    expect(e3.ratio).toBeGreaterThan(e1.ratio);
    expect(estimateFight(fin(squad(1), foes(3000))).win).toBeLessThan(e1.win);
    expect(estimateFight(fin(squad(1), foes(800), { resist: 'Physical', immune: true })).note).toBe('stalls');
    // tracks the sim: a safe estimate wins, an outmatched one loses
    const sim = (i: FightInput) => Array.from({ length: 20 }, (_, k) => run(i, k)).filter(r => r.won).length / 20;
    const easy = fin(squad(2), foes(300)), hard = fin(squad(1), [foe('x', 5000, 30), foe('y', 5000, 30)]);
    expect(estimateFight(easy).win).toBeGreaterThan(0.9);
    expect(sim(easy)).toBeGreaterThan(0.9);
    expect(estimateFight(hard).win).toBeLessThan(0.1);
    expect(sim(hard)).toBeLessThan(0.1);
  });

  it('estimateQuest: one estimate per fight node, HP carried', () => {
    const s = newGame({ seed: 6 }), q = s.quest.board[2]!, fighter = s.roster.mercs.find(m => m.battle.length)!;
    const e = estimateQuest(s, q, [fighter.id]);
    expect(e.fights.length).toBe(q.nodes.filter(n => n.kind === 'fight').length);
    expect(e.win).toBeLessThanOrEqual(Math.min(...e.fights.map(f => f.win)));
  });

  it('runs cheaply: 1,000 three-merc fights well under a few seconds', () => {
    const i = fin([0, 1, 2].map(k => fm(`m${k}`, ['dual-wield/quick-strike', 'shooting/random-hits'])), [foe('x', 600, 3), foe('y', 600, 3), foe('z', 600, 3), foe('w', 600, 3), foe('v', 600, 3)], { mods: ['Evasive', 'Regenerating'] });
    const t0 = performance.now();
    for (let k = 0; k < 1000; k++) run(i, k);
    expect(performance.now() - t0).toBeLessThan(5000);
  });
});

describe('E-0043 r8b: the foes\' form', () => {
  it('scales every foe hit of one fight by one factor within the spread, and varies from fight to fight', () => {
    P.fight.formSpread = 0.3;
    try {
      const firsts = new Set<number>();
      for (let seed = 1; seed <= 40; seed++) {
        const r = run(fin([fm('a', [], { hp: 1e6, maxHp: 1e6 })], [foe('x', 1e6, 10), foe('y', 1e6, 10)], {}), seed);
        const taken = r.events.filter((e): e is Hit => e.t === 'hit' && e.to === 'a').map(h => h.amount);
        expect(taken.length).toBeGreaterThan(5);
        for (const h of taken) expect(h).toBeCloseTo(taken[0]!, 1); // one factor a fight, every foe
        const f = taken[0]! / 10, w = Math.exp(0.3 * Math.sqrt(3));
        expect(f).toBeGreaterThanOrEqual(1 / w - 0.01); expect(f).toBeLessThanOrEqual(w + 0.01);
        firsts.add(Math.round(f * 100));
      }
      expect(firsts.size).toBeGreaterThan(20);
    } finally { P.fight.formSpread = 0; }
  });
});

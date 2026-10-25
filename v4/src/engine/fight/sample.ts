// A small hand-written skirmish so the fight is playable before the data port lands (src/engine/data/ replaces it).

import { P } from '../params';
import type { Ability, Role, Stats, Unit } from '../types';
import { mercHpRaw, roundMaxHp, expectedMercHp } from '../data/hp';

const RES0 = (): Unit['resist'] => ({ defense: { Physical: 0, Fire: 0, Frost: 0, Lightning: 0, Chaos: 0 }, ...P.resistStart });

function base(id: string, side: Unit['side'], name: string, emoji: string, hp: number, level: number): Unit {
  return {
    id, side, name, emoji, size: 1, level, maxHp: hp, hp, shield: 0, stress: 0, injuries: [], resist: RES0(), stunBonus: 0,
    tokens: [], states: [], stacks: [], cooldowns: {}, uses: {}, abilities: [], equipped: [], deathsDoor: false, dead: false, corpse: false,
  };
}
const stats = (s: Partial<Stats>): Stats => ({ STR: 10, DEX: 10, INT: 10, CHA: 10, CON: 10, LUK: 10, ...s });
const ab = (id: string, a: Omit<Ability, 'id' | 'name' | 'effects'> & { effects?: Ability['effects']; name?: string }): Ability => ({ id, name: a.name ?? id.split('|')[1]!, effects: [], ...a });

export function sampleMercs(level: number): Unit[] {
  const lv = Math.max(1, level);
  const brann: Unit = {
    ...base('m1', 'merc', 'Brann', '⚔', roundMaxHp(mercHpRaw(lv, 12)), lv), style: 'twohanded', stats: stats({ STR: 13, CON: 12, DEX: 9 }),
    skills: { 'Two-handed': { level: lv, attrs: ['STR'] }, Defender: { level: lv, attrs: ['CON'] } },
    abilities: [
      ab('Two-handed|Heavy Strike', { skill: 'Two-handed', from: [1, 2], target: { side: 'foe', ranks: [1, 2] }, hit: { power: 1.1, type: 'Physical' } }),
      ab('Two-handed|Sweeping Cut', { skill: 'Two-handed', from: [1, 2], target: { side: 'foe', ranks: [1, 2], area: 'all' }, hit: { power: 0.6, type: 'Physical' }, cost: { cd: 1 } }),
      ab('Two-handed|Stunning Blow', { skill: 'Two-handed', from: [1], target: { side: 'foe', ranks: [1] }, hit: { power: 0.5, type: 'Physical' }, effects: [{ k: 'token', token: 'stun' }], cost: { cd: 2 } }),
      ab('Defender|Guard Ally', { skill: 'Defender', from: [1, 2], target: { side: 'ally', other: true }, effects: [{ k: 'state', state: 'guarded', turns: 2 }, { k: 'token', token: 'block', to: 'self', copies: 1 }] }),
    ],
  };
  const ysolde: Unit = {
    ...base('m2', 'merc', 'Ysolde', '🏹', roundMaxHp(mercHpRaw(lv, 9)), lv), style: 'shooting', stats: stats({ DEX: 13, LUK: 11, CON: 9 }),
    skills: { Shooting: { level: lv, attrs: ['DEX'] }, 'Dirty Fighting': { level: lv, attrs: ['STR', 'DEX'] } },
    abilities: [
      ab('Shooting|Aimed Shot', { skill: 'Shooting', from: [2, 3, 4], target: { side: 'foe', ranks: [2, 3, 4] }, hit: { power: 1.0, type: 'Physical' } }),
      ab('Shooting|Bleeding Arrow', { skill: 'Shooting', from: [2, 3, 4], target: { side: 'foe' }, hit: { power: 0.6, type: 'Physical' }, effects: [{ k: 'stack', stack: 'bleed' }] }),
      ab('Shooting|Three-Foe Shot', { skill: 'Shooting', from: [3, 4], target: { side: 'foe', area: 'all' }, hit: { power: 0.4, type: 'Physical' }, cost: { cd: 2 } }),
      ab('Dirty Fighting|Hook and Pull', { skill: 'Dirty Fighting', from: [2, 3], target: { side: 'foe', ranks: [2, 3, 4] }, hit: { power: 0.4, type: 'Physical' }, effects: [{ k: 'pull', n: 1 }, { k: 'state', state: 'marked', turns: 2 }] }),
    ],
  };
  const mira: Unit = {
    ...base('m3', 'merc', 'Mira', '🔥', roundMaxHp(mercHpRaw(lv, 10)), lv), style: 'mage', stats: stats({ INT: 13, STR: 11, LUK: 10 }),
    skills: { 'Fire Magic': { level: lv, attrs: ['STR', 'INT'] }, Doctor: { level: lv, attrs: ['INT'] } },
    abilities: [
      ab('Fire Magic|Firebolt', { skill: 'Fire Magic', from: [2, 3, 4], target: { side: 'foe', ranks: [1, 2, 3] }, hit: { power: 0.9, type: 'Fire' }, effects: [{ k: 'elementStack' }] }),
      ab('Fire Magic|Fire Wave', { skill: 'Fire Magic', from: [3, 4], target: { side: 'foe', ranks: [1, 2], area: 'all' }, hit: { power: 0.5, type: 'Fire' }, cost: { cd: 2 } }),
      ab('Doctor|Mend', { skill: 'Doctor', from: [2, 3, 4], target: { side: 'ally' }, effects: [{ k: 'heal', power: 1.0 }] }),
      ab('Doctor|Soothing Regen', { skill: 'Doctor', from: [2, 3, 4], target: { side: 'ally' }, effects: [{ k: 'stack', stack: 'regen' }] }),
    ],
  };
  for (const m of [brann, ysolde, mira]) m.equipped = m.abilities.map(a => a.id);
  return [brann, ysolde, mira];
}

export function sampleFoes(level: number): Unit[] {
  const lv = Math.max(1, level);
  const hit = P.foeHitShare * expectedMercHp(lv), hpStd = 16 * (1 + P.foeHpSlope * (lv - 1));
  const foe = (id: string, name: string, emoji: string, role: Role, abilities: Ability[]): Unit => ({
    ...base(id, 'foe', name, emoji, Math.max(1, Math.round(hpStd * P.roleHp[role])), lv), role, family: 'Bandits', star: 1, abilities,
  });
  return [
    foe('f1', 'Bandit Brawler', '🪓', 'Bruiser', [
      ab('Bandit|Club', { skill: 'Bandit', from: [1, 2], target: { side: 'foe', ranks: [1, 2] }, hit: { power: 1, dmg: Math.round(hit), type: 'Physical' }, ai: { weight: 3, rule: 'front' } }),
      ab('Bandit|Knock Down', { skill: 'Bandit', from: [1], target: { side: 'foe', ranks: [1] }, hit: { power: 0.5, dmg: Math.round(hit * 0.5), type: 'Physical' }, effects: [{ k: 'token', token: 'stun' }], cost: { cd: 2 }, ai: { weight: 1 } }),
    ]),
    foe('f2', 'Bandit Cutthroat', '🗡', 'Skirmisher', [
      ab('Bandit|Stab', { skill: 'Bandit', from: [1, 2, 3], target: { side: 'foe', ranks: [1, 2, 3] }, hit: { power: 0.8, dmg: Math.round(hit * 0.8), type: 'Physical' }, effects: [{ k: 'stack', stack: 'bleed' }], ai: { rule: 'lowestHp' } }),
    ]),
    foe('f3', 'Bandit Archer', '🎯', 'Striker', [
      ab('Bandit|Spot Prey', { skill: 'Bandit', from: [2, 3, 4], target: { side: 'foe' }, effects: [{ k: 'state', state: 'marked', turns: 2 }], cost: { cd: 2 }, ai: { weight: 1 } }),
      ab('Bandit|Prey Shot', { skill: 'Bandit', from: [2, 3, 4], target: { side: 'foe' }, hit: { power: 1, dmg: Math.round(hit), type: 'Physical', mods: [{ k: 'moreVs', cond: { k: 'targetHas', status: 'marked' }, more: 0.5 }] }, ai: { weight: 2, rule: 'back' } }),
    ]),
  ];
}

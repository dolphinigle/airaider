// engine/fight/abilities: the 47 battle abilities (D-0333's Berserk three included) and D-0331's five weak ones as structured specs, hand-mapped from each ability's effect text in
// docs/battle-abilities.html (ported to data/abilities.json; D-0296, D-0306). The %/s and the cooldown are read from the data;
// this table adds what the free text says: the shape, the splash share, the hit count, sure hits, tokens and passives.
// test/fight.test.ts checks every data ability has a spec here, that the spec agrees with its effect text, and the price.

import { P } from '../params';
import { ABILITIES, SKILL_ABILITIES, type AbilityDef } from '../data';

/** combat.md "Targets and shapes": single (the front foe), splash, all, two-foe, back line, random (rolled per hit). */
export type Shape = 'single' | 'splash' | 'all' | 'two' | 'back' | 'random';
export type TokenKind = 'weak' | 'weak+' | 'strength' | 'noHeal';
/** Who gets the token (combat.md Open details "Token holders"): the foe(s) hit, every foe, a random squad mate, every merc, any merc. */
export type TokenWho = 'hit' | 'foes' | 'ally' | 'allies' | 'selfOrAlly';
/** D-0333: tokens an ability puts on its own merc after the hit: Strength+ (its next hit +30%), Block+ (the next hit it takes −30%). */
export type SelfToken = 'strength+' | 'block+';

export interface AbilitySpec {
  shape: Shape;
  splash?: number;         // %/s to every other foe (Splash)
  hits?: number;           // Random Hits: the %/s split into this many hits, each at its own random foe (D-0296, D-0306)
  sure?: boolean;          // can't be dodged: ignores Evasive's cut (D-0293, D-0295)
  token?: { kind: TokenKind; who: TokenWho };
  self?: SelfToken[];      // D-0333: tokens on the merc itself, after the hit
  passive?: { dodge?: number; guard?: number; haste?: boolean }; // fixed from the first second, never stacking with use (D-0296); haste: below half HP every cooldown of the merc runs twice as fast (D-0333)
}

/** D-0296: a battle skill's own passive (Unarmed's +10% dodge), paid by each of its abilities (D-0306). */
export const SKILL_PASSIVE: Record<string, { dodge?: number; guard?: number }> = {
  Unarmed: { dodge: 0.1 },
};

const single: AbilitySpec = { shape: 'single' };
const sure: AbilitySpec = { shape: 'single', sure: true };
const all: AbilitySpec = { shape: 'all' };
const splash35: AbilitySpec = { shape: 'splash', splash: 35 };
const randomHits = (n: number): AbilitySpec => ({ shape: 'random', hits: n });
const tok = (kind: TokenKind, who: TokenWho, base: AbilitySpec = single): AbilitySpec => ({ ...base, token: { kind, who } });

/** The 47, keyed by abilities.json id. Effect text in the comment (battle-abilities.html, D-0296, D-0306). */
export const SPECS: Record<string, AbilitySpec> = {
  // Two-handed (Physical)
  'two-handed/splash-attack': splash35,                             // 65%/s to the target, 35%/s to every other foe
  'two-handed/attack-all-foes': all,                                // 50%/s to every foe
  'two-handed/heavy-strike': single,                                // 100%/s to the target (12 s: slow)
  // Polearm (Physical)
  'polearm/attack-all-foes': all,                                   // 50%/s to every foe
  'polearm/two-foe-attack': { shape: 'two' },                       // 65%/s to the front foe and the one behind it
  'polearm/sure-strike': sure,                                      // 90%/s, can't be dodged
  // Weapon and Shield (Physical)
  'weapon-and-shield/crippling-attack': tok('weak+', 'hit'),        // 70%/s; Weak+ on the foe
  'weapon-and-shield/guarding-attack': { shape: 'single', passive: { guard: 0.1 } }, // 80%/s. Passive: the merc takes 10% less damage
  'weapon-and-shield/weakening-attack': tok('weak', 'foes'),        // 70%/s to the target; Weak on every foe
  // Dual Wield (Physical)
  'dual-wield/quick-strike': single,                                // 100%/s (2 s: fast)
  'dual-wield/wounding-quick-strike': tok('noHeal', 'hit'),         // 80%/s; the foe can't heal for 3s
  'dual-wield/random-quick-strike': randomHits(1),                  // 115%/s to a random foe
  // Single Weapon (Physical)
  'single-weapon/sure-strike': sure,                                // 90%/s, can't be dodged
  'single-weapon/evasive-attack': { shape: 'single', passive: { dodge: 0.1 } }, // 90%/s. Passive: +10% dodge
  'single-weapon/heavy-sure-strike': sure,                          // 90%/s, can't be dodged (9 s: slow)
  // Unarmed (Physical; skill passive +10% dodge, SKILL_PASSIVE)
  'unarmed/quick-strike': single,                                   // 90%/s (pays for the passive)
  'unarmed/heavy-strike': single,                                   // 90%/s (pays for the passive)
  'unarmed/evasive-quick-strike': { shape: 'single', passive: { dodge: 0.1 } }, // 80%/s. Passive: +10% dodge
  // Shooting (Physical)
  'shooting/heavy-sure-strike': sure,                               // 90%/s, can't be dodged
  'shooting/random-hits': randomHits(4),                            // 125%/s, split into 4 hits, each at a random foe
  'shooting/back-line-strike': { shape: 'back', sure: true },       // 90%/s to the last foe in line, can't be dodged
  // Throwing (Physical)
  'throwing/weakening-quick-strike': tok('weak', 'hit'),            // 85%/s; Weak on the foe
  'throwing/random-hits': randomHits(3),                            // 125%/s, split into 3 hits
  'throwing/crippling-attack': tok('weak+', 'hit'),                 // 70%/s; Weak+ on the foe
  // Fire Magic (Fire)
  'fire-magic/splash-attack': splash35,                             // 65%/s Fire to the target, 35%/s to every other foe
  'fire-magic/quick-strike': single,                                // 100%/s Fire
  'fire-magic/attack-all-foes': all,                                // 50%/s Fire to every foe
  // Frost Magic (Frost)
  'frost-magic/heavy-strike': single,                               // 100%/s Frost
  'frost-magic/weakening-attack-all': tok('weak', 'hit', all),      // 40%/s Frost to every foe; Weak on each
  'frost-magic/random-hits': randomHits(3),                         // 125%/s Frost, split into 3 hits
  // Lightning Magic (Lightning)
  'lightning-magic/random-hits': randomHits(3),                     // 125%/s Lightning, split into 3 hits
  'lightning-magic/quick-strike': single,                           // 100%/s Lightning
  'lightning-magic/random-heavy-strike': randomHits(1),             // 125%/s Lightning to a random foe
  // Holy Magic (Physical)
  'holy-magic/empowering-attack': tok('strength', 'ally'),          // 85%/s; Strength on an ally
  'holy-magic/rallying-attack': tok('strength', 'allies'),          // 75%/s; Strength on every ally
  'holy-magic/empowering-attack-all': tok('strength', 'ally', all), // 45%/s to every foe; Strength on an ally
  // Dark Magic (Chaos)
  'dark-magic/wounding-attack': tok('noHeal', 'hit'),               // 85%/s Chaos; the foe can't heal for 3s
  'dark-magic/crippling-attack': tok('weak+', 'hit'),               // 70%/s Chaos; Weak+ on the foe
  'dark-magic/empowering-attack': tok('strength', 'selfOrAlly'),    // 85%/s Chaos; Strength on the merc or an ally
  // Animal Companion (Physical)
  'animal-companion/quick-strike': single,                          // 100%/s
  'animal-companion/heavy-strike': single,                          // 100%/s
  'animal-companion/empowering-attack': tok('strength', 'ally'),    // 85%/s; Strength on an ally
  'animal-companion/weakening-attack': tok('weak', 'hit'),          // 85%/s; Weak on the foe
  'animal-companion/random-hits': randomHits(3),                    // 125%/s, split into 3 hits
  // Berserk (Physical; D-0333: self-buffs)
  'berserk/mighty-attack': { shape: 'single', self: ['strength+'] },            // 70%/s; Strength+ on the merc
  'berserk/desperate-attack': { shape: 'single', passive: { haste: true } },    // 40%/s. Passive: below half HP, all its cooldowns twice as fast
  'berserk/mighty-bracing-attack': { shape: 'single', self: ['strength+', 'block+'] }, // 62.5%/s; Strength+ and Block+ on the merc
  // D-0331: the five weak abilities (Physical, no mods, 50%/s on this table)
  'weak/quick-strike': single,                                      // 50%/s (2 s: a 100% hit)
  'weak/heavy-strike': single,                                      // 50%/s (8 s: a 400% hit)
  'weak/random-hits': randomHits(2),                                // 62.5%/s, split into 2 hits (×0.8 random)
  'weak/two-foe-attack': { shape: 'two' },                          // 33.3%/s to the front two foes (×1.5)
  'weak/weakening-strike': tok('weak', 'hit'),                      // 35%/s; Weak on the foe (+15)
};

export const specOf = (id: string): AbilitySpec => SPECS[id] ?? single;
export const skillOfAbility = (id: string): string => Object.values(SKILL_ABILITIES).find(s => s.abilities.some(a => a.id === id))?.skill ?? '';

/**
 * D-0306's price table: an ability's worth in %/s of the merc's base damage to one foe. Area: each foe of "every foe" 2×,
 * a splash 1×, two foes 1.5×; random ×0.8; sure ×1.1; tokens their %/s at a cooldown ≤ 5 s (× 5 ÷ cooldown above), on
 * every foe or ally ×2; can't heal 25%/s while it lasts; a passive of X% is X%/s; a skill's passive is paid by each ability.
 * D-0333: Strength+ and Block+ on self like Weak+ (30%/s, × 5 ÷ cooldown above 5 s); the low-HP haste 60%/s (sketch, E-0047).
 */
export function abilityWorth(def: AbilityDef): number {
  const pr = P.fight.price, spec = specOf(def.id), pct = def.pctPerSec;
  let dmg = spec.shape === 'all' ? pct * pr.every : spec.shape === 'two' ? pct * pr.two : spec.shape === 'splash' ? pct + (spec.splash ?? 0) * pr.splash : pct;
  if (spec.shape === 'random') dmg *= pr.random;
  if (spec.sure) dmg *= pr.sure;
  let extra = 0;
  if (spec.token) {
    const k = spec.token.kind, cdShare = Math.min(1, pr.tokenCd / def.cooldown);
    const many = spec.token.who === 'foes' || spec.token.who === 'allies' || (spec.token.who === 'hit' && spec.shape === 'all') ? pr.onAll : 1;
    if (k === 'noHeal') extra += pr.noHeal * Math.min(1, P.fight.noHealSeconds / def.cooldown);
    else extra += (k === 'weak' ? pr.weak : k === 'weak+' ? pr.weakPlus : pr.strength) * cdShare * many;
  }
  for (const k of spec.self ?? []) extra += (k === 'strength+' ? pr.strengthPlus : pr.blockPlus) * Math.min(1, pr.tokenCd / def.cooldown);
  if (spec.passive?.haste) extra += pr.haste;
  const pas = spec.passive, sp = SKILL_PASSIVE[skillOfAbility(def.id)];
  extra += 100 * ((pas?.dodge ?? 0) + (pas?.guard ?? 0) + (sp?.dodge ?? 0) + (sp?.guard ?? 0));
  return dmg + extra;
}

export const worthOf = (id: string): number => (ABILITIES[id] ? abilityWorth(ABILITIES[id]!) : 0);

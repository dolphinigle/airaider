// The fight's input and output. A fight is a pure function of its input and the rng (combat.md "Simulation"): the quest
// module builds the input from the run, runs it, and applies the result (HP, injuries, skill use) itself.

import type { BattleMod, DamageType } from '../data/content';
import type { AbilityMod } from './roster';

/** One equipped ability as the fight sees it: everything precomputed from the merc (level, attributes, gear, traits). */
export interface FightAbility {
  id: string;              // AbilityDef id
  name: string;
  skill: string;           // its battle skill (for skill XP); a weak ability: its base skill (D-0331)
  weak?: boolean;          // D-0331: a weak ability (half budget, no mods)
  level: number;           // the skill's effective level (trained + gear decimals, after the Morale cap) (D-0304)
  baseDps: number;         // base damage a second per 100%/s at that level (balance.md mercDps; combat.md Open details "Base damage"),
                           // × the merc's damage multiplier (STR, Tall/Short); the hit = %/s × cooldown × baseDps (D-0306)
  damageType: DamageType;  // after any conversion mod
  cooldown: number;        // seconds, after DEX, traits and mods
  hit: number;             // one use's hit on its main target before mods, tokens and types: %/s × the data cooldown × baseDps (D-0306)
  mods: AbilityMod[];
}

export interface FightMerc {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  damageMult: number;      // 1 + STR bonus + Tall/Short (already folded into each ability's baseDps; kept for the log)
  dodge: number;           // 0..1 from passives, mods, traits (base 0)
  damageTaken: number;     // multiplier from passives and mods (1 = none)
  crit: number;            // crit chance
  abilities: FightAbility[]; // exactly 2 in play (D-0331: weak abilities fill the battle skills' gaps); none = stands idle
}

export interface Foe { id: string; name: string; hp: number; maxHp: number; hit: number; timer: number; boss: boolean }

export interface FightInput {
  level: number;           // the quest level (foe table row)
  star: number;            // the quest star (foe strength factor)
  mercs: FightMerc[];      // in squad order; the front is the first living one
  foes: Foe[];             // in line order
  mods: BattleMod[];       // the quest's battle mods
  weak: DamageType | null;
  resist: DamageType | null;
  immune: boolean;
  retreatAt?: number;      // seconds: a Retreat pressed mid-fight cuts it here (D-0326; both UIs: the retreat command's `at`)
}

export type FightOutcome = 'win' | 'wipe' | 'stall' | 'retreat';

export interface FightResult {
  outcome: FightOutcome;
  won: boolean;
  seconds: number;
  events: FightEvent[];    // every hit as a line (D-0315)
  mercs: { id: string; hp: number; downed: boolean }[]; // after the fight; downed = reached 0 HP (the quest adds the injury)
  skillUse: Record<string, string[]>; // battle skills that fired, by merc id
}

/**
 * An estimate for the squad picker, the board and the auto-player (combat.md Power; no rng drawn). power = the squad's
 * effective damage a second × its HP; foePower the same for the foes; ratio = power ÷ foePower (= time to wipe ÷ time to
 * kill); win = a rough win chance; seconds = time to kill; hpLost = the squad HP the fight is expected to cost.
 */
export interface FightEstimate { power: number; foePower: number; ratio: number; win: number; seconds: number; hpLost: number; note: string; sims?: Sims }

/** BT-003: the simulated runs behind a shown win chance: `won` of `of`. An unbroken streak (or none) says so instead of a rounded percentage. */
export interface Sims { won: number; of: number }

/**
 * A quest's odds (E-0043 round 8a: the real fight played out, HP carried, downed mercs back at 1 HP, D-0324's heal, the 4th
 * injury kills): win = the share of runs that clear every fight; fights = each fight's odds given the run reached it;
 * downs = injuries a run on average; hurt = the share of runs where someone goes down; dies = the share where someone dies.
 */
export interface QuestEstimate { win: number; fights: FightEstimate[]; downs: number; hurt: number; dies: number; note: string; sims?: Sims }

export type FightEvent =
  | { t: 'hit'; at: number; from: string; to: string; ability?: string; skill?: string; type?: DamageType; amount: number; hp: number; crit?: boolean; dodged?: boolean; thorns?: boolean; text: string }
  | { t: 'heal'; at: number; unit: string; amount: number; hp: number; text: string }
  | { t: 'token'; at: number; unit: string; token: 'weak' | 'weak+' | 'strength' | 'strength+' | 'block+' | 'haste' | 'noHeal'; text: string } // D-0333: Strength+, Block+, the low-HP haste
  | { t: 'down'; at: number; unit: string; side: 'merc' | 'foe'; text: string }
  | { t: 'fightEnd'; at: number; outcome: FightOutcome; text: string };

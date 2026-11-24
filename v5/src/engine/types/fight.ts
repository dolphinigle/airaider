// The fight's input and output. A fight is a pure function of its input and the rng (combat.md "Simulation"): the quest
// module builds the input from the run, runs it, and applies the result (HP, injuries, skill use) itself.

import type { BattleMod, BattleSkill, DamageType, SkillName, StarredMod } from '../data/content';
import type { AbilityMod } from './roster';
import type { EliteMod } from '../data/battleItems';

/**
 * A merc as the fight sees it (D-0556, D-0561; R102, D-1109): one ability on one timer, the same ability and mod system as a foe's,
 * everything precomputed from the merc (level, attribute factor, traits, relic, the folded mods).
 */
export interface FightMerc {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  cls: BattleSkill;        // its class (D-0631: an improvised attack's too)
  ability: string;         // its ability: a FOE_ABILITIES id ('cleave'), from its class's pool (CLASS_ABILITIES)
  moveName: string;        // its ability's shown name (the AI's; the generic name until it lands)
  improvised?: boolean;    // D-0631: no combat skill: everything it does × P.fight.improvised (its damage a second here; its effects' sizes in the sim)
  skill: SkillName;        // the skill it fights with: its class skill, else its best skill (D-0556 item 1)
  level: number;           // that skill's fighting level (trained, the attribute factor in, floor 1)
  dps: number;             // R94: its damage a second (wpDps × base WP × traits × relic, × the Whetstone, × improvised): its 100 HPS (Foe Archetypes section 4)
  hit: number;             // the ability's 100% hit, whole (R94): dps × the ability's cooldown × Potent, Heavy, Element; the sim takes each part's share
  cooldown: number;        // seconds: the ability's (P.foes.cooldown × slowCd or quickCd), × Quick, Heavy and Tall
  type: DamageType;        // after an Element (D-0633: a Spirit hit is Spirit)
  mods: AbilityMod[];      // its ability and passive mods (the sim plays the ability mods not folded in above)
  crit: number;            // crit chance (Keen and Sharp-eyed in)
  item?: string;           // D-0977: the battle item it carries (data/battleItems id); its hit, max HP and the blessings' buffs already counted in
  spent?: boolean;         // its once-a-quest item (draught, salts) was used in an earlier fight
}

/** E-0387: a foe's version (Foe Archetypes section 3): normal, elite (one rarity step), boss (two). */
export type FoeVersion = 'normal' | 'elite' | 'boss';
/** R98: a starred enemy mod on a foe and its star (Enemy Mods section 2). */
export interface FoeStarMod { mod: 'Tough' | 'Resistant' | 'Strong' | 'Fast' | 'Poisonous'; star: number }
/**
 * A foe in a fight. `hit`: its ability's 100% hit (whole, R94), `timer` its cooldown, both after its static mods (Potent, Heavy, Quick,
 * Strong, Fast). E-0387 (fight/foes.ts dealLine): `arch` its archetype, `ver` its version, `ability` its Foe Archetypes ability id, `mods` its
 * ability mods, `starred` its starred mods; `taken` the share of every hit it takes (Resistant: 1 ÷ f), `poison` its hits' DoT share
 * (starred Poisonous). A hand-built foe without them is a plain Attack.
 */
export interface Foe {
  id: string; name: string; hp: number; maxHp: number; hit: number; timer: number; boss: boolean;
  arch?: string; ver?: FoeVersion; ability?: string; mods?: string[]; starred?: FoeStarMod[]; taken?: number; poison?: number;
}

export interface FightInput {
  level: number;           // the quest level (foe table row)
  mercs: FightMerc[];      // in squad order; the front is the first living one
  foes: Foe[];             // in line order
  mods: BattleMod[];       // the quest's counter mods (R99: on every foe)
  difficulty?: string;     // the card's difficulty: Vampiric's E (R93's balanced squad at the card; absent: E 0)
  weak: DamageType | null;
  resist: DamageType | null;
  immune?: boolean;        // unused since D-1000 (Immune folds into Resist's stars)
  stars?: Partial<Record<StarredMod, number>>; // D-1000: the Resist's star (absent: 1★)
  pack?: Record<string, string>; // R99: the squad's whole pack (merc id -> item id): the T3 counters work squad-wide, carrier down or not
  boss?: boolean;          // a boss fight: the clock starts later (D-0561 item 6)
  elite?: EliteMod;        // D-0982: the nightmare's elite mod
  soft?: boolean;          // D-0990, R99: mitigated by the squad's T4 item (× 1.3, and the squad deals +69%)
}

export type FightOutcome = 'win' | 'wipe' | 'stall';

/** D-0561 item 14: one merc's fight in numbers (the result card): damage dealt, damage taken, HP given (heals and wards it gave). */
export interface FightStat { id: string; dealt: number; taken: number; healed: number }

export interface FightResult {
  outcome: FightOutcome;   // 'stall': the hard stop (P.fight.hardStop), a lost fight
  won: boolean;
  seconds: number;
  events: FightEvent[];    // every action as one event (D-0315, D-0561 item 14); none with quiet
  mercs: (FightStat & { hp: number; downed: boolean; spent?: boolean })[]; // after the fight; downed = reached 0 HP (the quest adds the injury); spent: its once-a-quest item fired this fight
  skillUse: Record<string, string[]>; // the skill each merc fought with, by merc id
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
 * A quest's odds (E-0043 round 8a: the real fight played out, HP carried, downed mercs back at 1 HP, D-0324's heal; no death,
 * D-1112): win = the share of runs that clear every fight; fights = each fight's odds given the run reached it;
 * downs = injuries a run on average; hurt = the share of runs where someone goes down.
 */
export interface QuestEstimate { win: number; fights: FightEstimate[]; downs: number; hurt: number; note: string; sims?: Sims }

/** D-0561 item 14: a unit as the stage draws it at the start: side, place, HP, its timer (cooldown) and when its first attack comes. */
export interface FightUnit {
  id: string; name: string; side: 'merc' | 'foe'; hp: number; maxHp: number; cooldown: number; first: number;
  cls?: BattleSkill | null; ability?: string; moveName?: string; type?: DamageType | null; boss?: boolean;
  /** D-1119: a merc's packed battle item that works all fight on its own (Whetstone, Padded jack, a counter, a ward scroll or a T4 item
   *  answering this quest's mod); display only (the stage flashes it, the text UI names it), no rule reads it. */
  passive?: string;
}
/**
 * One target of an action: the damage after everything, its HP after, and the reason tags of every rule that fired on it
 * ('crit', 'block', 'brace', 'weak', 'resist', 'ward', 'cleave', 'thorns', 'clock', a mod's name such as 'Potent').
 * A dodged hit has amount 0 and dodged true (unused: no dodging). `to` may be the attacker itself (its Thorns).
 */
export interface FightHit { to: string; amount: number; hp: number; tags: string[]; crit?: boolean; dodged?: boolean; down?: boolean }
/**
 * What an action did beside its hits: heals and wards with their giver (the action's unit), attack bars moved (push on a foe,
 * rally on a merc) with the target's new ready time (`next`, seconds of fight time).
 */
export type FightHelp =
  | { kind: 'heal'; to: string; amount: number; hp: number }
  | { kind: 'ward'; to: string; amount: number }
  | { kind: 'push' | 'rally'; to: string; next: number };

export type FightEvent =
  // the fight's start: every unit in its place with its timer, and when the clock starts (D-0561 items 6, 14)
  | { t: 'fightStart'; at: number; units: FightUnit[]; clockAt: number; text: string }
  // one action: `unit` used its ability, named `move` (a merc's own name, a foe's generic); `next` its attack bar's new ready time; `tags` the
  // action's own rules ('all', 'two', 'weakest', 'rage', a mod); text: the one log line (D-0556 item 8: a reason tag when a rule fired)
  | { t: 'act'; at: number; unit: string; side: 'merc' | 'foe'; kind: 'attack' | 'counter' | 'item'; move: string; cls?: BattleSkill | null; type?: DamageType | null; hits: FightHit[]; help: FightHelp[]; next: number; tags: string[]; text: string }
  // a heal outside an action: a Regenerating foe's (once a second), a Vampiric drink, a Healing draught, Smelling salts, or D-0324's patch-up
  // after a won fight (quest/run.ts). D-1119, display only (no rule reads them): `cause` the battle item that did it (draught, salts, the
  // Bandages on a patch-up), `boost` the Bandages' part of a patch-up's amount
  | { t: 'heal'; at: number; unit: string; amount: number; hp: number; text: string; cause?: string; boost?: number }
  // damage outside an action: a DoT tick, on a merc or a foe (cause: what did it)
  | { t: 'hurt'; at: number; unit: string; side: 'merc' | 'foe'; amount: number; hp: number; cause: string; downBy?: string; text: string } // downBy: the merc whose DoT tick felled this foe (D-1117)
  | { t: 'down'; at: number; unit: string; side: 'merc' | 'foe'; text: string }
  // the clock starts: from now every foe hit grows (D-0561 item 6)
  | { t: 'clock'; at: number; rate: number; text: string }
  // the end, with the result card's numbers (D-0561 item 14); text: the outcome line, then one line per merc
  | { t: 'fightEnd'; at: number; outcome: FightOutcome; stats: FightStat[]; text: string };

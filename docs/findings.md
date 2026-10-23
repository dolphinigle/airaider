# Findings: what works, what doesn't

The lessons ledger. Every test teaches something; the lesson lands here, one bullet each, citing the experiment or decision that showed it. Read this before proposing anything, so we never retry what failed.

Rules:
- One bullet per lesson: `- **Claim.** Detail. (E-NNNN, D-NNNN)`. At least one citation; `node tools/rec.mjs finding works|fails|open "…" E-NNNN` adds one.
- Curate, don't pile up: when new evidence flips or sharpens a lesson, rewrite or move its bullet and add the new citation. History lives in the cited records.
- A done or abandoned experiment must be cited here at least once (`rec.mjs check` enforces it).
- Findings inform; they don't rule. A lesson that should change the game becomes a decision.

## Works

- **Rolls that pay off a player decision.** Research: every loved chance game puts a choice before the roll (who, approach, spend); dice can replace combat this way. Not yet tested in v4. (E-0002)
- **Visible odds and stakes on a named merc.** Research: the emotional core of XCOM, Darkest Dungeon, Battle Brothers; hidden math reads as cheating. (E-0002)
- **Failure that leaves a mark.** Research: wounds, scars, quirks and deaths that stick to the person make failure content instead of dead air. (E-0002)
- **Who you sent changes the event.** Research: trait-unlocked options (FTL, Dispatch) keep events fresh; trait-blind events wear out in a few runs. (E-0002)
- **Big coin pools are fine.** Long animation is a non-issue: coins flip together or in batches (designer). (E-0001)
- **Fights draw on the merc's own weapon, never a test that names one weapon core.** No surveyed game (Battle Brothers, Kenshi, Stoneshard, Limbus) asks for a single weapon skill; the wielded weapon picks it, and enemy tags (armored, undead, swarm) make cores matter as matchups, not gates. (E-0003)
- **Knowledge feeds the next roll.** Lore that reveals a weakness or unlocks an approach is loved (PF2e weakness reveals, Darkest Dungeon provisions); a net-zero lore pass/fail is disliked. Research, untested in v4. (E-0003)
- **Retreat always open, always priced, tiered.** Loop Hero 100/60/30, Darkest Dungeon's priced retreat; Darkest Dungeon II removing mid-fight retreat drew complaints. Research. (E-0003)
- **Watching is fine when the build decides it.** Autobattlers (Loop Hero, Backpack Battles, Super Auto Pets, TFT) put every choice before the fight; the fight is the test of the build, and close fights are the payoff (designer: 'player only watch is fine as long as player can get the just right thing'). Untested in v4. (E-0003)
- **Per-merc tactic rules make a watched fight the player's own.** Party coin autobattle sim: with foe strength calibrated so simple rules win about 50%, the best rule set wins 79-95% and the worst about 0%; the best wins are often close (Ogre falls in the last round, tank at 1 HP). (E-0003)
- **Foes that punish default rules keep tactics a fresh decision.** In the sim the best rules changed by foe group (area attacks vs wolves and skeletons, single bolts vs the ogre, kill the foe healer first vs the cult) and party makeup swung results (3 warriors 26% vs the cult, 2 mages 100%). With uniform foes one rule set won everywhere. (E-0003)
- **Skill slots in priority order, auto-sorted, ramp well.** Sim v2: at Lv1 (2 skills) the auto-sorted default is within 5-16 points of the best setup, so no tactics are needed; at Lv6/Lv12 the best order wins 73-100% vs the default's 24-56%. (E-0003)
- **Fixed battle skills with an AI skin name.** Same rules and balance for all (Cleave is Cleave), but Brann's reads 'Twin Hew' and Hulda's 'Reckless Reap'; a scholar mage's kit reads 'Ember Verse, Chapter of Cinders, Footnote of Frost'. Names only: no AI lines in or about the fight besides its start and end (designer, D-0023). Mock, untested in play. (E-0003, D-0023)
- **Base skills + engine-priced modifiers, AI names them and picks mods from engine-dealt candidates.** The engine computes costs, so AI picks can't break balance, only shape it; themes landed (Oswin's Blessed Mace = Strike + Holy, Brann's Runic Mark = Expose + Lasting). Free picks piled on raw power (Heavy 9 and Swift 6 of 40 picks, two mods almost every time); dealing 3 candidates spread them out. Mock. (E-0003)
- **A star that sets the odds of every future roll.** Stars as a recruit's mod count read at a glance; once mercs roll a battle skill each level, a star that sets each roll's odds stays true over the whole career. Flat per-skill odds buried every merc in mods (97% had one). Sim, untested in play. (E-0004)
- **Line formation + speed order + cooldowns + weaknesses + buffs and debuffs, played on auto, carries games for a decade.** Summoners War (2014, $3B), Raid (per-skill auto priority = our S1-S4), Epic Seven, Honkai Star Rail, Pokémon; their depth sits in the build, and speed control plus gear are their other big levers. Research. (E-0005)
- **A high attribute base (10 to 20 over a career) removes zero rolls.** With 3 to 13 coins, threshold and armor models dealt nothing most of the time at low levels; at 10+ coins every model dealt damage on 95%+ of attacks (except a hit check against high defense) (E-0006)
- **Rare ability bases that bend the skill's own core.** Detonate Burn (the foe takes all its remaining Burn now; the Burn ends) was the one 4★ the designer liked; it uses what the skill already does, in one clear line that resolves now. (E-0007)
- **Ability names that say what they do.** Generic but descriptive (Heavy Advancing Lunge, Pet Attack, Short Range) so the AI can pick abilities for a merc before reskinning them. (E-0007)

- **Quests as the merc XP unit, and anti-grind as a cost.** The designer moved merc XP from fights won to quest ends (fights and checks feed skills only), and zero XP on easy quests wasn't enough: an overleveled merc must pay (stress per node, increased stress taken) so carrying and farming are choices with a price. Designer ruling, untested in play. (E-0008)
- **Race as flavor, not a build.** The designer cut Claude's +2 / +1 / −1 race lean and race-weighted talents to a +1 / −1 shift plus mild randomness: races shouldn't force builds; their identity lives in passives and exclusive skills. (E-0009)
- **The AI picks a merc's skills from engine deals, like its abilities.** The designer preferred an AI pick from legal candidates over a stat-based lean: the engine keeps the rules (one weapon skill, blood skills by race, a weapon or magic skill to open with), the AI makes the merc coherent. Designer ruling, untested in play. (E-0011)
- **Foe HP from the merc's real hit, foe damage from merc HP, with a level slope.** H = 2.6 × the best equipped attack's expected hit, F = 0.25 × merc HP rising 2.5% a level: quests 67-74%, regular fights 20% HP and 3.6 rounds at Lv 1-10. A flat formula drifted 17 points easier by Lv 10, because merc healing outgrows merc HP. (E-0012)
- **Stars as rarity: a small body bump, mods carry the threat.** HP ×1-1.3, damage ×1.15, mods 0/0/1/2/3 make a 5★ 2.4× a 1★; paid from the pack budget, more stars later cost no difficulty. On-top stars by level are a hidden tax. (E-0012)
- **A boss is a frame plus one rule, not a super regular.** Size 2, two normal-sized shown actions, about one pack of HP, escorts: passes on its own. A 5★ elite as boss slogs 13-19% and spikes. Price each mechanic in the boss's own damage. (E-0012)
- **Locks prevented by a rule, not by odds.** A 2-round stun-proof window after a stun: 0 locks in every run; lost turns grow linearly with stunners, so cap stunners per pack. (E-0012)
- **Merc skills as foe kits by engine dealing.** The role frame holds a dealt foe within ±15% of a hand kit; quests can't tell them apart. Guard classes: price a foe status from its carrying ability, area by total, caps on the final hit. (E-0012)
- **One mod, one effect; at most one damage mod per foe.** The only dealing rule that measurably cut big hits. Sustain mods heal in level units, and big bodies get at most one sustain-or-defense mod. (E-0012)
- **Removal is not punishment.** A merc taken out of action must be untargetable by everything; the hostage boss's spikes fell under the cap. (E-0012)

## Doesn't work

- **AI-written engaging story as the main source of fun.** v3 spent about a week on story pipelines (sagas, synopsis prompts, judge rounds) and the scorecard stayed near 6/10. (D-0002)
- **Resolution that no player choice shaped.** Atlas's walk was watchable but flat: nothing he carried or chose changed the rolls. Research names it the classic dispatch failure. Watching itself is fine when the build decides the outcome (see Works). (E-0001, E-0002, E-0003)
- **Foregone outcomes.** 3/3 wins at 65–80% felt like nothing was at stake; players read 80%+ as certain. (E-0001, E-0002)
- **Intertwining quests as a goal.** Plot intricacy isn't what makes this game fun; the squad rolling coins is. (D-0002)
- **A separate minigame for talk.** Griftlands' parallel negotiation battle read as two different games and made the weaker mode a trap; tabletop and video successes keep one roll primitive and scale the structure to the stakes. Research. (E-0003)
- **Clash combat where both sides flip (Limbus Company style).** Number-heavy, brings foe coins back (D-0013), needs a move kit per merc; designer: 'clash bad'. (E-0003)
- **AI-generated battle-skill mechanics.** Even within a fixed parts list, Sonnet gave 5 of 6 mercs the same block skill, drew skills from the wrong source, priced a warrior's taunt in mana and swung power (whole-enemy stun at 2 mana). Unique skills per merc also stop the player learning what a skill does. Mock. (E-0003)
- **Threshold hit checks on coin pools cliff and waste heads.** One defense step cut a Lv1 merc's mean damage ~70% (7.5 to 2.1) while a Lv12 talented merc gained only 6% over an untalented one; % mitigation stayed linear and never locked a merc out (E-0006)
- **Exotic rare abilities and bigger copies.** 16 weird 4★s (evened HP, borrowed abilities, decoys, overwatch, spreading flames) read as bad or unclear; 4★ versions at ~2× a 1★'s power were power creep. Higher stars should be weirder, at most a little stronger. Doubling a status or power compounds into exponential damage. (E-0007)
- **Generic attacks on non-weapon skills.** Berserk's own swings left it unclear what the merc hits with (axe? sword? spell?); non-weapon skills should mostly buff the merc's weapon or spell attacks, with only a few attacks of their own. (E-0007)

- **A cap on the base hit.** Multipliers after it (Mark, crit, mods, Exposed) let 15% of "capped" hits take over half a merc. Caps go on the final number against the target's own max HP. (E-0012)
- **Two-step setup + payoff combos as fight deciders.** In 3-4 round fights they fire 0.06-0.29 times a fight and the cap eats the payoff; killing the setup first is +2 HP worse. Marks read as telegraphs. (E-0012)
- **Bigger or longer buffs to revive support.** At 3 attacks of payoff buffs still moved nothing: a turn without damage loses on tempo. A free quick action revives them but is 20% more actions and breaks "act once per round" (D-0041). (E-0012)
- **Counting heavy hitters per pack against spikes.** At equal total damage, packs with no heavy hitter spiked as much or more; narrow reach shared by several attackers is the spike driver. (E-0012)
- **AI choosing foe roles or composing freely.** It read best (+1.7/5 on predictability) but broke the threat budget up to 1.6× and piled onto the strongest attacks; engine-dealt kits as dealt today read as noise (2.9/5). (E-0012)

## Open

- **Does a party coin autobattle make quests more fun?** Proxies say it beats plain coin tests: setup choices swing fights 0-95%, the best order changes by foe, close wins happen (E-0003). But nobody has played one as a player; win rates are not fun. Needs a playable, displayed fight the designer judges. (E-0001, E-0002, E-0003, D-0004)
- **Is choice around the roll enough ownership without tactics?** Tactics make a loss feel like your own fault; whether dice choices do that too is unproven. (E-0002)
- **Endgame spread.** Under player-placed growth (D-0014) a Lv 12 specialist had 13–14 next to dump stats of 2, so the wrong merc auto-failed. Random three-coin growth (D-0018) lifts untalented stats to about 6–8; whether that gap feels right in play is untested. (E-0001, D-0014, D-0018)
- **Taunt as built was never worth a turn.** In the party sim, tanks did best just hitting; a tank tool needs teeth (free action, damage cut). The line sim agrees: Taunt + Braced doubled use, value still about 0; as a free action tank cards beat their replacement (+5/+7) (E-0012). Fight length is a pacing question now that fights are displayed (D-0023); wipes injure, not kill (D-0024). (E-0003, D-0023, D-0024)
- **Tactic books only matter against sharp twists.** One good slot order covered a mixed quest at 94% (re-slotting per fight 97%; books +1). With sharp twists (blade-proof skeletons, an enraging ogre, fire-immune imps) books added +17 points on the skeleton fight. Books need foe families with twists a universal order can't answer; at Lv12 best setups near 95% also mean fights get solved without harder quests. (E-0003)
- **Modifiers landing on weak skills waste a jackpot.** A sim 5★ put all its mods on its Lv6 Potion and Lv12 basic Strike; whether mods should favour a merc's signature skills, or the equip-four choice already fixes it, is open. (E-0004)
- **Do statuses and foe answers matter enough?** The whole merc debuff layer is worth 7-8 quest points, guard/taunt/control about 0, and shown intents about 0 because mercs rarely carry an answer; in Darkest Dungeon stuns and blight decide fights. Persistent-state synergy (auras, guards, healers) is untested. (E-0012)

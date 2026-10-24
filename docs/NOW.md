# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v4, brainstorming what the game should look like (started 2026-10-19). **Goal right now (2026-10-24):** the design is judged ready for v4 (E-0016); one more design pass on buffs/debuffs (step 8), then build v4 (step 7). Earlier goal: find the FUN and the core gameplay concepts through designer-led brainstorms. **Record every idea** as it lands: a decision if ruled, the working model below if not. No code yet. The designer said: "lets focus on FUN and core gameplay concepts first."

## Locked so far

### The game
- **Mostly combat** (D-0056). Civilization quests are mostly gone.
- **A quest is a straight line of nodes**, each a combat or a skill check ("found a treasure box!"). No branching map (D-0057). The line is fixed and shown in the quest preview (`COMBAT – SURVIVAL – COMBAT – ??? – BOSS`); some nodes are hidden (D-0059).
- **The campaign follows Darkest Dungeon** (D-0052):
  - One quest a week; later a second, auto-fought one.
  - Mercs who stay home recover.
  - Gold sinks: stress relief, injury healing, buildings, and room-capped merc levels (v3 idea).
  - Quests grow from 1–2 mercs × 1–2 battles to 4 mercs × ~4 battles + a boss.
- **Fights:**
  - Played by hand: each merc's turn, the player picks the ability and the target. Some later quests force fights that run on tactics (D-0053, which replaces D-0026).
  - Shown with AI lines only before and after (D-0023).
  - Death's Door: 0 HP gives an injury, every hit on it another, a hit with 3 injuries kills (D-0165 → D-0173); retreat always succeeds (D-0166).
- **Skill checks** are pure coin flips (D-0013): attribute + skill level (D-0069).

### Enemies ([design/enemies.md](design/enemies.md))
- **Darkest Dungeon math** (D-0115): a foe hit is a flat 0.22 × merc HP; foe HP grows with level and size class; heals and shields are capped at 15% of max HP; the boss is 1.5 packs.
- **Stars are paid from the budget, and mods are priced** (D-0116). Elites are opt-in.
- **A boss is a frame plus one rule** that earns its slot with an answer (D-0117).
- **Kits are dealt to the slot.** Synergy is passive sustain in small packs (D-0118).
- **A fixed core roster per family.** The engine builds every pack. Hallway fights have 3 bodies; rooms fill 4 ranks (D-0119).
- **The engine owns numbers; the AI picks flavors and names** (D-0120).
- **Support rides the merc's own attack** (D-0121; designer-endorsed in E-0016). **No HP back between fights** (D-0172). Squads of 3 get Short quests only (D-0173).

### Quests ([design/quests.md](design/quests.md)) and base ([design/base.md](design/base.md))
- **The board:** 3 quests a week with level, stars, expiry; reserve one; losing injures; each merc quests, rests, or goes to the Infirmary or Tavern (D-0122, D-0129).
- **Structure** (D-0131): star ladder ×1.1 on the budget; stars and squad size unlocked by Company Prestige; Short / Medium / Long lines; checks auto-pick the best merc; retreat keeps what's found, +20 stress, no injury (D-0125); wipe keeps 20% and injures all; twelve injury traits.
- **Rewards:** gold plus recruit and material tickets, valued and split from one budget; drops shown on the card; gold to hire, buy and forge (D-0126, D-0131).
- **Text:** arcade callouts, emoji images (D-0123); engine picks, AI writes, on GPT-6 Luna (D-0124, D-0132).
- **Base:** a list of buildings, every one a gold sink; Company Prestige is the ladder to chase (D-0129, D-0130); prices DD-calibrated (D-0133).

### Mercs ([design/mercs.md](design/mercs.md))
- **Stats:** STR DEX INT CHA CON LUK (D-0096), about 10 → 20 over a career (D-0069). Percent effects use Path of Exile *increased* (additive) and *more* (multiplicative) (D-0082). Passives (D-0081, counted from 10 = no effect, below 10 hurts): STR 1% increased damage per point, DEX speed coins, INT 3% increased XP per point, CHA increased quest gold (summed over the squad), CON max HP, LUK (no skills) heads chance on every coin. WIL is gone; no stat touches stress. Each skill uses one attribute, a few two (D-0074, D-0099).
- **Stars** (D-0069): every skill has a star (1★–5★, half steps) that sets its XP gain and, for battle skills, its abilities' modifier odds; the merc's star makes high skill stars likelier.
- **Upgrade items:** star-up and reroll reroll only the level-up seed (D-0029, D-0032). A star-up sets a fixed star below 5★ (D-0037).
- **Skills:**
  - Start with 2 battle + 2 check skills; a battle skill at Lv 3, a check skill at Lv 5 (D-0102).
  - **Merc level** (D-0102): XP from quest ends (fights and checks give small skill XP); curve in quests; soft cap past Lv 10, Lv 12 the practical max; 4+ levels below gives no XP; Level up at the base; a level grants attributes only. Overleveled mercs on easy quests gain stress per node and take increased stress all quest (D-0105); designer's quest curve, Lv 10 the practical max (D-0105). Skill offers (pick 1 of 3) and all five abilities per battle skill are rolled and AI-picked at recruitment; a weapon or magic skill's first ability has 0 cd (D-0104).
  - **Battle skills** (29: 8 weapon + 21 others; D-0099) and **check skills** (give none) are separate, with their own quotas: 3 battle (working) + 3 check (D-0083). 13 battle skills can be checked too (D-0100). Civilians have check skills only; v3 captives, if they return, too (D-0058).
- **Abilities:** fights use abilities; skills are what mercs know (D-0031).
  - A merc level up gives attributes only. **Some battle-skill level ups give a new ability** (skill levels 1, 2, 4, 7, 10, D-0175): the AI picks one of a few dealt bases from that skill and renames it. Never the same base twice. Four equipped (D-0069).
  - 10–20 bases per battle skill (D-0069); designer 2026-10-23: 10–30 in the final game, and a default attack is any 0-cd damaging ability, so a skill can have several; ability names say what they do (to fold into a decision).
  - Weapon skills: Two-handed, Polearm, Weapon and Shield, Dual Wield, Single Weapon, Unarmed, Shooting, Throwing; at most one per merc (D-0090, D-0091).
  - Dark Magic abilities cost stress, no life drain; guns are Shooting (D-0072, D-0091).
  - The first ability is always a 0-cooldown attack, with a generic fallback (Smash, Kick); generic bases also come up rarely later (D-0050, D-0051).
  - The player sees only the AI name (D-0048).
- **Passives are traits:** gender, race, personality, body. They never touch coins (D-0036, D-0038–D-0040). Traits have stars; passives scale a little with them (D-0068; Claude: 5★ = 1.5×).
- **Stress:** 0–100, carries across quests. At 100: further stress hits HP, the merc auto-attacks with a chance to freeze, and refuses quests until treated (D-0150). No quirks.
- **Tactics:** condition + action + target, and their parts are loot (D-0030, D-0034).
- **Gear:** one bound kit per merc; its level caps battle coins; engine-rolled mods (D-0138, design/equipment.md).

## Working model (not locked)

- **Combat basics** (D-0041, accepted 2026-10-24):
  - **Formation:** a Darkest Dungeon line, 4 ranks per side. Abilities state the ranks they're used from and the ranks they reach. A fallen foe leaves a corpse with 25% HP that holds its rank; a non-direct kill leaves none (D-0174).
  - **Turn order:** speed coins re-flipped every round, everyone acts once. Haste and Slow change it.
  - **Coins** (D-0069): checks and attacks flip attribute + skill level (attribute alone without the skill); heads × ability base; foe defense % per type (Physical, Fire, Frost, Lightning, Chaos, D-0070); statuses on a skill flip; foes scale by HP.
  - **Costs:** cooldowns; some abilities have per-quest uses (D-0062); Dark Magic costs stress (D-0072). No mana, no stamina.
  - **Crits** (D-0092): a merc crit turns every coin heads (max damage); a foe crit is 1.5×. Crit chance source open.
  - **Defense** (D-0070): mercs use shields, guard, buffs; % per type only from traits/gear; no misses, dodge is a charge.
  - **Interactions:** damage-type weaknesses, and statuses that raise damage taken.
  - **Foes are fixed:** they never flip.
  - **Waves** happen automatically.
- **Rank movement** (D-0101): Warfare moves allies; Dirty Fighting and Unarmed move foes, Two-handed, Weapon and Shield and Polearm weakly; self-moves are bases in any battle skill; mods (Heavy, Rallying, Sheltering, Advancing, Retreating) fit any skill.
- **Combo bases** (Claude idea, offered 2026-10-22): a few bases need two skills (Two-handed + Holy "Holy Smite"); only mercs with both are dealt them; the ability flips the two skills' average. Skill pairs feel like classes (Crusader = Weapon and Shield + Holy, Defender at Lv 7) without hard classes. E-0005 round 4: every Darkest Dungeon class maps to 1–2 of our skills.
- **Modifiers:** 0–4 per ability by the skill's star (D-0069). Engine-priced; the AI picks from the candidates the engine deals (D-0025, proposed).
- **Foe families** each have a sharp twist.
- **Fight sprites:** one AI image per pose (D-0043, proposed, parked as a detail).
- **Parked:**
  - balance;
  - trait effects;
  - anti-grind (quest deadlines are the likely answer, D-0054);
  - a long-term goal.

## Next

0. **The plan to a playtest** (current step: 8 below) (designer, 2026-10-23; replaces the four steps of 2026-10-22: "the abilities you created are decent enough that we can stop here"; balance-then-redo-abilities is dropped for now):
   1. **Done: baseline abilities for every battle skill (29)** (designer 2026-10-23: "all done, they look good"): E-0007 `baseline.mjs`, Artifact https://claude.ai/artifact/7Uvbcxg9cHofHe2H5TjjyW. Review rulings in E-0007 README; numbers wait for a balance pass.
   2. **Done: merc details:** level up, attributes, skill ups (cadence of new abilities, XP, stars). **Merc level up ruled (D-0102 to D-0105; E-0008); D-0105. attributes done (D-0106, races D-0108, E-0009; CON/DEX/LUK scales left to balance). skill ups (D-0109; E-0010: cap at merc level, 2× catch-up, quest-end level ups unruled). recruit randomness done (E-0011; D-0110, D-0111, D-0113, D-0114). **Merc details done; next: enemy design** (step 3)** (designer, 2026-10-23: "you do (1) then propose to me. we are not caring about GOLD yet, we're doing the combat aspect of it first"): XP curve and cap, what a merc level grants in combat; no gold, no room caps yet. Then attributes, then skill ups. Show a sample merc's Lv 1→12 career.
   3. **Done: enemy design** (E-0012, D-0115 to D-0121, design/enemies.md, Artifact https://claude.ai/artifact/53rXcVnWr451C5cYcUajiF). The designer stopped it before the hand playtest (2026-10-24: "eh i think thats too much. lets stop here for this, record, and save."); the draft `play.mjs` is parked in E-0012 `wip/`. Balance items (T4 Lv 1, T6 Lv 10, the shield cap in the sim, the per-family factor, the hostage/countdown redesign) wait for the balance pass. The original brief, for history:
      1. **Goals first**, agreed with the designer: what foes are for, what makes a fight fun, how foes differ from mercs (fixed, no flips, D-0013; foe crit 1.5×, D-0092; scale by HP, D-0069; families with a sharp twist).
      2. **Then the overall design together**, backed by experiments: Claude builds a combat sim (mercs from E-0011 `recruit.mjs`, abilities from E-0007 `baseline.mjs`, levels from E-0008/E-0010), simulates fights, finds what's wrong, fixes, repeats.
      - Merc details still unruled (Claude's working calls): skill level capped at merc level, 2× catch-up XP, skill level ups at quest end (E-0010); deal sizes (E-0011); CON/DEX/LUK scales wait for the balance pass (E-0009).
   4. **Done: quest design** (E-0013; D-0122 to D-0126, D-0131 to D-0134). Was: **Quest design** (designer, 2026-10-23: "next is Quest design. in particular, who determines what enemies are there? quests? or a diff engine? or do quests just give vague ideas like "undeads"? pls figure out, experiment, then propose"). Builds on E-0012's encounter design (Q2: how the engine picks monsters, the AI's role) and the quest line (D-0057, D-0059). Scope (Claude, from the loop check below): the quest board (how quests appear, D-0055), node lines and check nodes (D-0059), fight count and elite room (D-0119), rewards and loot (gold, what drops), failure pay, and how the family/premise is chosen.
   5. **Done: equipment design** (D-0137–D-0144, design/equipment.md). **Still owed (Claude, after traits):** forge prices, then the E-0013 C2 re-run with gear and the E-0012 re-run (gear caps coins). Was: **Equipment design** (designer, 2026-10-24: "go with equipment design. should be kinda simple"; the forge building; it should make materials matter so the merchant and mine become real sinks, E-0013 C2; then re-run C2 and the E-0012 calibration). (designer, 2026-10-23, not ruled; design after quest design): "you can gather relics labeled as "materials" (pls see v3 docs to see what relics are) (they have rarities and levels) (you can buy them too). You can forge them into an equipment set for a merc. THe equipment set LEVEL determines the MAXIMUM NUMBER OF COIN (damage cap, heal cap, etc) for their skills. so later youll be capped by this too and have to spend gold on this sink as well. the equipment will have random MODS, number is random but skewed by the material stars, the mods itself are skewed by the material traits (eg sturdy trait may give a sturdy mod more often, ai picks them as usual). example mods: "+1 swordsmanship skill" and such. the material LEVEL determines the corresponding damage cap above. so in general a level 5 merc wants a level 5 material made gear." v3 relics: `docs/archive/v3/CARDS.md` §relics (tags only: form/style/trait/enchantment/standing; tier ceiling from the source quest's level), `GENERATION_FLOW.md` W10-W17 (relic vocabulary, value model). Reuse only through a v4 decision with `sources:`. Touches the coin model (D-0069), gold sinks (D-0052), mods dealt + AI picks (D-0047/D-0027). Designer: "the equipment also touches game balance a bit so it'll need to nudged later": once gear caps coins, re-run the E-0012 calibration (foe HP basis M′ and the coin curve change). Also (designer): "you can also rarely find an item that allows you to upgrade a gear LEVEL, in order to make it so its not always worthless to forge a good low level gear." The upgrade can fail and destroy the gear (designer: "it should have a chance of failure, i.e, destroying the gear to make it not worth to just farm low level gear"). **Equipment so far: D-0138 (pool and concepts), D-0139 (weighted roll), D-0141 (mod count odds), D-0143 (trait names, AI picks traits from a dealt menu), D-0144 (1–3 traits), D-0137 (hone), [design/equipment.md](design/equipment.md):** kits, locker 4, engine-rolled mods (AI only flavors), 54 mods in 21 material concepts. **Enemies (designer):** families are weak to damage types ("undead means fire good"), as D-0066 already says. **Next:** prices, C2 + E-0012 re-runs.
   6. **Done: base building** (D-0127 → D-0129, D-0130, D-0133; designer: "base building should be another gold sink"). Was: **Base building concept** (designer, 2026-10-24: "next i think is quest design, then a bit of base building concept, then i think we have enough design to prototype v4 (its still a prototype)"). Scope (Claude): the week between quests: recovery (stress, injuries, D-0042, D-0024), recruiting (the stagecoach question, D-0055), upgrades and gold sinks (buildings, room-capped levels, D-0052), and the forge building for equipment (designer, 2026-10-24: "equipment should be in the prototype (a forge building)").
   6b. **Done: character traits** (D-0145 to D-0149, design/mercs.md §Traits): kinds; race = stat shift only; body axes and marks; ten personality pairs with mirrored trade-offs, 1–3 per merc; a trait's star is its rarity, 1★ = drawbacks; 25 backgrounds leaning skills ×1.5; a clipped arcade description line and an image line. Parked: acquired traits, squad chemistry by shared traits (Fort of Chains / CK3). **Gear priced (E-0014, D-0155).** Currencies D-0152, endgame chase D-0151, no crafting bench D-0154. Currency rulings D-0156. **High-level design is done (designer asked 2026-10-24). Then: the readiness check, done (E-0015, E-0016).** (designer, 2026-10-24: "next step: figuring out if we have enough for a prototyep v4"). Walk the core loop (board → squad → quest line → fights/checks → loot → recover → upgrade/forge → Prestige) against design/ and list every gap that blocks a text-playable build; small leftovers (list 1 below, E-0007 opens, blood-skill split) can become Claude's working calls, adjusted by playtest. Then step 7, the build. **In progress: E-0015 paper playtest** (designer: Claude plays a game on paper first, making up the rolls; once confident, the designer plays and Claude acts as the prototype). Run 1 (weeks 1–3) ran the loop end to end; its gaps are ruled: D-0157 (designer: no fallback attack, mid-fight retreat, ranks fill from the front, melee starters, first quest 2 mercs then ≥ 3, tickets for future relics/captives) and D-0158 (Claude: deeds, week order, check threshold, ticket nodes, stress sizes). Run 2 (weeks 1–4) held up; D-0160 Claude calls. D-0161: no tutorial in the prototype, 3 mercs per quest from week 1. Run 3 (10 weeks, `play-log-run3.md`) ran clean to Tier IV; D-0162 restates Claude's calls. D-0163: under-levelled mercs earn up to 2× XP on higher quests, recruits stay Lv 1, aim for a roster of about 8. D-0165: Death's Door, every hit on it is an injury, a hit with 3 injuries kills, no knockouts; retreat prevents deaths. D-0166: retreat always succeeds, never automatic. **Done: E-0016, the designer played one quest with Claude as the prototype** (honest seeded dice, `dice.mjs`). Rulings: D-0167 (a guaranteed 4★ starter, the avatar stand-in), D-0168 (body traits rare), D-0169 (whole numbers, rounded up), D-0170 (statuses proc at turn start), D-0171 → D-0174 (corpses, 25% HP, none on non-direct kills), D-0172 → D-0173 (no HP back between fights; squads of 3 Short only), D-0175 (abilities at skill levels 1, 2, 4, 7, 10, so the first level up fills 4 slots), D-0176 (a free generic recruit ticket after the first quest). Designer: "ok ive seen enough. i think game works as a v4."
   7. **Prototype v4** (still a prototype): build `v4/` from design/ once 4 and 6 are done. Equipment (step 5, the forge building) is designed before the prototype and is in it (designer, 2026-10-24).
   - **The prototype must also decide (designer, 2026-10-24):** "is the current system (ai given choice of skills and pick them) betetr/worse than the reverse (engine picks the skills, ai generate the flavor texts)". Today the AI picks a recruit's skills and abilities from dealt offers (D-0104, D-0114); the reverse is D-0120's foe rule applied to mercs. Claude's plan: build both behind a switch in `v4/` and compare recruits side by side (coherence, variety, readability), the way E-0012 q4 compared foe authoring.
   - **Core loop check (Claude, 2026-10-24, the designer asked "is that enough? do we have enough for the core gameplay loop"):** the loop is pick quest → pick squad → go → loot → recover → upgrade (D-0055). Covered: squad and mercs, fights, enemies and encounters. Quest design must also cover: the quest board, rewards and loot, failure pay. Base building must also cover: recovery costs, recruiting, upgrades and the gold economy. Small rulings owed before the prototype: stress at 100 (D-0079), accepting D-0041 (combat basics), check-node outcomes (D-0059). Equipment is in the prototype as a forge building (designer). Fine to leave out of the prototype: a long-term goal, tactics-run fights, the second auto quest.
   - Done (E-0007): conventions, effects list, mod catalog (mods are outside identities), key identities for all 29 skills with strong / weak effects, rank and role distributions, example builds; movers ruled (D-0101).
   - Open from E-0007: Yanking (Claude's pull-forward mod); does the Stunning mod add +1 cd; heal fill-ins (ally-buff cost, who gets Guarding's shield); new statuses Grappled, Hidden (no Frozen, designer: Frost uses plain Stun); cheat death as a default for every merc (Death's Door; designer "probably"); Animal Companion's pet attack as a default attack; clashing skill pairs (deal them or not). Batch into decisions later: the mod rules (D-0025 still proposed), "no evasion yet" vs D-0070 dodge charges, no default attack on non-weapon/magic skills vs D-0050 (the generic fallback covers it).
   - **Blood skills added** (designer, 2026-10-23): Beast Blood and Ancient Blood, exclusive skills: offered only to their races and to shapeshifters (werewolves), never innate (Claude split the line in two; designer to confirm). Roster becomes 31 battle skills: supersede D-0099 once confirmed.
   - Roster done (D-0099); 13 battle skills can be checked (D-0100). Also open: Precision vs LUK; from E-0005 round 10: Highwayman blade + pistol, stress healing.
   8. **NEXT SESSION STARTS HERE: fix the buff/debuff design a bit, before the v4 build** (designer, 2026-10-24, after E-0016: "next: fixing the debuff/buff design a bit before v4"; first asked as a phase after v4: "pls add a phase after this and v4 implementation where we want to visit the buff/debuff system"; "take inspiration from DD2 buff/debuff system and limbus company one"). Starting points: Darkest Dungeon 2's tokens (discrete, stackable, consumed on use, each with an opposite that cancels it) and Limbus Company's statuses (potency × count: how strong, how many triggers left). Replaces today's working model (DD-style durations, E-0007 effects list; list 1 below). Already ruled: statuses proc at the start of the affected unit's turn (D-0170). E-0016 data point: a status lands on skill-level coins (heads ≥ 1), so at skill Lv 1 it's a coin flip; Takeshi's Bleed missed 5 of 5. Then step 7, the build.
1. **Battle and check skills, still open:**
   - **Ability cadence: done** (D-0175: skill levels 1, 2, 4, 7, 10).
   - **Status effects model:** Pokémon style or Darkest Dungeon style (Claude leans Darkest Dungeon).
   - **Crits** (D-0092): what sets crit chance (Claude: ~5% base, raised by abilities/modifiers; Precision); can checks crit (Claude: yes, bonus result).
   - **Check skills** (D-0083, 11, 3 per merc): when the 3 are gained (Claude: all at recruitment); uses outside check nodes (Perception reveals `???` nodes, Lore shows foe weaknesses, Persuasion prices, Cooking at the base kitchen); what each does in check nodes (pass: loot, buff, knowledge; fail: stress, HP, harder next fight).
2. **Find the fun in a hand-played fight:** a text mock with placeholder abilities, then feedback.
3. **Abilities:** 10–20 bases per battle skill, each with ranks (used from, reaches), cooldown, per-quest uses where fitting. Weapon flavor via modifiers (D-0090). Start from E-0003 `skills-mock/fixed-list.md` and `skills-mock2/gen.mjs`.
4. **Simulated playtest of a week** (a new experiment).
5. Keep design/ and this page current. Start `v4/` only once the shape is settled.

## Waiting on the designer


- ~~Stress at 100~~: ruled (D-0150).
- **Check nodes** (D-0059 notes): one named skill per node; pass gives loot/buff/knowledge, fail costs; can Scouting reveal hidden nodes?
- **Skill stress healing** is rare and weak; rest is the main relief (D-0062).
- **To decide later** (D-0055):
  - where recruits come from (a coach, or quests);
  - how new quests appear;
  - how to stop steamrolling (experienced mercs on easy quests);
  - ~~whether skill checks between fights stay~~ (yes: check nodes, D-0057).
- **Later, from v3:** the relic system (probably) and the captive system (maybe). Each comes back only through a v4 decision with `sources:`.
- ~~Accept D-0041~~: accepted 2026-10-24.
- **Inspirations offered** (E-0005):
  - push on or retreat between battles;
  - camping in long quests;
  - bonds between mercs;
  - downed at 0 HP;
  - party synergies;
  - triggers;
  - a morale bar for foes.

## Notes

- **Lessons ledger** `docs/findings.md` (D-0005): cross-check every new idea against it.
- **Records system:** `tools/rec.mjs`, the `records` skill, hooks, and a pre-commit hook. On a fresh clone run `git config core.hooksPath tools/githooks`.
- **Reference sims:** E-0003 `partysim2.mjs`, `skills-mock2/`; E-0004 `halfstar.mjs` (rarity odds).
- **v3** is playable at `../airaider-v3` (tag `v3-final`).

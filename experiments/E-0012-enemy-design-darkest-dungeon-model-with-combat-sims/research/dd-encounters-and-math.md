# DD encounters and math check: research for E-0012 round 3

Research sweep, 2026-10-23. It extends `research/dd-enemies.md` and does not repeat it; §A.0 corrects it where it was wrong. It has two parts: **A** checks the sim's math against DD1, and **B** covers encounter design (how packs are composed) in DD1/DD2 and five contrast games.

**Tags.** **[wiki]** = darkestdungeon.wiki.gg page fetched today. **[file]** = shipped game data read directly: DD1 `*.mash.darkest` files, Battle Brothers `spawnlist_*.nut`, Slay the Spire `Exordium.java`/`AbstractDungeon.java`/`MonsterHelper.java`, Into the Breach `spawner_backend.lua`. They come from public GitHub copies (paths in Sources) and count as primary sources, but a copy could be modded, so treat them as [file], not gospel. **[guide]** = Steam guide, forum or review. **[est]** = Claude's arithmetic from tagged numbers. **[?]** = memory or unconfirmed.

DD1 internal names used in the mash files: `skeleton_militia` = Bone Soldier, `skeleton_common` = Bone Rabble, `cultist_witch` = Cultist Acolyte, `rabid_dog` = Rabid Gnasher, `fungal_bloat` = Fungal Scratcher [?: name mapping from memory], `_A/_B/_C` = Apprentice/Veteran/Champion.

---

## Part A: math check against DD1

### A.0 Corrections and confirmations for dd-enemies.md
| dd-enemies.md said | Now |
|---|---|
| Vestal heal "~4–8 [?]" | Divine Grace **4–5 → 8–9** by skill rank 1→5; Divine Comfort (party) 1–3 → 4–5 [wiki] |
| Crit "1.5× max damage [?]" | Confirmed for heroes and foes. Heal crits **double** the heal, at a fixed **12%** (single target) / **5%** per target (multi) [wiki] |
| Squishy HP "Vestal 24, PD 22, Jester 19 [?]" | Vestal 24→44, PD 22→38, Occultist **19**→35, Hellion 26→46, Arbalest 27→47, Crusader 33→61 (armor 1→5) [wiki] |
| Light "~+25% dmg at 0 [?]" | Shadowy/Dark/Pitch: foe dmg +10/+15/+25%, foe crit +2/+3/+5, foe acc +5/+10/+12.5, hero stress +20/+30/+40%, heroes surprised +15/+25/+40% [wiki; the Radiant table conflicts on dmg: 10/10/12.5] |
| Stall penalty "[details ?]" | A round counts as stalled when ≤ 2 foes are alive at round end and the party used ≤ 1 damaging skill. Stress after **3** stalled rounds, reinforcements on the 4th. If every foe left is on the "accelerated" list (Arbalest, Crone, Madman, Webber…), reinforcements come on the 2nd. **No penalty** while a large (size 2) foe or a boss is alive, or with ≤ 2 heroes [wiki]. Reinforcements come from the dungeon's `stall:` pool, which holds only 1–2-unit groups [file] |
| Bone Bearer "Veteran+" | It appears only in **Champion** Ruins (only `crypts.5`) [file]: average size, 43 HP, speed 7, other foes **+25% dmg**, revives corpses at full HP [wiki] |
| Weald pack "Rabid Gnasher ×2 + Webber [?]" | **Wrong:** no Weald group pairs Gnashers with spiders [file]. "Scratcher ×2 + Artillery + Crone" exists, but only at V/C (the Crone is V+) [file] |
| Ruins pack "Defender · Soldier · Arbalest · Courtier" | Confirmed as an Apprentice room group [file] |
| Hit chance | acc − dodge **+5 hidden** after all modifiers; a shown ≥ 95% always hits; minimum 5% [wiki] |
| Surprise | 10% each way when unscouted; scouted: 25% to surprise the foes, 0% to be surprised; max 65%. A surprised party gets shuffled and can't flee on turn 1; surprised foes act last on round 1 [wiki] |

### A.1 Hero side by tier (armor/weapon level 1 → 3 → 5)
| | L1 (Apprentice) | L3 (Veteran) | L5 (Champion) | ×L5/L1 |
|---|---|---|---|---|
| Crusader HP / dodge | 33 / 5 | 47 / 15 | 61 / 25 | 1.85 [wiki] |
| Vestal HP | 24 | 34 | 44 | 1.83 [wiki] |
| Plague Doctor HP | 22 | 30 | 38 | 1.73 [wiki] |
| Occultist HP | 19 | 27 | 35 | 1.84 [wiki] |
| Crusader / Hellion weapon | 6–12 (9) | 8–16 (12) | 10–19 (14.5) | 1.61 [wiki] |
| Vestal / Arbalest weapon | 4–8 (6) | 6–11 (8.5) | 7–14 (10.5) | 1.75 [wiki] |
| PD / Occultist weapon | 4–7 (5.5) | 6–10 (8) | 7–13 (10) | 1.82 [wiki] |
| Smite accuracy (skill rank 1→5) | 85 | 95 | 105 | +20 points [wiki] |
| Hero weapon crit | 1–6% | 3.5–8% | 5–10% | [wiki] |
| Tank : squishy HP | 33 : 22 = **1.5** | 1.6 | 1.6 | [est] |

**Heals** (per action, skill rank 1 → 5) [wiki], with share of max HP [est]:
| Heal | Rank 1 | Rank 5 | % of a squishy (24→44) | % of a tank (33→61) | notes |
|---|---|---|---|---|---|
| Vestal Divine Grace (single) | 4–5 | 8–9 | 19% → 19% | 14% → 14% | the main heal |
| Vestal Divine Comfort (party) | 1–3 | 4–5 | 8% → 10% each | | AoE heal = small |
| Occultist Wyrd Reconstruction | 0–13 (avg 6.5) | 0–22 (avg 11) | 27% → 25% avg | 20% → 18% | **variance heal + 60–85% Bleed on the healed ally**: DD's priced big heal, cf. our Dark Heal (D-0072) |
| Crusader Battle Heal | 2–3 | 5–6 | 10% → 13% | 8% → 9% | off-healer |
| Arbalest Battlefield Bandage | 2–3 | 4–5 | 10% | 8% | **+20 → +38% healing received** for 3 rds |
| Plague Doctor Battlefield Medicine | 1 | 3 | 4% → 7% | | a cleanse that heals a little |
| Hellion Adrenaline Rush (self) | 1 | 4 | ~4% → 9% of own HP | | mostly a cleanse; the Hellion has no bandage |
| Camp: Wound Care / Dark Ritual | 15% / 50% HP | | | | out of combat |

**DD heals scale with hero HP, not faster.** The main heal stays at ~19% of a squishy's / ~14% of a tank's max HP at every tier (Divine Grace ×1.9 vs HP ×1.83–1.85) [est]. The one big heal (Occultist) is ~25% on average, with high variance and a self-inflicted price.

### A.2 Foe side by tier and size class
Foe HP by size is in dd-enemies §3 [wiki]. New numbers: Ghoul (large) 41 V / 57 C [wiki]; Brigand Raider 25 (average size, Champion-only) [wiki]; Bone Bearer 43 [wiki].

| | A | V | C | ×C/A |
|---|---|---|---|---|
| Small foe HP (Soldier/Courtier/Gnasher) | 10 | 15 | 21 | **2.1** [wiki] |
| Mid front (Chopper) | 21 | 29 | 41 | 1.95 [wiki] |
| Large (size 2): Ghoul, Swinetaur, Giant | — | 41–88 | 57–102 | V/C only [wiki] |
| Foe basic hit (avg) | 5.5–6 | 6.5–8 | 10–11 | **1.8** [wiki] |
| Foe accuracy | 82.5 | 88.75 | 102.5 | [wiki] |
| Foe dodge (typical) | 0 | 8.75 | 22.5 | [wiki] |
| Foe PROT (typical) | 15% | 25% | 25% | [wiki] |
| 4-foe room pack HP | ~45–55 | ~65–80 | ~90–110 | [est] |

**Effective hit rates [est].** Hero → foe: 85 + 5 − 0 = **90%** (A, skill rank 1); 95 + 5 − 8.75 ≈ **91%** (V, rank 3); 105 + 5 − 22.5 ≈ **88%** (C, rank 5). That holds only if skills are ranked on schedule; an unranked skill vs a Champion is ~67%. Foe → hero: 82.5 + 5 − 5 = **83%** (A vs Crusader dodge 5); 88.75 + 5 − 15 ≈ **79%** (V); 102.5 + 5 − 25 ≈ **83%** (C). **Both hit rates are held roughly flat by design**: acc and dodge rise in step on both sides.

### A.3 Derived fight shape (DD1) [est unless tagged]
- **Hits to kill.** Net landed hit = weapon avg × (1 − PROT) × skill mod. Many skills carry −dmg mods (Zealous Accusation −40%, Bola −50%) [wiki], so take ~0.85 for an average attack. L1: 9 × 0.85 × 0.85 ≈ 6.5 for a fighter, ~4.5 for a backliner; party average ≈ **5.5**.
  - Small (10 HP): **~1.5–2 landed hits** (A); 21 HP vs ~8.5 net at C ≈ **2–2.5** (foe HP ×2.1 outgrows hero dmg ×1.6–1.8).
  - Mid (21–41): **~3.5–4.5**. Large size 2 (41–102): **~6–10**. Boss (105 A): **~18–20** landed hits, minus adds' distraction.
  - Pack average: ~50 HP / 5.5 ≈ 9 landed ≈ **10 attacks for 4 foes ≈ 2.5 attacks per foe**.
- **Hits to down a hero (to Death's Door, not death).** Tank 33/5.75 ≈ **5.7** (A), 61/10.5 ≈ **5.8** (C); squishy 22–24/5.75 ≈ **4** (A), 38–44/10.5 ≈ **4** (C). Flat across tiers. A foe crit = 1.5× max (A: 12, i.e. ~2× avg) removes ~1.5 hits. Death's Door then adds ~3 more "lives" at 67% deathblow resist.
- **Fight length.**
  - Party output: ~3 damaging actions/round (one hero often heals or buffs) × 0.9 × 5.5 ≈ **15 HP/round** at A.
  - Room pack (4 foes, ~50 HP): ~**3–4 rounds** once corpses (they keep ranks filled and soak back-reach) and overkill waste are counted.
  - Hall group (65–70% are 3 foes, ~35 HP; §B.2): ~**2–3 rounds**.
  - Tier: at C, foe HP outgrows hero output (2.1 vs ~1.7), so the same pack runs **~20–25% more rounds** at Champion. That growth is the level slope.
- **Party HP lost per fight.** Incoming at A: 4 foes, but ~1 is a stress/support backliner, so ~2.5–3 damaging hits/round × 0.8 × 5.75 ≈ 12–14 HP in round 1, falling as foes die.
  - Over 3 rounds with kills, ≈ **25–30 HP of ~100–110 party HP ≈ 20–30%**; less in halls (~15–20%). Heals during the fight claw back ~5–10.
  - Camp heals (15–50%) and food reset part of it between fights.
- **Stress per fight.** One stress dealer per pack, ~+15 single or +7–10 party per action, acting 1–2 times before dying, plus crit stress (+10 to the victim, 50% × +5 to the others) [wiki]. Roughly **+10 to +25 party stress per room fight**, with hero crits and kills healing a few [est]. Stress, not HP, is what accumulates across the dungeon [wiki/dd-enemies].
- **Fights per quest.** One short Ruins explore map file: `.hallway_battle 2 4`, `.total_room_battles 1 3`, i.e. **3–7 fights** on 9 rooms [guide: map generator file quoted on Steam]. Medium/long scale up [?: ~6–12]. Boss quests are medium/long [?].
- **Boss vs pack.** Median DD1 boss ≈ **105 HP at A ≈ 2 room packs** (Necromancer 105, Prophet 105 + pews, Flesh 100, Siren 119, Prince 132; Hag 66 with 2 actions) [wiki]. Boss fights run **~6–10 rounds** [est: 105 HP / 15 per round ≈ 7 + adds]. Boss HP grows ×2.05 from A to C, like small foes [wiki].
- **Statuses.**
  - Hero → foe: 100 → 140% base chance by skill rank vs foe resist ~25 → ~65% by tier, so **~65–80% at every tier** if skills are ranked on schedule [est]. Family resists near-immunise (skeleton bleed 200%; boss stun 100%+) [wiki].
  - Foe → hero: 100/120/140% vs hero resist 30–60% + ~10/level ⇒ **~50–70%** [est].
  - **No tier where a status tool is dead.**
- **Stun recovery.** +50% stun resist for 1 turn after a stun, stacking until the unit acts [wiki, via dd-enemies].
- **Crits.** 1.5× max damage. Foe crit chance 6–19% per skill [wiki]. The crit's stress package (+10 / +5) matters more than its damage [wiki].

### A.4 What grows faster across tiers (A → C)
| quantity | × A→C | relative to |
|---|---|---|
| foe HP | **2.1** | hero damage ×1.6–1.8 ⇒ ~1.25× more hits to kill at C |
| foe damage | 1.8 | hero HP ×1.73–1.85 ⇒ **hits to down a hero flat (~4 / ~6)** |
| main heal | 1.9 | hero HP ×1.83 ⇒ **heal % of HP flat (~14–19%)** |
| foe acc vs hero dodge | +20 vs +20 | hit rate flat ~80% |
| hero acc vs foe dodge | +20 vs +22.5 | hit rate flat ~88–90% |
| foe resists vs hero status chance | +40 vs +40 | land rate flat ~65–80% |
| foe crit / speed / status riders | +7 pts / +2 / ×1.4 bleed etc. | the real "Champion is harder" |
| roster | +3–7 new types per region by C [file] | new puzzles, not bigger numbers |

**DD's level slope sits on foe HP** (fights ~20–25% longer at C), plus small crit/speed/rider bumps and new foe types. It does **not** sit on foe damage relative to hero HP, and heals never outgrow HP. That matches D-0069's "foes scale by HP".

### A.5 Our sim vs DD1, and DD-aligned targets
Sim numbers: `suggestions.html` "The math", `exp/r1-calibration.md`.

| quantity | our sim | DD1 [est from §A.3] | verdict | DD-aligned target |
|---|---|---|---|---|
| hits to kill, standard foe | 2.3 merc attacks (no misses) | 2.5 attacks per foe across a pack; small 1.5–2, mid 3.5–4.5, large 6–10 | **close** | keep 2.3 for weight 1; spread by size: Fodder/Skirmisher 1–2, Bruiser/Guard 3–4, Brute (size 2) 6–8, boss 15–20 attacks |
| hits to down a merc | 5–6 foe hits (avg merc), 5.9 → 5.2 by Lv | tank ~6, squishy ~4, flat by tier | **slope differs** | tank 6, squishy 4 (HP spread 1.5:1), flat with level |
| regular fight length | 3.6 rounds (all 4-foe packs) | room 3–4, hall 2–3; average ~3 | **ours lacks short fights** | rooms/full packs 3–4, small groups 2–3 (needs §B encounter sizes) |
| HP cost per regular fight | 20% | room 20–30%, hall 15–20% | **match** | 15–30% by encounter size |
| stress per fight | flat 8 single / 4 all | +10–25 party per room fight; crits carry stress | **comparable** | keep flat; one stress dealer per pack is the DD norm |
| boss HP | 1.15 packs (R7 option: 1.5 packs, dmg ×0.75) | ~2 packs, 6–10 rounds | **ours is short** | 1.5–2 packs at regular hit size, 7–9 rounds (R7's 1.5 option is the DD direction) |
| level slope | on **foe damage** (+2.5%/Lv vs merc HP), because merc heals grow 17% → 28% of max HP | on **foe HP**; heals stay ~14–19% of HP; damage tracks HP | **opposite side** | DD's choice: cap heal size as a % of target max HP (single ≤ ~20%, party ≤ ~10%, a priced big heal ~25%) so heals can't outgrow HP; then foe damage = flat share of merc HP and the slope moves onto foe HP (+~2–3%/Lv vs merc damage, fights ~20% longer at the top) |
| hit rates | 100% (no misses, D-0070) | ~80–90% flat both ways | fine | DD2 itself dropped accuracy rolls (misses only from Blind/Dodge tokens, 50%/75%) [guide], so no-miss is the DD2 direction |
| status landing | flip ≥ 1: 40% Lv 1 → 76% Lv 5 | 65–80% at every tier | **ours is weak early** | ~65–75% from Lv 1 (C11), resist-driven; leveling pays through new riders/ranks, not through landing odds |
| fights per quest | 3 + boss | 3–7 short; boss quests longer | ours short | 4–6 fights incl. 1–2 small hall fights + boss, if the breather/attrition model allows |

**Biggest gap:** fight length and HP cost per fight match, but **we put the slope on damage to beat our own heal growth, while DD caps heals relative to HP and lets foe HP carry the slope.** Second: every sim fight is a full 4-foe pack, while DD runs ~2/3 of hallway fights at 3 units. Third: our boss is about half DD's size in packs.

---

## Part B: encounter design

### B.1 DD1: fixed rosters, hand-authored groups
- **Fixed roster per region** [wiki]: the Ruins have 4 native types (+3 V/C-only), the Warrens 5 (+3), the Weald 5 (+4). Plus ~16 **shared** types (brigands, cultists, madman, maggots, spiders, rabble; +Ghoul, Gargoyle, Raider, Hunter at V/C) that roam every region.
- **Distinct types per region-level** [file]: Ruins 15 / 18 / 21, Weald 14 / 19 / 22 (A/V/C). Each tier unlocks 3–5 new types.
- **Composition is a hand-authored weighted list** (the "mash"), one file per region per level (`crypts.1/3/5.mash.darkest`) [file; format per the official modding guide, guide]. A line looks like `hall: .chance 2 .types skeleton_militia_A skeleton_militia_A skeleton_arbalist_A`: ranks left to right, weight = chance / sum. Pools:

| pool | used for | Ruins A / V / C groups | Weald A / V / C groups |
|---|---|---|---|
| `hall:` | corridor fights | 21 / 32 / 38 | 20 / 36 / 37 |
| `room:` | room fights (and camp ambush unless `.can_be_ambush false`) | 14 / 26 / 34 | 11 / 20 / 24 |
| `stall:` | stall reinforcements | 5 / 6 / 6 (1–2 units) | 4 / 5 / 6 |
| `boss:` | boss quests | 2 (Necromancer; Prophet + 3 pews) | 3 (Hag + cauldron; Cannon + Matchman + 2 brigands; Shrieker + nest) |
| `named:` | curio summons, tutorial, scripted maps | Shambler summon, tutorial_mash_01–05 | crow, tutorial |
| `conditional` | wandering bosses | Shambler hall `.chance 0.08 .darkness_range 0 0 .limit 1`; Collector `.chance 0.04 .inventory_valid_item_percent_range 0.79 1.0 .limit 1` | |

  Weights run 1–3 (one 8), duplicate lines act as extra weight, and the Weald A file has 0.01 placeholder lines [file]. The most likely single group is only **5–11%** of its pool; the effective number of equally likely groups is **11–33** per pool [file, est].
- **Group size (weighted, by ranks filled)** [file, est]:

| | hall: 3 ranks / 4 ranks / 2 | room: 4 ranks | groups with a size-2 unit | mixed families |
|---|---|---|---|---|
| Ruins A | 68 / 32 / 0% | 93% | 0% | hall 24%, room 41% |
| Ruins V | 65 / 35 / 0% | 93% | 20–22% | 30–40% |
| Ruins C | 66 / 32 / 2% | 74% | 16% | 26–30% |
| Weald A | 70 / 22 / 9% | 81% | 0% | 43% |
| Weald V | 68 / 25 / 7% | 86% | 39–43% | 61–66% |
| Weald C | 52 / 41 / 7% | 82% | 36–43% | 64–66% |

  - **Hallway fights are usually 3 ranks** (3 small, or 1 large + 1 small); **room fights are nearly always 4 ranks**.
  - Two-unit groups exist (10% of V/C halls, up to 32% of Weald V halls by unit count) but almost always one unit is size 2 (Ghoul + Acolyte, Unclean Giant + Crone), so ranks stay at 3.
  - "Fewer than 4" in DD means **3 ranks, not 2 bodies**; 2-rank fights are only stall reinforcements and a few Champion brigand pairs.
- **Family mixing:** a group is usually one family, or **native + one shared family** that reads as an alliance (skeletons + cultists; fungus + acolytes). It is never a random grab-bag [file].
- **Group "shape":** front bruiser/blocker in ranks 1–2, stress/ranged in 3–4. Every authored group places each unit where its kit works (dd-enemies §1); e.g. `defender · soldier · arbalest · courtier`. The weakest groups are pure fodder (3–4 maggots). Hard groups add a supporter (Bone Bearer +25% dmg and revives; Crone; Hateful Virago summons) [file, wiki].
- **No escalation inside a dungeon.** Every fight at a level draws from the same pools. Variation within a run comes from hall vs room, light (surprise ±, foe dmg/crit/acc up to +25% / +5 / +12.5 at 0), camp ambushes (always surprised), corpses, stall reinforcements, and the two conditional bosses with `.limit 1` [file, wiki]. Difficulty climbs **between** quests by level (A/V/C), and heroes refuse quests 2+ levels under them [wiki via dd-enemies].
- **Repetition.** I found no no-repeat rule in DD1 [?]. With these weights a quest of 6 hall + 3 room fights has a **47–75%** chance to meet the exact same group twice; a 3+2 short quest **13–29%** [est: 20k-draw Monte Carlo on the files]. Family-level repeats are near-certain.
- **What players say** [guide]:
  - Disliked: "similar dungeons with similar enemies", grind and sameness over a long campaign, the **Weald** (high-dodge Gnashers, stealthy Crones, the Unclean Giant), the Veteran stat wall, spider marks, wandering bosses at the wrong time (Collector, Shambler), ambushes, and stall reinforcements when finishing a lone foe.
  - Liked (dd-enemies §6): known kits, readable rank puzzles, region identity that rewards preparing the roster.
  - Corpses and stall can be toggled in options [guide], a sign they were contested.

### B.2 DD2
- **One primary faction per region** [wiki]: Sprawl = Fanatics, Tangle = Cadavers (Lost Battalion: 5 standard types + 2 named Champions + boss), Foetor = Plague Eaters, Shroud = Fisherfolk. Region twists ride on the encounter: Shroud fog has a 25%/round chance after round 1 to add Blind [wiki].
- **Champions:** each faction has a stronger named version of one of its mobs, with Death's Door Armor, used in harder fights [guide].
- **Set pieces:** the Creature Den is two waves of 4 (8 foes, no heal between waves) [wiki]; lairs end in an optional boss [guide]; road ambushes come from Pillagers if the coach lacks armor/wheel tokens [wiki].
- **Accuracy is gone:** attacks always hit unless Blind (50% miss) or Dodge tokens (50%/75%) intervene [guide].
- How DD2 builds individual groups is not documented on the wiki [?].

### B.3 Contrast games
- **Battle Brothers: authored templates picked by budget** [file].
  - Each faction list holds hand-written templates (bandits: Roamers 19, Scouts 23, Raiders 87, Defenders 91, Boss 52). A template is a list of troop types × counts; its cost is the sum of troop costs (Thug 9, Marksman 15, Raider 20, Leader 25).
  - `assignTroops`: eligible templates cost between **0.7 × budget and the budget**, weighted by cost, falling back to the nearest cost.
  - Champions are rolled per troop afterwards (`Variant`% chance, only after day 90; a champion is ×1.35 strength).
  - Budget scales with time and company strength [guide]: a brother counts as 8 + 2 × level; there are floors (Expert day 1 "always at least 7 thugs") and difficulty multipliers (×0.85 / 1 / 1.15).
  - Units per party: 4–28.
- **Slay the Spire: act pools, easy then hard, no-repeat** [file].
  - Act 1 draws its first **3** fights from a weak pool (4 groups, equal weight) and the next 12 from a strong pool (10 groups, weights 1–2).
  - **No group may equal either of the previous two.** The first strong fight excludes kin of the last weak one (Small Slimes ⇒ no Large Slime / Lots of Slimes; 2 Louse ⇒ no 3 Louse).
  - Elites: 3 per act, never twice in a row. Bosses: 3 per act, one picked and shown on the map.
  - Some "groups" are **slot templates**: "Exordium Thugs" = one weak-humanoid slot + one strong-humanoid slot; "Exordium Wildlife" = one strong-wildlife + one weak-wildlife slot; "Gremlin Gang" = 4 drawn without replacement from an 8-entry bag (2 Mad, 2 Sneaky, 2 Fat, Shield, Wizard).
- **Into the Breach: island roster + shuffle-bag spawner** [file].
  - Each island gets **3 Core + 1 Leader** types, plus 1–2 Unique on later islands. Island locks gate types (Leaper island 3+, Spider 4+).
  - Mutually exclusive sets (Leaper/Scorpion; Spider/Shaman/Blobber; Moth/Crab/Scarab).
  - Per-type caps alive (Firefly/Hornet/Scorpion 3, Beetle/Scarab/Leaper 2, Digger/Blobber/Spider 1, Psions 1).
  - Spawns come from shuffle bags of 5: **3 of 5 weak**, **1 of 5 upgraded (Alpha)**, at most `upgrade_max` (1) Alpha alive, with a streak breaker so upgrades don't clump. Alpha Spider: never on island 1, max 1 per mission [guide].
- **XCOM 2: pods = leader + followers** [guide]. Each pod is 1 leader + 1–3 followers drawn from that leader's allowed-followers list; base game fills the pod with copies of one follower type. Pod count by difficulty (2–4 Easy … 8–10 Legend).
- **Monster Train:** each ring's battle is drawn per run and **shown before you enter**, with the boss and the enemies' random buff; bosses are fixed per ring slot with varying boons [guide].

### B.4 Encounter-design principles that follow
1. **A learnable fixed roster per region.** ~4–6 native types + a short shared "wanderer" list; 14–22 distinct types visible per region-level (DD), 4–6 per island (ITB). The player prepares a team for a region, not for a fight (team design rewarded). Higher tiers **add types**, not only numbers.
2. **The unit of composition is the group, not the monster.** Every game here composes from authored group shapes (DD mash, BB templates, StS groups and slot templates, XCOM leader + followers). Individual picks are constrained inside a shape.
3. **Shape = ranks with jobs.** Front blocker/bruiser + back threat (stress, ranged, support). Every unit stands where its kit works. A pack poses one "kill me first" threat behind one obstacle (dd-enemies §1).
4. **Encounter size varies by context, counted in ranks.** Corridor-style fights are usually 3 ranks, rooms 4 ranks, reinforcements 1–2; a size-2 body + one partner is a normal 3-rank fight. Small fights are the frequent, cheap attrition tick; full packs are the real test.
5. **Fiction coherence.** One family, or a native + one guest family that makes sense together; never a grab-bag.
6. **Budget picks a template within a window,** never "fill until full" (BB: 0.7–1.0 × budget, weighted). This keeps variance (some fights at 70%) without spikes over 100%.
7. **Caps and exclusions over odds.** Max per type, mutually exclusive roles (e.g. stunners, healers), a payoff only with its setup, at most N upgraded units alive (ITB, our C5 and E5).
8. **Anti-repetition memory.** No exact repeat of either of the last 2 groups, and no near-kin right after (StS). DD lacks this and players report sameness.
9. **Ramp inside a run, not just across runs.** StS easy pool for the first fights; DD has none inside a dungeon (flat). Tiers and new types carry the long-term ramp.
10. **Rare variants as a metered share.** ITB 1 in 5 upgraded, max 1 alive; BB champions only after day 90 at a few %. That is our stars: paid from budget, capped per pack.
11. **Special encounters have a trigger the player controls and a limit of 1.** DD Shambler at 0 light, Collector at a full pack (`.limit 1`); StS elites and bosses shown on the map; Monster Train shows the fight before entry. Ambush-style surprises are the disliked case.
12. **Stall control.** When ≤ 2 harmless foes remain, push the fight to end (stress, then reinforcements from a small pool). Exempt big bodies and bosses.

### B.5 What a generated (budget) builder must copy from a hand-authored mash to feel as good
Context: the designer wants the **engine** to pick the threat budget and all numbers, and the **AI** to pick only flavour (e.g. "fire xxx").
1. **Author pack *templates*, generate the fill.** Per family, ~6–12 rank templates such as `[Guard|Bruiser][Bruiser][Striker|Caster][Horror|Marker]`, plus 3-rank and size-2 variants. The engine prices each template at the current level/stars and picks one in **[0.7, 1.0] × budget**, weighted (BB).
   - Slots are filled from that family's legal units for the slot (StS slot pools / XCOM follower lists).
   - The AI then names and skins the result within the family premise; it never chooses roles, counts or numbers. This matches the R11 menu pattern and the E-0012 finding that AI-picked roles broke the budget by up to 1.6×.
2. **Rank legality is absolute:** every unit's main button works from its slot. The mash gets this by hand; the r5 dealer missed it on 11 of 108 abilities.
3. **Encounter size by context:** ~2/3 of minor fights at 3 ranks, major/room fights at 4, reinforcements at 1–2, and a size-2 unit counts 2 ranks. Budget follows ranks (budget per rank is roughly flat).
4. **One coherent premise per pack:** one family, or one native + one guest family from a short allowed-guest list.
5. **The pack's puzzle is structural:** at least one front blocker or bruiser, and at most one back-rank "kill first" threat of each kind. Caps: ≤ 1 stunner, ≤ 1 healer, ≤ 1 stress dealer per pack, and a payoff only with its setup (already E5).
6. **Hand-tuned weights become explicit rules:** a fodder-only easy group exists (DD maggots); supporters are rarer and only in full packs; "nasty" archetypes (Bearer, Virago) appear only at higher tiers.
7. **Memory across a quest:** never the same template + family as either of the last 2 fights; a first-fights easy ramp (StS) if the quest is long.
8. **Small region roster, stable across the campaign,** so packs repeat as *recognisable* foes, but templates and slot fills vary, so exact repeats are rare. DD's failure mode (sameness) comes from a few dozen exact groups replayed over a 100-hour campaign; ours should be "same cast, new line-up".
9. **Special set pieces stay authored:** bosses, named curio fights, opt-in elite packs shown in the quest preview (E-0012: stars on top of the budget only as an opt-in).
10. **Report what the builder produced** (budget used, ranks, families, caps hit) as a text line, so playtests can see why a fight was hard (text-UI parity).

---

## Sources
- darkestdungeon.wiki.gg (fetched 2026-10-23): Enemies_(Darkest_Dungeon), Vestal, Crusader, Occultist, Arbalest, Plague_Doctor, Hellion, Accuracy, Critical_Hit_(Darkest_Dungeon), Light_Meter, Stalling, Surprise, Ghoul, Brigand_Raider, Bone_Bearer, The_Tangle; search summaries for Creature_Den, The_Shroud, Roads.
- DD1 mash files [file]: github.com/rain12312a/Darkest-Dungeon-integrated-with-LLM `crypts/crypts.{1,3,5}.mash.darkest`, `crypts.conditional.3.mash.darkest`; github.com/skmioo/SkmiooStore `.../dungeons/weald/weald.{1,3,5}.mash.darkest`. Copies in scratchpad only, not in the repo.
- Steam: "Darkest Dungeon – Modding Guide [Official]" (steamcommunity id 819597757: mash keys hall/room/stall/boss/named, .chance, .types, .can_be_ambush); map generator thread (app 262060, discussions/4/490123938439142849); repetition/difficulty threads (discussions/0/1484358860950471626 etc.).
- Battle Brothers [file]: github.com/kovasap/battle-bros-decompiled `scripts/config/spawnlist_bandits.nut`, `spawnlist_master.nut`, `world_entity_common.nut` (`assignTroops`, `addTroop`); Steam forum threads on party strength/resources [guide].
- Slay the Spire [file]: github.com/minhuawan/MyFramework `dungeons/Exordium.java`, `dungeons/AbstractDungeon.java` (`populateMonsterList`), `helpers/MonsterHelper.java`.
- Into the Breach [file]: github.com/2147211690/LearnBreach `scripts/spawner_backend.lua`; Alpha Spider page (intothebreach.fandom.com) [guide].
- XCOM 2: strategywiki XCOM_2/Alien_Forces, xcom.fandom.com Pod_(XCOM_2), Steam mod threads [guide]. Monster Train: thesixthaxis preview, bossrush review, gamereactor beta impressions [guide]. DD2 accuracy/tokens: goonhammer EA review, wiki Tokens [guide].

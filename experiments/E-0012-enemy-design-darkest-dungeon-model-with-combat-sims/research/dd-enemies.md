# Darkest Dungeon enemy design: research for E-0012

Research sweep, 2026-10-23. Sources: darkestdungeon.wiki.gg monster pages (fetched; numbers below are copied from them unless marked), plus Claude's own knowledge. **[?]** = from memory or inference, not confirmed by a fetched page. **[est]** = Claude's estimate derived from the numbers. DD1 = Darkest Dungeon (2016), DD2 = Darkest Dungeon II.

DD1 tiers: enemies come in **Apprentice / Veteran / Champion** versions (dungeon level 1 / 3 / 5), each with its own name (Bone Soldier / Bone Veteran / Bone Sergeant). Stygian and Bloodmoon (hard modes) multiply HP by ~1.2.

---

## 0. The core numbers in one table

| | Apprentice (L1) | Veteran (L3) | Champion (L5) | Multiplier A→V→C |
|---|---|---|---|---|
| Hero max HP (Crusader, armor tier 1→5) | 33 | 47 | 61 | 1 → 1.42 → 1.85 |
| Hero weapon damage (Crusader) | 6–12 (avg 9) | 8–16 (12) | 10–19 (14.5) | 1 → 1.33 → 1.6 |
| Small foe HP (Bone Soldier) | 10 | 15 | 21 | 1 → **1.5** → **2.1** |
| Mid foe HP (Swine Chopper) | 21 | 29 | 41 | 1 → 1.4 → 1.95 |
| Boss HP (Necromancer) | 105 | 158 | 215 | 1 → **1.5** → **2.05** |
| Foe damage, basic attack (Bone Soldier Graveyard Slash) | 3–8 (5.5) | 3–10 (6.5) | 5–15 (10) | 1 → 1.2 → **1.8** |
| Foe damage, Cutthroat Shank | 4–8 (6) | 5–11 (8) | 7–15 (11) | 1 → 1.33 → 1.83 |
| Foe accuracy (base skill) | 82.5% | 88.75% | 102.5% | +6.25 / +20 points |
| Foe dodge (typical) | 0% | 8.75% | 22.5% | +8.75 / +22.5 |
| Foe speed | base | +1 | +2 | flat +1/level |
| Foe resists (stun/blight/bleed/debuff/move) | base | +20 points | +40–45 points | flat |
| Foe status chance (stun, bleed applies) | 100% | 120% | 140% | ×1.2 / ×1.4 |
| Foe crit | base | +4–5 points | +6–7 points | |
| Foe PROT (armor %) | 15% | 25% | 25% (some +) | small step, then flat |

**The invariant DD keeps across tiers [est]:**
- Hits to kill a small foe ≈ foe HP / hero hit ≈ 10/9 ≈ **1.1** (L1) → 15/12 ≈ 1.25 → 21/14.5 ≈ **1.45** (L5), before PROT. Small foes die in 1–2 hits at every tier; champions get slightly tankier relative to heroes (plus PROT and dodge).
- Foe hits to put a hero to 0 ≈ hero HP / foe hit ≈ 33/5.5 ≈ **6** → 47/6.5 ≈ 7 → 61/10 ≈ **6**. A hero survives ~6 basic hits at every tier; squishy heroes (Vestal 24 HP, Plague Doctor 22 HP at L0 [?]) ~4.
- So level does **not** change the shape of the fight; it re-scales both sides. The difficulty climb between tiers comes from **accuracy, dodge, status chance, resists, crit**, and **new enemy types/skills** that only appear at Veteran+ (Ghoul, Bone Captain, Bone Bearer, Swinetaur, Unclean Giant, Hateful Virago).
- Hero growth beyond HP/damage is mostly resist (+10 points per Resolve level to stun/blight/bleed/debuff/move) and skill rank upgrades (accuracy +5, crit +1 per rank).

**Level-gating:** a hero joins only if Resolve level = dungeon level or one above (Apprentice: Resolve 0–2, Veteran 3–4, Champion 5–6). 2+ levels over → refuses. Under-level → +20 stress on entry per level of difference and +25% stress taken per level. Radiant mode loosens this. (Resolve Level page.) This is the "overleveled mercs gain stress" lever we already have (D-0105), mirrored: DD punishes **under**-level with stress and blocks **over**-level outright.

---

## 1. Roles and rank patterns

DD foes have narrow, readable jobs. Almost every foe is "one job + one fallback move when out of position".

| Role | Rank | Examples (DD1) | What it does | Counterplay it asks for |
|---|---|---|---|---|
| **Frontline bruiser** | 1–2 | Bone Soldier, Cutthroat, Swine Chopper, Cultist Brawler, Pelagic Grouper | Melee damage on hero ranks 1–2 (sometimes 1–3), often bleed | Front tanks, PROT, bleed resist |
| **Blocker / guard** | 1–2 | Bone Defender (guards from Veteran: Foul Warding), Pelagic Guardian (guard + riposte), Collected Man-at-Arms | Guards the backline, high PROT; Defender's Dead Weight stuns + moves | Stun breaks guard; pierce-PROT; reach past it |
| **Back-rank damage** | 3–4 | Bone Arbalest, Fungal Artillery [?], Brigand Fusilier | Ranged hits on any rank; Fusilier's Blanket Fire hits all heroes for 1–3 and −2 dodge | Back-reach damage; kill order |
| **Stress dealer** | 3–4 | Bone Courtier (Tempting Goblet +15 stress), Cultist Acolyte (Stressful Incantation), Madman (Doomsay party +7 stress / Accusation +horror +15% stress taken), Crone [?], Squiffy Ghast | Fragile, fast, dodgy; stress instead of HP | Kill first with fast back-reach; stun |
| **Marker** | 3–4 | Cultist Acolyte (Veteran+ marks for 3 rds), Webber [?], Wilbur, Swine Drummer [?], Collector's Life Steal (bleed + mark) | Puts a Mark on a hero; mark is a public telegraph | Remove/avoid mark, guard the marked hero, kill marker |
| **Mark payoff** | 1–2 | Cultist Brawler (Rend: +50% vs marked, 2×/3×/4× targeting weight on marked by tier), Cutthroat Shank (+200/300/400% targeting weight on marked), Swine Prince (Obliterate: **double damage** vs marked), Shambler Tentacle | Hits the marked hero hard | Same as marker; the pair is the synergy |
| **Stunner** | any | Swine Chopper (Ball and Chain stun + knockback), Bone Defender (Dead Weight), Swinetaur (Boar Rush), Prophet (Eye on You), Uca Major [?] | Takes a hero's turn | Stun resist, stun recovery buff, kill/stun them first |
| **Healer / buffer** | 3–4 | Flesh Heart (heals rank-1 part 4–8), Bone Bearer (passive: all other foes +damage; revives corpses at round end), Collected Vestal (heal + buff acc/crit/dmg), Fungal Artillery [?] (buffs) | Makes the fight longer or a partner stronger | Kill the support first; corpse clearing |
| **Summoner** | 3–4 | Necromancer (one skeleton per attack, max 3), Collector (3 Collected heads), Siren (High Tide), Shambler (2 Tentacles/round), Brigand Pounder (Matchman + 1 Brigand/round), Chevalier [?] | Feeds adds; adds are life-linked to the summoner | Kill the summoner (adds die with it) |
| **Large (size 2)** | 1–2 or 3–4 | Swinetaur, Unclean Giant, Large Carrion Eater, Uca Major, Squiffy Ghast, Bone Captain [?], Ghoul [?] | Takes two ranks, high HP (48–102), high stun resist (95%+), move resist 120%+ | Sustained damage; hard to move or stun |
| **Shuffler / mover** | any | Cultist Acolyte (Eldritch Pull/Push), Cutthroat Uppercut (knockback 1), Chopper knockback, Shambler (shuffles party), Swinetaur (knockback 3), Librarian DD2 (Categorize: sorts party alphabetically) | Breaks the hero formation so heroes lose usable skills | Rank-flexible heroes, move resist, reposition skills |
| **Self-mover** | — | Rabid Gnasher (Rush moves forward), Necromancer (moves back every turn), Swinetaur (Trot Retreat back 3, then charge forward 2), Fusilier (Rushed Shot back 1 when in rank 1) | Foe fixes its own position; Swinetaur charge-then-retreat cycle | Corpses and pulls/pushes deny its preferred rank |

**Fallback moves are the weakest skill.** Bone Soldier in rank 4: Graveyard Stumble 42.5% acc, 2–5, moves forward. Courtier in rank 1: Knife in the Dark 2–4 and stays stuck. Brawler in 3–4: Stumbling Scratch 42.5% acc. **Moving a foe out of its rank is the player's way to delete its threat** — that is why shuffles and pushes are valuable on both sides.

**Speed pattern:** fragile backliners are fast (Courtier 8, Madman 9, Gnasher 8, Fusilier 6), bruisers slow (Bone Soldier 2, Cutthroat 3, Chopper 3), big things very slow (Swinetaur 1, Swine Prince 0, Prophet 0, Pounder 0). **Fast = fragile, slow = tanky** keeps the "kill it before it acts" race fair: the threats that act first die in one hit.

### Typical 4-foe compositions [mostly ?: from memory of play; the rank roles are wiki-confirmed]

| Region | Families | Typical pack (ranks 1→4) | Puzzle it poses |
|---|---|---|---|
| **Ruins** | Unholy (skeletons) + Cultists | Bone Defender · Bone Soldier · Bone Arbalest · Bone Courtier | Bleed useless (skeleton bleed resist 200%+); Crusader/Vestal bonus damage; kill the fast Courtier (stress) from range before it acts; Defender guard must be stunned |
| **Weald** | Human/Eldritch fungus, Beasts, Hags/Crones | Fungal Scratcher · Fungal Scratcher · Fungal Artillery · Crone; or Rabid Gnasher ×2 + Webber | High dodge (Gnasher 15–37.5%), blight, stealth backliners, Unclean Giant size 2; **the region players call most irritating** (Steam threads) |
| **Warrens** | Swine (Human/Beast), Carrion Eaters, Flesh | Swine Chopper · Swine Slasher · Swine Drummer · Swine Wretch; or Large Carrion Eater (size 2) + 2 small | High blight resist (Chopper 60–100%), bleed works; Chopper stun + knockback; Drummer buffs/marks [?] |
| **Cove** | Eldritch fish-men, crabs, Drowned (Unholy) | Pelagic Guardian · Pelagic Grouper · Pelagic Shaman · Deep Stinger; or Uca Major (size 2) + 2 | Guard + riposte front (punishes hitting it), high-PROT crab (pierce matters), bleed everywhere; blight works on fish |
| **Common** (any region) | Brigands, Cultists, Madman, spiders, maggots, Ghoul (V+) | Cutthroat · Cutthroat · Fusilier · Fusilier; Brawler · Brawler · Acolyte · Acolyte | Brigands: bleed + dodge debuff; Cultists: mark + stress |

**Why they work as puzzles:** each pack has (a) one thing that will hurt you if left alone this round (the fast stress dealer, the marker, the charging Swinetaur), (b) one thing that blocks you from reaching it (guard, size-2 body, high PROT front), and (c) a family weakness your roster may or may not exploit (bleed vs skeletons is wasted). The decision every round is **kill order under reach constraints**. Packs are drawn from region pools, so the player can prepare the roster for a region (the "team design rewarded" lever) without knowing exact fights.

---

## 2. Kits: skills, weights, targeting, crits, statuses

**Kit size.** Regular foes: **2–4 skills**, of which usually only 1–2 are usable from the ranks they spawn in. Bosses: 4–5 skills plus passives/auto-actions. Examples: Bone Soldier 2 (Slash, Stumble); Courtier 2; Cutthroat 4 (Slice and Dice, Uppercut, Shank, Harmless Poke); Chopper 2; Necromancer 3 (all summons); Swine Prince 4; Hag 4.

**Skill selection** (wiki pages that state it):
- **Rank-gated first.** A skill lists user ranks; position decides most choices. Courtier: Goblet every turn from 3–4, Knife from 1, either from 2. Brawler: Rend from 1–2, Scratch from 3–4.
- **Then weighted random.** Apprentice Cutthroat: all skills equal. Veteran/Champion Cutthroat: **turn 1** Slice 7/10, Uppercut 1/10, Shank 2/10; **turn 2** Slice 2/9, Uppercut 1/9, Shank 6/9; later 2/5, 1/5, 2/5. So higher tiers get *scripted openers*.
- **Situational rules.** Acolyte: Stressful Incantation 2× as likely as moves (7× on turn 1); never uses it if all four heroes are Virtuous. Siren: Song of Desire guaranteed first turn if nobody is charmed; ~25% after; High Tide 2× likelier after a failed charm. Necromancer: no weights, fully random. Hag: pots on turn 1, then rotates stress skills; only Meat Tenderizer when one hero is left or all are on Death's Door.

**Targeting** (multipliers on a random pick among reachable heroes; "+100%" means double share, not certainty):

| Rule | Example | Weight |
|---|---|---|
| Random among reachable ranks | most attacks (Uppercut, Harmless Poke, Necromancer) | 1× |
| Prefer marked | Brawler Rend 2×/3×/4× by tier; Cutthroat Shank +200/+300/+400%; Tentacle Clapperclaw | scales with tier |
| Prefer lowest resist to the status it applies | Cutthroat Shank +100% on lowest bleed resist; Siren charm on lowest debuff resist (75% if strictly lowest), never the strictly highest | |
| Prefer most stressed | Madman Accusation 2×/3×/4×; Acolyte "tends to"; Prophet Eye on You doubled/tripled on heroes >50 stress (V/C) | scales with tier |
| Rank-fixed | Slice and Dice always ranks 1–2; Prophet hits marked *ranks* | |

No fetched page states a general "finish off heroes on Death's Door" rule; players describe the AI as "scripts and jank" that sometimes skips a kill for a full-HP target [?]. **Targeting is mostly random with soft biases**: it never perfectly focus-fires, which is a big part of why fights feel survivable. Higher tiers sharpen the biases (2× → 4×), so Champion foes feel smarter without new code.

**Stress vs damage.** Each region pack usually carries **one** dedicated stress dealer in the back; most front attacks deal HP only. Typical values: single-target +15 (Courtier Goblet, Acolyte), party-wide +7–10 at ~80% (Madman Doomsay, Siren Pressure Crash +10), bosses +10–15 (Necromancer Six Feet Under +15 all, Pounder BOOOOOM +15). Stress also leaks from **crits**: an enemy crit deals **+10 stress to the victim and a 50% chance of +5 to each other hero**. Heroes heal stress on their own crits (+3, 25% chance +3 to each ally) and kills (50% chance +3).

**Crits.** Foe crit chance is per skill: 0% on stress/AoE skills, 6–12% on basic attacks at Apprentice, up to 14–19% at Champion (Shank 14%, Swine Prince 19%). A DD1 crit deals 1.5× the skill's max damage [? not confirmed on a fetched page]; our D-0092 foe crit = 1.5× mirrors it. The crit is feared mostly for the **stress package**, not the damage.

**Statuses vs resist.** Status lands if `skill chance − target resist` rolls (flat subtraction [?]). Foe status chance 100/120/140% by tier; hero resist base 20–60% (stun: Leper 60, Crusader 40, Vestal 30, Plague Doctor 20) +10 per Resolve level, capped at 160%. So an Apprentice stun vs a Crusader lands ~60%, a Champion stun vs a Resolve-5 Crusader (90%) ~50% [est]. Statuses are **meant to land often** at every tier; resists are a build lever (trinkets, quirks) more than a tier effect.

- **Bleed / Blight:** damage per turn for N turns (Bleed 1 → 4 per tick, 1–3 turns by tier). Bypass PROT; enemy killed by DoT leaves no corpse.
- **Stun:** lose next turn. After a stun the unit gets **+50% stun resist for one turn**, stacking (100%, 150%) until it acts. Stun cancels Guard and Riposte.
- **Mark:** no effect alone; payoff skills read it.
- **Debuffs:** −acc, −dmg, −dodge, −heal received (Chopper Veteran Butcher Cut −33%/−50% heal received), +stress taken (Brawler Rend +10/15/20%).

---

## 3. Numbers: HP, damage, fight length, attrition

### Hero side (DD1)
- L0 max HP by class [?]: Crusader 33, Leper 35, Man-at-Arms 31, Hellion 26, Highwayman 23, Vestal 24, Plague Doctor 22, Jester 19 [?]. Range ~19–35; tanks ~1.5× squishies.
- Max HP grows ~+21%/armor tier: Crusader 33/40/47/54/61. Damage +~12%/weapon tier: 6–12 → 10–19.
- Hero speed 0–8 plus a random roll each round [?: speed + d8]; foes roll too in DD1 (ours: foes fixed).
- Death's Door at 0 HP (see §6).

### Foe HP by size class (Apprentice → Champion)
| Class | Examples | HP A / V / C |
|---|---|---|
| Tiny | Sea Maggot 5, Maggot 6, Ectoplasm 8, Bone Rabble 8, Tentacle 8/12/16, Matchman 8/12/16 | 5–8 |
| Small backline | Courtier 10/15/21, Fusilier 12/17/23, Acolyte 13, Madman 14/20/27, Gnasher 10/15/21 | 10–15 |
| Small front | Bone Soldier 10/15/21, Cutthroat 12/17/23, Brawler 15/21/29, Defender 15/22/31 | 10–15 |
| Mid front | Swine Chopper 21/29/41, Pelagic Guardian 25 | 20–25 |
| Large (size 2) | Large Ectoplasm 35, Ghoul 42, Large Carrion Eater 48, Swinetaur 63/88 (V/C only), Uca Major 61, Squiffy Ghast 55, Unclean Giant 102 | 35–100 |
| Mini-boss | Collector 70/98/137, Shambler 77/116/158, Fanatic 99/149/203 (+ Pyre 70) | 70–100 |
| Boss | Pounder 76, Flesh 100, Necromancer 105, Prophet 105 (+ pews 25/40/55), Hag 66 (+pot), Siren 119, Swine Prince 132 (+Wilbur 17) | 66–132 |
| DLC/finale bosses | Viscount 127, Baron 280, Countess 400, Garden Guardian 246, Miller 181 | 120–400 |

A 4-foe Apprentice pack totals ~45–55 HP (e.g., 15+10+15+10); a boss ≈ 2× a full pack and ≈ 10× one small foe.

### Foe damage (single target, avg) [est from tables]
- Apprentice basic attack 3–8 (avg ~5) = **~15–20% of a tank's HP, ~25% of a squishy's**.
- Big single hits are rare and telegraphed: Prophet Rubble of Ruin 11–23 (A) to 23–45 (C) on pre-marked ranks; Pounder BOOOOOM 9–27 / 12–37 / 17–50 to the whole party after the Matchman lights it; Collected Highwayman Headhunt 10–20 (C) "one of the most damaging non-boss attacks".
- AoE attacks hit low: Fusilier Blanket Fire 1–3, Hag Meat Tenderizer 2–4, Swinetaur Pig Spear 4–10 (V). **AoE = low damage + a rider (debuff, stress), single-target = the damage.**

### Fight length and attrition [est; no fetched page states round counts]
- Hero party damage at L0: 4 heroes × ~9 × ~85% hit ≈ 30/round vs ~50 pack HP ⇒ packs die in **~2–4 rounds**; kills shrink incoming damage each round.
- Incoming: 4 foes × ~5 × ~80% hit ≈ 16 HP/round spread over 4 heroes, falling as foes die ⇒ a hallway fight costs ~25–40 party HP of ~110 and ~10–25 total stress. One hero dropping to Death's Door in a normal fight is common; a death is not.
- Boss fights: ~6–10+ rounds; summoners and stalling stretch them.
- **Attrition is the real difficulty.** A medium dungeon is ~6–9 fights plus curios; HP heals in-fight (Vestal ~4–8 per heal [?]), with food at camp, and with camping skills; **stress barely heals inside the dungeon**, so it accumulates room to room. Retreat costs stress and the quest's rewards but is always available (except while a hero is charmed/potted: fleeing kills them).
- **Light** (torch 100 → 0) is a player-chosen difficulty dial: low light = more foe damage/crit [?: ~+25% dmg at 0], more surprise chance, more stress, better loot. Shambler appears only at 0 light.

---

## 4. Families and their twists

DD1 foe types: **Human, Beast, Unholy, Eldritch**, plus DLC/special: Bloodsucker (Crimson Court), Husk / Poor Soul (Farmstead), Stonework, Vegetation, Carpentry (Prophet's pews), Bloodbag, Unholy Wood (Fanatic's pyre). Foes can have two types (Swine Chopper Human/Beast; Necromancer Unholy/Eldritch). ("Man-Blight" is not a DD1 type on the wiki; not found.)

| Family | Twist | Hero answers |
|---|---|---|
| **Unholy** (skeletons, ghouls, drowned) | Bleed resist **200%+** (bleed useless), blight low-ish, high-ish stun resist at C; corpses can be revived (Bone Bearer) | Crusader Smite/Holy Lance +15→35% vs Unholy; blight and direct damage |
| **Beast** (swine, spiders, gnashers, crabs) | Low resists generally, high dodge (Gnasher), bleed works; Swine have high blight resist | Houndmaster bonus vs Beast [?]; bleed |
| **Human** (brigands, cultists, madman, crone) | Middling everything; dodge and stealth on Brigands/Crones; mark+stress combos | Bounty Hunter bonus vs Human [?]; bleed + blight both fine |
| **Eldritch** (fungus, fish-men, Shambler, Flesh) | Odd mechanics: shared HP (Flesh), splitting (Ectoplasm [?]), guard+riposte (Guardian), high PROT parts | Occultist bonus vs Eldritch [?]; DoT to bypass PROT |
| **Bloodsucker** (Crimson Court) | Spreads the Crimson Curse (a persistent hero affliction); forms that change mid-fight (Sycophant, Countess) | Curse management; Fanatic hunts cursed parties |
| **Stonework** (Gargoyle) | Very high PROT [?] | PROT-piercing |

**Hero-side tags matter as matchups, not gates** (cross-check: our findings already say this, E-0003). Trinkets/quirks also grant +x% vs a family ("+15% damage vs Unholy"), so a roster can lean into a region.

DD2 adds token-based families of tricks (Combo tokens: one foe applies Combo, another pays it off; e.g., DD2 Warlord and many brigand/cultist kits) — the marker/payoff idea generalised.

---

## 5. Bosses

### DD1 bosses: one mechanic each

| Boss | Region / HP (A) | Acts / size | Mechanic (one line) | Answer |
|---|---|---|---|---|
| **Necromancer** | Ruins / 105 | 1 / 1 | Every attack summons a skeleton in rank 1 (max 3) and moves him back 1 rank; adds die with him | Back-rank DPS check; ignore skeletons, burst him |
| **Prophet** | Ruins / 105 | 1 + round start + round end / 1 | Round start: marks 1–2 **ranks**; round end: Rubble of Ruin hits those ranks for 11–23 (A) / 23–45 (C); 3 Pews block ranks 1–3 (optional loot) | Move out, guard, dodge; debuff him (one action) |
| **Hag** | Weald / 66 | 2 / 1 + cauldron | Turn 1 pots a hero (can't act, takes 8.75% max HP per action); pot respawns if broken | Kill the Hag, not the pot; fight with 3 |
| **Brigand Pounder** (cannon) | Weald / 76 | 0 own; extra turn when lit / 1 | Matchman (8 HP, 12.5% dodge) lights the fuse ⇒ BOOOOOM party 9–27 +15 stress (65–75%) or MISFIRE (heals 10 stress); reinforces a Matchman + 1 Brigand each round | Kill/stun the Matchman every round, or out-defend it |
| **Swine Prince + Wilbur** | Warrens / 132 + 17 | Prince 3 / size 3; Wilbur 1 | Wilbur marks 1–2 heroes, Prince's Obliterate does double damage to marked; hit Wilbur ⇒ Prince instant party-wide Enraged Destruction (stun); Wilbur dead ⇒ Prince enrages every round | Kill the Prince, never touch Wilbur; debuff Prince's damage |
| **Flesh** | Warrens / 100 shared | 4 parts × 1 / 4×1 | Four parts (Head bleed, Bone stun, Heart heal, Butt blight) share one HP bar and **reshuffle randomly** each round; PROT 0–90% by part | DoT and cleave; hit the Heart when it shows |
| **Siren** | Cove / 119 | 2 / 2 | Song of Desire charms a hero (70%, targets lowest debuff resist) who fights for her; crit on the charmed hero frees them; summons fish | Guard the likely target, raise/lower debuff resist, fight with 3 |
| **Drowned Crew** | Cove / 100 | ? / large [?] | Summons Drowned Anchormen adds; heavy stress hymn [? details unconfirmed] | Race damage vs adds |
| **Shambler** | any (0 light) / 77 | 2 / 1 | Ambushes at 0 light (party surprised, +40% stress), 2 Tentacles a round that self-buff each hit, shuffles party; light locked at 0 | Stun it round 1; kill Tentacles fast; pre-arrange for shuffle |
| **Collector** | any (full inventory) / 70 | 1 / 1 | Summons 3 Collected hero-heads (Highwayman hits 10–20, Man-at-Arms guards/stuns, Vestal heals/buffs); re-summons faster as they die | Stun on turn 1; kill Highwaymen; "generally considered an easy boss" |
| **Fanatic** | wanders (Crimson Curse) / 99 + Pyre 70 | 3 / 1 + pyre | Ambushes cursed parties; ties a hero to a burning pyre (6–9% max HP per turn); breaking the pyre makes him spam party AoE; **chases you if you retreat** | Bleed, riposte, kill fast |
| **Shrieker** | event / ? | ? | Giant crow steals a trinket; kill it within the window to get it back [?] | Burst |
| **Brigand Vvulf** | event / ? | ? | Brigand warlord with bombs and gnasher dogs [? details] | |
| **Baron / Viscount / Countess** | Courtyard / 280 / 127 / 400 | multi | Baron hides in cocoons that hatch adds; Viscount drinks from blood-bag bodies to heal; Countess changes forms (Thirsty → Flushed → Bloodlust) with phase adds | Phase management |
| **Miller / Fracture / Sleeper** | Farmstead | multi | Endless-wave style with escalating summons (Focus Point → Aberrations → Sleeper) | Survive waves |
| **Darkest Dungeon finale** | — | — | Shuffling Horror (captures a hero) [?], Templar Warlord/Impaler minibosses (huge HP and damage, optional-ish) [?], Heart of Darkness (two forms; final-form mechanic forces hero losses) [? details] | Endgame set pieces |

### DD2 bosses (sample)

| Boss | HP | Mechanic |
|---|---|---|
| **Librarian** (Sprawl lair) | 116, then 140 ignited | 3 turns/round; burns his own book stacks (45/30/15 HP) each round; when books are gone he ignites, heals 24 and spams party Burn — kill him before the books run out; Categorize sorts the party alphabetically |
| **Dreaming General** (Tangle lair) | 185, size 3, Death Armor 3 | Invulnerable Tap Root adds vines each round; hitting the root removes vines but twice triggers Waking Dead — a rhythm puzzle |
| **Harvest Child** (Foetor lair) | 120, size 2, 2 turns | Advances to rank 1 then cleaves and retreats; Meat adds apply Hunger (heroes walk forward and must eat) — killing adds speeds the boss |
| **Leviathan** (Shroud lair) | 155 + Hand 24 | Marks a hero; the Hand (2 turns) drags the marked hero underwater (HP + stress per turn) until the Hand dies; Hand resummons next round |
| **Deacon / Cardinal / Exemplar** (cultist bosses) | — | Deacon: tank + big single hits + party stress; Cardinal: DoTs, debuffs, strips riposte, shuffles; Exemplar: summons allies and sacrifices them for buffs |
| **Death** (roaming, Flagellant present, ~6%) | — | Shuffles, bleeds, stresses; party can't heal or clear tokens |

DD2 bosses carry **Death's Door Armor** (2–3): each blocks one deathblow, so the boss needs extra killing hits [details per DD2 wiki]. DD2 heroes on Death's Door: base 60% deathblow resist, −10% per hit survived.

### How bosses differ from regular foes
1. **One signature mechanic** that breaks a normal rule (hero removed from play, foes revive/summon, ranks marked for a later hit, HP shared and shuffled, attacking the wrong target punishes you). Regular foes never break rules.
2. **Multiple actions per round** (Hag 2, Siren 2, Shambler 2, Swine Prince 3, Fanatic 3, Librarian 3) — this, not huge single hits, is where boss pressure comes from; each action is still regular-sized.
3. **Size 2–3** and **move/stun immunity** (Prophet move resist 300%, Swine Prince stun 100%+, Pounder 200% resists). Bosses mostly ignore control, so the puzzle can't be skipped with a stun-lock; *their adds* are where control works.
4. **Adds** (summons, life-linked) and **objects** (pews, cauldron, pyre, book stacks, Tap Root) that change targeting decisions.
5. **Telegraphs**: Prophet marks ranks a round early, Wilbur marks heroes before the Prince hits, the Matchman lights before the cannon fires, the Hag always pots turn 1, Siren always sings turn 1. **Boss threat is scheduled and readable.**
6. **HP ≈ 2× a full pack**, stats otherwise on the regular curve (same accuracy/dodge/speed tier steps, same damage ranges as regular foes of that tier).
7. **Each boss tests one roster property:** back-rank reach (Necromancer), guard/dodge (Prophet), action economy vs a small target (Pounder), restraint (Wilbur), DoT vs PROT (Flesh), debuff resist (Siren). The wiki lists preferred/discouraged heroes per boss — the boss is a **team-design exam**.

**Loved vs hated [? community consensus from memory]:** loved — Swine Prince/Wilbur (funny, a clear "don't hit the pig" rule), Prophet (readable, debuff-able), Necromancer (clean intro), Siren (memorable, guard counterplay). Hated or contested — Shambler and Collector (random appearance at the wrong time, though the Collector is easy), Fanatic (chases, ambushes, hard to avoid), Hag ("fight with 3" plus a hero dying in the pot if you flee), Heart of Darkness forced-loss mechanic, Countess (long), Siren charm (mind control is widely disliked even when fair: Vice article "they died of bullshit" while admitting the fight wasn't unfair).

---

## 6. What players call bullshit, and what DD does to keep it fair

### Complaints (forums, wiki notes, memory) [partly ?]
| Complaint | Why it feels bad |
|---|---|
| **Crit stress spikes** | A crit = +10 stress on top of damage plus 50% × +5 to everyone; on a stressed hero it can trigger affliction or a heart attack from one roll. Gnasher crits (fast, 15–37.5% dodge) are a classic |
| **Miss streaks** | 85–95% hit chances missing twice in a row; dodge-heavy Weald foes; Matchman 12.5–35% dodge "missing him even once can be fatal". *Our game has no misses — already solved* |
| **Weald overall** | High-dodge foes, stealth Crones "almost always" hidden, Unclean Giant huge HP and damage (Steam thread) |
| **Veteran stat wall** | "High PROT, high speed, high dodge and a lot of health" all at once at Veteran |
| **Spider marks** | Webbers mark and the group "can very easily snipe and kill a full-strength character in one round" |
| **Wandering bosses at the wrong time** | Collector at full inventory, Shambler at 0 light, Fanatic chasing cursed parties after a hard fight |
| **Ambush** | Party surprised: heroes shuffled, foes act first |
| **Stun chains** | Wilbur's free round-start stun (V/C) + Prince's stun; Prophet stun + Rubble; chained Chopper stuns |
| **Mind control / removed heroes** | Siren charm, Hag pot, Fanatic pyre, Leviathan Hand: a hero you can't play for several rounds; fleeing kills them |
| **Healing denial / revives** | Chopper −50% heal received; Bone Bearer reviving corpses; Pulsating Egg disables healing; DD2 Death prevents healing |
| **"Bone Rabble"-style DoT finishing** | Bleed/blight finishing a hero on Death's Door between turns |
| **Forced loss** | Heart of Darkness final mechanic (story beat, divisive) [?] |

### Fairness mechanics in DD
1. **Death's Door.** 0 HP doesn't kill: the hero enters Death's Door (−10 acc, −25% dmg, −5 spd, +33% stress taken) and each later hit rolls deathblow resist **67%** (cap 87%). Healing above 0 removes it (a smaller recovery debuff lasts the quest). Turns "one big hit kills" into "one big hit creates an emergency". Our analogue: losing injures, never kills (D-0024).
2. **Stun recovery buff:** +50% stun resist for a turn after a stun, stacking until the unit acts. Prevents stun-lock both ways.
3. **Known kits.** Every foe's skills, ranks, damage and status chances are inspectable; a foe does the same things every fight. Bosses telegraph their big hits a round ahead.
4. **Soft targeting.** Mostly random with 2–4× biases; never perfect focus fire. Siren excludes the highest-debuff-resist hero, giving players a lever.
5. **Position rules for foes too.** Foes have rank-gated skills and weak fallbacks; moving them is a real counter. **Corpses** keep dead foes' ranks filled (corpse HP = part of max HP, no PROT/dodge, gone after 4 rounds or when destroyed; not left by DoT or crit kills), so backliners stay back and the player chooses when to clear them.
6. **Bosses resist control, adds don't.** Control is useful in boss fights, but can't trivialise them.
7. **AoE is weak, single-target is strong.** Party-wide damage is 1–4 per hero; the scary numbers are single-target or telegraphed.
8. **Speed vs HP trade.** Fast foes are fragile; killing them before they act is always possible with fast back-reach.
9. **Stall penalty:** dragging a fight with only harmless foes left adds stress and then reinforcements [details ?], so stress-healing by farming crits on a lone foe is closed.
10. **Retreat** from (almost) any fight, at a cost. Fanatic chasing is the exception and is disliked.
11. **Level gating:** heroes refuse dungeons 2+ levels below them; under-levelled heroes pay stress. Keeps every fight in a tuned band.
12. **Light as a player-picked risk dial** rather than random difficulty.

---

## 7. Champion vs Apprentice: stats or new skills?

**Both, but mostly stats.** Each tier is a separate named unit with:
- **Stat bumps** (HP ×1.5/×2.1, damage ×1.2–1.33/×1.8, acc +6.25/+20, dodge +8.75/+22.5, speed +1/+2, resists +20/+40, status chance ×1.2/×1.4, crit +4/+7). The jump **Veteran → Champion is bigger than Apprentice → Veteran** in damage and accuracy (damage 1.2 → 1.8; accuracy +6 → +20).
- **Stronger riders on the same skills:** Bleed 1 → 2 → 3 (Shank), Butcher Cut bleed 2 → 3 → 4 plus −33% / −50% heal received; Slice and Dice bleed-resist debuff −15 → −25 → −35%; Fusilier Blanket Fire −2 → −4 → −6 dodge; Brawler Rend +stress-taken 10 → 15 → 20%; Courtier Goblet gains a −5% crit debuff at V/C.
- **New behaviour on the same unit:** Bone Defender gains a guard skill (Foul Warding) at V/C; Acolyte gains marks and stress on its moves at V+; Cutthroat gains scripted turn weights; Fusilier and Bone Soldier gain 2-round Stealth at V+; Wilbur uses a free round-start stun only at V/C; Bit 'o Squeal hits an extra target at C; Flesh Head/Butt occasionally hit an extra target at V/C.
- **New units in the pool:** Ghoul, Gargoyle, Bone Spearman, Bone Captain, Bone Bearer, Swinetaur, Swine Skiver, Unclean Giant, Hateful Virago, Crone, Necrotic Fungus, Brigand Raider/Hunter appear only at Veteran/Champion.
- **Targeting sharpens with tier** (marked 2× → 4×, most-stressed 2× → 4×).
- **Not a separate "elite" layer inside a dungeon:** DD1 has no in-dungeon champion affix system; every foe in a Champion dungeon is the Champion version. (Path of Exile-style mods are not a DD concept; DD2 has some "elite"/upgraded variants via tokens [?].)

---

## Sources
- darkestdungeon.wiki.gg pages fetched 2026-10-23: Bone_Soldier, Bone_Defender (search summary), Bone_Courtier, Brigand_Cutthroat, Brigand_Fusilier, Brigand_Pounder, Cultist_Brawler, Cultist_Acolyte, Madman, Rabid_Gnasher, Swine_Chopper, Swinetaur, Crusader, Necromancer, Prophet, Hag, Swine_Prince, Formless_Flesh, Siren, Shambler, The_Collector_(Darkest_Dungeon), Fanatic, Enemies_(Darkest_Dungeon), Death's_Door, Stun_(Darkest_Dungeon), Stress_(Darkest_Dungeon), Resolve_Level, Corpse, Bosses_(Darkest_Dungeon_II), Librarian, Dreaming_General, Harvest_Child, Leviathan; Critical_Hit (search summary: enemy crit +10 stress victim, 50% × +5 others).
- Steam community threads (Weald complaints, veteran stat wall, spider marks); Vice, "Why mind control is the most frustrating RPG character ability"; lparchive Darkest Dungeon LP (stress targeting).
- Claude's knowledge for items marked [?].

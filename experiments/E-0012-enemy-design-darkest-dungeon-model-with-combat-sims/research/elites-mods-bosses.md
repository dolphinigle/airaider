# Elites, monster mods and bosses in other games: research for E-0012

> Research only, not law. Darkest Dungeon itself is covered in `dd-enemies.md` (same folder); this file covers everyone else and translates it to our rules (DD line, 4 ranks, coins, foes fixed: no flips, fixed damage, fixed speed, foe crit 1.5×, no misses, statuses on a separate flip, % defense per type, foes scale by HP, losing injures).
> Written 2026-10-23 from web search/fetch (poewiki and Fandom blocked the fetcher; devtrackers, patch-note summaries and DD2 wiki worked) plus memory. **[?] = from memory, unverified; treat numbers as approximate.**

---

## 0. Ten rules every surveyed game converges on

1. **A mod does one thing, named, visible.** GGG's stated goal for the Archnemesis rework: monster mods now "only do one specific thing". Isaac champions and Risk of Rain 2 elites are colour-coded single traits. Readable at a glance > clever.
2. **Count of mods scales with context, and is capped low where players are still learning.** PoE removed 3-mod rares from the campaign (3.19.0c) and kept the max at 3 elsewhere.
3. **One-shots come from multiplicative damage stacks, not from any single mod.** Every hated combo in PoE/Diablo is two or three damage or speed multipliers on one body (crit-always + execute; extra-damage + speed aura + curse). Fix: never let two damage multipliers stack; price speed as damage.
4. **Partial resistance, not immunity.** PoE 3.18.0d turned the mods that gave ailment *immunity* into 50–80% *reduced effect*. Diablo 2 immunities are the textbook "build check" players resent. A mod may blunt a build, never zero it.
5. **Rewards rise with danger.** GGG: "rare monsters [must be] worth the effort to kill." Slay the Spire elites drop relics; Battle Brothers champions drop named items. A star on a foe is a promise of loot/XP.
6. **Telegraph the big hit.** StS intents show the exact number; Into the Breach shows the exact tile; Wildfrost shows a countdown; DD bosses mark a round early. Big damage is fine when it was announced and answerable.
7. **Auras live on killable carriers.** Into the Breach Psions, DD Bone Bearer, PoE Necromancer/Soul Conduit, Wilbur: the buff has an off-switch the player can reach. This is the single best "hard but fair" tool for a line game.
8. **Elites are rule-benders, not stat sticks.** StS elites each punish one habit (Gremlin Nob: skills; Lagavulin: slowness; Sentries: deck clog). Pure +HP elites read as "longer", not "harder".
9. **Bosses are known in advance.** StS shows the act boss on the map; DD names the boss of the quest; Monster Train shows the next boss. Knowing lets the player prepare, which turns team design into the reward.
10. **Bosses ignore control; adds don't.** DD bosses resist stun/move; StS bosses are big HP + scripted. Control stays useful (on adds, on interrupting a charge) but can't skip the puzzle.

---

## 1. Path of Exile: monster rarity and monster mods

### 1.1 Rarity tiers
| Rarity | Mods | Life / damage | Notes |
|---|---|---|---|
| Normal (white) | 0 | base | packs of many |
| Magic (blue) | 1 (affix shown in its name: "Hasted Zombie") | more life than normal [? ~1.5–2×] | come in packs; whole pack shares the mod type [?] |
| Rare (yellow) | 1–3 in campaign/maps, historically up to 4 in endgame (Archnemesis) | much more life [? ~3–5×], plus a life bonus per mod (3.19.0c: bigger base bonus, smaller per-mod increment; 2–3 mod rares ended ~15% less life on average) | generated name; often has magic minions; one mod may be an aura |
| Unique (orange/boss) | hand-designed kit, no random mods | hand-tuned | map bosses, story bosses; telegraphed slams, phases, arenas |

Reading for us: **rarity = mod count, and each mod also carries HP**, so a 3-mod rare is not 3× the threat of a 1-mod magic; GGG tunes the *base* bonus up and the *per-mod* bonus down so mod count adds variety faster than it adds bulk.

### 1.2 Classic rare mods (pre-3.17) [mostly ?]
Hasted (speed), Regenerating (life regen), Volatile Flameblood (spawns slow fire orbs that explode), Soul Eater (gains speed/size/damage per nearby monster death), Proximity Shield (immune to damage from outside a bubble), Corrupted Blood (hits stack a bleed that ignores normal bleed rules), Vampiric (leech), Mana Siphoner (drains mana in a ring), Allies Cannot Die (aura), Flame/Frost/Storm Strider (elemental trail + conversion), extra Fire/Cold/Lightning/Chaos damage, elemental and physical resist mods, Hexproof, Cannot be Stunned; magic packs could roll Bloodlines and rares Nemesis mods (yellow-text special mods). The "Ondar" the designer remembers is probably one of the Nemesis/Bloodline or map mods [?].

### 1.3 Archnemesis mods (3.17–3.18 list, pre-nerf, from GGG's own published list)
- **Stat:** Hasted (+speed, allies +30% attack/cast speed), Gargantuan (+20% dmg, +40% life, +80% area), Juggernaut (unstunnable, charges), Steel-infused (+40% phys dmg, phys reduction), Bonebreaker (always stuns, -30% speed), Echoist (skills repeat 2×), Berserker (gets stronger with life lost), Deadeye (marks you), **Assassin (all hits crit, blinds)**, Vampiric, Frenzied (periodic +50% dmg/speed), Overcharged (charges), Sentinel (50% block), **Invulnerable (minions untargetable while the rare lives)**, **Executioner (+15% dmg per 10% missing life on you; you can't recover above 50%)**, Rejuvenating (2% regen/s, healing nova), Drought Bringer.
- **Element/ailment:** Flame/Storm/Frostweaver (conversion + resist + exposure), Chaosweaver, Incendiary, Dynamo, Permafrost, Toxic, Bloodletter, Corrupter, Evocationist, Corpse Detonator.
- **Ground/aura:** Striders, Ice Prison, Magma Barrier (90% absorb until broken, explodes), Storm Herald, Mana Siphoner, **Oppressor (you deal 30% less, take 30% more)**, Consecrator, Temporal Bubble (blocks damage from outside), Entangler.
- **Minion/summon:** Heralding Minions, **Empowering Minions (minions gain a mod when one dies, max 3)**, Necromancer, Soul Eater, Soul Conduit (revives nearby dead), Treant Horde, Mirror Image, Hexer, **Effigy (reflects your damage to you)**, Final Gasp.
- **Rare:** Crystal-skinned, Empowered Elements (cycles which element it's weak to), Trickster, **Opulent (huge loot, flees)**, and god-"Touched" mods (+50% dmg + apparitions of a boss).

### 1.4 What players hated, and the fix
| Problem | Example | GGG fix | Lesson for us |
|---|---|---|---|
| Multiplicative one-shots | Assassin (always crit) + Executioner + Steel-infused; Echoist tripling a slam; Oppressor (+30% taken) under a hard hitter | numeric nerfs, fewer mods per rare (3.17 patches, 3.18) | **cap total foe damage multiplier**; damage, speed, crit and "you take more" all count toward one budget; exclusion tags |
| Too many mods, unreadable | 4-mod rares with auras, effigies and minion swaps | max 3; 3-mod rares removed from campaign (3.19.0c) | mod count rises with star, but stays ≤3 and ≤1–2 early |
| Build-punishing hard counters | ailment immunity vs ailment builds; Effigy vs big hitters; Proximity Shield vs ranged; reflect vs everyone | immunity → 50–80% reduced (3.18.0d); stated aim to fix mods "strongly punitive against specific builds" | **reduce, never zero**; no reflect that scales with the player's own power |
| Not worth it | hard rares, normal loot | reward per mod reviewed | star/mod foes pay more XP/loot |
| Misunderstood mods | Mana Siphoner thought to hurt melee | GGG published the full list | every mod shows its one-line rule on inspect |
| Snowball mods | Soul Eater in breach/abyss packs (each death buffs it) [?] | tuned/limited [?] | snowball mods need a cap and a visible counter |

### 1.5 PoE mods that translate to a 4v4 coin line
| PoE mod | Our version | Fit |
|---|---|---|
| Hasted | Swift: +speed (acts earlier in the fixed order) | good; price as damage |
| Regenerating / Rejuvenating | Regenerating: heals % at turn start; Bleed/Burn on it halves regen | good, with counter built in |
| Volatile / Final Gasp / Corpse Detonator | Volatile: on death, deals fixed damage to the merc who killed it (or its opposite rank) | good: the player picks who lands the kill |
| Soul Eater | Soul Eater: +damage per foe ally that dies, shown as stacks, max 3 | good: kill-order puzzle |
| Proximity Shield / Temporal Bubble | Bulwark: takes 50% less from mercs in ranks 3–4 | good, partial; rewards front-liners or movers |
| Corrupted Blood / Bloodletter / Toxic / Incendiary | Festering, Bloodletter, Venomous, Burning: hits add a DoT | good; already our status vocabulary |
| Vampiric | Vampiric: heals 50% of damage dealt | good; Weakened and shields counter it |
| Allies Cannot Die / Invulnerable | Undying Banner: other foes can't drop below 1 HP while it lives | good if the carrier is reachable |
| Juggernaut / Bonebreaker | Steadfast (Stun becomes Slowed) / Concussive (stuns on hit) | good, but stun on mercs needs a stun-resist ramp (DD gives +50% after a stun) |
| Steel-infused / Weavers / Crystal-skinned | Armored (+Physical defense), Fire-/Frost-/Storm-touched (+one resist, −another, deals that type) | good: matchups not walls |
| Oppressor / Deadeye | Dreadful: one merc is Marked each round / Weakening aura | ok, price heavily |
| Executioner | Executioner: +50% damage to mercs below 50% HP (shown) | ok with telegraph; snowball risk |
| Empowering Minions / Soul Conduit | Infectious: when it dies, the adjacent foe gains its mod / Raiser: revives one dead foe at half HP once | ok, kill order |
| Opulent | Treasure: extra loot, flees (leaves the fight) after round 3 | great positive mod |
| Echoist / Frenzied | Relentless: second action each round at speed −3 | boss/5★ only |
| Effigy, Mana Siphoner, Striders, Mirror Image, Trickster, Empowered Elements | — | don't fit (positional AoE ground, reflect, mana, real-time); Empowered Elements could become a boss "cycling weakness" |

---

## 2. Slay the Spire: normals, elites, bosses, intents

- **Intents:** every enemy shows its next action every turn: attack with the exact damage (after Strength/Vulnerable/Weak), block, buff, debuff, unknown. The player plans against certainty; randomness lives in their own draw. This is why StS fights feel fair even when lethal. [well known]
- **HP ladder (Act 1)** [? approx]: normals 10–55 (Cultist ~50, Jaw Worm ~42, small slimes ~10–15); elites ~2× a normal (Gremlin Nob ~84, Lagavulin ~110, Sentries 3×~40); bosses ~5–6× (Slime Boss 140, Guardian 240, Hexaghost 250). Player ~70–80 HP. Acts 2/3: normals ~1.5–2.5×, bosses ~300–450 (Act 4 Heart 750–800).
- **Elites each punish one habit** and pay a relic:
  - Gremlin Nob: gains Strength every time you play a Skill → be aggressive.
  - Lagavulin: asleep with Metallicize, then siphons stats → burst it before it wakes, or end fast.
  - Sentries: three bodies shuffling Dazed into your deck → AoE, kill order.
  - Act 2: Gremlin Leader (summons; kill leader vs adds), Book of Stabbing (multi-hit grows each turn → clock), Slavers (three bodies: one Entangles, one applies Vulnerable, one hits hard → kill order).
- **Bosses are puzzles with counterplay, and the boss is shown on the map from the act's start:**
  - Hexaghost: turn-2 hit scaled by *your current HP*; then a cycle of Burn-shuffle, multi-hit, Inferno → pace your HP/defense.
  - The Guardian: offensive mode; after you deal a damage threshold it switches to Defensive with Sharp Hide (thorns per attack you play) → burst to the threshold, then defend/skill through the thorn phase.
  - Slime Boss: at 50% splits into two slimes with its *current* HP → overkill the split (big hit right below threshold) or AoE.
  - Champ: at 50% cleanses debuffs, gains Strength and starts executing → save burst for phase 2.
  - Collector / Automaton: summons + a charged Hyper Beam that leaves it stunned → handle adds, block the beam.
  - Awakened One: Strength when you play Powers, then revives in phase 2.
  - Time Eater: every 12 cards played, ends your turn and heals → plan around a card counter.
  - Donu & Deca: pair; one buffs, one debuffs → kill order.
- **Burning elites (the Emerald Key, Act 1–3):** the elite gets ONE random buff: +Strength, +25% max HP, Metallicize (block each turn), or Regenerate [? exact values]. A one-mod PoE-magic tier done in a turn-based game, with a better reward (the key). **Direct precedent for "one mod on a star foe".**
- **Ascension** (difficulty ladder, one rule per level) [?]: deadlier normals (A2), elites (A3), bosses (A4); more HP for normals/elites/bosses (A7–A9); smarter/meaner movesets (A17–A19). Difficulty grows by *kit*, not just numbers, once numbers are spent.

---

## 3. Battle Brothers, DD2, telegraphing games, Diablo

### 3.1 Battle Brothers
- **Champions** (dev blog #121): any non-beast faction can field them; each carries **at least one named item**, stats "noticeably above" regulars, a special base and a unique name; killing one gives its item. Found mostly on 3-skull contracts and in the late game. Beasts got champion variants later [?].
- **Enemy groups scale by a resource budget that grows with the day count and difficulty** [?: widely documented in modding docs]: a party template buys units until the budget is spent, so later days field *better units* (veterans, armored, champions) and *more* units, not inflated numbers on the same unit.
- **Human enemies share the player's kit**: same weapons, armor, perks, morale. The player reads a brigand's two-hander the way they read their own. Orcs/undead/beasts have bespoke rules (Orc Warlord, Necrosavant life-steal, Hexe charm, Lindwurm tail), each a sharp twist.
- **Legendary locations:** hand-made one-off fights (Kraken, Black Monolith, Ijirok, Lich, the "Sunken Library") with unique rules and unique loot [?]. Late-game set pieces, optional, known before you go.
- **Lessons:** budget-based packs (spend threat points, not +HP); champions are named, rare, and pay a named reward; reuse the player's kit for human foes.

### 3.2 Darkest Dungeon 2 (bosses and elites; more in `dd-enemies.md` §5)
- Bosses deal heavy damage/Stress, high HP, **multiple actions per round**, unique mechanics; some are roaming mini-bosses that ambush (Antiquarian, Chirurgeon, Collector, Death, Shambler, Warlord). Lair bosses (Librarian, Dreaming General, Harvest Child, Leviathan), cultist bosses (Deacon: tank + big single hits + party stress; Cardinal: DoTs, strips Riposte, shuffles; Exemplar: summons allies and sacrifices them for buffs).
- Bosses carry **Death's Door armor**: extra killing blows needed (stops a lucky crit from ending a boss).
- Criticism (Steam): "almost all of them are puzzle bosses that require very specific team and skill compositions, which is hard to manage in a roguelike." **Lesson: a boss puzzle must have 2–3 valid answers, not one required kit.**
- No random elite mods found in DD2 [?]; variety comes from faction mixes, region and the "Mortality"/difficulty tiers [unverified].

### 3.3 Telegraphing in turn-based games
- **Into the Breach:** perfect information. Every Vek shows its attack tile; the player redirects it. Psions (Alpha) give **all Vek** one aura (+1 HP, regen, explode on death, armor, Leader Psion boss) while the Psion lives: the clearest "mod on a killable carrier" in any game.
- **Wildfrost:** each enemy shows a **counter** (attacks when it reaches 0); Snow (freeze) adds to the counter. Readable timing, and control buys time instead of skipping.
- **Monster Train:** enemies march by floor; bosses (Titans) have shown phases and a pre-shown "boss ability"; the next boss's rules are visible before the run's last stages [?].
- **StS:** see §2.
- **DD1:** no per-turn intents; readable through fixed kits, rank gating and boss marks one round ahead.
- **Lesson for us:** foes don't flip, so we *can* show exact intents for free (damage, target rank). Full intents make the game a puzzle (StS/ITB); DD-style "know the kit, see the marks" keeps tension. Middle ground: show intents for **big/charged** actions only.

### 3.4 Diablo affixes and the bad-combo problem
- **Diablo 2:** champions (+HP, +damage, colour by type: Champion/Fanatic/Berserker/Ghostly) and super-uniques/bosses with 1–3+ random mods (Extra Fast, Extra Strong, Cursed, Lightning/Fire/Cold Enchanted, Multishot, Mana Burn, Stone Skin, Aura Enchanted, Teleport...). Infamous: **Lightning Enchanted + Multishot + Conviction aura** one-shotting; **immunities** forcing two-element builds. [well known, details ?]
- **Diablo 3:** elite packs (champions in blue groups, rares with minions) with 1–4 affixes by difficulty; launch Inferno combos (Fast + Vortex + Jailer + Arcane/Molten) were walls. Patch 1.0.3 cut elite damage/HP and affix count on lower difficulties; later patches removed or reworked the worst affixes (e.g., Invulnerable Minions [?]). Torment levels moved difficulty to numbers the player picks.
- **Diablo 4:** elite affixes (Suppressor bubble, Vampiric, Shielding, Frozen, Waller, Mortar...) and capstone dungeons; Suppressor and Waller often named as unfun [?].
- **Risk of Rain 2:** single-affix elites, colour-coded (Blazing, Overloading, Glacial, Malachite = disables your healing, Celestine = invisible allies); tier-1 elites ~4× HP, ~2× damage, tier-2 much more [?]. Malachite is the most hated: it removes a whole layer of the player's defence.
- **Binding of Isaac:** champion enemies, one colour = one trait (faster, more HP, spawns flies on death, splits...). Pure readability.
- **Hades:** Elite enemies with an armor bar and one "elite" perk [?]; difficulty via the Pact of Punishment (Heat), where the **player opts into each modifier** (more HP, more enemies, harder bosses, time limit). Opt-in modifiers feel fair because the player chose them.
- **Shared fixes:** fewer affixes on lower difficulties; exclusion of known nasty pairs; affix as colour/name; remove affixes that delete a player layer (healing, ranged, movement); let the player choose extra difficulty for extra reward.

---

## 4. Enemies that reuse player skill kits

| Game | How | Pros seen | Cons seen |
|---|---|---|---|
| Final Fantasy Tactics | enemy humans are job-class units (Knight, Archer, Wizard, Time Mage...) with the player's abilities; bosses are unique jobs (Holy Knight, Lucavi demons) | instant readability; player knows counterplay (break armor, silence mages); enemy shows off abilities the player can then learn | enemy Time Mages/Haste/Ninjas could swing hard; symmetric kits balanced for players were unfair in AI hands (e.g. Wiegraf solo duel, Elmdore) [?] |
| Fire Emblem | enemies share classes and weapon triangle; bosses = class unit with better stats/weapon, often stationary on a throne | the weapon triangle and ranges are learned once; boss is a known class with a twist | bosses can feel like stat sticks; "throne sitter" passivity |
| Battle Brothers | human factions share weapons/perks; beasts bespoke | reading armor and weapon tells the threat; loot = what they used | humans can be samey; beasts carry the variety |
| Darkest Dungeon | Brigands mirror hero archetypes (Cutthroat, Fusilier, Raider); the **Collector summons Collected Vestal/Highwayman/Man-at-Arms**, literal hero kits; DD2 has hero-like Cultists | instantly read ("that's a Highwayman, it'll Point Blank"); fun twist of seeing your class against you | — |
| SMT / Persona | demons share the player's skill list and elemental weakness grid | weakness exploitation transfers both ways (Press Turn: hit a weakness = extra turn, for both sides) | can feel brutal when enemies exploit *your* weaknesses (fair because it's symmetric and known) |
| Slay the Spire, Into the Breach, Wildfrost | fully bespoke enemy kits | each enemy one sharp idea | more content to make; nothing transfers from the player's kit |

**Takeaways for us (designer point 5: two-handed foes):**
- Reuse the **base** (identity, ranks, effect) not the merc numbers: foes don't flip, so a foe ability = base power × fixed hit, with our foe statuses on fixed chance.
- Player-kit foes make **human/"merc-like" families**: readable, cheap, and they teach skills the player can recruit. Monsters/undead/beasts keep bespoke twists (DD and Battle Brothers both split this way).
- Watch the **asymmetry of control**: what's fun on the player's side (stun, pull, move) is miserable when a foe chains it on a merc. Give the foe version a cap (stun resist ramp, cooldown ≥2) and fewer per pack.
- Foe versions of player self-drawback abilities (Two-handed's Staggered) are *great*: they create a free window the player can see and exploit.

---

## 5. Generated vs handcrafted enemies

| Approach | Examples | Readability | Balance | Verdict |
|---|---|---|---|---|
| Fixed hand-made kits | StS, ITB, DD, Monster Hunter | best: one sharp idea each, learned once | tuned per enemy | the core of every surveyed tactics game |
| Fixed kits + random **named** mods | PoE, Diablo, RoR2, Isaac, StS burning elites, Battle Brothers champions | good if 1 mod = 1 visible rule and count is low | needs pricing, exclusions, a damage cap | the standard elite layer |
| Budget-assembled **packs** from fixed units | Battle Brothers (resource budget), DD (region pools by rank), Monster Train waves | good: units are known, only the mix varies | budget sets difficulty | how to make many fights from few foes |
| Rules/AI assemble **foes from parts** | Shadow of Mordor Nemesis (orc strengths, weaknesses, fears from a trait pool, revealed by intel), Caves of Qud legendary creatures/mutations, Dwarf Fortress forgotten beasts, Spore | Nemesis works because traits are *few*, *named* and *discoverable*; DF beasts (random deadly syndromes) are memorable but swingy and often unreadable | hard: emergent combos break fights | works only as "fixed body + few named traits" |
| Fully AI-written mechanics | (our E-0003 mock) | — | Sonnet repeated mechanics, mispriced power | **failed in our own test** (findings.md) |

**Reading for designer point 4 ("fixed designs AI skins, or not?"):** every successful example generates *combinations of hand-made named parts* (unit + family twist + mods), never new mechanics. The AI's job fits our existing ability rule (D-0025 style): the engine deals and prices the parts, the AI names and skins. The Nemesis system shows the upside: a generated foe that *returns* and has a name is a story engine; ours could be a rare foe that escaped, kept its mods, and comes back.

---

## 6. Enemy mod ideas for our system (33)

**Pricing method (proposal for the sim):** threat ≈ effective HP × damage per round (two-sided Lanchester: a pack's danger ≈ Σ HP × Σ DPR). Price each mod as a **threat multiplier**, measured in the sim. 1 mod point ≈ ×1.15 threat. A foe's star buys mod points; **all damage-type multipliers (Brutal, Swift, crit, Executioner, Soul Eater, "takes more" auras) share one cap, e.g. ≤ ×1.6 total on one foe**, and mods carry exclusion tags (`dmg`, `speed`, `heal`, `aura`, `control`). Prices below are first guesses.

| # | Mod | Effect (one line, fixed numbers) | Why it's fun | Unfair risk | Price / guard |
|---|---|---|---|---|---|
| 1 | **Brutal** | deals +30% damage | simple, raises focus priority | one-shots when stacked | 2 pts; tag `dmg`, never with another `dmg` |
| 2 | **Swift** | +4 speed (acts before most mercs) | changes who you kill first | act-first + Brutal burst on round 1 | 1.5 pts; `speed`; exclusive with Brutal on 1–3★ |
| 3 | **Hulking** | +50% max HP | the plain fallback mod; low read cost | slog if stacked | 1.5 pts; at most once |
| 4 | **Armored** | +25 Physical defense | rewards magic/DoT/Sunder | hard-walls a pure Physical squad | 1 pt; reduce, never above 60% total |
| 5 | **Fire-/Frost-/Storm-touched** | its attacks become that type; +40% resist that type, −25% to its opposite | a matchup the player reads by colour | wall for a one-element squad | 1 pt; always paired with a weakness |
| 6 | **Regenerating** | heals 10% max HP at turn start; halved while it has Bleed or Burn | DoTs gain a job; burst gains a job | stall if no damage | 1.5 pts |
| 7 | **Vampiric** | heals 50% of damage it deals | shields/Weakened/tank swap matter | stall vs weak squads | 1.5 pts; `heal` |
| 8 | **Shielded** | starts with a shield of 25% max HP; regains it every 3rd round (countdown shown) | burst windows; multi-hit cracks it | slog | 1.5 pts |
| 9 | **Bulwark** | takes 50% less from mercs in ranks 3–4 | front-liners and movers shine | backline squads blunted | 1 pt; partial only |
| 10 | **Guardian** | Guards the foe behind it (takes its hits) while it stands | classic DD kill-order | stall with healer behind | 1.5 pts; `aura` |
| 11 | **Taunting** | mercs' single-target attacks must target it, if able | AoE/DoT/pierce gain value | removes target choice entirely | 1.5 pts; only 1 per pack |
| 12 | **Commander** | other foes deal +15% damage while it lives (banner icon on them) | kill-the-carrier puzzle (ITB Psion) | unreachable carrier | 2 pts; `aura`,`dmg`; never in rank 4 |
| 13 | **Undying Banner** | other foes can't drop below 1 HP while it lives | kill order, burst on the carrier | carrier hidden behind tanks | 2 pts; carrier must be reachable by most kits (ranks 1–3) |
| 14 | **Mender** | at round end heals the most hurt other foe 15% max HP | DD Flesh Heart / Vestal: kill support first | stall | 1.5 pts; `heal` |
| 15 | **Soul Eater** | +15% damage per foe ally that died this fight (max 3 stacks, shown) | kill it first or last: a real choice | late-fight spike | 1.5 pts; `dmg` |
| 16 | **Enraged** | below 50% HP: +30% damage, +2 speed (threshold shown) | burst from 51% to 0, or kill it last | round spike from wounded foe | 1.5 pts; `dmg` |
| 17 | **Volatile** | on death deals 20% of its max HP as Fire to the merc that killed it | choose who lands the kill (tank, not the 4 HP mage) | kill-steal by a DoT tick on a squishy | 1 pt; DoT kills hit its opposite rank instead [proposal] |
| 18 | **Splitting** | at 50% HP splits into two halves with its current HP (needs an empty rank) | StS Slime: overkill or AoE | fight length | 1.5 pts |
| 19 | **Charging** | every 3rd turn unleashes a big hit (×2.5 damage) on a shown rank; the countdown shows | stun delays it, guard absorbs, move the target | unshown burst = bullshit | 2 pts; must always show countdown + target |
| 20 | **Concussive** | its attacks Stun on 30% | DD stunner; stun resist matters | stun locks | 2 pts; `control`; a stunned merc gets StunResist; max 1 per pack |
| 21 | **Bloodletter / Venomous / Searing** | hits add Bleed / Poison / Burn | cures and CON matter | stacking DoT on squishies | 1 pt; stacks capped |
| 22 | **Sunderer** | hits apply Exposed (+20% taken) | foes synergise like mercs | combo with Brutal partner | 1.5 pts; counts as `dmg` toward the pack cap |
| 23 | **Dreadful** | its hits deal stress too (+8) | stress becomes a resource in fights | stress spirals across a quest | 1 pt; fits DD |
| 24 | **Hexer** | each turn puts Weakened, Blinded or Slowed on a random merc | cleanse matters | constant debuff spam | 1.5 pts; `control` |
| 25 | **Steadfast** | Stun becomes Slowed; can't be moved more than 1 rank | stops stun-lock cheese on elites | hard-counters a control squad | 1 pt; partial, never immune |
| 26 | **Cleansing** | removes one negative status from itself every other turn | DoT/Mark squads must pace | anti-status wall | 1 pt; one status, every other turn |
| 27 | **Riposting** | counterattacks the first merc that hits it each round (50% damage) | DD Pelagic Guardian; rewards DoT/AoE/order | punishes melee | 1 pt |
| 28 | **Blinking** | after acting, swaps with a random foe ally | targeting and movers matter | rank chaos breaks plans | 1 pt; once per round, shown |
| 29 | **Infectious** | on death, the adjacent foe gains this foe's other mods | ordering puzzle (PoE Empowering) | runaway mod stacks | 2 pts; caps at the foe max |
| 30 | **Raiser** | once per fight revives the last dead foe at 50% HP | kill the raiser first; DD Bone Bearer | slog | 2 pts; once |
| 31 | **Relentless** | a second action each round at speed −3 | boss pressure | double hits on one merc | 3 pts; 5★ and bosses only |
| 32 | **Treasure** | extra loot/XP; flees after round 3 | chase! a positive mod | none | 0 pts (reward mod) |
| 33 | **Executioner** | +50% damage against mercs below 50% HP | rewards healing/guarding the wounded | snowball on the wounded | 2 pts; `dmg`; telegraph target |

**Mods to avoid** (from §1/§3 lessons): reflect scaling with the player's damage (Effigy), full immunity to a status/type/range, healing-disable (Malachite) on mercs, invisible allies, mods that hide information, two `dmg` mods on one foe, any un-telegraphed burst above ~40% of a merc's HP.

---

## 7. Boss mechanic patterns (15)

| # | Pattern | How it works | Counterplay it asks | Team design it rewards | Seen in |
|---|---|---|---|---|---|
| 1 | **Phase threshold** | at 66/33% HP changes kit (new moves, cleanses, gains damage) | save burst/control for the right phase; overkill through a threshold | burst damage, Mark/Exposed setters, cooldown planning | StS Champ, Awakened One, DD Heart of Darkness |
| 2 | **Damage-threshold mode switch** | after X damage in a round it flips to a defensive/thorn mode | hit hard, then switch to buffs/DoTs | flexible kits; DoT users | StS Guardian |
| 3 | **Multi-part body** | 2–3 targets that share or protect HP; parts heal or buff each other | pick the order; AoE vs single-target split | area damage, reach to ranks 3–4 | DD Formless Flesh, Swine Prince + Wilbur, Prophet + pews |
| 4 | **Countdown ultimate** | a shown counter; at 0 a huge hit on shown ranks | stun/slow delays, guard, move the targeted merc, or race it | control, guard/shield, movers | Wildfrost, StS Hexaghost Inferno, DD Pounder (Matchman lights the fuse) |
| 5 | **Crew-powered boss** | adds feed the boss's clock or damage (kill the crew to delay) | split damage between crew and boss | reach, cleave, kill-order | DD Brigand Cannon + Matchmen, DD2 Harvest Child (killing adds speeds the boss: the inverse) |
| 6 | **Summoner / sacrificer** | refills ranks each round; can eat its adds for a buff | AoE adds vs tunnel the boss; don't feed it | area damage, reach | DD Necromancer, DD2 Exemplar, StS Collector |
| 7 | **Protected core** | boss sits behind blockers/guards; blockers regrow | reach skills, Guard-break, movers, DoTs | back-rank reach, pierce, pulls | DD Prophet (pews), Fire Emblem throne |
| 8 | **Formation breaker** | shuffles or pulls mercs out of their ranks | rank-flexible abilities, movers to fix the line | Warfare/self-movers, multi-rank kits | DD Shambler, DD2 Cardinal, DD Siren |
| 9 | **Hostage / capture** | takes a merc out (pot, charm, grapple) until the boss loses X HP or a part dies | burst to free; play short-handed | burst, healers | DD Hag (cauldron), DD Siren (charm), DD Shuffling Horror |
| 10 | **Enrage clock** | gains damage each round past N, or acts more often | tempo; don't stall | damage density over sustain | StS Time Eater/Book of Stabbing, most action bosses |
| 11 | **Habit punisher** | punishes one play pattern (heavy healing, status spam, same-target focus) | vary the plan | diverse squads | StS Gremlin Nob, Awakened One |
| 12 | **Stress siege** | most damage is stress; breakdowns are the threat | stress healers, rotate who's hit, end fast | Leadership/Performance, Survivor | DD Shambler, DD2 Deacon |
| 13 | **Mirror / champion of a skill** | uses a merc battle skill's kit at boss scale (a Two-handed warlord, a Holy inquisitor) | the player knows the kit and its drawback window | counter-skills learned from your own roster | DD Collector (hero heads), FFT, DD2 Warlord |
| 14 | **Cycling weakness** | its damage-type weakness rotates each round (shown) | switch damage types on cue | multi-type squads | PoE Empowered Elements, SMT weakness |
| 15 | **Pair bosses** | two bosses; killing one enrages or changes the other | choose who dies first; split damage | flexible targeting | StS Donu & Deca, DD Swine Prince + Wilbur |

**Boss fairness rules (merged from §0, DD and StS):**
- Known before the quest (boss shown in the quest preview), and known kit on inspect.
- 1–2 mechanics per boss, plus 2–3 valid answers (DD2 lesson). A boss that needs one kit is a build check.
- Pressure from **extra actions** at normal size, not one giant un-telegraphed hit (DD bosses act 2–3×; hits stay regular-sized).
- Resists control partially (Steadfast-like), adds don't.
- Death's-door style "last stand" so a lucky crit doesn't end it on round 1 (DD2 boss Death's Door armor), and no mechanic that one-shots a full-HP merc.
- Boss = "super version" (bigger HP, more actions, a star) **plus** one bespoke mechanic. Every surveyed game does both: StS bosses are big normals + one rule; DD bosses are size-2 foes with 2–3 actions + one rule; PoE uniques are hand-made. None of them is "regular foe with more mods" (that's the elite layer).

---

## 8. Mapping to our open questions (inputs for E-0012 design, not rulings)

- **Stars on foes (point 1):** a star sets mod count, like PoE rarity: e.g. 1–2★ no mods, 3★ 1 mod, 4★ 2, 5★ 3 (PoE caps at 3; campaign at 2). Base HP bonus per star bigger than per-mod HP (3.19.0c logic). Higher star = more loot/XP (rule 5).
- **Bosses (point 2):** super version + one or two bespoke mechanics from §7, known in advance; elites/stars are the "super regular" layer.
- **Math (point 3):** DD keeps hits-to-kill flat across tiers (small foe 1–2 hits; hero survives ~6 basic hits) and climbs by kit; StS elites ≈ 2× a normal, bosses ≈ 5–6× a normal; DD boss ≈ 2× a whole pack. Use threat = HP × DPR to price stars and mods.
- **Fixed designs vs generated (point 4):** fixed hand-made bases + family twist + engine-dealt named mods; AI names and skins. AI-written mechanics already failed (E-0003).
- **Mods (point 5):** §6, with a shared damage cap and exclusion tags.
- **Player kits as foes (point 6):** good for human/merc-like families, with control capped on the foe side; monsters keep bespoke twists.

---

## Sources
- GGG, "What's next for Archnemesis modifiers part 3 and list of modifiers" (devtrackers): https://devtrackers.gg/pathofexile/p/fcf91244-what-s-next-for-archnemesis-modifiers-part-3-and-list-of-modifiers
- PoE 3.18.0d patch notes (immunity → reduced effect): https://www.pathofexile.com/forum/view-thread/3274608/filter-account-type/staff ; https://www.poewiki.net/wiki/Version_3.18.0e
- PoE 3.19.0c patch notes (campaign 3-mod rares removed, life per mod): https://www.pathofexile.com/forum/view-thread/3297654/filter-account-type/staff ; https://devtrackers.gg/pathofexile/p/65e5829e-3-19-0c-patch-notes-and-update-on-community-feedback
- Battle Brothers dev blog #121 Champions: https://gamebanshee.com/k4c63 ; #117 Named Equipment: https://gamebanshee.com/k4yfq
- DD2 bosses: https://darkestdungeon.wiki.gg/wiki/Bosses_(Darkest_Dungeon_II) ; Steam discussion on puzzle bosses: https://steamcommunity.com/app/1940340/discussions/0/3809531058949513747
- Slay the Spire, Into the Breach, Wildfrost, Diablo 2/3/4, Risk of Rain 2, Isaac, Hades, FFT, Fire Emblem, SMT, Shadow of Mordor: memory [?]; numbers flagged.

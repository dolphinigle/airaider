---
id: D-1108
title: "The counter mods build: engine choices for the T3 and T4 counters, the new item list and Build 3's extras"
status: accepted
date: 2026-11-23
decided-by: claude
supersedes: []
amends: []
superseded-by:
evidence: [E-0387]
sources: []
---

## Context

E-0387's build spec sections 8 and 9 (Build 3) put Enemy Mods sections 3-6 and balance.md R93 / R99 into the engine: the quest mods are
the T3 / T4 counter mods only, the item list rebuilt around their counters, the T1 / T2 items re-priced at +10%, `P.fight.formSpread` 0,
no card level offsets, no boss name on easy cards. The spec and the page leave a few engine details open; these are the choices made
in the build (branch `fix/inline`).

## Decision

- **Data:** `BATTLE_MODS` is the twelve T3 mods (`content.ts`, with `TOUCHED` / `SKINNED` giving each touched or skinned mod its element);
  `STARRED_MODS` keeps only the enemy type's `Resist` (its star table `P.fight.modStars.Resist` and its star on the card stay as built:
  the Resist is not a counter mod). The mods' numbers are `P.fight.counter` (regen 1, vampDiv 3, reflect 0.75, ethereal 0.5, touched 1.5,
  skin ⅔); the counters' are `P.items` (t3Gain 0.2, ward 5/9, bombShare 0.05, bombEvery 2, bombSkin 2, t4Gain 0.69; `elite` [left on,
  mitigated], Ironclad now the share taken: ½ and 1 ÷ 1.3).
- **The deal:** hard and nightmare deal `modDeal` (4) T3 mods and keep one (`modsPerQuest` 0 / 0 / 1 / 1); the card call may pick another
  from the deal as before. Easy and medium deal none and their card call asks no mod. `modApart` is gone (one mod a quest).
- **Squad-wide:** the fight's input carries the whole pack (`FightInput.pack`, merc id -> item), so a counter carried by a downed or dead
  merc still works; an item packed against a quest without its mod does nothing (no gain, no bomb).
- **The gains multiply** with every other damage factor (point 127): T3 × 1.2 and T4 × 1.69 on every squad hit and bomb throw. The ward
  scroll and the bomb give no t3Gain (the page: "each mathed to the same +20%").
- **Regenerating** heals each foe, unless it cannot heal (Withering Blast, Wounding, as built), `regen` × the squad's mean merc damage a
  second (hit ÷ cooldown of the mercs who start the fight, the same unit as Build 1's foe HPS; Claude's reading). The card shows the
  balanced merc's whole number at the card ("about N a second").
- **Vampiric** drinks from every damage a merc takes (hits, Spikes, DoT ticks), healing the most hurt foe by share; E is
  `effectiveness(difficulty, level)` of the card (`FightInput.difficulty`; absent: E 0).
- **Touched:** every damage a merc takes × 1.5 (× 1.5 × 5/9 with the ward scroll of its element). **Ethereal:** a Melee or Ranged merc's
  hits × ½ (by the attacker's class, not the damage type). **Ambush:** half speed for `P.foes.length.normal` s (`.boss` in a boss fight).
- **The bomb:** thrown by the squad on fight time, credited to its carrier (the first merc if the carrier is not in the line). Its first
  throw at 0 s breaks every skin and deals nothing (Claude's reading of "its first throw opens each fight and breaks every foe's skin;
  then each throw hits", flagged); then every 2 s it hits every foe for round(0.05 × the squad's damage a second × 2) in its element (the
  type's Weak / Resist apply), × 2 on a broken skin. A risen Undying foe keeps its broken skin.
- **T1 / T2:** Whetstone and the Padded jack × 1.1; Bandages add 10% ÷ (fights − 1) only at a heal with a fight after it (easy's one fight
  has none); the Healing draught heals 10% once below half; Smelling salts stand up at 10%.
- **Gone:** the Melee poisons' debuff, Paralytic and Numbing Poison, Purifying incense, the blessings' buffs, Scroll: Explosion and
  Arcana, the Fire / Frost / Lightning Bombs, Evasive's shield, Volatile, Venomous, Swarm and Single target (and `Foe.guard`),
  `P.items.itemCd` and the item-shot timers, `P.fight.venomSeconds`, the mod star tables but the Resist's, the estimate's calibration rows
  for the removed mods. The Arsenal's upgrade labels stay (`Poisons`, `Blessings`, `Scrolls`, `Bombs`: the groups and their goods are
  unchanged, the spec's "keep the groups"); the items in them are now coatings, charms, ward scrolls and bombs.
- **The estimate** (the auto-player's quick search) reads the same rules roughly: the gains, Ethereal by class, the skin ⅔ unless the bomb
  is packed (then the bomb's rate on every foe), touched and ward on the foes' damage, the new Regenerating and Vampiric heals.
- **The auto-player** tries a T3 item only for its mod on the card, a T4 only for its elite mod (`itemTries`).
- **Section 9:** `P.fight.formSpread` 0; `P.quest.levelOffset` removed (every card at the world level; `worldView` reads the threat off any
  card); the quest card request carries `boss` (false on easy) and the prompt and the field check skip the boss line on easy.
- **The balance paper:** `tools/balance/rules.mjs` read the removed `P.quest.length` (Build 2) and crashed `--check`; it now reads it as
  `derive.mjs` does (absent: 1 fight, no keep), so the check runs and no number moves. The paper still models a quest as one fight: for
  the coordinator.

## Consequences

The shown odds and the derived edge play the same sim, so the counters reach the board's odds. The confirming run (E-0387, Build 3) shows
hard and nightmare lost every quest without their counters and won 12/12 (hard) and 8/12 (nightmare) with them; the nightmare's four
losses were all boss fights under Ironclad or Undying. Seed 3's auto-played company runs dry of Drink and Food by week 13 on the new
dice (two trajectory tests moved to seeds that stand; the economy is not a fight rule). With no level offset the paper's easy card sits
one level higher, so `balance-apply --dry-run` now also wants start.gold, loot.easyReward, loot.skillXpScale and relic.valueRows (not applied).

---
id: E-0716
title: How a hit feels in a fight for v6: the damage, the numbers and the effects (concept art)
date: 2026-12-28
status: planned           # planned | running | done | abandoned
type: lab
question: What does a fight in v6 look like at the moments still missing, crit, weak, resisted, a mod broken by an item, the envoy at the start, a quest under a condition?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 3308): the fights need "more concept arts, especially deatialing how the combat feels with the damage things"; "look at the accepted screens, then need details and concept arts for missing thigns like crit, resist, weakness, a battle item breaking enemy specific mod, talking with faction at start of quest, special mod quests giving buffs/debuffs".

## Setup

Whole screens, 1672 x 941 (the size of the accepted ones), on the Codex subscription, $0; each an edit of an accepted picture, as E-0699. One is drawn and shown before the others. Haiku reads. Rules: presentation.md "Quest staging" and "Fights"; effects lie over an unchanged figure; one attack at a time.

**What v5 does** (`stage/beat.ts`, `params.ts`): crit x2, Weak x2, Resist x0.5; there is no Immune. Item: a coating turns the hit foe's own mod off for 5 s (Venom: Vampiric; Paralytic: Evasive; Corrosive: Thorns; Numbing: Volatile; Soulbane: Ethereal). Conditions on a quest: Blood Moon (foes +40%, rewards +40%), Dread Fog (the squad starts at half its HP, rewards up), a region's danger (foes and rewards +25%), a region's boon (gold +25%). **No condition makes the squad itself stronger.**

## The moments (*Claude's* proposal)

| Moment | What the player sees |
|---|---|
| Critical hit | A white-hot cut, the stage drops into dusk for an instant, the foe is thrown off its feet, a huge gold and white number, "CRIT" |
| Weak | The card's own green "Weak" tab springs up over the number; the number and the blast take the element's colour; the foe is thrown back into its hurt pose |
| Resisted | The blow glances off in dull sparks, the foe does not move; a small grey number under the red "Resists" tab |
| An item breaks a mod | The coated blade strikes, the foe's ghostly shimmer bursts like glass and it stands there solid; its mod's icon cracks and goes grey, the item on the merc's card lights up |
| The envoy at the start | The faction's envoy and banner at the right, the squad at the left, one speaks at a time in the accepted bubble; the reward and the favor stand by |
| Blood Moon | A red moon rises over the stage as the quest starts, the foes glow red, a slip says foes +40%, rewards +40% |
| Dread Fog | Fog rolls over the squad and every health bar sinks to half |

## Result

Page: https://claude.ai/artifact/8sc2ed97FPHdtT79cC3rNg (slug `3fc0bf03-f429-4bda-8421-ae39ed3d4aad`; `page.py <out>` builds it, a tab a picture).

**Round 1: `crit-1`,** an edit of `midquest-1-fight` with the word of `midquest-5`; 141 s; shown alone, waits for the designer. Haiku: three mercs and three skeletons, every word and number right, no face covered, reads as strong; weak point: the struck foe's health bar is hard to read. The foe's fall has no frame of its own in v6: its hurt frame, tipped and thrown by Godot, as a merc's (E-0699).

**Round 2** (the designer: "demo several i think.", "also one in persona style"): five more edits of `midquest-1-fight`, 72 to 121 s each. The crit three more ways: `quiet-1` (a slim gold cut, the stage keeps its colours), `ink-1` (the world a black and cream woodcut for a blink, only the two fighters in colour, a red ink stroke), `slash-1` (flat red, black and white, slanted shards, a torn strip with Hesk's eyes, cut-out letters); `weak-1` (Maren's holy light, "80" under the green tab), `resist-1` (Tamsin's arrow, "14" under the red tab). Haiku: every word and number right, three skeletons in each, no face covered, all adults; the "cross" on the loot book is the accepted picture's sword. Weak: in `weak-1` the struck skeleton can read as attacking, not hurt. Waits for the designer's pick.

---
id: E-0633
title: Mid-quest interface concept art for v6: the quest pictures with their HUD
date: 2026-12-23
status: done
type: lab
question: What does the v6 mid-quest screen's interface look like over the accepted quest concept art (fights, curio checks, the boss)?
verdict: works: the mid-quest screen as seven final pictures (pts 2126, 2128): layout C, tabs for the boosted and hampered mercs, the check past a line, the boss intro, two freeze frames, the cut-in band, a bubble at important moments
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-12-23: "next i think is the mid-quest UI after that, we had the midquest concept art done but withtou the ui". It was asked first at pt 1952: "ok i want you to add one with mock ui. pls check v5 for what infos to show. in particular, the skill check ui you have there where its just a bar above is not great." The accepted quest finals (concept-art.md section 4, E-0607) have no interface. The fort screen's lessons carry over (E-0624, pts 2063-2079): the world gets about 90% of the screen, no wooden panel backs, only a dark see-through shade; designs drawn from the prototype's own screen copy it, so v5 gives the information list, not the look.

What v5 shows mid-quest (`v5/src/web/screens/Run.tsx`, `stage/actor.ts`): at the top the quest's name and place, the route (room N of M, a stop per node with its prize, the squad's face at the current stop), the foe type's weak and resist and the mods as chips, the odds ring, speed 1/2/4, Auto or Click, Pause, Skip, the log; at the bottom per merc the face, name, injuries this quest, HP, damage dealt (a live meter), kills, the battle item (used or not), and the bag "Gained so far" (gold, pieces, lost pieces); over the stage the check panel (the merc's face, skill and level against the quest's, a map bonus, the pass chance, the needle, Passed or Failed, at stake), the move cut-in with the merc's splash, the boss intro, the click gate, a foe's card on click; on each figure the HP bar with the shield in blue after it, a thin cooldown bar under it (pt 787), status markers, a speech bubble.

## Setup

Pictures on the Codex subscription (`draw.sh`, as E-0624), each an edit of an accepted quest final with the fort final (`screens/fort-1-busy.jpg`) as the interface's finish; reads by Haiku only. Work moved from `~/airaider/1` to the new `~/airaider/5` on the designer's word (two sessions shared folder 1); the raw pictures live in `~/airaider-data`, shared by both.

**Research** (`research-hud.md`, an Opus web survey of 25 games' watched-battle screens): unit state sits on the figures; controls group in one top-right corner; the route is a thin rail of stop icons; loot a ticking counter; a live damage meter is rare; big moments take the full screen briefly; good HUDs cover about 5-15%. Four layouts: A four corners, B one top ribbon, C a bottom strip, D side columns. Most per-game positions are the agent's own knowledge (the Game UI Database refused fetches), marked where unsourced.

## Result

### Round 1: four layouts, three skill checks

`make-r1.py`, `page-r1.py`; page tab "Mid-quest interface, round 1". The crypt squad named and given rarities for the pictures: Maren the priestess (Uncommon), Tamsin the huntress (Rare, the roster's Tamsin), Hesk the orc (Common+). **R1A-R1D** the four layouts on the crypt melee fight (`crypt-4`); **R1K1** a parchment check card with a round dial and a needle, **R1K2** the merc's card against the curio's card with a balance scale, **R1K3** a see-through band with a tempering bar and a racing spark, on the forge curio (`crypt-2`; Smithing 7 against 6, 68%, the Bronze Blade at stake).

Haiku: every word right, no crosses, no figure covered, the panels see-through shades (the check cards parchment). Interface cover by eye: A 12-15%, B 15-17% (it added a bottom card strip instead of plates under the feet, so B is not shown as asked), C ~15%, D ~20%; the checks 20-25% while they are up.

### Round 2: layout C, the check past a line (pt 2117)

`make-r2.py`, `page-r2.py`; page tab "Mid-quest interface, round 2". **R2C** an edit of R1C: the quest's title "Lay the Hollow Marshal to Rest" over its place; at the top-left the mercs the quest boosts or hampers (Maren up, the skeletons weak to her Spirit; Tamsin down, they resist her Physical arrows) beside the two mods; the cards' HP as 42/48, then icon-number pairs (kills, damage dealt as a sword, Hesk's injury) and the item; "Loot" and "Win 72%" labelled. **R2K** an edit of R1K3 laid out as R2C, its bar turned round: cold iron (fail), a gold line, hot gold (pass), the spark at the line.

Haiku: every word right, no yellow bar, no crosses, nothing covers a figure. Off: R2K's line sits near 40% of the bar, not at 32% (a 68% pass); Maren's Spirit icon reads as a flame, close to Fire.

### Round 3: the boosts on the cards, and the boss (pts 2120)

`make-r3.py`, `page-r3.py`; page tab "Mid-quest interface, round 3". Three edits of R2C with the top-left down to the two mods: **R3A** a badge on the face's corner, **R3B** a bookmark tab on the card's top edge (green "Weak" with the Spirit icon, red "Resists" with the Physical icon), **R3C** on the damage pair (the type's icon, the number green or red). The designer: "not good. i think how about they are as icons above or under their health bars?", then before those were drawn, "wait nvm R3B is good" (pt 2120).

The designer, while they drew: "oh i want you to mock the interface too when a boss appears and their splash in on screen, like in v5.", "and mock the critical moment when the boss is defeated", "the freeze frames*". Three edits of the crypt boss final in layout C: **R3BI** the boss intro after v5's (Run.tsx BossIntro: the splash, "Boss · Skeletons", the name, the ability and its rule, two mods with their effects, "Click to begin"; the ability and mods are examples, not v5 data); **R3BF** the impact freeze frame (the scene stark black and red, only the strike in colour, speed lines, the boss bar at its last sliver); **R3BK** the held frame after (1,284 with CRIT, the boss bar shattering, a cut-in band with Hesk's splash and "Final Cleave").

Haiku: all words right, no crosses, all adults; R3BI's splash "strong", R3BF reads as a frozen impact frame (the figures a little muddy, the sword icons gone from the cards), R3BK "strong".

### Round 5: the move cut-in (pt 2122)

The designer on round 3: the boss intro moves on by itself on Auto; both freeze frames good; the move cut-in ("the occasional attack name plus splash banners", v5's qp-cutin) to be mocked as I'd like it in v6. `make-r5.py`, `page-r5.py`; page tab "Mid-quest interface, round 5". Two edits of the crypt spirit fight (crypt-7) laid out as R3B (the squad Maren, Iven the frost mage, Hesk): **R5A** a diagonal band across the upper middle edged in the merc's rarity colour, her splash bursting past its edges, "Maren" and "Dawn Litany" along it, the stage dimmed under it; **R5B** a slanted portrait panel from the squad's side, a ribbon with the name and the move toward the foes.

Haiku: every word right, no crosses, an adult woman; both leave the foes and the effect in view; R5A "the bolder punch", R5B's name smaller and its ribbon over Maren's hem.

### Finals (pt 2124)

The designer: "cut in A is better." `make-final.py`, `page-final.py`; page tab "Mid-quest interface, final"; `samples/F1-final.jpg` to `F6-final.jpg`. **F1** the fight (R3B); **F2** the curio check (an edit of R2K: R3B's interface, the line exactly a third of the way along, Haiku 32%); **F3** the boss appears (an edit of R3BI: R3B's interface, "Click to begin" turned into the Auto sign, a gold line draining with "Auto"); **F4** the impact freeze frame (an edit of R3BF merged back on its interface only, boxes 0-31% × 0-11% and 0-66% × 76-100%; a first box to 26% sliced the old mod icon at its edge); **F5** the held frame after (the edit of R3BK whole: a merge box on its top-left cut across the old faces' frames, which run into the cut-in band); **F6** the cut-in (R5A). Haiku: every word right, no crosses, no seams. `tools/merge2.py` now resizes an edit to its source (the model returns 1670-1672 px).

### Round 6: dialogue in the quest (pt 2126)

The designer after the finals: "i forgot you need to also mock them saying dialogues inside quests". v5: a merc's speech bubble of 3-8 words over the figure (`stage/actor.ts`). `make-r6.py`, `page-r6.py`; page tab "Mid-quest interface, round 6". **R6D1** a parchment bubble over Hesk on the stage ("Stay down this time!"); **R6D2** the same line rising from his card in the bottom strip, the card lit; **R6D3** two bubbles in turn at the forge curio (Tamsin "Is it done yet?", Hesk "Almost. Hold the lamp.").

Haiku: every line exact and readable, no figure's face covered. Off: R6D1's bubble has small four-point diamond ornaments at top and bottom that can read as plus signs (to drop if chosen); R6D2's bubble sits over the floor and touches the feet and the strip's top edge.

### The dialogue final (pts 2127, 2128)

The designer: "definitely R6D1." then "also its wrong, they only say stuffs in important sitautsion not when striking enemy. for example they can say stuff after defeating enemies, or before curios" (pt 2127). A first F7 (R6D1 without its ornaments) was stopped mid-draw. **F7**: R6D1's bubble, plain, on the woods' after-the-fight final (robbers-woods-8), laid out as the finals (`make-r6.py`; the woods squad Nia Epic with a Weak tab for Fire, Oren Common, Torv Uncommon+; "Clear the Robbers' Road"); Torv: "That's all of them. Let's keep moving." Haiku: every word right, no faces covered, adults, no gore. The designer: "yup looks good. save and record ... do record as the final concept arts for these" (pt 2128).

## Verdict

Works. The mid-quest screen's final concept art is seven pictures in `docs/img/concept-art/screens/midquest-1..7-*.jpg` (pts 2126, 2128), listed in [concept-art.md](../../docs/design/concept-art.md) section 5, "The mid-quest screen". What they settle: layout C (pt 2117); the quest's boosts and hampers as tabs on the merc cards (pt 2120); the check as a bar the roll carries past a line (pt 2117); the boss intro moving on by itself on Auto, the defeat as two freeze frames (pt 2122); the cut-in as a diagonal band (pt 2124); mercs speaking in a plain bubble at important moments only (pt 2127). The interface pass after all the concept art takes them up (pt 1961).

## Next

Not drawn: the reward screen at the quest's end, a recruit or capture curio with the interface, the click gate in Click mode, a foe's card on click, the log. The ability and mods on the boss intro are examples; v5 has no text for this boss.

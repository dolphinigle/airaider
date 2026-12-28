---
id: E-0716
title: How a hit feels in a fight for v6: the damage, the numbers and the effects (concept art)
date: 2026-12-28
status: done
type: lab
question: What does a fight in v6 look like at the moments still missing, crit, weak, resisted, a mod broken by an item, the envoy at the start, a quest under a condition?
verdict: "Crit, health bar, damage types, weak and resisted live (points 3352, 3398); an item breaking a mod, the envoy, Blood Moon and Dread Fog as pictures (point 3403). All accepted."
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

**Is the woodcut possible in the game? (point 3315)** Yes, tried live on v5's own room and sprites: https://claude.ai/artifact/PgNTUoUNYBzNzXz6v4Xhq8 (slug `b7a847d6-382d-40d7-a1a4-c548c2326447`; `woodcut/build.py <out>`, `woodcut/page.html`).
- **A filter over the whole screen alone looks cheap** (Haiku 4 of 10: hairlines, speckle, the place lost).
- **What works:** each place gets a print of itself ahead of time; at the crit the game fades to it. The waiting fighters turn to ink in their own shader (dark parts black, light parts paper, cut lines between), the attacker and the struck foe stay in colour, being sprites of their own; speed wedges, red stroke and number are drawn by code.
- **The print by script** (`woodcut/twin.py`, 7 s a place, $0, lies exactly on the painting): 6 of 10. **By the artist** (`prompts/twin-1.txt`, one more picture a place on the subscription, about 80 s): 8 of 10; it sits within about 5 px of the painting at 1600 wide where it could be measured, the sky corner could not.
- **How many:** 360 locations, 12 rooms each in v6 (E-0676): about 4,300 prints.
- Timing in the test: contact at 0.26 s, the print held 0.42 s, colour back over 0.25 s. `twin.py` needs OpenCV (not on this PC; a throwaway environment was used).
- The purple trail on the axe is painted into v5's sprite; v6's have none.

**The woodcut is out (point 3321):** "each place needs one woodcut copy" is not acceptable, and the filter alone looks cheap.

**Crit 1 and the Persona crit, live (point 3321):** https://claude.ai/artifact/8huQdz3czv4Az4CBvBLEuG (slug `3e6604ca-aaeb-4171-afa0-c9b0a1c7ef63`; `live/build.py <out> raw/sprites`, `live/page.html`, the sprites cut by `live/cut.py`). On v6 art: The necropolis's graveyard, a northern polearm merc against a skeleton, three of the cast and two skeletons waiting; a plain hit to compare.
- **No picture of its own for either.** Crit 1 darkens the stage and draws the cut, the burst and the lines by code. The Persona one covers the stage with code-drawn red, dots and shards; the waiting fighters are their sprites filled black, the two fighters their sprites with a white cut-out edge; the eyes are cropped from the attacker's own angry portrait (each unit has one), so each needs its eyes' place read once.
- **The number is the same lettering in both** (the designer on the Persona one: "dont make the damage numbers like that"): Merriweather, the game's font, thick, an ink edge; gold on a red blot, or white with a red rim.
- **Foes must be mirrored:** every v6 sheet, the enemies' too, is drawn facing right; the first version showed them with their backs to the squad (the designer: "the enemies are facing the wrong way"). `live/page.html` mirrors them; the v6 fight must too.
- **Open:** a face seen from the side shows one eye (the dragonkin tried first); such units need a wider crop.
- *Claude's* timing: contact, the blow still for 0.40 s (crit 1) or 0.52 s (Persona), a push-in of 5.5%, a shake of 0.2 s, colours back in 0.26 s; a plain hit stops for 0.09 s.

**The middle ground (point 3323):** the designer finds the Persona style "definitely better ... because it matches with our sprite arstyle", asked whether every trail and particle would then be needed twice, and chose: "we use persona-like highlighting but keep the effects to godot style". Built as the page's first tab: the red screen, dots, shards, silhouettes, cut-out edges, eyes and white number of the Persona one; the trail, burst, sparks and dust are the ordinary glowing ones. So an effect is made once, for normal hits and crits alike.
- *Claude's* detail: the struck foe's edge is dark there, not white, or it is lost in the bright burst. Haiku: the frame at the blow 8/10 for style. Not yet seen by the designer.

**The health bar shows what was lost (point 3325):** the bar drops to the new HP at once; the lost part stays lit in yellow, then drains down to the new HP and is gone. The struck unit's bar stays on top of everything, the crit's red screen too. *Claude's* timing: the yellow holds until 0.38 s after the crit's freeze ends (0.45 s after a plain hit's), then drains in 0.52 s; the first 0.09 s it is white. Measured on the page: 100% red before, 20% red and 80% yellow at a 96 crit, 20% red and empty after.

**Never the whole screen (point 3327):** both looks turned the entire screen and back, and that "tires the eyes"; the designer: "just add BORDER to the screen". The health bar is accepted. The whole-screen versions are kept in `live/page-whole-screen.html`; `live/page.html` is the border, with and without the eyes.

**Comic lines, the border dropped (point 3336):** `live/page.html` now shows thick ink lines from all around, or stripes along the swing, both behind every fighter, with the background and the waiting fighters at a fifth of their colour while the attacker and the struck foe keep theirs. Measured: the picture's average brightness hardly moves (99 to 95 and 98 of 255); 21% and 26% of the screen changes strongly. The border versions: `live/page-border.html`.

**More lines, thicker, the filter softer (point 3337):** 42 lines from all around (30 before) at about twice the width; 17 stripes along the swing (11) at about twice the thickness; the filter takes 28% of the colour, not 80%, and hardly darkens. Average brightness 99 to 106 and 95; the lines now change 32% and 46% of the screen strongly.

**Colour by damage type (point 3338):** the lines are accepted ("yes its good now") and now lie over the waiting fighters. `live/build.py` reads the six types and their colours out of `docs/design/damage-types.md`; the page has a button for each. Haiku on the six side by side: every number readable, five colours clear; Lightning's blue is the weakest and closest to Frost's. Measured apart (colour difference): the closest pair is Lightning and Dark at 35, for red-green colour-blind eyes Fire and Spirit at 26.

**A drawn effect for each element, Frost first (point 3342):** `prompts/fx-frost-3.txt` (Codex, 56 s, $0), kept as `raw/fx/frost.png`; `live/build.py` cuts the ground away and snaps every pixel to black, white or the type's colour; `live/page.html` lets it burst out of the blow. The prompt says what the picture is for, how the game uses it and the three colours; the shapes are Codex's.
- **What went wrong first:** `fx-frost-1`, with the Physical crit attached, copied its speed lines and the sword's arc, and painted a checkerboard for "transparent". `fx-frost-2`, with nothing attached and a flat magenta ground, was clean but read as energy (Haiku: frost, 65%). `fx-frost-3` adds the need "real, solid, heavy, freezing ice ... never light, lightning or energy": frost, 85%, "solid ice".
- Magenta is safe here only because the art is three flat colours that are snapped afterwards; painted cut-outs keep native transparency.

**Only the border (point 3344):** the burst of `fx-frost-3` was "bad": Codex draws what comes in from the edges, Godot does everything on the enemy. `fx-frost-4` has the right place (62% of the picture open, the middle two thirds empty, all four edges covered) but read as a comic burst; `fx-frost-5`, "the edges of the wide screen freeze over in an instant", is in the page (Haiku in the fight: frost, 85%, against 70%). It clips the far-right waiting archer and the end of its health bar.

**As light as the spikes, no outlines (point 3348):** `live/density.py` measures a border (`raw/refs/spikes-only.png` by `live/spikes-only.cjs` is the target).

| Picture | Covered | At the very edge | Separate pieces | Reads as |
|---|---|---|---|---|
| Physical's spikes, the target | 25% | 47% | 60 | |
| `fx-frost-5` | 38% | 99% | 1 | frost |
| `fx-frost-6`, the spikes attached "only for density" | 21% | 51% | 49 | lightning, 80%: the attachment pulled it to thin streaks |
| `fx-frost-7`, density in words, "a white lit side and a blue shaded side" | 12% | 39% | 37 | frost, 90%, too thin |
| `fx-frost-8`, bigger pieces, "about a third" asked for, a black side on many | 27% | 64% | 51 | frost, 85%; in the page |

- **For the other elements:** start from `prompts/fx-frost-8.txt`, attach nothing, ask for a third to get a quarter.

**Back to the spikes for every type (point 3351):** "the physical one is still better ... use the physical just color it". The drawn Frost borders are turned down (`raw/fx-turned-down/`, `raw/pics/fx-frost-*.png`); the page shows the same spikes in the six types' colours.

**The other moments (2026-12-28; the designer: "go ahead and concept art the rest"):** one try each, 126 to 146 s, on the page's tabs; the old crit tabs are off it. They wait for the designer.
- `break-1`: the skeletons are Ethereal, pale and see-through; the one Hesk's coated axe hits is solid again, its ghost skin flying off like glass. The mod's icon breaks in two with "Ethereal broken", the vial on his card is ringed in gold.
- `envoy-2`: the envoy speaks before the first stop (0/8), his name on the accepted bubble, the faction's emblem at the top left. (`envoy-1` had a stray icon in the route, patched.)
- `moon-2`: a banner names the condition and what it changes, a third badge at the top left keeps it on the screen; red moon and red-glowing foes, the stage itself stays in its colours. (`moon-1` had lost a stop of the route, the accepted row pasted back.)
- `fog-1`: every bar half green, the lost half yellow (measured), the squad cold and bent, "Rewards +100%" (R117).
- `weak-2`, `resist-2`: painted, **turned down (point 3373):** "the ui is "different" from that making it inconsistent".

**First live try (point 3373):** the crit without its spikes, WEAK or RESIST in CRIT's place. Turned down (point 3384): "it should be distinct from crit and can stack."

**A mark of its own (point 3384), live:** the page now picks the hit (Plain, Critical) and the enemy (Normal, Weak to it, Resistant) apart. CRIT stands above the number and brings the spikes, the outlines and the held blow; WEAK / RESIST is a plate under the number (`MARK`, `plate` in `live/page.html`): cut like the health bar with a white and an ink edge, green with an arrow up or red with an arrow down as on the merc's card, the crit's lettering. It comes 0.07 s after the number.

| | Normal | Weak | Resist |
|---|---|---|---|
| Plain | 48 | 96, thrown back further, more sparks | 24, small, the foe does not move |
| Crit | CRIT 96 | CRIT 192, a bigger burst | CRIT 48, a smaller burst |

**Where the mark stands (point 3390):** "close to good"; under the number is out. The page has a switch: **Above** (over the number, over CRIT on a crit) and **Top right** (beside CRIT, over the number's last digit on a plain hit). The designer picks. **Then (point 3391):** the top right one lies diagonally, like a stamp on the number's corner: covering a corner of the last digit, never CRIT or a health bar. It slopes **down to the right** (point 3396; the first one ran up: "the wrong way"), 22 degrees. The page opens on it.

## Where it stands (2026-12-28)

**Accepted:** the crit, the health bar, the six damage types with their colours (point 3352); weak and resisted as a ribbon on the number's corner that stacks with a crit (point 3398). Rules: presentation.md "Fights"; stills `docs/img/concept-art/fight-guide/`. For the builder: `live/page.html` (`inkBurst` the spikes, `bar` the health bar, `MARK` and `plate` the ribbon, `draw` the timing).

**Accepted (point 3403):** `break-1`, `envoy-2`, `moon-2`, `fog-1`, as `docs/img/concept-art/screens/midquest-12` to `-15`; notes in concept-art.md "The mid-quest screen". Nothing is left here.

**Open for the designer:** should v6 have a condition that makes the squad stronger? Today none does.

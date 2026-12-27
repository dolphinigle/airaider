---
id: E-0697
title: Battle items for v6: giving one to a merc, and the Arsenal, as concept pictures
date: 2026-12-27
status: done
type: lab
question: How does the player give a merc one battle item, and what does the Arsenal show?
verdict: "A panel over the unit list of the squad screen, all three mercs at once, their own items under each and the common ones below; the Arsenal only shows what is there and what is locked. Accepted (point 2993)."
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Item 4 of the key list (D-1103 point 2879). The designer: "lets finish the small ones: battle items next."

## Setup

Contents are v5's (22 items, `battleItems.ts`; the picker in `Board.tsx`; the Arsenal in `Building.tsx`; prices and goods from `mock/costs.mts`). `python3 mock/assets.py` gathers accepted pieces, `node mock/plan.mjs ab` makes the plans `raw/plan/a.png`, `b.png` from `mock/index.html`, `draw.sh` has the artist paint the whole page (`prompts/give2`, `arsenal2`; Codex, 1672 x 941, no money, 161 and 177 s).

- **Giving an item:** the item box is already on the accepted squad screen (`screens/quest-2-assignment.jpg`). A press on it turns the unit list at the right into that merc's items, in the same place; the helmet button goes back. Each card: the good it takes, the item, what it does, and on a red seal the chance to win with it. The item that beats a threat of this quest comes first, "Beats" and the threat's icon. What another merc carries (one rope or map a quest) shows their seat's number; what is short can be bought there (point 1479); a counter with nothing to beat is faded.
- **The Arsenal:** a building sheet without workers. Rows I and II are for everyone, then a row for each class with its three counters and its tier IV item; the material of a class's items stands under its sign, as all of them use the same one. The three counters are unlocked together (D-0982), so they are one dashed plate with one button.
- *Claude's, to be judged:* all of the layout, the seal on each card, "Beats". *In the pictures only:* the odds, the stocks, what is unlocked. The room at tier III is the painter's, after `place-rooms.md`; the rooms are E-0691's.

## Result

**Round 1** (https://claude.ai/artifact/8XtoJai3Ap2Re8HfzQHnzv, slug `3d0034a0-8d02-4e5c-b37a-d076c07ff283`, page `mock/page.html`). A first pair (`give`, `arsenal`) came from plans with an arrow and a percentage in place of the seal and a red stroke through what an item beats: Haiku could read neither, so both were changed. `mock/lay.py` lays the notice's own Thorns icon over a wrong one -> `raw/pics/give-final.png`. Haiku against the plans: words and numbers right, nothing cut off, everybody adult. Known: on the Arsenal the names of the wards and blessings sit close to the Unlock bar. Shown; waiting for the designer.

**Round 2** (points 2969 to 2971): "battle items menu is not good ... it should open a screne that shows all three mercs and can freely swap between them so you can "experiment" in that page directly"; "arsenal one should just be read only. unlocks goes through upgrades"; "the quest screen is a little too crowded because of duplicated information. pls remove the 58% and 35% from the left one. remove the reward from the bottom one". All three painted in the same round, same page:

- **Battle items, a page of its own** (`mock/index.html#c`, `prompts/try` -> `raw/pics/try.png`): the three mercs, each with their item card beside them, two arrows between them that swap two neighbours; under each merc the items only they can carry, at the bottom those anyone can; at the right the quest's threats (answered or not), the chance to win on the seal, the chance with no items, the injury chance; Clear all, Done. *Claude's:* no win chance on the cards any more, as trying an item shows it.
- **The Arsenal, read only** (`#b`, `prompts/arsenal3`; `mock/lay_arsenal.py` puts back icons the painter left out -> `raw/pics/arsenal-final.png`): 22 plates, there or locked, no price and no button.
- **The squad screen** (`mock/squad.py`, `prompts/squad`; `mock/merge.py` lays only the two cleared places into the accepted picture -> `raw/pics/squad-final.png`). Once accepted it replaces `screens/quest-2-assignment.jpg`.

Haiku: words, numbers and icons as planned, the three people the same and adult, no seams. The first plan of the page lost its styles (a text replacement that found nothing, without an assert); found by the plan check. Shown; waiting for the designer.

**Round 3** (point 2975): "absolutely not. just put it covering the merc list on the same, you should not have a separate dedicated screen for this". `raw/pics/try.png` is out. Plan `mock/index.html#e`: a panel over the unit list of the cleared squad screen, with the three mercs and their items (two arrows swap neighbours), under each the three items only they can carry, below five anyone can. Nothing on it repeats the screen: no win chance, no threats. Mira stands in the empty third seat so that three mercs show. `prompts/panel` -> `raw/pics/panel.png`; `mock/lay_panel.py` adds the stat boxes missing in her seat (Rusk's own, so both read 74 and 6: in the picture only) -> `panel-final.png`. Haiku: all as planned, Mira adult and the size of the others, the rest of the screen unchanged. Shown; waiting for the designer.

**After round 3** (points 2980, 2981): the panel is accepted ("yup that menu should work. the style specific under them, the common ones at the common area"); "the injury text should be replaced with icon": `mock/injury.py` takes the word off the chip in both pictures -> `raw/pics/panel-icon.png`, `squad-icon.png` (Haiku: heart and number whole, nothing left of the word). The anvil and sickle chip (work lost at home, Claude's own sign, unlabelled) was not understood; Claude proposed to take it off and waits for the answer. Then the finals are saved to `docs/img/concept-art/`.

**Round 4** (points 2983, 2985): the anvil and sickle go ("yes thats useless. take it out"), "the injury text should just occupy that space", "remove the paper there i think, just use the same style as the Risky thing"; "the beasts should be left only", "the top should fully occupied by the merc". `prompts/bar2` (a second round gauge, 35% in red with the broken heart) and `prompts/stage` (the three mercs larger, each above their own seat, no beasts), both laid into the two accepted screens by `mock/round4.py` -> `raw/pics/panel-4.png`, `squad-4.png`; the squad screen now has Mira in seat 3 and her number in the list. `prompts/bar` (one big paper plate) was stopped. Haiku: three adults as in their seats, no trace of the beasts, route whole, no seams, the gauges alike.

## Verdict

Accepted with the lighter squad screen (point 2993: "yes looks good now. save and recor dand update related concept arts"). Saved to `docs/img/concept-art/screens/`: `quest-2-assignment` (replaced), `quest-5-battle-items`, `building-19-arsenal`; notes in [concept-art.md](../../docs/design/concept-art.md), section 5.

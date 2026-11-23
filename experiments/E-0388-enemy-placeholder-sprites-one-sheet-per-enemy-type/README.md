---
id: E-0388
title: Enemy placeholder sprites, one sheet per enemy type
date: 2026-11-23
status: planned
type: lab
question: What does one placeholder sprite sheet per enemy type hold (poses, layout, height line), so the 21 drawn types can go to the Batch API?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 168), verbatim: "then, pleaes propose for enemy sprites what poses we want. do check player sprites for reference. in particular: (1) do we want the \"height\" line for enemies too? (probably yes). (2) what poses? i start suggestion with all the common sprites: base-1, base-2, wind up, attack (2 wide), corpse, damaged." and "the quick goal: one sprite sheet per enemy type, so just 22. We create thf ull sprite sheets once we know the requirement from when we later design presentational."

## Reference: the merc sheets

The method is E-0206 / E-0211 / E-0213, and the pose rules are E-0206 `pose-writer-rules.md`:
- **Two calls.** Call 1 draws the splash and four faces. Call 2 is a sheet edit fed two images: the stand-in height template (a yellow dashed head line at the merc's height in every narrow box) and the splash.
- **The grid.** Fourteen boxes of 256 × 341 at 1280 × 1024: idle A/B, leisure, rest A/B, serious, hurt, victory, work A/B, walk A/B, wind-up, and the wide attack.
- **Heights.** The model ignores heights asked in words (E-0211 h1). The drawn head line holds them, and the game scales each sprite to its `height_cm`.
- **Cost.** About $0.026 a merc on Batch (splash plus sheet).
- **Today's foe art** is ten family placeholders (E-0033): idle, walk, attack, hurt, face, and a boss version of each. The stage walks foes in, and the quest card shows the boss's face.

## Claude's proposal (awaiting the designer)

1. **Height line: yes.** Use the merc template method: a stand-in at the type's height with the yellow head line in every narrow box. It is the one thing that kept the rows even and the frames at one scale (E-0211 tm1, ps6).
   - Each type gets a `height_cm` for its figure.
   - The box stands for 2.2 m, as for the mercs, so foes and mercs share a scale.
   - A figure taller than 2 m (a demon, a rearing drake) has its line put at the 2 m mark, and the game scales it up to its own height.
   - For a creature that does not stand upright, the line marks the top of its body in idle.
2. **One figure a type: the type's most common foe**, its top-leaning archetype (for example a Greenskin orc bruiser, a sword-and-shield Skeleton). All sixteen archetypes of the type wear it until the full sheets.
   - Long-bodied types are posed upright so they fit the narrow box: Beasts a bear on its hind legs, Insects a mantis, Dragons a rearing drake.
   - Unknown borrows the other types' sheets (point 146), so **21 sheets are drawn, not 22**.
   - The boss is the same sheet, scaled up in code, for now.
3. **The poses: the designer's six plus two, ten cells in two rows** (the mercs' cell size):

   | Row | Cells, left to right |
   |---|---|
   | 1 | base-1 · base-2 · wind-up · attack (wide) |
   | 2 | damaged · cast · taunt · corpse (wide) |

   - **base-1, base-2:** idle and its breath.
   - **wind-up, attack:** as the mercs'. The wind-up is drawn back upright so it stays inside its box (rule from E-0213).
   - **damaged:** hit from the right. The mercs' hurt tears do not apply to monsters (Claude's reading); a human-type foe keeps the SFW hurt rules.
   - **corpse:** lying flat, so it needs the wide box (the rules: "lying flat does not" fit one cell).
   - **cast (added):** for the support and spell abilities (Heal, Ward, Rally, Inspire, Weaken, Mark, the area spells). A hand or weapon raised at head height with a small burst; the game draws the effect.
   - **taunt (added):** the foes' victory, for a fallen merc or a wipe.
   - **No walk:** the ground scrolls the foes in while they stand in base-1, as the chest and trap props do.
   - Foes are drawn facing right like the mercs, so the merc template and rules carry over unchanged. The stage already mirrors foe sprites (`styles.css` `.actor.foe img`).
4. **The card's face:** from call 1, which draws the figure's splash and one face portrait (the card uses the boss face today).
5. **Cost:** about 21 × $0.03 ≈ $0.65 on Batch, within point 161's $2. One direct trial sheet first (about $0.05).

## Setup

Not started.

## Result

## Verdict

# Pose critics' brief: one LIGHT pass (E-0403, D-1103 points 299-300)

The designer: "do a LIGHT PASS with critica (since theyll be redone anyways in the future)". So fix only what would draw wrong or read as the same move; do not polish wording. Budget: about an hour of work per critic, not a rewrite.

Read first: `poses-brief.md` (the writers' brief), E-0206 `pose-writer-rules.md` sections "Every pose" and "Pose by pose", and your types' `table/<slug>.json` with `poses/<slug>.json` side by side.

## What to hunt (in this order)

1. **Does not fit one narrow cell.** A body, mount, companion or weapon the table makes huge ("twice his height", "wider than a cart", "as long as a hut", a horse-sized cat, a gun twice its length) cannot be drawn whole in a narrow box at the template's scale. Fix in the TABLE, minimally: the size words in `gear`/`body` come down to what fits beside the figure (a companion at most about the foe's own height, and close; a long weapon upright at the side no taller than about 1.3 times the figure), and the poses follow. A boss keeps its grandeur by height (the template scales tall figures) and by its splash, not by sideways bulk.
2. **Upskirt and cover risks the table left** (E-0206 "The art rules"): a skirt or gown split to the hip with nothing named under it gets an undergarment in `clothes` ("over fitted shorts in the outfit's colour") or its slit lowered to mid-thigh; a kneel or sit in a short skirt uses legs folded to one side.
3. **The same move twice in a type.** The 16 attacks of a type, and the 16 casts, should be different moves; each archetype's attack reads as that archetype (a Sniper aims and shoots, a Thrower flings, a Guardian shoves or bashes with the shield, a Rogue stabs low and quick). Rewrite the weaker of a pair.
4. **Contradictions the code cannot see:** a pose holding more things than the figure has hands for (sword, shield and helm at once: the helm goes on the head or off the gear list); gear placed on the hidden far side or behind the body; a pose naming a garment, prop or creature the row does not have; boots on legs that fade below the knee (pick one, in the table); a friendly or sweet face on an enemy.
5. **Splash poses alike within a type**, or a splash with scenery, a leap in a short skirt, or a weapon across the crotch.

Leave alone: word choice, rhythm, anything that would draw right.

## How to fix

Edit `poses/<slug>.json` and, for the table fixes above only, `table/<slug>.json` in place. Keep the row order. After your edits run `node pose-check.mjs <your slugs>` and `node check.mjs <your slugs>` (the table check), both must print ok for every type.

Log every change in `critic-poses-<n>.json` (your number from the prompt): a list of `{ "slug", "index", "name", "file": "poses"|"table", "field", "why", "before", "after" }`. Return: the count of changes per type and the three things you judged most likely to still draw wrong.

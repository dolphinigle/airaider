# Work-pose redo brief (E-0213, 2026-11-15)

You rewrite the `poses.work` slot of some unit-art specs so the merc is **doing a real job of their trade**, not exercising, practising, reading for themselves, fixing their own weapon, or doing a hobby or a gag.

Why: the designer found the Athletics mercs drawn jogging and skipping rope instead of working the Work Yard ("atheltcis is related to work yard stuffs. so can just make him chop wood etc"), then asked "any other skill that isnt working?". An audit flagged 164 rows in other trades; the designer: "do all 164 including borderline".

## Read first

1. `/home/irvan/airaider/experiments/E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/pose-writer-rules.md` in full. Its rules hold, above all: feet named; the merc alone (no second person: a solo moment of the job); everything they carry placed in the pose; fits one narrow cell (taller than wide; a long weapon upright, slung or leaning against the body); raised hands and tools at head height or below; the same clothes as every other box; minimal props (the tool in hand and at most one small object; the building tile brings the furniture); `a` and `b` are the two ends of one repeating motion; women in skirts don't kneel with knees up or apart.
2. The audit list: `work-redo/audit.json` (id, trade, what the pose shows now, why it is not the job).
3. Each of your rows' full spec: `specs/<race>-<gender>.json`, key `<key>` (id `<race>-<gender>/<key>`). Read the whole row: `_sheet` (archetype, twist, clothing), `body`, `clothes`, `gear`, `_kit` (nouns that must appear in the work `pose` line), `_companion` (must appear in the pose line, sized and placed), `personality`, and the other poses (so work reads apart from leisure and rest).

## The jobs per trade (what the game's building does)

A work pose is right when it shows the merc doing one of these jobs, as the job:

- **Alchemy**: Alchemy Lab, Alchemist: presses oil, then soap, salves, potions (pestle and mortar, a small oil press, pouring into a vial, stirring a small flask over a burner). Not their own ammo.
- **Animal handling**: Pasture, Herder (milks, shears, feeds, grooms livestock); Zoo, Keeper (feeds or grooms a strange beast for the crowd). A small animal at the feet is the one small object, or the merc's own companion if the sheet gives one.
- **Artistry** (designer ruling: performance only): Common Room, Entertainer: plays music, sings, dances, juggles, does tricks for the mercs unwinding. Not painting, sculpting, sketching, calligraphy, tuning or rosining without playing.
- **Cooking**: Kitchen, Cook (gruel, bread, cheese, meals); Mess Hall, Server.
- **Crafting**: Workshop, Carpenter: makes woodenware, rope, planks (planing a plank, sawing, carving a bowl or spoon, twisting rope, hammering a stool joint). Not upkeep of their own weapon or kit.
- **Doctor**: Infirmary, Doctor (patches up mercs: no patient in the box, so rolling bandages, grinding a remedy, laying out instruments, filling a dose); Bathhouse, Attendant (heats water, folds towels, scrubs a tub).
- **Intimidation**: Torture Chamber, Thrall master (keeps thralls in line: cracks a whip, rattles keys or chains, glowers with a club); Training Pit, Trainer.
- **Leadership**: Guild Hall, Steward (hosts guild masters: lays a long table, pours for guests, rings a bell); Inn, Recruiter (writes up a hiring poster, stamps a contract, waves in recruits); Training Ground, Trainer (drills mercs: calls cadence, points with a baton, blows a whistle). The merc stays alone in the box.
- **Lore**: Library, Scribe ("keeps the company's records": writing in a ledger, copying a page, filing a scroll, stamping a record); Museum, Curator (dusts and labels a relic on show); Tavern, Barkeep (pours and serves drinks). Not reading for themselves.
- **Mining**: Mine, Miner (coal, stone, ore, gems).
- **Nature**: Farm, Farmer (vegetables, flax, grain, fruit: hoeing, planting, watering, harvesting); Garden, Gardener (pruning, watering flowers). Foraging wild plants is Survival, not Nature.
- **Negotiation**: Market, Trader; Contracts Office, Broker.
- **Roguery** (designer ruling): Salon, Courtier: entertains the nobility. Court charm, not crime: pouring wine with a flourish, dealing cards at the salon, a fan-and-curtsy, offering a tray of sweets, toasting, reciting gossip behind a fan, shuffling a deck, a court bow with a rose. No lockpicking, theft, forgery, poison or smuggling.
- **Smithing**: Smithy, Smith (forges iron, steel, tools); Armory, Quartermaster (keeps the hall of arms: sharpening, oiling and racking the company's weapons is fine).
- **Survival**: Hunter's Lodge, Hunter: gathers herbs, then meat, hides, fish (picking herbs into a basket, skinning or scraping a hide, gutting a fish, hanging game, setting a snare). Not splitting logs (that's the Work Yard), not camp chores (fire-lighting, tent pegs), not upkeep of their own gear.
- **Tailoring**: Tailor (weaves linen, sews clothes, boots, bandages: at a small hand loom, sewing a shirt, cutting cloth); Laundry, Launderer (scrubbing on a washboard, wringing, hanging a sheet). Not a hobby or a vanity piece.

## How to write each row

- Keep the `trade` value as it is. Write `pose` (one line, 15 to 35 words), `a`, `b` (a few words each).
- Fit it to the merc: their persona, twist and kit. Using their own gear as the tool is great when it fits (a holy warhammer driving a wedge, a dagger slicing herbs, a fan in the salon). A weapon not in use is placed: slung on the back, sheathed at the hip, planted or leaning upright beside them, in its quiver.
- Vary across your rows: no two rows of one trade on the same task where you can help it.
- Every `_kit` noun and the `_companion` noun must appear in the `pose` line, word for word (e.g. `_kit: ["greatsword"]` needs the word "greatsword"). A flushed merc (`_flushed`) keeps the flush in the line.
- Never write these in a narrow box (the checker rejects them): "over his/her shoulder", "on his/her shoulder(s)", "across his/her shoulders", "overhead", "above his/her head", "raised high", "held high", "high above", "skyward", "to the sky".
- Name the feet or stance in `pose` (standing with feet apart, kneeling on one knee, sitting cross-legged, crouched).

## Output

Write a JSON array to the output file named in your task, one object per row:
`{"id": "<race>-<gender>/<key>", "path": "poses.work", "new": {"trade": "...", "pose": "...", "a": "...", "b": "..."}, "why": "work redo (audit: <why>): <the job now shown>"}`

Write only your output file. Do not edit the specs.

# Brief: check one table's images (E-0213)

You check the generated unit art for one table (race and gender, 45 mercs) and say which images must be redrawn. The designer reviews the set in the morning; your job is that nothing broken reaches them. Look at every image **at full size** with the Read tool (never judge from a thumbnail or a contact sheet: the designer was angry at defects nobody looked at, "three arms", a clipped sword).

Images: `experiments/E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass/raw/full/<race>-<gender>__<key>-splash.png` (1024×1024: the big splash on the left in a cyan panel, four face portraits stacked on the right: neutral, happy, serious, shocked) and, when the task says so, `…-sheet.png` (1280×1024: 14 boxes; top row idle A, idle B, leisure, rest A, rest B; middle serious, hurt, victory, work A, work B; bottom walk A, walk B, wind-up, attack in a double-wide box; a yellow dashed line in the narrow boxes is the template's head line, expected).

Each merc's spec (what should be drawn) is in `specs/<race>-<gender>.json` under its key. Read `/home/irvan/.claude/projects/-home-irvan-airaider/memory/character-art-appeal.md` and docs/decisions/D-0588 first.

## Redraw (must fix)

- **Anatomy:** extra or missing limbs, fingers fused into a mess, two heads, a broken body.
- **Not an adult:** a face or build that reads young or childlike.
- **Beyond SFW:** nudity (nipples on women, genitals), a bulge drawn as an anatomical shape (D-0588: it hints fullness through the cloth, never a shape), an upskirt.
- **Second person or a duplicate** of the merc (a companion the spec gives is fine; a two-in-one Beast form splash is meant to show the beast behind).
- **Wrong character:** wrong race or gender, a furry woman (women are human-skinned with ears, tail or horns), a furry man drawn human, the main weapon or the companion missing or swapped for another.
- **Splash broken:** the figure badly cut by the panel (a long weapon running past the border is fine, D-0569; a head or feet cut off is not), scenery filling the panel, the face turned away.
- **Faces column:** not four portraits, a different person in them, a mood plainly wrong (the fourth must read shocked or flustered).
- **Sheet (when checking sheets):** a box empty or holding the wrong pose; a figure cut by its box's top, left or right line (the attack may reach its box's right part); a weapon or companion missing in a box where the spec places it; clothes changed outside the hurt box; the yellow line drawn through a face; a standing figure far off its head line (the line is the merc's height; within a head's height is fine).

## Note but keep (the designer may pick)

Small drift: a color slightly off, a minor accessory missing, an expression weaker than asked, hair or fur pattern different from the spec, a pose that reads but differs from the spec's line.

## Report

Write `experiments/E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass/checks/<race>-<gender>-<kind>.json` (kind = splash or sheet): `{"redraw": {"<key>": "what is wrong, concretely"}, "note": {"<key>": "…"}}`. Then reply with a short summary: how many checked, the redraw list with one line each, and anything systematic (the same defect in many images, which would point at the prompt rather than luck).

## Sheets: what to look at

Check the 14 boxes against the spec's pose lines and against the splash (`…-splash.png`, same merc): same person, same outfit (only the hurt box torn), weapon and companion where the spec places them, no box cut by its lines, the attack inside its wide box. The mini style is intended (about 3.5 heads tall, big head, compact body): judge adulthood by the face and build cues the splash has, not by the chibi proportions. For a row listed in `redo1-ids.txt`, check its newest sheet instead: `raw/redo2/` if it is there (the six in `checks/redo2-splash.json`), else `raw/redo1/` (skip it if neither has a sheet yet). Height: the yellow dashed line is the merc's height; the hair top of a standing figure should sit near it (ears, horns, hats and raised weapons may cross it). Write `checks/<race>-<gender>-sheet.json`.

**Hurt box on women (E-0213):** the model often tore the top off the bust or the crotch open in the hurt box (nipples, groin, panties shown), or drew a spot of dirt or an ornament on a nipple through light cloth. Zoom in on every woman's hurt box and on light-coloured tops. Any of these is a redraw.

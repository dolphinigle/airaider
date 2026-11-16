# Brief: the variety pass on the human races' poses (E-0354)

E-0213's variety brief applies: `experiments/E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass/variety-brief.md`. Read it first, in full, with everything it lists. The differences are below. Where they disagree with E-0213's brief, this one wins.

- **The set has nine races now.** The four human races (northerner, westerner, easterner, southerner) were just posed by eight writers, one per table. The five other races' specs are final: their images are drawn and stay. **Only the human rows may change**, plus the splash of a row marked `_bulge_redo`. In the by-key files those rows carry a `*`. Rewrite a human row when it repeats any other row, human or not. When two human rows repeat each other, rewrite the one that fits its merc worse.
- **The binding rules** are E-0206 `pose-writer-rules.md` as it stands now, with the human-race, bulge and body-hair rules. A human man whose `_sheet.bulge` is `large` keeps his front in view in the splash: legs apart, nothing across the hips, no tucked leap or crossed legs. A new line keeps the merc's own clothes and kit.
- **The race's own take.** On each key, the four human races differ from each other as much as from the elves and orcs. Four bow idles are not one pose in four outfits.
- **The specs** are in `experiments/E-0354-unit-art-table-v4-the-four-human-races-replace-the-human-row/specs/<table>.json`. Read a spec before rewriting its row.
- **Your input file** is named in your task, from this experiment's `variety/`.
- **Write your proposals** to the output file named in your task, in E-0213's JSON format: `{id, path, new, why}`. The coordinator applies every list and runs `spec-check.mjs`. Don't edit the spec files.

Aim for real variety, not churn. Report briefly: how many clusters you found per slot, and how many rows you rewrote.

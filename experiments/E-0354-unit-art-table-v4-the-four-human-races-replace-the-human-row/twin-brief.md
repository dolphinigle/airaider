# Brief: man and woman twins within one human race (E-0354)

The table critics compared rows within one gender across the nine races. Nobody compared a race's man and woman on the same key. On some keys the two are one idea told twice, with the same people and the same name: two Korean turtle-ship admirals, two Japanese swordsmiths, two Chinese jade miners, two Roman pankration champions, two Indian-style crucible-steel smiths. A player sees the same character twice, once in each gender.

The drawn races have a few man/woman pairs that share a theme (the elf has a moonblade dancer and a moonblade avenger). That is fine. A twin is a pair where a player would say "same guy, gender-swapped": the same role, the same setting, and the same hook or kit.

## The job

For each of the four human races (northerner, westerner, easterner, southerner), read the man's and the woman's row on every key. The table rows are `table/<race>-<gender>.json` and the finished specs are `specs/<race>-<gender>.json`. `twin-candidates.txt` lists the name matches as a start, but twins can share no words.

For every true twin, give **one side** a new idea on the same key. Pick the side whose row is weaker or more generic. The new idea must:
- keep the row's `key`, `skill`, `class`, `body`, `clothing_family`, `heritage`, `skin`, `dress`, `bulge` and `body_hair`, so every quota still holds;
- keep the `archetype_family` where you can (the caps are in `table-check.mjs`);
- read apart from its own race's other gender, and from every other race's row on that key in the same gender. Read those first.

Change both files for that row:
- **The table row:** `name` (still starting with the heritage word), `twist`, `personality`, `expression`, `clothing`, `clothing_subtype`, `gear`, `colors` and `work` where the new idea needs it. Append "; twin: <why>" to `change`. Set `action` to `edit` if it was `keep`.
- **The spec:** `name`, `clothes`, `gear`, `colors`, `personality`, `expression`, `persona`, `details`, `faces` and every pose that no longer fits. Follow `pose-brief.md` and E-0206 `pose-writer-rules.md`, which are binding, as for any new spec: the bulge phrase on a `large` man, the skin in `face` and `body`, one cell per narrow pose, and the rest. Keep `face` and `body` unless the new idea changes the look.

Change no other row.

## Done when

- `node experiments/E-0354-*/table-check.mjs` (no args) is ok.
- `node experiments/E-0354-*/color-check.mjs` is ok for both genders.
- `node experiments/E-0354-*/spec-check.mjs northerner-man northerner-woman westerner-man westerner-woman easterner-man easterner-woman southerner-man southerner-woman` shows 0 errors.

Write `twins.json`, an array of `{race, key, changed: "man"|"woman", was, now, why}`. No API or image calls, no commits. Report briefly: how many twins you found per race and what you changed.

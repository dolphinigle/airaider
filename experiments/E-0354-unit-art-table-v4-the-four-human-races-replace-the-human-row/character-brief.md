# Brief: human characters that repeat another row on the same key (E-0354)

The by-key variety reviewers read each key's 18 rows (nine races, two genders) and flagged human rows whose character repeats another row's on the same key, in either gender. The flags are in `variety/flags-key*.json`, each `{id, same_as, why}`, with the weak ones marked weak. Examples:
- two "Genki" sailors who fight with a ship's anchor;
- two bola throwers who bring down horses;
- two possessive dark mages who curse anyone near "their" man;
- two divers who "hold their breath longer than anyone alive".

Some flags are human-to-human, some human-to-other-race. **Only human rows change**: the five other races' rows are drawn and final.

## The job

Read every flag, then both rows it names: the table rows in `table/<table>.json` and the specs in `specs/<table>.json`. Judge it yourself. It is a repeat when a player meeting both would say "that's the same character again": the same hook, motive or quirk, the same signature kit or companion, or the same persona and idea. A shared persona label alone, or a shared theme drawn differently, is not a repeat. Leave those alone.

For every real repeat, give the human row a new idea on the same key. When both rows are human, change the weaker or more generic one. Do it the way `twin-brief.md` describes, which is binding here except for its first section:
- keep the row's `key`, `skill`, `class`, `body`, `clothing_family`, `heritage`, `skin`, `dress`, `bulge` and `body_hair`;
- keep the `archetype_family` where you can;
- change the table row and the spec together;
- follow `pose-brief.md` and E-0206 `pose-writer-rules.md` for every spec line you write;
- read the new idea against its key's other 17 rows and its own table's other rows, so the fix doesn't make a new repeat.

## Done when

- `node experiments/E-0354-*/table-check.mjs` (no args) is ok.
- `node experiments/E-0354-*/color-check.mjs` is ok for both genders.
- `node experiments/E-0354-*/spec-check.mjs` shows 0 errors.

Write `characters.json`: an array of `{id, same_as, verdict: "changed"|"kept", was, now, why}`, one entry per flag. No API or image calls, no commits. Report briefly: flags read, rows changed, and the worst ones.

# Brief: E-0383, write THE one balance document

You are writing airaider's (prototype v5) one key balance document. The designer, verbatim (2026-11-22): "i want u to properly document balancing. in particular, have one key balance document that includes the balancing table, and ALL the latest updates / rules on it. whenever we make new one, put it there, and remoe obsolete ones as you do." / "give the key balancing table a name" → "ok name it Core Balancing Table." / "also is the core principles there? eg the derive etc".

Why: the rules are scattered across about 60 decision records, `docs/design/balance.md` (with long history sections) and `docs/design/balance-numbers.md`. Stale paragraphs sit next to current rules and contradict them, and balancers (Claude) kept breaking rules the designer had taught. Example: E-0380 left the squad's WP out of consumption, so the T1 item read at the Lv 3 row fell from 0.41 to 0.2.

## Work in `/home/irvan/airaider-fix` (branch fix/inline)

You may edit docs only: `docs/design/balance.md`, `docs/design/balance-numbers.md`, a new `docs/archive/balance-history.md`, and the generators `tools/balance/tables.mjs` and `tools/balance-table.mjs` (only so `--doc` writes the generated blocks into balance.md, and so the table is called the Core Balancing Table). Don't touch `derive.mjs` formulas, `params.ts`, the engine or the decision records. Commit on fix/inline when done:
- run `node tools/rec.mjs index`, then `node tools/rec.mjs check`;
- `git add` new files;
- `timeout 110 git commit -q -m "..." -- <paths>`;
- end the message with the two trailers: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_01H3kcrRPjW5cJmuztPwhLfB`.

Never hand-edit `docs/*/README.md`. Machine rules: heavy commands under `flock /tmp/airaider-heavy.lock`; never `pkill -f`; never run `balance-apply.mjs` without `--dry-run`.

## Inputs (read all of them)

- The five E-0383 reports in this folder: `report-lessons-11-17.md`, `report-lessons-11-18.md`, `report-lessons-11-19-20.md` (the designer's lessons, each marked written / buried / misworded / missing / superseded, with proposed rule lines) and `report-audit-A.md`, `report-audit-B.md` (the paper against the rules, with rulebook lines).
- `docs/design/balance.md` and `docs/design/balance-numbers.md` in full.
- D-1100 in full (today's rulings, points 1 to 9), and every decision a rule cites. Read the decision for the designer's exact words; never paraphrase a quote.
- `tools/balance/tunables.mjs`, for the tunables' current values and their cited rulings.

## The document: `docs/design/balance.md`, in this order

1. **Start here.** How a pass runs, in steps:
   - read this document;
   - pen and paper only (no bench, no auto-player, no seed run until the designer is playtesting);
   - re-derive;
   - `--check` clean, with every rule passing;
   - a fresh zero-context audit of the whole rule list;
   - tell the designer it's ready to play;
   - only while they play, a little benching, and a run that disagrees goes back to the paper.

   Then how a new ruling enters: the same turn, as a rule line with its check, and the rule it replaces is deleted from this document (its decision record stays as the evidence).
2. **Core principles**, each in the designer's words, each with how a balancer breaks it:
   - derive, never guess;
   - never invent (a parallel system reuses the existing formula; a number with no formula is the designer's target, flagged);
   - don't ask the designer what the table derives;
   - pen and paper, no benching;
   - reproduce a failure on paper first;
   - no number outside the table (no tokens, bridges, top-ups or hidden slices);
   - every number traces to a Core Balancing Table row;
   - fix the most correct tunable;
   - a pass checks every rule, not only the ones it touched;
   - one document;
   - a derivation is labelled derived, never "the designer's ruling" ("D-1045 is not 'my ruling' its DERIVATION").
3. **The rules**, numbered R1, R2, …, grouped (the Core Balancing Table rows; the tier anchors; the opening; Morale and items; Prestige; quests and progress; loot and rewards; units, captives, thralls; relics and Values; the ladder and manpower; the market and goods). Each rule is one block with:
   - the rule, one or two plain sentences;
   - the designer's words verbatim, with the decision id;
   - **Reads:** the row or level it reads (for example "the Core Balancing Table's Lv 3 row, the T1 middle");
   - **Check:** the `--check` assertion that proves it, or "not yet checked" if none exists (E-0383's fix pass adds them);
   - **Status:** "holds" or "BROKEN (E-0383): …" when an audit found the paper breaking it, with the numbers.

   Every rule in the five reports' rulebook lines must appear, unless a later ruling superseded it (then leave it out). Today's rulings: the flat gold share 70/60/50/40; two draws; the odds tables by difficulty; base Rare 10% and Epic 2%; starting wood at least 10; the worker star goal 4★ (Lv 16-17, then Lv 21 is the endgame); Lv 1-2 may run a negative surplus paid by the starting stock and gold (D-1100 point 8 widens D-1045's Lv 1 to Lv 1-2).

   The rules the designer called "meh" (consumable counts a game, raise-to-4★ supply, home goods as the norm, the soft push) go in a short "Notes, not checked" list.
4. **The Core Balancing Table:** Lv 1-21, the generated block (move the `--doc` target here from balance-numbers.md; keep the generated markers working), with a one-paragraph legend of its columns.
5. **Derived blocks:** the opening walkthrough, Morale, Prestige, prices, quests and loot, thralls, relics (generated, as today).
6. **Open questions for the designer:** the "Unsettled" items from the reports, each in one or two sentences.

## What leaves

- `docs/design/balance-numbers.md` merges into balance.md. Then replace it with a two-line stub pointing to balance.md (links elsewhere stay valid). Its live content goes into balance.md; its history ("Tunables moved", the old methods table, retired spines) goes to the archive.
- `docs/archive/balance-history.md` gets every obsolete method, old pass record, retired spine (the 3-3.5★ competent spine, the WP/week spine), the rejected patches (the ration token, the Lv 1 bridge, the winter top-up, the markup slice, MORALE_EFFICIENCY, SQUAD_FIGHTER_LEVEL), the old bench procedures, and balance.md's history sections. One line at its top says it is history, not rules.
- Stale numbers the reports name get fixed: the markup 1.5/2/3/4; decay as a row share, not "ignored"; the increment 0.5; Lv 21 at 240%; steps 30; the tier steps bought in the tier before; quest stars retired; Fittings removed.
- Nothing in balance.md may contradict a rule. Grep balance.md for "guideline", "bench", "play decides", "ignored", "pinned at its peak", "2 / 3 / 4 / 5", "250", "Fittings", "key table" and resolve each one.
- The table's name is **Core Balancing Table** everywhere in balance.md and in the generators' output ("key table" retires).

## Report (your final message)

Under 400 words:
- the commit;
- balance.md's size and section list;
- the rule count (holds / broken / not yet checked);
- what went to the archive;
- every place you were unsure of the designer's exact words.

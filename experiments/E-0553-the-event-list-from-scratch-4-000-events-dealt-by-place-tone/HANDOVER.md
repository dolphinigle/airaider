# Handover: the events of v6 (folder 2, 1 January 2027)

For the session that takes over in `/mnt/work/airaider/2`. What a line needs in detail is where it points. The history is in [README.md](README.md); the rulings are in D-1103 (search the point number).

## Where it stands

- **The events are written and in the list,** `table/final/` (`four.jsonl` most of them, four stories each; `one.jsonl` with one or two; `fame.jsonl` the first times), made by `finalize.py`. 7,337 events in `four.jsonl`: 91 must, 356 queued, 6,890 random.
- **Everything is committed and pushed. No job runs.** The designer has accepted all of it.
- **The last piece, 30 "raiders are coming"** (point 4238, e8172 to e8201), accepted 1 January (4244): https://claude.ai/artifact/B6gxD2C5VPq7uPZDmH5vQU. A story they still name is mended in `table/raids/mend.json` (by its q-id; q01 is e8172), then `raids_write.py`, `finalize.py`, `raids_page.py`, and the same artifact updated.
- **Settled on the way, 1 January:** v6's raiders and debt collectors come about every 24 weeks each (4235, 4237; [Events.md](../../docs/design/v6-modules/Events.md) rules 15 and 19). No more debt collector events (4238). The first 30 epithet events stay as they are (4226).

## What is left

1. **The pictures, only when the designer says that Codex has reset** (points 4081, 4131, "ill let u know when codex reset"; the week resets on 6 January 2027, 11:09 WIB; `python3 codexleft.py` shows what is used). How: README, "To draw the rest on the designer's word only".
   - 1,790 stories whose card carries `new`. First the 30 of set `recovery`: their prompts are ready. The others need plans first.
   - About eight whose picture shows a collar or chains: the ids are in the same line of the README.
   - The men-only and women-only run, stopped at about 8,900 of 11,700. **Never run `same.py prompts` again:** it undoes prompts mended by hand.
2. **Waits for other work, not for you:** events of building tiers 5 and 6 (FT-128, FT-072), Prestige tiers 21 to 30 (FT-104), a travelling market (FT-115), long world events (FT-041).
3. **Not this folder's:** a merc retiring and coming back (4214 to 4219), and v6's code. Folder 1 leads v6, and nobody builds before the designer's "go".

## Before you write any event

Read, in this order: [prompts.md](../../docs/design/prompts.md) "Writing events" with its agreed rules, [events.md](../../docs/design/events.md) Part 1 and "Every reward and penalty", [tables.md](../../docs/design/tables.md) before any table, and the `big-write` skill before a big run. What the designer has corrected most:

- Plain words, two or three short sentences, 15 to 40 words; the last one says what came of it. Never try to be clever (4229). At 1★ it need not be a story: two people talking is enough.
- The effect is fixed before the writing. New events neither give nor take goods; check the reward table when random events are added (`reward_table.py`).
- Four stories an event: men only, women only, {A} a man and {B} a woman, {A} a woman and {B} a man. Every named person has a sprite pose.
- Cruelty: rule 7 of "Writing events" (points 4048 to 4062). Nobody helpless of ours suffers.
- Show a few first; the rest only after the designer's word. "Looks good" with changes is not yet accepted.

**How a set is made** (`raids_write.py` and `raids_in.py` are the newest and shortest example):
1. A `*_write.py` with the stories, their triggers and effects; it checks length, titles and sexes.
2. A fresh Opus reader who sees only the stories, then mends in `mend.json`. It finds real faults in about one of ten.
3. `python3 repeats.py FILE.json PREFIX/`: the new stories against the whole list and each other. Read the top pairs yourself.
4. `*_in.py`, called from `finalize.py` before `poses`, with the next free ids (next: e8202). `finalize.py` takes about 20 seconds.
5. `python3 list_diff.py`: only your events may be new, nothing lost or changed.
6. A page: `raids_page.py`, then `page_check.mjs`; give the designer the link before the records.
7. Records: a point in D-1103 with the designer's words, README, `docs/now/2.md` (4,000 bytes at most), the counts in v6-todo C55, v6-content, v6-media and Events.md.

## Good to know

- Other folders push to `main` often: pull before you start, and if a push is refused merge and push again. When D-1103 conflicts, keep both sides, in number order.
- Pictures are looked at by Haiku, never by Opus. Drawing goes on the Codex subscription, never the paid key.
- Untracked on purpose, not from the last work: `table/run/b00-*`, `table/run/k*`, four files in `table/art/cat/`, `v5/.tmp/location-vite-cache/`. The two git stashes are older too. Leave them.
- The 21 raider stories written again after the reader's list had no second reader.

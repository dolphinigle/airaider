---
id: E-0778
title: "The epilogue of a retired merc: the new jobs, the homes and what is written"
date: 2026-12-31
status: running           # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: Which new jobs and which homes can a retired merc get, and what has to be written so that everybody has a good letter without AI?
verdict:
decisions: [D-1103]       # points 4171 to 4185
commit:
---

## Question

The designer wants the homes and jobs settled first, since every home costs two pictures and every text is written from them. Their word settles it.

## Setup

- `jobs.txt`, `homes.txt`: the two lists, the source. Change them here only.
- `sources.txt`: which name in the lists each of our jobs comes from, and what became of the 269 jobs of the unit table.
- `python3 build.py`: checks (every home has a job, every skill has jobs at both levels, every source exists), writes both lists into [epilogue.md](../../docs/design/epilogue.md) and the page's data. `build.py check` only checks.
- `letters.py` (the letters' writer), `titles.py` (newspaper titles), `page_letters.py` (puts both on the page).
- `page/index.html`; `../E-0674-*/heavy.sh node look.mjs` (overflow, errors, pictures), then `python3 check.py` (Haiku looks). To put it online: copy to `raw/page/`, then `publish_files`.

Page: https://claude.ai/artifact/GVKWLFLFSLYjczu3BtQpkU (slug `7d6d4f5d-33f5-48eb-9155-3518fbcf84fd`).

## Result

262 jobs, 43 homes (53 before the designer had the rare ones combined, 4183). 77 jobs have the same name in the unit table's 269, 127 in the 3,066 job names of the background stories (E-0761), 53 are one of either under a plainer or grander name, 5 are new (retiree, rich idler, mine owner, shipowner, magic teacher). Of the 269, 77 are in by name, 110 are merged into one of ours, 82 are left out, most of them fighters. Fewest jobs for a skill: 6 (Ranged under 15).

## Next

The two lists are final (4185). Three letters by hand, `letters.txt`: the tone is accepted (4187). **Now: the table of who gets which life,** `lives.py` (each call holds every archetype's whole entry), into `lives/`. **The table is made: 39,690 lives, none missing, none outside the lists;** Claude answers for it that they make sense (4193). **Now: a concept for each life (4194), `concepts.py`,** all archetypes being written (`concepts.py all`, log `raw/concepts/all.log`; what is there is skipped, so start it again after a stop). About 14 plain words each, most purely ordinary, one in ten with a turn (4207, 4211), and the pose of the sprite (4204). Dropped on the way: finished little stories with clever details (`raw/concepts/try1` to `try3`). The first try asked for even counts and for a man and a woman to differ, and gave a gentle giant an executioner's post; now "it suits who they are" comes before everything, they may share jobs, and every part has 8 jobs or more to choose from. Then the plan in [epilogue.md](../../docs/design/epilogue.md), "The plan": nothing is written before their go.

**Next, in this order (31 December, evening):**
1. When `concepts.py all` has ended: every archetype there, none missing; the lines about young people or animals mended by hand; the jobs that do not suit (smuggler for the saints and the honor-bound man); a sample of about 100 read against the entries.
2. **Whole letters by the real writer: made, `letters.py` (`raw/letters/try1`, `try2`), wait for the designer** (page, tab "Five new letters"). Five kinds of person, 78 texts each: 0 wrong, plain, each its own voice. To mend in the prompt before the big run: the same first ideas come to every writer (a spare bed, "if you are in trouble, send for me", a seat kept at supper). Nothing more is written before their word.
3. **The newspaper titles: written, `titles.py`, `titles.txt`,** five for each of the 262 jobs (4212); wait for the designer.
4. The mock of the epilogue's screen is another session's (4212). Not ours.

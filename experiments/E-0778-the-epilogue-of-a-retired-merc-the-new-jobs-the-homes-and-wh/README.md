---
id: E-0778
title: "The epilogue of a retired merc: the new jobs, the homes and what is written"
date: 2026-12-31
status: done              # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: Which new jobs and which homes can a retired merc get, and what has to be written so that everybody has a good letter without AI?
verdict: 262 jobs, 43 homes, 39,690 lives with a concept each, 158,719 letter texts and 2,620 newspaper titles, all written and accepted (4282)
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

**All written, 1 January 2027: 158,719 texts for the letters.** The game reads:
1. **`texts/<archetype>.json`,** `[gender, id, kind, text]` (`bulk.py`, one conversation an archetype, $205.89 list price, 1,106 calls, none failed): *What I do now* (ids L and H; kind `skill|level|n|job @ home|pose`), memories (M, J for joining; kind as in `letters.py` `MEM`), common greetings (G).
2. **`ends/<archetype>.json`,** `[gender, id, greeting, farewell]` (`ends.py`, one call an archetype): each life's own greeting and farewell under the id of its life, and common greetings (C1 to C20, no farewell).
3. **Which memories a letter tells:** points 4251, 4252, 4261 to 4263; `sample.py [how many] [seed]` puts whole letters together by those rules.

**Checked:** `bulk.py --check`, `ends.py --check`: what the code still flags are false alarms (a "he" who is a priest or a buyer; "dripping on your letter"). No text twice but a few greetings; no idea of the first ones ("spare bed", "seat at supper") left in number. 41 common greetings that answered a letter nobody sends are out (`ANSWERS` in `bulk.py`). About 40 whole letters read. **Accepted (4282).**

4. **The newspaper titles:** retiring `titles.txt` (accepted, 4221), coming back `titles-back.txt` (accepted, 4250), five a job; both are on the page (tabs "Titles: retiring" and "Titles: coming back"; `page_letters.py`, `look.mjs`).
5. **Merc comments on retiring and coming back (4222, 4245: six moments): done,** 6,414 lines in E-0684 `final/`, group `retire`; its README says how.
6. The mock of the epilogue's screen is another session's (4212). Not ours.

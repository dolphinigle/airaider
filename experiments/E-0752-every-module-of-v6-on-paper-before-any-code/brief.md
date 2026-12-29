# The brief for writing modules on paper

Repo: /mnt/work/airaider/5. The game is Fort Misfits, a fantasy colony simulator: weekly turns, a fort with rooms, mercenaries, captives and thralls, quests with autobattles, factions, events. v5 is a finished TypeScript prototype (v5/src/engine); v6 is written anew in C#. All v6 work is on paper for now: **write no code, run no builds or tests, start no other agents.** Write only your own pages, `docs/design/v6-modules/<Module>.md`; change no other file, run no git command that changes anything. Never search the whole disk or outside this repo.

Read in full first: docs/design/v6-foundations.md, docs/design/v6-modules/README.md (what a page holds), docs/design/v6-rules.md. Skim docs/design/v6-build.md. Then for each of your modules: the design pages of that system (docs/design/README.md lists them), v5's code of it, and in docs/decisions/D-1103-*.md the points that the rules or the code name (grep for the number, the file is huge: never read it whole).

When sources disagree: v6-rules.md, then a newer ruling of the designer in D-1103, then v5's code, then the older design pages.

How to write:
- For a programmer who has never seen v5. Plain whole words, short lines, tables where they help. The game's own words (Merc, Thrall, Morale, Prestige). No history, no praise.
- Every rule with its source. **Never invent a rule or a number.** What no source says is a question. What only the builder needs to settle, settle yourself and mark it *(Claude's)*.
- Numbers: name the key in v5's params (v5/src/engine/params.ts) or the design page. They are rebalanced later, so the structure matters more than the value, but the worked examples need real ones: work them out by hand from the code and say so.
- Follow the design: data plain and unchanging, one owner, down by call, up by fact, bonuses through `Stat`s, effects and conditions as shared languages, no name of content in code, no dice in what the player may see beforehand. If a rule doesn't fit it, say so under "Doesn't fit yet", with the smallest mend. Don't bend the rule.
- Leave out what v5 has only for its old AI calls, its screens or old saves.
- A page is as long as its rules need, about 100 to 250 lines. Completeness of rules beats length; no filler.
- Questions for the designer: only what a player would notice and no source answers. They judge the game, not code. Few, plain, each with your proposed answer.

End with a short report (under 400 words): what doesn't fit; what you need from modules that are not yours (module, what); the questions for the designer.

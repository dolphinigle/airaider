---
id: E-0018
title: v4 build playtests: Claude plays the build by text after each step
date: 2026-10-25
status: running           # planned | running | done | abandoned
type: playtest            # sim | playtest | lab | judge | research
question: Does each v4 build step play right and feel fun when played by hand through the text UI, and what breaks?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0208, D-0210, D-0211, D-0212, D-0213, D-0214, D-0215, D-0216, D-0217, D-0218, D-0219]
commit: v4-playable
---

## Question

D-0201: Claude playtests every step by playing the text UI on the same engine the designer's GUI uses. Each step's playtest finds bugs (fixed in the build, with regression tests) and fun/balance notes (fed to the designer and the balance pass). What would change our minds: a step that plays wrong or flat by hand even when its tests pass.

## Setup

- Build: `v4/` (D-0208). Text UI: `npm run -s cli -- new --mode campaign --seed N`, then `do <id>`; `auto --weeks N` for smoke runs.
- Step 1 (fights): an Opus agent played 10 fights by hand (levels 1, 3, 7; hallway, room, boss; 3-fight attrition runs). Notes: `v4/test/playtest-step1.md`.
- Steps 2–3 (the loop): an Opus agent played 17 quests over 13 + 4 weeks (seeds 11, 23); Claude played week 1 of seed 101; the auto-player ran 15 weeks on seeds 3, 7, 11, 21, 42. Notes: `v4/test/playtest-step2-3.md`.
- Step 4 (AI text): prompts checked by zero-context verifiers, then prose read across 5 campaigns, `v4/test/prose-step4.md`.
- Step 5 prep: balance sims (12 seeds × 20 weeks and a quest bench, `v4/test/balance/`), a first-time-player GUI review over 3 weeks (`v4/test/ux-review.md`).

## Result

**Step 1 (fights):** 8 bugs found and fixed (summoners never summoned, boss crew loading order, fight ending mid-action, missing shield events, wasted Slow, preview gaps, choice noise, text). Feel:
- bosses are where the fun is: shown intents make every turn a decision (brace, heal, kill the crew or clear the corpses);
- statuses decide fights (armor break into a big hit, stripping Block, Weak, Curse, poison);
- hallways and rooms are short and safe with 4 mercs; foes often act before any merc; stress barely mattered in single fights.

**Steps 2–3 (the loop):** 6 bugs found and fixed by the playtest, 4 more by the audit (reserve deleting the old reserve, blind skill pick, Beneath-me double stress, Cauterize hurting allies, text, CLI prices; Beneath-me death crash at a check, stale deed flag, more/less adding up, coin cap display). 14 wins, 3 retreats, 1 death over 17 quests. Feel:
- the board with the reserve is a good weekly puzzle; the room at the end of a Medium is the best moment ("four HP bars against +80 stress");
- level-up picks give mercs personality; recruits feel flat (mostly 1★, Lv 1, repeated fallback lines until AI text);
- stress outruns recovery: rosters sit at 60 stress by week 13 by hand, 92–100 by weeks 8–12 with the auto-player (24 wins, 31 retreats, 3 wipes over 58 auto quests);
- Medium/Long rooms are a retreat-or-die gate (no HP between nodes, small heals, Death's Door with an ailment nearly fatal);
- gold is tight but alive by hand; Lv 1 recruits pull the board's bottom quest down where Beneath me hits everyone.
- Claude's week 1 (seed 101): flow clean (board → squad → fight → check fail "+1★" → win → XP → Training Hall reveals → recruit pull); a low-INT, Lustful merc ended the first quest at 81/100 XP and missed the first level up.

**Step 4 (AI text):** 347 calls for $0.077 over the step. Fixed: the model pasting field descriptions and family glosses back, traits listed as the description, repeated name initials and keepsakes (now dealt), numbers reaching a prompt, fail lines contradicting the cost, foe names lost on a pack rebuild. Left: some trait clichés and sticky orders. Recruit switch (12 each): AI picks took 9 of 18 background skills at the start vs 3 of 18 for engine picks.

**Step 5 prep (balance, working numbers only):** campaign Short / Medium / Long won 76 / 32 / 0% → 80 / 69 / 13%; week-15 mean stress 73 → 59; mercs on Death's Door who died 16% → 9%; deaths one per 17 weeks for a careful player. Long quests and short fights need designer numbers (proposals P1–P6 in `v4/test/balance/report.md`).

**Designer's first play (2026-10-25), notes and what they led to:** sprites missing in one session (a failed sprite-list load was cached; now retried); "need to be able to view ability details", "damage estimate … like damage 0-10" (D-0212 → D-0214: range on buttons, average only in details); "mercs should get a baseline HP increase per level" and "CON should give noticable hp" (D-0213; the re-run showed hits-to-down drifting 4.6 → 6.5 with level, so D-0217 sizes foe hits at the level's expected CON: flat 4.5–4.8); "move ally is too overloaded" (D-0215); "mine should work the same way as recruiting hall" (D-0216); "see what attribute a skill/ability is based on" (D-0218); "see ability mods" (D-0219); Sonnet as a second text provider (D-0211; side-by-side in `v4/test/sonnet-vs-luna.md`); the GUI lagged on a CPU loaded by other work (played from another PC via `npm run gui:lan`).

## Verdict

(Running while the designer plays.) The fight and the loop play right by hand; the open problems are balance (stress, attrition, speed) and design questions, listed in docs/NOW.md "Waiting on the designer".

## Next

The step-4 prose read, then the balance pass (v4-scope owed item 2) and the designer's own play.

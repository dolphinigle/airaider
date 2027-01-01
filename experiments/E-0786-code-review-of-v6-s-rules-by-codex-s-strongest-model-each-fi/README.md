---
id: E-0786
title: Code review of v6's rules by Codex's strongest model, each finding checked by Claude
date: 2027-01-01
status: done              # planned | running | done | abandoned
type: judge               # sim | playtest | lab | judge | research
question: Does a reading by another AI find real bugs in v6's finished rules that our tests miss?
verdict: 22 findings in the first round, 19 hold in the code, 3 on lag are unmeasured; 11 went to folder 1                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 172bbcb482                 # the commit or tag of the code it ran on, if any
---

## Question

Are there real bugs in the finished rules of v6 that the tests don't see? The designer, 1 January 2027: "ok go ahead. on the strongest model on codex right?" One pass now, one on the screens before the first playtest of the whole game; never all the time. If nearly all findings are wrong or small, the second pass is not worth it.

## Setup

`run.sh <snapshot> <name> "<part>"`: gpt-6.3-astra, effort high, read only, on a frozen copy (`snapshot.txt`, made by `git archive`; the old game beside it). Brief: `prompt.md`; answer: `schema.json`. First quests (Quests, Fight, Finds) and events (Events, Records, Week, saving), then the cost is looked at, then the other modules. Every finding is checked by Claude in the code; only what breaks a game, a save or lags goes to folder 1, the small ones are listed here.

## Result

Two readings side by side, 9 and 12 minutes, 1 January 2027, 15:46; the week's Codex use went from 15 to 18% meanwhile, drawing included. 23 findings, two of them the same: **22**. Claude looked each up in the code (read, not run): **none was plainly wrong.** All of them: [findings.md](findings.md).

- **11 for folder 1:** two crashes (a check with no room left, q1; nobody can go on a quest, q2), four on saves (two companies of one name share their files, e1; week starts after an older save was loaded, e5; a stop between two moves, e4; missing content opens the older save without a word, e6), a goal that can never be finished (e2), last week's quest conditions on new raids (q3), the Embassy's favour twice (e7), two collectors without news (e9), goals and achievements not written to the profile (e3, perhaps meant for step 7).
- **8 small ones,** real, can wait.
- **3 on lag,** unmeasured: saving three times a week (e16) is the one worth measuring.

## Verdict

Yes: another AI finds real bugs that the tests miss, mostly where two modules meet and in saving. The rest of the modules and, before the first playtest of the whole game, the screens are worth a round each.

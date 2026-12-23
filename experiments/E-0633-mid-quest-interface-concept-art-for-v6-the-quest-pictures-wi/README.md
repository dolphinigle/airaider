---
id: E-0633
title: Mid-quest interface concept art for v6: the quest pictures with their HUD
date: 2026-12-23
status: running
type: lab
question: What does the v6 mid-quest screen's interface look like over the accepted quest concept art (fights, curio checks, the boss)?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-12-23: "next i think is the mid-quest UI after that, we had the midquest concept art done but withtou the ui". It was asked first at pt 1952: "ok i want you to add one with mock ui. pls check v5 for what infos to show. in particular, the skill check ui you have there where its just a bar above is not great." The accepted quest finals (concept-art.md section 4, E-0607) have no interface. The fort screen's lessons carry over (E-0624, pts 2063-2079): the world gets about 90% of the screen, no wooden panel backs, only a dark see-through shade; designs drawn from the prototype's own screen copy it, so v5 gives the information list, not the look.

What v5 shows mid-quest (`v5/src/web/screens/Run.tsx`, `stage/actor.ts`): at the top the quest's name and place, the route (room N of M, a stop per node with its prize, the squad's face at the current stop), the foe type's weak and resist and the mods as chips, the odds ring, speed 1/2/4, Auto or Click, Pause, Skip, the log; at the bottom per merc the face, name, injuries this quest, HP, damage dealt (a live meter), kills, the battle item (used or not), and the bag "Gained so far" (gold, pieces, lost pieces); over the stage the check panel (the merc's face, skill and level against the quest's, a map bonus, the pass chance, the needle, Passed or Failed, at stake), the move cut-in with the merc's splash, the boss intro, the click gate, a foe's card on click; on each figure the HP bar with the shield in blue after it, a thin cooldown bar under it (pt 787), status markers, a speech bubble.

## Setup

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.

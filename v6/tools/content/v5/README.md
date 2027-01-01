# What v5 said of itself

`lists.json` holds v5's tables as its own code gives them: goods, recipes, buildings with every price worked out, research, needs, words, numbers (`P`). **With the paper's numbers in it, not v5's as it stands:** those are older in 31 keys ([balancer-todo.md](../../../../docs/balancer-todo.md), "v6 must take the derived numbers").

How it was made, 1 January 2027: a copy of `v5/` in `/mnt/work/airaider/airaider-data/v5-paper/v5`; there `tools/balance-apply.mjs --except=start.` until it said "0 changed" (three times: some numbers hang on others); then

    V5=$copy $copy/node_modules/.bin/tsx dump.mts > lists.json

`ladder.json` is the Prestige ladder as v5 puts it together from five of those lists (`ladder.mts`, run the same way).

`weeks.mts` lets that copy plan 240 weeks of goods; Work's tests compare ours with them. `fights.mts` lets it fight 600 fights and `foes.mts` make the foes of 600 more, for Fight's tests; `loot.mts` lets it pull loot 840,000 times, for Finds'; `quests.mts` says what 80 quests are worth and `walks.mts` takes 250 squads through one, for Quests'.

The copy stays: later tasks of v6 let it play and compare week by week.

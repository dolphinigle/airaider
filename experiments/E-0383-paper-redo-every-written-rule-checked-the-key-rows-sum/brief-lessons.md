# Brief: E-0383, the designer's balance lessons from the sessions that worked, checked against the records

The designer and Claude balanced airaider (prototype v5) together on 2026-11-17 to 11-19: the key table, balance pass 1 rounds 1-6 (E-0376), and the thrall rework (E-0378). That version played well. A pass on 11-20 (E-0380) and the loot rework (E-0382) broke rules the designer had taught, and the designer keeps having to correct Claude. Their ask, verbatim: "find our last balancing together session until the version before which was nice and ensure all the lessons there are properly written or smth".

**Your input:** `{FILE}` holds the designer's own messages from those days, timestamped, with Claude's replies left out. It's in `/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/lessons/`. Read all of it.

**Your job:** pull out every balance lesson the designer gave: a rule, a method, a correction ("no, ...", "WHY ...", "I DONT WANT THIS TO HAPPEN AGAIN"), an accepted exception (for example "level 1-2 can be negative, the starting goods cover it"), an averaging or anchor rule ("use the level 3 numbers"), or a target. For each one, check whether the records hold it **correctly and findably**. Records here means:
- `docs/design/balance.md`, with section 0 "Start here" and section 3 above all;
- `docs/design/balance-numbers.md`;
- the decisions D-1030 to D-1100 in `docs/decisions/`;
- `AGENTS.md`.

Work in `/home/irvan/airaider-fix`. Grep for the designer's key words and read the hits. Mark each lesson as one of:
- **WRITTEN**: it's there, verbatim or faithfully, and a balancer reading section 0 or the decision would find it. Cite file:line.
- **BURIED**: it's there, but only in a decision a balancer wouldn't read, or deep in a paragraph, so it's easy to miss. Cite it, and say where it should sit.
- **MISWORDED**: it's there, but softened, generalised or changed. Quote both versions.
- **MISSING**: it's not written anywhere.
- **SUPERSEDED**: a later ruling replaced it. Cite that ruling.

Don't count operational chatter (UI, art, git, a one-off number the designer later changed), only lessons about how to balance and the rules the balance must keep.

**Read-only.** Don't edit any tracked file and don't commit. Machine rules: never touch ports 5174/3211, 5175/3212, 5180/3213; never `pkill -f`; no OpenAI calls; don't read agent JSONL output files.

## Report (your final message)

Under 1,200 words:
1. A table with one line per lesson: the date and time, the designer's words (short quote), the status, where it is or where it should go.
2. The BURIED, MISWORDED and MISSING ones again, most important first, each with a one-sentence proposed wording for the rulebook (`docs/design/balance-rules.md`, to be written): the rule, the designer's words, the row or level it reads, and how a `--check` could assert it.

Close with one line: lessons found / written / buried / misworded / missing / superseded.

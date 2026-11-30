---
id: E-0421
title: Merge the week's AI calls into three (FT-058) and fold the recruit's ability call
date: 2026-12-01
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Should the week's AI calls merge into three (the run, the week's end, the week's start), and the recruit card take in its ability call, without costing more or losing quality?
verdict: Merge the run (before + after; about 28% cheaper a week, judged better 4 of 4, no outcome leak) and the week's start (all quest cards; about 20% cheaper, better 8 of 12, worse 2). Don't merge the week's end (the moment is too small to save anything; +15%, judged worse 5 of 8). The recruit + fight fold reads better (8 of 10), but in half of recruits the card's picks decide the fight call's deal, so it needs the engine to own those picks first (the designer's call). Nothing built.
decisions: [D-1191]        # decisions it led to or proposed, e.g. [D-0005]
commit: 632fd9625         # main at the start; nothing in the game changed
---

## Question

The designer, D-1103 point 781 (FT-058, verbatim): "add a todo to merge the quest prompts into one prompt instead of several prompts. same for run after, should be combined. in general, the prompts are: (1) run prompt. (2) end of week prompt. (3) start of week prompt (including quest generation)" and "but do report if combining them cause issues / make the cost actually higher". Then: "for the prompt you can go ahead and test it with an agent". Point 783 (verbatim): "for the recruit, why do you split ability generation from the recruit as two prompts?" (D-0561 item 8 kept them apart only as the smallest change.)

A merge is worth building only if, per group, it is not dearer per week, the cheap model keeps every field (no parse or schema failure, no field dropped or mixed between artifacts), and a blind judge finds its text as good. It is not worth it if a merged call fails more (one failure loses the whole group), costs more (a longer prompt, a bigger schema), or the cheap model's quality drops on the longer prompt. A merge that needs a re-roll breaks the single-shot rule.

Findings it touches: builds on "Profile fields can share one call, be validated apart" (E-0053) and "A new kind of AI line rides on a weekly call already asked at the right time" (E-0420); keeps "Cheap-model prompts: short plain instructions, word counts" (E-0218) and "Run lines written from facts the engine foresaw" (E-0216).

## Today's calls

From `v5/src/ai/prompts/*.ts`, the request makers in `v5/src/engine/text/ai.ts`, their hooks, the GUI queue (`v5/src/ai/browser.ts`), and the live log `v5/saves/ai-calls.jsonl` (5,295 calls, 2026-11-01 to 11-30; the luna rows are gpt-6-luna through the API, the only rows with real token counts; codex-luna rows carry the Codex CLI's own ~8k-token block and are not used for sizes).

| Call | Asked when | A week | Designer's group | gpt-6-luna tokens in / out (mean) | USD a call |
|---|---|---|---|---|---|
| run, before lines (`run:`) | plan confirmed, early (browser.ts `ask`); again whenever the plan changes; End week waits for it | 1.3 (116 before calls to 89 after calls) | 1 run | 450 / 188 | 0.000139 |
| run, after lines + end lines (`runAfter:`) | End week click (departure, needs the foreseen run); the run waits for it before node 1 | 1 | 1 run | 646 / 284 | 0.000207 |
| report bubbles + the next paper's headline comments (D-1187) | the week resolves (run's end, or End week with no quest); re-put once the prepared week stands | 1 | 2 week's end | 368 / 285 | 0.000180 |
| moment of the week (D-1127) | the week resolves, same tick as the report | 1 | 2 week's end | 252 / 102 | 0.000076 |
| quest card, one per new board quest | End week click (the prepared week, D-0721); the board waits for them (prepPending) | 3 | 3 week's start | 415 / 293 | 0.000188 |
| recruit card | a Stranger's reveal; a prepared week's hidden recruits at the End week click; starters at new game | about 1 in 6 weeks (captured games) | none: an event, not a week step (rides with the start when it is a prepared week's) | 941 / 598 | 0.000393 |
| abilities (fight call) | after the recruit reply lands (applyRecruit reads its picks); also when a merc gets a new battle skill from an item | with each recruit | none (point 783: fold into the recruit) | 332 / 168 | 0.000117 |
| relic lore | a relic revealed; the Warehouse combine at End week | rare | none: on reveal | no luna rows | small |
| building theme | the player themes a building | rare | none: player action | small | small |

Today's weekly spend at P.ai.price (0.1 / 0.5 USD per million): run 0.000387, week's end 0.000255, week's start 0.000564, recruit 0.000085 a week averaged: **about 0.0013 USD a week, 0.13 USD for a 100-week game.** gpt-6-luna's output is mostly reasoning (effort low): a quest card's answer is about 34 tokens of 293. Every luna call since 2026-11-19 answered (0 fallbacks in about 950).

## Setup

- **Weeks:** `capture.ts` plays seeds 1 and 6 for 30 weeks with the auto-player, AI off, and keeps every request the engine asks (its last version). The ability call is asked only after a recruit reply lands, so with the AI off it is asked on a copy on the engine's own picks. Four weeks: seed 1 weeks 4, 16 and 29 (squads of two; reports of 3, 6 and 7 speakers with paper comments), seed 6 week 17 (a solo squad; a pair and a relic find on the board). The auto-player's boards are all easy, so week 29's board was made richer by hand: a boss and a twist on card 1, a boss and the Western Kingdom's envoy hook on card 2 (`render.ts`). Five recruits: a starter (seed 1 m1), strangers with a two-skill battle pick (s1 m35), a three-skill work pick (s1 m43), a battle and a work pick (s6 m34), a work pick (s6 m91).
- **Prompts:** `render.ts` renders today's prompts (the game's own `promptFor`) and the merged ones (`merge.ts`) into `prompts/<bundle>/separate-*.txt` and `merged-*.txt`. A merged prompt keeps each artifact's field lines, word counts, samples and voice rules, said once where they are shared:
  - **run:** one call at departure. The plan-time step lines and the foreseen facts go on one line a step ("... Then: Eilaria tried it and failed ..."); each step has `before` and `after`; intro and reward as today.
  - **week's end:** the report prompt as today, then "the moment of the week, for the company paper: its own piece, apart from the remarks above ..." and a `moment` field.
  - **week's start:** the shared field rules once, then one line a card (`q1`, `q2`, ...) with its foes, place, job, foe count, boss word, atoms, twists, pairs, finds; a faction card opens with its envoy's hook rule.
  - **recruit:** the recruit prompt as today, then a `fight` block with the fight call's lines (class, style, element, weapon, the three moves, mods, `moveName`).
- **Zero-context readers:** one Opus agent per merged prompt (s1w29 run, end, start; s1 m35 recruit) read it cold. Their points that the merge caused were fixed before round 2: the run's before line now says it "gives no hint of what happens there", and its example's before line no longer foreshadows; the moment is "its own piece, apart from the remarks above"; a faction card's envoy block comes first on its line (after the finds it read as a find: "A sealed letter" became a drop in round 1); the fight block moved after the card's closing examples, and its `name` became `moveName`. Points the readers raised that today's prompts share were left alone (the moment sample is 9 words for a 10-20 rule; the faction sample names another king and "the Second").
- **Calls:** `call.ts`, every prompt once through Haiku (`claude-haiku`, the game's own claude transport, no OpenAI), three at a time, single-shot. Round 1: 55 calls; round 2: the 17 merged calls again after the readers' fixes (`prompts-r1/` keeps round 1's merged prompts). 72 Haiku calls in all.
- **Scoring:** `evaluate.ts` cuts each merged answer into its artifacts and runs the engine's own reply check (`auditAi`) on each: a rejected field keeps its fallback in the game. Tokens are counted one way for both: chars / 4 of system + user + schema in, of the answer out; Haiku's own usage beside it (its input carries the CLI's block, about 1,050 tokens a call, fitted in `summary.py`; its output includes its thinking). `summary.py` projects gpt-6-luna cost: today's mean luna tokens per call times calls a week; merged = the one-call-per-artifact tokens times the measured merged/separate ratios (prompt size; Haiku's output, thinking included, as the stand-in for luna's reasoning).
- **Judges:** `judge/<group>.md`, one blind Opus judge per group, each item A vs B in hash order (`judge/key.json`), against the separate prompts' rules: which reads better, rule breaks, outcome leaks (run), anything dropped or mixed between artifacts.

## Result

### Numbers per group (four weeks, five recruits; round 2's merged prompts)

Tokens are summed over the bundles.
- "est" is chars / 4 (system + user + schema in; the answer out). It is the one count used for both variants.
- Haiku's own counts: input without the CLI block; output including its thinking.
- Rejected: fields the engine's own check would send to fallback.
- Latency is Haiku's, in seconds. "Today" is the slowest call of the group, since those calls run in parallel. The recruit is the exception: its fight call waits for the card, so the two times are summed.

| Group | Calls a week, today -> merged | est in, today / merged | est answer out | Haiku in | Haiku out (thinking) | Rejected, round 1 / round 2 (today; merged) | Latency, today / merged | gpt-6-luna USD a week, today / merged |
|---|---|---|---|---|---|---|---|---|
| run (before + after) | 2.3 -> 1 | 6,421 / 5,201 (0.81) | 817 / 791 | 13,956 / 8,501 | 12,416 / 9,975 (0.80) | 0 / 0; 0 / 0 | 9.9 / 12.5 (max 17.0) | 0.000387 / 0.000278 (range 0.000278-0.000325) |
| week's end (report + moment) | 2 -> 1 | 2,979 / 2,913 (0.98) | 459 / 450 | 4,447 / 4,479 | 6,593 / 7,935 (1.20) | 0 / 0; 0 / 0 | 8.4 / 10.1 | 0.000255 / 0.000294 (range 0.000254-0.000294) |
| week's start (3 quest cards) | 3 -> 1 | 3,436 / 2,831 (0.82) | 553 / 559 | 4,710 / 4,351 | 14,189 / 11,361 (0.80) | 0 / 0; 1 / 0 | 8.3 / 13.8 (max 20.7) | 0.000564 / 0.000454 (range 0.000454-0.000542) |
| recruit + fight call (per recruit, one recruit in six weeks) | 2 -> 1 | 8,705 / 8,500 (0.98) | 1,084 / 1,094 | 14,063 / 13,971 | 16,409 / 17,523 (1.07) | 0 / 0; 5 / 0 | 18.4 / 16.9 | 0.000085 / 0.000089 |
| **all** | **7.3 -> 3 (+ recruits)** | | | | | | | **0.00129 / 0.00112 (x0.86)**: 0.13 vs 0.11 USD for a 100-week game |

The luna range:
- Low end: the measured output ratio applied to luna's reasoning.
- High end: no saving on reasoning at all.

Luna's output is mostly reasoning, and only a luna run can measure that. The merged call's own answer is the same size as its parts' answers.

- **Where the saving comes from.** Each call re-sends its system prompt and voice rules; a merge sends them once. That pays where the parts share a lot:
  - the run: its header, squad and voice rules;
  - the quest cards: their field rules.

  It does not pay where one part is small. The moment of the week is 250 tokens: merged into the report, it saves about 60 tokens, and the model thought a little more.
- **The run merge also ends re-asks.** Today the plan-time call is asked again whenever the plan changes. The log shows 1.3 before calls per run, and run:q293 was asked four times on 2026-11-30. One call at departure is asked once.
- **Failures.** Round 2: no parse error and no rejected field in any of the 17 merged answers. Round 1, before the zero-context fixes, had two failures:
  - The merged recruit dropped the fight's `name` field in 5 of 5 answers. The card's own name was the first thing named. Renamed `moveName` and moved last: 0 of 5.
  - One merged board read the faction's "A sealed letter" as a second find and packed two drops into one string. Fixed by putting the faction's block first on its card.

  Today's luna calls answered every time since 2026-11-19 (0 fallbacks in about 950). So a merge's "one failure loses the group" costs nothing measurable now. When the answer is cut apart, each artifact still keeps its own fallback and its own field checks, so a bad field in one card loses only that field.
- **Timing.** The waits stay where they are today, and each becomes one longer wait:
  - The week's start already waits for every card (prepPending). Haiku: 13.8 s merged against 8.3 s today.
  - The run already waits for the departure call before node 1 (Run.tsx AFTER_WAIT_MS). Haiku: 12.5 s merged against 9.9 s today.

  Luna's calls take 3-4 s today. The run loses its plan-time head start, but End week no longer waits for it. All calls stay well inside the game's 60 s timeout.

### Blind judges (Opus, A/B in hash order, unblinded with judge/key.json)

| Group | Merged better | Today better | Tie | Notes |
|---|---|---|---|---|
| run (4 runs) | 4 (all narrow) | 0 | 0 | No before line leaks the outcome, merged or not. Both sides break the number rule: today has "Fifty-fifty odds" and a 10-word bubble; merged has "Three of them". |
| week's end (4 reports, 4 moments) | 2 (one report, one moment) | 5 (two reports, three moments) | 1 | One merged report got the facts wrong: "We climbed out of that" while the company is still one of the lowest, plus invented "new contracts". Neither variant mixes the remarks with the moment. The judge saw "no systematic difference"; unblinded, today's calls won 5 to 2. |
| week's start (12 cards) | 8 | 2 | 2 | Nothing leaked between cards. Today's cards broke the drop rule twice (a relic became "a sackcloth wine flask" and "a tarred sailcloth lantern"), and one named foes missing from its foe list. The merged cards broke no rule. Both share the same hook template and copy job phrases. |
| recruit (5 cards, 5 fight answers) | 8 (3 cards, all 5 fight answers) | 1 (a card) | 1 | Merged move names are plainer and say what the move does: "Finish the wounded", "Dull their edge" and "Needle Jab", against today's "Steady Bolt Down", "Velvet Kiss Cut" and "Flying Needle Stitch". The weapon follows the card (a painter's "ink-stained brush staff"). |

### The recruit fold's dependency (point 783)

The fight call reads what the card call picks:
- Its deal (class, three moves, styles, elements, mod offer) is rolled in `repick` from the battle skills the card's reply picks.
- An untrained merc's improvised attack uses its best skill, which the card's work picks can change.
- `applyRecruit` asks the fight call only after the card's picks land.

In the log, 58 of the last 118 recruit prompts carry such a pick: a battle pick, or work picks for a merc with no combat skill. A one-call fold must deal the fight before the picks, so one of three things happens:
- The fight shown belongs to a skill the card may not pick. Here, the merged card for s1 m35 picked Magic + Melee because the fight block said "They fight as Magic"; today's card picked Melee + Ranged.
- The prompt lists a fight deal per candidate skill, which makes it longer.
- Those picks move to the engine.

Starters and recruits with no such pick (about half) fold cleanly.

### Samples

The run, seed 1 week 16 (Patik and Eilaria; they pass the cod kegs, and Eilaria is left badly hurt):

```
today   intro  m1: Mermen gathering in the frozen fjord. Fascinating! / m35: Dust is thick here. Let's be careful.
        n1 before  actor: Slick kegs and cod. Rope's just above. Climb.
        n1 after   m35: Got the rope. Mostly luck. / m1: Rope's still rope, Patik. Good work.
        n2 before  m1: Elite thrower, my favorite kind of trouble.
        n2 after   m35: Thrower's down! Eilaria, you're hurt. / m1: Badly hurt, Patik. Still breathing, though.
merged  intro  m1: Mermen by the frozen fjord. Hunt's on. / m35: Dust in the air. Stay close.
        n1 before  actor: Kegs and cod ahead. Shouldn't take long.
        n1 after   m35: Rope's ours. Didn't even slip. / m1: Told you, Patik. You've got the knack.
        n2 before  m1: Coral shrine ahead. Something's waiting inside.
        n2 after   m1: Ow. Think my ribs went. / m35: Eilaria! Sit down, I've got you.
```

The week's start, seed 1 week 29 (the faction card):

```
today   "By royal decree of His Majesty King Edmund Hale: the company is hereby called upon to avenge the lost garrison, slain by mermen in the frozen fjord."  drops: "a sackcloth wine flask from the drowned hall"
merged  "By order of His Majesty King Edmund Hale, the company is hereby charged to avenge the fishers the mermen slew in the frozen fjord."  drops: "a sealskin-wrapped common relic from the ice-bound longhouse"
```

## Verdict

Per group:

- **Run: merge.** One call at departure says the plan-time and departure prompts once:
  - 19% fewer prompt tokens and 20% less model output;
  - no re-asks when the plan changes;
  - about 28% cheaper a week, with no failures;
  - judged as good or better in every run, with no outcome leak once the prompt says the before line "gives no hint of what happens there".

  The cost: the plan-time head start is gone, so the run's first node waits on one longer call instead of the departure call.
- **Week's start: merge.** All the board's cards go in one call:
  - 18% fewer prompt tokens, about 20% cheaper;
  - judged better 8 to 2;
  - no card's facts leak into another once a faction's envoy block leads its card.

  The board waits on one longer call at the End week click, where it already waits for all its cards.
- **Week's end: don't merge; it is already merged where that pays.** The paper's comments already ride on the report's call (D-1187). The moment of the week is a 250-token call. Folding it in:
  - saves about 2% of the prompt;
  - made the model write a little more, so the projected cost went up (0.000255 to 0.000294 USD a week);
  - lost on text: the judge preferred today's 5 to 2.
- **Recruit + fight call: merge only once the engine owns the picks that decide the fight.** The fold reads better (judged 8 to 1, with move names plainer and tied to the card) and costs the same. But in about half of recruits, the card's battle or work pick decides the fight call's deal, so one call cannot deal the right fight. The designer decides between three options:
  - let the engine pick those skills, with the model keeping its text;
  - keep two calls for those recruits only (two code paths);
  - keep two calls for every recruit.

Nothing was built, for three reasons:
- The money is tiny either way: about 0.13 against 0.11 USD for a 100-week game on gpt-6-luna. The merges are about the prompt count and the waits, not cost.
- The sample is small: four weeks and five recruits, with Haiku standing in for gpt-6-luna.
- The designer asked for this report first.

The build for the run and the start can stay in the orchestrator. The engine keeps one request per artifact, each with its own fallback and checks. The AI layer asks one call for a group of waiting requests and cuts the answer back into one aiText command per request, as `merge.ts` and `evaluate.ts` do here.

## Next

- The designer decides two things:
  - whether to build the run and start merges;
  - for the recruit fold, who picks the skills that decide the fight: the engine, or two calls kept for those recruits.
- If they are built: run one sample week through the real luna API (a handful of calls) to read luna's reasoning tokens on a merged call. That is the one number Haiku cannot stand in for.

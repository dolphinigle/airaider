---
id: E-0013
title: Quest design: board, node lines, rewards, failure, economy and writer lab
date: 2026-10-24
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: "What quest shape (stars, expiry, node lines, rewards, failure, injuries, gold) gives a Darkest Dungeon week loop where losing costs gold and picks are real choices, with light AI text on engine numbers?"
verdict: "Quest design for v4 decided: D-0131 structure (star ladder x1.1, lengths, checks, retreat/wipe, injuries, value-split rewards), D-0132 writing (engine picks, AI writes on Luna), D-0133 price sheet (DD-calibrated), D-0134 Prestige x1.4 + deed quest (proposed)"
decisions: [D-0122, D-0123, D-0124, D-0125, D-0126, D-0129, D-0130, D-0131, D-0132, D-0133, D-0134]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Step 4 of the plan (NOW.md). The designer ruled the frame (D-0122): 3 random quests a week, level + stars + expiry, reserve one (a new reserve replaces it), losing injures the goers, each merc quests, rests or gets healed each week, rewards mostly gold, rarely materials, a gold recruit gacha, light action writing on engine numbers. Claude proposes the rest: what a star means, expiry, node lines, check nodes, retreat, failure pay, injury traits, gold numbers and the writer prompts.

What would change our minds: star budgets that leave quest odds flat across stars (stars mean nothing), an economy where one loss spirals or losses cost nothing, or writing that reads novel-like or templated.

## Setup

- **A, stars (sim):** the E-0012 sim (DD math), quest shapes by squad size, threat budget × m, Lv 1/5/10: quest win, downs (injuries) per merc, retreat split. `exp/a-stars.*`.
- **B, writer lab:** card prompt (board) + run prompt (departure), Sonnet as the cheap-model proxy, a context-free Opus verifier per prompt. `exp/b-writer/`.
- **C, economy (sim):** the week loop on A's tables: gold, injuries, recruits, benched weeks. `exp/c-economy.*`.

## Result

### Tone (designer, 2026-10-24)

Claude showed three voices on one quest: A tavern posting (blunt prose), B arcade callouts, C grim narrator one-liners. Designer: "your tone is incorrect by far"; "arcade callouts is closest"; "A and C are terrible". The target is E-0001 run 1 ("Suddenly a bear appears!", "Arrows from the treeline! An ambush!"); in-quest lines read like "A bear appears! (combat begins)" and "You need to cross a broken bridge! <engineering check>", and images carry the rest. Claude's reading: one plain line per moment saying what is there or what happened; exclamations fine; no metaphor, mood words or wordplay (B's "swallows half the chapel" was too cute); the engine prints the tag. Rounds after that: designer "you used ! too much?" (then: "!" only when something jumps out); "\"The priests wants them stoppped\" is worse than the erarlier, STop them! though. i think combination is good." Working rules (third sample, awaiting the read): card hook = the situation + a short order with "!" ("Make them stop!"); node lines get "!" only when something jumps out, else a plain sentence; results are plain sentences of what the merc did. **Designer: "yup those are excellent."** Then: "since we dont have images in v4, can you add icons or ascii images or somethign": Claude proposed emoji (engine icons per node type, check skill, family and effect; the AI picks one scene emoji per line; the image prompt is still written and stored), awaiting the read.



### A: what a quest star does (`exp/a-stars.md`, `exp/a-stars.mjs`)

E-0012 sim, decided default rules, heuristic player, 15% breather, n=1000 per cell, shapes S1 / S2 (FIGHT–CHECK–FIGHT), M3 (+ ??? + ROOM), L4 (+ FIGHT + ROOM + BOSS). Quest budget × m swept 0.7–4.
- **One ladder: m = base(shape) × 1.1^(★−3).** Bases L4 0.90, M3 1.45, S2 1.85. Fresh-seed check against 97/92/85/75/62: L4 95/92/87/78/65, M3 98/94/87/75/62–67, S2 95/94/85/72/66. Level barely matters (Lv 10 L4 3–5 points under).
- **The boss carries the risk:** L4 quest win ≈ boss win; boss-less quests only bite when each fight costs 27–47% of squad HP. The bases differ because of the boss, not squad size (L4 minus its boss ≈ M3).
- **S1 (one merc, one foe) doesn't ladder**: odds jump when the one foe's role or star changes. Set its foe's star directly instead.
- **Injuries track risk:** downs per merc 0.05 at 97% win → 0.45 at 62%; stress at the end 10 → 35 per merc (L4).
- **Foe stars show up at 4–5★:** quest 1–3★ reads as more or bigger foes, 4–5★ as starred, modded ones.
- **Retreat rule** (retreat if anyone is down or mean HP < 35%) turns a quarter to a third of wipes into retreats, −2 to −6 win points.
- **1–2 levels under** costs 5–23 and 18–56 points; the rollout player gains +10 (3★) to +20 (5★) on boss quests, so skill matters most there.


### C: the gold economy (`exp/c-economy.md`, `exp/c-economy.mjs`)

Week-loop sim on A's outcome tables: 3-quest board, reserve, expiry, injuries, stress, rest/treat/calm, designer XP curve, recruit gacha; 40 weeks × 2000 runs; sensible, greedy and cautious players. Prices in quest pays P(L) = 100 × (1 + 0.25(L−1)) (an on-level 3★ 4-merc win).
- **Recommended: treat an injury 0.12 P, calm 50 stress 0.10 P, recruit 3 P.** Fixing a 4-merc wipe costs 0.88 P (about 1.4 weeks of income at week 20) plus the lost pay. Fresh seeds hold within 1 point.
- **Higher heal prices don't drain more gold:** the player takes less risk instead; healing + calming stay at 20–25% of income. The recruit price is the one cost the player can't dodge, so it sets the surplus (38% sensible, 23% greedy, 34% cautious at r = 3).
- **Risk is priced:** greedy earns less (96 vs 105 a week), heals twice as much, 6 breakdowns per 10 weeks vs 1. Spirals need greed and dear healing (sensible ≤ 0.5% everywhere; greedy passes 5% from t 0.18).
- **Gold piles up once the roster is full (~week 25):** bank 415 / 500 / 1767 at weeks 10 / 20 / 40. The forge and buildings must arrive as mid-game sinks or a wipe stops hurting.
- **5★ is always the best bet** at pay ×1.7: a healthy squad's EV rises with stars. ×1.5 would level it with 4★ (not run).
- **Reserve is lightly used** (used 25%, expires unused 31%): a fresh board of 3 usually beats last week's leftover, so time pressure is mild.
- Placeholders that matter: stress per quest (×2 stress → surplus 24%, greedy spiral 5%), the above-level bonus.

### C2: the whole gold system priced (`exp/c2-economy.md`, `exp/c2-economy.mjs`, `exp/c2-search.mjs`)

C2 runs the `exp/c2-spec.md` structure on C's outcome model: 80 weeks × 1000 runs, with sensible, greedy and cautious players. Every `?` is now priced, and the sheet passed a self-check on fresh seeds.
- **Sheet:**
  - lengths 0.55 / 1 / 1.8;
  - r0 20 gold, g 1.3, m0 0.15;
  - hire h 0.25, buy b 1, merchant k 2, forge f 0.2 (DD's ladder);
  - treat t 0.10, calm s 0.25;
  - level-up u 0.10, building c 0.4;
  - Prestige p0 0.12 × P(top) × **1.4**^(k−2).
- **Targets met:**
  - Tier III / V / X at weeks 8 / 23 / 75, with 74% reaching X by week 80;
  - fixing a 4-merc Long wipe costs 2.5 weeks of income;
  - spirals: 0.5% for the sensible player, 4.2% for the greedy one;
  - recovery takes 35% of mid-game spend;
  - the bank holds 1.7–2.1 weeks of income through week 60 and 3.5 at week 80;
  - 5★ is the top-EV pick only 39% of the time, and is taken 59% of the time when the roster is healthy against 33% when hurt.
- **The spec's structure breaks on Prestige.** At ×1.6 growth, Tier X is reached in ≤ 3% of runs at any p0, and the bank climbs to 16–23 weeks of income. Four fixes are measured:
  - ×1.4 growth;
  - a **deed quest** the Notice Board offers at least every 2 weeks;
  - gold-only Legendary tiers;
  - recovery slots below the squad cap count as a bottleneck.

  D-0130's "Tier X ≈ 150 quest pays" can't fit 80 weeks. **Needs a designer ruling.**
- **Misses:**
  - hiring is never the main early sink: 6 beds and 3 starting mercs leave room for only about 3 early hires;
  - Prestige is paced by its deeds, and tiers II–VI cost under a week of income;
  - DD's t of 0.15 spirals the greedy player at 14%;
  - the merchant is not a sink (1% of spend; k doesn't matter).

### B: who picks the route's content (designer: "engine pick things first then ai tell story" or AI picks, or a combination)

`exp/b-writer/`: `deal.mjs` (inputs + prompts per arm), `run.mjs` (gpt-5-mini, the v3 game model, reasoning low, JSON mode; ~70k tokens a run), `render.mjs` (player view). Card call once per quest, then one run call per arm on the same card. Arms: **E** engine picks check skills and foes, the AI writes; **A** the AI picks each check's skill (from all 24 checkable skills) and each fight's foes (engine count), then writes; **C** the engine offers 3 shuffled skills per check, the AI picks one. Variety seeds: v3's single-word atom pools (`keywords-v3.json`, from v3-final `src/ai/keywords.ts`: 1 quality + 1 thing/person/occasion per quest; v3's bond/tie axes left out as story-ish).

- **Round 1, a keyword per check node** (12 quests, `samples/b-arms-pernode.txt`): obstacles came from the node word, not the premise (a cow at a cult well, timber at the docks); engine skills met them awkwardly (Lightning Magic "zaps the cupboard"). Designer: "for word you probably want to make it QUEST WIDE not per ecnounter … otherwise it will cause storywriting inconsistenty issues?" Agreed: keywords are quest-wide only.
- **Round 2, quest-wide keywords** (16 quests × 3 arms, 24 checks each, `samples/b-arms-questwide.txt`):

| arm | distinct skills in 24 checks | top skill |
|---|---|---|
| E engine picks | 15 | Survival, Fire Magic 3 each |
| A AI picks | **8** | **Perception 9** (no Cooking, Smithing, Doctor; 1 magic) |
| C pick 1 of 3 | 13 | 3 each |

  With the premise as the only seed, the AI invents an obstacle for any dealt skill and it reads fine (a sealed hatch → Fire Magic melts the lock; green sigils → Holy Magic). Left to pick, it collapses onto Perception and Thievery, so most check skills would never appear and the preview stops being a squad puzzle (D-0059). Foes stay engine-built anyway (D-0119, D-0120); with engine counts the AI obeyed 36/36, and E's lines name engine foes naturally. One misfit left in E: a skill that fits no place (Streetwise in a crypt was written as a search). Fix: the engine draws a check's skill weighted by the place (Streetwise in towns and harbors, Animal Companion on farms), not by the AI.
- Round 1 also showed C's position bias: 11 of 18 picks were the first option (shuffled in round 2).
- **Tone gaps seen in every arm, for the designer's read:** lines run long and stack clauses ("A hulking Brute barrels through the gate, a Lookout cranes his neck and a Cutthroat slips from shadow!"); pass/fail lines restate the engine's effect ("making the next fight harder", "gains stress"); titles paste the keywords ("Wronged Fern Orchard", "Faded Peace Road"); some similes ("eyes like wet coins"). Engine bug: plural "Crossbowmans".

- **Round 3, GPT-6 Luna (D-0124), fights as family + count only** (16 quests, arm E, `samples/b-luna-familyonly.txt`). Designer: "i dont think you want to specify the exact monsters like that or do you?" and, on the tone gaps, "its not too wordy" (no length cap). Fights now pass only "3 Undead" (the fight screen shows exactly who; D-0120 renames foes per quest, so exact names would clash). Luna reads plainer than gpt-5-mini and close to the approved sample; ~15k run-call tokens for 16 quests. Gaps: hook orders template (6/16 "Drive them out/off!"), `{merc}` leaked into 7 node lines, Streetwise in a chapel again. Planned fixes (engine side): a dealt goal kind per quest (clear, rescue, retrieve, hunt, destroy) for hook variety; `{merc}` scoped to pass/fail; place-weighted skills. Prices verified on OpenAI's pricing page: Luna $0.10/$0.50, gpt-5-mini $0.25/$2, Sol $2/$10.
- **Designer, on order:** "shouldnt the monsters be decided after ai creatse the story?" Claude: the engine fixes family, budget and packs before; the story then names and flavors the foes (D-0120). Composition after the story hands the AI choices it collapses on (this lab) or breaks budgets with (E-0012 r5).

- **Round 4, Luna, engine fixes** (`samples/b-luna-r4.txt`): a dealt goal kind per quest (clear, rescue, retrieve, hunt, destroy, stop) → 16 hooks, 14 distinct orders (was 6/16 "Drive them out/off!"); "a line speaks of the squad as a whole" → `{merc}` in node lines 7 → 0; place-weighted skills (`PLACE_TAGS`, `SKILL_WHERE`: Streetwise only in towns, Survival in the wild…) → 18 different skills in 24 checks, no misplaced one.

- **Round 5, ticket lines (D-0126), Luna:** the run call writes one line per dropped ticket. Bare `ticket: recruit` read as a found object ("Found in a bandit stash"; "The squad earns a recruit ticket"). Input-shaped: "a recruit is someone the squad freed, met or won over who wants to join; a material is something worth forging the squad took"; the game builds the person or material from the line later, so skills, looks and kind stay unsaid. Then people read as people ("Freed from a bandit cart beside the ford, a captive agrees to join the squad."). One quest put its rewards in as extra route nodes; naming the output key `rewards` like the input fixed it (14/14 lines, 0 extra nodes). Claude's call: the recruit or material is generated at the pull with the ticket line as its seed, so the line never contradicts what comes out.

## Verdict

Quest design is decided for v4. The designer ruled the frame (D-0122, D-0123, D-0125, D-0126, D-0130); Claude decided the rest from A, B, C, C2 and the Darkest Dungeon research: structure (D-0131), the writing pipeline (D-0132), the price sheet (D-0133); the Prestige numbers wait on the designer (D-0134, proposed). Base building came along (D-0127 → D-0129, delegated). Gaps carried forward: the merchant and mine aren't real sinks until the forge wants materials; reserve pressure is mild in the sims.

## Next

Equipment design (NOW step 5): the forge replaces C2's stand-in and should make materials scarce enough that the merchant and the mine matter; then re-run C2 and the E-0012 calibration. Playtest the reserve in v4.

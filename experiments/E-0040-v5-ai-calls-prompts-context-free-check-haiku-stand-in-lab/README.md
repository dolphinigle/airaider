---
id: E-0040
title: v5 AI calls: prompts, context-free check, Haiku stand-in lab
date: 2026-11-02
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do v5's AI calls, written short for cheap models, parse cleanly to a zero-context reader and produce valid, on-voice output from the Haiku stand-in with the engine's checks?
verdict: Yes. Haiku answers all eight call kinds as valid JSON (146 of 148 calls landed; 2 failed in the transport), and after six prompt fixes the voice is on target. Variety still needs dealt inputs: free quest hooks and boss names collapsed until the engine dealt a goal and a boss word.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0323 stage 6, D-0309 (every v4 call kind, short backstories, building themes), D-0278 (short prompts for cheap models). Tests use Claude stand-ins, never the OpenAI key.

## Setup

Build (stage 6, uncommitted at the time of writing): eight call kinds (quest, run, recruit, abilities, relic, material, forge, theme), engine side in `v5/src/engine/text/ai.ts`, prompts in `v5/src/ai/prompts/`, rendered by `npm run -s cli -- prompts --seed 7` to `v5/test/prompts/*.txt` (system + user: quest ~1880 chars, run ~1770, recruit ~1050, abilities ~840, theme ~690, forge ~630, material ~530, relic ~490).

Build smoke (2026-11-02, Haiku stand-in through the claude CLI, seed 5): `new --ai haiku` (3 starters, 3 quest cards, 4 abilities), then `do q1 fill ok end goall`, `do rv1`, `theme Farm …`: 16 calls, 16 ok, 0 partial, 0 fallback, 4–18 s each. Seen and fixed in the prompts before the lab: foe names came back plural and lowercase (now "one per kind, singular, as \"Bone Hound\""), one backstory in the first person (now "about them"), a quest drop line said "son" while the reveal rolled a woman (now "call a person by their trade or their look").


Lab (2026-11-02, Haiku stand-in `--ai haiku` through the claude CLI, never the OpenAI key): one seeded game, `new --seed 11 --save saves/ai.json --ai haiku`, then `auto --weeks 6`, `auto --weeks 4` and `auto --weeks 3` (13 weeks), plus `theme` on Farm, Mess Hall, Inn and Work Yard. The game never built a Smithy, so forge never fired in play. To cover forge, and for the head-to-head, `call-kinds.mts` (this folder) sends the `prompts` sample requests (`cli/ai.ts` `sampleRequests`, seeds 7-10) through the real `aiCommand` (prompt, transport, `auditAi`, call log). Sonnet comparison: the same script, every kind on seeds 7, 8 and 9, plus quest and run on seed 10. The full call log is in `raw/calls.jsonl` (gitignored). The kept samples are in `samples/calls.jsonl`: the last two calls per kind and provider, plus the best in-game run.

Calls: Haiku 122 (quest 46, run 17, recruit 14, abilities 14, relic 14, theme 8, material 5, forge 4), Sonnet 26 (quest 5, run 5, recruit 3, abilities 3, relic 3, material 3, forge 3, theme 3).

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

### Context-free check (2026-11-02)

A zero-context Opus reader read each rendered prompt (`cli prompts --seed 7` and `--seed 8`) before the code, answered as the small model would, then fixed the prompt code and re-read.

Sizes, system + user chars, before → after. Seed 7: recruit 1051 → 1006, quest 1877 → 1788, abilities 835 → 840, relic 491 → 502, material 528 → 528, forge 633 → 622, theme 690 → 731, run 1767 → 1714 (all eight: 7872 → 7731). Seed 8: recruit 1270 → 1225, quest 1669 → 1580, abilities 813 → 805, relic 541 → 536, material 520, forge 626, theme 703 → 744, run 1781 → 1728 (7923 → 7764).

Problems found and fixed:
- **Engine status words leaked into the move list** (abilities): "Weak on the foe", "Weak+", "Strength on an ally", "Passive: the merc…", "hits Fire to the target". `plainEffect` now writes plain verbs: "hits, badly weakens the foe", "hits the target with fire", "and the merc always takes less damage".
- **Run foes line stacked three colons** ("Foes: humanoid foes: bandits, raiders, cultists: Cutthroat, Deserter; the boss: …"). Now "Foes: Cutthroat, Deserter (humanoid foes: …). Boss: …".
- **"line: the moment they show up"**: "they" could read as the squad. Now "the foes" / "the boss".
- **Run voice sample named a merc ("Brann swims across…")** while pass and fail must write {m}. The sample now writes {m}; the challenge sample's pass no longer repeats "ties off a rope", so two samples don't push one phrase.
- **Quest: "Swarm and Single target never go together" when only one twist is picked**: noise. It shows only when two or more twists are picked from a deal holding both.
- **Quest drops sentence broke mid-list** ("in this order: a plain recruit. A few words…"), and "plain" (the star word) read as the style word. Now one sentence, "(a common recruit)", "in this order" only for two or more finds. Foes line trimmed (the "one per kind" repeat, "the foes" in "fitting").
- **Relic's wild quality was bare** ("It has Thunder about it", "It has Classical about it": a style, an element and a skill all read the same). Now "It carries thunder." / "Its look: Classical." / "It helps with Mining (digging and rock)." Subtype "none" reads "none (just furniture)". "lifts the people" → "helps the people".
- **Forge named the new knack twice** ("It helps with Performance. The forge woke a new knack in it: Performance."): the knack is already in the kit's skills. The helps line now lists the other skills, and every skill has its gloss.
- **Recruit skins listed "their school of magic, or their beast" for weapon-only deals**: now only the kinds the deal holds. "the look their bedroom wants" → "the style they want for their bedroom"; "in their own words, one or two words" → "their exact old trade, one or two words, narrower than Hunter".
- **Abilities grammar** for one mod ("the one touch that shape the move… and its touches"): now "the touch that shapes the move… and its touch".
- **Theme engine terms**: "a Nature job" → "working with Nature (plants and weather)"; "the look its relic slot wants" → "the look a relic here should have"; "worker traits this place suits best" (reversed) → "the worker traits that suit this place best".

Still open (not fixed, for the lab to watch): the abilities mod offer can deal Heavy (slow but huge) beside Quick (faster) with two to take, and nothing steers against picking both; the drop-line samples ("a scarred deserter from the salt marsh", "a rusted box from the drowned chapel") are sticky and may come back verbatim; the theme trait deal can be all flaws (Dim, Reckless, Short, Weak, Skinny), so "suit this place best" asks the model to pick flaws for a monks' garden.

### Haiku stand-in lab (2026-11-02)

| kind | Haiku n | ok / partial / fallback | median s | Sonnet n | ok | refusals (kept the fallback) |
|---|---|---|---|---|---|---|
| quest | 46 | 45 / 1 / 0 | 8.9 | 5 | 5 | 1 drop line at 75 chars (limit 70; right) |
| run | 17 | 15 / 0 / 2 | 14.3 | 5 | 5 | 2 transport failures (`claude: exit 1`), not answers |
| recruit | 14 | 14 / 0 / 0 | 8.1 | 3 | 3 | none |
| abilities | 14 | 14 / 0 / 0 | 6.1 | 3 | 3 | none |
| relic | 14 | 14 / 0 / 0 | 5.3 | 3 | 3 | none |
| theme | 8 | 7 / 1 / 0 | 7.2 | 3 | 3 | 1 title of five words (one to three asked; right) |
| material | 5 | 5 / 0 / 0 | 10.8 | 3 | 3 | none |
| forge | 4 | 4 / 0 / 0 | 14.9 | 3 | 3 | none |

Times are wall time per call, queue included. In play, `settle` runs four at once and the Haiku queue three, so a week's settle takes about 10-40 s. Script batches that queue a dozen calls report up to 50-75 s per call. Unqueued, Sonnet and Haiku cost about the same through the CLI: quest 9 s and 21 s, run 13 s and 14 s. The CLI's start-up dominates.

- **JSON and picks:** every answer was valid JSON on its schema, and every pick was on its deal and count. Swarm never came with Single target, and a conversion never doubled. Heavy and Quick were offered together twice and never both taken (the open question from the context-free check). Unknown pairs were picked sensibly.
- **The engine's checks were right every time.** No good answer was refused, and nothing bad got through except the cosmetic cases below.
- **The two run failures** returned `exit 1` with nothing on stderr. The transport now reports the CLI's own error result (`is_error`) instead of the bare exit code. They did not happen again in 15 more run calls.
- **Voice:** run lines are the best of the set. They are concrete, plain and in present tense, and pass/fail always carry `{m}`, e.g. "{m} splices tarred hemp into a line that holds the weight." / "{m}'s knot slips, and the frayed rope whips back across the water." Recruit backstories are short and wry, and theme flavors are one clean image. Material and forge lines nearly always end on a jokey simile ("like it owes somebody money", "a tannery that lost a bet"). That comes from "a little wry". Noted for the designer, not changed.
- **Variety (fixed):** each quest card is its own call, and with nothing dealt they collapsed. Before: 10 of 21 hooks said "clear them out" and 8 of 21 bosses were a "Mother" (Grey Mother, Gate Mother, Mother of Gates…). The drop samples were sticky: 4 of 27 drop lines copied "drowned …" or "scarred deserter". The engine now hashes a **goal** (`GOALS`: rescue someone taken, burn their nest, hold the place until dawn…) into the hook and a **boss word** (`BOSS_WORDS`: Captain, Widow, Jailer…) into the boss. The drop samples became a shape, "a [look] [person or thing] from [a spot there]". After: 6 of 29 "clear" hooks (the goal deal holds "clear them out"), no "Mother" bosses, 27 of 29 bosses distinct, and 2 of 45 drops with "drowned". Hooks now read "Escort the pilgrim through the sunken chapel, where nameless things wait!" and "Ash shades and bell wraiths haunt the ash woods; avenge the murdered ferryman!"
- **Other fixes** (prompt or deal):
  - A recruit drop came back as an object ("a soot-black charcoal burner's pouch"). Each find now names its kind: "recruit (a person)", "relic (an old thing)".
  - A backstory came back in the first person ("so I took up arrows"). Now "told about her (she)". None since.
  - Ability names came from nowhere: an animal companion's move was named "Cold Coin Fist". The call now gets the weapon skin ("with their Brindle") and the reskinned trade.
  - Theme titles named places ("Press-Gang Taproom", "Pit Log Haulers"). Now "what a Recruiter here is called": "Herb Brother", "Garden Brother".
  - Relic names followed the first-seen object instead of the relic's kind (a Bindings restraint named "Green-Stained Silver Chalice"). The name now names it as the kind picked.
  - Drop lines landed as sentences ("A grey-robed chanter…."). The check now trims the end stop and lowercases the leading article.
- **Sonnet vs Haiku:** both answered every call correctly. Sonnet's lines are a touch fuller and less formulaic. Its drops kept the shape better, and its run challenges are more inventive ("The hired porters freeze at the black water's edge and won't budge."). On these short prompts Haiku comes close, about the v3 ordering (findings: Sonnet > Luna > Haiku).
- **Still open (design notes for the designer):**
  - Quest hooks repeat the difficulty ("Easy coin for clearing them out!", "Hard job, clear them out!").
  - The theme trait deal can be all flaws, and both models then pick flaws (Skinny, Weak) for a monks' garden.
  - "Ferryman" is common in drops at ford and river places.

## Verdict

The v5 prompts work for a cheap model. Haiku returned valid, on-deal JSON for all eight call kinds, and the engine's checks refused only answers that really were out of bounds. Variety comes only from what the engine deals, as v3 found. Left free, every quest card collapsed onto one job ("clear them out") and one boss name ("Mother"). A hashed goal and boss word fixed both without touching the rng. The voice matches the samples. The jokey simile on material and forge lines, and the difficulty echo in hooks, are for the designer's tone pass. No decision proposed: these are engine and prompt details (decided-by: claude).

## Next

The same lab on gpt-6-luna once the designer asks for it: one short game, every kind, compared with this table. Also a forge in play once the auto-player builds a Smithy.

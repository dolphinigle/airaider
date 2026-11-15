---
id: E-0218
title: All game prompts simplified for cheap models, stock dialogue made plain
date: 2026-11-14
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do the game's AI calls still give usable, in-character output when every prompt is cut to short, plain instructions?
verdict: Yes: the nine prompts cut from 1,686 to 1,308 words with replies still passing the checks; merged 2026-11-15
decisions: [D-0624]             # decisions it led to or proposed, e.g. [D-0005]
commit: beb88a71          # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-11-14, verbatim: "in general prompts should be SIMPLE. if you over put things in prompt for CHEAP AI MODELS you are doing it wrong.", "i think you want to look at all prompts then and apply this rule. fix all.", "the key thing is cheap ai models need clear concise instruction. long complex bad". The recruit prompt was cut from 659 to 387 words in E-0215 and its lines got better, not worse (23 yes / 7 close / 0 no against the gold lines, from 19 / 9 / 2). Does the same hold for the other nine prompts, and do the plain stock lines read right? A cut that makes a call's replies fail the engine's checks, or lose the facts the game shows, would change our minds for that prompt.

## Setup

- `prompt-audit.md` (this folder): a read-only Opus audit of every prompt but recruit (quest, run before and after, report, abilities x2, forge, material, theme, `common.ts`): a KEEP / CUT / MERGE / SHORTEN table per rendered line, a full proposed text, risks. Words now 1,686 → proposed 1,289.
- The build (D-0624): an Opus builder in the worktree `/home/irvan/airaider-prompts`, branch `code/simple-prompts`, applies the audit with the coordinator's rulings, the recruit call's leftovers, and the plain rewrite of the stock lines (E-0215 `dialogue-inventory.md`: 345 lines, 89 fail).
- Proof: full suite, typecheck, prompt snapshots; a small stand-in (Sonnet) sample per call type before and after, kept in `samples/`.

## Result

**Built** on `code/simple-prompts` (D-0624, then the playtest parts D-0625 to D-0630 the coordinator added): A the nine prompts `594ead3d`; B the recruit leftovers `2b782fe2`; C the stock lines `88201d96`; round 1 and its two fixes `7beea828`; D a merc's job / quest / gift lines `a3953bac`; E report faces, F labels stripped, G no "ticket" `222cbcba`; H more report reactions and the Prestige standings `beb88a71`. Full suite 807 passed after H (796 after A), typecheck clean, the WP golden unmoved at every part.

**Words, system + user, schema left out (the `prompts` snapshots):**

| prompt | main | after A | final |
|---|---|---|---|
| quest | 307 | 249 | 249 |
| run (before) | 178 | 123 | 123 |
| run-after | 361 | 246 | 245 |
| report | 179 | 122 | 136 (E: the face clause +9; H: a newcomer's grade in the sample week +5; the shared-topic clause shows only on a big week, +17) |
| abilities | 204 | 181 | 181 |
| abilities-plain | 108 | 89 | 89 |
| forge | 111 | 78 | 78 |
| material | 111 | 95 | 95 |
| theme | 127 | 112 | 112 |
| **the nine** | **1,686** | **1,295** | **1,308** |
| recruit | 400 | 400 | 440 (B: mood trait off, the greeting start, the Remark sample +3; D: the six lines, one instruction line +37) |
| recruit-quirk | 417 | 417 | 457 |
| recruit-captive | 354 | 354 | 348 |

**Round 1 (after A to C, Sonnet, 69 calls; `samples/round1.md`, `prompts.txt`):** every field passed the engine's checks but one: quest 6/6, run 6/7 (one 11-word bubble, over the ten-word check), run-after 8/8, report 6/6, abilities 6/6, abilities-plain 6/6, forge 6/6, material 6/6, theme 6/6, recruit 12/12. Ability names 10 to 22 characters (the check: 28). The hand-made run variants (a check node, a squad of three with a quirk merc and a dead merc, a pair with a close call) all passed; the dead merc said nothing after its death.

- **Control:** the run calls with main's run prompt on the same 15 requests (`control-old-run.json`): the same theatrical register on the persona-only week-1 mercs ("Grave Lord, defeated! Science wins again!" old; "Hypothesis confirmed! Grave Lord, thoroughly disproven!" new), and one rejected bubble too. The cut did not change the voice; the mercs' Persona alone drives it when they have no speech or sample lines.
- **Restored, the smallest piece:** the quirk once across all of a merc's lines. With the cut clause "Habit, in one line only: calls everyone "boss"" the quirk merc said "boss" in 5 of 5 lines (twice); "Habit, used in just one of their lines:" gave 1 and 1 (`quirk-wording.json`, 2 calls each of three wordings).
- **Also fixed after round 1:** two more talk cues of the reworded class ("lone wolf" was said back word for word: "I work alone and sleep apart"); the remark's instruction points at its dealt sample.
- **Best lines:** run-after squad "Done, boss. Hinge is fixed." / "Good work, Brakka."; "Tess... no. Stay with me."; report "I just got here. Where do I sleep?"; recruit card "Boss. Fences hold. Nothing to report."; recruit greeting "I bind books. Your pack strap is frayed. Give it here. I'll fix it."
- **Worst lines:** run "Hypothesis confirmed! Grave Lord, thoroughly disproven!", "Lich is dust! Sing of my blade!", "Got it! Pity it didn't get me." (persona caricature, as the control); forge / material, the kept "a little wry": "it makes the mountain apologize", "smells like a campfire that lost an argument", "like a cook who won't retire" (built quips; the tone D-0624 kept); report n1 says the engine's words back ("Morale's too low. I can't level up yet.", the note text's own words); ability "Wounds Never Close" (a saying, not a name); theme "Grove Climber" 5 of 6 (the same theme on each seed).
- **Quest hooks** with one crier sample dealt: no clone shape ("Clear the eldritch horrors out of the old mill!", "Undead haunt the north road, so go burn their nest!"). The drops keep the star word ("a shawled fine wolfkin doctor"): unchanged from before.

**Recruit, rounds 1 and 2 (12 recruits on seeds 2180-2191, five given a gloomy or sunny mood, six dealt no name; round 2 with part D's six lines; `round1.md`, `round2.md`):**

- Checks: 12/12 both rounds. Talk cues said back three words or more: 1 of 12 in round 1 (lone wolf, then reworded), 0 of 12 in round 2 (E-0215 round 6: 5 of 30). Name in an unnamed greeting: 1 of 6 both rounds, the same merc ("I shoot. Name's Tiber.") (round 6: 5 of 14). Doom from the mood: gone; the five mood mercs talk like the rest ("I watch the hills. Your boots are wet. Sit by the fire and dry them.").
- **Rain is still the remark's default: 5 of 12 (round 1), 4 of 12 (round 2)** (round 6: 15 of 30) though each call is dealt a plain remark on another subject. Not fixed; the next lever is to remove, not add.
- **The six lines (D-0625, D-0626), 72:** plain and reusable in most ("Leave it with me.", "Understood. I'll start now.", "Off I go, then.", "Oh. For me? ...Thank you.", "Hm. Useful. Thanks.", "You didn't have to."). Worst: "Mine now. No returns." and "Keep them coming. I'll allow it." (quips), "Lead on. Justice awaits." (grand), "Oh. Thanks. It'll break." (gloom from the "weary" Persona), "I'll be back by dusk." (fits a quest, not every quest).

**Part E, the report's face (`faces.md`, six varied weeks, both field orders):** the faces vary in either order (after: 7 serious, 7 happy, 5 neutral, 1 shocked of 20; before: about the same), so the face stays after the text; one line rejected with the face first. Mostly fitting ("lost Tess Moore on the job" serious, "brought home a rich purse" happy); misses where the line itself is cheerful about bad news ("came home hurt, a cracked rib" happy: "Oh, Ines, she'd laugh at my rib!").

**Part H, two big weeks (`report-weeks.md`):** a new standing with five speakers on it and a held merc: the five talk together and answer ("Maybe this will lift morale, Sela."), faces happy and neutral, but four of five say the standing's name ("Talk of the Town! People are noticing us!", "Talk of the Town, boss! Hear that?") and one says the height word back ("Middling talk, mostly."). A shortage, an event and a run-out week: "Locusts hit. The farm gives far less." / "And the flour's gone! No bread, friends!" / "Water runs dry soon! Ration it now!", faces serious, shocked, serious.

**Stock lines (AI off) before / after, every table the same count:** AFTER 65 (15 rewritten), END 21 (8), REPORT_LINES 107 + 35 new for seven new kinds (30 rewritten), OPENER 8 (2), HOOK 42 (28), CARD 51 (11), QUIRKS 12 (4); the new BARK table 36 (four voices, three kinds, three each).

## Verdict

Yes. The nine prompts went from 1,686 to 1,308 words and their replies still pass the engine's checks (all but one of 57 stand-in calls; that one a bubble a word too long); the recruit prompt holds at 440 words with six new lines. Cutting did not hurt any call; the one thing restored was a clause so a quirk is said once, not on every line. The simple-prompt rule stands for every prompt (AGENTS.md). Left for play to judge: rain as the default remark (4 of 12), a new standing's name repeated by four of five speakers, the forge and material flavor's cleverness ("a little wry", kept on purpose), theatrical battle lines from mercs with no speech style. Merged to main 2026-11-15 (34c54c7e); new game needed.

## Round 3 (2026-11-15): the greeting's skill dealt (D-0641)

The designer's playtest note: greetings named things the unit cannot do ("windreth. i mend things." with no Doctor skill). The prompt's greeting line now names a skill the engine deals from the unit's own (`does`). `ROUND=3 ONLY=recruit` on the same 12 recruits (Sonnet stand-in; `samples/round3.md`, `prompts-round3.txt`): 12 of 12 pass the engine's checks, 12 of 12 greetings start from the dealt skill, none from the former trade. Samples: "I'm Dreya. I dig out rock and ore. Nice boots, by the way. Want a hand?" (Mining; once a grain farmer) / "... Boriel. I sew and mend cloth. Is that your horse outside?" (Tailoring; once a highway archer) / "I brew potions and poisons. Learned it over a stew pot. Is that bread stale?" (Alchemy; once a stew cook). One line still about rain (2 of 12).


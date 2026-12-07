---
id: E-0475
title: Squad mercs speak up when good at the quest: dealt matches and a confident/worried line pool per archetype in the run call
date: 2026-12-07
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: With the engine dealing a squad merc's match on the quest (or a mismatch) and three lines from its archetype's sure or worried pool into the run call, does that merc say it in the intro, in its own voice, without stat words?
verdict: Yes. On Haiku the named merc spoke its remark in the intro 34 of 34 times, on topic 32 of 34, no stat words, one pool line copied whole; the pool sets the voice (pet names, "Hehe", "Hmph") while the fact gets new words.
decisions: [D-1103]       # point 1216
commit:                   # left uncommitted for the coordinator
---

## Question

The designer, 2026-12-07, verbatim: "is merc commenting if they are good at the quest done? eg animal handling merc on a quest with animal handling mod, frost merc on frost weak merc. similarly physical on pyysicl resist mod, etc? things lik eE"leave it to me" or something depending on their archetype etc." / "(that ai warite)S" / "(as always this is folded to the same query that ask ai to flavor a quest run)" (D-1103 point 1216). Before this, the run call got one hashed "Worth a remark" rumour (points 1176, 1178): a weird mod, an elite mod, or a squad merc's damage the foes are weak to or resist, with no speaker and no voice. Would change our minds: the remark's merc not speaking it, the line copying the fact's frame or stat words (E-0468's cold read found "fights weaker" and "x2" copied), or the dealt pool lines pasted word for word instead of the fact.

## Setup

- **The deal** (`v5/src/engine/text/remarks.ts`): `squadMatches` finds, per squad merc: a check of the quest whose best goer (`checker`) it is with the top odds band, "very likely" (`checkOdds`, the run call's own odds; no new threshold); the faction weird mod it answers (`answersWeird`: its fighting is built on the skill, or it is of the race); and each of its matchup chips from the squad picker (`fight/matchup.ts` `matchups`): foes weak to its damage (sure) or resisting it (worried), a counter mod its fight rule answers or suffers (Thorns, Mirrored, Ethereal, Regenerating, Vampiric, Ambush, the -touched mods), a long quest for a healer. Each is plain words, a rumour ("word is the foes there shrug off Freythor's steel"). `dealRemarks` puts the quest's own odd terms (a weird mod no squad merc answers, the elite mod) and the matches in one list ordered by hash of seed, quest and squad; deals the first, and on half the quests of a squad of two or more a second about another merc. No s.rng draw. A merc's remark carries three lines of its archetype's pool in its tone (its voice archetype, else its first, else the first dealt), by hash.
- **The pool** (`run.mts`): Sonnet (the local claude CLI, effort medium) wrote 60 sure and 60 worried lines for each of the 150 archetypes (one job each, two processes of two). Rules in `run.mts`: Animal Crossing register, two to seven words, fits any reason the job suits them or not (speaks of "this", "it", "this job", "me"; no foe, thing, weapon, skill, element, place, person or number). `merge` keeps 2-8 words, at most 50 characters, no digit or markup, no capitalised word mid-sentence, no word for a way of fighting (added after the first cold read: "Oof. My fists won't help here." was dealt to a dark-magic caster), no duplicate. Kept 18005 of 18118 lines: 41-62 per archetype and tone (`v5/src/engine/data/remarks.json`). Why ~50 per tone and not 100-200: a pool line only sets the tone of one intro bubble beside a fact, three are dealt per remark and at most two remarks a quest, so a merc playing 30 quests sees about 90 draws from 50; the recruit greetings (E-0474) carry the whole line and need the bigger pool.
- **The prompt** (`v5/src/ai/prompts/run.ts`): a quest-level remark keeps its "Worth a remark: ..." line; a merc's remark is a line after the merc lines, in squad order, and only when the call asks the intro: `m3 Suprobo's remark, for Suprobo to say in the intro: word is the foes there shrug off Suprobo's dark magic. Suprobo is uneasy about it and says it in their own words, in a tone like: "Don't look at me. Not today." / "Hoo, this is gonna sting." / "Oh, this is going to be awful."` Round 1 ended `..., in their own way, like: ...`. No system line changed.
- **Lab** (`lab.mts`): the live run call (both requests in one prompt, `callGroups` + `promptFor`, as the game asks it) on Haiku through `callClaude` (the game-AI stand-in, never OpenAI), single-shot, `checkReply` on the before half. 30 week-one departures over seeds 1-15 (newGame boards 0 and 1, `hardGame` board 2) whose deal held a merc remark; week-one boards have only check, weak and resist matches, so every third board got a counter mod (Thorns, Ethereal, Mirrored, Vampiric) and every third a faction weird mod on the lead merc's fighting skill before it departed. Counts: the remark's merc speaks in the intro, stat words in its bubble (a number, %, damage, bonus, stat, times, weaker, stronger), a dealt pool line word for word (80% of its words in one). On topic: read by hand. `lab-round1.md`, `lab-round2.md`; raw answers in `raw/lab-*.json`, `raw/round2-*.json`.
- **Cold reads**: two zero-context Opus agents read the rendered prompt of lab case 5 (two merc remarks, one worried; `coldread-prompt.txt` holds the final one) and explained every input and output field.

## Result

| | round 1 | round 2 (after the cold read) |
|---|---|---|
| the remark's merc speaks in the intro | 34 / 34 | 34 / 34 |
| on topic (the fact said, read by hand) | 30 / 34 (2 vague, 2 off topic) | 32 / 34 (1 vague, 1 copy) |
| stat words in its bubble | 0 | 0 |
| a pool line copied whole | 1 | 1 |
| replies rejected | 0 | 0 |

By kind (round 2): check 10/10 spoke, weak 5/5, resist 8/8, counter 6/6, weird 5/5.

Round 2 samples (fact → the bubble):
- weak, sure, braggart: "word is the foes there are weak to Ithilaren's frost" → "They're weak to frost. Good thing I'm here."
- weak, sure, earnest rookie: fire → "Scorched peak, fire-weak foes! Let me at them!"
- resist, worried, laid-back: steel → "Wait. Word is steel slides off them."
- resist, worried, smug tease: steel → "Oh, wonderful. Word says my steel won't bite."
- resist, worried, two-faced: holy light → "Oh, dear. They shrug off my holy light."
- resist, worried, the stoic + knight templar in one squad: "Hm. Holy light won't touch them. Hard going." / "They shrug off my light. A poor task."
- counter, sure, trickster (Ethereal): "Ghostly machines? Leave it to me. Hehe."
- counter, worried, control freak (Ethereal): "Ghosts that my shots pass through? Wonderful."
- counter, sure, mad scientist (Mirrored): "Ooh, imps! Their spells bounce back, mine don't!"
- check, sure, mad scientist (Roguery): "Robed cultists. Leave the locks to me!"
- check, sure, lusty (Negotiation): "Yes! Haggling ahead. This is why I'm here."
- check, sure, control freak (Cooking): "Mermen in rain. Hands off, I'll cook."
- weird, sure, earnest rookie: "Client wants melee! Okay, okay, I've got this!"

Misses: the one copy ("Mm. I feel sure of this." for a Negotiation check) and one vague ("Giggle... this'll be a laugh. Follow me." for Leadership). A Thorns fact ("hurt whoever strikes them with blades or arrows") was read once as the foes being hurt by blades ("Blades and arrows hurt them. Spells don't, love."); the second cold read flagged the same, so the fact now says "hurt back whoever strikes them". The rumour frame shows up as "Word says ..." in about a fifth of the bubbles.

Cold reads: both explained every field; for the remark lines both read the intro as those mercs' bubbles in the listed order and the quoted lines as tone only. Round 1 findings acted on: the dealt lines did not say whether to copy them (now "says it in their own words, in a tone like"), a pool line naming fists for a caster (the merge's fighting-word filter), the remarks listed out of squad order (now squad order). Round 2 findings: copying the tone lines (measured: 1 of 34), the Thorns ambiguity (fixed), "word is" and "glad of it" copied (seen as "Word says" only), the intro's place/foes brief crowded out by two remarks (by design, the remark is the intro's subject). Findings outside this change, left for the run-prompt owner: steps numbered from n2 when n1 does not speak, "a haul of water" from a library crate, the End line's "part of the purse" with no purse set up, no worried face among the four, the `actor` id not named in the speaker rule.

The lab's weird mods were put on a battle skill (Melee, Ranged), so the facts read "the fighting done with Melee"; a real weird mod is a non-battle skill (Animal Handling) a merc's improvised attack is built on, which reads as the skill's own name.

Lengths: the run call (seed 7 sample, both halves) is 3519 characters, 642 words; a merc remark line is about 230-280 characters. `test/ai.test.ts`'s cap for the seed-5 combined call rises from 3400 to 3700; the single-request cap (2800) holds (max 2617 over the samples).

## Verdict

The dealt match plus three archetype lines works on the cheap model: the named merc says the fact in the intro every time, in its archetype's voice, with no stat words and almost no copying. Shipped as D-1103 point 1216.

## Next

Live play will show whether one or two remarks a quest feels right, and whether "very likely" checks (common on easy quests) crowd out the rarer weak/resist/counter remarks.

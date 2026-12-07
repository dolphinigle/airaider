---
id: E-0474
title: Recruit greetings: a pool of first lines per archetype, dealt into the recruit call
date: 2026-12-07
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does a written pool of first greetings per archetype, one line dealt beside each archetype in the recruit call, stop the greetings all opening "Yeah, I'm X. I'm a Y"?
verdict: Yes. Greetings opening with a self-introduction fell from 35 of 36 to 9 of 36 on Haiku (the name-then-"I do" double from 16 to 8, all of them dealt the name), none copies its dealt line, and the name stays exactly where dealt (18 of 18, 0 unnamed).
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-12-07, verbatim: "pls fix the intro dialogues, most are saying "yeah, im xxx. im yyy"???" / "i would suggest you to do something similar: create like 100-200 lines PER ARCHETYPE then engine can randomly give some it to the ai as inspiration" (D-1103 points 1213, 1214). The suspected cause: the recruit prompt's `greeting` line asks for "their first name, X, then what they do" (named) or "starting with what they do" (unnamed, D-0624), and the two dealt gold greetings open the same way. Would change our minds: the after round still opening most greetings with a self-introduction, or Haiku copying the dealt lines word for word.

## Setup

- `run.mts run` (from v5): Sonnet (the local claude CLI, effort medium) writes 160 first greetings for each of the 150 archetypes, one job an archetype, two processes of two at a time. The writer's rules are verbatim in `run.mts` (plain Animal Crossing register; 8-16 words; no name, trade, skill, weapon, place or number, so a line fits anyone of that kind; varied shapes: a question, a remark on the camp or the leader, a complaint, a joke, a nod, terms, why they came, a mood; varied stance, nobody fawns; most lines not opening with "I"). Raw answers in `raw/pool-*.json` (gitignored).
- `run.mts merge`: a line is kept with 4-18 words, at most 120 characters (the greeting's check is 22 words and 140, so the call has room to add the skill and the name), no digit or markup, no capitalised word mid-sentence (a name, a place or a title like "Captain"), once in its archetype. Writes `v5/src/engine/data/greetings.json`, keyed by the archetype's own name.
- The engine (`roster/archetypes.ts` `dealtGreeting`, `text/ai.ts` `recruitRequest`): a merc's recruit request carries one pool line beside each of its six dealt archetypes, by hash of `${seed}:${id}:greet:<archetype>` (no s.rng draw); a captive gets none (D-0613). The prompt shows it after the talk cue, and the `greeting` field asks for the greeting shown for the voice it took, in new words, with the dealt skill (D-0641) worked in and the first name when dealt (D-0614, D-0622). The two gold greetings go; the gold card line and the Remark stay.
- `lab.mts`: Haiku as the game-AI stand-in (never OpenAI), 36 met recruits (seeds 1-36, a guaranteed lean on a different skill each, a third with no combat skill), the live prompt and `checkReply`, single-shot. Counts: greetings opening with a self-introduction (after a filler word: I / I'm / Name's / Call me / the first name), the name sentence followed by an "I ..." sentence, the name said (dealt or not), the first words. `PREFIX=before` ran on the shipped prompt, `PREFIX=after` on the new one. Results in `lab-before.md`, `lab-after.md`.
- A zero-context Opus cold read of the rendered `v5/test/prompts/recruit.txt`.

## Result

- **The cause:** the `greeting` line asked for "their first name, X, then what they do" when named and "starting with what they do" when not (D-0624's fix for unnamed units saying the name), and both dealt gold greetings opened the same way ("Yeah, I raised hogs. I can boss people around."). Haiku obeyed: 35 of 36 opened with a self-introduction (`lab-before.md`).
- **The pool:** 23,794 lines kept of 23,847 written (150 archetypes, 144-171 each; 160 asked per archetype; 1.6 MB `v5/src/engine/data/greetings.json`). First words over the pool: Is 1023, Hm 676, Do 638, You 610, So 552, I 515, Your 478, Oh 463 ...; "I'm" opens 234 (1%); half hold a question. The capitals check first dropped the chuunibyou kinds' self-made titles and the opportunist's "Chief" (both what their talk cues ask for), so it lets a cue's own capitals through. A quote inside a line is made single (the prompt wraps each line in double quotes).
- Pool samples: tsundere "Hmph. So you're the leader? You look more tired than I expected." / "Pay's decent, right? Don't smile like that, I'm just asking."; himbo "Sorry, my stomach is loud. I walked a long way. Got any bread?"; heartless sellsword "Spare me the welcome. A coin on the table works better."; dandere "...Um, hi. I don't really know what to say. Sorry."; chuunibyou villain "Hm, nice fire. The dark lord likes fire. And warm socks."

| Haiku, 36 recruits | before | after (shipped) | after2 (rejected) |
|---|---|---|---|
| opens with a self-introduction | 35 | **9** | 13 |
| name sentence, then an "I ..." sentence | 16 | **8** | 8 |
| says the first name (dealt 18) | 18, 0 undealt | 18, 0 undealt | 18, 0 undealt |
| 70%+ of its words from one dealt line | n/a | 0 | 0 |
| distinct first words | 17 | 28 | 28 |

Before (`lab-before.md`): "I fight close, with fists or whatever's lying around. Yeah, that's about all I do. You hiring?" / "Bjoro. I shoot bows, slings, and anything I can throw. Need someone watching the ridge?" / "I cook for crews, mostly stews and hard bread. You hungry, or just nosy?" / "I cast battle spells for crews. Got any work for me?"

After (`lab-after.md`; the dealt line for its voice in brackets):
- jerk, Magic: "Another sad face. Is the whole company this gloomy? I cast battle spells. Need one?" [Oh good, another sad face. Is the whole company this gloomy?]
- cynic, Cooking: "Cold out. Typical. My stew's on the fire, but it costs coin."
- trickster, named, Leadership: "Psst, you lead this crew, yes? Zeqiang here. Want a secret? Your tunnel's crooked."
- casanova, Mining: "Captain, is it? I spent years digging rock. You wear the dust well, love."
- hajidere, named, Athletics: "H-hauling crates all day, Captain? I'm Aesc. That's... okay. Don't be so kind so suddenly."
- cool guy, Athletics: "You're the captain, huh? Okay. I haul crates and dig ditches. Hello, then."
- The 8 left in the old shape are all dealt the name: "Name's Tesh. I read tracks for a living out here. You walk loud."

after2 tried the cold read's fix for close paraphrase ("shaped like the greeting shown ..., about a small thing of their own, with what they do ... in their own words and their first name somewhere in it"): self-introductions rose to 13 and a new tic came in, a possessive warning ("Leave my tools alone", "Keep your hands off my pick", "my pearl's lost again"). Reverted; the shipped wording is round one's.

Prompt: recruit 3600 → 3837 characters (cap 4600), 610 → 655 words; the captive prompt is unchanged (no greeting, no pool line). Cold read (zero-context Opus, `v5/test/prompts/recruit.txt`): it explained every input and output field. On the change: which quoted line to use is clear; "said again in new words" reads as a close paraphrase (its own daddy sample kept the dealt line's thin-coat topic); with no name dealt nothing says whether to give it (Haiku gave it 0 of 18 times); "Magic (battle spells), worked in" could be read as the label word for word (Haiku put it in plain words 36 of 36). Older points it raised, not from this change: the persona examples use no archetype names, all six archetypes are said to "fit" though some clash with the traits, "Bear" read as a race beside "human man", whether "a hundred forty characters" is per field, and "Card line" names no field.

## Verdict

A dealt line per archetype breaks the one shape: the greeting takes the voice's line's opening and mood and adds the skill, so the opening varies with what is dealt. Shipped (D-1103 point 1214). What remains: a unit dealt the name still tends to open "Name's X. I do Y" (8 of 18), and some greetings paraphrase the dealt line closely with the skill bolted on; with 144-171 lines an archetype a player rarely sees the same line twice.

## Next

The designer's read of the after samples. If the named units' "Name's X. I do Y" still grates, the next lever is a dealt input (the name dealt into a pool line's slot, or fewer named units), not more instruction. The AI-off stock greeting (`greetingOf`, an opener with the name then a skill hook) keeps the old shape; the pool could serve it too.

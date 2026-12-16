---
id: E-0543
title: recruit bios from dealt story seeds
date: 2026-12-16
status: done
type: lab
question: Do dealt story seeds make a recruit's bio a short, interesting origin story instead of a job description?
verdict: Deal the unit's own trade, traits and skill around a loose three-part theme; the recruit call writes a hidden one-line gist, then a plain bio from it (Haiku). Waiting on the designer.
decisions: []
commit: f36f83389
---

## Question

The designer, 2026-12-16: the generated bio is "not very high quality. for example: "A battle wizard turned road alchemist, ..." is not as interesting as say "A woodcutter who discovered his prodigious talent for greatswords when a bandit raid decimated his village". in general the bios should be longer and more interesting. What do you propose? as usual id start by suggesting randomly seeding the ai". Then: "you can put names too, e.g., "Blidger is ..."" and "if there are other prompts improvements youd like to make too let me know" / "not just bios" / "to make the quality higher".

## Setup

Real recruit prompts from the play folder's `ai-calls.jsonl` (2026-12-11 on), the whole card call re-run with only the bio lines swapped, Haiku with thinking off as the stand-in for gpt-6-luna. `trial.py`: three seeds (turning point, how the skill showed, what follows them now), without and with a sample bio, 10 recruits each. `trial2.py`: two seeds, the third a third of the time, "one story, each thing causing the next", and a sample bio, 14 recruits. The seed lists are in the scripts.

## Result

Today's merc bios (224): median 108 characters of a 280 cap; "learned" in 61, "road" in 61, "company" in 48 (the how-they-were-met line leaks in), a family member in 3. One fixed example ("A border guide who...") sets the length and the shape.

Round 1 (three seeds): stories at once, but the seeds read as a list, their words are copied, and 7 of 10 (seeds only) have a keepsake or a "kept" thing. Round 2 (two seeds): one causal story, 264-322 characters, the keepsake wording in 2 of 14; the company is still mentioned in 3 of 14 (drop "before he ever met the company" from the line). All 14 in `samples.txt`.

The same log, other texts: job, quest and gift replies' ten most common answers are 27%, 19% and 30% of all ("Fine. I'll get started." is the prompt's own example, 32 of 404); "faint" in 34 of 55 relic lines; 51 of 128 worker stories are a dropped, spilled, loose or crooked thing; "thank" in 28% of moments.

Later rounds, on the designer's feedback (2026-12-16): "having a FIXED STRUCTURE is bad"; "too much cliches. i think the WRITING to be plainer"; "Noble who got duped into a land that never exists and now jobless"; "its like a hidden bio" / "the ai writes it TOGETHER with the visible bio" / "dont have multiple calls"; "bios are written as if they are already joined the comapny"; "we ant 1,000,000,000 combinations at least"; "the writing is good, the one liner needs to be fixed".

- Rounds 3-5 (`trial3.py` to `trial5.py`): whole ideas written ahead per background read well, but the pool repeats. Asking for "a plain summary, as a game wiki would write it" gave the plain register the designer called good.
- Round 6 (`trial6.py`, `parts.json`): three loose keywords gave one-liners that list ("saw the sea, left his stepfather's house, and never gives up").
- Round 7 (`trial7.py`, `frames.json`): a situation with blanks ("won {thing} from {person} in a bet and had no idea what to do with it") plus a dealt trade (`trades.json`, 1000 a background). 26 of 26 one-liners are one situation. Faults: a thing too big for the verb ("ran off with an island"), a captive's bio sometimes without how he was taken. 46 frames with small lists already fill 12,044 ways, 337 million with the 27,941 trades; 500 frames with lists of 300, 300, 100 and 100 give about 12 billion a background.

- The designer on round 7: "why dont you just deal the merc roller personalities, jobs etc? the ones you dealt feels off? you can still deal random structures"; "for the structured one you want to be vague too. for example 'betrayed', 'deception' etc" / "maybe thats too vague" / "we want 100,000,000"; a quirk ("Has a habit of thinking anyone could wield a greatsword like he does ... make sure its NOT annoying or forced"; "\"quirk\" is the more right work").
- Rounds 8-12 (`trial8.py` to `trial12.py`): the unit's own trade, two traits and a skill, around a loose theme of three vague parts (`themes.json`: what, who, how it turned out), read best. A fourth part (when) got quoted and felt forced: 100 million comes from 500 x 500 x 400, not from a fourth list. The "how it turned out" words are also quoted when they are sentences: make them single words. Quirks that follow from the story and the skill work ("he still thinks any clock seller could set a bone as well as he can"); free kinds (a liking, a rule, a fear) feel stuck on. `samples-final-bios.txt`.
- The same theme on other texts (`other.py`, `samples-other-texts.txt`): moments, relic lines (a past owner in place of the bonus) and worker stories become particular; the week's remarks take a dealt attitude. One risk: "blames someone" made a remark blame a named merc for something untrue.
- Backgrounds (`background-fit.mts`, 4,000 mercs): the background fits the best skill 13% of the time and no starred skill 61% of the time (rolled first, evenly, a weak pull on the deal). `new-backgrounds.py`: 33 proposed, so every skill has five or more.

- Rounds 13-15 (`real.mts`, `trial13.py` to `trial15.py`, `samples-real-mercs.txt`), on the designer's word: mercs the real engine rolls; "deal the highest skill, the any skill thats within 1 star from it" (three at most); every trait; the engine rolls all the skills and the AI picks the background from four offered ("yes let engine pick the skills, ai can pick background instead. offer it a choice"), each with three dealt example trades, and writes the trade; 10% offered off the skills ("just make it like 10%"). Backgrounds approved: Craftsman (for Artisan), Tailor, Engineer, Wanderer, Jailer, Artist, Scientist, Official ("the rest bad"); ten more proposed (`NEW` in `trial13.py`). Quirks: "25% chance of quirks, 25% of no quirk, 50% of small quirk"; "have like 10,000 seeds then deal 3 randomly and allow it to make up things too"; "ask sonnet to write it. can browse tvtropes". Unseeded, 5 of 14 quirks counted something; with three dealt (`quirks.json`, 195 small and 80 bigger by Sonnet) none of 10 did. Sources for the 10,000: E-0215's archetypes and character sheets, `docs/reference/dd-quirks.md`, TV Tropes. Seeds must fit any gender ("strokes beard" does not).
- Backgrounds after the designer's picks ("background add: Nomad, Fighter, Steward (which covers maid right, or pick a name that covers it too) ... Rename physican to healer then"): 38, in `backgrounds-v2.py` with their skills, three or more a skill; Claude's there: the name Attendant, and the changed leans of twelve old backgrounds. Waiting on the designer.
- **Not to be built until the designer says the design is OK** ("dont build until i am ok wth the desing").

## Verdict

Deal the unit's own trade, traits and skill around a loose three-part theme; the same recruit call writes a hidden one-line gist first, then the visible bio from it, as a plain wiki summary of someone already in the company.

## Next

On the designer's go: the seed lists and a new `bios` pool (the 2,800 written ones are in the old plain style and unwired), captives and thralls the same way, then the other texts above.

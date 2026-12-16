# Samples: the SOP for every example the game gives its AI, and the offline text

How the game writes its samples (dealt pools of example lines), how a prompt shows them, how they are checked, and the registry of every AI-written field with its pool. **Read this page before writing or changing any prompt** (AGENTS.md). Draft for the designer's review, 2026-12-09 (D-1103 point 1281; E-0477).

The designer, 2026-12-09, verbatim: "ok i think lets do this properly, fit for v6. pls find ALL of the things in the game where we give examples. anything, dialogue, enemy naems, ANYTHING. read through all prompts we send. then create an artifact that will serve as the key "sample" documents, and propose" / "in particular the "samples" we make will be used for the offline version of the game" / "the goal is to make the SOP for creating samples, so that whenever i ask u to write prompt you will always read that". Earlier the same day, on "Mind the rope, it bites": "make sure they are high quality then, no more of the "bites" thing and other weird ass stuffs". The rule behind it (D-1103 point 1213): "create like 100-200 lines PER ARCHETYPE then engine can randomly give some it to the ai as inspiration" / "in general pls record that this is the preferred way of making ai texts better."

## 1. Why: what one fixed example does

Measured on the designer's own log (`v5/saves/ai-calls.jsonl` in the play folder, 9,974 calls, 2026-11 to 2026-12-08; `experiments/E-0477-*/before.py` and the audit in its README):

| A fixed or small-pool example | What the AI did with it |
|---|---|
| recruit Remark, 8 fixed lines, one "That grey mule bit me." | 12% of cards carried their Remark's motif, 65 near word for word; the mule became "Mind the rope, it bites", "That mule's got a mean bite", and spread into 59 later run and moment prompts as the unit's voice |
| recruit reply lines, one example "Fine. I'll get started." | copied on 135 cards; "I'll put it to good use." on 171, "I'll see it through." on 139: most of the company answers alike |
| run challenge, one example ending "Someone has to cross first." | "someone has to" in 103 of 105 run answers |
| abilities weapon, one per class ("worn yew bow", "old oak charm") | copied whole 8-12 times each; "notched" and "scarred" open the rest |
| report sample "We earned this one." | "A small name, eh?" 28 times, "I hit harder now." 22 |
| bio example "A border guide who…" | few copies, but 200 bios open "A former", 177 "A scarred" |

A label example ("as "Stoic himbo"", "as "blunt, few words"") was copied under 1%, and a pool dealt per archetype (E-0474's greetings, 23,794 lines) brought self-introductions from 35 of 36 to 9 with no line copied. **A single example becomes the output; a pool dealt per key gives the shape without the words.**

## 2. The rules

1. **One pool, two uses.** Every piece of text the AI writes for the player has a written pool. With the AI on, the engine deals a few lines from it into the call as examples; with the AI off (the offline game, v6 FT-086/FT-087), the engine shows a line from the same pool directly. So every pool line must stand on its own: general (no names, places or numbers), or with the engine's slots (`{n}` a unit's name, `{place}`, `{foe}`, `{c}` a curio) that the engine fills.
2. **No single fixed example for spoken or descriptive text.** A fixed example is allowed only for a short label or a format (a persona label, tone words, a JSON shape), and only while its copy rate stays under 2%.
3. **Key the pool by what changes the text.** The speaker's archetype for anything a unit says (152 archetypes, `archetypes.json`); the situation (the quest's start, a fight won, a check failed, the week's note kind); the subject (a location, a foe type, a relic subtype, a fighting style). A line must fit every unit or thing under its key.
4. **100 lines per key, written in one call** (the designer, 2026-12-09: "just do 100 for each instead of by how often, just make sure all 100 fits in the ai context size so no clear duplicates"), so the writer sees the whole set and repeats nothing. **Short items (a word or a short phrase: a trade like "squire" for the soldier background, a foe name, a weapon, an epithet, a relic name): 1000 per key**, also in one call ("for the short items make them 1000 instead for ultimate variety"; first "like 500"). Epithets and move names keep the first 300 of about 1,100 written: past a few hundred their lists pad out with synonyms (E-0478); a re-merge keeps more. **Longer examples (a bio, a challenge) stay examples the AI can play with**: varied in shape and opening, each a different take, so the AI writes its own rather than filling one frame ("rmb for some like bio, to make sure ai can still play with it, again these are examples").
5. **Deal by hash, never by `s.rng`.** The key is the seed, the unit or quest and the field (`hashPick(\`${key}:<field>:<archetype>\`, pool)`), so a reload deals the same and no two units of a kind share a line by design.
6. **Deal for the voice that speaks.** When the AI picks the voice (the recruit call), deal one line beside each choice, labelled, so the example for the picked voice is there; when the engine knows the speaker, deal from that speaker's key only.
7. **Carried lines are samples too.** A unit's saved `speechExamples` and greeting ride every later run, moment and report call as its voice. A bad line on a card repeats for the whole game, so the pools that make cards get the strictest review.
8. **Pools live in data.** `v5/src/engine/data/pools/<pool>.json`, keyed (`{ "<key>": ["line", …] }`; a tagged pool keys `<key>/<tag>`, as `Attack/proud`); the spec in `tools/pools/specs.mts`, the raw answers in E-0478's `raw/` (E-0474's greetings, E-0475's remarks and E-0477's small talk sit in `data/` from before); the registry (section 6) names every pool. v6 reads the same files.

## 3. Writing a pool

**The bar is v6** (the designer, 2026-12-09: "remember we want this to be v6 quality" / "it will be used in v6"): every pool ships in the Steam game as its offline text and its AI examples. Write and read it as finished game writing, never as prototype scaffolding.

**The tool is `tools/pools.mts`** (E-0478), one spec a pool in `tools/pools/specs.mts`. Run from `v5`:

| Command | What it does |
|---|---|
| `npx tsx ../tools/pools.mts list` | every pool: kind, keys, size, how many written |
| `npx tsx ../tools/pools.mts write <pool\|all> [keyRegex] [--first] [--tag p1] [--nothink]` | one Sonnet call a key through the local claude CLI (the subscription), plain text out, four at once; a written key is skipped (`--force` rewrites); `--first` only the first key (the pilot) |
| `npx tsx ../tools/pools.mts show <pool> [n] [keyRegex] [--tag p1]` | n kept items a key, spread through the list: what to read |
| `npx tsx ../tools/pools.mts merge <pool\|all>` | the code checks, then the first `size` kept a key into the pool's file in `v5/src/engine/data/pools/`; keys with no answer keep what the file holds |
| `npx tsx ../tools/pools.mts cost [--tag p1]` | tokens a pool and the API-price dollars, and the estimate for all its keys |

1. **A spec** gives the pool's keys from the game's own data (so a new archetype, background or foe type is a new key with no edit to the spec), the writer's system prompt, the user message for one key, the size kept a key and the code checks (word and character limits, lower or Title Case, slots, JSON fields).
2. **The writer prompt** is built from the shared parts in `specs.mts`: `SHIP` (it ships in a finished game: natural, clear, specific, nothing odd, forced, cheesy or embarrassing), `SET` (every item different in words and idea, cover the whole range, one item a line and nothing else), `SPEAK` for spoken lines (what a real person says out loud, Animal Crossing plain, every word literal, "you" or no address, no names), `ART_RULES` for art pools (section 3b). Then the field's own job, its length, the subjects or tasks to spread over, a register example, and what the key is. Ask 10-20% more than kept. **For names that need a story** (nicknames, move names), have the writer put a short reason after each (`explained: true`: "Two-Pots | carried two cook pots into a fight"); the code keeps only the name, and every name then means something (E-0478).
3. **No AI review pass** (the designer, 2026-12-09: "just dont have reviews etc"; it dropped 6% of E-0477's lines once the writer prompt was fixed). The faults a review caught live in code instead: the spoken-line filters (`FIGURATIVE`: a rope that "bites", walls that listen; `ADDRESS`: "my lord", "captain"), a gender or a pronoun where the line must fit anyone, digits, markup, an unfilled slot, a duplicate.
4. **Thinking off** (`--nothink`, `MAX_THINKING_TOKENS=0`): a list of a thousand short items spent 20-55 output tokens an item thinking at low effort; with thinking off, about 9 (E-0478). Use it for every bulk run once the pilot reads well with it.
5. **The pilot: one key of every pool, read in full.** `write all --first --tag p1`, then `show` each pool and read it yourself for quality and cringe (the designer: "for the pilot, do check quality, cringe-ness, etc."): the nonsense pair ("Wrong Flag" as a nickname), the random noun ("Barley Cut" as a move), the figure an image model would draw literally ("eyes ablaze"), the wrong reading of the brief ("the Smithy makes less" read as money). Fix the prompt for the class of fault, never the one item (AGENTS.md), and pilot again under a new tag until it reads as finished writing. Then the bulk: `write all --nothink`, `merge all`.
6. **Show the designer** about 20 items of each pool before wiring it (the tone is the designer's, AGENTS.md).
7. **Record:** the experiment's Setup, Result (sizes, costs, samples), a findings line; the registry row (section 6) in the same commit.

### 3b. Art pools

Art pools (thrall looks, expressions, work poses) carry the unit-art rules: `ART_RULES` in `specs.mts`, from AGENTS.md's art section and the art tables (hot but safe for work, adults only, the opaque structural covers, no fetish gear, no readable writing, the furry and scaled races), and for poses the pose writer rules in full (E-0206 `pose-writer-rules.md`: the feet first, one cell, hands at head height or below, the weapon placed, the same clothes, no effects, the trade's real job). The designer, 2026-12-09: "for the art, do ensure the guideline for making them from the table, eg "must be hot" and stufs".

## 4. Showing samples in a prompt

- **Say what the example is for, and that the words are new:** "an everyday remark shaped like the Remark shown for the voice you took, in new words" (E-0477); "in a tone like: …" (E-0475). Never "like the X below" alone.
- **One example per field per call** (two or three for a field whose variety matters, as E-0475's three remark lines), from the speaker's key.
- **The instruction itself sets no fixed words.** "what someone has to do" put "Someone has to" in 98% of challenges; describe the content ("what is in the way, and what it takes"), and let the dealt example carry the shape.
- **Examples from other keys show register only**, labelled so ("from another company, to show the style only"), and never the unit's own voice.
- **Prompts stay short (AGENTS.md):** a dealt line replaces a rule, never sits beside it; give the word count with every change.
- **Render and cold-read** every touched prompt (`npm run -s cli -- prompts`; a zero-context reader explains every field).

## 4b. Adding a key later

A new archetype, background, foe type, fighting style, good, relic kind, location type, temperament or trade gets its own lines in every pool keyed by that kind, before it ships. Add it to its data file (`archetypes.json`, `content.ts`, `foes.json`, `locations.json`, `ledger.json`); the specs read their keys from there. Then, from `v5`, for each pool the registry keys by that kind: `npx tsx ../tools/pools.mts write <pool> '^<key>$' --nothink`, read it with `show <pool> 20 '^<key>$'`, and `merge <pool>`. `list` shows every pool with a key unwritten. A key with no lines deals nothing and shows nothing offline.

## 4c. Seeding a story (E-0543, D-1103 point 1628)

For a text that tells what happened to someone, deal **who they are** (the facts the engine rolled) and **a loose theme of three vague parts** (what happened; who or what it involved; how it turned out), each from its own list of 500, and ask for a one-line summary before the text in the same call. Loose keywords alone came back as a list, fixed story beats as a stitched drama, and whole ready-made situations did not fit the person; a fourth part, or a part that is a whole sentence, is quoted back. "As a game wiki would write it" gives plain words.

## 5. Measuring

- **Lab** (per change): the live call on Haiku (never OpenAI), 36 cases, single-shot; per field: a copy (70% or more of its words in the dealt line), a motif carried (a content word shared with the dealt line), a figurative word (bite, sting, howl, whisper…), first-word spread. Targets: copies under 5%, motifs under 10%.
- **Log audit** (per playtest): the same measures over the designer's `ai-calls.jsonl`, and per field the share of the ten most common answers (E-0477 `before.py`, the sameness audit in its README). A field whose top ten answers are over 15% of all is a pool to write or grow.

## 6. The registry

Every AI-written field the player sees, by call. **E-0478 wrote the pools proposed below for the short, everyday and long fields** (`v5/src/engine/data/pools/`, 17 files, 218,816 items); each is wired when the designer has read it (only epithets so far). **Pool**: what is dealt to the AI now. **Offline**: what shows with the AI off now. Status: ✅ a keyed pool; 🟡 a small or fixed set; ❌ one fixed example or none.

### recruit (a recruit's card; `ai/prompts/recruit.ts`)

| Field | Pool now | Offline now | Status | Proposal |
|---|---|---|---|---|
| greeting | `greetings.json`, 152 archetypes × ~160 (E-0474) | OPENER × HOOK template (8 × 42) | ✅ / 🟡 | offline: deal from `greetings.json` by the voice |
| speechExamples[1] remark | `small-talk.json`, 152 archetypes × 75-100, one dealt beside each archetype (E-0477; was 8 fixed) | none | ✅ | offline: deal by the voice |
| speechExamples[0] card line | `gold-samples.json`, 30 personas, one dealt from another persona | CARD pool, 25 traits × 2-3 | 🟡 | a "leader drops by" pool per archetype, ~100, beside the remark |
| lines.job / quest / gift | `merc-replies.json`, 152 archetypes × 3 × 20 (E-0543), one dealt beside each archetype | the same pool, by the voice (`barkOf`) | ✅ | |
| background, trade, gist (hidden), bio (D-1103 point 1628, E-0543) | who the unit is (best skills, traits, the background offered with three trades each from `trades.json`, 38 × 700-1000) around a loose theme (`themes.json`, 500 × 500 × 500), and on three units in four three quirks to choose from (`quirks-small.json`, `quirks.json`: 222 kinds of person or oddity) | the old template: race, background, place, turn | ✅ / ❌ | a pool of whole bios for the offline game (v6); `bios.json` is in the old plain style |
| bio, a captive or thrall (D-1103 points 1399, 1628) | as a merc's, and it tells how they were captured | `captive-bios.json`, 28 backgrounds × 100 (E-0500), by hash; the ten new backgrounds fall back to the template | ✅ / 🟡 | its card writes no voice (speech, examples, greeting, lines, quirk): the thrall call does; write the ten |
| persona, speech | fixed labels | archetype name; none | ✅ labels (copy under 1%) | keep; offline speech from the archetype's talk cue |
| quartersUse | two fixed | none | 🟡 | pool per good (~10 each), offline shown beside the good |

### run (a quest's bubbles and foe names; `ai/prompts/run.ts`)

| Field | Pool now | Offline now | Status | Proposal |
|---|---|---|---|---|
| intro | one fixed line; a merc's match remark from `remarks.json` (150 × 60 × sure/worried, E-0475) | INTRO pools, 16 lines | 🟡 | pool per archetype × situation (quest start), ~50; deal one for each speaker |
| fight before / after | fixed squad and solo lines | AFTER tables, 28 fact kinds × 5 | ❌ / 🟡 | pool per archetype × fact group (win, hurt, down, close, quick…), ~20 each; deal the speaker's |
| check before / after | CHECK_EX, 5 fixed pairs ("Someone has to") | CHECK_BEFORE 5 bands × 6; AFTER 8 per result | 🟡 | pool per check skill × odds band × result, ~20; rewrite the challenge instruction without fixed words |
| reward end (home talk) | one fixed | END_LINES, 21 topics × 5 | 🟡 | pool per archetype × topic group, ~20 |
| foe names | one fixed "Bone Hound" | the foe's look in title case | ❌ | pool per foe type (~20 names, `foes.json` types); offline deals one per foe |
| boss name | a dealt boss word | type + boss word | 🟡 | keep the word; a pool of ~10 boss names per foe type × word group |
| line (room and challenge prose), start, win, retreat, wipe | inputs only (rooms, curio acts from `locations.json`) | location text | 🟡 | `locations.json` already holds the acts; add start/win/wipe lines per location type (~20) |

### report (the week's bubbles, the paper's comments, the epithet; `ai/prompts/report.ts`)

| Field | Pool now | Offline now | Status | Proposal |
|---|---|---|---|---|
| bubbles | two fixed sample lines | REPORT_LINES, 33 note kinds × 5-6 | ❌ / 🟡 | pool per archetype × note group (~20 per group), the speaker's dealt |
| paper comments | same two | `commentLine`, ~16 fixed | ❌ | pool per event effect (~20) |
| story (the week's tiny story, D-1103 point 1461) | none (no example) | `week/story.ts` STOCK, 6 good + 6 bad, `{name}` `{building}` | 🟡 | pool per building × good/bad (~50 each), dealt one as the AI's example and the offline line |
| event news (the list event's line, D-1103 point 1564) | the event's own news line, dealt (the AI tells it again) | `pools/event-news.json`, 3-4 an event (E-0527), dealt by `fire.ts` newsLine | ✅ (E-0527: all 2,157 events, four each) | |
| epithet | none | `pools/epithets.json`, by the deed (21 skills and ten years' service), dealt at the award (D-1103 point 1284) | 🟡 (building, E-0478) | deal one from the deed's pool as the AI's example too |

### moment, abilities, relic, theme

| Call / field | Pool now | Offline now | Status | Proposal |
|---|---|---|---|---|
| moment line | a loose theme (`themes.json`) and each one's hidden gist (D-1103 point 1628) | 6 templates | 🟡 | offline: `moments.json` (six keys × 100, written, unwired) |
| abilities weapon | one fixed per class | none (the style alone) | ❌ | pool per fighting style (~30), offline shown as the weapon |
| abilities name | tone rule only | the generic move name | ❌ | pool per move × manner (humble, proud, cruel), ~10 each |
| relic kind, name, line | the line: its past, around a loose theme (D-1103 point 1628) | adjective + subtype; the ticket line | 🟡 | pool per subtype: ~20 names and ~20 lines (`relic-lines.json` written, unwired) |
| theme title, flavor | none (the player's own theme) | the Job name; none | n/a | keep: it rewrites the player's text, no offline pool needed |

### art (the Redraw writer; `unitart/write.ts`)

| Field | Pool now | Offline now | Status | Proposal |
|---|---|---|---|---|
| look, clothes, gear, appearance, colours | `pools.json`, 18 race × gender tables × 45 rows, 4 dealt (3 for looks) | the shared set's spec | ✅ | keep |
| poses, faces | `poses.json`, 12-15 ideas per slot, 3 dealt; work per trade 3-6 | the shared set | ✅ / 🟡 | grow work ideas to ~10 per trade; the unused `Medicine` list goes |
| thrall look, clothes | none (fall back to merc rows the writer never saw) | the shared set | ❌ | a thrall table per race × gender (rags, job piece, keepsake), ~20 |
| expression | none | `''` | ❌ | ~10 per temperament |

### thrall lines (the thrall call, `ai/prompts/thrall.ts`; D-1103 point 1388)

| Field | Pool now | Offline now | Status | Proposal |
|---|---|---|---|---|
| speech (tone words; D-1103 point 1399) | none (a label field) | `THRALL_TONE`, 30 dispositions (`roster/archetypes.ts`) | ✅ label | the reply also sets the speech examples (its greeting and first job line); offline, a greeting and a job line of the pool |
| greeting, job, quest, thanks | `thrall-speech`, 30 dispositions × 4 moments × 20 (E-0496); two a moment dealt into the call by hash | the same pool, by hash of the unit and week (greeting: seed and unit); the card's bubble for the greeting | ✅ | grow to 100 a moment if the log audit finds copies (E-0498: 5 of 42 near-copies) |
| chat reply (D-1103 point 1446; its bio as "Who you are", point 1464) | none: the unit's own carried lines (`speechExamples`, a thrall's tone) as its voice, and a thrall's ruled manner | none: the talk needs the AI (the input says so) | 🟡 | v6 FT-097: a dealt pool of reply shapes per archetype × mood, if the log audit finds sameness |

Not AI fields, already offline: quest card titles and hooks (`quest-cards.json`, 5,185, E-0470) and side-quest clients (`quest-givers.json`, E-0470).

## 7. Order (the designer, 2026-12-09)

"i think you should try with the short items, everyday, and long eexamples first. if it works well, then you can do the ultra long unit speech one." Then: "make improvements on pilot, once you are satisfied and the cost is good, go ahead and do everything overnight".

1. Finish E-0477 (everyday remarks, per archetype): merge (the review's drops for the 91 it read, the code filters for all), top-up, lab, wire.
2. **E-0478: the pilot**, one key of every pool, read for quality and cringe, prompts fixed for each class of fault (section 3 step 5), then **the bulk**, every key of the 17 pools:
   - **short items, 1000 a key:** foe names (36 foe types), weapons (29 fighting styles), move names (29 moves, about 1000 written, the first 100 a manner kept), epithets (21 skills and ten years' service), trades (28 backgrounds), quarters uses (56 goods), relic names (34 relic kinds);
   - **everyday, 100 a key:** boss names (36 foe types, on the boss words), check lines (17 skills × sure, unsure, pass, fail), place lines (10 location types × start, win, retreat), paper comments (16 news kinds, with `{building}` and `{region}`), moments (good or bad × around the fort, at a building, on a quest, with `{a}` `{b}` `{at}`), relic lines (34 relic kinds);
   - **long examples, 100 a key:** bios (28 backgrounds), thrall looks (18 race × gender tables), expressions (20 temperaments), work poses (17 trades).
3. Wire each pool into its prompt (one dealt example) and into the AI-off text, measure (section 5), show the designer.
4. **Then, if those work well, the unit speech per archetype × situation** (about 20 situations × 152 archetypes × 100; the reply lines dealt by the engine with no AI). Merge the situations to about 20 first.

**Cost** at API prices (Sonnet 5.5, $2 / $10 per million, through the subscription), measured in E-0478's pilot with thinking off: a short-item key about 13,000-40,000 output tokens (relic names the dearest), an everyday key about 2,000-10,000, a long key about 8,000-30,000. The bulk of step 2 is about $60-75; the unit speech of step 4 about $85 at 20 situations.

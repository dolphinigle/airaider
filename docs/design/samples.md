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
3. **Key the pool by what changes the text.** The speaker's archetype for anything a unit says (150 archetypes, `archetypes.json`); the situation (the quest's start, a fight won, a check failed, the week's note kind); the subject (a location, a foe type, a relic subtype, a fighting style). A line must fit every unit or thing under its key.
4. **100 lines per key, written in one call** (the designer, 2026-12-09: "just do 100 for each instead of by how often, just make sure all 100 fits in the ai context size so no clear duplicates"), so the writer sees the whole set and repeats nothing. **Short items (a word or a short phrase: a trade like "squire" for the soldier background, a foe name, a weapon, an epithet, a relic name): 1000 per key**, also in one call ("for the short items make them 1000 instead for ultimate variety"; first "like 500"). **Longer examples (a bio, a challenge) stay examples the AI can play with**: varied in shape and opening, each a different take, so the AI writes its own rather than filling one frame ("rmb for some like bio, to make sure ai can still play with it, again these are examples").
5. **Deal by hash, never by `s.rng`.** The key is the seed, the unit or quest and the field (`hashPick(\`${key}:<field>:<archetype>\`, pool)`), so a reload deals the same and no two units of a kind share a line by design.
6. **Deal for the voice that speaks.** When the AI picks the voice (the recruit call), deal one line beside each choice, labelled, so the example for the picked voice is there; when the engine knows the speaker, deal from that speaker's key only.
7. **Carried lines are samples too.** A unit's saved `speechExamples` and greeting ride every later run, moment and report call as its voice. A bad line on a card repeats for the whole game, so the pools that make cards get the strictest review.
8. **Pools live in data.** `v5/src/engine/data/<pool>.json`, keyed (`{ "<key>": ["line", …] }`); the writer script and its raw answers in the experiment that made it; the registry (section 5) names every pool. v6 reads the same files.

## 3. Writing a pool

1. **Open the experiment** (`rec.mjs experiment`), as E-0474/E-0475/E-0477. Copy `run.mts` from E-0477: `run` (writer), `review`, `merge`.
2. **The writer prompt** (Sonnet through the local claude CLI, one job per key, two processes of two):
   - who speaks and when, in one sentence; the bar: "Animal Crossing dialogue: what a real person would actually say, plain everyday words, fillers welcome";
   - the line's length (the field's own), and "about one small, real thing, said plainly: every word means what it says, and things do only what they really do (a mule kicks, the wind is cold, a rope burns your hands)";
   - "fits anyone of that kind": no names, trade, skill, weapon, place or number unless as a slot;
   - the subjects or situations to spread over, each about as often, and the shapes to vary (statement, question, complaint, aside, thanks); "most lines open with something other than "I"";
   - 3-5 register samples from **other** keys (never the key's own voice);
   - the key's own description and talk cue; ask 20% more lines than kept.
3. **Mechanical checks in `merge`:** the field's word and character limits, no digit or markup, no capital mid-sentence (a name or a place; the key's own cue words and the chuunibyou titles excepted, E-0474), once per key (case and punctuation aside).
4. **The review** (`review`, Sonnet; Opus refused these calls through the CLI on 2026-12-09): one call per key with its numbered lines. Keep a line only when: it says one small, real thing plainly, every word meaning what it says (a rope does not bite, walls do not listen, the wind does not howl at anyone); it reads clearly the first time, nothing odd, forced, clever or quotable; it sounds like the kind of person; it fits any leader and company (no "my lord", "sir", "captain" that fixes the leader's sex or rank, no names). The reviewer lists the failures with a reason; `merge` drops them. E-0477's first three keys: 4, 27 and 48 of about 120 dropped ("Walls listen", "Bed's calling", "kicked the bucket", 46 "my lord").
5. **Art pools carry the unit-art rules.** A writer and a reviewer for any art pool (looks, clothes, gear, poses, expressions, thrall rows) take their rules from the art tables and AGENTS.md's art section: hot but SFW, adults only and never childlike, popular archetypes weighted over variety, the bulge, cleavage, hurt-pose and furry rules, no fetish gear, thrall rows as new characters with rags, a job piece, a keepsake and the restraint materials (the designer, 2026-12-09: "for the art, do ensure the guideline for making them from the table, eg "must be hot" and stufs"; memory: character-art-appeal, E-0041, E-0354, D-0861). The reviewer rejects a row that breaks one.
6. **Top up** any key under its size with a second writer run that names what was dropped, then review again.
7. **Show the designer about 20 lines** from different keys before wiring it (the tone is the designer's, AGENTS.md).
8. **Record:** the experiment's Setup, Result (sizes, drops, samples), a findings line; the registry row (section 5) in the same commit.

## 4. Showing samples in a prompt

- **Say what the example is for, and that the words are new:** "an everyday remark shaped like the Remark shown for the voice you took, in new words" (E-0477); "in a tone like: …" (E-0475). Never "like the X below" alone.
- **One example per field per call** (two or three for a field whose variety matters, as E-0475's three remark lines), from the speaker's key.
- **The instruction itself sets no fixed words.** "what someone has to do" put "Someone has to" in 98% of challenges; describe the content ("what is in the way, and what it takes"), and let the dealt example carry the shape.
- **Examples from other keys show register only**, labelled so ("from another company, to show the style only"), and never the unit's own voice.
- **Prompts stay short (AGENTS.md):** a dealt line replaces a rule, never sits beside it; give the word count with every change.
- **Render and cold-read** every touched prompt (`npm run -s cli -- prompts`; a zero-context reader explains every field).

## 4b. Adding a key later

A new archetype, background, foe type, fighting style, good or relic kind gets its own lines in every pool keyed by that kind, before it ships: add it to its data file (`archetypes.json`, `content.ts`, `foes.json`), then for each pool in the registry keyed by it run the pool's writer for that key alone (`run.mts run '^<key>$'`), its review (`run.mts review '^<key>$'`), the top-up if under size, and `merge`; show the designer a few lines; tick the key in the registry. A key with no lines deals nothing and shows nothing offline, so a test (`samples.test.ts`, with the first pool built) fails when a pool lacks a key its kind has.

## 5. Measuring

- **Lab** (per change): the live call on Haiku (never OpenAI), 36 cases, single-shot; per field: a copy (70% or more of its words in the dealt line), a motif carried (a content word shared with the dealt line), a figurative word (bite, sting, howl, whisper…), first-word spread. Targets: copies under 5%, motifs under 10%.
- **Log audit** (per playtest): the same measures over the designer's `ai-calls.jsonl`, and per field the share of the ten most common answers (E-0477 `before.py`, the sameness audit in its README). A field whose top ten answers are over 15% of all is a pool to write or grow.

## 6. The registry

Every AI-written field the player sees, by call. **Pool**: what is dealt to the AI now. **Offline**: what shows with the AI off now. Status: ✅ a keyed pool; 🟡 a small or fixed set; ❌ one fixed example or none.

### recruit (a recruit's card; `ai/prompts/recruit.ts`)

| Field | Pool now | Offline now | Status | Proposal |
|---|---|---|---|---|
| greeting | `greetings.json`, 150 archetypes × ~160 (E-0474) | OPENER × HOOK template (8 × 42) | ✅ / 🟡 | offline: deal from `greetings.json` by the voice |
| speechExamples[1] remark | `small-talk.json`, 150 × ~100 (E-0477, in progress; was 8 fixed) | none | ✅ (building) | offline: deal by the voice |
| speechExamples[0] card line | `gold-samples.json`, 30 personas, one dealt from another persona | CARD pool, 25 traits × 2-3 | 🟡 | a "leader drops by" pool per archetype, ~100, beside the remark |
| lines.job / quest / gift | one fixed "Fine. I'll get started." | BARK, 4 voices × 3 × 3 | ❌ | pool per archetype × kind, ~50 each; **the engine deals a line each time, no AI** (generic by design; the call shrinks) |
| bio | one fixed bio | template: race, background, place, turn | ❌ | pool per background group (~30), with `{race}` `{place}` slots; dealt one as example |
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
| epithet | none | none (the player types one) | ❌ | pool per background and per trait (~20), "Draw on their background" kept |

### moment, abilities, relic, theme

| Call / field | Pool now | Offline now | Status | Proposal |
|---|---|---|---|---|
| moment line | one fixed ("Bryn burned the stew again…") | 6 templates | ❌ | pool of ~100 two-person moments with `{a}` `{b}` `{at}` slots, by tone (good, bad, plain) |
| abilities weapon | one fixed per class | none (the style alone) | ❌ | pool per fighting style (~30), offline shown as the weapon |
| abilities name | tone rule only | the generic move name | ❌ | pool per move × manner (humble, proud, cruel), ~10 each |
| relic kind, name, line | none | adjective + subtype; the ticket line | ❌ | pool per subtype: ~20 names and ~20 lines |
| theme title, flavor | none (the player's own theme) | the Job name; none | n/a | keep: it rewrites the player's text, no offline pool needed |

### art (the Redraw writer; `unitart/write.ts`)

| Field | Pool now | Offline now | Status | Proposal |
|---|---|---|---|---|
| look, clothes, gear, appearance, colours | `pools.json`, 18 race × gender tables × 45 rows, 4 dealt (3 for looks) | the shared set's spec | ✅ | keep |
| poses, faces | `poses.json`, 12-15 ideas per slot, 3 dealt; work per trade 3-6 | the shared set | ✅ / 🟡 | grow work ideas to ~10 per trade; the unused `Medicine` list goes |
| thrall look, clothes | none (fall back to merc rows the writer never saw) | the shared set | ❌ | a thrall table per race × gender (rags, job piece, keepsake), ~20 |
| expression | none | `''` | ❌ | ~10 per temperament |

Not AI fields, already offline: quest card titles and hooks (`quest-cards.json`, 5,185, E-0470) and side-quest clients (`quest-givers.json`, E-0470).

## 7. Order (the designer, 2026-12-09)

"i think you should try with the short items, everyday, and long eexamples first. if it works well, then you can do the ultra long unit speech one."

1. Finish E-0477 (everyday remarks, per archetype): review, top-up, merge, lab, wire.
2. **Short items, 1000 per key:** foe names (36 foe types), weapons (29 fighting styles), ability names (29 moves), epithets and trades (28 backgrounds each), quarters uses (60 goods), relic names (34 relic kinds). About 244 keys.
3. **Everyday subject pools, 100 per key:** boss names, challenge and pass/fail lines per check skill, location start/win/retreat/wipe lines, paper comments per event effect, moments, relic lines. About 199 keys.
4. **Long examples, 100 per key:** bios per background, thrall looks per race × gender, expressions per temperament, work poses per trade (art rows under the art rules). About 84 keys.
5. Wire each pool into its prompt (one dealt example) and into the AI-off text, measure (section 5), show the designer.
6. **Then, if those work well, the unit speech per archetype × situation** (about 20-39 situations × 150 archetypes × 100; the reply lines dealt by the engine with no AI). Merge the situations to about 20 first.

Cost at API prices (Sonnet 5.5, $2 / $10 per million, through the subscription, measured on E-0477: about 1,700 tokens in and 34 out per everyday line, thinking included): steps 2-4 about $90 (short items about $56 at 1000 per key); step 6 about $210 at 20 situations, $405 at 39.

# Prompt audit: every game-AI prompt except recruit (cheap-model rule)

Worktree `/home/irvan/airaider-persona` (HEAD aff1c7aa). Ground truth: `v5/test/prompts/*.txt`. Checks: `v5/src/engine/text/ai.ts` `checkReply`.
The rule: cheap models need clear, concise instructions; long and complex is bad. Short, plain, few fields, one or two examples, positive, no instance-patches. Speech: in character, believable, plain, nothing clever (D-0620, D-0621).

Word counts are system + user, schema left out, for the snapshot's inputs (`wc -w`). Proposed texts are written out as they would render for the same inputs. Lines marked *(conditional)* print only when the case applies; they are not in the snapshot count.

## 0. Shared changes (common.ts), do first

| Item | Verdict | Why |
|---|---|---|
| `SYSTEM`: "You write text for a **gritty** fantasy mercenary game. Plain, concrete words. The game shows every number, ..." | SHORTEN: drop "gritty" | D-0621 flags it as tone flourish. Used by quest, report, abilities, forge, material, theme. recruit.ts does NOT import it, so the other builder is unaffected |
| `CALLOUT` (arcade callouts, "a little wry", 3 samples) | CUT (delete the export) | Dead: imported nowhere. Also asks for cleverness |
| `FAMILY` values: `'humanoid foes: bandits, raiders, cultists'` → renders "Foes: humanoid foes: bandits, ..." | SHORTEN the values: `Humanoid: 'bandits, raiders and cultists'`, `Construct: 'golems and clockwork'`, the rest unchanged | "Foes: ... foes:" says it twice; used by quest and run headers |

New SYSTEM (25 words):
`You write text for a fantasy mercenary game. Plain, concrete words. The game shows every number, so your text has none, in digits or in words.`

Shared wording to lift into common.ts (one wording, several calls):
- `BUBBLE = 'Plain spoken words, three to eight words a bubble.'`: run before, run after (report says the same in its own sentence).
- `VOICE` (rewritten below): run before and run after (already shared).
- `LINE = 'line: one short sentence on how it looks or feels.'`: forge and material (today identical text, twice).
- `NAMING` (rewritten below): both abilities variants (already shared).
- A merc's speech quirk rendered once as `Habit, in one line only: ...` (run after) instead of explaining "a quirk after a semicolon" in prose in two prompts.

---

## 1. Quest card (`quest.ts`)

**Now: 307 words.** Produces the board card: `mods`, `checks`, `pair` (Unknown only), `foes`, `boss`, `title`, `hook`, `drops`. All fields are read (`applyQuest`).

| Rendered line | Verdict | Reason |
|---|---|---|
| SYSTEM | SHORTEN | drop "gritty" (§0) |
| "Voice: a plain notice a town crier shouts, one breath. Lines from other quests, for the voice only:" | MERGE into `hook:` | the voice is the hook's only; a separate block reads as applying to every field |
| two crier samples | SHORTEN to one, inside `hook:` | one example per field; keep the order form ("Hunt the wolf...") that matches a job |
| "A quest card on the company's board." | KEEP | frame |
| "Foes: humanoid foes: bandits, raiders, cultists." | SHORTEN | FAMILY fix (§0) |
| "Place: the quarry." | KEEP | input |
| "A fair job." | CUT | no field depends on it; the card shows difficulty as data (D-0467) |
| "The card may mention teeth or masks, as plain things in the place." | KEEP, light shorten | the dealt atoms (variety) |
| `mods:` "...that fits these foes best, from: [glossed deal]" | SHORTEN "these foes best" → "best" | deal and glosses are inputs |
| conditional " Pick Swarm or Single target, not both." | KEEP | the check rejects both (sets foe count) |
| `checks:` "the two skills the squad must use on the way, fitting the place, from: ..." | KEEP ("must use" → "uses") | input |
| `pair:` (Unknown) | KEEP | input |
| `foes:` "two names, one per kind of foe the squad fights: singular, one to three words, as "Bone Hound", fitting the place and the twists." | SHORTEN | "one per kind" = "different"; "fitting the place and the twists" restates the frame |
| `boss:` "the name of the boss in the last fight, one to three words, built on the word Hermit." | SHORTEN | "in the last fight" not needed for a name |
| `title:` | KEEP, drop "plain" | SYSTEM already says plain |
| `hook:` "one plain clause under fourteen words ending in "!": the foes, the place, and the job: ..." | KEEP + absorb the voice line and one sample | |
| `drops:` "a line for each find the squad can bring home (a common recruit (a person); ... in this order): under ten words, shaped "a [clothing or wrapping] [...] from [...]", as "a cloaked recruit from the old well". A find known for a skill may go by that trade." | SHORTEN | the find list out of the parenthesis (it was a nested bracket inside a bracket); "(a person)" goes when no gender is given (KIND: `recruit: 'recruit'`, `captive: 'captive'`; keep "(a woman)"/"(a man)" from the gender, keep the relic/material glosses); template and example kept, they are the format the ticket line needs |

**Proposed (249 words):**

system: SYSTEM (§0)

user:
```
A quest card on the company's board. Foes: bandits, raiders and cultists. Place: the quarry. The card may mention teeth or masks, as things found there.

mods: the fight twist that fits best, from: Swarm (many weak foes), Thorns (foes that hurt whoever hits them), Regenerating (foes that heal), Evasive (foes that are hard to hit).
checks: the two skills the squad uses on the way, fitting the place, from: Athletics (climbing and running), Nature (plants and weather).
foes: two different foe names, singular, one to three words each, as "Bone Hound".
boss: the boss's name, one to three words, built on the word Hermit.
title: the card's headline, two to four words naming the foes, the place or the prize.
hook: the card's text, a town crier's shout in one breath, under fourteen words, ending in "!": the foes, the place and the job: rescue someone taken. As: "Hunt the wolf that drags off the miller's goats!"
drops: a line for each find, in this order: a common recruit; a common recruit; a fine wolfkin recruit (a woman) known for Doctor (wounds and sickness). Each under ten words, shaped "a [clothing or wrapping] [the find in its given words] from [a spot there]", as "a cloaked recruit from the old well". A find known for a skill may go by that trade.
```
(The cut is only 19%: about 150 of the remaining words are dealt inputs and their glosses, which stay.)

**Risks:**
- One hook sample: hooks may all open with "Hunt the ...". Read ten hooks after the change; if they clone, deal one of the two current samples by hash on the quest id (no new input, same table).
- Dropping "A fair job.": `QuestReq.difficulty` becomes unread in the prompt (keep the field, the fallback may use it; only the prompt line goes).
- `foes` "different": `applyQuest` already drops a repeated name to the fallback; no check change.
- `drops` check (`line(x, 70, {min: 4})`, leading "A " lowered, trailing "." stripped) is unchanged by the wording.
- FAMILY change also changes the run header (§3, §4).

---

## 2. Abilities, fighter (`abilities.ts`)

**Now: 204 words.** Produces `style`, `element` (Magic), `weapon`, `move`, `mods`, `name`. All read (`applyAbilities`).

| Rendered line | Verdict | Reason |
|---|---|---|
| SYSTEM | SHORTEN | §0 |
| "Nox Ember, a mercenary: wolfkin woman." / "Personality: Lazy, Cruel." / "They fight as Magic: [rule]." | KEEP | inputs; the name's tone depends on personality |
| `style:` / `element:` | KEEP | deals |
| `weapon:` "..., two to four plain words, in the manner of "rune-cut staff", fitting the style." | SHORTEN "plain" (SYSTEM says it), "in the manner of" → "as" | one example kept |
| `move:` + the three dealt moves | KEEP | deal |
| `mods:` + offer; conditional ' At most one "to".' | KEEP | the check rejects two conversions |
| NAMING "name: a fantasy-skill name for the move." | KEEP | the register |
| "Think of a few names that tell what it does, then pick the one this merc, with their personality, would choose." | SHORTEN to "saying what it does, as this merc would name it" | a think-then-pick step with no field to think in; cheap models skip it |
| "For example, humble people give plain, standard names; proud people grand ones; cruel people menacing ones." | SHORTEN | same idea in a third of the words |
| "It is a name, not a saying." | CUT, replaced by "two or three words" | instance-patch phrased as a ban; a length says it positively |

**Proposed (181 words):**

system: SYSTEM (§0)

user:
```
Nox Ember, a mercenary: wolfkin woman.
Personality: Lazy, Cruel.
They fight as Magic: slow blasts that hit every foe.

style: the flavour of their magic, from: Lightning, Frost, Unorthodox.
element: what their magic deals, from: Lightning, Frost.
weapon: the focus or weapon they fight with, two to four words, as "rune-cut staff", fitting the style.
move: the move that fits them best:
- Staggering Blast: knocks every foe's attack bar back
- Withering Blast: foes it hits cannot heal for a while
- Blast: the biggest blast
mods: three different touches that shape the move, from: Keen (more crits), Heavy (slow but huge), Slow Start (weak at first, strong later), Potent (more damage), Charging (strong early in the fight), Accurate (never misses).
name: a fantasy-skill name for the move, two or three words saying what it does, as this merc would name it: a humble merc plainly, a proud one grandly, a cruel one menacingly.
```
New `NAMING`: `name: a fantasy-skill name for the move, two or three words saying what it does, as this merc would name it: a humble merc plainly, a proud one grandly, a cruel one menacingly.` The `WEAPON` table keeps its four "what" phrases; the shared tail becomes `, two to four words, as "<example>"`.
(Only 11% shorter: most of the prompt is the deal.)

**Risks:**
- Name check is `nameOf(x, 28, 3)`: Latin letters, spaces, hyphen, apostrophe, at most 28 characters. "two or three words" should keep grand names under 28; a saying with a comma or "!" already fails to the fallback. Read a batch of proud/cruel names for length.
- `weapon` is also `nameOf` (32 chars): unchanged.
- Keep the ' At most one "to".' line: `checkReply` rejects two conversions.

## 2b. Abilities, plain hit (`abilities.ts`, `r.plain`)

**Now: 108 words.** Produces `name` only (the plain hit's name).

| Rendered line | Verdict | Reason |
|---|---|---|
| SYSTEM | SHORTEN | §0 |
| who lines | KEEP | inputs |
| "They have no fighting skill: in a fight they hit with their Roguery skill (...), one simple hit." | KEEP | test `ai.test.ts:232` asserts `their ${skill} skill` |
| NAMING with "that hit" | SHORTEN | same as §2 |

**Proposed (89 words):**

system: SYSTEM (§0)

user:
```
Kael Pike, a mercenary: elf woman.
Personality: Calm, Zealous.
They have no fighting skill: in a fight they hit with their Roguery skill (locks, traps and sneaking), one simple hit.

name: a fantasy-skill name for that hit, two or three words saying what it does, as this merc would name it: a humble merc plainly, a proud one grandly, a cruel one menacingly.
```
**Risks:** the `.replace('for the move', 'for that hit')` on NAMING must still match the new NAMING text.

---

## 3. Quest run, before (`run.ts` `beforePrompt`)

**Now: 178 words.** Produces one bubble `n<k>.before[{speaker, text}]` per speaking node; `speaker` may be `actor` on a check. All read (`applyRun`).

| Rendered line | Verdict | Reason |
|---|---|---|
| "Write mercenary speech bubbles for a fantasy quest, one said as the squad reaches each step listed, before it starts." | KEEP, merged with the `before:` line | |
| "Only some steps of the quest are listed; the rest play without a line." | CUT | the schema holds only the listed keys |
| "Plain spoken words, three to eight words per bubble." | KEEP (`BUBBLE`) | the length the check allows (ten words, sixty characters) |
| "before: one bubble about what lies just ahead." | MERGE into line one | |
| VOICE "speaker is a supplied merc ID (the examples show names, for reading)." | SHORTEN | the enum in the schema says which IDs |
| VOICE "Each merc's speech and speechExamples set their tone, persona and traits their attitude: they colour the word choice. Every bubble is the plain thing that merc would say." | SHORTEN, in D-0621's words | one sentence: in character, believable |
| "For a check, actor means whoever attempts it (the game knows who that is)." | KEEP *(conditional)*: only when a check is listed | not in this snapshot |
| "Two examples from another quest, for the writing level:" + 2 examples (both PASS in E-0215's inventory) | KEEP the fight one; the check one *(conditional)*, with the actor line | an `actor` example with no check listed confuses |
| user "Participating mercs: [JSON with "speech":"","speechExamples":[]]" | SHORTEN to one plain line a merc, empty parts left out | JSON keys and empty arrays are noise to a cheap model; the same facts |
| user "n3: fight with ..." / "n4: final fight, with the boss Warlord." | KEEP | input; a check node reads `Crafting check; a fail ends the quest.` / `Crafting check; a fail costs reward, the quest goes on.` (today "obstacle; failure ... costs reward and the quest continues") |

Merc line format (shared with §4): `m1 Ines Ashford: Silent protector; Kind, Brave.` then, when present, ` Talks: blunt, few words.` and ` Says things like: "Rain's coming." "Pay first."`

New `VOICE`: `speaker: the id of the merc who speaks (the examples show names). Each bubble is what that merc would really say there, in their own manner: how they talk, their persona and traits.`

**Proposed (123 words):**

system:
```
Write speech bubbles for mercenaries on a fantasy quest: one bubble as the squad reaches each step listed, about what lies just ahead. Plain spoken words, three to eight words a bubble.

speaker: the id of the merc who speaks (the examples show names). Each bubble is what that merc would really say there, in their own manner: how they talk, their persona and traits.

An example from another quest:
n1 (fight with a bandit captain): Lior: Stay close, Isolde.
```
*(conditional, a check listed; "An example" becomes "Examples")*:
```
For a check, speaker actor is whoever attempts it.
n2 (Crafting check): actor: Give me a moment with this winch.
```
user:
```
Quest: Hunt in the sunken chapel. Humanoid foes gather near the sunken chapel.
Place: the sunken chapel. Foes: bandits, raiders and cultists.
Mercs:
m1 Ines Ashford: Silent protector; Kind, Brave.
n3: fight with Bandit, Cutthroat, Deserter.
n4: final fight, with the boss Warlord.
```
**Risks:**
- The GUI hands the plan-time reply to departure only when `keyOf` (id + system + user) matches (`src/ai/browser.ts:29`). Both go through the same renderer, so they still match; make sure nothing in the new merc line reads state that changes between plan and departure.
- `ai.test.ts:69`: no digit in user except `n1`/`m1` labels. Fine.
- The before call still shows speech without the quirk (`runReq` strips it).
- Changing the label "obstacle" to "check" is cosmetic; no check reads it.

---

## 4. Quest run, after and Reward (`run.ts` `afterPrompt`)

**Now: 361 words.** Produces `n<k>.after[]` (one bubble solo, up to two in a squad) for the foreseen branch, and `reward.<id>.end` (alive at the end) and `.retreat` (everyone). All read.

| Rendered line | Verdict | Reason |
|---|---|---|
| "Write mercenary speech bubbles for a fantasy quest that has just played out. Plain spoken words, three to eight words per bubble." | KEEP (`BUBBLE`) | |
| "The lines below say what happened at each step listed (the other steps passed without note)." | SHORTEN, drop the bracket | schema holds only the listed keys |
| "after: one bubble said right after that step, about what just happened there to the speaker or a squadmate." | KEEP | |
| squad only: "Bubbles are read in order: the second speaker may answer, **tease** or agree with the first, and mercs may call each other by the names the lines use." | SHORTEN, drop "tease" | D-0621 lists "tease" as a cleverness ask |
| "A merc who went down is hurt but still talks; a merc who died says nothing after that step." | SHORTEN | real rule, nothing checks it |
| VOICE | SHORTEN | §3 |
| "A speech that ends with a quirk after a semicolon: that merc uses the quirk in one bubble only, the reward lines included." | CUT, rendered in the merc line as ` Habit, in one line only: <quirk>.` | the input says it where it applies; no prose about semicolons |
| "An example from another quest, for the writing level:" | SHORTEN to "Examples from another quest:" | |
| n1 example (two speakers, PASS) | KEEP *(conditional)*: squads only | in a solo call it shows two bubbles where one is allowed |
| n2 example ("Blasted lock. Sorry.", PASS) | KEEP | |
| "reward: for each merc ID, what that merc says on the way home, in their own tone, three to eight words. end: about how the quest really ended, as the End line says. retreat: the line the game shows instead if the player pulls the squad out early, at any step." | SHORTEN | tone and length already given above |
| "A merc who died is given only a retreat field." | CUT | the schema already holds only `retreat` for them |
| Reward example: "Lior end: Next round is on me, Isolde. / Isolde end: You owe me a rib. / Lior retreat: We were not ready." | CUT "You owe me a rib." | E-0215 marks it FAIL (punchline); keeps one end and one retreat |
| user header | as §3 | |
| user facts and End line | KEEP | the inputs the lines depend on |

**Proposed (246 words, solo snapshot):**

system:
```
Write speech bubbles for mercenaries on a fantasy quest that has just played out. Plain spoken words, three to eight words a bubble.

The lines below say what happened at each step listed. after: one bubble said right after that step, about what just happened there to the speaker or a squadmate. A merc who went down still talks, hurt; a merc who died says nothing after that.

speaker: the id of the merc who speaks (the examples show names). Each bubble is what that merc would really say there, in their own manner: how they talk, their persona and traits.

reward, for each merc: end: what they say on the way home about how it ended, as the End line says. retreat: what they say instead if the squad pulls out early.

Examples from another quest:
n2 (Roguery check): Umber tried it and failed: less reward, the quest goes on. Umber: Blasted lock. Sorry.
reward: Lior end: Next round is on me, Isolde. / Lior retreat: We were not ready.
```
*(conditional, a squad)*: "after: one bubble" becomes "after: one or two bubbles from different mercs", followed by `The second may answer or agree with the first, by first name.`, and the example block opens with `n1 (fight with bandits): won; Isolde went down (injury: cracked rib); Lior dealt the most damage. Lior: Isolde! Stay down, I have this. / Isolde: Just a rib. I am fine.`

user:
```
Quest: Hunt in the sunken chapel. Humanoid foes gather near the sunken chapel.
Place: the sunken chapel. Foes: bandits, raiders and cultists.
Mercs:
m1 Ines Ashford: Silent protector; Kind, Brave.
n3 (fight with Bandit, Cutthroat, Deserter): won; nobody got badly hurt.
n4 (final fight, with the boss Warlord): won; Ines landed the killing blow on the boss, Warlord; nobody got badly hurt.
End: the quest was done; brought home the full purse and a recruit.
```
A quirk merc's line: `m2 Brakka Vane: Grumpy brawler; Wrathful. Talks: blunt, few words. Habit, in one line only: calls everyone "boss". Says things like: "..."`

**Risks:**
- The quirk moves from the speech string to its own clause: run-after must still show it only on the hashed one-in-three quests (`quirkSpeech`); render the clause from the part after `;` of the speech `runReq` already passes. Check one quirk quest by eye that it shows up once and not in every line.
- Dropping the dead-merc reward sentence: the schema already gives a dead merc only `retreat`; `checkReply` asks for nothing more.
- "by first name": the stock lines use the full name when two squadmates share a first name; the AI may now pick the ambiguous one. Flavor only.

---

## 5. Base report bubbles (`report.ts`)

**Now: 179 words.** Produces `n1..nk`, one short line per dealt speaker. All read (`applyReport`).

| Rendered line | Verdict | Reason |
|---|---|---|
| SYSTEM | SHORTEN | §0 |
| "The week ends at a mercenary company's base. Each speaker says one plain remark about their week, three to eight words, in the tone in brackets after their name, as a speech bubble by their face." | SHORTEN | "as a speech bubble by their face" is where it shows, not what to write; "about their week" → "about what their line says" covers the news case too |
| "The bubbles are read in order, so a later speaker may answer, **tease** or agree with an earlier one." | SHORTEN, drop "tease" | D-0621 |
| "Some speak of the company's news rather than their own week; it is theirs to share all the same." | CUT | merged into "about what their line says" |
| "A tone that ends with a quirk after a semicolon: that speaker uses it in this line." | KEEP *(conditional)*: only when a bracket holds `;`, as `Use a habit after a semicolon in that speaker's line.` | not in this snapshot |
| "Lines from another company, for the level only:" + 3 samples (all PASS) | SHORTEN to two | one or two examples; Hale + Moss also show answering |
| the speaker lines | KEEP | inputs |

**Proposed (122 words):**

system: SYSTEM (§0)

user:
```
The week ends at a mercenary company's base. Each speaker below says one plain remark, three to eight words, about what their line says, in the tone in brackets. They speak in order, so a later one may answer an earlier one.
Lines from another company, for the level only:
Hale (blunt): "We earned this one." Moss (cheerful): "Pay me first, Hale!"

n1: Ines Ashford (plain), who wanted to level up but Morale is too low.
n2: Yara Stone (plain), who is new to the company this week.
n3: Sela Thorne (plain), who went without food.
```
**Risks:**
- Losing "it is theirs to share all the same": a merc might speak of a company find as someone else's. Read a report week with a news note (D-0600).
- Outside this pass: the `about` text carries an engine word ("Morale is too low", from week/notes.ts). Not a prompt-file fix; note it for the notes pass.

---

## 6. Forge (`forge.ts`)

**Now: 111 words.** Produces `name`, `line` for a forged relic. Both read.

| Rendered line | Verdict | Reason |
|---|---|---|
| SYSTEM | SHORTEN | §0 |
| "A relic just forged from Fire salvage hoard: a tool," | KEEP | input |
| "a fine thing a mercenary carries, keeps in a room, or the company sets in a workshop." | CUT | 17 words of where relics go; neither field needs it |
| "It carries fire power, the Rustic look, help with Mining (...)." / "It came out sturdy." | KEEP | facts |
| `name:` "what the stock list calls it, two to four plain words naming what it is, with its look." | SHORTEN | "plain" in SYSTEM; "stock list" restates "naming what it is" |
| `line:` "the flavor text under the name, one short sentence on how it looks or feels, plain and **a little wry**." | SHORTEN (`LINE`), drop "a little wry" | a cleverness ask; "plain" in SYSTEM; where it shows is not needed |

**Proposed (75 words):**

system: SYSTEM (§0)

user:
```
A relic just forged from Fire salvage hoard: a tool.
It carries fire power, the Rustic look, help with Mining (digging and rock).
It came out sturdy.

name: two to four words naming what it is, with its look.
line: one short sentence on how it looks or feels.
```
**Risks:**
- Tone: "a little wry" is not speech, but it is the designer's flavor tone (D-0339). Cutting it follows D-0621's "no clever stuff"; show the designer three forge lines before and after.
- Without the "carries / room / workshop" sentence, a line may assume one use ("hangs at your hip") for a piece of furniture. Flavor only; `line(x, 150, {min: 8})` is unchanged.

## 7. Material (`material.ts`)

**Now: 111 words.** Produces the dealt picks (`style`/`element`/`attribute`, when dealt), `name`, `line`. All read.

| Rendered line | Verdict | Reason |
|---|---|---|
| SYSTEM | SHORTEN | §0 |
| "A rare material for the company's forge, first seen as ..." | KEEP | input |
| "It carries ..." / "The forge could make it into a tool." / "It suits Mining (...) work." | KEEP | given facts (D-0466) the line must not contradict |
| pick lines `style: its look, from: ...` | KEEP as is | test `forge.test.ts:332` matches `^style: its look, from: ` |
| `name:` "what the forge shelf calls it, one to three plain words: the stuff it is (...), with a word for its look or what it carries." | SHORTEN | drop "what the forge shelf calls it" and "plain" |
| `line:` same as forge | SHORTEN (`LINE`) | §6 |

**Proposed (92 words):**

system: SYSTEM (§0)

user:
```
A rare material for the company's forge, first seen as a bundle of oily hides.
It carries fire power, the Rustic look.
The forge could make it into a tool.
It suits Mining (digging and rock) work.

name: one to three words: the stuff it is, with a word for its look or what it carries.
line: one short sentence on how it looks or feels.
```
(With no `found`, the name line keeps ` (${r.stuff})` after "the stuff it is".)

**Risks:** as §6 (tone). The name check `nameOf(x, 36, 3)` is unchanged.

## 8. Building theme (`theme.ts`)

**Now: 127 words.** Produces `title`, `flavor`, `traits` (0 to 2), `style`. All read (`applyTheme`).

| Rendered line | Verdict | Reason |
|---|---|---|
| SYSTEM | SHORTEN | §0 |
| "The player themes a building in their mercenary company's base. Building: Work Yard, making wood. Its job: Laborer, working with Athletics (...)." | SHORTEN | "The player themes a building" and the next line say it twice |
| "The player's theme: "..."" | KEEP | input |
| `title:` "what a Laborer here is called under this theme, one to three words naming the worker, fitting the theme." | SHORTEN | "naming the worker" and "fitting the theme" repeat the first half |
| `flavor:` "the building card's text, one short sentence on how the place looks under this theme." | SHORTEN | drop where it shows |
| `traits:` "the worker traits that suit this place best, none, one or two, from: ..." | KEEP, reordered | deal |
| `style:` | KEEP | deal |

**Proposed (112 words):**

system: SYSTEM (§0)

user:
```
A building in a mercenary company's base: Work Yard, making wood. Its worker: Laborer, working with Athletics (climbing and running).
The player's theme for it: "a moonlit grove tended by woodcutters".

title: what a Laborer here is called under this theme, one to three words.
flavor: one short sentence on how the place looks under this theme.
traits: none, one or two worker traits that suit this place, from: Calm, Cruel, Nimble, Quiet, Clever.
style: the look a relic here should have, from: Rustic, Japanese, Ancient.
```
**Risks:** "Its worker:" stands for the Job name; with no worker Job, `job` falls back to the building name ("Its worker: Work Yard"), which reads oddly. Keep "Its job:" if that case occurs. `title` is `nameOf(x, 28, 3)`: unchanged.

---

## Fields and inputs nobody uses

- **No schema field is unused**: every field asked is read by an apply function. `abilities.element` is half-used: a style named for an element overrides it (`applyAbilities`, D-0562); it still decides for a non-element style, so it stays.
- **Dead code:** `CALLOUT` in common.ts (imported nowhere).
- **Request data no prompt renders:** `RunReq.atoms` (set in `runReq`, never printed by run.ts). After §1, `QuestReq.difficulty` is unread by the prompt too (keep it only if something else reads it).

## Calls that can share wording

- Run before + run after: `BUBBLE`, `VOICE`, the header and the merc line (today only VOICE and the header are shared).
- Report + run after: the same plain-bubble length, and the quirk said one way ("Habit ..." in run; the conditional sentence in report).
- Forge + material: `LINE` and the same name shape (words, "what it is", "with its look").
- Both abilities variants: `NAMING` (already shared).
- Quest + run headers: `FAMILY`.

## What to verify after building

1. `npm run -s cli -- prompts` and read every file in `v5/test/prompts/`, plus a check-node before call, a squad after call and a quirk merc (none are in the snapshots).
2. `ai.test.ts` (no digit; under 2200 characters; strict schema), `ai.test.ts:232` (`their ${skill} skill`), `forge.test.ts:332` (`style: its look, from:`).
3. Run the zero-context reader on each new prompt (AGENTS.md "Prompt work").
4. Read ten replies per call with Haiku as the stand-in: hooks (§1 clone risk), ability names (length), forge/material lines (tone), squad after bubbles (two speakers).

## Summary

| Prompt | Words now | Words proposed | Biggest cuts |
|---|---|---|---|
| quest | 307 | 249 | voice block folded into `hook:` with one sample; "A fair job."; foe-line padding; nested "(a person)" in drops |
| run (before) | 178 | 123 | "only some steps listed"; VOICE to one sentence; actor line and its example only with a check; party JSON to a plain line |
| run-after | 361 | 246 | quirk prose → "Habit" in the merc line; "tease"; dead-merc reward sentence; reward rules shortened; "You owe me a rib." (FAIL) |
| report | 179 | 122 | "tease"; the news sentence; bubble-by-face; third sample; quirk sentence only when present |
| abilities | 204 | 181 | think-then-pick step; "not a saying" → "two or three words"; "gritty" |
| abilities-plain | 108 | 89 | same NAMING rewrite |
| forge | 111 | 75 | "carries / room / workshop" sentence; "a little wry"; field padding |
| material | 111 | 92 | "a little wry"; name padding |
| theme | 127 | 112 | doubled frame; title/flavor padding |
| **all nine** | **1686** | **1289** | down 24% overall; the cuts fall on rule text, and dealt inputs and glosses (most of quest, abilities and theme) stay whole |

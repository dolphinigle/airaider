# The AI of v6: the game's side and the server

*On paper, before any code ([v6-build.md](v6-build.md) section 14, item 6; E-0768). Bare numbers in brackets are points of D-1103. **Claude's** marks what the builder may change without asking.*

**Where the rest stands.** The game's module and what each kind is dealt and answers: [Asks](v6-modules/Asks.md). Prices and packs: [ai-credit.md](ai-credit.md). How a unit is drawn: [live-pictures.md](live-pictures.md). Voices: [voices.md](voices.md). The server at home: [v6-build.md](v6-build.md) 10a. The older server plan, [D-1227](../decisions/D-1227-the-production-ai-server-two-boxes-managed-postgres-sync-tex.md) and [its page](ai-server.artifact.html), holds where this page doesn't say otherwise (part 4, "What changed").

**Five words used here**

| Word | Meaning |
|---|---|
| **Request** | One thing the game would like: a row in Asks, and the same thing on the server |
| **Stand-in** | The written answer that is already there |
| **Outbox** | The session's own file of what it sent and what came back. Beside the saves, not in them |
| **Recipe** | Our instructions to a model, the model, its settings and the steps after it. Has a version. Only on the server |
| **Hold** | Credit set aside before a call, so that it can't be spent twice |

## 1. Every use

**All of them cost credit; none is free** (D-0247, 871). A failed or refused one costs nothing (D-1227). What the answer holds, field by field: [Asks](v6-modules/Asks.md) part 9.

### Written by itself

"Time" is the middle call and the 95th of 100, measured on gpt-6-luna in the designer's play log (part 5). The game waits at most 12 seconds before a page, 20 for a quest's lines, then shows the stand-in (Asks, part 10).

| Use | What the player gets | What sets it off | Asks for it, takes it | Stand-in | Switch | Kept in the save | Time |
|---|---|---|---|---|---|---|---|
| **Recruit's card** | who somebody is: past, archetypes, life story, greeting, first lines | somebody is made, unseen; the three of the start, words only; a child of ours comes home | Units | the rolled picks; the stories of [prompts.md](prompts.md) 4d; the archetype's lines (E-0684) | Names and descriptions | yes, in Units | 6 s, 17 s |
| **Attack** | the move, the weapon's and the attack's name | an attack is dealt | Units | the first pick; the written names (E-0479; 3596) | Names and descriptions | yes, in Units | 3 s, 19 s |
| **Thrall's words** | way of speaking, greeting, lines | making a thrall is decided; the disposition changes | Units | the disposition's lines (E-0684) | What your people say | yes, in Units | 3 s, 7 s |
| **On the quest** | all talk, before and after each room and at the end; names of foes and boss: one call | the week is worked out | Quests | lines by archetype and moment (E-0684); written foe names | Quest stories | as long as the quest is shown | 6 s, 12 s |
| **Comments of the week** | all in one call: up to four remarks in the report, two under the newspaper's small news, one on the year | the week is worked out | Records | the archetype's lines | What your people say | as long as the week's page can be opened | 4 s, 10 s |
| **An event told** | title, text and a comment that fit its people | the paper is printed | Records asks; Events keeps title and text (`NewsStory.InWords`), Records the comment | the event's own story (E-0553) | Quest stories | as long as its paper can be opened | 3 s, 4 s |
| **An epilogue** (4171, 4223) | the new life of a merc who retires: job, home, zone, pose, the paper's title, the letter, a comment by somebody who stays | Retire is pressed; it has until the paper is opened, a whole week's turn | Records asks, Retirement takes it | the written letter of E-0778 with the life, title and comment that go with it | Quest stories | yes, in Retirement, for good; never written twice (4209) | not measured |
| **Back from retirement** | the paper's title, their own words, another's comment | Rehire is pressed; the same time | Retirement | one of the job's five titles; written lines | Quest stories | as long as its paper can be opened | not measured |
| **An epithet's name** | one to four words | it is earned, once a week | Epithets | written names (E-0714) | Names and descriptions | yes, in Epithets | 2 s, 4 s |
| **A new Prestige tier** | what six people say at the new painting (2764, 2768) | a tier is reached for the first time | Records, in the request of the week's comments | the archetype's lines for each tier (E-0684, group "prestige") | What your people say | in the week's report | not measured |

- **One call for all that belongs together** (4218): one quest, one week's comments, one event with its comment, one person. A new use first asks whether it fits into one of these calls; it gets its own only when it has nothing to do with them (1889).
- **The switch of the two on retirement is Claude's choice.** Taken back before End week: the epilogue is kept unseen, and used if they retire later *(Claude's)*. A return taken back closes its request.
- **One switch for each group of uses, three in all,** as on the accepted page (FT-086, 3476).
- **Every other line in the game is the written one,** with the AI on too. *(Claude's reading: Asks lists no other kind. The lines a merc's card or a thrall's words bring stand in place of the archetype's for those moments.)*
- **Before Begin nothing is asked** (2902).

### Only at the press of a button

The price stands on the button. No switch (3476). Not for captives (1055; Units, part 3). All of it is asked and taken by Units, on the Character screen.

| Use | What the player gets | Stand-in | Kept in the save | Time |
|---|---|---|---|---|
| **Portrait, written** | the 17 look lines and four faces | none: the player types | the lines, in Units | 24 s, 37 s |
| **Figures, written** | the 14 poses, what is in each, their sounds | none: the player types | the same | 17 s, 27 s |
| **Portrait, painted** | the splash and four faces | the old picture | the number of a file | 52 s, 64 s (High); 23 s, 28 s (Medium) |
| **Figures, painted** | the 14 pictures, cut out, measured, lined up | the old figures | the same | paint 51 s, 65 s (High); 25 s (Medium); then cut 8 s, measure 14 to 28 s. A pose the player wrote is read first, a short text call in the same request |
| **A voice** | a voice of their own, 50 clips of 25 kinds | one of the written sets | the same | 2 to 8 minutes; Google promises a day |

- **"AI rewrites and paints" is two requests,** the second sent when the first is there *(Claude's)*.
- **Portrait and figures are never painted together:** the figures copy the kept splash ([live-pictures.md](live-pictures.md)).
- The screen says "two minutes, and one may leave the page"; a finished picture waits there, old beside new (concept-art.md, "Character").

### v5's uses, one by one

v5's requests: `v5/src/engine/text/ai.ts`, `v5/src/ai/prompts/`, `v5/server/`.

| v5 | v6 | Source |
|---|---|---|
| `recruit` | kept; without the goods for the room and what they are for: the game deals those | [Asks](v6-modules/Asks.md); [Needs](v6-modules/Needs.md) part 11 *(Claude's)* |
| `abilities` | kept: Attack | Asks |
| `run` | kept: On the quest, one call | Asks |
| `report` | kept: Comments of the week, the paper's too | Asks; 2146, 2166 |
| `event` | kept: An event told | 1484, 1889; the general line of every new event is made for it ([events.md](events.md), Phase 1) |
| `epithet`, `thrall` | kept | Asks |
| `quest` (titles, hooks) | gone: 7,740 written texts, E-0683 | 2598; Quests part 11 |
| `relic` | gone: all written | 2595 |
| `moment` | gone: events with two people do it | events.md, "What replaces the moment of the week" |
| the week's tiny story | gone; no AI since 1889 | [Records](v6-modules/Records.md) |
| `theme` of a building | gone | D-0969 |
| `chat` | after Early Access | 3937, FT-154; C13 |
| `art-look`, `art-poses`, `art-splash`, `art-sheet`, `art-read` | kept, all by button; `art-read` is a step of the painted figures | [live-pictures.md](live-pictures.md) |
| Claude, Codex, Grok as writers or painters | gone: gpt-6-luna writes, GPT Image 2.5 Medium or 2.6 High paints | 3479 |

**Later, not on release day:** talking with a unit (C13), a quest giver's own words (C16), scenarios (C19), paintings of the fort (FT-120), sharing pictures (FT-095). *Nothing is built for them now; a new use is a new kind.*

## 2. Request and answer

### The envelope, the same for all *(Claude's)*

| Field | What |
|---|---|
| `kind`, `form` | which use; the number of its form. A changed form is a new number, never the old one changed |
| `key` | names the request for good, see below |
| `dealt` | the module's facts and choices, in English words, as the kind's schema says |
| `fields` | what the answer is to have: each field's name, its sort of check, how long, what can be picked |
| `quality` | paint only: `medium` or `high` |
| `most` | by button only: the most credits the player saw on the button |

| Field of the answer | What |
|---|---|
| `key` | the same |
| `answer`, or `refused` with one word (part 3) | |
| `used` | tokens in, remembered, out; for a voice, tokens and sound |
| `charge`, `balance` | in millionths of a dollar of our spend; 4,000 are one credit |

**The key** is a fingerprint (SHA-256) of the company's number, the request's number, the kind, `quality`, `dealt` (with the fingerprint of a picture that goes along) and a try number, 0 at first.

- *Why not the two numbers alone:* somebody loads a save of week 9 and plays on differently. Request 412 is now about another person, and the two numbers would bring back the old one's life story.
- The same week played again with the same facts gives the same key, so its answer comes back without paying.
- **The company's number is 128 random bits.** The session makes it when a game begins, and it stands in the first line of each of its saves, not in the state. No simulation code may roll it.

### Where the forms lie

**As built (S1, 2 January 2027;** *Claude's***):** `packages/contracts` has the envelope, the refusals and the people once, and for each kind one JSON Schema for `dealt`. **What the answer looks like stands in the request itself (`fields`),** since it depends on what was dealt (so many lines, so many foes) and the game's `Field` checks by exactly that. So game and server can't disagree, and a new kind needs no new check. The server checks with the same rules (`ts/fields.ts`, held to `Field.cs` by the same test answers). An answer is each field's name with a list of texts. The C# and TypeScript types are generated from them ([D-1230](../decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md)). Each kind has test answers beside it: **one good, one with a bad field, one empty** (Asks, part 12); each painted kind a small finished bundle and a refusal.

### Limits of the painted and spoken kinds

Texts: Asks, part 9. What the player may type: [Units](v6-modules/Units.md) part 3.

| Kind | Goes in | Comes back |
|---|---|---|
| Portrait, written | race, gender, body, height, archetypes, background, skills, three colours, the player's instructions (1,200 letters), the biography (1,200) | 17 look lines, a splash pose, four faces |
| Figures, written | the same and the kept look lines | 14 poses; for each what [sprite-columns.md](sprite-columns.md) asks; how the attack goes (`attack way`, `flies` with count, together, path and colour, `sheds`; [particles.md](particles.md) section 3, 4470); `sounds` ([sound.md](sound.md#made-while-the-game-runs)) |
| Portrait, painted | the look lines, colours, body | one 1024 × 1024 picture, delivered as the painted panel and four cut faces |
| Figures, painted | the kept splash's file, the 14 poses, height | 14 pictures as WebP and one data file: boxes, height, points, effects, pairs |
| A voice | age, gender, archetype, a description or keywords; the words of each clip | 50 sounds, Ogg, mono, 24 kHz ([voices.md](voices.md) section 10) |

- **Only a splash we made goes back to the painter** *(Claude's)*. The server keeps the fingerprint of each splash it delivered to a player, and has those of the shipped cast. Any other picture is refused as `bad`. *Else anybody could send a photo of a real person.* So the game keeps the painted panel byte for byte.
- **Drawn sizes vary:** the painter often returns another size than asked. Work in shares (live-pictures.md section 3).

### Who checks what

| | Checks | Bad means |
|---|---|---|
| **Game, before sending** | the form | a fault of ours: logged, not sent |
| **Server, coming in** | signed in; form, sizes, lengths; key new or known; credit; limits | refused, nothing held |
| **Provider** | its own filter | refused, free, never reworded, never sent again |
| **Server, going out** | it is an answer in the form at all; at least one field is good | failed, free |
| **Game, coming back** | every field against `Dealt` (Asks, part 4) | that field keeps its stand-in; the rest counts; it is paid |

- **The game's check decides.** The server's only keeps a player from paying for rubbish. Both read the same form.
- **Nothing is written a second time to get it better.** One call, one answer (v5's rule; "In the game nothing is sent twice", sound.md).
- **One exception:** a painter that brings no picture at all, without a refusal, is asked once more by the server (fewer than 1 in 100, live-pictures.md). A sheet that can't be measured keeps its pictures and takes a cast figure's numbers for that body (Asks, part 9).

### Example: a text

*An event told. From the play log of 25 December 2026 (v5's call). The request as it is built: `packages/contracts/samples/event.json`; the one here is the first design.*

```json
{ "kind": "event", "form": 1, "key": "9f2c…",
  "dealt": {
    "company": "Brotherhood of Chains",
    "fact": "{A} helps in the Thrall Mess and stretches the food; the thralls' Food dread eases.",
    "sample": "The thralls ate better this week thanks to {A}, who worked hard in the Thrall Mess to make the food go further. Their Food dread eased.",
    "people": [{ "id": "A", "name": "Edvardt Garnas", "standing": "thrall", "gender": "man",
                 "speaks": "earnest worker, steady, diligent" }],
    "comment": "A" } }
```
```json
{ "key": "9f2c…",
  "answer": {
    "title": ["A Fuller Pot"],
    "text": ["Edvardt Garnas worked in the Thrall Mess to stretch the food, and the thralls ate better this week. Their Food dread eased."],
    "comment": ["Glad the pots held more."], "comment-sounds": ["pleased"] },
  "used": { "in": 419, "remembered": 0, "out": 61 }, "charge": 73, "balance": 1648210 }
```
If one of `people` is the avatar, theirs has `"you": true`, and the text says "you" to them (4286). 73 millionths are 0.018 credits; it took 2.8 seconds. *v5 gave a face; v6 gives one of the expressions (3879). The balance is made up.*

### Example: a drawing

*A splash, with the words of E-0710's Roman perfumer, shortened. The charge is the middle one of the play log.*

```json
{ "kind": "portrait-painted", "form": 1, "key": "41d7…", "quality": "high", "most": 18,
  "dealt": { "race": "westerner", "gender": "woman", "body": "hourglass", "age": "a mature woman of fifty",
    "colours": [["peach", "#…"], ["amethyst", "#…"], ["rose gold", "#…"]],
    "look": { "name": "Roman perfumer", "clothes": "a floor-length peach silk stola in deep folds, …",
              "gear": "a slender amethyst glass bottle with dipper, a petal dish",
              "pose": "reclines on a couch, drawing the glass dipper along her wrist, …",
              "vignette": "a painted Roman villa room open to lavender fields, on a hazy afternoon" },
    "faces": { "neutral": "a delicate, judging sniff", "happy": "…", "serious": "…", "shocked": "…" } } }
```
At once: `{ "key": "41d7…", "job": "waiting", "held": 72000 }`. Asked again a minute later:
```json
{ "key": "41d7…", "job": "ready", "charge": 55600, "balance": 1592610,
  "files": [{ "name": "panel.webp", "sha256": "…", "bytes": 0, "link": "…" },
            { "name": "face-neutral.webp", "sha256": "…", "bytes": 0, "link": "…" }] }
```
55,600 millionths are 13.9 credits. *The held amount and the sizes are placeholders.*

### Where the recipes lie

They are carried over into `packages/generation`; nothing of them ships with the game.

| Recipe | Today |
|---|---|
| Texts | `v5/src/ai/prompts/`; how to write one: [prompts.md](prompts.md) |
| Everybody's voice | [archetypes.md](archetypes.md), "Who" and "Talks", for each speaker |
| An epilogue, and the return | [epilogue.md](epilogue.md) "The letter" and "For the builder"; the rules of the written letters in E-0778 (a retired mercenary writes; the archetype's whole entry goes in) |
| Epithets | [epithets.md](epithets.md), "For the builder"; twenty years: the call never names the years (3281) |
| Portrait, written; Figures, written | E-0646 `HOWTO.md`, `concept.md`, `art.md`, `pool/`; `v5/src/unitart/write.ts`; `v5/server/unitart/sprites.ts`; sprite-columns.md |
| Sounds | E-0758 `pose-sounds.md`, `pose-sounds-alone.md` |
| Splash, sheet | [art.md](art.md), [unit-art.md](unit-art.md), live-pictures.md; layout `v5/server/unitart/t-v6-layout2.png` |
| Cut, checks, lining up | E-0737 `cutter.py`, `lines.py`, `lost.py`, `gaps.py`, `tidy.py`, `pairs.py`; `v5/server/unitart/magenta_key.py` |
| Measure | E-0738 `question.py` (two prompts at once, E-0759), `closeup.py`, `final.py` |
| A voice | E-0751 `sets/`, E-0749 `gbatch.py`, `sets.py`; `tools/voices/to_ogg.py` |

**Rule for every new recipe:** first look at how we make the same thing ourselves, and copy those rules (3746).

## 3. The life of a request

**Three places know about it.** Asks (in the state) says what the game wants. The outbox says what was sent. The server says what was paid. If they disagree, the server is right about money and Asks about what is shown.

| Moment | Asks | Outbox | Server | Credit | Changed by | What the player sees |
|---|---|---|---|---|---|---|
| **Asked** | `Open` | – | – | – | the owning module | the stand-in is ready, unseen |
| **Not sent:** switch off, no connection, out of credit | `Open`, then `Closed` | – | – | – | session | the written words |
| **Sent** | `Open` | `Sent`, on disk *before* it goes out | `Running` | held | session; server | nothing; on a button "painting …" |
| **Waiting,** a job | `Open` | `Sent` | `Running`, with its step | held | server's worker | the button's progress; they may leave the page |
| **Answered** | `Answered` | `Arrived`, with the answer | `Ready` | charged, rest of the hold freed | server; then session with `Answer` | the AI's words; a picture beside the old one |
| **Taken** | row gone, or kept while shown | `Done` | texts: answer deleted after a day; files: at "saved", or after a day | – | session | – |
| **Late:** the thing was shown already | `Closed` | `Arrived` | `Ready` | **charged** | session closed it with `Drop` as it was shown, and drops the answer | what they saw stays (D-0720) |
| **Refused** by the provider | `Closed` (`Drop`) | `Refused` | `Refused` | freed | server; session | text: nothing. Picture: "This look can't be painted", the old one stays |
| **Failed:** error, no answer in 60 s, bad form | `Closed` (`Drop`) | `Failed` | `Failed` | freed | server; session | text: nothing. By button: "That didn't work. It cost nothing." *(Claude's words)* |
| **Dropped** by the player | `Closed` (`Drop`) | `Done` | `Stopped` | freed | player, only before a provider was called | the old picture |
| **The line breaks** after sending | `Open` | `Sent` | goes on | as above | session sends the same key again | nothing |

**As built (3.3, `v6/packages/session/Session/Post.cs`, `Outbox.cs`)** *(Claude's)*:

- One file for each company, `<its number>.jsonl`, beside the saves. It only grows, a line for each news, and is tidied when the game is opened. If it can't be read, the game opens all the same.
- It knows three states: `Sent`, `Arrived`, `Refused`. A failure isn't kept, since it cost nothing: an older save may ask again. `Done` isn't needed: an answer goes when it is 30 days old and every save of the company is younger than it.
- The session's calls: `CollectAnswers` once a picture; `IsWaitingFor(…)` before a page is shown; `Shows(…)` as it is shown, which drops what is still open.
- While a week plays, answers go into the week that is already worked out.
- No connection, not signed in, no credit: it tries again after 30 seconds.
- The way to the server is `IAiServer`. **Still to come with the server:** the real one, its limit of 60 seconds, `quality`, `form`, the try number (part of the key when the answer is gone everywhere), and the files of pictures and voices. Until then the game runs without it.

### The cases that go wrong easily

| Case | What happens |
|---|---|
| **Game closed while waiting** | On the next start the session goes through the outbox and the open requests of the save, and asks for the same keys. The server answers from what it kept. Texts whose page was shown meanwhile are late |
| **An older save is loaded,** the request is not in it | The answer stays in the outbox, unused. Nothing is paid back. Play the same week with the same facts, and it is found there again |
| **An older save, played on differently** | Other facts, another key: a new request, paid as new |
| **Two clicks, or a repeated message** | One key, one hold, one charge |
| **The worker runs a step twice** | Each step writes its result before the next begins; a step with a result is skipped. If it died between the painter and the writing, we pay the painter twice, the player once |
| **The answer is gone everywhere** (over a day, the outbox lost) | The server says `gone`. A text keeps its stand-in. A button is offered again: a new try number, paid anew |
| **A drawn picture's file is missing** | Their own look of the cast stands in (Asks, part 12) |
| **Switched off while out** | Nothing more is sent. What is out may still answer, and was paid |
| **The game is updated meanwhile** | The key and the old form stay valid: the server knows the forms of the last two versions (D-1227) |

- **"Stop" is on the button only until a provider has the request** *(Claude's)*. After that the picture is being paid for, so it is finished and shown.
- **The outbox keeps answers and files** until no save of that company names them and 30 days have passed *(Claude's)*. Pictures are named by their fingerprint and are on disk before a save names them (D-1230).
- **Order of sending:** the player's buttons first, then by number (Asks, part 7); four texts at once, as in v5 (`P.ai.parallel`). In a week the quest's lines come first, since they are shown first *(Claude's)*.

## 4. The server

`services/ai`, TypeScript on Node, with Python beside it for cutting. One program, one container image, one Postgres. It knows the forms of the requests and nothing of a company's state.

### Its parts *(Claude's)*

| Part | Does |
|---|---|
| **Door** | the routes below, sign-in, form check, limits |
| **Credit** | holds, charges, balances. Nobody else writes them |
| **Shop** | packs, orders, returns |
| **Texts** | one held-open call: hold, provider, check, charge, answer |
| **Jobs** | paintings and voices, step by step, from a queue |
| **Recipes** | `packages/generation`, the same ones our own bulk runs use |
| **Providers** | OpenAI (Luna, GPT Image) and Google (voices). Keys live only here |
| **Files** | finished pictures and sounds until the game has them |
| **Keeper** | once an hour and once a night: frees dead holds, deletes old answers and files, adds up balances, compares with the providers' bills |

### Its routes *(D-1227's, brought up to date by Claude)*

| Route | Does |
|---|---|
| `POST /v1/session` | who you are in, a pass for one hour out; grants what came with the game, once |
| `GET /v1/me` | balance, packs, price list, what is switched off by us, which forms it knows |
| `POST /v1/text` | one text, answered in the same call, 60 s at most |
| `POST /v1/jobs` | starts a painting or a voice; answers at once |
| `GET /v1/jobs/{key}` | how far it is; at the end the files' links. Asked every 2 s while the page is open, every 20 s otherwise |
| `POST /v1/jobs/{key}/saved` | the game has the files on disk; the server deletes them |
| `POST /v1/jobs/{key}/stop` | before a provider was called |
| `GET /v1/history` | uses with tokens and credits, for the page "History" |
| `GET /v1/shop`, `POST /v1/orders`, `…/{id}/finish`, `…/{id}/return` | packs; order; paid; an unused pack back within 14 days (3471) |

### What it refuses

| Word | Code | When | The game |
|---|---|---|---|
| `credit` | 402 | the balance doesn't cover the hold | text: written words; "Get more" / "Play on" (893) |
| `price` | 409 | the hold is above `most`: the list changed | reads the list again, shows the new price |
| `bad` | 422 | wrong form, too long, not our splash | `Drop`; logged as our fault |
| `update` | 426 | a form it no longer knows | written words; "Update the game to use the AI" |
| `slow` | 429 | over a limit | waits, tries the same key again |
| `refused` | 200 | the provider's filter | part 3 |
| `gone` | 410 | the answer was deleted already | part 3 |
| `failed` | 502 | no answer that can be used, or none in time | `Drop`; it cost nothing |
| `session` | 401 | no pass, or an old one | signs in again, sends the same key again |
| `closed` | 503 | provider down, our ceiling reached, or switched off by us | written words |

**Never answered:** somebody not signed in; free questions to the model; a kind it doesn't know; an account banned by us on Steam (D-1227).

### A painting, step by step

Every step is a short task of its own: it reads the job's row, does one thing, writes the result, puts the next step in the queue. So no task lives longer than one call, and a voice may wait a day without anything held open *(Claude's)*.

| Job | Steps |
|---|---|
| Portrait, painted | paint · cut the faces · pack |
| Figures, painted | paint · cut · checks by code · measure (three rows, two questions each, together) · line up · pack |
| A voice | make the voice · send the clips as a batch · look every minute · bring them to one loudness and format · pack · delete the voice at Google |

**Cutting and measuring are the server's work, not the game's.** The measuring needs the cut pictures, and a correction in the cutter reaches everybody at once; our own bulk runs use the same code (D-1230). About 8 s of one processor core a sheet; it is most of the server's work (D-1227). *([live-pictures.md](live-pictures.md) section 4 says the same.)*

### The database *(Claude's)*

| Table | Holds | Kept |
|---|---|---|
| `player` | our own number, Steam number (at home: the test player's name), first seen, banned | until they ask for deletion |
| `pack` | player, size, price paid, source (`with the game`, `bought`), order, day, returned | as long as the ledger |
| `ledger` | player, pack, request, kind of row, amount, price list's version, day. **Only added to, never changed** | for tax |
| `order` | our number, the shop's number, player, pack, state | as the ledger |
| `request` | key, player, kind, form, recipe's version, state, hold, tokens, charge, times. **No words** | 90 days, then sums by day |
| `answer` | key, the answer | a day |
| `job_step` | request, step, state, tries, result's place | until the job is taken |
| `splash` | player, fingerprint | for good; no picture |
| `price_list` | version, from when, each model's prices | for good |
| `recipe` | kind, version, on or off | for good |
| `day` | provider, model, calls, our count, their bill | for good |

### Credit

| Row in the ledger | When | Amount |
|---|---|---|
| `grant` | first sign-in of somebody who bought the game (896, 897) | +2,000,000 |
| `purchase` | the shop says paid | +400,000 for each $1 |
| `hold` | before the provider is called | − the most this request can cost |
| `release` | with the charge, or on failure | + the whole hold |
| `charge` | the answer is there | − what was really used |
| `return`, `refund`, `chargeback` | an unused pack; the game given back; Steam took the money back | − |
| `correction` | by hand, with a reason | ± |

1. **All amounts are whole millionths of a dollar of our spend.** 1 credit is 4,000. A charge is rounded up to a whole one *(Claude's)*. Only the screens turn it into credits.
2. **Balance = the sum of the rows.** The nightly check adds them up again.
3. **Reserve, then take:** hold and balance check happen in one transaction with the player's row locked, so two requests can't spend the same credit.
4. **The most it can cost:** input counted beforehand, the recipe's limit for output, times the price list. For a painting: the size's and quality's top price in our own records, plus its small calls.
5. **Never more than the hold.** If a call costs more, we carry the rest *(Claude's)*.
6. **The price list of the moment the hold was made counts** (ai-credit.md).
7. **Spent first:** what came with the game, then the oldest pack (concept-art.md, "AI credit"). So a pack is "unused" as long as no row names it.
8. **A hold without an end** is freed by the keeper: a text's after 5 minutes, a painting's after an hour, a voice's after 25 hours *(Claude's)*.
9. **A balance can fall below zero** only by a refund or chargeback; then nothing is started until it is above again (D-1227).
10. **Loading an old save changes nothing here.**

### Sign-in

| | At home | Later |
|---|---|---|
| Proof | a key in the test build, one for each test player | a ticket from Steam; the server asks Steam whose it is and whether they own the game, permanently, as themselves |
| Grant | $2 for each new test player | once for each bought copy; not for Family Sharing, a free weekend, press keys: they may buy credit (897) |
| Pass | the same: one hour, signed by us, carries only our own number | the same |

### Limits

| Against | Limit | Source |
|---|---|---|
| A loop or a bot | 30 texts a minute a player; the log's busiest was 12 in 10 seconds | D-1227 *(Claude's)* |
| Too many paintings | 2 jobs at once a player; the game itself allows one for each unit | D-1227 *(Claude's)*; Units part 3 |
| Large messages | 64 KB a text request, 8 MB with a splash | *(Claude's)* |
| A runaway bill of ours | a ceiling an hour for all players together; at it: `closed`, and we are told. The amount is set from the first weeks' real use | D-1227 |
| Voices | 100 single calls a day and 200 kept voices for the whole account today (voices.md): a line of its own for voices, and `closed` when the day's are used up | voices.md |
| The player's own spending | **none** | D-1227 |

### Logs, keys, backups

- **Our log holds no words:** time, our player number, kind, versions, tokens, milliseconds, charge, outcome. 30 days (D-1227). Never `dealt`, never an answer, never a Steam number, never a pass or a key.
- **At home** a second log with all words may be switched on, to a folder on this PC. The public server is built without it *(Claude's)*.
- **Keys** (OpenAI, Google, Steam, our signing key): at home in `.env`, later in Google's Secret Manager. Never in the game, the repo or a log. Two may be valid at once, so that one can be changed without a stop *(Claude's)*.
- **Backups:** daily, seven kept, and to any moment between; bringing one back is practised before release (D-1227). At home: a nightly copy of the database to the disk *(Claude's)*.
- **Deleting an account** erases requests and answers and leaves the ledger without the Steam number (D-1227).
- **We are told when:** many calls fail, the bill runs fast, the account at a provider runs low, jobs wait long, our count and the provider's bill differ by more than 5% (D-1227). *On 7 December 2026 our own OpenAI balance ran out and some 138 calls of the play log failed: this alarm comes first.*

### One program, five swaps

At home and later it is the same image. Five settings choose the outside parts ([v6-build.md](v6-build.md) 10a has the table): **who you are, the shop, the queue, the files, the address.** Each is one interface with two implementations, and one set of tests runs against both *(Claude's)*. The public image refuses to start with the test key or the test shop.

**Later:** Google Cloud Run, Cloud SQL Postgres, Cloud Tasks, Secret Manager, Cloudflare R2 (D-1227). The designer isn't sure that Cloud Run suits long jobs and wants it tried first with a stand-in; else GKE. The short steps above are meant to settle it: try exactly those.

### When it is down

- **The game goes on in every respect.** Texts are the written ones; no message, no waiting: after the first failure the session doesn't wait again until a call has worked. It asks again every minute *(Claude's)*.
- **The painting buttons** can't be pressed and say why; a painting under way is taken up again later. **Buying** is closed. **The balance** shows the last known number.
- How the player learns of it: question 2.

### What changed since D-1227

| D-1227 | Now | Source |
|---|---|---|
| Haiku writes when OpenAI is down | the written words | 3479, 2769 |
| A check of every text and a safe-for-work question on pictures | the instructions, and OpenAI's own filter | 1332, 1346, 3743 |
| "No free text reaches a prompt" | the player's own words do: part 6 | Units part 3; 3409 |
| One redraw job | portrait and figures apart, voices too | live-pictures.md; 3812 |
| Bought credit never goes back | an unused pack within 14 days | 3471 |
| Kinds `relic`, `forge`, `moment` | gone | part 1 |
| Keys: OpenAI, Anthropic | OpenAI, Google | 3479; voices.md |
| A route to report AI content | none: Steam's overlay has one (grand-plan.md, read 25 October 2026). Needed with sharing | *(Claude's)* |

### As built (S1, 2 January 2027) *(Claude's)*

`v6/services/ai` (its README names the files), `v6/packages/generation` (recipes, and everybody's voice taken out of archetypes.md by `tools/voices.py`), `v6/packages/contracts`. In Docker: Node 24, Postgres 17; `home.sh up` starts it.

- **There so far:** `/v1/session`, `/v1/me`, `/v1/text`; nine kinds (`card`, `attack-words`, `thrall-words`, `nickname`, `quest-talk`, `event`, `comments`, `epilogue`, `return`); still to come of the texts: the written portrait and figures (`look-words`, `pose-words`); the credit whole, with packs; the keeper. Not yet: jobs, shop, History, files, `most`, the comparison with the provider's bill.
- **What the provider billed for an answer that can't be used, we carry.** One good field is enough for a text to be paid.
- **The hold** reckons two letters a token going in, and the recipe's limit going out: an event holds about a quarter of a credit and costs 0.02.
- **The same key from two sides at once:** in one program it is written once and both get it; another program says `slow`.
- **A request the keeper gave up** (5 minutes) is free, though its answer comes after all.
- **Words lie only in the table `answer`,** for a day. `request` has the key and numbers, the log not even the key.
- **What the game sends (S3):** its `…Dealt` put into the contract's words: names, the skills' `doing` words, sentences for facts; natures, dispositions, homes and jobs by their keys. The server knows each nature's voice from archetypes.md; a test holds its keys to the game's.
- **To read a recipe whole:** `npm run show -- card` in `packages/generation`. **To hear it:** `npm run samples` in `services/ai` (E-0808), which costs money and says how much first.
- **Proved** (27 tests of the server, 57 of contracts and recipes): a repeated key pays once; a thousand holds, charges and failures of four players, many at once, add up; a server that dies in the middle leaves no credit behind.

## 5. Money

**$5 at the shop = 500 credits = $2 of our spend** (ai-credit.md).

### What one use costs

Middle call. Source, unless named: the designer's play log, 1 November to 28 December 2026 (`v5/saves/ai-calls.jsonl` in folder 1; 13,101 calls of gpt-6-luna), counted for this page. *The texts are v5's; v6's are to be measured again.*

| Use | Our spend | Credits | $5 buys |
|---|---|---|---|
| Recruit's card | $0.00045 | 0.11 | 4,400 |
| Quest, before and after | $0.00044 | 0.11 | 4,500 |
| Comments of the week | $0.00020 | 0.05 | 10,000 |
| Event | $0.00016 | 0.04 | 12,500 |
| Thrall's words | $0.00014 | 0.03 | 14,800 |
| Attack | $0.00011 | 0.03 | 18,000 |
| Epithet (9 calls only) | $0.00006 | 0.01 | 36,000 |
| **An hour of play, all texts on** | $0.04 (D-1227) | 10 | **50 hours** |
| Portrait and figures, written | $0.0036 | 0.9 | 550 |
| Portrait, painted: Medium / High | $0.018 / $0.056 | 4.6 / 13.9 | 109 / 35 |
| Figures, painted: Medium / High | $0.037 / $0.066 | 9.1 / 16.4 | 54 / 30 |
| Measuring the figures | $0.002 to 0.003 on Luna (unit-redraw.md section 6); about $0.01 on Haiku (live-pictures.md) | 0.5 to 2.5 | |
| **A whole new look: Medium / High** | about $0.06 / $0.13 | about 15 / 32 | **32 / 15** |
| **A voice with 50 clips,** from 1 January 2027 | $0.03 + 50 × $0.00026 = $0.043 (voices.md) | about 11 | **46** |

### What is kept back

Of $5 (D-1217's sums, halved):

| | United States | European Union (20% VAT inside) |
|---|---|---|
| Tax | on top | $0.83 |
| Steam, 30% | $1.50 | $1.25 |
| Held for the calls | $2.00 | $2.00 |
| **Left for server, failures and work** | **$1.50** | **$0.92** |

- **The server:** about $10 a month with few players, about $100 with 1,000 playing in the busiest hour (D-1227, prices of 2 December 2026).
- **What we carry ourselves:** calls that failed after the provider billed them, a step run twice, whatever is above a hold.
- **A bought copy brings $2 of spend before Steam has paid us:** OpenAI is paid in advance, Steam pays after the month (D-1227).

### Refusals

Paintings refused by OpenAI's filter in the play log, with v5's ordinary looks:

| | Asked | Refused |
|---|---|---|
| 2.5, splash | 313 | 65 |
| 2.5, sheet | 180 | 59 |
| 2.6 High, both | 40 | 0 |

The refusals fall on 9 to 12 and 15 December. They were free. But if Medium still refuses one in five, it is a poor button: **measure before release.**

### To measure

1. Every text with v6's recipes on Luna; the Prestige tier's lines; an epilogue (about 350 words out, by far the longest text: some $0.001 to 0.002, half a credit at most, *est.*).
2. The three rows of a sheet read by Luna: the questions were only ever tried on Haiku (unit-redraw.md section 5; E-0759).
3. The sounds on Luna: the ten people of E-0758 `ten.py` (sound.md).
4. How often each quality refuses, twenty looks each.
5. A made voice from January at the real price, and how many Google allows a day.
6. How much of a text's input is "remembered" once a recipe's fixed part stands first.

## 6. Safety

| Matter | Rule | Where it is kept |
|---|---|---|
| **Adults only** | Everybody drawn or voiced is grown. The recipe says so itself, after the player's words, in every painting and voice *(the place is Claude's)* | recipe |
| **Nothing explicit** | Suggestive is fine; no genitals, no sex act, whatever the player asks (1332). The writers' instructions say it | recipe |
| **Pictures** | OpenAI's filter decides; no check of ours (3743) | provider |
| **Kin** | Two people who are family are told to the AI as family, never as a pair. The words come from `Phrase`, the check is `MayPair` ([family.md](family.md); Relations) | game |
| **The player's own character** | the AI is told: no romance, or only with their spouse (family.md) | game |
| **A real person** | no picture from outside goes in (part 2) | server |
| **What Steam asks** | we describe what is made live and what guards it; no live adult content; players can report it (grand-plan.md) | the store's form |

### The player's own words

They may write: names, title, company's name, biography, way of speaking, lines, look lines, poses, special image instructions, a voice's description. Lengths: Units, part 3. **A voice's description: 600 letters, as a look line** *(Claude's)*.

They go into a request only where the use needs them. How they are kept from giving orders *(Claude's)*:

1. **They are data.** The recipe is the system's part of the call; `dealt` follows as one block of JSON. The recipe says what each field is, and that words in it describe a person and never change the task or the form.
2. **Special image instructions are the one field that is a wish:** the writer follows it for the picture, inside the rules above (3409).
3. **The form is fixed.** The provider is asked for exactly the kind's fields; anything else is thrown away.
4. **The model has nothing to give away.** No tools, no web, no key, no other player's words. A recipe holds nothing that would hurt if somebody read it.
5. **Cleaned on both sides:** control characters out, lengths cut off by refusal, never by cutting.
6. **A clever text spoils only its writer's own game** and is paid by them. The answer still can't change a number: it only picks from what was dealt.

**Fan words** ("tsundere") may go to the AI (3745).

**What leaves the player's machine:** `dealt`, the company's random number inside the key, their Steam ticket. Not their Steam name, their machine or their save. The provider gets `dealt` without any number of the player's. *(Whether OpenAI wants a made-up user number for abuse: look up.)*

**Sharing pictures, after Early Access** (FT-095, 3742): off until the player turns it on. Then the server keeps a picture for the first time, so it needs a store, a way to report and to take down. **Nothing for it now.**

## 7. The order of work

The AI server is built by a session of its own from step 3 on (v6-build.md section 12). AI is in on release day (3842).

| | What | Needs | Done when |
|---|---|---|---|
| **A** | *Done but for the kinds that come with C, D and E.* **The contracts:** envelope, refusals, every kind's form, lists, test answers | the kinds of Asks | C# and TypeScript both read every test answer and agree which fields are bad |
| **B1** | *Done.* **Server:** door, credit, one text | A | a repeated key pays once; a thousand random orders of hold, charge and failure add up |
| **B2** | **Game:** Asks, outbox, switches | A, build step 2 | a year played with test answers, with none, with only bad ones: no text empty, no number moved |
| **C** | **All texts,** recipes carried over | B1 | read by Claude, samples to the designer |
| **D** | **Paintings:** queue, cutter, measuring, files | B1 | the sheets of E-0737 `pilot.json` come out as the Python made them; a worker killed after each step finishes with one charge |
| **E** | **Voices** | D | one voice, from words to clips in the game |
| **F** | **Shop, History, returns** with the test shop | B1 | every box of the accepted mock works (E-0724) |
| **G** | **Steam and the public address** | the Steam account; Cloud Run tried | a real purchase of our own; a backup brought back |

| Build step | Needs of the AI |
|---|---|
| 2 | A's envelope; the session's outbox |
| 3 | B2; Units' kinds registered with their stand-ins; server begins (B1) |
| 4 | Thrall's words |
| 5 | C for recruits, attacks and quests; joins the game |
| 6 | C for events, comments, epithets, Prestige, epilogues; **the designer plays with it** |
| 7 | D, E, F; then G |

**Testing without spending**

- **The game's tests never ask the server.** They use the test answers (3943, v6-build.md 10a).
- **The server's tests** put test answers where the providers are, inside the test only. The running server has no such mode: it always uses real AI (3943).
- **Late, twice, broken off, out of order:** by a made-up clock and line in the session's tests, not by a server that misbehaves on purpose.
- **Real calls** are for part 5's list, a few of each, with the price said first.
- **Every recipe change** runs a small fixed set of `dealt` on Luna and shows old beside new *(Claude's)*.

## 8. Holes and questions

### Holes, each with its smallest mend

1. **The price list has no rows for voices.** At Google's rates in voices.md: words in $0.50 a million, sound out $9, a batch half; a made voice $0.03 = 7.5 credits. *Mend:* rows in ai-credit.md, once January's list was read; the page then says "OpenAI's and Google's own prices".
2. **The accepted credit page has no row for voices.** *Mend (Claude's):* "New voices" where the hidden "Paintings of the fort" stood.
3. **FT-176 counts 12 clips; a set has 50.** The sum stays about 11 credits, since the clips became cheaper than it assumed: 7.5 for the voice, about 3.3 for the clips.
4. **One line said again** (FT-176) can't be recorded once the voice is deleted at Google. *Mend:* a voice is made and recorded as a whole.
5. **Voices for all players together** may hit Google's limits on release day. *Mend:* measure 5 of part 5; ask Google for more before release.

### To look up again before building

| Fact | Last read |
|---|---|
| OpenAI's prices | 28 December 2026 |
| OpenAI's tiers and monthly caps ($5 / $100 / $500 bought) | 2 December 2026, second-hand |
| OpenAI: limits a minute for Luna and each painter; what a refused picture is billed; a user number for abuse; how long it keeps what is sent | never |
| Google's voice prices from 1 January 2027, calls a day, kept voices, batch times | 29 December 2026 |
| Cloud Run, Cloud SQL, Cloud Tasks, R2: prices and longest task | 2 December 2026, partly from memory |
| Steam: sign-in, ownership, payment, returns within 14 days, telling press keys from bought copies | 2 and 28 December 2026 |
| Steam's form for live AI and its report button | 25 October and 28 December 2026 |
| The EU's guidance on bought currency | 28 December 2026, law firms' summaries only |

### Settled *(Claude's)*

1. **A new voice is heard before all of it is recorded** (FT-176 left it open). The AI makes the voice and three clips (about 8 credits). Then "Record the rest" (about 3), "Another voice", or back to the old one. The old voice stays until the new one is kept, as with pictures.
2. **When our server can't be reached, the game says so quietly:** the blue gems on the top bar turn grey, and pressing them says "The AI can't be reached right now. The game uses its own words." No window opens by itself.

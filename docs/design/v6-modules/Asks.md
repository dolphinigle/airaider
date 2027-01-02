# Asks

Uses: Core only. Point numbers in brackets are D-1103's.

*Not to be confused with the `Ask` of a session (a slow answer such as a win chance).* This module is only the **game's** side of the AI: what was asked, the written stand-in, the frozen answer. The sending, the server, the credit and the pictures' files are outside the game's state.

## 1. In one sentence

A list of everything the game would like the AI to write or draw, each with a written answer that already stands, and with the AI's answer once it came in time.

## 2. Owns

**Table `Request`**

| Field | What | Why kept |
|---|---|---|
| `Number` | the row's own number, never used again | with the company's own number and a fingerprint of `Dealt` it names the request to the server: sent twice, paid once, and after an older save is loaded never somebody else's answer ([v6-ai.md](../v6-ai.md) part 2) |
| `Kind` | key, see part 9 | |
| `Subject` | whom or what it is about: a unit, a quest, an event, the week | the module that asked knows |
| `Asked` | the round it is for *(Claude's)*. `Round` is one number of Asks' own, since it doesn't know the week: `EndWeek` raises it before its first step, so during End week it is already the coming week's | `CloseOld`. Else a find's card or an epithet's name, asked before the week turns, would close in the same End week |
| `Dealt` | exactly what the AI may choose from and is told, as data | the answer is checked against it, and against nothing else |
| `StandIn` | the written answer, complete, in the answer's form | the game shows it at any time |
| `Answer` | the checked answer, field by field; empty until it comes | **frozen:** never asked again, never changed |
| `State` | `Open`, `Answered`, `Closed` | |
| `ByButton` | the player pressed for it | it doesn't close by itself |

A field missing in the answer is read from the stand-in.

**When the row goes:** when its subject is gone, or when its owner has taken the answer into its own table. Units takes over everything about a person, since the player can edit it; Quests the talk of a quest and Retirement what is said in the paper, since each line has a written one in its place already. What is only shown and has a stand-in here stays here as long as the thing it is about *(Claude's)*.

**Not in the state:** the switches, whether there is a connection, the credit, the drawn files. They are on the machine or the server. A request is made even with the AI off, so a game played with or without it takes the same commands *(Claude's)*.

## 3. Commands

| Command | Who sends it | Refused when |
|---|---|---|
| `AnswerRequest`, with the fields | the session, when the server's reply is here | no such request, or it is not `Open`: nothing happens, silently |
| `DropRequest` | the player ("stop") or the session (failed; or the thing is being shown now and is still open) | no such request; not `Open` |

- **An answer is a command like the player's.** It stands in the list of commands, so a recorded game plays the same.
- Buttons that ask for something ("a new look") are commands of the module that owns it: Units.
- `DropRequest` closes it: the stand-in stays. A button's request has no stand-in, so nothing of it is left.
- An answer in which no field is good closes it too *(Claude's)*.

## 4. Calls

| Call | Who asks |
|---|---|
| `Ask(change, subject, dealt, standIn, for this round or the coming one)` gives its number. An older one of the same kind and subject goes. The coming one: what is asked while planning and shown after End week (an epilogue, a return) | Units, Retirement, Quests, Epithets, Prestige, Events, Records |
| `CloseRequest(change, number)`: its subject is gone, or the owner has taken the answer: the row goes | the same |
| `TextOf<kind>(subject, field)`: the answer, else the stand-in | all above, Views |
| `RequestOf<kind>(subject)`: the row, with its state | Views, session |
| the step `RoundBegins`: raises `Round` | Week, before its first step |
| the step `OldOnesClose` (`CloseOld` below) | Week |

**A module adds each of its kinds at the start.** A kind is a record that stands for what is dealt (`CardDealt : Dealt`, added with `Says`); it says itself which switch it belongs to and which fields the answer has, each with its check (`Field.Text`, `NameOf`, `OneOf`, `SomeOf`, `NameFrom`, `FileNumber`). Its name is the kind's key. Asks knows no kind by itself. A list is one field with several texts; written texts are keys in the player's language, the AI's own are words as they came.

**Every spoken line in an answer brings its expression with it** (3879): one of the 19 kinds of clip a line can have ([voices.md](../voices.md) section 4), in place of "a face" in the table below; it gives the clip, the face and the pose *(one word for all three: Claude's)*.

**Checks a field can have,** shared by all: at most so many letters or words; at least so many; one of the dealt ones; several of the dealt ones, all different; a name from a fixed list, with its table of other names, the nearest spelling and a stand-in ([sound.md](../sound.md) "Made while the game runs", 3934); a name in Latin letters; no digits; a face, one of four; a speaker among those present; a picture's or sound's file number.

## 5. Facts

**Tells:** `Asked`, `Answered` (kind, subject, number), `RequestClosed`.

**Hears:** nothing: it stands below everybody. Whoever's subject goes says `Close`.

The owner hears `Answered` and does what belongs to it: Units writes the biography, Epithets the name. Events and Records only show their texts, so they ask `TextOf`. The session hears `Asked` and `RequestClosed`.

## 6. Numbers others may raise

None.

## 7. Worked out

- `OpenRequests`: what the session should send, in order of number, the player's buttons first.
- `WaitingFor(screen's subjects)`: whether something about to be shown is still open.

## 8. In the week

| Step | Before it | Dice |
|---|---|---|
| **`CloseOld`,** the last step: everything not asked by a button, whose `Asked` is lower than `Round` | all steps that make next week | no |

**No request throws dice, and no answer does.** A stand-in is dealt by its owner with its own dice when the request is made, answer or not, so the AI never moves anybody's luck. Where that happens in a step at home, it is an `Unseen` part of it.

## 9. Content

Each kind's row: key, form, switch, what is dealt. The instructions to the AI are **on the server, not in the game** (v6-build.md section 10). Today they are in `v5/src/ai/prompts/` and [prompts.md](../prompts.md); the checks in `v5/src/engine/text/ai.ts` `checkReply`.

### Every kind release day needs

**The AI writes by itself.** Three switches, as on the accepted page (3476): *Quest stories*, *What your people say*, *Names and descriptions*. Which kind is on which is *Claude's*.

| Kind | Asked by, when | What is dealt | The answer | Stand-in today | Switch |
|---|---|---|---|---|---|
| **Recruit's card** | Units, when somebody is made, still unmet; for the three of the start at Begin, words only; for a child of ours as the return comes due | race, gender, best skills, traits, where from; backgrounds, archetypes that fit; a theme | background, one or two archetypes in order, former trade (30 letters), who they are (60), biography (480), way of speaking (140), greeting (140), lines for the first moments | rolled picks; the written life story for archetype, background and gender (3999; Units, "The life story"); the archetype's lines | Names and descriptions |
| **Attack** | Units, when an attack is dealt | skill, race, moves, mods, styles, elements that may go together | its picks; weapon's name (32); attack's name (28) | the dice's first pick; name from parts | Names and descriptions |
| **Thrall's words** | Units, when making a thrall is decided (Captives' `Convert` to a thrall calls its `AskThrallWords`), and when the disposition changes | who they were, disposition with its text | way of speaking, lines for the six moments | the disposition's lines | What your people say |
| **On the quest** (one call, as v5) | Quests, at `SquadHome`, when the walk is worked out | place, rooms, foes, checks, who goes and how they speak; what happened in each room | names for the foes and the boss; for each room a line before it, by somebody who doesn't know yet how it goes, and one or two after it; one from each at the end; each: words, face. Who says it, and about what, is dealt and not the AI's choice | Quests' own: written lines by archetype and moment; written foe names | Quest stories |
| **Comments of the week** (one call, as v5) | Records, at `Print`, when the report's and the paper's speakers are both known | for each comment who speaks, how, and about what: the report's (at most four), the small news' (at most two), the year's in a special edition | what each says, with a face (2146, 2162, 2166). The front's comment comes with its event | the archetype's lines | What your people say |
| **An event told** | Records, at `Print`, when it stands who speaks *(Claude's)*; each event by itself | its plain line, its people, its outcome, a written telling as a sample | title (40), text (300), only both together; a comment with a face | the event's written title and text; the archetype's line | Quest stories |
| **A new Prestige tier** (2768) | Records, with the comments of the week and in the same request *(Claude's)* | of each who says something (six by chance, `commentsAtTier`) who they are and how they speak | what each says, with its expression | the archetype's lines | What your people say |
| **An epilogue** (4171, 4223) | Records, when Retire is pressed; for the coming round, so this End week doesn't close it. Retirement takes the answer | who they are, best skill, their memories, the rarest first; the 262 jobs, the 43 homes with their zones; the nine poses; who comments and how they speak; the written letter as a sample | job, the listed job it is most like, home, zone, pose, the paper's title, the letter in its parts, the comment with its expression | the whole written epilogue ([Retirement.md](Retirement.md) part 10) | Quest stories |
| **Back from retirement** | Retirement, when Rehire is pressed; for the coming round | who they are, the job and home they leave; who comments | the paper's title, their own words, another's comment, each with its expression | one of the job's five titles; the written lines | Quest stories |
| **An epithet's name** | Epithets, once a week | the deed, what is also true, who they are, names worn already, two or three written names | one name of one to four words | written names (E-0714) | Names and descriptions |

**Only at the press of a button,** with the price shown first. No switch (3476).

| Kind | What is dealt | The answer | Without the AI |
|---|---|---|---|
| **Portrait, written** (`AskLook`) | who they are, body, colours, the player's own instructions | the 17 look lines, four faces | the player types it |
| **Figures, written** (`AskPoses`) | the look lines, what they carry, the player's own instructions | 14 poses, what is in each picture (3782), the sounds of attack, work and leisure (3920; step by step: [sound.md](../sound.md#made-while-the-game-runs)) | the player types it |
| **Splash** (`AskSplash`) | the look lines, the colours | a picture of 1024 × 1024 with four faces | none: the old picture |
| **Sheet of figures** (`AskSheet`) | the **kept** splash, the 14 poses, each with what is in it. *A pose the player wrote since has none: the server reads it first, as a step of this request* | a picture of 1280 × 1008; for the poses it read: what is in them, and the sound of a changed attack, work or free time | none: the old figures |
| *A step of the sheet, on the server, no request of its own:* **measured,** two questions at the same time (3924), each a call for each of the three rows | the cut sheet, with what the words say is in each picture | one: height, 13 places on the body, hands; the other: where the effects are, what moves | the numbers of a cast figure of that body *(Claude's)* |
| **A voice, made** | a description, or age, keywords and personality | a voice | none: one of the voice sets |
| **A voice, recorded** | the voice, words and noises for each kind of clip | the clips | none |

- **How long each text may be stands in the request itself,** from `units/own-texts` and `units/numbers`, so game and server can't disagree *(Claude's)*. The answer's fields are called by the same keys: `biography`, `skill/greeting`, `look/clothes`, `in pose/attacking`.
- **Who keeps the answer:** a module that has a place of its own for it (Units: a person's words) takes it at once and the request goes (`IsKeptByAsker`): there no stand-in is written, since the module has words for everybody. Else the answer stands in the request, over its stand-in *(Claude's)*. **A line of somebody** is a `Remark` of Units: who, the moment, which of their lines, and the AI's words over it (`SpokenWords` asks for them and puts them in).

The order is portrait written, splash, *keep*, figures written, sheet (with its measuring), *keep*: each asks for the next only when the one before is kept ([live-pictures.md](../live-pictures.md)).

**What each costs the player** (ai-credit.md; for the page, not for this module): a text 0.03 to 0.11 credits; all texts about 10 an hour; a whole new look about 15 (Medium) or 31 (High); a voice about 11.

**Not on release day:** talking with a unit (C13), an envoy's own words (C16), paintings of the fort (2394), scenarios (C19), sharing pictures (3742). *The accepted credit page has a row "Paintings of the fort": it stays hidden until then.*

**Gone for good:** relics' texts (2595); the week's "moment" between two people (events.md, "What replaces the moment of the week").

## 10. Rules and tests

- **The game is whole without the AI** (893, 2769). No request without a complete stand-in. *Test: play with every request unanswered; no text is empty.*
- **A request says only what is needed.** Nothing about the player, their machine or their Steam name; only the company's number, the request's number and `Dealt` *(Claude's)*. Words, not numbers, where the AI only needs the meaning.
- **What belongs together is one request** (4218; v5's way): one quest's talk, one week's comments, one event with its comment, one person's card. Never a request for each line or each speaker. What has nothing to do with it is a request of its own (1889). *Test:* a week with a report of four comments and two small news with one each: one request for all six.
- **Whoever asks about two people says what they are to each other,** in `Dealt`: kin are told as family and never flirt; the avatar has no romance, or only the one with their spouse ([family.md](../family.md), "Two rules that never bend"; Relations' `MayPair`). *Two sisters in one squad: "sisters", not "close".*
- **An event told by the AI says "you" to the player's own person** (4286): the request marks them (`"you": true`) and title and text say "you" and "your", never their name or he or she. A comment is somebody speaking: others say the name, the player's own person "I" *(Claude's)*. The written stories keep the name. *Grak and Mira, who is the avatar: "You and Grak found a cave behind the falls."*
- **What the player wrote is told as it stands** and never written over: Units leaves out of the question what the player's own words settle *(Claude's)*. *An avatar with their own life story: the card asks for greeting and lines, not for a biography.*
- **The answer picks from what the game offered.** *Backgrounds dealt: Baker, Miller. Answer "Blacksmith": that field keeps the stand-in, the other fields count.*
- **Each field is checked by itself,** a bad one keeps its stand-in; the rest is taken. *Biography of 700 letters where 480 are allowed: the written biography stays, the greeting is new.*
- Cleaned before the check: a name set before a line ("Ann: …"), quotation marks around it. *"Ann: 'Let's go.'" becomes "Let's go."*
- **In time or not at all.** The session sends `Drop` the moment something is shown whose request is still open: only screen and playback know that moment *(how: Claude's)*. What was seen never changes for a late answer (D-0720). *Ann is revealed with her written card; four seconds later her answer comes: it does nothing.* It was paid, as it was made.
- **A pick that changes facts** (background, archetypes, attack) is only possible because the thing is not yet shown. So for the three of the start it is not offered: the player saw them (2902). Nor for a child: background and skills follow from the parents; archetypes, story and words may come *(Claude's)*. Another first archetype brings its look, as long as nobody has seen one. *Never may a win chance, a skill or a trait that somebody has seen be moved by an answer.*
- **Frozen:** loading the game never asks again.
- **The game never waits inside a step.** Waiting is the session's: before showing the report's or the board's next page it may wait a few seconds for `WaitingFor` (v5: 12 seconds; for a quest's lines up to 20), then shows what stands.
- **Refused or failed:** the session sends `Drop`; free of charge. For a picture it says that this look can't be drawn, and the old one stays *(Claude's)*. Nothing is reworded or sent again behind the player's back.
- **Out of credit:** nothing is sent; the page offers "Get more" or "Play on" (893).
- **Nothing explicit** is asked for; that stands in the instructions, and for pictures OpenAI's own filter decides (3743).
- **What the AI makes follows our own rules for that thing** (3746): the same limits for poses, faces, names and lines as the written ones.
- **Preparing ahead:** next week is made while the player watches this one (D-0720), so its requests go out at End week and usually answer before anything of it is seen.

*One request, whole:* number 412, recruit's card, unit 87, week 9. Dealt: orc, woman, Smithing 3★, Proud, Patient; backgrounds Blacksmith, Miner; six archetypes. Stand-in complete. The answer comes while the week plays: Miner, two archetypes, a biography of 460 letters, a greeting of 150 letters where 140 are allowed. Units takes background, archetypes and biography; the greeting stays the archetype's own. The row goes.

## 11. Changed from v5

- An answer is only taken before its thing is shown. v5 let a late one still change names and texts.
- Requests are grouped as in v5: quest, comments, event, epithet, card, attack, thrall's words.
- No request for relics, for the moment of the week, or for a building's theme.
- Buttons in the game's credit page: the three groups above instead of one switch for all.
- The instructions are the server's, not the game's.
- A stand-in is data in the row, not worked out again when the answer fails.

## 12. Doesn't fit yet

- **The server and the game must agree on each kind's form.** *Mend:* the kinds' forms are written first, in one place both read (v6-build.md section 10), with test answers: one good, one with a bad field, one empty.
- **A drawn picture is a file, not state.** The save names it by number; Units keeps that number. If the file is missing, their own look of the cast stands in, whose key Units keeps too *(Claude's)*.

## 13. Questions for the designer

None.

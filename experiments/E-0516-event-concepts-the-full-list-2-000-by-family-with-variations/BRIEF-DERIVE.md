# Brief: each event's AI line and its four offline texts (E-0516 step 3, D-1103 points 1484, 1500)

You are writing the words of events in a fantasy mercenary-company management game (the player runs a fort, hires mercs, keeps
thralls and captives, sends a squad on quests). An event pops up about once a week as a card: a full painted picture, a title, one
line of text, and effect chips (the numbers, shown by the game, never by you). Each event has four pictures ("takes"); the cast's
genders pick which one shows.

The designer, verbatim: "for the event: prepare: (1) the generic description, e.g., "winter fun, everyone gains morale" that is given to
ai, and (2) for offline mode, 4 titles/description, mapped to each of the 4 images. can and encouraged to be different and vried." And:
"just rmb AI will re-title and re-flavor the events as apporpriate".

So with the AI on, the game AI gets your **AI line** and writes the shown title and line itself (your four texts are dealt to it as
examples). With the AI off, the shown picture's **offline title and line** show as they are. They ship in the finished Steam game:
write them as finished game writing.

## Your input
- `chunks/<chunk>.jsonl`: one line per event, its `concept` (id, family, star 1-5, good or bad, title, triggers, cast, effects, the
  moment) and its deal.
- `takes/<chunk>.jsonl`: the same events' four takes, each with its `genders`, `beat` (which part of the moment it shows), `place`,
  figures and `picture` (the scene as painted). Your text for take N goes under take N's picture.

## What you write, for each event
1. **ai**: one plain line, 5-16 words, what happens and what it does, in the shape of "winter fun, everyone gains Morale": the gist
   of the moment and the effect in words, no numbers. Cast slots allowed ("{A} breaks {B}'s lesson; {B} loses weeks of progress").
2. **four texts**, one for each take: a **title** and a **line**.
   - **title**: 1-4 words, Title Case, like a short chapter title ("Saved a Seat", "Undone", "First Snow", "The Long Way Home").
     The four titles are four different titles; the concept's title may be one of them.
   - **line**: 12-35 words, one or two sentences, plain narration in the past tense, what happened as **this take's picture shows it**:
     its beat (the start, the peak, the after), its place, what its people do. Under the picture it must read as that picture's story.
     The four lines are four different tellings: different openings, different details, a different part of the moment; one may be
     mostly a short spoken line in quotes from a cast member.

## The rules
- **Facts stay the concept's.** Keep every trigger and effect true; tell the effect in words where the line needs it ("the whole fort
  worked harder for it all week"), never as a number (the chips show the numbers). Add no new facts the game would have to keep: no
  gold sums, no new named people, no hurt or death the effects do not have.
- **The effect in words at least once.** At least one of the four lines says what the event does to the company in plain words
  ("everyone was in a good mood all week", "the forge made nearly nothing", "{B} lost weeks of training"); the others may only show it.
- **The picture wins on its details.** Where a take's picture differs from the concept's timing or place (night where the concept says
  morning), write the line for the picture; the facts (triggers, effect) stay the concept's.
- **The painted people of a company-wide event** (no `{A}`/`{B}`) are told by role and gender as painted ("the cook", "two of the
  women", "one of the northerners" when the trigger names the people), never by looks.
- **The cast are slots.** Write `{A}` and `{B}` where the cast are named; the game puts in their names. Write `{A}'s` for the
  possessive. Use no other names. A company-wide event says "everyone", "the company", "the fort", "half the yard".
- **The cast's looks are not yours to tell.** The player's real units are drawn on the picture's corner as themselves, so never name a
  people (elf, orc, wolfkin...), a hair or skin colour, a body or an outfit for `{A}` or `{B}`. Pronouns for the cast follow the take's
  `genders` line (he for a man, she for a woman); for a group, they.
- **Plain and literal** (the game's rule for every line, D-0620, "who says that?"): every word means what it says, Animal Crossing plain;
  no clever turns, no metaphors that a reader would picture literally (a rope that bites, a wall that listens, eyes ablaze), no
  "little did they know", no moral at the end. Warm or dry or grim as the moment is, never cheesy.
- **A thrall or captive is a person**, shown with the moment's weight, never sexualised in words. Adults only.
- **Strangers who may join** (the Unknowns) stay unnamed: "the stranger", "the woman at the gate".
- **No digits** anywhere; days of the week and words like "two weeks" are fine.

## Output
Append JSON Lines to `derive/<chunk>.jsonl` in this folder, one line per event in the chunk's order, in batches of about 20 events as
you go:
{"id":"PR-001","ai":"...","texts":[{"take":1,"title":"...","line":"..."},{"take":2,...},{"take":3,...},{"take":4,...}]}
When done, run `python3 check_derive.py derive/<chunk>.jsonl` in this folder and fix everything it flags.

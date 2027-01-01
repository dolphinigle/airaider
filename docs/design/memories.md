# Memories: what a person has lived through

**Core document for v6. Accepted by the designer on 31 December 2026 (D-1103 points 4149 to 4166; E-0775).** Every merc and thrall has a page of memories: what happened to them, week by week, from the day the company began. *(Claude's)* marks what Claude settled. The list as data: [memories.json](memories.json). It replaces v5's page `memories.artifact.html`.

![Memories](../img/concept-art/character-guide/13-memories.jpg)

## The rules

- **It is there to be read. No number of the game ever depends on it,** Morale least of all (D-1103 point 336).
- **A memory is something still told about that person years later.** Not a week of work, XP, the skill levels between those in the list, wages, meals, moods, a single skill check, a relic found or given, a child who will never come home, a vacation *(the last Claude's)*.
- **Who has it: both sides.** The one it happened to, and those who did it or helped: a Doctor remembers patients, a teacher pupils. Not those who only watched, so news of the whole company is on nobody's page.
- **Rarity says how often such a thing happens to somebody,** not how big it was (4153): Common all the time; Uncommon now and then; Rare rarely, but it can come again; Epic once or twice in a life; Legendary once in a lifetime; Mythic founding the company. **Each side has its own:** joining is Legendary for the newcomer, Common for the Recruiter.
- **One thing, one memory.** If two kinds fit, the rarer one is kept: the first Nightmare win is not also a Nightmare win, and the company's first merc at level 20 is not also somebody at level 20.
- **A thrall sent back and enthralled again keeps skills, levels and stars, and recovers anew** (4155; the rule is in [Captives.md](v6-modules/Captives.md)). That is why becoming a thrall is Epic and not Legendary.
- **Nothing is ever deleted.** Somebody who leaves keeps name and face in the memories of the others; a retired merc keeps their own ([mail-room.md](mail-room.md)). Only what no page can reach any more goes: a memory whose people have all left without a link to anybody (4239, [Records.md](v6-modules/Records.md) part 8).

## The list

`{…}` is filled in by the game. "Both" is each of the two. Written by E-0775 `words.py table`; change it there.

<!-- list -->
| Memory | Who has it | Rarity | The line | Second line | Picture |
|---|---|---|---|---|---|
| **Coming and going** | | | | | |
| `founded`: the company begins | founder | Mythic | Founded the company | with {names} | the opening picture |
| `joined`: somebody joins | newcomer | Legendary | Joined the company |  | own portrait |
| `joined` | recruiter | Common | Brought {name} into the company |  | their portrait |
| `joined` | squad | Common | Met {name}, who joined the company | {place} | their portrait |
| `captured`: somebody is captured | captive | Legendary | Was captured by the company | {place} | own portrait |
| `captured` | squad | Uncommon | Captured {name} | {place} | their portrait |
| `thrall`: a captive becomes a thrall, each time | captive | Epic | Became a thrall |  | own portrait |
| `thrall` | teacher | Common | Made {name} a thrall |  | their portrait |
| `pens`: a thrall is sent back to the pens | thrall | Uncommon | Was put back among the captives |  | own portrait |
| `won-over`: a captive becomes a merc | captive | Legendary | Became a merc of the company |  | own portrait |
| `won-over` | teacher | Common | Won {name} over as a merc |  | their portrait |
| `left`: somebody leaves for good | leaver | Legendary | Left the company |  | own portrait |
| `left` | close | Rare | {name}, {tie}, left the company |  | their portrait |
| `sold`: a captive is sold or handed over | leaver | Legendary | Was sold |  | own portrait |
| `sold` | close | Rare | {name}, {tie}, was sold |  | their portrait |
| `escaped`: somebody escapes and is not caught | leaver | Legendary | Escaped from the fort |  | own portrait |
| `escaped` | close | Rare | {name}, {tie}, escaped from the fort |  | their portrait |
| `retired`: a merc retires | retiree | Epic | Retired from the company |  | the event |
| `retired` | close | Rare | {name}, {tie}, retired |  | the event |
| `returned`: a retired merc comes back | retiree | Rare | Came back from retirement |  | the event |
| `returned` | close | Rare | {name}, {tie}, came back from retirement |  | the event |
| `caught`: a runaway is caught | runaway | Rare | Was caught again after an escape |  | the event |
| `caught` | squad | Rare | Caught {name} after an escape |  | the event |
| **Quests** | | | | | |
| `quest-won-easy`: a quest is won | squad | Common | Won an easy quest | {place}, with {names} | the place |
| `quest-won-medium`: a quest is won | squad | Common | Won a Medium quest | {place}, with {names} | the place |
| `quest-won-hard`: a quest is won | squad | Common | Won a Hard quest | {place}, with {names} | the place |
| `quest-won-nightmare`: a quest is won | squad | Uncommon | Won a Nightmare quest | {place}, with {names} | the place |
| `quest-lost-easy`: a quest is lost | squad | Common | Lost an easy quest | {place}, with {names} | the place |
| `quest-lost-medium`: a quest is lost | squad | Common | Lost a Medium quest | {place}, with {names} | the place |
| `quest-lost-hard`: a quest is lost | squad | Common | Lost a Hard quest | {place}, with {names} | the place |
| `quest-lost-nightmare`: a quest is lost | squad | Uncommon | Lost a Nightmare quest | {place}, with {names} | the place |
| `raid`: a raid on the fort is fought off | squad | Uncommon | Defended the fort in a raid | with {names} | the event |
| `first-easy`: the company’s first win at this difficulty; in place of the quest’s own line | squad | Epic | Won our first easy quest | {place}, with {names} | the place |
| `first-medium`: the company’s first win at this difficulty; in place of the quest’s own line | squad | Epic | Won our first Medium quest | {place}, with {names} | the place |
| `first-hard`: the company’s first win at this difficulty; in place of the quest’s own line | squad | Epic | Won our first Hard quest | {place}, with {names} | the place |
| `first-nightmare`: the company’s first win at this difficulty; in place of the quest’s own line | squad | Legendary | Won our first Nightmare quest | {place}, with {names} | the place |
| `lent`: a merc is lent out | merc | Common | Was lent out for a side quest |  | icon |
| **Wounds** | | | | | |
| `hurt`: somebody is hurt | hurt | Common | {wound-got} | {place} | the wound’s icon |
| `healed`: a wound is healed | patient | Common | {wound-healed} | by {name} | icon |
| `healed` | doctor | Common | Healed a wound of {name} | {wound} | icon |
| **Between people** | | | | | |
| `good-friends` | both | Common | Became good friends with {name} |  | their portrait |
| `best-friends` | both | Uncommon | Became best friends with {name} |  | their portrait |
| `enemies` | both | Uncommon | Became sworn enemies with {name} |  | their portrait |
| `love` | both | Rare | Fell in love with {name} |  | their portrait |
| `broke-up` | both | Rare | Broke up with {name} |  | their portrait |
| `made-up` | both | Rare | Made up with {name} |  | their portrait |
| `engaged` | both | Epic | Got engaged to {name} |  | their portrait |
| `divorced` | both | Epic | Was divorced from {name} |  | their portrait |
| `kin-captive`: a relative is brought in as a captive | captive | Rare | Was brought in as a captive, and met {name}, {tie} |  | their portrait |
| `kin-captive` | close | Rare | {name}, {tie}, was brought in as a captive |  | their portrait |
| `kin-found`: two find out they are family | both | Rare | Found out that {name} is {tie} |  | their portrait |
| `married` | both | Legendary | Married {name} |  | the event |
| `birth` | parent | Epic | Had a child with {name} |  | the event |
| `child-home`: a grown child comes home | child | Legendary | Came home to the company |  | the event |
| `child-home` | parent | Epic | {name}, {tie}, came home |  | the event |
| **Growth and fame** | | | | | |
| `lesson`: a lesson is finished | pupil | Common | Finished a lesson in {skill} | taught by {name} | icon |
| `lesson` | teacher | Common | Taught {name} a lesson in {skill} |  | icon |
| `level`: a skill reaches 5, 10 or 15 | person | Uncommon | Reached level {level} in {skill} |  | the skill’s icon |
| `level-high`: a skill reaches 20, 21, 22 and so on | person | Rare | Reached level {level} in {skill} |  | the skill’s icon |
| `level-first`: the company’s first merc at 10 in a skill; in place of `level` | merc | Rare | First of us to reach level {level} in {skill} |  | the skill’s icon |
| `level-first-20`: the company’s first merc at 20 in a skill; in place of `level-high` | merc | Epic | First of us to reach level {level} in {skill} |  | the skill’s icon |
| `star`: a skill gains a star | person | Epic | Gained a star in {skill} |  | the skill’s icon |
| `new-skill`: a skill is learned that was not there | person | Epic | Learned a new skill, {skill} |  | the skill’s icon |
| `award`: an award of the year | winner | Rare | Won the award {award} | for the year before | they stand in the award's frame *(Claude's)* |
| `years`: 10, 30, 40 … years with us | person | Rare | {years} years with us |  | own portrait |
| `years-20`: 20 years with us | person | Epic | {years} years with us |  | own portrait |
| `epithet` | person | Epic | Earned the name “{epithet}” | {deed} | the event |
| **Work** | | | | | |
| `first-good`: the company’s first of a good | worker | Rare | Made our first {good} |  | the good’s icon |
| **Events** | | | | | |
| `event`: the week’s story names them | cast | the event’s stars | “{title}” | The week’s story | the event |
| **Free text** | | | | | |
| `text`: something no kind covers | anybody | set by whoever writes it | {text} |  | icon |
<!-- /list -->

## What is saved, and how the line is made

**One memory, however many people are in it** (the designer's question, 4160 and 4162). Saved:

| Field | Example |
|---|---|
| Week | year 12, week 5 |
| Kind | `returned` |
| People, each with a role | Silvan: `retiree`. Liswen: `close`, tie `spouse`. Rusk: `close`, tie `best-friend` |
| Place | none |
| About | what the kind needs: skill and level, difficulty, wound, good, award, epithet, years |
| Story | the week's event it came with, or none |
| Free text | nearly always empty |

**The line is not saved, and no AI writes it** (4166). To show Liswen's page the game takes every memory with Liswen in it, and for each:

1. **Kind and role give the row of the list:** `returned`, `close` → "{name}, {tie}, came back from retirement", Rare.
2. **`{name}` is the other person,** the one with the main role. `{names}` are all the others of the squad.
3. **`{tie}` is a whole phrase from a second table,** by tie, by the gender of the one named and of the one whose page it is: `spouse`, a man, for a woman → "her husband". 13 ties × 4 = 52 phrases in `memories.json`.
4. Result: **"Silvan, her husband, came back from retirement".** On Silvan's own page the same memory says "Came back from retirement", Rare too. *(Retiring and coming back are 3★ events, point 4214; no second memory is written for the event.)*

- **The tie is saved as it was that week,** so the line stays true after a divorce (4163). It is what the one named was to the one remembering. Who counts as close: partner, family, best friends. Several at once: the first of spouse, engaged, lovers, family (the closest), best friend *(Claude's)*.
- **For translation:** every line and every tie phrase is one entry of the text table, whole, never glued from words. A language that needs it may give a line a second form by the gender of the one named or of the reader *(Claude's)*.
- **`{wound-got}` and `{wound-healed}`** are two short lines each wound brings in its own row ("Broke an arm", "Broken arm healed") *(Claude's)*.
- **Free text** (4155) is for what no kind covers, such as a promise made while talking. It brings its own rarity. No rule of the game reads it.

**The picture is not saved either:** it follows from the kind. **A kind that always comes with an event shows that event's picture** (4160), and is written in the week the event is shown, as everything a queued event brings (3435) *(Claude's)*. The icon of every kind is drawn (E-0670).

## The page

Fifth page of Character. The clickable mock is the guide: https://claude.ai/artifact/HaQmBxZxX3qUd8BufrJFv6#memories

![Greatest](../img/concept-art/character-guide/14-memories-greatest.jpg)
![Filters](../img/concept-art/character-guide/15-memories-filters.jpg)

- **The years in a row at the top,** with **Greatest** as a tab of its own beside them (4155), and **All years** *(Claude's)*. It opens on the running year. More years than fit: arrows at both ends *(Claude's)*.
- **Under it the year runs week by week,** each with a line "Week 4" between the season's branches, as on the year's page of the newspaper. Weeks without a memory are not shown. The list scrolls, as the year's page does.
- **Filters** for kind, person and rarity, all together; each choice says how many it brings; a year with nothing left turns pale.
- **One column, large letters, the picture at the left,** always at the same edge. The rarer, the larger: Common small, Uncommon and Rare middle, Epic and up large; a week's event never small.
- **The rarity is a colour, never a word** (4160): the painted border and a wash behind the picture, grey, green, blue, purple, gold, crimson. The words stand in the filter only.
- **Greatest:** the twelve rarest, Epic and up, as large cards two across.
- **A press on a week's event opens its story** over the page.

## What the other modules must give *(Claude's)*

| Module | What |
|---|---|
| Relations | who was close to somebody and what they were, **before** a leaver's pairs are dropped: a fact `CloseTo(unit, whom, tie)` beside `UnitLeft`, and the same for a retired and a returning merc |
| Units | the facts of retiring and coming back (2.0, with the Mail Room); weeks with the company, for every ten years |
| Finds | who brought a newcomer: the Recruiter, or the squad |
| Work, Units | the Doctor who healed a wound; who was at work in the room of a first good; whether a skill level is the company's first (Records looks it up in its own rows) |
| Events | which people a story names, and its stars |

## Not at Early Access

**Recall:** the AI has somebody bring up a fitting memory in talk, at most one a week (FT-050). Everything it needs is saved from the first week on *(Claude's; shown to the designer, no objection)*.

# Retirement

*On paper, before any code. What a page holds: [README.md](README.md). The rules for the player: [mail-room.md](../mail-room.md), [epilogue.md](../epilogue.md). "(n)" is a point of D-1103; (Claude's) marks what I settled for the builder.*

Uses: Core, Calendar, Asks, Units, Fort, Work, Relations (who speaks of somebody), Factions (the zones).

## 1. In one sentence

Which merc retires, who is kept track of, who is called back, and what became of each: the epilogue.

**The person stays in Units with the standing `Retired`** (Units, "Nobody is ever deleted"). Here stands only what retirement adds.

## 2. Owns

| Table or part | Fields | Why kept |
|---|---|---|
| **`Epilogue`**, by unit | the job (one of 262; if the AI thought of another, the one most like it, and its own word beside it), home (one of 43), zone, pose (one of nine); the paper's title for retiring; the letter: **written,** as numbers into the texts (whose voice, which life, which greeting, which memories in which version, and what goes into each), or **the AI's** words | made once, never again (4209). It stays for good, also while they are back at the fort and after contact is cut: an old paper and a friend's memory still show it |
| **`RetirementNews`**, by the week whose paper tells it | who retired, and who says something about it; who is back, with the title, their own words and what another says. A `Remark`: who, whose lines they speak (`Tongue`: it can change later), the moment, a number that picks the line, or the AI's words | the paper of that week, now and years later. Kept for good. Taken back before End week: it goes |
| **`Coming`**, one unit or none | who was called back this week | until End week it can be taken back |

## 3. Commands

| Command | Refused when | Back |
|---|---|---|
| `Retire(unit)` | not a merc; the avatar; under 16 weeks as a merc here (4190); somebody retires already this week (4215: it says who); leaving already; the building doesn't stand; it is full; lent out (Trade), on the run | Units' `Stay`, until End week |
| `Rehire(unit)` | not retired; somebody is coming already (4228); no free bed | `CallOff`, until End week; refused if their place in the building has been given away meanwhile |
| `CutContact(unit)` | not retired; coming back | no: the dialog asks first |

All free. **Full** = as many retired as the tier keeps (10, 20, 30, 100), whoever is coming back not counted *(Claude's)*. The page then offers both ways: dismiss this one for good, or cut contact with another.

## 4. Calls

| Call | What | Who asks |
|---|---|---|
| `WriteEpilogue(change, unit, memories)` | deals the written one and asks the AI (part 10). `Remembered`: which of the 44 kinds, how rare, what goes into its words, and the line of their page for the AI | Records, when it hears `LeavingSet` with *retired*: only it knows their memories. *Until Records is built `NotBuiltYet` does it, without memories* |
| `NewsOfRetirement(week)` | who retired and who is back in that week's paper | Events, Records |
| `Retired`, `RetiredIn(home)`, `EpilogueOf(unit)`, `MostRetired`, `RoomForRetired` | the letters of the Mail Room | Views, Events |
| `WhoRetires`, `WhoComesBack`, `WeeksAsMerc(unit)` | this week's; the later of `StandingSince` and `BackSince` counts | Views |

Conditions: `SomebodyRetired` (at least one), `RetiredLivesIn` (home). Events takes the one it names from `RetiredIn`. Effect: none.

**The words** (`RetirementWords` in `packages/content`): `LetterOf(unit)` puts a letter together, {name}, {place}, {skill}, {zone} filled in, with a capital where one begins a sentence; `SaidIn(remark)`. A skill is said by what one does ("treating wounds"): the text `doing` of each skill.

## 5. Facts

**Tells:** none of its own. Leaving, coming home and a contact that is cut are Units' facts: `UnitLeft` with the cause *retired* or *contact cut*, `UnitJoined` from *retirement* (so the goal "rehire a retired merc" hears `UnitJoined`).

**Hears:** Asks `Answered` for its two kinds; Units `LeavingTakenBack`: the news goes, the epilogue is kept, unseen, for the day they do retire, and its answer still comes in; `UnitLeft` for any other reason (hunger comes before the farewell): the news goes; `UnitForgotten`: the epilogue goes.

## 6. Numbers others may raise

None.

## 7. Worked out

What part 4 names. Whether somebody may retire, and why not, is the check of the command `Retire`, as everywhere.

## 8. In the week

| Step | Before it | Dice | Home |
|---|---|---|---|
| Units' **`LeaversGo`** carries out the retirement, as every leaving | the week's work, food and wages | no | yes |
| **`ComeBack`:** who was called back is one of us again. Has somebody who was to comment on either left meanwhile, another speaks, with a written line | `LeaversGo` | only for that other speaker | no |

## 9. Content

| Table | Rows | Where today |
|---|---|---|
| `retirement/homes` | 43: name, the zones where it can be, what it looks like (for the AI) | [epilogue.md](../epilogue.md); E-0778 `homes.txt`; pictures `v6/homes/` |
| `retirement/jobs` | 262: name, homes, skills, five titles for retiring, five for coming back | E-0778 `jobs.txt`, `titles.txt`, `titles-back.txt` |
| `retirement/voices` | 315, an archetype and gender each: which three lives (job, home, pose) for each best skill, below 15 and from 15 on (39,690); how many common greetings | E-0778 `texts/`, `ends/` |
| `retirement/memories` | 44: how many versions, what is filled in, told like an Epic one, last resort | E-0778; 4261 to 4263 |
| `retirement/numbers` | 16 weeks, master from 15, three to five memories, the moments of the remarks, the longest texts from the AI | 4190, 4251 |
| the letters' words | `big/en/retirement/lives/`, `letters/`: 158,719 texts, all in the game | the same |
| Lines of those who stay, and at the return | six moments `retire/…` of Units | E-0684 group `retire` |
| Places kept | the ability `KeepsRetired` | Fort |

The converter: `tools/content/retirement.py`. The check wants for every archetype and gender one row, a life for each skill and level, and exactly the texts that the rows say.

## 10. Rules and tests

- **Sixteen weeks as a merc** (4190). *Test:* captive in week 3, won over in 10: may retire from week 26 on. Came back in 40: from 56 on *(Claude's, by the designer's 4209: "serves 16 weeks more")*.
- **They leave at End week** and work, eat and draw their wage until then (4157). Their relic stays in the fort.
- **Retired, they use nothing and count nowhere:** no bed, needs, wage, manpower, no list, count, condition or draw but the two of part 4.
- **Coming back** (4157): from the call on a bed is held (Work's `HoldBed`); the next week they stand in the roster. Level, skills, stars, traits, looks, name, epithets, friends, love, family, memories, own comforts and `Joined` are what they were. Wounds too *(Claude's)*. No kin is thrown, nothing says "new".
- **Morale at the return:** what their level needs, less the mood *Came back from retirement*: 50 points, over 16 weeks (4159). *Test:* level 5 needs 12: they start with 6. Level 21: 172 − 86 = 86, carries 16.
- **The epilogue is rolled when Retire is pressed, not at End week** *(Claude's)*: so the AI has the time the week takes. Taken back and pressed again, that week or years later: the same one. Nothing of it is shown before the paper.
- **AI off,** in this order: life (one of three), zone (any that has the home), greeting, farewell, three to five memories (4251): Epic and rarer and the kinds marked for letters (4261, 4263: `best-friends`, `sold-close`, `retired-close`, `love`, `enemies`, `level-high`, `years`, `award`), of more than five the rarest by chance among equals, to reach three first other Rare ones, then one of `raid`, `won-nightmare`, `lost-nightmare` (4262), then other Uncommon ones; one of a kind, no event (4252), the rarest first; one of two texts each (joining: ten); the title, one of the job's five. {name}, {place}, {skill}, {zone} are filled in when it is shown, with a capital where one begins a sentence.
- **AI on: one request** gives job, home, zone, pose, title, letter and the comment (4223). The job is free; beside it the answer names the one of the 262 it is most like: the pose `work` and the titles of a return go by that one *(Claude's)*. Home, zone, pose and that nearest job are picked from the lists; is one of them missing, not on its list, or has the zone no such home, all but the comment stay the written ones, since they belong together *(Claude's)*. It is told the same three to five memories (4251). The remark counts only if the same person still speaks. It is asked for the coming round, so it isn't closed by this End week. In time until the paper is opened.
- **At the return** the second request, anew each time they return: title, their own words, another's comment. Written: one of five titles of the job they leave. `CallOff` closes it.
- **Pose `work` only for a job of the craft their figures were drawn with; else `idle`.** *Test:* a smith's figures, now a baker, pose work: idle.
- **Retiring a second time: the same epilogue and title,** no request (4209). Only the comment is new, a written line of somebody who is here then *(Claude's)*.
- **Cut contact:** Units' `Leave`; they are `Gone`. No mood for anybody: those who stay felt it when they retired *(Claude's)*. No news, and no memory for the others.
- **For those who stay** it feels like a dismissal (Relations).

> *Test, one merc whole:* Dagg, orc, Cooking 17, 40 weeks a merc. Week 50: Retire. The written epilogue: innkeeper, tavern, a zone by dice. The answer comes after 9 seconds: brewer, tavern: all fields good, taken. End week: works, eats, is paid, goes. Week 51: the paper has him at 3★, the queue waits. Week 90: called back, a bed is held; 91: in the roster, `BackSince` 91, Cooking 17, his wife still his wife, 40 weeks with us and one more. Week 107: may retire; the letter is the one of week 51.

## 11. Changed from v5

New.

## 12. Doesn't fit yet

What tiers 5 and 6 give: FT-072.

## 13. Questions for the designer

None.

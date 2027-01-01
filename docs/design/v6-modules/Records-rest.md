# 6.7 Records: what is left, and what is settled for it

Live: delete this file when 6.7 is done. The rules are in [Records.md](Records.md); here is how the code is to do them. Everything marked nowhere else is Claude's.

## What is there (parts 1 to 4)

`v6/packages/simulation/Records/`: `Memories/`, `Year/` (sums, awards), `Goals/`, `Report/` (`Heard.cs`: what was told, with the news and comments that fit it, worked out as it is told; `Comment.cs`: who says what; `Report.cs`: the last week's report, the weeks in brief), `News.cs` (content of the small news). Comments are made by `v6/tools/content/comments.py`. Games of tests hear nothing before `change.BeginGoals([])`.

## Part 5: the newspaper (folder `Records/Paper/`)

1. **The front's comment.** `v6/tools/content/front_remarks.py` is written and counted over all 8,723 events: `remark_on(event)` gives `{"moment": "paper/…", "byA" or "byB": true}`. Still to do: call it in `week_news.py` `event()` and the family's and fame's rows, put it into `events.jsonl` as a field (`Remark`, an init property of `Event`: moment, and by which part), mention it in Events.md. `byA`: that one says it, if they are here and may; else anybody who isn't in the story. Unused moments: `captive-may-escape` (it speaks to one still in the cells), `people-came-to-join-us`.
2. **Who plays in small news:** `Events/Coming/Casts.cs` has `StoriesFor` and the romance rule; make one public call of it (`reading.StoriesFor(stories, romantic, a, b)`) for both. In news a romantic part may be the player's own person when the news is about the two themselves (both parts romantic).
3. **Printing** (step `RecordsModule.Print`, throws dice, in `Week/Order.cs` after `FindsModule.NewcomersCome`, before `OpenAGoal`): of each heard fact one news, a kind that is told once before one that is always told, then more stars, then dice; the same news of the same people once a week; of the stories that fit, one told least often (count by row and story; `OnceEach` and `OnceInAll` follow from the counts). The most stars on top. At most `CommentsInNews` (2) of them with a comment, by the same picking as the report, so `Commenting.Comment` has to give back which of them it was on. Nobody speaks twice in one paper, the front included. What is left of `Heard` is dropped.
4. **A kind told once is used up:** leave such news out already when the fact is heard (`Hearing.Hear`), or the comment of every later small wound is lost: `first-wound` would fit, nothing is printed, and the report has left it to the paper.
5. **Slots besides {A} {B} {nickname} {building/…}:** `{skill}` (a star at 4) and `{difficulty}` (a quest lost), from the fact.
6. **Engravings** as content, `records/engravings.json` (key, kind `large`, `advert`, `news`; the line as a text in `text/en/records/`), from `/mnt/work/airaider/assets/v6/newspaper/newspaper.json` (709; the picture is always `<id>.webp`), by a small converter. Each used once before one comes again (a count by key). For the middle: no event one `large`; 1 star two `large`; 2 stars three `advert`; else none; a retirement, a return, two MUST or the special edition: none. At the side each week two `advert` and two `news`. The counts are a row of `records/numbers.json`.
7. **Table `Papers`** by week: news (key, story, A, B, slots, comment), front comments by story, the engravings. What the front is (events, retirement, the year, their stars) is read from `Events.StoriesOf(week)`, `Retirement.NewsOfRetirement(week)` and the calendar, not kept twice. Retirement writes its own comments.
8. **The year's page** (a value): six numbers (quests won, gold earned, Prestige, joined us, raids beaten, buildings) from `Weeks` and `History`; the awards; each week's stories by stars, a quest 1 to 4 by difficulty; boxes of at most seven and "+n".
9. **Comments on the year and by the eight of the year have no written lines** (no moment of E-0684 is about them; v6-todo C62). With the AI on it writes them; else these bubbles stay away.
10. **One request to Asks at `Print`** for all comments, the report's, the small news' and those of 9 (4218): built like `Retirement/FromAi.cs`, switch `WhatPeopleSay`, `SpokenWords.Form` and `With`. The front's comment comes with the event's own request (S4).
11. `RunningOut` for the report's goods: empty within 3 weeks at last week's rate (`RunsLow` is 2).

Proof (v6-work 6.7): a paper of each star, a quiet week, a year's first week, somebody retired alone, beside a raid, beside two MUST, beside a return, all of it in a year's first week; 53 weeks of 1 star see all 105 large engravings once.

## Part 6: the two goals

`FoodLastsTheWinter` (the food in stock lasts, at last week's rate, as many weeks as winter has; asked only in autumn) and `NobodyHungryAllWinter` (`Hungry` is 0 in `Weeks` from winter's first to its last week, told as winter ends) go from `Modules/ConditionsToCome.cs` into Records.

## Part 7: the yearly clearing out

In `CloseWeek` of a year's last week, by Units' `Forget`, only who is gone. Links: Records.md part 8 (family tree; memories of somebody reached; any paper, report, week in brief, year page or award; the first to earn an epithet; whoever a waiting event, threat, request or child away names; the memories of an epilogue; the news of a retirement). Then `FullFort.VeryOld` gets its papers, and `MostOfAnOldSave` in `Week.Tests/FullFortTests.cs` goes back from 4.5 to 4 MB (2.4 of the 4.25 MB are the 2,000 who left). Memory of a week: 18.9 MB, limit 20.

Then: FullFort with Records at its fullest, Week.md's new steps, v6-work and v6-go rows, the plan's page for the designer; next 4.7 (screens), 3.20, 4.5, 6.8 and on.

## Noted for later tasks

- **NewGame (7.1):** call `BeginGoals` with the Profile's steps and bring its won decorations; the start's three with `AsksNothing`, `AskWords` at Begin; difficulty adds to Manpower (+0, +1, +2) and to Needs' `ByDifficulty`; `Rewrite` of the avatar's flavor isn't built; the player chooses the home.
- **The talk at a new Prestige tier** (moments `prestige/tier-n`, five to eight mercs, 2768) isn't built anywhere yet.
- **S4:** events told by the AI mark the avatar `"you": true` (4286).
- 2.9 is still to be measured on the designer's Windows PC (`-- --measure`); 2.13, the made-up module.
- For the balance pass (6.13): HardensQuest's size; relics at Uncommon 91.1% by the paper, 81.0% in v5's playing copy; the balancer's paper counts debt at 18 weeks, v6 at 24. Needs' step costs four times as much when goods run short (21 to 24 MB).
- Small: outdated `about` words of some buildings; plurals and number format by language; loading the content at the start (1 to 5 s); no story for a lost fight against collectors.

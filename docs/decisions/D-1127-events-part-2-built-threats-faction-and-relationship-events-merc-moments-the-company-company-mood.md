---
id: D-1127
title: "Events part 2 built: threats (raids, debt collectors, the escape attempt), the factions' standing events, the wedding's forecast, merc moments with the moment of the week, the company's notices, company mood"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-27
decided-by: claude        # the design is the designer's (D-1103 points 481-494; docs/design/events.artifact.html and its Event list tab, tools/event-list.py); how the engine does it, and the choices and numbers below, are Claude's
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

D-1103 point 498: build v5's designed systems overnight. This is Events, part 2, on D-1126's framework (postEvent, the director's pools and forecast, the paper, the calendar). The designer, verbatim: "raids, debot raid, escape attempt are all good. the other two bad." (point 482); "yes it uses weke's squad" (483); "yup agree, since there can be more than one so has to be different." (484); "cut it. raid level is just based on prestige, which is the "ladder" in our game." (485); "the deadline should be longer, eg, 4 weeks ish ... (5) 2-3x i i think it should bite. -- rmb to record what i said about, for the negative faction raids, it can have the faction mods on it, which sometimes make it easy, sometimes make it impossible." (486); "no escape attempt should be longer too, like 2-3 weeks. (1) debtor raid should not be affected by how big it is. on average maybe one raid every 18 weeks ... (3) 1 every 24 weeks, can be less -- it should "share" pool with the other events. (4) ill guesswork 10" (487); "i would not put the featuerd trait, instead just give the ai writer the merc data (example sentences, traits, etc)." (492); "this is like rimworlds' random aurora etc events. its just a random mood gain/loss. minor 1-1.5 star hotline events" (494); "the above i'll leave to you." (495).

## Decision

Built as the Events page says. Code: `v5/src/engine/events/threats.ts` (new: the threat cards' start and consequences, the mood events' moodlets, the solo moments, the moment of the week), `events/data.ts` (the escape and the nine mood rows; `POSTS`, `SOLO`), `events/director.ts` (the mood roll, the escape's and mood's fit, the year-of-service notices), `events/paper.ts` (deadlines and the wedding in Coming up, the moment block, the biggest headline leads), `quest/board.ts` (`makeThreatQuest`; threat cards carried to their deadline), `factions/index.ts` (`standingWeek`), `chronicle/index.ts` (the company's notices; the `escaped` kind), `roster/index.ts` (`escapeUnit`), `text/ai.ts` + `ai/prompts/moment.ts` (the moment call), `P.threats`, `P.moments`, `P.events.mood`, new `P.moodlets.kinds`; the CLI board card and paper, the web Board and Paper; tests `test/events-part2.test.ts`.

**1. Threats** (points 481-487). A threat is an extra card on the board (never one of its places), one per live threat, sendable as the week's one squad, one try (a squad sent, won or lost, ends it), with a deadline (`Quest.stands` = `QuestThreat.due`) printed on the card, in the paper's Coming up and the calendar, and its consequence printed on the card. Won: it pays as any quest (its quest memory). Lost, or left on its deadline week: the consequence lands as that week resolves (before Morale is set).
- **Raids** (Raiders Sighted, 3★ headline; the card is the announcement): the bandits' clock opens at 3 Prestige rungs paid, deals the first raid that week, then every 6-8 weeks (rolled); due in 4 weeks; Bandits; the board's top open difficulty (easy, medium or hard; never the nightmare), a level above the world, its budget at the world level ("about the same rewards"). **Raided** (3★ headline): the raiders take 2-3x the card's value (gold and drops) in gold, rolled, never more than is held; every merc gets "Raided" (−10 points, fading over 8 weeks).
- **Debt Collectors** (3★ headline "Debt Collectors from X"): each faction at or below −10 favour rolls 1 in 18 a week, none while its own card is up; the raid's form (due 4, top difficulty, a level up) with Soldiers; the faction stamped on the card for its weird mod at `P.factionDeals.weirdChance` (half), no free favour, paid from the general table (no Favour row): the debt stays.
- **Escape Attempt** (3★ headline, a rumour 1 week ahead): a bad-pool director event, fit only while captives or thralls are held and no escape card is up. When it happens a captive or thrall is picked and its card dealt: due in 3 weeks, the top open difficulty held to medium, at the world level. Left or lost, the unit is gone (`escapeUnit`: out of the pens or its Job and room, its card kept with cause `escaped`, the chronicle's `escaped` entry, the leaving moodlets through D-1123).
- The cards are dealt at the week's start after the board (`threatStart`, week/index.ts dealWeek) on their own dice stream (seed, threats, week); Raided's roll is hashed by the card.

**2. The factions' events** (points 488, 490). D-1124/D-1126 already posted the six relation events (forecast 3★ headline, start news, a conflict's end 2★ with the winner, an alliance's 1★) and the lane gifts (news, the prize's star). Added: `standingWeek` (week step 7h): **New standing** (1★ notice) when favour reaches a ladder step higher than any before, naming what each step passed starts (quests at 10, the value and free lanes' rewards); **Out of favour** (1★ notice) on falling from 10 or more under 10; **In debt** (3★ headline) on reaching −10 ("they may come to collect"); **Debt settled** (2★ news) back above −10. A step lost and regained posts nothing.

**3. Relationships** (point 491). D-1126 already routed D-1123's notices with the list's classes and stars (the wedding a 5★ headline, Engaged, Divorced and Kin in chains news). Added: the wedding in Coming up and the calendar from the engagement (its 4-week forecast).

**4. Merc moments** (point 492). **The moment of the week**: as the week resolves, one of D-1123's recorded interactions (`s.relations.week`), a tied pair preferred (a status, a couple or kin), on its own stream: a 1★ notice "Moment of the week" and a `moment` memory. Its line is asked of the AI then (`moment:<week>`, living through the next week, so it is written ahead of the paper that shows it), from both mercs' persona, personality traits, sample lines, the blurb toward the other and the place (good or bad; no featured trait). With the AI off (tests), a template line (three good, three bad, hashed). The paper prints it as its own block. **Solo moments**: a 1-in-3 weekly clock on its own stream, a merc it fits and who had none in 6 weeks, evenly among the moments that fit: Letter from Home (+3, 3w) and Bad News from Home (−3, 3w) for a merc with off-screen kin on the family tree; Homesick (−3, 3w) for the only one of their race with 12+ weeks in; An Old Comrade ("News from Home" +3, 3w) for a merc with an origin faction; Worried for Home ("Worried" −3, while) while the origin faction is a side of a running conflict (dropped when it ends). Each is news (1½★ or 2★) naming the merc.

**5. The company** (point 493). Notices for the next paper's In the company, each the chronicle entry the step wrote (no second memory): Joined (the recruit's star), Won over, A captive taken, Became a thrall, A skill's new star, Left / sold / escaped (the unit's star); A year with the company (2★, at the week's start, per merc per 12-week year since it joined).

**6. Company mood** (point 494). The nine rows as director events with their moodlet, given to the mercs as the week resolves: Lights in the Sky, A Bard Passes Through ("A Good Song"), Warm Spell (not in winter), Blossom Week (spring only), everyone +3 for 1 week; A Holy Day (1½★), one race present +5 for 2 weeks; Grey Week, Howling Nights, Bad Dreams, everyone −3 for 1 week; The Dread Hum (1½★), one gender −5 for 2 weeks. The bad ones are rumoured a week ahead like every bad event.

**7. The auto-player** (`cli/policy.ts`, a habit): a threat card's value adds what a win saves (a raid: the middle of 2-3x its pay, at most the gold held; an escape: the unit's sale price), at the usual odds line, so a raid it can win goes and one it would likely lose is left.

### Claude's choices (implementation and readings)
1. **The mood roll is the director's third roll a week** (after the bad and good rolls, so their draws and rates are as before; its events never count in their spacing and quiet-week rules): chance 1 in 5 ("one every 4-6 weeks"), good or bad at even odds, the bad side skipped in the calm. Each mood event its own target (`mood:<id>`).
2. **The escape shares the bad pool** (point 487) at a weight derived from the existing scheme (below).
3. **Raided takes only what is held** (never into debt): a raid that left the company in debt could end the run through wages and food; "it bites" holds at 2-3x for any company with gold.
4. **A debtor's raid pays from the general table**, so a win never repays the debt through the faction table's Favour row ("the debt stays").
5. **Threat cards have fixed words** (no AI card call): the card is the warning and its stakes must read exactly. Raids fight Bandits, debt collectors Soldiers, an escape any enemy type.
6. **The escaping unit stays at work until the deadline** (it is "on the run" only on its card); if it is sold first, nothing lands.
7. **Year of service** uses the 12-week game year; founders post at week 13, 25 ...
8. **The paper's front page** puts the biggest headline first (by star); the calendar's past week names its biggest headline from the log, so a notice's memory never stands as a week's headline.
9. **The moment prompt** (121 words with full data): a zero-context Opus reader parsed it; on its notes the first names are given ("naming them Pell and Gunnar") and the example's use is said plainly ("to match its length and plainness only"). The tipping interaction named in a status notice keeps D-1123's words (no AI line for it).
10. The Raided, solo and mood moodlets are mercs' (moodlets are a merc system).
11. **When the moodlets are felt:** a mood event's from its own week (its headline opens the week, and the week's Morale preview, `projectHome`, gives it too, so the preview and End week agree); Raided's and a solo moment's from the next week, when the paper tells them (felt in full once, as D-1123's leaving moodlets; the preview cannot foresee them).
12. A mood event drawn ahead for a company that has since emptied gives nothing ("Nobody in the company to feel it").

### Numbers (all in `P.threats`, `P.moments`, `P.events`, `P.moodlets.kinds`)
From the design: 4-week raid card, every 6-8 weeks, a level above, 2-3x, −10 over 8 weeks, 1 in 18, −10, 3-week escape card, forecast 1, 1 in 3 solo, 6 weeks, ±3 for 3 weeks, 12 weeks, mood one in 5 (4-6), even odds, ±3 / +5 / −5 and their weeks, every star and class.
Derived (no new formula):
- `P.threats.raidFromRungs` 3: "about week 10" is the third rung on the paper's T1 walkthrough (Prestige held 38 at week 7 and 54 at week 12.6; the third rung needs 43, about week 9; the fourth 52, about week 12).
- `P.events.weights.bad.escape` 4.85: the bad roll deals it at 1 in 24 weeks with every bad type in the pool, 0.3 x w / (28.045 + 2 + w) = 1/24 (perRollChance, the bad weights, noneWeight); spacing and the calm make it rarer ("or rarer").
Placeholders: none. The moment and solo templates and the mood rows' lines are Claude's wording.

### Not built
- **The AI flavour line and the merc comment on headlines** (D-1126's templates stand): left for the tone pass with the designer, as the coordinator directed.
- An AI line for the interaction that tips a status (its notice keeps D-1123's words).
- No browser check: the web Board's threat line and the Paper's moment block only typecheck.
- The auto-player rarely meets debt (it seldom lobbies) or captives early, so the long runs exercise raids and moments, not debt collectors or escapes; the tests cover those.

## Consequences

- Every seed's play moves once a mood event, a solo moment or a raid lands (Morale moodlets, gold). The WP golden is regenerated: every seed's first change is the week its first solo moment's moodlet is felt (seed 1 week 3, 2 week 4, 3 week 7, 4 week 4, 5 week 2, 6 week 3, each "done"). Tests updated, saying why: relations (seed 2 from week 23: Pell and Gale's climb comes later, their romance after week 30), chronicle (its seeded weeks gain their moments of the week and a solo moment), events (the director's tables count 145 rows; the spacing test reads the bad and good rolls only), ai (the samples include the moment call), preload (the real week's moment sits in the log beside the prepared start's posts; the moment's request lives into the next week by design).
- `AiKind` gains `moment`; `Poster` gains `threats`; `GoneCard.cause` gains `escaped`; `Quest.threat`, `EventsState.raidNext` and `solo`, `FactionsState.standing`, `ActiveEvent.who`.
- The chronicle grows a moment a week (Common): a merc's Memories list is longer.

## Sample for the designer

Text game, seed 1: `new --seed 1`, `auto` week by week to the first raid card (week 34), `show board` and `show paper`, then `auto --weeks 4` and `show paper` (week 38). Engine text, AI off.

```
     THREAT RAID: 4 weeks left, one try; if left by Y4 Spring 2 (week 37) or lost: the raiders take 178-267 gold (2-3x its pay) and everyone is "Raided" (−10 Morale points, fading over 8 weeks)
     Bandits are gathering at the bone flats, and they mean to raid the fort. Beat them by Y4 Spring 2.
     REWARD on a win: 89 gold (...)

Y3 Winter 2 (Year 3, Winter, week 2) · next threat: Deadline: Raiders' camp at the bone flats in 3 weeks · NOW: Winter ...
THE WEEK'S PAPER · Year 3, Winter, week 2 (week 34)
FRONT PAGE
  [BAD] Raiders Sighted ★★★: Bandits are gathering to raid the fort. Their camp is on the board ("Raiders' camp at the bone flats"), if left by Y4 Spring 2 (week 37) or lost: the raiders take 178-267 gold (2-3x its pay) and everyone is "Raided" (−10 Morale points, fading over 8 weeks).
    Roxana Golzar: "That's bad news. Let's be ready for it."
  [GOOD] Windfall Cart ★: A cart overturned on the road and its load is yours for the taking. 2 herbs added to the stock.
COMING UP (the next 6 weeks)
  Y4 Spring 1 (in 2 weeks): Spring Returns: Winter's condition ends
  Y4 Spring 2 (in 3 weeks): Deadline: Raiders' camp at the bone flats: if left or lost: the raiders take 178-267 gold (2-3x its pay) and everyone is "Raided" (−10 Morale points, fading over 8 weeks)
MOMENT OF THE WEEK (Pell Crane and Jory Ember)
  Pell helped Jory out around the fort.

THE WEEK'S PAPER · Year 4, Spring, week 3 (week 38)
FRONT PAGE
  [BAD] Raided ★★★: The raiders came unopposed and took 123 gold (all there was; they came for 210). Everyone is Raided (−10 Morale points, fading over 8 weeks).
    Gunnar Koval: "That's bad news. Let's be ready for it."
  [GOOD] Blossom Week ★: The trees around the fort burst into blossom. Everyone: Blossom Week (+3 Morale points, 1 week).
MOMENT OF THE WEEK (Isabel Ashford and Quin Northway)
  Isabel and Quin shared a laugh around the fort.
IN THE COMPANY
  ★★★ Ulf Berg joined the company: a 3★ recruit from the Inn.
  ★★ Quin Northway joined the company: a 2★ recruit from the Inn.
```

Other part-2 posts seen on seed 1's auto-play (an earlier build of this pass, the same rules): "Homesick: Roxana Golzar is the only southern human in the company and misses their own people." (news, −3 for 3 weeks), "An Old Comrade: An old comrade from Northern Jarldom sends Gunnar Koval word from home." (+3), "Grey Week" and "Howling Nights" (rumoured, everyone −3), "Lights in the Sky", "A Holy Day" (every dragonkin +5), "Gunnar Koval: a year with the company." (2★ notice). From the golden tests: a faction at −12 favour sent 24 debt collector cards in 360 weeks, 12 with its weird mod; "Varo Kett got away: the escape was never answered. They are gone for good."; "New standing with Elven Woods: Elven Woods favour reached 20: their quests and requests open; their free lane: a 2½★ unit of their people every 10.5 weeks, or a blueprint."

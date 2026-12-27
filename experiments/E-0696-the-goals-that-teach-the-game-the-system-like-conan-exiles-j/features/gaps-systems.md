# Goals: what is missing or wrong in the systems (not the buildings' own pages)

Sources: `D-1103:NNN` = line in /mnt/work/airaider/5/docs/decisions/D-1103-*.md (pt = its point). Other docs are under docs/design/ unless said. `params.ts`, `board.ts` and others are under v5/src/engine/. Numbers from v5 stand unless a v6 ruling changed them.
Rating: **must** (a player gets stuck or loses without it), **good** (a real part of the game), **small** (one line in another path is enough).

## 1. Missing

### Paths I would add
| # | What the player does or must understand | Source | Rating | Family, and a possible path |
|---|---|---|---|---|
| 1 | **Read a person.** Attributes change how well a skill works (5% a point); traits change wage, work and Morale; stars limit how far a skill grows. q2 only sends "the right skill". | mercs.md:66, 82, 107-109; loop.md:82 | must | People. "What they are good at: open somebody's page and give them the job that fits their best skill." After e1 |
| 2 | **Getting out of debt.** Wages are paid even into debt. Below 0 gold nothing can be bought; selling is the way out. m2 says nothing of it, and "Debt" is under Left out. | loop.md:51, 96-97, 161-163 | must (the explanation), good (a path) | Gold. Say it in m2 and r9; or a path "Money in hand: end a week with enough gold for next week's wages" |
| 3 | **Who goes and what stops at home.** Send the only cook and nobody gets a meal; Morale falls. Staying home is a real choice too. Only the Quests family line hints at it; "No quest this week" is left out. | quests.md:19, 172; loop.md:23 | must | Quests. "Nobody missed: send a squad and still have every need served." After n1 and q2 |
| 4 | **A faction's odd quest.** The squad hits 40% weaker, but somebody who fights with one certain skill, or is of one people, hits for four times that (a cook, an elf). 30% of faction quests, any difficulty, +20% pay. It makes home workers useful in a fight. | factions.artifact.html (points 402-404, 963); D-1103:3072 (pt 1588); params.ts:1345 | good | Factions. "The odd one out: win a people's quest with the one person it asks for." After f2 |
| 5 | **Healing with a potion.** The potion is the first item the Prestige steps give and the most common item. n11 teaches only the bed. | loot.md:42; params.ts:582 (ladder `rewards`) | good | Relics and items. "The red bottle: heal a wound with a healing potion." After r5 |
| 6 | **Skill XP items (the books).** 16 on the Prestige steps, and common loot. r5 says only "an item", r8 only a skill or a star. | loot.md:38-39; params.ts:582 | good | Relics and items. One path with r5, or "A good book" |
| 7 | **Letting somebody go.** Some recruits are poor, beds are few, and wages go on. From v6 they leave at End week. e1 lists it only as a hidden feature. | mercs.md:168-169; docs/future-todo.md:942 (FT-113) | good | People. "Room for somebody better: let one person go." After e3 |
| 8 | **When a good runs short.** In v6 toggles take a short good first and needs get the rest, so a toggle can leave people hungry. The player must read the goods column or "End the week?" and switch a toggle off or buy. | D-1103:5701 (pt 2866); docs/future-todo.md:1196 (FT-146) | must (one sentence in b5), good (a path) | The fort or Needs. "Nothing runs out: end a week with no good short." After b5 |
| 9 | **Debt with a people.** Helping one side of a conflict costs you with the other. Below 0 it never heals by itself, only wagons repay it, and they may come to collect. Liking also falls every week, so it needs upkeep. f1 to f6 say none of this. | factions.artifact.html:100, 103 (points 369-376, 489); D-1103:1481 (pt 637); params.ts:262 | must (the explanation), good (a path) | Factions. "Peace again: bring a people back above 0", or say it in f3 and f4 |
| 10 | **Love, rivals and family.** e4 covers only friends. Rivals give more work (+3%) but −1 Morale; a wedding gives +20 for 24 weeks; dismissing a friend or a partner hurts the others; a relative can turn up in the pens. | relationships.artifact.html:123-154 | good | People. "A wedding: see two of your people marry." After e4. It happens by itself, so make it late and optional |
| 11 | **What is coming.** The paper and the top bar show raids and winter ahead, and what helps or harms the company now. The conditions and the calendar are "left out", but q11, n5 and m3 need them. | concept-art-directory.md:164-165; base.md:141; D-1103:3114 (pt 1631) | good | The fort or Quests. "This week's news: read the company's paper and see what is coming." Early |

### One sentence in a path that exists
| What | Source | Rating | Where |
|---|---|---|---|
| Too hard? Quest level follows the Prestige you **hold**, not your people's level. Holding less makes quests easier. | D-1103:3085 (pt 1603); quests.md:18 | must | p5 |
| Going hungry or thirsty: first a warning, and after three short weeks in a row the merc leaves. | mercs.md:52-57; params.ts:478 | must | n1, n2 |
| A lost or ignored raid takes 1.4 times the raid's pay in gold, and Morale −10 for 8 weeks (worse if there is no gold to take). It never takes people or rooms. | params.ts:252, 258, 803 | must | q11 |
| Nobody dies. A wound lowers one attribute; at most three. | mercs.md:151-154 | must | q1 or n11 |
| Holding less Prestige than your upgrades use lowers everybody's Morale and Terror. There are 3 weeks of grace. | prestige.md:114; D-1103:1424 (pt 612) | must | p6 |
| More people than the manpower limit: the rest stand idle. | params.ts `prestige.manpower`; base.md:160 | must | e2, p5 |
| Magic hits every enemy; Spirit heals and shields the others; somebody with no combat skill still fights, at half strength. | combat.md:26-40, 54 | good | q4 or q5 |
| A skill two or more levels under its limit learns four times as fast. | D-1103:4912 (pt 2479) | small | e6 |
| Choosing how many easy, medium and hard quests come. | D-1103:2555 (pt 1244) | small | q9 |
| A nightmare quest waits 4 weeks. | quests.md:16 | small | q13 |
| A request waits 5 weeks; 10 gold swaps it for another. | requests.md:17 | small | s1 |
| Marks on captives: train only, train then sell, do not train; one can go first. | captives.md:14, 38-39 | small | c3, c5 |
| A thrall's squad needs at least one merc. | D-1103:4177 (pt 2200) | small | t5 |
| The land of your home: one gatherer +10%, another −10%. | new-company.md:80 | small | a1 or i1 |
| Orbs come in two kinds: one changes what a relic does, the rarer one fills an empty place. Each works only up to its own star. | relics.md:42-43 | small | r4 |
| Relics that fit a fighter (damage, health), or anybody (Morale, uses fewer goods). | relics.md:18-24 | small | r1 |
| Riskier or rarer items: trade attributes, change an attack, remove a skill, a gamble on a star. | loot.md:40-43 | small | r8 |

### In "Left out on purpose", but worth a second look
- **Debt and bad favour; Debtor's raid:** the player causes these and can prevent them. See 2 and 9.
- **Conditions; Weekly event; "End the week?":** see 8 and 11.
- **No quest this week:** see 3.
- **Talk to your people:** a main feature on the designer's own list (D-1103:5731, pt 2879). The reason given (AI may be off) is right. Suggestion: a path that shows only while the AI is on and is not counted towards a full score.
- Fine to leave out: Back to the pens, Demolish, Lower the difficulty, Year in review, Edit somebody.

## 2. Wrong

### Cannot be done when it opens
| Path | What is wrong | Source | Fix |
|---|---|---|---|
| **p2 The first prize** | Opening a treasure chest was ruled to need the Warehouse, but the Warehouse path (r3) comes much later: after Noticed and the Relic Room. The chest itself is right (it comes at Prestige 11). Whether the need still holds is marked open. | D-1103:4659 (pt 2381), :5869 (pt 2949); params.ts:560 | Ask the designer. If it holds, end p2 at "reach the first step" and put "open a chest" after the Warehouse |
| **q4 Front and back** | An easy quest takes **one** person until 5 manpower is in use. Medium takes three. The company starts with 3 people and 4 beds. So two together needs two recruits and a second Dormitory room first. | D-1103:2184 (pt 925); params.ts:979, 418; board.ts:114-121 | Open after e2; or drop "two" and put it after q5 |
| **q10 Ready for trouble** | It opens after a Medium quest, but easy and medium quests have no complications. They start on Hard. | D-1103:158 (pt 134); params.ts:915; board.ts:462-465 | Open after q9 |
| **q12 The right answer** | The same: bombs, scrolls, coatings and blessings answer Hard quests' complications. They are also tier III of the Supply Room. | data/battleItems.ts:41-58; place-rooms.md (Supply Room, 3); params.ts:915 | Open after q9 and q7. q10 and q12 are then nearly the same path: join them |
| **b9 Always enough** | Keeping a set amount in store comes with the second automatic upgrade, at tier **IV**. The path opens after b7, at tier II. | base.md:113; D-1103:2536 (pt 1224) | Open after b10 |
| **q11 Defend the fort** | Raids start only at about 83 Prestige (or with a people in debt), then every 15 to 21 weeks. It opens after the first boss and may hang there for many weeks. | params.ts:245-247; D-1103:1481 (pt 637) | Open it when the first raid is announced |
| **t9 The runaway, then t12 Locked doors** | An escape comes at most once in 36 weeks, and then only by luck. t12 waits for it, though locks are bought to stop the first one. | D-1103:3293 (pt 1790) | Open t12 after t3 and t8; make t9 a late, optional path |
| **p4 The Gate** | Its first step costs bricks and iron, which a new company does not have; it is meant as one of the last buys of its tier. It opens after the very first prize. | prestige.md:49; D-1103:3329 (pt 1826) | Open after b4, or i7 (iron) |
| **s7 A relic for a people** | Ordinary relic requests are gone. A people asks only while a trade war or trade alliance runs. That may take years, and how it asks in v6 is not settled. | D-1103:1629 (pt 699), :695 (pt 391), :5159 (pt 2588), :5185 (pt 2601) | Drop it, or make it optional |

### The text is wrong or misleads
| Path | What is wrong | Source | Fix |
|---|---|---|---|
| **e2 More beds** | A bedroom does not raise how many may work. Only Prestige steps do. "And raise…" reads as if the room did it. | params.ts `ladder.rungs`, `manpower`; prestige.md "The ladder" | Two goals: build a room; reach the next Prestige step that adds manpower |
| **e1 The first recruit** | It opens after the first quest, but the sure first recruit (five stars) comes with "Noticed", in week 3 or 4. Quests seldom bring one. p5 does not mention it. | params.ts:549-550, 606; D-1103:2735 (pt 1362), :3016 (pt 1537) | Open after p5, or say where they come from; tell it in p5 |
| **f4 Taking sides** | Allied peoples have no sides: helping one pleases both. Only in a conflict does the other lose. | factions.artifact.html:100, 103 (pt 489) | "Help one of two peoples at odds. The other will like you less." |
| **q6 The boss** | Every Medium quest ends with a boss, and easy ones have none. Winning q5 finishes q6 in the same moment. | board.ts:478-486 | Join with q5, or "beat the boss with nobody hurt" |
| **f6 Friends for good** | It pays a tier V blueprint, but "Tiers V and VI" stand under "Not in Early Access" in the same list. | paths.md, last line; D-1103:4817 (pt 2444) | Take it out of Early Access, or aim at another gift |
| **n6 Something better** (its hidden list) | It claims to teach "More of a good" (a double share). That was dropped: every good is served once. | D-1103:3017 (pt 1538); params.ts:417 | Remove "More of a good" from data.py and from the feature list; the visible text is right |

### Hidden needs the text should name
| Path | What it needs | Source |
|---|---|---|
| **c3, t1, t3** | A merc with **Intimidation**. No starter is sure to have it and no other work replaces it. Without it, most of Captives and Thralls stands still. | captives.md:13; mercs.md:72, 187; params.ts:34; docs/future-todo.md:1217 (FT-148) |
| **c7** | A merc with **Leadership**, good enough for that captive. | mercs.md:188; D-1103:2370 (pt 1060) |
| **q5, q8 / q9 / q13** | The Map Room at tier II / III / IV first. q5 opens long before b4 teaches tiers. Name it, or add b4, b8 and b10 as what comes before. | place-rooms.md:1018-1029; data/ledger.json:7233-7259 |
| **s6** | That people must like you at 10 or more before it asks for anything. (f2 is fine: the Envoy's Office's first week brings one quest for sure.) | D-1103:758 (pt 408), :2806 (pt 1410) |
| **f3** | It takes many weeks: the first gifts come at 20 and 40. | factions.artifact.html (the ladder) |
| **e9** | Skill level 20, a five-star skill or ten years. Fine as a last path; say so. | mercs.md:103; D-1103:2861 (pt 1450) |

## 3. Everything checked

**Quests**
- Send a squad, win, homecoming | q1 | ok; add that nobody dies
- Stay home, or leave somebody at home | none | gap (Missing 3)
- Skill check, a find on the way | q2 | ok
- Danger on the way (gate, wound, hurt, weaken) | q2 | ok, small: a failed check can hurt
- Enemy weak or resistant to an element | q3 | ok
- Order of the squad, front and behind | q4 | wrong order
- Squad of one, two, three | q4, q5 | wrong order (q4)
- Magic, Spirit, fighting without a combat skill | none | gap, one sentence
- Boss | q6 | same as q5
- Medium, Hard, Nightmare | q5, q9, q13 | tier of the Map Room not named
- Which quests come (mix) | none | small
- What quests should bring | q8 | ok; tier not named
- Battle items I and II | q7 | ok
- Battle items III and IV against complications | q10, q12 | wrong order
- Chance to win and to be hurt, automatic pick | q2 | ok
- Quest level | p5 | gap, one sentence
- Raid | q11 | opens too early; loss not explained
- Nightmare waits 4 weeks | q13 | small
- Extra quest from an event | left out | ok

**Side quests**
- Hand over goods | s1 | ok; swap for 10 gold and 5 weeks: small
- Two at once | s2 | ok
- Lend a merc | s3 | ok
- Dearer goods | s4 | ok
- Captive to order | s5 | ok
- A people's request | s6 | needs 10 favour: say so
- A people's relic request | s7 | wrong

**Prestige**
- Staffed Prestige building | p1, p3 | ok
- Each building's own bonus | p7 to p16 | left to the buildings' reader
- Steps and prizes | p2 | chest may need the Warehouse
- Names | p5, p17 | ok (3rd and 10th are right)
- First recruit from "Noticed" | none | gap, in e1 and p5
- Prestige in use, undo | p6 | ok; penalty and grace weeks missing
- Manpower limit | e2 | wrong text
- Gate | p4 | opens too early

**Needs**
- Food, drink | n1, n2 | ok; leaving after three short weeks missing
- Wash, clothes, health, fun | n3, n9, n10, n12 | ok
- Bedroom, maid, comforts | n7, n8 | ok
- Morale and level | n4 | ok
- Second good, who gets it, newcomers' setting | n6 | ok; "More of a good" is dropped
- Winter | n5, m3 | ok (first winter is weeks 9 to 11)
- Wounds, patient's bed and its fee | n11 | ok
- Healing potion | none | gap (Missing 5)
- Goods short, toggles first | none | gap (Missing 8)

**People**
- Meet, keep, turn away; five at once | e1 | opens too early
- Dismiss | none | gap (Missing 7)
- Attributes, traits, stars | none | gap (Missing 1)
- Beds, rooms | e2 | see manpower
- Recruiter, second recruiter | e3, e7 | ok
- Wanted sign | e5 | ok
- Lessons, second trainer | e6, e8 | ok; four times faster learning: small
- Friends | e4 | ok
- Rivals, love, wedding, family | none | gap (Missing 10)
- Titles | e9 | ok, very late
- Peoples and men or women asked for | f5, e5, c4 | ok
- Talk | left out | see "second look"

**The fort**
- Open, dig, move | b1 | ok
- Upgrades, second place, tiles | b2, b3 | ok
- Tiers II, III, IV, gold level | b4, b8, b10 | ok
- Toggles and their strength | b5 | ok; strength: small
- Work that needs skill | b6 | ok
- Automatic tiles | b7 | ok (tier II)
- Amount to keep | b9 | wrong order
- Decorations | b11 | ok
- Demolish | left out | ok

**Farmland and Industry** (systems only)
- Gather, make from recipes, choose tiles | a1 to a8, i1 to i8 | ok
- Land +10% / −10% | none | small
- Farm rests in winter | n5 | ok

**Gold and the Market**
- Buy | m1, m4 | ok
- Wages, income | m2 | ok
- Debt | none | gap (Missing 2)
- Market shut in winter, Winter Stall | m3, m5 | ok
- Sell relics, items | r9 | ok; say it is the way out of debt

**Relics and items**
- Give a relic; one that helps a building | r1, r2 | ok; other kinds: small
- Stock spoils, Warehouse, vault | r3, r10 | ok
- Two orbs | r4 | covers one; small
- Combine | r6 | ok (tier II)
- Relic Room's tier | r7 | ok
- Items: skill, star | r8 | ok
- Items: potion | none | gap (Missing 5)
- Items: skill XP | none | gap (Missing 6)
- Items: attributes, attack, remove a skill, gambles | r8 | small
- Treasure chests | p2 | see p2

**Captives**
- Capture, cells | c1 | ok
- Trafficker, second one | c2, c6 | ok
- Train | c3 | needs Intimidation: say so
- Marks, who is first | none | small
- Order book | c4 | ok
- Sell (at End week) | c5 | ok
- Win over | c7 | needs Leadership: say so
- Let go, back to the pens | left out | ok

**Thralls**
- Make a thrall | t1 | needs Intimidation: say so
- Work, half manpower, no wage | t2 | ok
- Control and Defiance | t3, t6, t7 | ok
- Terror and level | t8, t10, t11 | ok
- Lesson | t4 | ok
- In the squad | t5 | ok; one merc needed: small
- Escapes, locks | t9, t12 | wrong order

**Factions**
- Wagons, first favour | f1 | ok
- Quests for a people | f2 | ok
- Odd quests | none | gap (Missing 4)
- Gifts, blueprints, Races Wanted Notice | f3, f5 | ok; slow: say so
- Favour falls weekly, debt, debtor's raid | none | gap (Missing 9)
- War, trade, spying; conflict or alliance | f4 | text wrong for alliances
- Highest favour, tier V | f6 | not in Early Access

**Weeks and events**
- Weekly events, from the 4th name on | left out | ok
- Conditions, what is coming | left out | gap (Missing 11)
- Seasons | n5, m3, m5 | ok
- End week, report | left out | ok

Not read to the end: the last part of the factions page ("Elsewhere and later"), and the older notes in events.md (parts 2 and 3). Each building's own page was the other reader's.

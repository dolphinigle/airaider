# Gaps: the goals checked against the 53 buildings

Sources, short names:
- D-1103:N = line N of docs/decisions/D-1103-*.md ("pt" is the point number). A later point wins.
- rooms:N = docs/design/place-rooms.md. chains:N = docs/production-chains.html. params:N = v5/src/engine/params.ts. tree:N = v5/src/engine/base/tree.ts. ladder = v5/src/engine/base/ladder.ts.
- base, quests, captives, prestige = docs/design/<name>.md.
- build order = data.js of E-0685 (mock/play).
- "(v5)" = the number comes from v5's code, and no v6 ruling was found that changes it.

## 1. Missing

### Must

| Building | What is missing | Source | Family |
|---|---|---|---|
| All with a worker | **The right skill for the job.** A job on a special skill takes only somebody who has that skill. Only Nature, Athletics and Survival work is open to everyone. The ten Prestige jobs need: Reading Room Lore, Arena Melee, Parlor Roguery, Archery Range Ranged, Exhibit Room Mining, Garden Nature, Beast Pens Animal Handling, Guild Hall Leadership, Weapon Room Smithing, Dock Crafting. The Shrine needs Spirit, the Mage's Study Magic, the Infirmary Doctor. No path teaches it, and p1 "put somebody to work there" fails without it. | base:46; future-todo.md:1217 (FT-148); chains:729 on (each building's job) | People, or The fort. Early, beside p1 or i1 |
| Quarry, Dock, Farm, Pasture | **Where a room may stand.** Quarry and Dock only underground, so dig first. Farm and Pasture only on the ground floor, which has 4 free places. i4, p16, a1 and a4 do not say it, and b1 (dig) does not come before i4 or p16. | D-1103:4966 (pt 2502), D-1103:4978 (pt 2507); build order | The fort |
| Market | **It sells only goods the company has already made once**, plus water, vegetables, wood, hides and stone. | D-1103:2617 (pt 1294), D-1103:2729 (pt 1357); params:975 | Gold and the Market |
| Mess Hall, Taproom, Wash House, Laundry, Infirmary, Common Room | **A worker in a need building.** It serves by itself at first. At tier II the player buys one worker's place, and that worker gives more Morale. Only the Dormitory's maid has a path. | base:201; params:296 | Needs |
| Work Yard, Quarry, Smithy, Woodshop, Studio, Sewing Room | **What the next tier is paid with.** Clay, hides, stone or wood for tier II; planks, furniture, bricks, iron for III; rugs, velvet, steel or glassware for IV. No path makes bricks, coal, steel, glassware, furniture, hardwood or machinery, so b8 and b10 have nothing leading to them. | chains:545-568 (materialLines); costs.js of E-0678 | Industry |

### Good

| Building | What is missing | Source | Family |
|---|---|---|---|
| Infirmary | A bed costs a fee, more for a worse wound. The worst wound heals first. With three wounds a person cannot work or go on a quest. | quests:87-94; D-1103:2819 (pt 1422), D-1103:5464 (pt 2746) | Needs (n11) |
| Envoy's Office | Favor falls every week, so wagons must keep going. Each wagon is set to one people. At most four envoys, mercs or thralls. No path after f1 comes back to the office. | D-1103:569 (pt 352), D-1103:3127 (pt 1644) | Factions |
| Map Room | A higher tier makes every quest pay better. The player also picks the mix of easy, Medium and Hard quests. | quests:48-50; D-1103:2555 (pt 1244) | Quests |
| Supply Room | An item uses up goods from the store every time. Each class carries its own items. A higher tier makes them cheaper. | quests:66 and "Battle items" | Quests (q7) |
| Hostel, Captive Market | A better worker or a higher tier brings people with more stars. | quests:125 | People, Captives |
| Hostel | The notices: Races Wanted also asks for men or women; the Sketched (III) and Painted (IV) Notices make it surer. | rooms:1073-1085 | People (e5) |
| Captive Market | The same: Catch List, Captive Sketches, Traffickers' Map. | rooms:961-983 | Captives (c4) |
| Obedience Classroom | Up to three handlers, mercs only. It trains the captive with the least work left first. Marks: train only, train then sell, train first, do not train. | captives:14; D-1103:3190 (pt 1708), D-1103:3459 (pt 1896) | Captives (c3) |
| Thrall Exercise Yard | A second trainer at tier III. e8 covers only the Training Hall. | captives:80 | Thralls (t4) |
| Control rooms, Captive Market, Obedience Classroom | These jobs take mercs only: torturer, punisher, overseer, trafficker, handler. Thralls may do nearly every other job, also teach, recruit, be envoys and fight in the Arena. | v5/src/engine/data/index.ts:100; D-1103:2405 (pt 1095), 3127 (1644), 3129 (1646), 5751 (2874) | Thralls (t2) |
| Prestige buildings | Using more Prestige than you hold lowers Morale and Terror. A Prestige worker who is away gives nothing that week. | D-1103:2611 (pt 1291); prestige:51 | Prestige |
| All with toggles | When a good is short, toggles take it before people do. | D-1103:5701 (pt 2866) | The fort, or Needs |
| Warehouse | Goods and gold both waste away; each tier slows it. | base:84-90 | Relics and items (r3) |
| Dormitory, Prison | Each tier allows only so many rooms (Dormitory: three rooms, 12 beds, a tier). More rooms need the next tier. | params:418 (v5) | People (e2), Thralls (t2) |

### Small

- Pasture: the animals eat vegetables or grain (a4).
- Farm: winter stops only the Farm's food. Pasture, Hunter's Hut and Cookhouse go on (params:502). Useful for n5.
- Market: the Winter Stall costs double (D-1103:2972, pt 1497) (m5).
- Warehouse: combining relics is free, one a week, and both relics are used up (r6).
- Training Hall: a trainer teaches only up to their own level (captives:81). In the Exercise Yard thralls never learn Intimidation (captives:84) (e6, t4).
- Contracts Office: a request stays 5 weeks; a new one costs 10 gold (captives:16) (s1). A merc on loan does not do their own job that week (s3).
- Relic Room: thralls can hold relics too (r1).
- Torture Room, Whipping Yard, Guard Post: their Control adds up; one of them is enough (t3, t6, t7).
- Guild Hall and Arena share one top for their bonus. Each Prestige building has one worker (p7 to p16).
- Prison: a captive needs a free pen, four in a room (c1).
- Cookhouse: its gruel is for the Thrall Mess (chains:420, 500) (t8).
- Any farm or workshop: a gold level is for one good (b10).

## 2. Wrong

| Path | What is wrong | Fix | Source |
|---|---|---|---|
| p4 The Gate | Opens very early (after p2), but Gate II costs bricks and iron: Work Yard II, coal from Quarry II, the Smithy. | Open after i7 and b4. | D-1103:5450 (pt 2738); tree:357; costs.js of E-0678 |
| p6 Prestige in use | "Undo one": a new good or a tier cannot be undone, and gold levels, places and Auto use no Prestige. What is left is toggles, which start at tier II, after this path opens. Undoing also loses the gold and goods. p11 hangs on this path. | Drop "undo one", or open after b5. | D-1103:5036 (pt 2533); D-1103:3118 (pt 1635); future-todo.md:1071 |
| b9 Always enough | Keeping a set amount needs Auto tiles II: tier IV and 1,000 gold. It opens at tier II, and b10 comes later on another branch. | Open after b10. | D-1103:2536 (pt 1224); params:380 |
| a2 The Cookhouse | From the Farm alone a new Cookhouse makes only gruel, the thralls' food. The first dish for mercs is the meal: Cookhouse tier II, any three of vegetables, eggs, fish and mushrooms (so the Hunter's Hut is always needed), and the Mess Hall at tier II to serve it. | Ask for a meal and open after i3 and b4; or say gruel and move it to the Thrall Mess. | chains:420-422, 493, 500; rooms:592-596 |
| i8 The Mage's Study | "Wands" are not made in this company. | Say magic scrolls. (rooms:518 has the same old word.) | chains:568 (notMade) |
| Market family text, m1 | "The Market sells you what you do not make." It sells what you have made once. | "Sells you more of what you have made before." | D-1103:2617 (pt 1294) |
| p2 The first prize | The first step pays a healing potion; the first treasure chest is the second step. | "Reach the second step", or name no chest. | params:582-583, ladder (v5) |
| q4 Front and back | Until 5 manpower are in use an easy quest takes one person, and a Medium quest always takes three. Two together cannot be sent when this opens. | Open after e2. | D-1103:2184 (pt 925); params:979 |
| n7 A tidy bedroom | The maid's place is an upgrade at Dormitory tier II. The path neither says it nor waits for b4. | Open after b4; say "buy the place". | base:201; params:296 |
| n8 A wish of their own | Needs Dormitory tier II and the Own Comforts upgrade. | Name the upgrade. | D-1103:2252 (pt 959); tree:263 |
| i6, n9, n10, n12 | They open before their goods exist, and the Market does not sell those until made. Shrine: flowers (a1). Laundry: linen (a3). Infirmary: herbs (i3) or bandages (a6). Common Room: smokeleaf (a1) or games (i5). | Add those paths as "opens after". | chains:365, 434, 493-500 |
| e6, f1, c3 | Training Hall, Envoy's Office and Obedience Classroom each cost 15 planks to build. None waits for the Woodshop. | Add i2. | build order (E-0685 data.js) |
| e3, q7 | Every building waits for the first Prestige building. These do not wait for p1. q5 has the same fault, for its upgrade. | Add p1. | prestige.md "Only production costs Prestige"; D-1103:1182 (pt 557) |
| q5, q8, q9, q12, q13 | They name an upgrade but not the tier it needs: Region Map II, Scout Reports II, Danger Map III, Nightmare Map IV (all Map Room); q12's items Supply Room III. | Say "raise the Map Room to tier II first" and so on. | rooms:1008-1031, 1049-1055 |
| q11 Defend the fort | Raids start only at 83 Prestige, about tier 6, then one every 15 to 21 weeks. The path can stay open for many weeks. | Open at that Prestige. | params:245-246 (v5) |
| t9 The runaway, t12 Locked doors | t9 is pure luck: at most one escape in 36 weeks, then 1 in 24 a week. t12 (the prevention) waits for it, and also needs a Control room at tier III, which it does not say. | t12 after t3 and b8. Move t9 to "happens to the player". | D-1103:2399 (pt 1089), 3293 (pt 1790); params:264-268; rooms:814, 837, 860 |
| s7 A relic for a people | Ordinary relic requests are gone. Only a passing trade event asks for one, so nobody can set out to do it. It also asks for a relic Type, which v6 no longer has (**open**: needs a ruling). | Leave out until ruled. | D-1103:1629 (pt 699); D-1103:5159 (pt 2588); v5/src/engine/contracts/index.ts:171-219 |
| f6 Friends for good | Its prize is a tier V blueprint, but tiers V and VI are on the list's own "Not in Early Access". The player gets something of no use. | Another prize, or leave out (**needs a ruling**). | D-1103:4817 (pt 2444); future-todo.md:385 (FT-043) |
| e8 Two teachers | Both teachers teach the same one person; there is no second lesson. | "Let two teach the same person." | captives:80, 141; D-1103:2903 (pt 1472) |
| a5 The Brewhouse | The Taproom serves juice only from tier II. | Say so. | rooms:623; chains:494 |
| b5 A little help | "One good a week" means one kind of good; how much grows with the work. | "Uses up one kind of good every week." | base:56 on |
| p9 The Beast Pens | It is Morale or the thralls' Terror, whichever is higher. | Add Terror. | prestige:197 |
| t2 and t3 | t2 asks for more cells before t3. Without Control the thralls' Terror is 0. | Move "more cells" after t3. | base:150, 255 |

Checked and right: Noticed is the 3rd and Popular the 10th name; the other nine Prestige bonuses (p7, p8, p10 to p16); second places at Hostel, Captive Market and Training Hall at tier III; Winter Stall at Market IV; Relic Combining Bench at Warehouse II and the Vault at IV; Second Notice Board and Captive Buyers' Board at office II; loans from tier II; winning over uses Leadership, making a thrall Intimidation; the rest of the build order.

## 3. Building by building

"Skill" = the job's skill is not told (the first Must gap).

| Building | What the player does or learns | Paths | Gap |
|---|---|---|---|
| Gate | Raises it; Prestige with no worker; cannot be moved | p4 | Wrong: needs bricks and iron |
| Reading Room | Lore worker; better the more Prestige upgrades use | p11 | Skill; hangs on p6 |
| Garden | Nature worker; better with more kinds of goods | p7 | ok |
| Exhibit Room | Mining worker; better with finer relics | p12 | Skill |
| Archery Range | Ranged worker; better with higher levels | p10 | Skill |
| Guild Hall | Leadership worker; better with more mercs | p8 | Skill |
| Parlor | Roguery worker; better the more peoples like you | p14 | Skill |
| Weapon Room | Smithing worker; better with five-star skills | p15 | Skill |
| Dock | Crafting worker; underground only; better with gold earned | p16 | Skill; place not told |
| Beast Pens | Animal Handling worker; better with Morale or Terror | p9 | Skill; Terror not said |
| Arena | Melee worker; better with more thralls | p13 | Skill |
| Farm | Nature; ground floor; vegetables, grain, flax, fruit, flowers, smokeleaf | a1 | Place not told |
| Pasture | Animal Handling; ground floor; eggs, milk, then meat and wool | a4 | Skill; place; feed |
| Hunter's Hut | Survival; hides first, then herbs, fish, mushrooms | i3 | ok |
| Work Yard | Athletics; wood, water, sand, clay; II bricks, IV hardwood | i1 | Bricks and hardwood untaught |
| Quarry | Mining; underground; stone, ore, salt; II coal, IV gems | i4 | Skill; dig first; coal untaught |
| Woodshop | Crafting; planks, then furniture | i2 | Skill; furniture untaught |
| Sewing Room | Tailoring; linen, then clothes and velvet | a3 | Skill |
| Smithy | Smithing; iron, then steel and machinery | i7 | Skill; steel and machinery untaught |
| Alchemy Lab | Alchemy; oil, soap at III | a8 | Skill |
| Herbalist | Doctor; bandages and medicine | a6 | Skill |
| Cookhouse | Cooking; gruel, then meals at II | a2 | Wrong: a new one makes nothing for mercs |
| Brewhouse | Roguery; juice, then grog, beer, wine | a5 | Skill; juice needs Taproom II |
| Shrine | Spirit; honey from flowers, candles, holy water | i6 | Skill; needs the Farm first |
| Mage's Study | Magic; mana, runestones, scrolls, essences | i8 | Skill; wands wrong |
| Scribe's Room | Lore; parchment, books | a7 | Skill |
| Studio | Artistry; games from parchment and wood, rugs from wool | i5 | Skill |
| Mess Hall | Serves food; a worker (Cooking) at II | n1, n6 | Worker's place |
| Taproom | Serves drinks; a worker (Negotiation) at II | n2, n6 | Worker's place |
| Wash House | Serves baths; a worker (Alchemy) at II | n3, n6 | Worker's place |
| Laundry | Serves clean clothes; a worker (Survival) at II | n9, n6 | Worker's place; linen first |
| Infirmary | Serves medicine; doctor at II; beds for the hurt | n10, n11, n6 | Worker's place; goods first; the fee |
| Common Room | Serves games and smokeleaf; a worker (Artistry) at II | n12, n6 | Worker's place; goods first |
| Dormitory | Beds, four a room; maid (Athletics) at II; own comforts | e2, n7, n8 | Tier II not said; room limit |
| Prison | Pens for captives, cells for thralls | c1, t2 | Room limit |
| Torture Room | Intimidation, mercs only; Control; Iron Locks at III | t3, t12 | Mercs only; tier III; t12 waits on luck |
| Whipping Yard | Melee, mercs only; Control; Leg Irons at III | t6, t12 | Same |
| Guard Post | Ranged, mercs only; Control; Patrol Lanterns at III | t7, t12 | Same |
| Thrall Mess | Feeds thralls; Terror; no worker | t8 | ok |
| Discipline Yard | More Terror; no worker | t10 | ok |
| Captive Yard | More Terror; no worker | t11 | ok |
| Captive Market | Leadership, mercs only; a captive a week; sells; second place at III | c2, c4, c5, c6 | Mercs only; stars; later notices |
| Obedience Classroom | Intimidation, mercs only, up to three; trains captives for sale | c3, s5 | Planks first; order, marks |
| Thrall Exercise Yard | Makes thralls or mercs of captives; teaches thralls; second trainer at III | t1, t4, c7 | Second trainer |
| Map Room | Opens harder quests; what to look for; better pay; the mix | q1, q5, q8, q9, q13 | Tiers not said; pay; mix |
| Supply Room | Items for a quest, by class, paid in goods | q7, q12 | Goods used; tier III |
| Contracts Office | Requests, loans, captive buyers | s1 to s7 | s7 wrong |
| Hostel | Leadership, merc or thrall; a recruit a week; notices; second place at III | e3, e5, e7, f5 | p1 first; stars; later notices |
| Training Hall | Somebody better teaches a merc; second trainer at III | e6, e8 | Planks first; two teach one |
| Relic Room | Give and change relics; a tier makes all stronger | r1, r2, r4, r7 | Thralls too |
| Warehouse | Less goes bad; combining; the vault | r3, r5, r6, r10 | Gold too |
| Market | Buys goods; shut in winter; Winter Stall at IV | m1, m3, m4, m5 | Sells only what was made |
| Envoy's Office | Negotiation; a wagon to one people; favor | f1 | Planks first; favor falls |

# Events: the full design (D-1261, D-1262)

The design of every event: what writes its words, how one is valued against the economy, every reward and penalty with its value, and every trigger. [events.md](events.md) holds the earlier rules (D-0406: one-week bends, no permanent loss, an answer line) and the names; [balance.md](balance.md) section 3.14 the director's paper rows (R110-R116). Worked out with the designer on 2026-12-13 (the artifact "Events: full design draft", tabs 1-3). **Built (D-1103 point 1540):** the list (2,157 events, `v5/src/engine/data/events-list.json`) rolls once a week behind `P.events.list` (events/list/fire.ts: when.ts reads the triggers, give.ts applies the effects); every effect row is built (rows 4 and 9: point 1541); the AI re-title and re-flavor rides the week report's call, the cast stands on the picture's bottom left (points 1548-1550); still to come: the pictures themselves (a placeholder panel shows until each is drawn). **How the events are made, and how to add an event or a family: [event-sop.md](event-sop.md).**

## The rulings (D-1261)

- **Text:** the engine sets each event's facts (its triggers, effect chips and cast); the AI re-titles and re-flavors each event to fit its cast and moment (D-1103 point 1484, the designer: "just rmb AI will re-title and re-flavor the events as apporpriate"), steered by written pools ([samples.md](samples.md)). Each event carries (point 1500) a **generic description** the AI is given ("winter fun, everyone gains Morale") and **four offline titles and lines, one for each of its four pictures**, each a different take; with the AI off the shown picture's text shows. **Point 1564 replaces the shown line:** the paper shows the take's title with the event's **news** (three or four written news lines an event, `data/pools/event-news.json`, E-0527, one dealt by hash), and that news is what the AI tells again; the take's line only describes its picture (the picture prompts' source).
- **The list holds concepts; the rest is derived** (point 1502, the designer: "rmb just the concepts from which we later derive image, ai instructions, etc"). An event on the list is its concept: family, star, good or bad, rolled or guaranteed, triggers, cast, effect, the moment in a few plain sentences, art mood, rungs and mirror. Its AI description, its four takes (pictures and offline texts) and its picture prompts are made from the concept in a later pass, by the rules here.
- **The four picture concepts are on the list** (point 1505, the designer: "i notice a trend, all the image expressions are samey. i think you want to add to the concept table the image concepts too for all 4 of each event. then do check theyre VARIED. not all smiling, etc"; "you can use our current system of archetypes to randomly assign two archetypes"; "same with body types"): each take's figures are dealt a people, a body type and an archetype, each take a framing, a light and a beat; the writer sets each figure's expression and pose in character; a check holds the variety.
- **Concept fields** (point 1503, the designer: "\"answer line\" is not needed, remove. guaranteed should be very small number. can have several effects form the reward list if it matches the event lore. wtf is \"art mood\"? mirror doesnt always exist"): **no answer line** (this replaces events.md's answer line for these events); **guaranteed events are very few**, only the key milestones; an event may carry **several effects** from the reward list when its story calls for them, their values summed to its star; a **mirror** (bad twin) exists only where the story has one. How hot its pictures are (slice of life, middle or hot; point 1494) is one field of the concept.
- **No choices.** Events never offer choices.
- **Unit events, a new class:** very flexible, one unit or several, each with a rarity and an effect. The moment of the week goes; unit events take its job. Life events such as weddings, and faction conflicts, are events.
- **About one a week:** an event on 96% of weeks from Prestige tier 4 (D-1103 point 1631; was week 10), none the week after an event that lasts several weeks; common ones often, rare ones rarely. Only mercs and thralls take part, never a captive (point 1632).
- **Presentation:** most events show the planned GPT image; unit and life events show the cast as sprites on location (web/MomentScene.tsx).
- **Balance:** the net of all events is a small positive, valued as WP against the Core Balancing Table row; a strong rare good event is cancelled by a strong rare bad one; Morale counts 0 WP (temporary).

## The values (the designer's numbers)

- **The values:** "ok change the value to: 3%, 6%, 12%, 25%, 50%".
- **The shares:** "share of event: 50 25 12 6 3 or something like that should be fine".
- Each star still carries about the same expected value a week, about 1.5% of the company's week. That is the inverse-of-chance rule, on round numbers.

| ★ | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Share of weeks | 50% | 25% | 12% | 6% | 3% |
| About once in | 2 weeks | 4 weeks | 8 weeks | 17 weeks | 33 weeks |
| **Value, % of the company's week** | **3%** | **6%** | **12%** | **25%** | **50%** |
| Expected a week (share × value) | 1.50% | 1.50% | 1.44% | 1.50% | 1.50% |

**The gross a week** is 7.4% of the company's week, if every event sat at its band. The 1★ Morale-only events make it less.

**The net then follows from the good share g:** net = (2g − 1) × 7.4%.

| Good share g | 55% | 60% | 70% | 75% | 84% |
|---|---|---|---|---|---|
| Net, % of the company's week | +0.7% | +1.5% | +3.0% | +3.7% | +5.0% |

- **A net of 5%** (my reading of you) needs 84% of the value good: nearly all good news.
- **A net of about 0.5–1.5%** needs 55–60% good, about today's 60%.
- I recommend **60% good, a net of +1.5%**. Bad events still come often enough to matter. **Your call.**

## How many events (D-1103 point 1481)

- **Target raised: at least double, 2,000 or more** (point 1498, the designer: "i think you want to double the event count, at least, because many are very specific, e.g., only on certain biomes"): a company sees only part of the list (E-0515: 57-87%), so the list grows until each kind of company has enough.
- **Target: 500 / 200 / 100 / 100 / 100 events at 1★ to 5★, 1,000 in all** (the designer, 2026-12-13: "im thinking 500 200 100 100 100"). A playthrough (about 350 weeks, an event on 96% of weeks from week 10) shows about 330: 165 / 83 / 40 / 20 / 10, so one run sees about a third of the 1★ list and a tenth of the 5★ list, and seldom repeats one.
- **A reward comes through its own story, never a plain supply drop** (D-1103 point 1485, the designer on tab 6: "also the unique event per reward is a good idea instead of a simple "supply" event"): Meat comes as a hunter's stag, Wine as the barrels a stuck trader pays with, a potion as what a Shaman boils from leftovers. No "a supply cart arrives: +goods" event.
- **Notes for the full list** (point 1501, the designer: "btw do note some events are always guaranteed, e.g., the event after you open warehouse (it still takes the event slot). needs should have a 1* version too like slightly weaker versions. unnowns and recruit should have multiple per star, from common to rare ones."):
  - **Guaranteed events** (the key events, e.g. the week after the Warehouse opens) come for sure and still take that week's event slot; they are on the list with the rest, marked guaranteed.
  - **Needs reach 1★** with slighter versions (one good's use eased or drained a week, a need ×0.9 or ×1.1).
  - **Unknowns and recruits span every star**, several a star, from a common Unknown at 1★ to a rare one at 5★.
- **Many events may give the same reward** (the designer: "its fimne for multiple events to give the same reward, as designed earlier"). An event's variety is its trigger, its cast, its words and its picture; its effect is a row of the reward list at its star, so a new event needs no tuning of its own.
- **Repeats** (Claude's gaps; the designer: no "once per playthrough"): any event may come again, just not soon: no 1-2★ event again within about 20 weeks, no 3-5★ within about 50. With 100 events a rare star, a repeat there is already rare. About half of each star's list fits any company from week 10, so the early game draws from a wide list.
- **How the list is written: ideas first, completeness second** (the designer, 2026-12-13: "the way you design events should be a combination of completeness and idea. i.e. dont force events by enforcing "must have event for X", but rather, "ooh, an event like X could be fun / make sense lets put it in""). Each event exists because it is a fun or fitting moment for this world (a cook proud of a stew, two zealots of rival gods at one shrine), never to fill a grid. The reward and trigger lists are a map for spotting gaps and sparking ideas, not a quota: a trigger or a reward with no event is fine, and no event is written just to cover a row.
- **Staging** (Claude's): the event system is built with a first batch of about 200 (100 / 40 / 20 / 20 / 20) to playtest how events feel and come; the rest fill to the target with the pool tool (about 100 a call, so a batch repeats nothing), with the designer reading a sample of each star. Pictures: four a event, 4,000 at the target, about $32 on the Batch API; 1-2★ skip the per-image check (art budget by visibility).

## Faction conflicts are events too

The designer's note: "also note that conflict is also events".

- **What they are.** The six relation shapes between two factions (D-1124): War, Military alliance, Trade war, Trade alliance, Cold war, Intelligence alliance.
- **What changes.** They join the event system. Each one is:
  - **valued** like any other event, by the WP it brings: the extra faction work a week it deals for its weeks, and the favour a side-taking job pays;
  - **starred** by that value;
  - **shown** as an event;
  - **counted in the net.**
- **Where they come from.** They keep their own clock, as they do today (D-1153: none before the Embassy), so they sit outside the weekly roll with the other caused events: key events, the calendar, raids, life events such as weddings. Their value still counts in the company's net. So does every caused event's, priced by its expected rate a week.
- **What follows from them.** A quest that takes a side, and a merc's remark about its people's war (points 1311, 1330), stay the conflict's knock-on, not new events.

## Good and bad sides

The designer's note: "do remember that most "effect" can have positive and negative". Nearly every effect comes in a good and a bad version, at the same star: a building +x% and −x%, a unit's good and bad week, a gift and a loss of the same size. A strong rare good event is cancelled by its strong rare bad twin, and the good share (above) sets how much of the value is good.

## Many small 1★ events

The designer's rule: "there should be a bunch of 1* events with very minor effects too like increaed morale".

- **1★ is the home of the small events:**
  - Morale-only ones: company mood, a unit's good or bad week, a pair's small moment, a wedding;
  - tiny goods or one unit's small boost.
- **The 1★ value (3%) is the top of the band, not a target.** A Morale-only event is worth 0 WP and still counts as a 1★ by how often it comes.
- **The net is read off the real pool,** each event's own value × its chance. So a 1★ pool full of 0-WP Morale events lowers the gross. The rarer stars keep their bands, and the net comes out a little lower than the target: the safe side.
- **Morale-only events stay even and slight in Morale points** (R116): the good and bad ones balance in points, as company mood does today.

## Growing and flat effects (the designer's rule)

- **Gifts grow** with the company: a free item, an Unknown, goods, gold. Their size is read off the band at the company's row, so a 2★ gift is 8.5% of that week's company at every tier.
- **Effectiveness and output effects are flat**: "+10% Kitchen" stays +10%.
- **An event's star is constant at every tier** (the designer's rule: "star should be constant regardless of tiers"). A gift keeps its star by growing with the company. A flat effect's value as a share moves by tier, so its one star is read from **the average of its value over the four tier middles** (a guideline estimate, as you said).
- **A group effect is estimated on an even spread** (the designer's rule: "say a group work + x%. say its for a particular race, then just assume the race are evenly distributed and use that as the balancing number"). The group's share of the company is 1 ÷ the number of kinds: one race of 9 is 1/9, one background 1/28, one personality trait 1/24. So "+20% work for every elf this week" = 20% × 1/9 × the company's week = 2.2%, a small 1★. Everyone at one building is that building's share of the row.

## Today's rows, re-starred by their estimated value

| Row | Its value, % of the company's week (T1 / T2 / T3 / T4) | Average | Star now | Star by value (one for every tier) |
|---|---|---|---|---|
| A production building +10% / −10% for a week | 1.6 / 0.6 / 0.4 / 0.4 | 0.8 | 1★ | 1★ (a small one) |
| A production building ±100% for a week | 16 / 5.8 / 4.3 / 4.3 | 7.6 | 3★ | 2★ (6%) |
| One merc +10% work for a week | 1.9 / 0.8 / 0.5 / 0.3 | 0.9 | (new) | 1★ (a small one) |
| A need met free for a week | 10.5 / 10.5 / 9.8 / 9.1 | 10 | 1½★ | 3★ (12%) |
| A Healing potion at the tier's own star (a gift: it grows) | 35 / 33 / 19 / 24 | 28 | (new) | 4★ (25%); a common potion event gives one a few stars lower |

Today's events are weak for their stars: a 3★ is worth an eighth of the company's week under these values, and a 5★ half of it.

## Settled

The designer: "good share is w/e u decide. frequency is right". Claude's pick: **60% of the value good, a net of +1.5% of the company's week**; an event on **96% of weeks** from week 10.

---

## The row values used throughout

| At the tier middle | T1 (Lv 3) | T2 (Lv 9) | T3 (Lv 14) | T4 (Lv 19) | Source |
|---|---|---|---|---|---|
| **C**: the company's WP a week | 11.0 | 85.5 | 283.5 | 859.0 | R1, the key table |
| **M**: one merc's WP a week | 2.05 | 6.54 | 13.71 | 29.26 | R2 (Effectiveness in it) |
| Effectiveness E | 3% | 31% | 83% | 193% | R16 |
| **B**: one production building's week | 1.74 | 5.00 | 12.29 | 36.78 | R111's events block |
| **N**: one need's week of goods | 1.15 | 8.97 | 27.73 | 78.34 | R111's events block |
| **Q**: the weekly quest's surplus | 2.75 | 17.59 | 46.20 | 164.99 | R111's events block |
| Progress WP a week | 3.7 | 22.8 | 56.0 | 224.0 | R46 |
| A purchase's price | 1.8 | 11.4 | 37.4 | 224.0 | R49 |
| Stall buys a week | 0.9 | 4.8 | 8.1 | 11.1 | the loot block ("of it bought at the stall") |

Gold converts at **10 gold = 1 WP** (a purchase is 18 gold for 1.8 WP; WP_TO_GOLD).

## Every reward and penalty, and its value

**Every effect has a good and a bad side.** Your note: "do remember that most "effect" can have positive and negative". Each reward on this list has its mirror penalty, the same formula with the sign turned: a building's or a unit's work −x%, a need drained, goods or gold lost, quest rewards cut. A gift's mirror takes away what the player already holds (goods, gold, an item). D-0406's rules bind it: no permanent loss beyond what the event names, nothing taken before the player can act (a bad gift-mirror is forecast in Coming up; no answer line, point 1503), and selling always works. The net rule then balances the two sides.

**Removed:** a finished relic as an event reward (the designer: "finished relic event remove."). A relic comes from an event only as a relic Unknown (row 20). Also removed: Prestige granted or taken (the designer: "prestige granting or reduction remove"), and Market prices ±x% for a week (the designer: "market price remove"), and a sale bonus ±x% on captives and relics sold (the designer: "sale price remove."), and an injury as a penalty (the designer: "injury remove"), and a free treatment or an injury healed (the designer: "free treatment remove"), and a purchase discount (the designer: "purchase discount remove"), a trait gained or lost (the designer: "trait gained/lost remove"), a building closed for a week (the designer: "building closed remove"), and the manpower limit ±1 for a week (the designer: "manpower limit remove").

**The list is open.** Whoever designs an event and comes up with a reward or penalty that is not on this list proposes adding it here first, with its value formula, before any event uses it (the designer: "pls add note to the every reward that if you come up with new stuffs you should propore seadding it").

V is in WP. Values at the four tier middles where the paper has the inputs. A penalty is the same entry, negative.

| # | Reward (or penalty) | Value V (WP) | T1 / T2 / T3 / T4 | Note |
|---|---|---|---|---|
| 1 | **Goods** (qty of one good) | qty × the good's value | — | balance.json's values; a Windfall Cart is 1.5 × M today (3.1 / 9.8 / 20.6 / 43.9) |
| 2 | **Gold** g | g ÷ 10 | — | WP_TO_GOLD |
| 3 | **A building's output ±x%**, n weeks | x × B × n | 1% of B: 0.02 / 0.05 / 0.12 / 0.37 | its own week for a building off the row |
| 4 | **A building's Effectiveness ±x points**, n weeks | B × x ÷ (1 + E) × n | +10 pts: 0.17 / 0.38 / 0.67 / 1.26 | E multiplies the base |
| 5 | **One unit's work ±x%**, n weeks | x × M × n (0 if it works no Job) | +10%: 0.21 / 0.65 / 1.37 / 2.93 | "+10% effectiveness by <merc>" |
| 6 | **A group's work ±x%** (everyone at one building, one race, the newcomers) | x × M × the units it touches | — | the cast can be one unit or many |
| 7 | **A need met free for a week** | N | 1.15 / 8.97 / 27.7 / 78.3 | today 1½★; by value a 4½★ (part 1) |
| 8 | **A need drained ×m (or eased ×m < 1)** | −(m − 1) × N | ×1.5: −0.58 / −4.5 / −13.9 / −39.2 | |
| 9 | **A good's use ±x%** (one item, not the whole need) | x × that item's week of goods | — | finer than a whole need |
| 10 | **The weekly quest's gold ±x%** | x × the quest's gold part | — | the gold half of R43's loot (the loot block's "Gold") |
| 11 | **The weekly quest's rewards ±x%** (loot budget) | x × the loot part | +10%: 0.26 / 2.5 / 8.6 / 40.1 | loot block, at Lv 3 / 9 / 14 / 19 |
| 12 | **Quest foes ±x% with rewards ±x%** | 0 answered; −Q if it keeps the squad home | — | R117 |
| 13 | **The squad starts at s HP** (Dread Fog) | priced by its pay rise, as R117 | — | |
| 14 | **A free Healing potion** at star s | its gold ÷ 10: 2 / 7.4 / 28 / 105 / 394 at 1-5★ | the tier's own star (mine: the star a down deals on the weekly quest): T1 1½★ 3.8 (35% of C), T2 3★ 28 (33%), T3 3½★ 54 (19%), T4 4½★ 204 (24%) | at the tier's top star a potion is a 5★ event; a common potion event gives a potion two or three stars below |
| 15 | **A free Skill XP item** | its R66 value (the easy reward at its level × the form's scale: Specific 3.39, Random 4.41, Generic 2.46) | from the loot tables | |
| 16 | **Raise / Add / Annul a skill, Reroll an attack, Attribute trade** | their R66 item value | from Lv 11 / 16 | permanent gains: allowed as gifts (like an Unknown) |
| 17 | **Skill XP straight to a unit** | XP ÷ 9.4 | — | the training row: 9.4 skill XP buy one point of a Trainer's week |
| 18 | **Merc XP straight to a unit** | XP ÷ 19.8 | — | the Pit row: 19.8 merc XP a point |
| 19 | **Lesson or conversion progress +1 week** | one Trainer-week = M | 2.05 / 6.54 / 13.7 / 29.3 | |
| 20 | **An Unknown** (recruit, captive, relic) at star s | its loot value (R67, R86: the hardest open difficulty's odds) | the events block has it | today's free-ticket rows |
| 22 | **A lootbox** at star s | its rung worth ÷ 10 (1★ 9 g … 5★ 2942 g) | — | the box rungs |
| 23 | **A recruit joins** (Refugees) | the recruit ticket's value at easy's odds × count | the events block prices Refugees | |
| 24 | **Favour ±f** with a faction (the designer: "and negative/positive faction as possible reward", point 1488) | **no method yet, Claude to propose**: a point of favour has no WP. The paper prices only a faction's deals a week (1.27 / 3.42 / 13.2 WP at Lv 11 / 16 / 21, R106) | flag | |
| 28 | **Upkeep or wages ±x%** | 0 on the table (the table ignores wages) | flag | the gold is real in play |
| 31 | **Theft of stock** (x% of one good) | −x × the good's stock × its value | — | a stock row: the walkthrough's piles |
| 32 | **Theft of gold** | −gold ÷ 10 | — | must keep D-0406's "never more than the player can act on" |
| 33 | **A captive escapes** | −its worth (captivePrice ÷ 10), lost only if its card is left or lost | — | only as today's escape threat: a quest card on the board to catch it back, recoverable (the designer: "captive escape should ONLy b the quest thing thats recoverable."); never a plain loss |
| 34 | **The captives in training gain or lose Obedience** | the Hall work it moves, in WP | 1★ or 2★ only (the designer): 2.6 / 5.1 at Lv 9 | into the Broker's Hall's queue, what is left over to the next captive; a loss stops at nothing (D-1103 point 1686). Thralls have no Obedience (D-1244) |
| 36 | **Morale moodlet ±** (to one, a pair, a group, all) | **0** | — | the designer's ruling |
| 37 | **Terror ±** (a thrall) | **0** | — | Morale's twin |
| 38 | **A relation step** (friend, rival, lovers; a wedding) | **0** | — | its moodlets are Morale |
| 40 | **An extra quest** (the quest board, the Contracts Office or the Broker's Hall) that surely brings one reward on top of its pay | the reward's own value; the quest pays for its own work | 2★ or 3★ only (the designer) | an ordinary quest beside the board's own places (D-1103 point 1686) |

D-0406's rules still bind the list: no permanent loss, nothing taken before the player can act, and selling always works. That keeps out rows 39, 32 beyond the gold the player holds, and any unwarned loss.

---

## Every trigger

**How triggers combine.** Your rule: "pls note pairs etc should be more flxexible. eg traits doesnt have to be clashing. but ing eneral keep to MAX three required trigger. for example: a clumsy merc at kitchen is 2 triggers."

- **An event needs at most three triggers, in any mix.** Each one is a single condition from the lists below. "A Clumsy merc at the Kitchen" is 2: a body trait and a workplace.
- **Pairs and groups are free combinations, not fixed kinds.** Two units with any traits (alike, different or clashing), any backgrounds, any races, or a merc and a thrall: each unit's condition counts as one trigger. "A Kind merc and a Fearful thrall" is 2.
- **A trigger must be easy to fit (D-1103 point 1483).** The designer, 2026-12-13: "the "both on this weeks' quest" is really difficult, dont do that for triggers." / "the "at one building" also really difficult, so if too specific it wont trigger". A pair or group trigger reads what the units **are** (traits, backgrounds, races, a merc and a thrall, a relationship, kin), never where two of them happen to be: no "both at one building", no "both on this week's quest". One unit's own place stays a fine trigger ("a Clumsy merc at the Kitchen").
- **Relationships are triggers** (the designer: "relationship can also be trigger for events, eg father/son, good friends, rivals"): a pair's relation or kin is one trigger, often the best one, since the pair already shows it on their cards.
- **Fewer triggers make a common event, more make a rare one.** The chance that a company has a fit comes from the even-spread rule (one trait of 24, one race of 9, one building's share).

A good trigger is **visible**: the unit's card already shows it, a chip or a face. It also **explains itself**: one line says why it fired ("Brakka, a Cook, at the Kitchen"). Each one reads data the game has now.

### A unit's own data

**Removed from the triggers:** gender and orientation (the designer: "gender/orientation remove from triggers"). Today's The Dread Hum (a mood event that touches one gender) goes with it, or touches a random half of the company instead. Also removed: injuries, laid up and resting as a Patient (the designer: "injuries remove"), and an epithet (the designer: "epithete remove").

| Trigger | The data (exact names, count) |
|---|---|
| **Background** (28) | Soldier, Farmer, Hunter, Thief, Sailor, Laborer, Thug, Bandit, Merchant, Entertainer, Cook, Mercenary, Monk, Priest, Apprentice, Smith, Physician, Scholar, Artisan, Officer, Knight, Noble, Assassin, Witch, Wizard, Freed Thrall, Shaman, Courtier |
| **Personality** (12 pairs, 24 traits) | Brave–Craven, Calm–Wrathful, Humble–Proud, Patient–Reckless, Gregarious–Quiet, Kind–Cruel, Stubborn–Fickle, Zealous–Cynical, Chaste–Lustful, Honest–Deceitful, Temperate–Greedy, Diligent–Lazy |
| **Body** | 5 axes (Strong–Weak, Tough–Frail, Nimble–Clumsy, Clever–Dim, Handsome–Ugly; Beautiful and Very Handsome/Beautiful/Ugly), Tall, Short, 12 body types (Hunk, Muscular, Beefy, Burly, Chubby, Lean, Mature, Slender, Curvy, Voluptuous, Athletic, Thick), 2 marks (Sharp-eyed, Scarred) |
| **Mood trait** (4) | Depressive, Pessimist, Optimist, Sanguine |
| **Race** (9) | northerner, westerner, easterner, southerner, wolfkin, catfolk, elf, dragonkin, orc |
| **Archetype** (152) | the voice archetypes (sweetheart, gentle giant, workaholic, hot-blooded …) |
| **A thrall's disposition** | 21 temperaments (Defiant, Docile, Earnest worker, Fearful, Resentful, Schemer, Shy, Serene, Menacing, Masochistic …) and 10 captivity dispositions (Broken will, Perfectly trained, Content in slavery, Longing, Brainwashed, Willing, Blind loyalty, Violent, Gagged defiant, Gagged obedient) |
| **Level, stars, a skill's level** | "a 5★ smith", "the newest Lv 1", a skill at its cap |
| **Morale or Terror state** | high, held at its cap, a need unmet, a moodlet held (Raided, Homesick) |
| **Time in the company** | a newcomer (under 4 weeks), N weeks in, a year in (today's "A year with the company"), the only one of its race 12+ weeks in (Homesick today) |
| **A level-up, a first kill** | from the week's report |

### Where it is

| Trigger | The data |
|---|---|
| **Workplace** | the building (48: production, Morale, Prestige, captive buildings) and its Job; its tier; a toggle on |
| **On the quest** | one unit in the squad (never two together, point 1483); the quest's region, biome, weather, faction; the outcome (won, lost, a down, a standout hit) |
| **Away** | on a Merc loan; in a lesson (trainee or Trainer) |
| **Idle** | no Job this week |
| **Living** | its room (Dormitory, Prison cell), its room's Style matching its race |

### Pairs and groups

| Trigger | The data |
|---|---|
| **Relationship** | friends (Friend, Good friend, Best friend), rivals (Rival, Nemesis), lovers, engaged, married, exes (D-1123); one trigger for the pair (point 1483: "good friends, rivals") |
| **Kin** | parent, child, sibling on the family tree (a father and son both in the company: the designer's "father/son"); off-screen kin (Letter from Home today) |
| **The same background or race** | two Soldiers, two elves, the only orcs |
| **Traits together** (alike, different or clashing) | opposite ends of one personality pair (Zealous with Cynical), or two hot ones (two Wrathful, two Proud) |
| **Merc and thrall** | a merc and a thrall in the company (Kind with Fearful, Cruel with Defiant, Freed Thrall with a Defiant thrall); not tied to one building (point 1483) |
| **A group** | everyone at a building, of a race, the squad, the newcomers |

### The company

| Trigger | The data |
|---|---|
| **Buildings** | one stands, its tier, a toggle on, a building dark (Prestige short) |
| **Stock** | a good running low or out, a big pile |
| **Needs** | a need met or short this week |
| **Prestige** | a standing reached, a rung paid, the grace pool used |
| **Gold** | rich, broke |
| **Calendar** | the season, winter, spring, the new year, a holiday (A Holy Day today) |
| **Region and world** | the fort's biome, one or a pair ("the fort's biome: forest or taiga"); a region's danger or boon. Nothing finer about the fort's surroundings: the game holds only its biome (point 1489, the designer: ""forest by the base" etc not good, its not usable. the only thing we have is fort biome. fort biome can be used instead. can also be (biome is either A or B) if needed.") |
| **Factions** | a faction's favour with the company, a standing, in debt; two factions' relation, each of the six shapes (War, Military alliance, Trade war, Trade alliance, Cold war, Intelligence alliance); a unit whose people's faction is in one (point 1488, the designer: "btw also add faction relationship as possible trigger too") |
| **Captives and thralls** | held, how many, a conversion running, an escape |
| **Chains** | an earlier event remembered in the chronicle (a feud that grows, a couple who marry) |

### Life events, weddings among them

The relationships system (D-1123) already makes the milestones: engaged, the wedding's week, divorced, kin born into chains. They post as notices today ("the wedding the headline"). Under this design they are caused events, outside the roll, priced like the rest. A wedding is a Morale event (0 WP); a gift with it (the company's feast, a +x% week) is priced by part 2. They need their cast (the two units), their location (sprites on location, below) and their AI flavor line.

---

## The moment of the week and presentation

**What replaces the moment of the week.** The designer: "moment can be removed then". The weekly pair moment (D-1123's interaction, one AI call a week) goes. Its job passes to the unit events:
- a pair interaction becomes a pair unit event, cast from the same chemistry and location rules, at its star;
- its relation step stays its effect (0 WP);
- its AI line rides the report call as every event's flavor does, so the moment's own call is saved.

**Presentation.**
- **Every event shows a full GPT picture** (its banner card), with painted people acting the moment out. Unit events and life events like a wedding do too.
- **Unit and life events add the cast in a corner.** The cast's real sprites stand on the picture's bottom left and play the moment: idle or work frames, a bubble each, a pose on the result. It reuses MomentScene's animation (web/MomentScene.tsx). A group event draws up to the corner's limit and names the rest.
  - **No box.** The sprites stand straight on the painting (the designer: "the box is really ugly. can you try removing the box?").
  - **Outlined.** Each sprite has a light outline (the designer: "maybe just give the characters outline"), a soft shadow at its feet, and its name in white outlined text. A light outline read better than a dark one over the paintings' dark lower corners (E-0514).
  - **Animated bubbles** (the designer: "and animate their bubbles or something"). Each bubble types "…", pops in, bobs and fades before the next unit's.
  - The designer's correction (2026-12-13): "no thats not what i mean. what i meant is the PICTURE should be like the snowball fight ones, full picture. but just have the sprites also doing on bottom left or something. the mercless one isnt very good".
  - So the earlier plans are rejected: sprites in a bare room (MomentScene's room backdrop), and sprites standing in a people-free painted backdrop (E-0514 round 2).
- The fixed title and the effect chips are the facts. The AI writes one flavor line from a dealt pool per event key; with the AI off, the pool line shows.
- **Four versions of every event picture** (the designer, 2026-12-13: "add note for events: have three versions for each. a male only, female only, and mixed genders. if units are not appropriate, just have three variations."; then: "i think you want four versions, since some are asymmetric (eg merc vs thrall). so male merc vs female thrall"):
  - a picture with people in it is drawn four times: **male only, female only, and the two mixed ones**: the event's first role male and its second female, and the other way round (a male merc with a female thrall; a female merc with a male thrall);
  - for a symmetric event (two friends, a feast) the two mixed pictures are simply two variations of the mixed scene;
  - a picture with no people in it gets **four plain variations** instead, picked by hash.
  - **The four are four different takes on the event, not one scene with the genders swapped** (the designer: "and do VARY them so its less boring, i.e., dont have them in the same "scenario" just different genders"): each version shows the moment its own way (another place in the scene, another moment of it, another framing or action), so the same event seen twice looks new. The picture prompt deals a different take for each version.
- **The art follows the merc art rules** (D-1103 point 1486, the designer: "for artwork, do follow guidelines from merc too. Eg we want the art to be beautiful, and MAY feature hot men/women as apporpriate. and most improtantly: VARIETY"): beautiful pictures; people drawn hot but SFW where the moment suits it (the unit art's appeal rules); and above all variety across events and versions: places, times of day, weather, framing, moods and peoples.
- **The art's mood, by event: a third each** (point 1494, the designer on tab 7: "ok the hot take one is pretty good. i think you want to vary it then, some are hot take some not. pls decide which ones to make hot or not DEPENDING on the event. I think: 33% slice of life, 33% hot/sexy, 33% is middle ground."): each event carries an art mood, slice of life, middle or hot, picked by what its moment suits (a sweaty brawl or a bathhouse hot, a stray dog slice of life), about a third each over the list. **Vary the races** in every picture and across pictures (the designer: "also do vary the races involved in the iamges."): the painted people beyond the cast come from all nine peoples, never one look repeated. Orc women come up less often than the rest (the designer: "and give orc women lower piroity").
- **The event's cast picks the version** (the designer: "yea so for example, say a wedding. then it should pick the genders that match"):
  - a wedding of a man and a woman shows a mixed picture, of two men the male-only one, of two women the female-only one;
  - an asymmetric event shows the mixed picture whose roles match: a male merc comforting a female thrall the "first role male" one, a female merc with a male thrall the other;
  - a one-unit event shows its unit's gender;
  - a company-wide event (a feast, a snowball fight) shows the company's mix (Claude's reading).
  - The picture is drawn to its cast's genders throughout, background figures included, so it never contradicts the sprites in its corner.
  - Mock: E-0514, tab 5 of the events artifact.

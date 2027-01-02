# Events: the core document

**The one document for events** (the designer, D-1103 point 1690: "there is a core event document right? make sure theres only one of them"): what an event is and what it may do, how the list, its texts and its pictures are made, and the history. `event-design.md` and `event-sop.md` now only point here; put every new event rule in this page.

- **Part 1, [What an event is](#part-1-what-an-event-is):** the rulings (D-1261, D-1262), the values, every reward and penalty, every trigger.
- **Part 2, [How events are made](#part-2-how-events-are-made):** the pipeline, the writers' rules, the new list (E-0553), adding an event or a family later.
- **Part 3, [The first weekly events](#part-3-the-first-weekly-events-d-0406-history):** the D-0406 system as built in 2026-11; history, superseded where Parts 1 and 2 differ.

Event cards use [the shared Clean Cel B style](art.md#2-the-finishes) with a full opaque scene and one readable action ([scene art](scene-art.md), pts 1734, 1787, 1793). The rules for places, people and variety stay here. The writers' full brief for the new list: E-0553 `BRIEF.md` and `BRIEF-WRITE.md`.

**The story rules the new list settled** (points 1658-1690): a story fits any company that meets its trigger, and a building is shown only when the trigger names it (point 1688); every story makes sense to a player who sees only the card, and a reader with no other context checks each one (point 1690); a job's or a building's event stays at or near its building (point 1690); dark is the look, not the story (point 1663); thralls live in a hard world, never sexual (points 1666, 1679, 1683).

## Part 1: What an event is

The design of every event: what writes its words, how one is valued against the economy, every reward and penalty with its value, and every trigger. [events.md](#part-3-the-first-weekly-events-d-0406-history) holds the earlier rules (D-0406: one-week bends, no permanent loss, an answer line) and the names; [balance.md](balance.md) section 3.14 the director's paper rows (R110-R116). Worked out with the designer on 2026-12-13 (the artifact "Events: full design draft", tabs 1-3). **Built (D-1103 point 1540):** the list (2,157 events, `v5/src/engine/data/events-list.json`) rolls once a week behind `P.events.list` (events/list/fire.ts: when.ts reads the triggers, give.ts applies the effects); every effect row is built (rows 4 and 9: point 1541); the AI re-title and re-flavor rides the week report's call, the cast stands on the picture's bottom left (points 1548-1550); still to come: the pictures themselves (a placeholder panel shows until each is drawn). **How the events are made, and how to add an event or a family: [event-sop.md](#part-2-how-events-are-made).**

### The rulings (D-1261)

- **Text:** the engine sets each event's facts (its triggers, effect chips and cast); the AI re-titles and re-flavors each event to fit its cast and moment (D-1103 point 1484, the designer: "just rmb AI will re-title and re-flavor the events as apporpriate"), steered by written pools ([prompts.md](prompts.md)). Each event carries (point 1500) a **generic description** the AI is given ("winter fun, everyone gains Morale") and **four offline titles and lines, one for each of its four pictures**, each a different take; with the AI off the shown picture's text shows. **Point 1564 replaces the shown line:** the paper shows the take's title with the event's **news** (three or four written news lines an event, `data/pools/event-news.json`, E-0527, one dealt by hash), and that news is what the AI tells again; the take's line only describes its picture (the picture prompts' source).
- **The list holds concepts; the rest is derived** (point 1502, the designer: "rmb just the concepts from which we later derive image, ai instructions, etc"). An event on the list is its concept: family, star, good or bad, rolled or guaranteed, triggers, cast, effect, the moment in a few plain sentences, art mood, rungs and mirror. Its AI description, its four takes (pictures and offline texts) and its picture prompts are made from the concept in a later pass, by the rules here.
- **The four picture concepts are on the list** (point 1505, the designer: "i notice a trend, all the image expressions are samey. i think you want to add to the concept table the image concepts too for all 4 of each event. then do check theyre VARIED. not all smiling, etc"; "you can use our current system of archetypes to randomly assign two archetypes"; "same with body types"): each take's figures are dealt a people, a body type and an archetype, each take a framing, a light and a beat; the writer sets each figure's expression and pose in character; a check holds the variety.
- **Concept fields** (point 1503, the designer: "\"answer line\" is not needed, remove. guaranteed should be very small number. can have several effects form the reward list if it matches the event lore. wtf is \"art mood\"? mirror doesnt always exist"): **no answer line** (this replaces events.md's answer line for these events); **guaranteed events are very few**, only the key milestones; an event may carry **several effects** from the reward list when its story calls for them, their values summed to its star; a **mirror** (bad twin) exists only where the story has one. How hot its pictures are (slice of life, middle or hot; point 1494) is one field of the concept.
- **No choices.** Events never offer choices.
- **Unit events, a new class:** very flexible, one unit or several, each with a rarity and an effect. The moment of the week goes; unit events take its job. Life events such as weddings, and faction conflicts, are events.
- **About one a week:** an event on 96% of weeks from Prestige tier 4 (D-1103 point 1631; was week 10), none the week after an event that lasts several weeks; common ones often, rare ones rarely. Only mercs and thralls take part, never a captive (point 1632).
- **Presentation:** most events show the planned GPT image; unit and life events show the cast as sprites on location (web/MomentScene.tsx).
- **Balance:** the net of all events is a small positive, valued as WP against the Core Balancing Table row; a strong rare good event is cancelled by a strong rare bad one; Morale counts 0 WP (temporary).

### When an event comes: must, queued, random, minor (point 3433)

**Every event is one of four kinds** (the designer, 2026-12-28: "each event has three catgoeries: MUST, QUEUED, and RANDOM"; "minor events does not apply"). For v6; the final list says it in the field `slot` (E-0553 `slots.py`). At the start of each week the game goes down this list and stops at the first line that gives something:

1. **MUST: everything due this week is shown, and nothing else.** Two at once are both shown, side by side and equally large, and every MUST story carries a red BREAKING stamp, also alone (points 3511, 3519). They never wait. Raiders are coming, the raid hit us, a faction comes to collect, a captive or thrall escapes.
   **A merc retires or comes back** (points 4214, 4215) comes in its own week too, always 3★, without the stamp: beside a MUST, half each; else alone, and the queue waits. [epilogue.md](epilogue.md), "The paper on that day".
2. **QUEUED: the first in the queue is shown, one a week.** The rest wait. A building opens (the Hostel: ten events, one a people and one of none, two recruits each, one of them surely with Leadership; the Prison: ten, a captive each; the Warehouse: five, an item each; D-1103 point 4420), the Embassy opens, a new Prestige tier (tiers 1 to 5 2★, 6 to 10 3★, 11 and up 4★: point 4637; but tier 3 is 4★, because its 5★ recruit is so talented: 4809), a faction's first times (favour, blueprint, recruit, gift), a faction may start raiding us, everything about a conflict or an alliance between factions (brewing, start, end), the first time ever for each epithet, and a couple's child: pregnancy, birth and return ([family.md](family.md)).
3. **RANDOM: only now is the roll made** (its chance and shares: "The values" above). Most events are these: 6,103 of the list. After the star and the side, every event whose trigger is met is equally likely, except that outliers carry a lower weight in the event table: goods, gained or lost, come to 25% of the good (bad) events of every star, and the other outliers are kept to their limits ("Planning new events" below). No reward is rolled (D-1103 point 3984; the limits: point 3979).

**How much of the paper the event takes goes by its stars** (point 4019): half the middle part at 1★, 60% at 2★, all of it at 3★, the same with a black headline at 4★, the whole page beside the right column at 5★: [concept-art.md](concept-art.md) "The paper by the stars of its event".

**MINOR news stands outside this:** as many a week as happen, in the newspaper's left column ("The small news" in Part 2).

The rest, *Claude's* unless a point is named:

- **The queue is first come, first shown.** Two that come due in the same week stand in the order of the list above.
- **What a queued event brings comes with it, never before** (the designer, point 3435: "yes for queued events, the effect waits"): the recruit, the relic, the start of the war itself.
- **A queued event whose facts are gone by its turn** is rare and out of scope (point 3435); the builder does whatever is simplest.
- **After an event that lasts several weeks, the next week has no queued and no random event** (point 1631). A MUST still comes.
- **In the year's first week only a MUST comes** (points 3419, 3434; "its unavoidable so has to be dispaleyd"). The queue waits a week and nothing is rolled; the paper is the special edition, below.
- **Random events start at Prestige tier 4** (point 1631); MUST and QUEUED from the first week.
- **This replaces the older order,** in which a raid waited for a week without a must-happen event (point 1637): now the raid comes and the queue waits.
- **To watch in play:** a full game can queue about 90 faction first times, 19 Prestige tiers and up to 106 epithets, besides the conflicts. If random events get too rare, thin out the queue, not this rule.

### The values (the designer's numbers)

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

### How many events (D-1103 point 1481)

- **Target raised: at least double, 2,000 or more** (point 1498, the designer: "i think you want to double the event count, at least, because many are very specific, e.g., only on certain biomes"): a company sees only part of the list (E-0515: 57-87%), so the list grows until each kind of company has enough.
- **Target: 500 / 200 / 100 / 100 / 100 events at 1★ to 5★, 1,000 in all** (the designer, 2026-12-13: "im thinking 500 200 100 100 100"). A playthrough (about 350 weeks, an event on 96% of weeks from week 10) shows about 330: 165 / 83 / 40 / 20 / 10, so one run sees about a third of the 1★ list and a tenth of the 5★ list, and seldom repeats one.
- **A reward comes through its own story, never a plain supply drop** (D-1103 point 1485, the designer on tab 6: "also the unique event per reward is a good idea instead of a simple "supply" event"): Meat comes as a hunter's stag, Wine as the barrels a stuck trader pays with, a potion as what a Shaman boils from leftovers. No "a supply cart arrives: +goods" event.
- **Notes for the full list** (point 1501, the designer: "btw do note some events are always guaranteed, e.g., the event after you open warehouse (it still takes the event slot). needs should have a 1* version too like slightly weaker versions. unnowns and recruit should have multiple per star, from common to rare ones."):
  - **Guaranteed events** (the key events, e.g. the week after the Warehouse opens) come for sure and still take that week's event slot; they are on the list with the rest, marked guaranteed.
  - **Needs reach 1★** with slighter versions (one good's use eased or drained a week, a need ×0.9 or ×1.1).
  - **Unknowns and recruits span every star**, several a star, from a common Unknown at 1★ to a rare one at 5★.
- **Many events may give the same reward** (the designer: "its fimne for multiple events to give the same reward, as designed earlier"). An event's variety is its trigger, its cast, its words and its picture; its effect is a row of the reward list at its star, so a new event needs no tuning of its own.
- **Repeats** (Claude's gaps; the designer: no "once per playthrough"): any event may come again, just not soon: no 1-2★ event again within about 20 weeks, no 3-5★ within about 50. With 100 events a rare star, a repeat there is already rare. About half of each star's list fits any company from week 10, so the early game draws from a wide list.
- **How the list is written: ideas first, completeness second** (the designer, 2026-12-13: "the way you design events should be a combination of completeness and idea. i.e. dont force events by enforcing "must have event for X", but rather, "ooh, an event like X could be fun / make sense lets put it in""). Each event exists because it is a fun or fitting moment for this world (a cook proud of a stew, two zealots of rival gods at one shrine), never to fill a grid. (Since point 3993 new events are planned in sets, "Planning new events" below; the story of each still has to be such a moment.) The reward and trigger lists are a map for spotting gaps and sparking ideas, not a quota: a trigger or a reward with no event is fine, and no event is written just to cover a row.
- **Staging** (Claude's): the event system is built with a first batch of about 200 (100 / 40 / 20 / 20 / 20) to playtest how events feel and come; the rest fill to the target with the pool tool (about 100 a call, so a batch repeats nothing), with the designer reading a sample of each star. Pictures: four a event, 4,000 at the target, about $32 on the Batch API; 1-2★ skip the per-image check (art budget by visibility).

### Planning new events: the reward table first, then sets (point 3993)

**Read this before planning any new events.** In 2026 the writers chose each event's reward themselves, and 37 to 54% of the good events from 2★ up gave goods, 33 to 70% of the bad ones took them. The rules that came of it:

1. **The reward table stays balanced.** Before new events are planned, count what the random events of each star give and take (must, queued and small news don't count), and show the designer the table as it is and as it will be with the new ones. No effect is more than **25% of a star's good (or bad) events at 1★, 20% at 2★, about 15% from 3★ up (20% at most)**; 1★ matters least, its effects are small (points 3979, 3982). Friends or lovers are never the only reward from 3★ up.
2. **New events are planned as sets (categories), not as a number for each share.** A set is one event for each thing of a kind, at named stars: "for each of the 9 factions, one at 2★, 3★ and 4★ that raises its favour". The sets are what the designer reads and settles; the reward table is only the check afterwards (point 3989).
3. **The effect, side, star and trigger of every event are fixed in the deal, before anybody writes.** A writer never chooses the reward.
4. **Each event is still a moment that makes sense.** The set says what it gives and for whom; the story is found as an idea is, and the effect comes out of it. A place in a set that has no believable story is told to the designer, never forced.
5. **New events neither give nor take goods, if at all possible** (point 3983).
6. **An outlier is weighted down, not rolled for.** All events are equally likely; only an effect over its limit gets a lower weight (point 3984). Run `weights.py` again whenever the list grows.
7. **A text may be changed to another effect with its picture kept,** when the story, the picture and the effect still fit without a doubt, in all four variants (point 3979).
8. **Nothing is written before the list of sets is final** (point 3987); then a pilot of about 20 is shown, then the rest.

How: E-0553 `category_page.py` holds the sets and prints the reward table with them in; `weights.py`, the weights; `fill.py`, deal, write, check. The sets of 2026-12-30: E-0553 README, "CATEGORY EVENTS".

### Faction conflicts are events too

The designer's note: "also note that conflict is also events".

- **What they are.** The six relation shapes between two factions (D-1124): War, Military alliance, Trade war, Trade alliance, Cold war, Intelligence alliance.
- **What changes.** They join the event system. Each one is:
  - **valued** like any other event, by the WP it brings: the extra faction work a week it deals for its weeks, and the favour a side-taking job pays;
  - **starred** by that value;
  - **shown** as an event;
  - **counted in the net.**
- **Where they come from.** They keep their own clock, as they do today (D-1153: none before the Embassy), so they sit outside the weekly roll with the other caused events: key events, the calendar, raids, life events such as weddings. Their value still counts in the company's net. So does every caused event's, priced by its expected rate a week.
- **What follows from them.** A quest that takes a side, and a merc's remark about its people's war (points 1311, 1330), stay the conflict's knock-on, not new events.

### Good and bad sides

The designer's note: "do remember that most "effect" can have positive and negative". Nearly every effect comes in a good and a bad version, at the same star: a building +x% and −x%, a unit's good and bad week, a gift and a loss of the same size. A strong rare good event is cancelled by its strong rare bad twin, and the good share (above) sets how much of the value is good.

### Many small 1★ events

The designer's rule: "there should be a bunch of 1* events with very minor effects too like increaed morale".

- **1★ is the home of the small events:**
  - Morale-only ones: company mood, a unit's good or bad week, a pair's small moment, a wedding;
  - tiny goods or one unit's small boost.
- **The 1★ value (3%) is the top of the band, not a target.** A Morale-only event is worth 0 WP and still counts as a 1★ by how often it comes.
- **The net is read off the real pool,** each event's own value × its chance. So a 1★ pool full of 0-WP Morale events lowers the gross. The rarer stars keep their bands, and the net comes out a little lower than the target: the safe side.
- **Morale-only events stay even and slight in Morale points** (R116): the good and bad ones balance in points, as company mood does today.

### Growing and flat effects (the designer's rule)

- **Gifts grow** with the company: a free item, an Unknown, goods, gold. Their size is read off the band at the company's row, so a 2★ gift is 8.5% of that week's company at every tier.
- **Effectiveness and output effects are flat**: "+10% Kitchen" stays +10%.
- **An event's star is constant at every tier** (the designer's rule: "star should be constant regardless of tiers"). A gift keeps its star by growing with the company. A flat effect's value as a share moves by tier, so its one star is read from **the average of its value over the four tier middles** (a guideline estimate, as you said).
- **A group effect is estimated on an even spread** (the designer's rule: "say a group work + x%. say its for a particular race, then just assume the race are evenly distributed and use that as the balancing number"). The group's share of the company is 1 ÷ the number of kinds: one race of 9 is 1/9, one background 1/28, one personality trait 1/24. So "+20% work for every elf this week" = 20% × 1/9 × the company's week = 2.2%, a small 1★. Everyone at one building is that building's share of the row.

### Today's rows, re-starred by their estimated value

| Row | Its value, % of the company's week (T1 / T2 / T3 / T4) | Average | Star now | Star by value (one for every tier) |
|---|---|---|---|---|
| A production building +10% / −10% for a week | 1.6 / 0.6 / 0.4 / 0.4 | 0.8 | 1★ | 1★ (a small one) |
| A production building ±100% for a week | 16 / 5.8 / 4.3 / 4.3 | 7.6 | 3★ | 2★ (6%) |
| One merc +10% work for a week | 1.9 / 0.8 / 0.5 / 0.3 | 0.9 | (new) | 1★ (a small one) |
| A need met free for a week | 10.5 / 10.5 / 9.8 / 9.1 | 10 | 1½★ | 3★ (12%) |
| A Healing potion at the tier's own star (a gift: it grows) | 35 / 33 / 19 / 24 | 28 | (new) | 4★ (25%); a common potion event gives one a few stars lower |

Today's events are weak for their stars: a 3★ is worth an eighth of the company's week under these values, and a 5★ half of it.

### Settled

The designer: "good share is w/e u decide. frequency is right". Claude's pick: **60% of the value good, a net of +1.5% of the company's week**; an event on **96% of weeks** from week 10.

---

### The row values used throughout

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

### Every reward and penalty, and its value

**Every effect has a good and a bad side.** Your note: "do remember that most "effect" can have positive and negative". Each reward on this list has its mirror penalty, the same formula with the sign turned: a building's or a unit's work −x%, a need drained, goods or gold lost, quest rewards cut. A gift's mirror takes away what the player already holds (goods, gold, an item). D-0406's rules bind it: no permanent loss beyond what the event names, nothing taken before the player can act (a bad gift-mirror is forecast in Coming up; no answer line, point 1503), and selling always works. The net rule then balances the two sides.

**Removed:** a finished relic as an event reward (the designer: "finished relic event remove."). A relic comes from an event only as a relic Unknown (row 20). Also removed: Prestige granted or taken (the designer: "prestige granting or reduction remove"), and Market prices ±x% for a week (the designer: "market price remove"), and a sale bonus ±x% on captives and relics sold (the designer: "sale price remove."), and an injury as a penalty (the designer: "injury remove"), and a free treatment or an injury healed (the designer: "free treatment remove"), and a purchase discount (the designer: "purchase discount remove"), a trait gained or lost (the designer: "trait gained/lost remove"), a building closed for a week (the designer: "building closed remove"), and the manpower limit ±1 for a week (the designer: "manpower limit remove").

**The list is open.** Whoever designs an event and comes up with a reward or penalty that is not on this list proposes adding it here first, with its value formula, before any event uses it (the designer: "pls add note to the every reward that if you come up with new stuffs you should propore seadding it").

V is in WP. Values at the four tier middles where the paper has the inputs. A penalty is the same entry, negative.

| # | Reward (or penalty) | Value V (WP) | T1 / T2 / T3 / T4 | Note |
|---|---|---|---|---|
| 1 | **Goods** (qty of one good) | qty × the good's value | — | **not for new events, if at all possible, gained or lost** (D-1103 point 3983); balance.json's values; a Windfall Cart is 1.5 × M today (3.1 / 9.8 / 20.6 / 43.9) |
| 2 | **Gold** g | g ÷ 10 | — | WP_TO_GOLD |
| 3 | **A building's output ±x%**, n weeks (multiplies the output after Effectiveness, at any building where people work: point 3985) | x × B × n | 1% of B: 0.02 / 0.05 / 0.12 / 0.37 | its own week for a building off the row |
| 4 | **A building's Effectiveness ±x points**, n weeks | B × x ÷ (1 + E) × n | +10 pts: 0.17 / 0.38 / 0.67 / 1.26 | E multiplies the base |
| 5 | **One unit's work ±x%**, n weeks | x × M × n (0 if it works no Job) | +10%: 0.21 / 0.65 / 1.37 / 2.93 | "+10% effectiveness by <merc>" |
| 6 | **A group's work ±x%** (everyone at one building, one race, the newcomers) | x × M × the units it touches | — | the cast can be one unit or many |
| 7 | **A need met free for a week** | N | 1.15 / 8.97 / 27.7 / 78.3 | today 1½★; by value a 4½★ (part 1) |
| 8 | **A need drained ×m (or eased ×m < 1)** | −(m − 1) × N | ×1.5: −0.58 / −4.5 / −13.9 / −39.2 | |
| 9 | **A good's use ±x%** (one item, not the whole need) | x × that item's week of goods | — | finer than a whole need |
| 10 | **The weekly quest's gold ±x%** | x × the quest's gold part | — | the gold half of R43's loot (the loot block's "Gold") |
| 11 | **The weekly quest's rewards ±x%** (loot budget) | x × the loot part | +10%: 0.26 / 2.5 / 8.6 / 40.1 | loot block, at Lv 3 / 9 / 14 / 19 |
| 12 | **All quests: foes +x% and rewards +x%** (Blood Moon: +40% both) | 0 answered; −Q if it keeps the squad home | — | R117; 2★ bad (D-1103 point 3974), a 5★ lasts 4 weeks |
| 13 | **All quests: the squad starts at half health, rewards +100%** (Dread Fog) | priced by its pay rise, as R117 | — | 2★ bad (point 3974), a 5★ lasts 4 weeks |
| 41 | **A land in danger: quests in one land, foes +25% and rewards +25%** | as row 12, for that land's cards | — | 2★ bad (point 3971); the board surely has a card there (point 1012) |
| 42 | **A land's good week: quests in one land, gold +40%** | x × the quest's gold part, if the squad goes there | — | 2★ good (point 3971); the board surely has a card there; 40% as every 2★ rise of a quest's gold (*Claude's;* it was 25% at 1½★). From point 3989: one event for each of the 14 kinds of land at 2★, 3★ and 4★, and so for row 41; the game names one of the 44 lands of that kind |
| 43 | **A faction's region: quests there give extra favour with that faction** | the extra favour ÷ 0.5, if the squad goes there | — | 2★, 3★, 4★ good, one for each of the 9 factions (point 3989); at least one card of the week is there, sure; the size is still to set |
| 44 | **All of the week's quests come from one faction** | 0 answered | — | 2★ good, one for each of the 9 factions (point 3989) |
| 14 | **A free Healing potion** at star s | its gold ÷ 10: 2 / 7.4 / 28 / 105 / 394 at 1-5★ | the tier's own star (mine: the star a down deals on the weekly quest): T1 1½★ 3.8 (35% of C), T2 3★ 28 (33%), T3 3½★ 54 (19%), T4 4½★ 204 (24%) | at the tier's top star a potion is a 5★ event; a common potion event gives a potion two or three stars below |
| 15 | **A free Skill XP item** | its R66 value (the easy reward at its level × the form's scale: Specific 3.39, Random 4.41, Generic 2.46) | from the loot tables | |
| 16 | **Raise / Add / Annul a skill, Reroll an attack, Attribute trade** | their R66 item value | from Lv 11 / 16 | permanent gains: allowed as gifts (like an Unknown) |
| 17 | **Skill XP straight to a unit** | XP ÷ 9.4 | — | the training row: 9.4 skill XP buy one point of a Trainer's week |
| 18 | **Merc XP straight to a unit** | XP ÷ 19.8 | — | the Pit row: 19.8 merc XP a point |
| 19 | **Lesson progress +1 week** *(v6: conversions take one week; see row 45)* | one Trainer-week = M | 2.05 / 6.54 / 13.7 / 29.3 | |
| 45 | **A former captive recovers sooner or later** (a merc or a thrall) | no worth worked out: a fixed number of weeks (D-1103 point 4108) | 1★ 4 weeks, 2★ 8 weeks | 1★ and 2★ only; twelve events: for a merc and for a thrall one good and one bad at each star, and at 1★ one more of each with another merc's trait (point 4118) |
| 46 | **A part of all the goods for one need** (the mercs' 7, the thralls' 3), bad | the goods' values together | 4★ half, 5★ 90% of what we hold (point 4131) | 4★ and 5★ only; 17 events, at least one a need (D-1103 points 4084, 4129) |
| 47 | **A part of all the goods made at one production building, which makes less too**, bad | the goods' values and the lost output together | 4★ half, and a quarter less for a week; 5★ 90%, and half as much for two weeks (point 4131) | 4★ and 5★ only; 52 events, at least one for each of the 16 buildings (points 4084, 4129) |
| 48 | **An injury** to one merc or thrall of the story, bad (D-1103 points 4317, 4318, 4319). The event says only who; **the engine picks its star** | −(its fee ÷ 10), as a down on a quest is priced | **the most expensive injury whose fee is at most the event's worth in gold** (its star's share of C × 10). *Lv 14, 2★: 6% × 283.5 × 10 = 170 gold: 2½★ (145). Lv 14, 3★: 340 gold: 3★ (280).* | **Only in events of 2★ and up** (the designer). By the engine's own sum the first fits at 2★ from Lv 7, 3★ from Lv 5, 4★ from Lv 3, 5★ from Lv 2 (then already 1½★); before that the event doesn't come *(Claude's)*. **Built:** the effect `{"t": "injury", "who": "A"}`, A or B, one an event (`HurtsThem`). Never to somebody who has three *(Claude's)* |
| 49 | **One injury healed**, of one merc or thrall at random, good (D-1103 point 4329; it takes back "free treatment remove" for this one event) | the injury's fee ÷ 10 | whatever the injury is worth | **3★, one event only** (the designer): e8295. The engine picks one of all the injuries our people have, each equally likely *(Claude's)*. It comes only when somebody is injured (trigger `injured`, *Claude's*). **Built** (`HealsSomebody`, `SomebodyIsHurt`) |
| 20 | **An Unknown** (recruit, captive, relic) at star s | its loot value (R67, R86: the hardest open difficulty's odds) | the events block has it | today's free-ticket rows |
| 22 | **A lootbox** at star s | its rung worth ÷ 10 (1★ 9 g … 5★ 2942 g) | — | the box rungs |
| 23 | **A recruit joins** (Refugees) | the recruit ticket's value at easy's odds × count | the events block prices Refugees | |
| 24 | **Favour ±f** with a faction (the designer: "and negative/positive faction as possible reward", point 1488) | **no method yet, Claude to propose**: a point of favour has no WP. The paper prices only a faction's deals a week (1.27 / 3.42 / 13.2 WP at Lv 11 / 16 / 21, R106) | flag | |
| 28 | **Upkeep or wages ±x%** | 0 on the table (the table ignores wages) | flag | the gold is real in play |
| 31 | **Theft of stock** (x% of one good) | −x × the good's stock × its value | — | a stock row: the walkthrough's piles |
| 32 | **Theft of gold** | −gold ÷ 10 | — | must keep D-0406's "never more than the player can act on" |
| 33 | **A captive escapes** | −its worth (captivePrice ÷ 10), lost only if its card is left or lost | — | only as today's escape threat: a quest card on the board to catch it back, recoverable (the designer: "captive escape should ONLy b the quest thing thats recoverable."); never a plain loss. The escape comes on the threats' own clock (D-1103 point 1790: at most one in 36 weeks, +12 for each Control building's upgrade, then 1 in 24 a week); the list's own four escape events cast a captive and are never dealt (point 1632) |
| 34 | **The captives in training gain or lose Obedience** | the Hall work it moves, in WP | 1★ or 2★ only (the designer): 2.6 / 5.1 at Lv 9 | into the Broker's Hall's queue, what is left over to the next captive; a loss stops at nothing (D-1103 point 1686). Thralls have no Obedience (D-1244) |
| 36 | **Morale moodlet ±** (to one, a pair, a group, all) | **0** | — | the designer's ruling |
| 37 | **Terror ±** (a thrall) | **0** | — | Morale's twin |
| 38 | **A relation step** (friend, rival, lovers; a wedding) | **0** | — | its moodlets are Morale |
| 40 | **An extra quest** (the quest board, the Contracts Office or the Broker's Hall) that surely brings one reward on top of its pay | the reward's own value; the quest pays for its own work | 2★ or 3★ only (the designer) | an ordinary quest beside the board's own places (D-1103 point 1686) |

D-0406's rules still bind the list: no permanent loss, nothing taken before the player can act, and selling always works. That keeps out rows 39, 32 beyond the gold the player holds, and any unwarned loss.

---

### Every trigger

**For the build, the parts of a trigger in the list (`when`):** each part has `t` (its kind) and `u` (A or B); all parts must be true. Two things to know (D-1103 points 4066, 4081): a part `any_of` holds a list `of`, and one of them is enough (a calm merc or an unruffled thrall); and a person with no `kind` part may be a merc or a thrall. Four of the epithet stories cannot be the player's own character: an event with `avatar_cards` (e5719) shows those when {A} is the avatar, instead of its `cards` (point 4084).

**How triggers combine.** Your rule: "pls note pairs etc should be more flxexible. eg traits doesnt have to be clashing. but ing eneral keep to MAX three required trigger. for example: a clumsy merc at kitchen is 2 triggers."

- **An event needs at most three triggers, in any mix.** Each one is a single condition from the lists below. "A Clumsy merc at the Kitchen" is 2: a body trait and a workplace.
- **Pairs and groups are free combinations, not fixed kinds.** Two units with any traits (alike, different or clashing), any backgrounds, any races, or a merc and a thrall: each unit's condition counts as one trigger. "A Kind merc and a Fearful thrall" is 2.
- **A trigger must be easy to fit (D-1103 point 1483).** The designer, 2026-12-13: "the "both on this weeks' quest" is really difficult, dont do that for triggers." / "the "at one building" also really difficult, so if too specific it wont trigger". A pair or group trigger reads what the units **are** (traits, backgrounds, races, a merc and a thrall, a relationship, kin), never where two of them happen to be: no "both at one building", no "both on this week's quest". One unit's own place stays a fine trigger ("a Clumsy merc at the Kitchen").
- **Relationships are triggers** (the designer: "relationship can also be trigger for events, eg father/son, good friends, rivals"): a pair's relation or kin is one trigger, often the best one, since the pair already shows it on their cards.
- **Fewer triggers make a common event, more make a rare one.** The chance that a company has a fit comes from the even-spread rule (one trait of 24, one race of 9, one building's share).

A good trigger is **visible**: the unit's card already shows it, a chip or a face. It also **explains itself**: one line says why it fired ("Brakka, a Cook, at the Kitchen"). Each one reads data the game has now.

#### A unit's own data

**Removed from the triggers:** gender and orientation (the designer: "gender/orientation remove from triggers"). Today's The Dread Hum (a mood event that touches one gender) goes with it, or touches a random half of the company instead. Also removed: injuries, laid up and resting as a Patient (the designer: "injuries remove"), and an epithet (the designer: "epithete remove").

| Trigger | The data (exact names, count) |
|---|---|
| **Background** (28) | Soldier, Farmer, Hunter, Thief, Sailor, Laborer, Thug, Bandit, Merchant, Entertainer, Cook, Mercenary, Monk, Priest, Apprentice, Smith, Physician, Scholar, Artisan, Officer, Knight, Noble, Assassin, Witch, Wizard, Freed Thrall, Shaman, Courtier |
| **Personality** (12 pairs, 24 traits) | Brave–Craven, Calm–Wrathful, Humble–Proud, Patient–Reckless, Gregarious–Quiet, Kind–Cruel, Stubborn–Fickle, Zealous–Cynical, Chaste–Lustful, Honest–Deceitful, Temperate–Greedy, Diligent–Lazy |
| **Body** | 5 axes (Strong–Weak, Tough–Frail, Nimble–Clumsy, Clever–Dim, Handsome–Ugly; Beautiful and Very Handsome/Beautiful/Ugly), Tall, Short, 8 body types for men (Hunk, Muscular, Beefy, Burly, Chubby, Lean, Slender, Mature) and 8 for women (Curvy, Slender, Voluptuous, Thick, Plump, Toned, Muscular, Mature; [body-types.md](body-types.md)), 2 marks (Sharp-eyed, Scarred) |
| **Mood trait** (4) | Depressive, Pessimist, Optimist, Sanguine |
| **Race** (9) | northerner, westerner, easterner, southerner, wolfkin, catfolk, elf, dragonkin, orc |
| **Archetype** (152) | the voice archetypes (sweetheart, gentle giant, workaholic, hot-blooded …) |
| **A thrall's disposition** | the 31 (points 4044, 4045) of [archetypes.md](archetypes.md): who they still are (Defiant, Docile, Protector, Snitch, Oathbound, Still in charge …) and what being held made of them (Content in slavery, Longing, Brainwashed by a spell, Violent …). A new one gets about four events; Protector, a common one, nine (points 3820, 3821) |
| **Level, stars, a skill's level** | "a 5★ smith", "the newest Lv 1", a skill at its cap |
| **Morale or Terror state** | high, held at its cap, a need unmet, a moodlet held (Raided, Homesick) |
| **Time in the company** | a newcomer (under 4 weeks), N weeks in, a year in (today's "A year with the company"), the only one of its race 12+ weeks in (Homesick today) |
| **A level-up, a first kill** | from the week's report |

#### Where it is

| Trigger | The data |
|---|---|
| **Workplace** | the building (48: production, Morale, Prestige, captive buildings) and its Job; its tier; a toggle on |
| **On the quest** | one unit in the squad (never two together, point 1483); the quest's region, biome, weather, faction; the outcome (won, lost, a down, a standout hit) |
| **Away** | on a Merc loan; in a lesson (trainee or Trainer) |
| **Idle** | no Job this week |
| **On vacation** | one unit in a place of the [Holiday Room](holiday-room.md), or two at the same time (D-1103 point 4164) |
| **Living** | its room (Dormitory, Prison cell), its room's Style matching its race |

#### Pairs and groups

| Trigger | The data |
|---|---|
| **Relationship** | friends (Friend, Good friend, Best friend), rivals (Rival, Nemesis), lovers, engaged, married, exes (D-1123); one trigger for the pair (point 1483: "good friends, rivals") |
| **Kin** | parent, child, sibling on the family tree (a father and son both in the company: the designer's "father/son"); off-screen kin (Letter from Home today) |
| **The same background or race** | two Soldiers, two elves, the only orcs |
| **Traits together** (alike, different or clashing) | opposite ends of one personality pair (Zealous with Cynical), or two hot ones (two Wrathful, two Proud) |
| **Merc and thrall** | a merc and a thrall in the company (Kind with Fearful, Cruel with Defiant, Freed Thrall with a Defiant thrall); not tied to one building (point 1483) |
| **A group** | everyone at a building, of a race, the squad, the newcomers |

#### The company

| Trigger | The data |
|---|---|
| **Buildings** | one stands, its tier, a toggle on, a building dark (Prestige short) |
| **We have at least one thrall** | needed by every event with an effect on thralls or with our thralls in its story (D-1103 point 2137); beside the three triggers, not one of them |
| **Stock** | a good running low or out, a big pile |
| **Needs** | a need met or short this week |
| **Prestige** | a standing reached, a rung paid, the grace pool used |
| **Gold** | rich, broke |
| **Calendar** | the season, winter, spring, the new year, a holiday (A Holy Day today) |
| **Region and world** | the fort's biome (13, and the Wasteland from pt 3181), one or a pair ("the fort's biome: forest or taiga"); a region's danger or boon; **the faction in whose region of the world map the fort stands** (point 3191). Nothing finer about the fort's surroundings: the game holds only its biome (point 1489, the designer: ""forest by the base" etc not good, its not usable. the only thing we have is fort biome. fort biome can be used instead. can also be (biome is either A or B) if needed.") |
| **Factions** | a faction's favour with the company, a standing, in debt; two factions' relation, each of the six shapes (War, Military alliance, Trade war, Trade alliance, Cold war, Intelligence alliance); a unit whose people's faction is in one (point 1488, the designer: "btw also add faction relationship as possible trigger too") |
| **Captives and thralls** | held, how many, a conversion running, an escape |
| **Somebody has retired** | at least one retired merc is kept in the [Mail Room](mail-room.md); the story calls them "a retired friend", never he or she, and never says what they do now, since their epilogue decides that (point 4164) |
| **A retired merc, by home** | a merc kept in the Mail Room whose epilogue gave them this home, one of the 43 of [epilogue.md](epilogue.md) (point 4199). One event a home, 1★ to 3★: {A} is that merc, by name, healthy and happy, and writes, visits, invites us or sends something. Never what their job is; the story must be possible for every job of that home. **Never purely bad (point 4217): a cost always comes with something good,** Morale up for example; so too every other event about a retired friend |
| **Chains** | an earlier event remembered in the chronicle (a feud that grows, a couple who marry) |

#### Life events, weddings among them

The relationships system (D-1123) already makes the milestones: engaged, the wedding's week, divorced, kin born into chains. They post as notices today ("the wedding the headline"). Under this design they are caused events, outside the roll, priced like the rest. A wedding is a Morale event (0 WP); a gift with it (the company's feast, a +x% week) is priced by part 2. They need their cast (the two units), their location (sprites on location, below) and their AI flavor line.

#### Weddings, pregnancy, birth and the child's return (v6, points 3998, 4001, 4007)

**The core document: [family.md](family.md).** QUEUED events, set off by the count of weeks, never by the roll: 81 for a pregnancy (father's people × mother's people), 18 for a birth, 9 for the first birthday (the child is sent to their own people's land), 18 for the return as a grown merc of 20; and 45 for a wedding (one a pair of peoples, four stories each), the mercs' and the player's alike. **Marriage is for mercs only, never a thrall.** **Kin never have romance: no event that makes lovers or needs a couple is cast with two people who are kin, and never with the avatar.**

---

### The moment of the week and presentation

**What replaces the moment of the week.** The designer: "moment can be removed then". The weekly pair moment (D-1123's interaction, one AI call a week) goes. Its job passes to the unit events:
- a pair interaction becomes a pair unit event, cast from the same chemistry and location rules, at its star;
- its relation step stays its effect (0 WP);
- its AI line comes on the event's own call as every list event's does (D-1103 point 1889; it rode the report's call before).

**Presentation.**
- **Every event shows a full GPT picture** (its banner card), with painted people acting the moment out. Unit events and life events like a wedding do too.
- **v6: the figures stand a little outside the picture, over its frame at the left and lower edge** (point 3441: "put slightly to the botom-elft, a bit outside of the event, so its clearer"), on the paper, its small news and the opened story alike.
- **Unit and life events add the cast in a corner.** The cast's real sprites stand on the picture's bottom left and play the moment: idle or work frames, a bubble each, a pose on the result. It reuses MomentScene's animation (web/MomentScene.tsx). A group event draws up to the corner's limit and names the rest.
  - **Event writer TODO ([FT-110](../future-todo.md#ft-110--event-writer-chooses-each-mercs-pose-for-the-event), pt 1803).** Choose a pose for each merc sprite that fits the incident and the merc’s part in it.
  - **No box.** The sprites stand straight on the painting (the designer: "the box is really ugly. can you try removing the box?").
  - **Outlined.** Each sprite has a light outline (the designer: "maybe just give the characters outline"), a soft shadow at its feet, and its name in white outlined text. A light outline read better than a dark one over the paintings' dark lower corners (E-0514).
  - **Animated bubbles** (the designer: "and animate their bubbles or something"). Each bubble types "…", pops in, bobs and fades before the next unit's.
  - The designer's correction (2026-12-13): "no thats not what i mean. what i meant is the PICTURE should be like the snowball fight ones, full picture. but just have the sprites also doing on bottom left or something. the mercless one isnt very good".
  - So the earlier plans are rejected: sprites in a bare room (MomentScene's room backdrop), and sprites standing in a people-free painted backdrop (E-0514 round 2).
- The fixed title and the effect chips are the facts. The AI writes one flavor line from a dealt pool per event key; with the AI off, the pool line shows.
- **These events are for v6 only; v5 keeps its old ones (point 2308). For Early Access each event has one picture, of a story with both men and women: all drawn, the final 360 locations and 36 enemies too; the rest after v6 is fully built** (points 2072, 2143, 2759; the list `table/art/drawn.json` in E-0553, the pictures in `/mnt/work/airaider-events/pics/`). In the end every story has its picture.
- **Four versions of every event picture** (the designer, 2026-12-13: "add note for events: have three versions for each. a male only, female only, and mixed genders. if units are not appropriate, just have three variations."; then: "i think you want four versions, since some are asymmetric (eg merc vs thrall). so male merc vs female thrall"):
  - **The four versions, by cast (points 1500, 1586, 1754, 1755, 3345; the one table to trust; the first word is the lead):**

    | Cast | 1: men only | 2: women only | 3: men × women | 4: women × men |
    |---|---|---|---|---|
    | Nobody named (a group, the squad, everyone) | all men | all women | mixed | mixed |
    | {A} alone | all men | all women | {A} a man, the rest mixed | {A} a woman, the rest mixed |
    | {A} and {B} (a pair, a merc and a thrall) | all men | all women | {A} a man, {B} a woman, the rest mixed | {A} a woman, {B} a man, the rest mixed |
    | Nobody in the picture at all | four plain variations | | | |

    **Background figures** follow the version: all men in 1, all women in 2, mixed in 3 and 4 (point 1755).
  - for a symmetric event (two friends, a feast) the two mixed pictures are simply two variations of the mixed scene;
  - a picture with no people in it gets **four plain variations** instead, picked by hash.
  - **The four are four different takes on the event, not one scene with the genders swapped** (the designer: "and do VARY them so its less boring, i.e., dont have them in the same "scenario" just different genders"): each version shows the moment its own way (another place in the scene, another moment of it, another framing or action), so the same event seen twice looks new. The picture prompt deals a different take for each version.
- **The art follows the merc art rules** (D-1103 point 1486, the designer: "for artwork, do follow guidelines from merc too. Eg we want the art to be beautiful, and MAY feature hot men/women as apporpriate. and most improtantly: VARIETY"): beautiful pictures; people drawn hot but SFW where the moment suits it (the unit art's appeal rules); and above all variety across events and versions: places, times of day, weather, framing, moods and peoples.
- **The art's tone: the AI's choice, story by story** (point 2072: "yes leave to ai to decie if they want hot or not"; no shares any more). The three tones come from point 1494 ( the designer on tab 7: "ok the hot take one is pretty good. i think you want to vary it then, some are hot take some not. pls decide which ones to make hot or not DEPENDING on the event. I think: 33% slice of life, 33% hot/sexy, 33% is middle ground."): each event carries an art mood, slice of life, middle or hot, picked by what its moment suits (a sweaty brawl or a bathhouse hot, a stray dog slice of life), about a third each over the list. **Vary the races** in every picture and across pictures (the designer: "also do vary the races involved in the iamges."): the painted people beyond the cast come from all nine peoples, never one look repeated. Orc women come up less often than the rest (the designer: "and give orc women lower piroity").
- **The event's cast picks the version; the game does it, never a writer's guess** (D-1103 point 1586, the designer: "for those without, it should randomly draw two mercs/thralls from the roster, and use the image based on the randomly drawn merc/thrall, e.g., male-male, male-female, female-male, and female-famele"; point 1755: "we already decided this. just trust the system"). Built in `events/list/fire.ts` `pickTake`:
  - {A} and {B}: their genders: man-man 1, woman-woman 2, man-woman 3, woman-man 4 (a wedding of a man and a woman shows 3 or 4 by who is {A});
  - {A} alone: the game draws one other unit of the company; the same gender as {A} shows {A}'s own-gender version (1 or 2), the other gender the mixed one with {A}'s gender (3 or 4);
  - nobody named: the game draws two units of the company, and their genders pick the version as for a pair;
  - nobody in the picture: one of the four plain variations by hash.
  - The picture is drawn to its cast's genders throughout, background figures included, so it never contradicts the sprites in its corner.
  - Mock: E-0514, tab 5 of the events artifact.

## Part 2: How events are made

The step-by-step way the event list, its picture concepts, its texts and its pictures are made, and how to add a new event or a whole new family later. The values, rewards and triggers are in [Part 1](#part-1-what-an-event-is); this part is the procedure and the writing rules. **The list being written now is made as in "How events are made now" and "The writing rules" below**; the sections after them are the first list's way (E-0516), kept as history. The designer asked for it (2026-12-13): "pls add the SOP / procedure / link to this artifact as well as guide on if later i have an idea for a new family / event idea you know how to generate everything, including how to conceptualize / generalize etc".

- **The first list's artifact** (every tab of its design): https://claude.ai/artifact/EDLhaFJEoCsA2x2Ky4Rm9a
- **The first list's work folder:** `experiments/E-0516-event-concepts-the-full-list-2-000-by-family-with-variations/` (on GitHub: https://github.com/dolphinigle/airaider/tree/main/experiments/E-0516-event-concepts-the-full-list-2-000-by-family-with-variations)
- **The rulings, in order:** D-1103 points 1481-1506 (the first list), 1640-1696 (the new list) (the decision log's running list); D-1261, D-1262.

### The small news (points 2002, 2005, 2006, 2009)

What surely follows from what the player did or the week brought: a building stands, two units fall in love, somebody comes home hurt. **A small line in the newspaper; a click opens its picture and text. No effect and no reward** ("its just for newspaper"), and never in the week's event slot. **Each has a rarity, and the paper puts the rarest on top.** All variations of a kind are seen before one comes twice. A thing gets variations by how often the player meets it; a rare one gets one. The rows, their numbers and rarities: `small.py` in E-0553. A wound's text never names the body part (one set a star tier, from 2★). **Last week's quest** is small news too: one text a location, over a random room background of that location, with the squad's sprites. **Side quests done** are small news: a loan, by its skill; goods delivered, by who made them; a captive handed over to a buyer (a plain sale is not). **A high rarity is for the rare and the actionable** (a raid about to land); what happens every week is 1★, last week's quest too, however hard it was.

**Its title says first what happened** (point 3439; the designer: "minor events title should be prefaced clearly with what it is, e.g., Cozy Common Room Built: A friend's mistake"): a few fixed words **in capitals, a unit's name too** (point 3468; the designer: "for example XXX JOINS instead dfo Xxx Joins"), a colon, then the story's own title: "FLOWER GARDEN BUILT: Roses for Potato Peels", "{A} AND {B} NOW RIVALS: Who Beat the Bandit Chief?", "FIRST MEDIUM QUEST WON: The Old Mercs Stood Up". The game makes the fixed words from the facts; the AI may only re-word what follows the colon. All of them: `heads.py` in E-0553, the field `head` in the final list.

**A new friendship or rivalry is no news** (point 3484; the designer: "the "x becomes friends" etc shouldnt be a news, its not important. the important ones area already minor events"). *Claude's reading:* the paper and the week's report tell neither; the `small.py` rows "friends, rivals" stay unused. Good friends, best friends, sworn enemies, love, weddings and break-ups keep their small news.

**A faction's envoy can be a man or a woman, so no event says which** (point 3495): every faction has two, and either may come. An envoy is "they" (point 3497), or is called by their job ("the trade captain") where "they" could mean somebody else. 80 stories changed (`envoys.py` in E-0553); other people of a faction keep their he and she. The rule: [factions](factions.artifact.html).

**Every important memory has one** (points 3432, 3433, 3436): a memory is important when it is Rare or up, or a first. The first 5★ captive sold through a captive request is one of them (point 3509, `first_sale.py`); that week it replaces the ordinary handover's news.

### A building's tier-up (points 3263, 3287, 3296, 3322, 3370, 3399, 3400, 3413)

**2★ minor news (small news above; 1★ until point 4817):** it stands in the newspaper's left column the week the building reaches tier 2, 3 or 4, and never takes the week's event slot. **Two events a tier-up, each with the usual four variants** (men only, women only, a man leads, a woman leads; points 3400, 3413). They fit any fort and give nothing; the land's story with its gift is out (point 3399). Every player sees these in every game, so no two of them, at any building, tell the same joke. In the final list: 318 events, 1,272 stories, `one.jsonl` row "A building reaches tier 2, 3 or 4", ids `n0161t2` and `n0161t2b` (`tiers4_in.py`), one picture an event, of a variant with men and women. The rooms are the accepted ones (E-0691 `layouts.txt`). Made by `tiers4.py` and `tiers8*.py` in E-0553.

### The year's first week has no events (v6, points 3419 to 3440)

**In the first week of spring nothing happens, and the paper is a special edition about the year before** (the designer: "the firts week of the year (first of spring) should NOT have events. instead, the newspaper is a special edition, and the main body is detailing the last years exploits"). The first one opens Year 2, since the game begins in the second week of spring.

- **It is the usual paper** (point 3425) with its week counter, week tiles, News, This Week and Coming Up; the year stands in the middle, where the week's event would, and READ MORE opens the year's own page. A merc comments on the year next to READ MORE (point 3444). Its banner, its soft yellow paper and its 45 adverts are its own (points 4814, 4820). The small news comes as always.
- **A MUST still comes** (point 3434): it takes the main story's place, and the year becomes a band under it. QUEUED waits a week, RANDOM is not rolled.
- **The year's page scrolls down through every week, with few and large things on a screen** (points 3440, 3445, 3446, 3463), **laid out like a newspaper** (points 3458, 3460): every article has its headline in print, never on its picture; what happened is the headline ("Mess Hall Built"), the story's title a lighter line under it.
  - **The stars alone decide how loud a story is,** the week's event and the small news alike, so breaking news is seen while scrolling (point 3467). A week goes from the most stars down; on a tie the week's event comes first.
    - **No event picture is ever cut** (points 4686, 4815): it keeps its 3:2 at every size.
    - **5★:** the picture is as high as the screen, whole, black at both sides, the headline in huge cream capitals on a black band from edge to edge, the story in two columns.
    - **4★:** the black band with a very large headline, the picture as large as fits whole on the screen, the story in two columns.
    - **3★:** large, heavy headline, in colour, with its story; alone beside its picture, or two side by side.
    - **1★ and 2★:** small, four in a row, picture and headline only, thin type (2★ bolder), the picture in brown ink like the paper's filler; its colours come back under the pointer and when opened.
  - **The quest is a story like them, by its difficulty** (easy 1, medium 2, hard 3, nightmare 4): the place, who went, against whom, Won or Lost, who was hurt, what it paid.
  - **At the foot the small personal news** (points 3446, 3482, 3486, 3489), what is no small news event: a bordered box a kind of news, its word on a carved ribbon over the border's top line with a small emblem on it (a bandage, a sprig, a laurel, a book, a scroll, a barrel, a cart); in it the people's sprites in colour, several side by side, one fact under each. INJURED and HEALED: the injury's stars; LEVEL UP: the skill's icon and its new level; LEARNED: the skill's icon, never its name; HIRED (lent out) and SOLD: the gold; MADE THRALL: the icon of what the thrall is good at. A click on a small story above opens it large.
    **The small news box** (points 3486, 3489, 3492), one recipe for every kind, so more can be added:
    1. **A word** on the ribbon: one or two short words, at most eleven letters.
    2. **An emblem** above it: one small drawing in the ribbon's hand, known at once at 60 px.
    3. **What the news is about**, large (point 3496): a person, as their sprite in the pose that shows the news (hurt, cheering, standing), or the thing itself, as a new relic.
    4. **One fact** under each: an icon, or stars, or a number, or an icon with one of them. Never a sentence, never a name spelled out.

    | Word | Emblem | Pose | Fact |
    |---|---|---|---|
    | INJURED | bandage | hurt | the injury's stars |
    | HEALED | sprig | cheering | the injury's stars |
    | LEVEL UP | laurel | cheering | the skill's icon, its new level |
    | STAR UP | star | cheering | the skill's icon, its new stars as "4★" |
    | LEARNED | open book | standing | the new skill's icon |
    | HIRED | scroll | standing | the gold earned, lent out on a side quest |
    | MADE THRALL | barrel | standing | the icon of their best skill |
    | SOLD | cart | no person: the cart | the gold for the goods |
    | *Ready, not used yet:* NEW TRAIT, NEW RELIC, FREED | masks, ring, broken chain | | the merc, the trait's icon; the relic itself, its stars; the freed one, their best skill's icon |

    - *Claude's:* **What gets a box:** one person changed, and no event of its own tells it. A thing with a story is small news or an event, never both.
    - *Claude's:* **One box a kind a week,** in the table's order. More than eight people in one: seven and "+5". Boxes that do not fit on one line go on to the next.
    - **To add a kind:** one line in the table `KIND` of the mock (E-0722 `mock/year/game.js`), one emblem (its prompt: `prompts/ribbon-pieces-2.txt`), one row here.
  - **It opens with the year's name, six numbers and the people of the year** (point 3478): their sprites large, each in a carved woodcut frame of the award's own (points 3482, 3549) with a comment in a bubble, the title and the statistic under it. **Eight awards, the full list** (points 3544, 3549, accepted 3552); each goes to whoever has the most:

    | Award | The most | Only if |
    |---|---|---|
    | Best Fighter | damage dealt | |
    | Best Worker | work done (total WP), in any building; mercs | |
    | Best Thrall | work done, the same way; thralls | there is a thrall |
    | Toughest | damage taken | |
    | Quick Thinker | skill checks passed | |
    | Rising Star | XP gained, all skills together | |
    | Most Hurt | injuries | somebody was injured |
    | Best Loaner | gold from being lent out | *Claude's:* somebody was lent out |

    *Claude's:* they stand in this order, four a row; an award nobody earned is left out and the rest move up; the first four that are given also stand on the front page.
  - **The week's name stands in a woodcut of its season** (point 3474): blossoms, wheat, grapes, snowy branches.
- **The same page is the company's chronicle** (points 3447, 3464): there is no other company history. A switch turns to every past year. It is opened from the old papers, where the Year in Review hangs once its year is over; while a year runs nothing hangs there (points 3512, 3523, 3540; [concept-art.md](concept-art.md) "Reading old papers").
- The pictures and the working page: [concept-art.md](concept-art.md) section 5, [E-0722](../../experiments/E-0722-the-special-edition-for-v6-the-paper-of-the-year-s-first-wee/README.md).

### No events that teach the game (point 3186)

**Tutorial events are deprecated: the goals teach the game** ([goals.md](goals.md); the designer, 2026-12-28: "tutorial events are deprecated in favor of goals"). Write none. The first autumn's own event (point 2012) is dropped with them: the goal "The first winter" opens in the first autumn instead and explains winter. An event still says in its own words what has just happened to the player (a raid, a debt), as any event does.

### How events are made now (E-0553)

**A dragon man's body is scaled, the chest too; never human skin, and never belly plates** (D-1103 points 4625, 4626). No finished picture is drawn again for this without the designer's word.

**One picture belongs to one event, never to two** (D-1103 point 2877; the designer: "we NEVER use one image for two events"). When an event is needed for the other kind of unit (a merc's for a thrall, or the other way), write a new event: other stories, its own picture.

**A building's name in an event is a slot** (D-1103 point 2468): `{arena}` shows the first name (Arena) at tiers 1 to 3 and the second (Colosseum) from tier 4; `{beast pens|are|is}` is a word that changes with the name. So every sentence must read right with both, and no story leans on how the room looks at one level. Form and list: E-0553 README, "The buildings' names in the stories".

**Phase 1 is finished (2026-12-23, D-1103 point 2069):** every event has its text, 23,678 stories, in `experiments/E-0553-*/table/final/` (`four.jsonl`, `one.jsonl`, `fame.jsonl`). The art prompts are next.

**The pipeline from point 1750 on (the designer: "you should start with event concepts ONLY. once we have that table fixed THEN..."; replaces the one-pass deal-and-write below).** Each phase reads only the phase before it, and each runs: a pilot of the real script, my own read and statistics, the designer's OK, then the bulk (point 1742).
1. **The event table** (written from scratch by the writer; nothing dealt, the old events not carried over): ID, star, good or bad, triggers (at most three, from "Every trigger"), cast (merc or thrall roles), effects (reward rows summed to the star), the event's general line (what the in-game AI is given), and **four variations**, each with its who (the four versions above), title and card text (the text shown with the AI off, and retold by the AI when on). No family, no event name, no place, mood or picture. With statistics (stars, good share, trigger kinds, no-trigger share, effects, repeated incidents, the reader's fails). The designer fixes it.
2. **The art director table** (point 2072; `art_lean.py`): one AI (Opus medium) plans about 100 pictures side by side, told to vary them across the table, and fills in only what the story leaves open: the place in a few plain words (point 1759), the main one to three people (who, people, sex by the version, build; orc women at half), the tone, a word or two of mood, the hour and weather, a view of a few words. **Never clothes, pose or face a person: the image model reads the story itself, and detailed orders make it misdraw** ("Nobody Could Find a Ladder").
3. **The pictures:** code makes each prompt from the card's title and text plus the art row's plain place, people, mood, hour and view and one general line on the people: dressed for who they are, the work and the weather; nobody, a few or a crowd behind them, as the row says ([art.md](art.md#people-in-any-picture)); only adults, in the background too (the picture pilot's way C with a place, points 1759, 1762 and 2072: the designer "C with location is best"; no written moment); a pilot of about ten checked by Haiku; the bulk on Codex with no Haiku (the designer: "just dont haiku when we generate the thousands of images later").
4. **Into the game:** events-list data, the new triggers, the pictures.

#### Phase 1 in detail: the event table (points 1750-1770)

**FT-110:** the writer's half is a rule now ("sprites" in the row below); the game still has to play them. See [the task](../future-todo.md#ft-110--event-writer-chooses-each-mercs-pose-for-the-event) before the next writer pass.

`table.py` in the work folder runs it, and `BRIEF-TABLE.md` is the writer's brief. The brief is built from this page and [prompts.md](prompts.md): it takes "Good and bad sides", "Many small 1★ events", "Growing and flat effects", the "How many events" notes, "Every reward and penalty" and "Every trigger" from this page, and "The core tenet", "What good writing is" and "Writing events" from prompts.md. When a rule here changes, change the brief with it.

**One row of the table:** slot, star, side (good or bad), triggers, needs (the triggers in plain words, as the card says why it came), cast, roles, effects, the general line, and four variations. Each variation has its incident (five to ten words, for the writer's planning), title, text, **concept** and **sprites** (point 1994; the designer: "for each evnet, the table should generate the concept, and if units are involved, what sprite to use (eg leisure? walking? etc)"):
- **Since point 2062 the concept is not written with the event but in the art pass** (phase 2), with the mood word; title, text and sprites are what a story holds in the table.
- **concept:** the event in one plain sentence of 10 to 20 words, as an art director needs it: who does what, where, and the one thing to see. The art row of phase 2 (place, people, mood, hour, view) grows from it.
- **sprites:** for each unit of ours in the story, the one sprite that shows what they do or feel: `{A}`, `{B}`, or `all` where the text names nobody but our people are in it; none where they are not. Two units in one event usually need two different ones. The eleven there are (for v6, points 2043, 2045 and 2054: talk and sad are new, serious became angry, hurt became surprised; v5 keeps its old frames): `idle` (stands, looks on, listens), `talk` (mid-sentence, one hand out: tells, asks, bargains, orders), `walk`, `work` (their own trade), `leisure` (their off-duty pleasure), `rest` (sits, lies, dozes; also ill, wounded or worn out), `sad` (head and shoulders down), `celebrate` (cheers), `attack` (strikes), `angry` (quarrels, threatens, glares), `surprised` (jumps back: startled, frightened, or hit right now; torn clothes, point 2045).

**The rules the writer follows:**
- **One event is one cause and one effect.** Its four variations are four different incidents with that cause and effect. Another prop is not another incident: a taken bread, a taken blanket and taken boots are one incident. The writer names each variation's incident first.
- **The idea first** (point 1933): the writer thinks of a moment worth seeing between these people, then reads off its star, side, triggers, effects and, last, its atmosphere. Nothing is dealt; the mix below is a guide.
- **The writing guide comes first, every time:** [prompts.md](prompts.md) Part 1, "The core tenet", "What good writing is" and "Writing events" (makes sense, the personality clear and never a skill, rewards varied, and the agreed events as the bar). It is the only copy of those rules; `guide.py` puts it whole into every writer's prompt and `llm.py` refuses a writer without it (point 1947).
- **The feel is a classic fantasy RPG** (point 1936).
- **Ideas are planned from seeds, a whole table at a time** (point 1936): a seed says where to look ("a patient merc", "a kind merc and a cruel merc") and nothing more; one writer sees the whole table of a group, so no moment repeats; a seed that only gives something bent gets fewer events. Personalities: two 1★ events each, one good and one bad (point 1940), with a bigger one where the idea is good; then the opposite pairs; then two different personalities. The designer reads the ideas before the cards are written.
- **A 1★ event is a slice of life, and slice of life means low stakes, not warm** (points 1723, 1724, 1782, 1933): an everyday thing of the fort with nothing at stake and nothing to solve, in any mood. Two friends watch the sunset from the wall; a cruel merc finds one spot on a saddle that a stubborn thrall has polished. Thralls' ordinary days may be hard or not; a dark one keeps to the limits in [prompts.md](prompts.md), "Writing events", rule 7 (point 4058). About two in three are a little everyday story, one in three a moment with no story. No closing moral; never a fight, a theft, a rescue, an escape or a scare from outside. The designer: "slice of life means LOW STAKES / it doesnt mean always warm etc"; "eh little story is kinda better"; "just some should just be "no story" story".
- **The effect's size follows from the story.** What happened must plainly bring or cost that much, that week: a week of lost sleep halves a week's work; one roll in the snow does not.
- **Triggers:** zero to three, each a row of "Every trigger", with the game's own names (backgrounds, personalities, races, mood traits, buildings, biomes, factions as `{faction}` and `{other}`). Each category keeps to its own kind of trigger.
- **Effects:** one or two rows of the reward list, together worth the star as a share of the company's week: 1★ up to 4.5% (aim 3%), 2★ 4-8.5% (6%), 3★ 8.5-17% (12%), 4★ 17-35% (25%), 5★ 35-70% (50%). The rows are sized by "The row values used throughout". Row 34 is 1-2★ only, and row 40 is 2-3★ only.
- **Cast:** `A`, `A+B`, `nobody named` or `nobody in the picture`. The four variations follow the four versions table above, in its order, and {A} and {B} take the he or she of their version. Everyone else is named by what they are (the guards, the cook, two buyers), never by gender. Everyone is an adult: no children in any text. `roles` says who {A} and {B} can be: merc or thrall, merc, thrall, or free merc. **The one exception: the family events** ([family.md](family.md); point 4017), where a birth and a first birthday have a baby, wrapped up in somebody's arms.
- **The general line:** one plain line of 6-18 words, true of all four variations. The in-game AI is given it to retell.
- **Card text:** titles two to five words, unique in the whole table; text 15-40 words; no numbers in figures; no game terms (Morale, Terror, XP and the like).
- **Tone is the writer's own,** varied across the batch. Only the slots are dealt: never a place, plot kind or tone (point 1742).

**The run:**
1. **Room:** each category has room for so many events of each star; the writer picks each event's star and side from its idea. The 13 categories are: no trigger, a job, the quest, a unit's own trait, a people, a need item or toggle, a pair, a merc and a thrall, the thralls, the company, the captives, factions, and the rare big ones. The plan puts the good side near 60% of the value. **The writer gives the star after the idea, by "What the stars mean" in [prompts.md](prompts.md)** (point 2029; the designer: "in general if there are a choice you should let the writer decide. and the principle should be given to them"); it is dealt only where the game fixes it (a building's days, a step, a raid). The numbers of each star are a guide: a category with no natural 5★ has none.
2. **Write:** Opus at medium effort, four slots a call. Each call sees the events already written in its category (triggers and general line) and must write other incidents.
3. **Check (code):** every rule above that a script can see. Examples: trigger kinds and values, the effect rows and their worth against the star, word counts, {A} and {B} against the cast, the genders of variations 1 and 2, children, game terms, repeated titles.
4. **Read:** a zero-context reader (Opus at low effort) plays someone who sees only one card. It fails a card when it is not plain from the card:
   - what happened;
   - why the "needs" brought it;
   - why the effect follows, and why it is that big.

   It also fails a card that brings in a thing from nowhere, has a step with no cause, is absurd rather than funny, gets its interest from a prop rather than the people, or has a sentence that must be read twice. For each event it also says whether the four variations are four different incidents.
5. **Fix:** an event with a code fault, a failed card or four tellings of one incident goes back to the writer with the reasons, text only. At most three passes. After the third, the best of the event's versions (the fewest problems) stays (point 1770; the designer: "for the 7% just do 2nd pass, 3 passes at most. if after 3 pass no go just take the best among the three").
6. **Statistics:** stars, good share of value, triggers per event and their kinds, casts, effect rows, Morale-only events, text lengths, repeated title words, story words and openings.

No picture is looked at in this phase. The bulk's pictures (phase 3) are never checked one by one.

**The pilots:**
- **Pilot 1:** 39 events.
- **Pilot 2:** 39 events, with the brief fixed after pilot 1.
- **Pictures:** five cards drawn, which the designer called "all excellent!" (point 1765).
- **The 1★ pilot** (point 1782): 52 light events, 1 card of 208 still failing after the fix passes; six drawn with the prompts aligned to [art.md](art.md): its style file, the E-0585 event frame, beastfolk in words, at most three people.
- **Pilot 3:** 104 events, written in batches with the earlier events shown. One fix pass took the failed cards from 12.5% to 7%. The designer: "ok i think its fine". Then the bulk.


#### The mix: how many of what, a guide (point 1933)

Claude's numbers, asked for by the designer: "whats your propose fraction of event atmosphere / types? ... how many events to make for each star, whats the distribution you aim". They replace the older targets in "How many events".

**Atmosphere** is what a player feels reading the event; each event has one main one. The first draft had ten made-up moods; the designer: "its missing so many atmosphere, like cool, etc. can you get a good resource for this?" So the list is built from:
- the [NoveList Guide to Story Elements](https://about.ebsco.com/sites/g/files/nabnos191/files/acquiadam-assets/NoveList-Guide-to-Story-Elements.pdf), the moods librarians tag stories with (capitalised in "Drawn from"; left out: nonfiction terms, and those our rules exclude, like Gross, Gruesome and Explicit);
- the [27 emotions](https://news.berkeley.edu/2017/09/06/27-emotions/) of the Berkeley study (lower case);
- our own twelve tones (point 1651): funny, warm, proud, cool, tense, eerie, menacing, fierce, strange, tender, rowdy, hopeful.

The 24 atmospheres and the aims are Claude's. They live in E-0553 `mix.py`.

| Family | Atmosphere | What it feels like | 1★ | 2★ | 3★ | 4★ | 5★ | Events | Drawn from | 2-5★ kept / aim |
|---|---|---|---|---|---|---|---|---|---|---|
| Warm | Cosy | homely comfort: food, warmth, rest, company | 14% | 5% | 2% | 2% | 0% | 346 | Homespun, Feel-good | 34 / 66 |
| Warm | Tender | kindness that touches you | 7% | 5% | 4% | 4% | 3% | 228 | Heartwarming, Moving | 43 / 88 |
| Warm | Cute | sweet and adorable | 6% | 4% | 2% | 1% | 0% | 173 | Sweet | 5 / 53 |
| Warm | Hopeful | things are looking up; relief | 5% | 4% | 4% | 4% | 4% | 180 | Hopeful, Upbeat; relief | 46 / 80 |
| Fun | Funny | laugh out loud: mishaps, silliness | 7% | 11% | 6% | 3% | 2% | 293 | Funny, Silly; awkwardness | 141 / 153 |
| Fun | Wry | dry wit, irony, a smirk | 3% | 10% | 9% | 4% | 2% | 221 | Sardonic, Darkly humorous | 151 / 161 |
| Fun | Rowdy | loud high spirits: songs, contests, feasts | 7% | 5% | 4% | 4% | 2% | 226 | Noisy; joy; ours (rowdy) | 38 / 86 |
| Fun | Whimsical | odd, playful, charming | 4% | 4% | 3% | 2% | 1% | 143 | Whimsical, Offbeat | 29 / 63 |
| Quiet | Calm | peaceful, unhurried | 7% | 3% | 1% | 1% | 1% | 180 | Quiet; calmness | 24 / 40 |
| Quiet | Nostalgic | memories, home, the past | 4% | 2% | 2% | 1% | 1% | 115 | Nostalgic, Reflective | 16 / 35 |
| Quiet | Beautiful | a sight that stops you: sky, snow, light | 8% | 3% | 3% | 3% | 3% | 220 | Atmospheric; aesthetic appreciation | 2 / 60 |
| Heat | Romantic | love and courting | 4% | 4% | 4% | 3% | 3% | 155 | Romantic | 10 / 75 |
| Heat | Hot | sexy, flirty, charged; safe for work | 4% | 5% | 5% | 4% | 4% | 175 | Steamy, Mildly sensuous (kept safe for work) | 9 / 95 |
| Heat | Juicy | gossip, scandal, jealousy, drama | 2% | 4% | 4% | 3% | 2% | 113 | Gossipy, High-drama | 42 / 73 |
| Glory | Cool | badass: skill, style, swagger | 5% | 7% | 9% | 11% | 12% | 272 | ours (cool); admiration | 103 / 172 |
| Glory | Proud | good work rewarded, honour earned | 4% | 6% | 6% | 8% | 8% | 210 | ours (proud); satisfaction | 81 / 130 |
| Glory | Epic | huge, larger than life, awe | 0% | 1% | 5% | 11% | 17% | 102 | Dramatic; awe | 19 / 102 |
| Danger | Tense | suspense: will it go wrong? | 0% | 4% | 6% | 6% | 7% | 102 | Suspenseful; anxiety | 53 / 102 |
| Danger | Fierce | fights, rage, raw action | 0% | 4% | 6% | 7% | 7% | 105 | ours (fierce); anger, excitement | 32 / 105 |
| Danger | Menacing | a threat, dread, intimidation | 3% | 2% | 4% | 5% | 7% | 129 | Menacing; fear | 32 / 69 |
| Strange | Mysterious | secrets, magic, the unexplained | 1% | 2% | 3% | 4% | 5% | 77 | Mystical; interest, entrancement | 34 / 57 |
| Strange | Eerie | creepy, haunting | 0% | 1% | 2% | 3% | 3% | 35 | Creepy, Haunting | 6 / 35 |
| Dark | Bittersweet | sad, wistful, loss with some beauty | 1% | 2% | 3% | 3% | 3% | 70 | Bittersweet, Melancholy, Sad | 25 / 50 |
| Dark | Grim | harsh, cruel, bleak | 4% | 2% | 3% | 3% | 3% | 130 | Bleak, Disturbing | 43 / 50 |

The last column counts the 1,018 finished 2-5★ events, tagged by Opus at low effort (`atmosphere.py`), against the 2,000 wanted. Almost none are beautiful, cute, hot, romantic or eerie, and wry is nearly full, so the 982 still to write lean that way.

**What sets it off,** in events:

| What sets it off | 1★ | 2★ | 3★ | 4★ | 5★ | Total |
|---|---|---|---|---|---|---|
| No trigger: anyone, any week | 490 | 180 | 80 | 30 | 10 | 790 |
| A job | 200 | 110 | 70 | 25 | 5 | 410 |
| On a quest | 120 | 110 | 80 | 40 | 10 | 360 |
| A merc's own trait | 250 | 120 | 55 | 20 | 5 | 450 |
| A people (race) | 100 | 40 | 10 | 0 | 0 | 150 |
| A need item or toggle | 200 | 50 | 0 | 0 | 0 | 250 |
| Two people | 180 | 80 | 30 | 10 | 0 | 300 |
| A merc and a thrall | 140 | 70 | 30 | 10 | 0 | 250 |
| The thralls | 150 | 70 | 25 | 5 | 0 | 250 |
| The whole company | 80 | 70 | 50 | 35 | 15 | 250 |
| Captives | 60 | 60 | 30 | 0 | 0 | 150 |
| Factions | 30 | 40 | 40 | 25 | 15 | 150 |
| Rare big ones | 0 | 0 | 0 | 100 | 140 | 240 |
| Total | 2,000 | 1,000 | 500 | 300 | 200 | 4,000 |

**The other aims:**
- **Sides:** 60% good, 40% bad, at every star.
- **1★:** all slice of life, in any mood; about two in three a little everyday story, one in three a moment with no story (point 1782).
- **Who is in it:** about half one named person, a quarter two, a quarter nobody named.
- **Triggers:** about one event in five has none, and at most one in ten has three.

**The mix is a guide, never a quota** (point 1933; the designer: "Just make sure events are not forced. i.e., ideally we want to start with the EVENT IDEA first, then it naturally maps to an atmosphere, to how it is triggerered, reward, etc. so this table is just a GUIDE"). The writer sees what the table has plenty of and what is rare, which widens where it looks; it drops an idea it would have to bend. It names the star, side and atmosphere after the event is written, and code counts. An aim that is missed is reported, not forced.

**The variety checks,** by category while writing and over the whole table at the end: atmosphere, side, cast, triggers and effects against these aims; repeated ideas within a category; four different incidents in each event; repeated titles, title words, story words and openings.

#### The one-pass way (points 1651-1737; replaced by the pipeline above from point 1750, kept as history)

The second list, written from scratch (the designer, D-1103 point 1651: "just draft the list of alle vents from scratch again, and make them vary by tone, location, everything that was already varied"). It replaces the first list's concepts and takes (E-0516, the sections after "The writing rules", kept as history). The work folder is `experiments/E-0553-the-event-list-from-scratch-4-000-events-dealt-by-place-tone/`; its README has the commands and the state. The writers' own text is its `BRIEF.md` and `BRIEF-WRITE.md`; this page holds the rules, and the briefs say them to the writer.

**The designer's six steps (point 1652),** in order; none starts before the one above is done, and steps 3 and 5 wait for the designer's OK:

1. The pictures already drawn stay as placeholders.
2. Draft the new events, doubling the list (about 1,893 new), so a playthrough rarely shows one twice; the 2,107 live old events are written again too (point 1677), keeping their trigger, effect, star and cast roles.
3. A pilot with pictures and stories, as an artifact, until the designer's OK. **Done (point 1675).**
4. The writing: four tellings an event (all men, all women, a man first, a woman first), each its own place, tone and kind of moment, as if four different events with one effect.
5. The variety checks, then a table with samples for the designer.
6. Only then the pictures, on the Codex subscription only (point 1653: never the Batch or direct API).

**The pipeline:**

| Step | What happens | Tool |
|---|---|---|
| Deal | each telling gets who (genders), place, tone (12, even), kind (26, plus `a slice of life` for the 1★ events: all of the old ones', 60% of the new ones' gentle tellings, point 1723), light (12), frame (10), cast size, and each person's race and build; the races even, orc women at half (point 1655). A building place only where the trigger names the building (point 1688) | `deal.py`, `deal_old.py`, `deal_hall.py`, `deal_gifts.py`, `deal_factions.py`; `fix_places.py` moves a telling whose place breaks the rule |
| Write | an Opus writer, a dozen events a call: for each telling a title, a text, a picture scene, the faces, `free` | `write.py run N` (the claude CLI on the subscription) |
| Check | every rule a script can see (lengths, slots, game terms, races in the scene, places, captives) | `check.py`'s `faults()` |
| Read | a zero-context Opus reader sees each telling as the card (trigger, title, text, effect chip) and names the ones a player would not understand (point 1690) | `reader.py` |
| Mend | faulty events go back to the writer once, with their faults | `write.py` |
| Variety | the whole set counted for sameness: places, tones, kinds, lights, frames, materials, faces, smiles, races, effect rows, title and story words, openings | `python3 check.py written/*.jsonl` |
| Pictures | the scene, the people line, the mood line and the illustration style line; nothing attached | `prompts.py`, `draw.sh ID-TELLING` (Codex) |

**What the list holds:**
- **Size:** about 2,000 / 1,000 / 500 / 300 / 200 at 1-5★.
- **Conditions (point 1642):** a good chunk have no trigger at all (the people it names are any merc or thrall); most of the rest have one easy condition (any merc, a season, a common building), so more of them fit any company in a week.
- **Sources (point 1643):** 3-10 events a job (somebody works it); 2-3 a kind of quest place, for one or two of the squad that went there. The condition is specific, and normal play surely meets it.
- **A people and the world (point 1725):** 81 events, mostly 1★ slices of life: one of the nine peoples with a season, a land or a shared building, told as only that people would live it (the dragonkin at the kitchen fire in winter).
- **A need item or a toggle (point 1727):** 199 1★ slices of life, one for each need item (the mercs' and the thralls') and each building toggle, coming while it is served or on: the hot bath on the first cold evening, the Reading Room. Into the game: a trigger on a served need item and on a toggle that is on.
- **How the writers are prompted (points 1729-1737):** sensible first, interesting from who they are, the trigger said in words, nothing forced in, a short one-action scene: [prompts.md](prompts.md).
- **The Broker's Hall (points 1685, 1686):** 87 events: 10 for the Handler's job; 14 for captives in training, 1★ and 2★ only (seven each; reward row 34); 63 extra quests, 2★ and 3★, two a board (the quest board, the Broker's Hall, the Contracts Office) and reward kind, favour three (reward row 40: one extra quest whose pay surely brings that reward). No auction week.
- **One of each (point 1656):** 280 more, one telling each: every race and gender as a merc and as a captive, every relic subtype, at 2-5★; a star's 70 share 10% of its good weeks (`BRIEF-GIFTS.md`).
- **Factions' first times (point 1657):** 90 queued events, 225 stories (`BRIEF-FACTIONS.md`, `events/firsts.ts`), to `data/faction-events.json`.
- **Places (points 1645-1648):** a written list of more than 100 (579 now, `places.jsonl`), each with its own materials (tile, brick, plaster, copper, cloth, stone; never wood by default), each used a capped number of times. Inside the fort is fine when the places differ wildly. Sources: the quest locations (`engine/data/locations.json`) and the buildings' named stages (`engine/data/names.ts`).

### The writing rules

Moved into the core prompt document: [prompts.md, "Writing events"](prompts.md#writing-events), with what makes writing good and how a prompt is built and checked (D-1103 point 1737). The writers' own wording is in E-0553 `BRIEF.md` and `BRIEF-WRITE.md`.

The picture's own rules (the finish, people, content) are in [art.md](art.md) and [scene-art.md](scene-art.md).

### The pipeline at a glance (the first list, E-0516)

| Step | What it makes | Tool (in the work folder) | Who | Status |
|---|---|---|---|---|
| 1. Concepts | one record an event: family, star, side, triggers, cast, effects, the moment, picture tone, rungs and mirror | `BRIEF.md` + a part's lines in `PARTS.md`, an Opus writer a part; `check.py` | writer agents, Claude checks | done: 2,159 (tab 10) |
| 2. Picture concepts | four takes an event: genders, beat, framing, light, place, each figure's people, body, archetype, expression, pose | `deal.py` (deals), `BRIEF-TAKES.md` (writers), `check_takes.py` | a script deals, writer agents write | sample done (tab 12) |
| 3. Derive | an event's AI description; four offline titles and lines, one a picture; the four picture prompts | `pics/prompts.py` is the picture-prompt start; the texts' brief is still to write | Claude + writer agents | to build |
| 4. Pictures | four pictures an event, 1536x1024 | `pics/draw.sh` (one picture through Codex on the ChatGPT plan); E-0450's launcher for a long run | script | sample (tab 12) |
| 5. Show | the artifact's tabs | `build10.py` (the concepts), `build12.py` (the picture concepts), E-0517 `build11.py` (pictures) | Claude | as needed |
| 6. Engine | the event data the game reads, the director's roll, the banner | not built (D-1261) | Claude | to build |

Every step ends with its checker passing and the designer reading a sample.

### Step 1: the concept (what one event is) (the first list, E-0516)

A concept is the facts of an event and its moment in plain words. Nothing else is written for the list (point 1502); pictures and texts come from it.

| Field | What it holds | The rule |
|---|---|---|
| `id` | family code and a number (`PR-085`) | unique |
| `family` | one of the 11 families (below) | |
| `star` | 1-5, from the value of its effects | 3 / 6 / 12 / 25 / 50% of the company's week (event-design "The values") |
| `side` | good or bad | about 60% of the value good |
| `guaranteed` | null, or its cause ("the week after the Warehouse opens") | very few: key milestones only (point 1503) |
| `triggers` | at most three conditions, each read from game data | event-design "Every trigger"; never two units in one place (point 1483); the fort's biome, one or a pair (point 1489); a quest's difficulty and outcome only |
| `cast` | none, everyone, a group, {A}, or {A} and {B} | |
| `effects` | one or more rows of the reward list, summed to the star | event-design "Every reward and penalty"; a reward through its own story, never a supply drop (point 1485); no answer line (point 1503) |
| `moment` | 1-3 plain sentences: what happens, why, how it leads to the effects | the plain voice (prompts.md: "who says that?") |
| `picture` | slice, middle or hot | about a third each (point 1494); a thrall may be hot, never sexual (point 1683); the three tones below |
| `variant_of`, `variant` | the parent's id; trigger, rung or mirror | a variation is a full concept, its moment rewritten for its case |

**The three picture tones** (Claude's lines, after the designer's "whats the difference between slice and middle? i cant tell?"; until then slice and middle shared one prompt line):

| Tone | The people | Clothes and skin | The feel |
|---|---|---|---|
| Slice of life | ordinary, everyday faces and builds, not glamorised | plain work clothes, aprons, cloaks; nothing revealing | cosy, homely or funny |
| Middle | hot people in an ordinary moment (the designer: "middle should be subtle but still hot, e.g., short sleeves, miniskirts, things linke that"; "middle is basically, hot people but ordinary slice of life situations") | flattering everyday outfits: short sleeves, miniskirts, shorts, fitted tops, open collars; no bare chests, no deep cleavage | an everyday slice of life scene |
| Hot | hot people in a hot moment, like a popular gacha game's cast | bare chests and arms on men; cleavage, bare shoulders, thigh slits on women; no nudity | a sexy situation: a bathhouse, a sweaty brawl, a river swim |

**The 11 families** (a family is a kind of moment; it spans the stars its effects reach):

| Family | Code | What it is | Stars |
|---|---|---|---|
| The company: mood and work | CO | everyone, a people, a crew feels the week | Morale at 1★; a group's work at 2-5★ |
| One unit | UN | one merc or thrall by what it is | 1★ small work and Morale; 2-3★ XP; 5★ a skill raised |
| Pairs and relationships | PR | two mercs by their relation, kin or traits | 1★ a relation step; 2-4★ a pair's XP or work |
| Mercs and thralls | MT | a merc and a thrall, or thralls together | 1★ Terror and Morale; 2-4★ Obedience, conversion |
| Gifts by story | GI | a gift that explains itself | 1★ a few goods; 4-5★ gold, big goods, a lootbox |
| Buildings, seasons and biomes | BU | a building's week from its crew, the season, the fort's biome | 1-4★ |
| Needs | NE | a need eased or drained | 1★ one good's use; 3★ a need free a week; 5★ four weeks |
| Items and potions | IT | an item or potion by its own story | 2-5★ |
| Factions | FA | favour and the factions' relations | 1-5★ (favour's price still owed) |
| Quests | QU | the week's quest pays more or less by its outcome | 1-5★ |
| Unknowns and recruits | UK | an Unknown or a recruit by its own story | every star, common to rare |

**How the list was written:** six Opus writers, three at a time, each given `BRIEF.md` and its part's lines from `PARTS.md` (its families, their targets by star, its starting stock from the rough list E-0515). Each appends JSON lines to `list/p<part>.jsonl` in batches of about 25. Then `python3 check.py` (0 problems needed) and `python3 build10.py BASE.html OUT.html` for tab 10.

### Step 2: the picture concepts (four takes an event) (the first list, E-0516)

Each event has four pictures; the cast's genders pick which one shows (point 1500). The four are different pictures, not one scene with the genders swapped, and they must be varied (point 1505: "not all smiling").

1. **Deal** (`python3 deal.py`; seeded by the event id, so a rerun deals the same):
   - the four takes' genders from the cast: a pair gets men only, women only, A a man with B a woman, A a woman with B a man; one unit gets A a man or a woman, with the others of either gender; everyone or a group gets men only, women only and two mixed;
   - each take a **beat** (the start, the peak, the after, a quiet aside; shuffled), a **framing** and a **light** (four different of each);
   - each figure a **people** (the nine; orc women at half weight, point 1494) and an **actor** (point 1508): a whole row of the Unit Art Roster for that people and gender, a merc row (E-0354's 810, built to the game's quotas and art rules) whose clothing family fits the tone (slice: plain, uniform, military, armoured, body-hugging; middle: body-hugging, skintight, military; hot: revealing, skimpy, skintight), or a thrall row (E-0359) for a thrall or captive; the row brings the look, body, fur, archetype, personality, clothing and colours, so the variety is the table's. **This is round 2 of the samples on tab 12, the designer's pick (point 1511)**: "the 2nd round take overall feels like the best", "the one WITH dealt actors".
   - It writes `chunks/cNN.jsonl`, 18 chunks of 120 events.
2. **Write** (an Opus writer a chunk, four at a time, given `BRIEF-TAKES.md`): keeps every dealt value unless the concept fixes it ("the orc", "a Shy thrall"; a bathhouse changes the clothes), and gives each figure what it wears here, an expression and a pose in character for its actor and the moment, each take a different place in the scene, and the take's picture: the whole prompt scene, 50-90 words of natural prose (step 4's prompt). Busy only when the moment is (the designer: "it doesnt have to be busy all the time"). Smiles about 10-20% of figures, at most two smiling leads in an event's four takes. Output `takes/cNN.jsonl`.
3. **Check:** `python3 check_takes.py` (0 problems; the smile share; what changed from the deal).
4. **Show:** `python3 build12.py BASE.html OUT.html takes/<file>.jsonl`.

### Picture principles (what the sample rounds taught; points 1505-1512)

The designer judged five rounds of sample pictures (tab 12; E-0517's ten were the first bar). What makes a good event picture:

1. **A short, natural scene is the prompt** (point 1509: "i think you overspecify the gears etc"). 50-90 words of prose, never a list of every figure's fields; the dealt fields only plan the variety and check it.
2. **The cast gets a dealt actor; everyone else is loose** (points 1508, 1512: "for the ones with two casts, the detailed one looks best. but dont make the instructions TOO detailed"). {A} and {B} are drawn from the Unit Art Roster, named in the scene by two or three key details; onlookers are a people and a gender in a few words.
3. **Faces and body language, not hand-work** (point 1512: "the onion cutting part is bad, but them talking in close up is good"). Two people talking, arguing, comforting, close up; a reaction; a gesture. A fiddly task with the hands is never the focus.
4. **Few people, clean frame** (point 1512). At most three people in the main action, all fully in the frame; nothing piled in the foreground; a crowd only when the moment is one. **Behind them: nobody, a few or a crowd, by what makes most sense in that story**, and several people when it is about the whole company (points 3261, 3277): the rule is in [art.md](art.md#people-in-any-picture).
5. **Rich means the place and the finish, not the headcount** (point 1512: "rich scene != lots of people", "its like high quality i guess?", "you can have high qulaity image with just 2 ppl"). Texture, depth, light, weather, atmosphere; a polished, high-quality illustration.
6. **Busy only when the moment is** (point 1511: "it doesnt have to be busy all the time"). A quiet moment is a quiet picture.
7. **Varied, not samey** (point 1505: "not all smiling"). Expressions from each figure's personality and the moment, smiles about 10-20%; four different moments and places an event; the peoples varied, orc women seldom (point 1494).
8. **The tone line** (point 1507): slice = ordinary people, everyday moment; middle = hot people, ordinary moment, a little skin; hot = hot people, hot moment, varied looks (not all shirtless). **Heartwarming** (point 3836, the fourth) = people close or good to each other: comfort, gratitude, friendship, family, somebody taken care of, an animal loved; warm, soft light. For the pictures drawn from 30 December 2026 on.
9. **The beastfolk** (point 1509): wolfkin and cat-folk men are furry anthros, dragonkin men scaled dragon anthros; their women human with ears and a tail, or horns.
11. **Vary the locations** (the designer in play, 2026-12-15, on the full run's pictures: "seems like there is lack of variety in locations. no need to redraw just note for future redraw, if any"). For the next redraw or new events: deal each take a place from the event's whole setting (the building's rooms, its yard, the walls, the road, the river, the town, the fields, a camp, by season and biome) so an event's four takes and a family's events do not keep to the same few rooms; `BRIEF-TAKES.md` carries the same note. Also flagged for a redraw: the "Empty Store Rooms" news (UN-427 The Thieving Quartermaster) two-men take drew a figure with three arms.
10. **Don't over-constrain** (rounds 1, 3, 4): dealt framings, flat light, forced quiet asides, forced busy scenes and dealt actors for everyone each made the pictures worse. Add a rule only when a picture shows the need.

### Step 3: derive (to build) (the first list, E-0516)

From each concept and its takes, the derive pass writes:
- **the AI description** (point 1500): one plain line for the game AI ("winter fun, everyone gains Morale");
- **four offline titles and lines**, one for each take's picture, each a different telling (point 1500; the AI-off text, and the AI's dealt examples, prompts.md);
- **four picture prompts**: `pics/prompts.py` shows the form: E-0514's frame, the take's picture and figures (people, body, expression, pose), the people line (hot or not), the style line without "cheerful" (point 1505: it pushed every face to a smile).

### Step 4: the pictures (the first list, E-0516)

**Never attach a style picture (D-1103 point 1650).** The first set attached the tier 2 Common Room to every request; it flattened the art and cost about $0.01 of each $0.016 picture. The style is in words only. **The full set is drawn only at step 6 of point 1652; before it, only the pilot's pictures.**

- **Where: the OpenAI Batch API or the Codex subscription, either one; never direct API calls for a set** (the designer, 2026-12-16: "for future event works: image should be on batch api OR codex sub").
  - **Batch API:** `gpt-image` at medium, half price: 342 pictures for $2.86, all back within 24 hours (E-0539 `batch.py submit`, then `poll`). Copy it for a new set without its attached picture.
  - **Codex CLI** on the ChatGPT plan: free, about 55 s a picture, three at a time, a hidden cap that resets after some hours (E-0517: as good as the API at medium by a blind read; E-0439). `pics/draw.sh ID` draws one; for thousands, E-0450's `launch-production.sh` and `launch-limit-monitor.sh` (they wait out the cap and resume).
  - Push the events first; the game shows its placeholder panel until the pictures are in.
- **No vision check on the full set** (the designer: "no need for a separate vision check on those images"); a sample's read goes to Haiku only.
- **Size:** 1536x1024; the prompt says "wide landscape (3:2)" (Codex has no size setting).
- **The prompt** (point 1509): the frame line, the take's scene (50-90 words of natural prose, written by the takes' writer from the deal; never a list of every figure's fields: "i think you overspecify the gears etc"), the beastfolk rule (wolfkin and cat-folk men furry anthros, dragonkin men scaled dragon anthros, their women human with ears or horns), the people line by tone, the style line.

### Fixed events (always come): several tellings

The designer (D-1103 point 1621): "the fixed events like this to have several possible events so differnet playthrough feels different? (just flavor)". An event that always comes (a building's opening, a season, a tier) is written several ways, each its own title, line and picture; what it does never changes. Once a game: four, picked by the seed. One that comes back: more, and none again until all were shown. E-0542 `events.txt` is the form.

### What the AI is given (D-1103 point 1636)

The event's own call (D-1103 point 1889; the week report's before) writes the card from the event's `ai` line, and its headline's comment with it, (the fact: it must say what happened and what came of it to someone who knows nothing else), then one dealt news line as a sample telling. A role only a free merc can play (walks to town alone, carries the company's purse, is paid, signs on, commands) is marked `free` ("A", "B" or "AB"), and a thrall is never cast in it. Both live in `v5/src/engine/data/events-list.json`; E-0516's `build_engine.py` does not know them, so a rebuild must carry over `free` and the 49 lines of E-0549's `free-and-unclear.json`.

### Adding one new event idea later (the first list's way; for the new list, deal it and run it through the pipeline above)

1. **Say the moment** in one line: what the player would see, and why it is fun or fitting in this world ("ideas first", event-design "How many events").
2. **Pick its family** (the table above). If none fits, see "Adding a new family" below.
3. **Fill the concept fields** (step 1's table):
   - triggers from the trigger list, at most three, never two units in one place;
   - its effects from the reward list, summed to a star by event-design's values at a Lv 9 company (C = 85.5 WP a week); a gift grows with the company, a flat effect is starred by its average over the four tiers;
   - **a reward or trigger that is not on the lists is proposed to the designer first, with its value formula** (the designer's rule, event-design "The list is open").
4. **Generalize it** (ask each, keep only the ones that make a real new moment):
   - another trigger: the same idea for another trait, background, people, biome pair, season or building (a **trigger variation**);
   - another size: the same story smaller or bigger at another star (a **rung**);
   - the other side: its bad twin (a **mirror**), only where the story has one.
   Each variation is its own concept with its moment rewritten.
5. **Give it an id**: the family code and the next free number in its part file; append the line to that part's `list/p*.jsonl`.
6. **Deal and write its takes:** rerun `deal.py` (deals are seeded by id, so old events keep theirs); write its four takes by `BRIEF-TAKES.md` (for one event Claude writes them directly); `check_takes.py`.
7. **Derive, draw, show:** steps 3-5 for that event.
8. **Check and commit:** `check.py`, `check_takes.py`, then commit with a D-1103 point if the designer ruled on it.

### Adding a new family later (conceptualize, then generalize)

1. **Name the kind of moment, not the reward.** A family is "what kind of thing happens" (two rivals, a building's week, a stranger at the gate). Write one sentence for what it is and three or four example moments you would like to see.
2. **Set its scope:**
   - **cast:** none, everyone, a group, one unit, a pair (a pair reads what the two are, never where they are);
   - **triggers it uses:** which rows of the trigger list (traits, peoples, biomes, seasons, buildings, relations, factions, quest outcome);
   - **effects it reaches:** which reward rows; their values give the **stars it spans** (a Morale-only family stays at 1★; a family that can give a need free a week reaches 3★);
   - **its sides:** what its good and bad weeks look like, about 60% of the value good;
   - **its picture tone:** which moments suit slice of life, middle or hot.
3. **Find its axes of variation:** what can change while the idea stays (the trait, the people, the biome pair, the season, the building, the size). These make the trigger variations and the rungs.
4. **Size it:** the more specific its triggers, the fewer companies see it (E-0515's eligibility: a company sees 57-87% of the list), so a narrow family needs more events. Set a target a star (the whole list is about 1,000 / 470 / 260 / 220 / 180 at 1-5★) and about 40-45% variations.
5. **Write its part:** add a code, a line in `PARTS.md` (its families, targets by star, starting ideas) and the family to `FAMS` in `check.py` and `build10.py`; run a writer with `BRIEF.md` plus those lines; `check.py`.
6. **Then the pipeline:** deal, takes, derive, pictures, show (steps 2-5).
7. **Record:** a D-1103 point for the designer's ruling, the family in event-design.md and in this page's family table.

### Commands

```
cd ~/airaider/4/experiments/E-0516-event-concepts-the-full-list-2-000-by-family-with-variations
python3 check.py                      # the concepts: counts and problems
python3 deal.py                       # deal the takes (chunks/)
python3 check_takes.py [takes/x.jsonl] # the takes: variety and problems
python3 build10.py BASE.html OUT.html # tab 10: the concepts
python3 build12.py BASE.html OUT.html takes/x.jsonl  # tab 12: picture concepts
python3 pics/prompts.py && pics/draw.sh ID           # one picture through Codex
```
BASE.html is the artifact's live page (read it with the artifacts tools, or keep the last build in the scratchpad); publish the result with the artifacts tools.

## Part 3: The first weekly events (D-0406, history)

> **The full design (2026-12-13, D-1261, D-1262):** [event-design.md](#part-1-what-an-event-is): AI flavor on authored facts, no choices, unit events, one event on 96% of weeks, each star valued against the Core Balancing Table, every reward and trigger. It supersedes the numbers below where they differ; nothing of it is built yet.

Independent good and bad one-week conditions shown at the start of the week before planning, from about week 3 to 5, in the manner of Darkest Dungeon town events. **Accepted by D-0406; implemented 2026-11-07 (D-0417, `v5/src/engine/events/`, tests `test/events.test.ts`).** Research: E-0099, games list in [reference](../reference/weekly-events-games.md). Every number is a placeholder for the balancer.

### Rules (D-0406, D-0372, D-0368, D-0370)

- An event bends one existing system for one week and re-prices a choice the player already makes; it never adds a task. It never changes order pay. Only a building's goods output changes, not its work output.
- Engine picks type, target, effect and tier; the AI writes only one flavour line (titles below are the fixed fallback). No permanent loss, nothing taken before the player can act, selling always works (D-0301), no raids, disease or betrayal. Every bad event shows an engine-written answer line naming the player's own stock and matching people or buildings.
- Presentation: tag, title, flavour line, effect lines, answer line; optional one-line forecast marked "likely". Plain text first; the GUI banner highlights the matching building or stock.

### Families

| Family | Rule (placeholder) |
|---|---|
| Output down (bad) | One production building's goods output −10% (mild) or −50% (strong) |
| Output up (good) | The same building +10% (mild) or +50% (strong) |
| Need Drain (bad) | One need drains ×2 |
| Need Met Free (good) | One need is met free; every item of that need switches ON automatically this week only, using no stock; the player's own toggles return next week |
| Free Stuff (good) | Wandering Sellsword: a free recruit of a random star (needs a free room; Inn odds). Windfall Cart: a free goods bundle. Found Cache: a free Unknown |
| Quest Danger (bad) | Foul Weather: foes +25%. Blood Moon: foes +40% and one extra foe a fight. Dread Fog: the squad starts at half HP. All end with the week |
| Quest Boon (good) | Favourable Omens: quest gold +25%. Hero's Welcome: foes −15% |
| Regional danger / boon (D-1126) | One region's quests (a biome group: Blizzard, Rockfall Season, Overgrowth, Sandstorm, Floods, Bandit Summer): foes and rewards +25%; its boon (Thaw Roads … Harvest Fair): gold +25%. The week's board always has a card in that region (D-1103 point 1012) |
| Market and Inn | Washed-Out Road (bad): Market stock halves, no premium tickets, selling works. Travelling Merchant (good): a one-week stall. Mercenary Caravan (good): +1 recruit ticket. Quiet Road (bad): none. (The Visiting Surgeon, Infirmary healing ×2, went with the heal work it doubled: D-0671, D-0672.) |

### Names: production buildings

The Icehouse, the Pyre and the Ritual Site and their events went with D-0574 (merged into the Laboratory).

| Building | Down, mild | Down, strong | Up, mild | Up, strong |
|---|---|---|---|---|
| Farm | Scarecrow Toppled | Locust Summer | Kind Rains | Bumper Harvest |
| Pasture | Broken Fence | Stampede | Green Grass | Calving Season |
| Hunter's Lodge | Scarce Game | Empty Woods | Fresh Tracks | Great Migration |
| Work Yard | Rotted Timber | Flooded Yard | Dry Logs | Windfall Grove |
| Mine | Loose Rubble | Shaft Collapse | Shallow Vein | Rich Seam |
| Workshop | Warped Boards | Woodworm Scare | Seasoned Lumber | Master Joiner's Visit |
| Tailor | Moth Season | Dye Spill | Fine Flax | Silk Caravan |
| Smithy | Damp Coal | Cracked Anvil | Good Draught | Forge Fever |
| Alchemy Lab | Cloudy Vials | Volatile Batch | Clear Spring | Inspired Brew |
| Kitchen | Smoky Hearth | Grease Fire Scare | Sharp Knives | Cook's Inspiration |
| Shrine | Quiet Prayers | Doubt Among the Faithful | Pilgrim Visit | Blessed Week |
| Laboratory | Static Haze | Short-Circuited Coils | Charged Air | Storm Overhead |

### Names: needs

Each need has a strong pair and a mild pair (D-1103 point 946, the designer: "add the midler version of goods event, e.g, dinstead of free drink, 50% less drink. similarly to consumption, 50% more and 100%"). The mild pair is 1★ and is drawn twice as often as the strong one (weights 4 and 2, the old 6 split; Claude's numbers). The thralls' three needs (Lean Rations and the rest) have the same four, in `engine/events/data.ts`.

| Need | Drain ×2 | Met free | Mild: used ×1.5 | Mild: used ×0.5 |
|---|---|---|---|---|
| Hygiene | Mud Season | Bath Day | Dusty Week | Soap Sale |
| Food | Hungry Week | Feast Day | Big Appetites | Neighbours' Pot |
| Drink | Heat Wave | Open Cellar | Dry Throats | Cool Spell |
| Clothing | Cold Snap | Clothing Drive | Chilly Week | Mild Weather |
| Entertainment | Dull Week | Festival Week | Restless Week | Street Players |
| Medicine | Cough Season | Healer's Fair | Sniffles | Clean Air |

### Director and weights (placeholders, the balancer's)

Nothing random before week 10; then one roll a week (D-1153, D-1103 point 635): no event on about 20% of the weeks, else one, bad, good or company mood at 0.3 : 0.45 : 0.2. At least 2 weeks between bad events (the calm after a hard week removed, D-1131). Pools are weighted so that **scarier is rarer and later** (mild output change 8, need events 6, Market/Inn 4, strong output change 3, Foul Weather 3, Blood Moon 1.5, Dread Fog 1; strong events from week 8 to 10, Blood Moon from 15, Dread Fog from 20); each weight is multiplied by fit and cut by a cooldown of about 8 weeks, with no repeat on one target within 4 weeks. Open for the balancer: density, the forecast line, how scary Quest Danger gets. Later layers: chains, recurring town characters. **Seasons (D-0426, built):** in a winter week the calendar halts the Farm's, Pasture's and Hunter's Lodge's food, so no output event lands on those three then (no double halt); Hungry Week and Feast Day still may ([base.md](base.md) "Calendar").


### Key events (D-0603)

The designer, 2026-11-14: "a one time event that happens when inn is first opened (free recruits)", "same with market", "(it happens the next week)". A key event fires **once a game**, at the start of the week after its milestone is first reached (the building first stands), **on top of** the week's ordinary draw: it is in force for that week like a dealt event (the banner, the report's events, the text UI and the history line show it) and is remembered as done (`events.keysDone`). Its target keeps the week's draw off that target that week (one event per target a week). It is not in the draw's spacing or cooldowns. The GUI opens it as a reward popup (D-0593) as the week opens, before the week's event card: the title, the flavour, what arrived, and a Go to the screen it is used on when that door is listed there (else a plain close); once per save, week and event. The table (`KEY_EVENTS` in `events/data.ts`; numbers placeholders; the designer names further ones):

| Key event | Milestone | Effect |
|---|---|---|
| The Inn Opens | the Inn first stands | two free recruit Strangers (Wandering Sellsword's free recruit ticket, twice; a recruit still needs a free room to hire) |
| Market Day | the Market first stands | the Travelling Merchant's stall for the week (sells without a Trader, carries the premium tickets) |
| The Warehouse Opens | the Warehouse first stands | one free Uncommon consumable (D-0970; drawn as D-0994's catalogue, its own stream); its line explains the Inventory |
| The Prison Opens | the Prison first stands | one free 1★ captive Unknown (D-1103 point 1218, the designer: "add an event that gives you one 1* captive ticket the week after you build the prison") |

A new key event is one row: `{ id, title, flavor, milestone: { built }, effect, times? }` with an existing effect kind (`freeItem`, D-0970, gives the Warehouse's consumable).

### As built (D-0417)

- **When:** dealt as the week begins, before the board, the Inn and the Market are made; the banner shows on the board and the base, the names on the week's report and its history line. The deal draws only the game's seeded rng, in a fixed order.
- **Type, then target.** The weights above are per type; a type with no fitting target is out, then the target is picked by fit (a bad Output event needs a staffed building, a bad Need Drain a serving need building, Washed-Out Road a Market, Quiet Road an Inn that recruits; a free recruit needs a free room). One event per target a week.
- **Schedule (D-1153, D-1103 point 635):** no random event before week 10 (`P.events.firstWeek`); from it ONE roll a week: no event on 20% of the weeks (`noEventShare`), else one, its side by `P.events.sides` (bad 0.3, good 0.45, company mood 0.2) among the open sides. Bad events at least 2 weeks apart (no calm after a hard week: removed, D-1103 point 502, D-1131). The events the player's own doing causes come on top, uncapped: milestones, the calendar's, threats and their consequences, faction standing, relation and reward events, relationship events, merc moments and the moment of the week; each bad event's rumour comes with it.
- **Effects:** Output events scale only the goods a production building makes, never its work output. Need Drain: baskets draw x2. Need Met Free: the building (built, not dark) counts as serving with every owned item ON, nothing drawn, the player's toggles untouched. Quest Danger and Boon are stamped on each quest card (foes' HP and damage x1.25 / x1.4 with one extra foe at the same strength each / x0.85; gold x1.25), so the shown odds include them; Dread Fog starts the squad at half HP (odds included). Washed-Out Road keeps every other ware and drops the premium tickets; the Travelling Merchant gives a stall even with no Market, no Trader needed; the Caravan and the free-recruit, free-Unknown gifts are Unknown tickets at the Inn's star odds.
- **Banner:** tag, title, flavour line, effect lines (the plain numbers), answer lines (stock, people and buildings of the player's own). Titles and flavour are the fixed fallbacks; no AI call yet.
- **Balancer knobs:** `P.events` (density: noEventShare, firstWeek, sides; spacing; cooldowns; weights and minWeek per type; scarinessWeightCurve; every magnitude).

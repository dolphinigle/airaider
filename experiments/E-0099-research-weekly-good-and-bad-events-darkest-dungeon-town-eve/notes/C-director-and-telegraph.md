# C. Director, pacing, telegraphing and presentation for weekly events

Research agent C, 2026-11-06. Scope: how games schedule good and bad conditions, warn the player before they commit, and keep events fresh over a long campaign. The aim is a weekly event layer for airaider: shown at the start of the week, lasting one week, first appearing around weeks 3 to 5, with about 240 weeks in a campaign.

Each claim is tagged by how far I checked it:
- **[V]**: I read the page with WebFetch, or extracted the primary PDF.
- **[S]**: confirmed only by search-result snippets (the page itself blocked fetching with a 403, 402 or 429 error).
- **[M]**: from my own memory and not checked this session.

All numbers for airaider are placeholders.

---

## 1. Directors and storytellers: how they schedule events

| System | Frequency engine | Good/bad balance | Cooldowns and spacing | Escalation with progress | Quiet periods |
|---|---|---|---|---|---|
| **RimWorld, Cassandra** | Fixed on/off cycle: 4.6-day "On" phases with 1 or 2 major threats (50/50), then 6-day "Off" phases. Misc events run on their own clock (mean time between, mtb, 4.8 days). No threats before day 11. About 8.5 major threats per year. [V] https://rimworldwiki.com/wiki/Cassandra_Classic | Threats and misc events are separate clocks, so good events are not traded against bad ones. [V] same | At least 1.9 days between major threats. [V] same | Raid points = (wealth points + pawn points) × difficulty × starting factor × adaptation. Wealth points are 0 up to 14k wealth and rise linearly after that. The starting factor rises from 0.7 at day 10 to 1.0 at day 40. [V] https://rimworldwiki.com/wiki/Raid_points | The Off phase is a guaranteed quiet stretch. |
| **RimWorld, Phoebe** | 8 days on, 8 days off, exactly 1 major threat per cycle, first at day 13. The page gives 8 to 24 days between major threats. [V] https://rimworldwiki.com/wiki/Phoebe_Chillax | Same misc clock (mtb 4.8). [V] same | Spacing comes from the long cycle. | Same points formula. "At high difficulties, she'll hit as hard as anyone." [V] https://rimworldwiki.com/wiki/AI_Storytellers | Long quiet stretches are her whole identity. |
| **RimWorld, Randy** | No cycle. One mean-time-between of 1.35 days, then a weighted pick by category: Misc 3.5, FactionArrival 2.4, ThreatBig 1.4, OrbitalVisitor 1.1, ThreatSmall 0.6. [V] https://rimworldwiki.com/wiki/Randy_Random | Randomness comes from the category weights. Raid size is multiplied by a random 0.5 to 1.5. [V] same | **Guarantee: if 13 days pass with no big threat, the next event is one.** [V] same | Same formula. | Streaks happen. The wiki warns he "will sometimes send extremely difficult or unfair groups of events." [S] https://rimworldwiki.com/wiki/Storyteller |
| **RimWorld, shared rules** | "Adaptation" grows over time and falls when the colony takes damage (a death removes about 20 to 30 adapt-days). That is a rubber band. [V] Raid_points page | "Population intent": odds of a joiner event fall as the colony grows (factor 8.0 at 0 colonists, 1.0 at 5, 0.0 at 12). [V] AI_Storytellers page | Each event has its own cooldown: heat wave and cold snap 30 days, eclipse and psychic soothe 15 days. An active heat wave blocks cold snap. [V] https://rimworldwiki.com/wiki/Events | Some events are gated: eclipse only bites solar-powered colonies, orbital trader needs a comms console, cold snap needs a mild climate. [V] Events page | |
| **Left 4 Dead AI Director** | Tracks each survivor's "intensity", which rises with damage taken and decays over time but not while in combat. [V] Booth, *The AI Systems of Left 4 Dead*, https://steamcdn-a.akamaihd.net/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf | n/a | States: **Build Up** (full threats until intensity peaks), **Sustain Peak** (3 to 5 s more), **Peak Fade** (minimal threats until intensity decays and "a natural break in the action occurs"), **Relax** (30 to 45 s minimal threats, or until the team moves far enough). [V] same PDF | "Boss Encounters NOT affected by adaptive pacing." Set-pieces stay fixed while the filler adapts. [V] same | Relax is required. The stated inspiration is Counter-Strike's "spiky" pacing with periods of quiet tension. [V] same |
| **Crusader Kings 3** | Pulses (for example `yearly_playable_pulse`) run `random_events` lists: `chance_to_happen` gates the roll, then **one** weighted event fires. A `0 =` entry is an explicit "no event" weight, used "to stop rare events from always firing when everything else is invalid." [V] https://ck3.paradoxwikis.com/Event_modding | `weight_multiplier` with modifiers raises an event's weight when its conditions fit the character. [V] same | `cooldown = { years = 5 }` per event. [V] same | Triggers on traits, rank and age decide what is eligible. | The "no event" weight is a designed quiet outcome. |
| **Crusader Kings 2 (mean time to happen)** | An event with mean time to happen (MTTH) has about a 50% chance to fire before its MTTH; weights work as 100 against a 900 "no event" weight. [S] https://admin-forum.paradoxplaza.com/forum/threads/need-help-with-modding-events.1238496 | | | | |
| **Battle Brothers** | Every event computes a **score** from current state. The manager sums the scores and draws by weight. Low-score events are blocked within 5 time units of a battle. Events scoring 2000 or more act as priority events and bypass the gates. [V] decompiled manager in https://gist.github.com/Suor/6fa891dd2e635e440f6bb967ae1ee6d0 | Events "require characters of certain backgrounds or traits in your party", and "what choices you have available at events may depend on what characters you have." [V] https://battlebrothersgame.com/dev-blog-43-event-system/ | Per-event cooldowns, for example 15 days. [S] https://www.nexusmods.com/battlebrothers/articles/106. Base rate is about one event per 5 days. [S] https://www.nexusmods.com/battlebrothers/mods/426 | Many traits are gained or lost through events. [S] Dev Blog #111 https://battlebrothersgame.com/?p=23298 | No events right after battles. |
| **Darkest Dungeon town events** | One weekly roll that works "akin to a deck of event cards", and "there is not always an event". The player sets frequency in options. [V] https://darkestdungeon.wiki.gg/wiki/Town_Event | "Most events are positive." [V] same | Data fields per event: `base_chance` 15, **`per_not_rolled_additional_chance` 5** (the chance grows each week the event doesn't fire), `cooldown` 2, minimum week 5. [S] https://steamcommunity.com/sharedfiles/filedetails/comments/1591729306 | Scripted beats: "A Maddening Whine" in week 3 only, "Blood Scourge" in week 5, "A Desert Wind" after week 3, "Cornerstone" in weeks 7 to 10. [V] wiki | Explicit "no event" weeks. |
| **Dwarf Fortress** | Threats switch on at thresholds. Sieges start at population 80. Megabeasts need population 80, 100k created wealth and 10k exported wealth. At most one megabeast per season, with the date set in advance. [S] https://dwarffortresswiki.org/index.php/Siege, https://dwarffortresswiki.org/index.php/Megabeast | Seasonal caravans are the main good event. [M] | One megabeast per season. [S] | Every escalation is tied to what the player built. | Seasons with no attack are the norm early. |
| **FTL** | Hazards are fixed to beacons and shown on the sector map. The long-range scanner shows hazards in adjacent systems. [S] https://www.giantbomb.com/games/3030-37770/ | Hazards hit both ships [M]. A nebula slows the rebel fleet's advance (0.5 instead of 1 unit per jump outside nebula sectors). [S] https://gameplay.tips/guides/6322-ftl-faster-than-light.html | | Sector number scales enemies. [M] | |

**What this means for airaider**

1. **Use two clocks, not one.** Cassandra keeps threats and misc events on separate clocks, so a good event never "uses up" the bad slot. For airaider, roll the bad slot and the good slot independently each week and allow a pair (one of each) occasionally.
2. **A rhythm plus guarantees.** Use minimum spacing between major events (Cassandra's 1.9 days), a maximum quiet gap (Randy's 13 days), and a forced relax after a peak (the L4D Director). In weeks: no big bad event within N weeks of the last one, at least one event every M weeks, and a guaranteed quiet or good week after a hard week.
3. **Explicit "nothing" weight.** CK3's `0 =` entry and Darkest Dungeon's "not always an event" make quiet weeks a designed outcome, not a gap in the table.
4. **Pity escalation.** Darkest Dungeon's `per_not_rolled_additional_chance` and WoW's rising quest-drop chance (Pardo, below) stop rare events from never showing up across a 240-week campaign.
5. **Gate by state and weight by state.** Battle Brothers scores events from the roster, CK3 multiplies weights by traits, and RimWorld gates by buildings. Content keyed to who you have is the strongest freshness lever (see section 4).
6. **Scale severity, not frequency.** RimWorld scales threat points with wealth and time but keeps the cycle cadence fixed. Dwarf Fortress unlocks new threat types at thresholds. Phoebe's fewer threats still hit as hard at high difficulty, so cadence and severity are separate dials.
7. **Fixed set-pieces outside the adaptive layer.** L4D boss encounters ignore pacing, and Darkest Dungeon's week 3, 5 and 7–10 scripted events sit beside the random deck. That suits a scripted week 3 to 5 introduction to events.

---

## 2. Telegraphing: showing a condition before the player commits

| Game | What is shown | Lead time | How the player responds |
|---|---|---|---|
| **Stardew Valley** | TV weather report for tomorrow. The fortune teller gives today's luck as a mood line ("spirits are very happy"). Luck is "determined at the start of the day", so watching TV doesn't change it. [S] https://stardewvalleywiki.com/Weather, https://stardewvalleywiki.com/Daily_Luck | 1 day for weather; same morning for luck | Rain waters outdoor crops, freeing the day for other work, and some fish appear only in rain (Walleye). [S] https://stardewvalleywiki.com/Walleye. Good-luck days steer players into the mines. **Bad-looking weather is an opportunity.** |
| **Frostpunk** | A 5-day temperature forecast next to the current temperature. [S] Frostpunk fandom wiki, via search. A review notes it lets you "plan ahead… running heaters only when needed to save coal". [S] https://checkpointgaming.net/reviews/2018/04/frost-punk-review-not-winter-wonderland/. The big storm is announced days ahead; guides say to stockpile 5000+ coal. [S] https://primagames.com/tips/frostpunk-how-survive-storm | Days | Stockpile, heaters, research. **The stockpile pays off.** One user reports a later scripted drop that broke the forecast. [S] GOG forum. Players notice when a forecast lies. |
| **Into the Breach** | Every enemy attack shown on its tiles before you move. Justin Ma: "telegraphed enemy attacks as a core mechanic"; "We wanted to make something where every death felt like your own fault"; when a player fails it should be "very clear how or why you failed". [V] https://www.gamedeveloper.com/game-platforms/road-to-the-igf-subset-games-i-into-the-breach-i- | 1 turn | Rearrange units to block, push or absorb the attack. **The threat is the puzzle.** |
| **Slay the Spire** | Enemy intent icons show the next action and damage. Giovannetti credits intents with making the game "come together". [S] https://www.pcgamer.com/best-design-2019-slay-the-spire (fetch truncated) and a GDC 2019 talk summary | 1 turn | Block or attack based on the intent. |
| **XCOM 2 Dark Events** | Each month a screen shows **three upcoming Dark Events** that activate "in the next few weeks". Active events are listed on the left of the map. You can counter one through a Guerrilla Op mission choice. [V] https://www.gamepressure.com/xcom2/dark-events-game-mechanics/z78546. Some are hidden until you spend Intel. [S] official XCOM post via search. Most last about a month. [S] Steam threads | Weeks | **Pick which threat to cancel through the mission you pick.** Examples: "Recruiting with supplies costs 100% more" (one month); "Actions that use Intel cost twice as much"; "Council resource income is reduced by 50%". [V] gamepressure. This is the closest analogue to airaider's "respond through the quest decision". |
| **Balatro** | The Boss Blind for the ante is visible from the start of the ante, before the Small and Big blinds. Guides say to "check its effect at the start of the Ante". [S] dood.gg, Steam threads. Example: The Needle, "Minimum score is halved, but you can only play one hand". [V] https://dood.gg/en/balatro/blinds/the-needle. It can be rerolled with the Boss Tag or Director's Cut, or disabled with Chicot or Luchador. [S] | 2 rounds | Use the shop and skip choices to prepare a counter. **Counters you can buy turn the boss into a shopping goal.** |
| **Against the Storm** | Forest Mysteries are visible from the start of a settlement and stay listed beside the Hostility display. Most activate in the Storm season once Hostility crosses their threshold. [S] https://wiki.hoodedhorse.com/Against_the_Storm/Forest_Mysteries and a Steam thread. Seasons show as a cycling timer. [M] | The whole run for the list; one season for activation | Build and stock for the coming Storm. Criticism: a feedback post says glade events "basically follow the same formula: do the thing in N minutes or suffer a negative consequence". [S] https://feedback.eremitegames.com/b/suggestions-feature-requests/more-meaningful-choices-in-glades |
| **FTL** | Hazard icons on the sector map. The long-range scanner reveals adjacent hazards. [S] | 1 jump | Route choice. A nebula hides you from the fleet but blinds your sensors. |
| **Hearthstone Tavern Brawl** | One rule a week. The goal is to "have an activity on a weekly slot", and Pat Nagle says they want people to "anticipate when the new one comes out". [S] https://www.hearthstonetopdecks.com/game-designer-pat-nagle-talks-about-tavern-brawls-design/, dotesports panel report | Announced weekly | Build a deck for this week's rule. **A weekly rule as a ritual.** |
| **Football Manager** | A fixture calendar weeks ahead, with congestion visible. [M] | Weeks | Rotate the squad and rest players before a busy run. |
| **Hades, StS Ascension, Monster Train covenants** | Modifiers the player picks, each a one-line rule with a number. [S] https://www.rpgsite.net/feature/10287-hades-pact-of-punishment-heat-modifiers-and-how-to-maximize-your-rewards | Before the run | Useful only as a **phrasing model**: name, one rule, magnitude. |

**Telegraphing principles**

- **Input randomness beats output randomness.** Randomness revealed *before* the decision supports planning; randomness after it undercuts plans (Engelstein, Burgun, GMTK). One Game Developer piece warns that input randomness with "very little time to respond" behaves like output randomness. [S] https://www.gamedeveloper.com/game-platforms/the-2-types-of-randomness-and-how-to-apply-them-to-your-board-game, https://www.gamedeveloper.com/design/randomness-and-game-design. Airaider's start-of-week reveal is pure input randomness, so the week must contain at least one real response.
- **Lead time matches the cost of the response.** Stardew warns 1 day ahead for a cheap response (skip watering). Frostpunk and XCOM warn weeks ahead for expensive ones (stockpiles, mission choice). For airaider, the current week's event works for responses that fit in one plan. A one-line **forecast of next week** gives a lead for responses that need stock (buy now, use next week).
- **Forecasts must not lie silently.** The Frostpunk report shows players remember a forecast that broke its promise. If airaider adds a forecast, it should be "likely" (with a hidden roll) or exact, and the UI should say which.
- **Show what can still be done.** Into the Breach and Slay the Spire show the threat *and* the affordance in one place. The airaider banner should name the activity or stock that answers the event.

---

## 3. A good event that isn't free money, a bad event that isn't a tax

**Patterns where both sides rearrange the week**

1. **Shared hazard (affects both sides).** FTL hazards hit both ships [M]. A nebula slows pursuit but hides beacons. [S] A bad condition that also changes enemies or quest odds becomes a choice. *Airaider shape:* "Fog on the roads: quests take longer, but ambush odds favor the squad with a scout."
2. **Specialist spotlight.** RimWorld's eclipse matters only to solar colonies, and psychic soothe hits one randomly chosen gender. [V] https://rimworldwiki.com/wiki/Events. Battle Brothers events need a background or trait present. [V] An event that makes one trait or building worth more this week asks for a reassignment, not a payment.
3. **Stockpile pays off.** Frostpunk's coal before the storm, and Darkest Dungeon's "Lost Shipment" (supply quantity −50%) against "Bumper Crop" (supply cost −100%). [V] https://darkestdungeon.wiki.gg/wiki/Town_Event. A bad event is fine when it rewards reserves the player chose to keep. Without reserves it is a tax, so the reserve must be a visible, buildable thing.
4. **Price swing, not price drop.** XCOM's "Recruiting with supplies costs 100% more" for a month [V] changes *when* you buy. Pair a cost spike in one market with a dip in another so the week asks "what do I buy now?"
5. **Counter through the main decision.** XCOM lets you cancel one Dark Event out of a batch of three by picking that Guerrilla Op. [S] Airaider's quest decision can be the counter: one quest this week removes or softens the bad condition, at the price of skipping a better-paying quest.
6. **A good event with a catch or a slot cost.** Balatro's The Needle halves the target but allows one hand [V]. A "good" condition that changes *how* you win, not *whether*. *Airaider shape:* "A noble's tourney: double fame from the arena quest, but only one fighter may enter."
7. **Framing as a bonus.** Pardo's WoW rest XP had the same math as before, reframed from 50% penalty to 200% bonus, and "players loved this new system." [V] https://www.shacknews.com/article/62807/sid-meier-and-rob-pardo. Where a condition can be stated either way, state the bonus.

**Opinions and criticism**

- **The Director must leave options.** "make sure there are plenty of options available to the player under the new circumstances," otherwise disruption is just annoying. [V] https://www.gamedeveloper.com/design/the-discomfort-zone-the-hidden-potential-of-valve-s-ai-director
- **Responsiveness is the fun.** Gabe Newell, quoted in the same article: "the more ways in which the game is recognizing and responding to player choices, the more fun it seems." [V] same
- **Players misread odds and hate streaks.** Sid Meier's testers expected to win 3:1 fights every time. He tuned Civ Revolution to prevent long losing streaks, because a run of 2:1 losses made players quit. [V] https://www.shacknews.com/article/62807/sid-meier-and-rob-pardo. For airaider, cap consecutive bad weeks and avoid back-to-back hits on the same target.
- **Clustering and compounding.** Ludeon forum: the storyteller "only measures time between 'bad events'… and has no concept of compounding or emergent threats", and players "expect bad events to come in threes". [S] https://ludeon.com/forums/index.php?msg=243215. A director should count *all* open pressure (injuries, debt, a failed quest), not only the last event.
- **"Procedurally generated middle finger".** A Civ forum on events with no meaningful response. [S] https://forums.civfanatics.com/threads/random-events.460707. That is the tax pattern to avoid.
- **A fixed formula becomes a chore.** Against the Storm glade events all "do the thing in N minutes or suffer". [S] Eremite feedback, above. Vary the *shape* of the response, not only the content.
- **Repetition and spam.** CK3 players complain of "repetitive plague events" and travel-event pop-up spam. One diagnosis: many events "are so specific that players rarely see them, while others have lax requirements that are met too often". [S] Steam CK3 threads and Paradox forum via search. Loose-trigger events need low weight and long cooldowns, and specific-trigger events need high weight.
- **Too early is bad.** A Darkest Dungeon player had to turn town events off because a heavy event came before the roster could answer it, and proposed progress gates. [S] https://steamcommunity.com/app/262060/discussions/0/358415738182805739. Gate each event shape by roster or week, as Darkest Dungeon itself does with week-3/5/7 gates.
- **Rules of Play test.** A meaningful choice must not be "predetermined, random, irrelevant, or dominated". [S] via search. Every bad event should leave at least two good responses.

---

## 4. Freshness over about 200 weeks with a few dozen condition shapes

| # | Mechanism | Source example | Airaider use |
|---|---|---|---|
| 1 | **Cast roster members into the event.** Event text and choices depend on who is present. | Battle Brothers events require backgrounds or traits and change choices [V]. Wildermyth fills event roles from party members by filters, with dialogue by personality. [V] https://wildermyth.com/wiki/Modding_repeated_roles | Each shape has a target slot (trait, origin, building, skill). The same shape reads differently with a different merc. This matches E-0002's FTL and Dispatch finding. |
| 2 | **Gate by building or ownership.** | RimWorld eclipse (solar), orbital trader (comms console). [V] Events page | A shape stays dormant until you own the thing it bends, so new content appears as the base grows. |
| 3 | **Weight by fit (salience).** | CK3 `weight_multiplier` modifiers [V]. Battle Brothers score [V]. Emily Short's storylets: content with prerequisites that "can fire any time there are three characters with the correct relationships in play"; storylets are "simple, atomic, robust, and recombinable". [V] https://emshort.blog/2019/11/29/storylets-you-want-them/ | Score each shape by how many valid targets the player has and how relevant it is, then pick by weight. |
| 4 | **Per-shape cooldown plus a "no repeat of the last N" rule.** | RimWorld 15 to 30 day cooldowns [V]. CK3 `cooldown` [V]. Darkest Dungeon cooldown field [S]. | Per-shape cooldown in weeks, plus a per-target cooldown so the same merc isn't singled out twice in a row. |
| 5 | **Pity escalation for rare shapes.** | Darkest Dungeon `per_not_rolled_additional_chance` [S]. WoW quest-drop pity [V]. | Rare big events actually appear across a campaign. |
| 6 | **Tiers by progress.** | RimWorld points by wealth and time [V]. Dwarf Fortress thresholds unlock new threat types [S]. Balatro bosses are restricted by ante [M]. | Each shape has a tier 1, 2 and 3 version (bigger magnitude, wider target) unlocked by fame or week. Adds variety without new shapes. |
| 7 | **Seasons and calendar.** | Stardew seasonal weather rules and fixed festival days [S]. Dwarf Fortress one megabeast per season [S]. Football Manager fixtures [M]. | A season layer (4 seasons × about 13 weeks) changes shape weights: winter favors supply shapes, summer favors travel. That gives a predictable texture on top of random rolls. |
| 8 | **Chains and follow-ups.** | Wildermyth stores an aspect on a character with `"lifespan": "all"`, and the second event fires only if that aspect is present. [V] CK3 story cycles. [S] | A week's event can leave a flag ("you helped the miller") that unlocks a follow-up shape weeks later, with the same named character. |
| 9 | **Named recurring characters.** | Wildermyth repeated roles [V]. Battle Brothers per-merc events [V]. | A small cast of town NPCs (trader, priest, rival captain) attached to shapes. The cheap LLM flavors them from fixed facts, and their state (debt, mood) carries over. |
| 10 | **Scripted set-pieces beside the random deck.** | Darkest Dungeon week-3/5/7–10 scripted events [V]. L4D bosses outside pacing [V]. | Hand-placed first events in weeks 3 to 5 teach the system, plus a few milestone events. Randomness fills the rest. |
| 11 | **A weekly-ritual reveal.** | Tavern Brawl: anticipation of the next rule. [S] | The start-of-week reveal is itself the hook. Keep it to one or two short lines so it is something to look forward to, not a chore. |

The arithmetic for airaider: 30 shapes × 3 tiers × several target types (trait, building, origin) × 4 seasonal weightings × named follow-ups already gives far more distinct weeks than 240, *if* most shapes carry a target slot. Shapes without targets (flat price changes) should carry low weight and long cooldowns.

---

## 5. Presentation: one line, the number, the response

**How the best examples phrase it**

| Source | Pattern | Example (verbatim where marked) |
|---|---|---|
| Darkest Dungeon | **Title + flavor sentence + mechanical line** | "Lost Shipment": "What little there is must suffice, for the time being." Then "Supply Quantities change by -50%, Provision quantities change by -50%." [V] |
| XCOM 2 | **Name + plain effect + duration** | "ADVENT Midnight Raids: Recruiting with supplies costs 100% more." Lasts one month. [V] gamepressure |
| Balatro | **Name + one rule with its trade-off** | "Minimum score is halved, but you can only play one hand." [V] |
| Stardew | **Mood line that hints at the mechanic** | "the spirits are very happy" for high luck. [S] |
| Into the Breach / Slay the Spire | **Icon + number at the target** | A damage number on the tile or above the enemy. [S] |
| WoW rest XP | **State the bonus side** | 200% then 100%, not 100% then 50%. [V] |

**A template for airaider (plain text first, the banner renders the same fields)**

```
[GOOD] Harvest Fair (this week)
  Town flavor: one sentence written by the LLM from fixed facts.
  Effect:  Food sells +50% at Market.  Trading desk worth 1 extra slot.
  Best fit: Mira (Haggler) on Trading.   Ends: start of next week.

[BAD]  Washed-out Bridge (this week)
  Effect:  North quests take +1 day.  Lumber needed +2 for repairs.
  Answer:  stored Lumber (you have 3), or pick a South quest, or send Brakk (Builder) to Repair.
```

Rules drawn from the examples:
1. **Fixed field order.** Tag (good or bad), title, duration, one flavor line, then mechanical effects as "noun change by X", then the **answer** line. Darkest Dungeon and XCOM put the mechanics in a separate plain line; the LLM writes only the title and the flavor line (D-0368).
2. **The answer line is engine-generated and personal.** It names the player's own stock count and the matching roster member or building. That is the "who you sent" hook and the telegraph of the affordance in one line. Into the Breach shows the threat and what answers it in one place.
3. **One rule per event, and at most two effect lines.** Balatro and XCOM use one sentence each. Two events a week at most, so the banner stays at four to six lines.
4. **Bonus framing where the math allows.** "Stored Lumber worth double" instead of "Lumber price +100%" when the intent is to reward reserves.
5. **The forecast is one line, marked certain or likely.** "Next week: likely Cold Snap (Fuel needed +2)." That gives the one-week lead that stockpile responses need, and the honesty Frostpunk's broken forecast showed players expect.
6. **Banner and drag-drop link.** On desktop, the effect's noun (Trading, North quests, Lumber) highlights the matching slot or stock in the plan. In text mode, the same nouns appear in the plan listing with a marker such as `*event*`.

---

## 6. A director sketch for airaider (placeholders)

- **Week 1–2:** no events. **Weeks 3–5:** one scripted good event and then one scripted bad event, each with an obvious answer (the Darkest Dungeon week-3/5 model).
- **From then on, each week:** a bad slot and a good slot are rolled independently. Each draws from shapes eligible by gate (roster, building, season, tier), weighted by fit × (1 + pity) × season, with an explicit "none" weight.
- **Spacing rules:**
  - At least 2 weeks between big bad events.
  - At least one event of either kind every 3 weeks (Randy's max-gap guarantee).
  - After a hard week (a lost quest, injuries, or a big bad event), the next week's bad slot is forced to "none" or minor (the L4D relax state, Meier's anti-streak tuning).
- **Severity:** tier by fame or week (RimWorld points, Dwarf Fortress thresholds). Cadence stays constant.
- **Cooldowns:** per shape (about 6 to 10 weeks) and per target merc (about 4 weeks). Repeated title text is avoided by feeding the LLM the last N titles for that shape. That stays within the single-shot rule: one call with a fixed input, no re-rolls.
- **Pressure budget:** the director counts open pressures (injured mercs, unpaid needs, active bad events) and skips the bad roll when the budget is full. This fixes the compounding criticism from the Ludeon forum.

---

## Sources checked

**[V] read this session:**
- RimWorld wiki: Cassandra Classic, Phoebe Chillax, Randy Random, AI Storytellers, Raid points, Events
- Mike Booth, *The AI Systems of Left 4 Dead* (primary PDF, Valve 2009)
- CK3 wiki, Event modding
- Battle Brothers Dev Blog #43, and the decompiled event manager gist
- Darkest Dungeon wiki.gg, Town Event
- Game Developer: "The Discomfort Zone", and Road to the IGF: Into the Breach
- Shacknews on Sid Meier and Rob Pardo
- Gamepressure, XCOM 2 Dark Events
- dood.gg, The Needle
- Wildermyth wiki, repeated roles
- Emily Short, "Storylets: You Want Them"

**[S] search snippets only:** Stardew weather and luck, Frostpunk forecast, Against the Storm mysteries and feedback, Balatro reveal timing, Slay the Spire intents, Hearthstone Tavern Brawl, Dwarf Fortress thresholds, Darkest Dungeon JSON fields, CK2 mean time to happen, Battle Brothers cooldowns and rate, FTL nebula, CK3 and RimWorld player complaints, input versus output randomness articles.

**[M] memory only:** FTL hazards hitting both ships, Football Manager fixtures, Balatro ante restrictions, Against the Storm season timer.

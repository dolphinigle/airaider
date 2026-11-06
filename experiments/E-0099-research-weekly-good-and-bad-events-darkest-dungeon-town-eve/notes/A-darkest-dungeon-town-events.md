# A. Darkest Dungeon town events and town-phase games

Research agent A, 2026-11-06. Sources were fetched with WebFetch/WebSearch on this date.
Marks used: **[V]** verified from the linked source (page fetched or search snippet quoting it); **[V-weak]** source is a forum post, mod note or fan guide; **[M]** from memory, not verified this session.

Could not access: the Fandom DD wiki (HTTP 402), the Hooded Horse Against the Storm wiki pages (403, only search snippets), the Stardew wiki (403), Reddit (no threads came up in search). No Red Hook design talk or dev blog about town events was found; the only official text is the patch note. I did not read the game's `base.town_events.events` data file directly, only modders quoting it.

---

## 1. Darkest Dungeon (2016) town events

### 1.1 How the system works

| Rule | Detail | Source |
|---|---|---|
| Added | "Everything Burns" patch, 17 May 2016 (main branch 19 May), last Kickstarter stretch goal. "Over 40 different Town Events." | [V] https://darkestdungeon.wiki.gg/wiki/17_May_2016_Patch |
| When | "Upon returning from a quest, you may find things are not as you left them!" The event is shown on arrival in the Hamlet, so it is the start of the next week, before the player spends anything. | [V] same; [V] https://darkestdungeon.wiki.gg/wiki/Town_Event |
| How many | At most one per week. "There will not always be a Town Event." Players report one competing slot: a DLC-ad event "could replace a good random event, but it could also replace a bad one" and "could delay the Wolves at the Door event by a week". | [V] wiki; [V-weak] https://steamcommunity.com/app/262060/discussions/0/2278205083644751036 |
| Selection | "Akin to a deck of event cards." Each event entry in `campaign/town_events/base.town_events.events` has `base_chance`, `per_not_rolled_additional_chance` (a pity increment each week it is not rolled), `cooldown` (weeks) and a `requirements` block (`minimum_week`, `dead_heroes`, etc.). | [V] wiki; [V-weak] https://steamcommunity.com/app/262060/discussions/4/1741090847747860769 ; [V-weak] https://steamcommunity.com/sharedfiles/filedetails/comments/1591729306 |
| Example data | `dead_recruit` (From Beyond): base_chance 3.0, per_not_rolled +1.0, cooldown 3, minimum_week 15, dead_heroes 3. A modder calls 20.0 "extremely likely". | [V-weak] modding thread above |
| Typical weight | "Most town events have the appearance value of 3"; events whose chance grows each week "are few, and they are mostly negative". One player: "I usually only get one every 8-10 weeks" (on default). | [V-weak] https://steamcommunity.com/app/262060/discussions/0/3247562523078280466 |
| Frequency option | Player-set in gameplay options (settings named in sources: "normal", "plentiful"; OFF also exists). Mandatory on New Game+. The wiki: "most events are positive, so it is recommended that you set this at 'plentiful'." OFF disables normal events but not special/plot ones. | [V] patch page; [V] wiki; [V-weak] https://steamcommunity.com/app/262060/discussions/0/135508398032165927 |
| Gating by week/progress | Several events state a fixed week or progress: Blood Scourge "only appears on week 5, and only occurs once"; A Desert Wind "appears every time after week 3, but only occurs once"; The Fire's Edge after week 5, once; A Maddening Whine "only appears on week 3"; Cornerstone "between week 7 and 10"; A Veil Lifted only after beating a Court boss; From Beyond min week 15 and 3 dead heroes; Wolves at the Door needs week 40 and four level-5 heroes, ~12% base +3% per other town event, 4-week cooldown. | [V] wiki; [V] https://darkestdungeon.wiki.gg/wiki/Wolves_at_the_Door |
| Priority events | Story events outrank the deck: The Town is Abuzz "will keep repeating unless a priority event occurs (such as Blood Scourge)". | [V] wiki |
| Quest-linked | Some events are tied to Gather/Activate quests, which "increases the utility of those quests that require inventory space". Older wiki: All Saints Day "has a high chance to proc after successfully completing the Ruins Gather Holy Relics Quest". A player claims it is guaranteed (unconfirmed). | [V] https://gameranx.com/updates/id/51470/article/darkest-dungeons-town-events-are-almost-here/ ; [V-weak] search snippet of the old gamepedia diff; [V-weak] Steam thread 135508398032165927 |
| Duration | "This week" (town effects, recruits, idle-hero bonuses) or "next quest" (region and supply effects). A player confirms "silence in the crypts" "is only applicable for the next quest." | [V] wiki; [V-weak] https://steamcommunity.com/app/262060/discussions/0/1696046342866276463 |
| Reminder UI | Next-quest effects show on the embark screen: an orange glow for -15% Virtue, a white ring for +15% Virtue, and "other town events that affect the next quest also show an indicator, which serves as a reminder." | [V-weak] https://steamcommunity.com/app/262060/discussions/0/1843493219418655734 |
| Presentation | Each event has key art and narration by Wayne June (the Narrator). A Town Crier also announces it in the Hamlet. | [V] patch page; [V-weak] Steam thread 1727575977544495874 |
| Choice | Almost all events are passive (no prompt). The choices are what the player does with them. Real prompts exist only in a few: From Beyond (pick 1 of 3 dead heroes), Experienced Hero for Hire and two shard events (pay shards or not), and plot quests (take it this week or skip). | [V] wiki |

### 1.2 Every event (darkestdungeon.wiki.gg list, 71 entries including DLC) [V]

All from https://darkestdungeon.wiki.gg/wiki/Town_Event unless noted. G = good, B = bad, N = neutral or mixed. "Next quest" = lasts for one expedition; "week" = this town visit.

**Next-quest and supply events**

| Event | G/B | Effect | Touches |
|---|---|---|---|
| Bumper Crop | G | Supply and provision costs -100% | Provisioner, expedition length |
| Supply Run | G | Supply and provision costs -50% | Provisioner |
| Lost Shipment | B | Supply and provision quantities -50% | Provisioner. A player: it "basically removes the possibility of running a long dungeon that week" (Steam 135508398032165927) |
| Valiant Spirit | G | +15% Virtue chance next quest | Stress/resolve |
| The Dark is Rising | B | -15% Virtue chance next quest | Stress/resolve |
| Fresh Air in the Tunnels | G | Warrens: +33% Resolve XP, +15% DMG next quest | Region choice |
| Gentle Tide | G | Cove: same | Region choice |
| Silence in the Crypts | G | Ruins: same | Region choice |
| Sunshine in the Thicket | G | Weald: same | Region choice |
| Helping Hand | G | Level restrictions removed next quest | Party choice |
| In Radiance (CC) | G | Torchlight dims much slower this week | Light |
| The Lights (CoM) | G | Shards gained this week x2 | Farmhouse currency |
| Tangible Legacy (FE) | G | Heirlooms gained this week x2 | Building currency |

**Town activity events**

| Event | G/B | Effect | Touches |
|---|---|---|---|
| A Job Well Done | G | One free armour upgrade | Blacksmith |
| Lost and Found | G | One free weapon upgrade | Blacksmith |
| Caregivers Convention | G | Sanitarium free | Quirk/disease treatment |
| Medical Breakthrough | G | Sanitarium medical devices free | Sanitarium |
| Nomad New Year | G | Trinkets -50% | Nomad Wagon |
| Labour Force | G | One free building upgrade | Building |
| All Saints Day | G | Abbey (Cloister, Transept, Penance Hall) free | Stress relief |
| Mardi Gras | G | Tavern (Bar, Gambling, Brothel) free | Stress relief |
| A Ray of Sunlight | G | All stress relief 33% more effective | Stress relief |
| Town Fair | G | All stress relief and Sanitarium free | Stress, quirks |
| One Good Week | G | Idle heroes +200% passive stress heal ("affects only idle heroes") | Rewards leaving heroes unassigned |
| Outdoor Enthusiasts (FE) | G | Two free camping skill upgrades | Survivalist |
| A Bargain for Twice the Price (FE) | G | Trinket sell value x2 | Selling |
| Wellness Program (FE) | G | One negative quirk removed per idle hero | Idle heroes |
| Twinkle in Her Eye (FE) | G | First trinket bought -80% | Nomad Wagon |
| The Miserable Dark | B | All stress relief less effective | Stress relief |
| Absent Abbot | B | Transept locked; Cloister and Penance Hall -50% | Abbey |
| Cell Cleaning | B | Penance Hall locked; other two -50% | Abbey |
| Noisy Repairs | B | Cloister locked; other two -50% | Abbey |
| Daylight Robbery | B | Gambling Hall locked; Bar and Brothel -50% | Tavern |
| Empty Kegs | B | Bar locked; other two -50% | Tavern |
| Laundry Day | B | Brothel locked; other two -50% | Tavern |

**Hero and recruit events**

| Event | G/B | Effect |
|---|---|---|
| A Day Long Awaited | G | Stagecoach +6 recruits this week |
| Antique Roadshow, Call of the Crusade, Holy Gathering, Leper Colony, Revelry, Rumour of Riches, Wyrd Council, Ashes to Ashes (FE), Blood Pilgrimage (CC), The Adder's Kiss (SB) | G | 2 extra recruits of one named class (Antiquarian, Crusader, Vestal, Leper, Hellion, Bounty Hunter, Occultist, Runaway, Flagellant, Shieldbreaker) |
| A Gibbous Moon, Archery Tournament, Eat the Rich, Idle Busking, Laying Low, Militia Training, Rats Among Us, The Plague, Organized Militia (FE) | G | Idle heroes of one class (Abomination, Arbalest/Musketeer, Grave Robber, Jester, Highwayman, Man-at-Arms, Houndmaster, Plague Doctor, Duelist) gain 1 Resolve level |
| Blood Scourge (CC) | N | Flagellant arrives; week 5 only, once |
| A Desert Wind (SB) | G | 1 Shieldbreaker; after week 3, once |
| The Fire's Edge (FE) | G | 1 Duelist + 1 Runaway; after week 5, once |
| Experienced Hero for Hire (CoM) | choice | Pay 20 shards for a resolve-6 fully upgraded hero |

**Special and plot events**

| Event | G/B | Effect |
|---|---|---|
| A Thief in the Night | B | Shrieker steals 8 trinkets; opens a plot quest to get them back. Players hate the loss: "I'm really pissed, cause they were very good" (https://steamcommunity.com/app/262060/discussions/0/4699035455825445574) |
| Shrieker's Prize | N | Plot quest in the Weald to take the Shrieker's hoard |
| Brigand Incursion | B | Plot quest "Wolves at the Door". Skip it and "Vvulf will destroy three of your building upgrades"; retreat kills one hero |
| From Beyond | choice | Resurrect 1 of 3 dead heroes (keeps resolve, loses upgrades) |
| A Maddening Whine (CC) | B | Week 3 only: opens "Burn the Hives"; stress relief -30% |
| The Town is Abuzz! (CC) | B | Repeats each week until Burn the Hives is done: stress relief -10%, activities slightly worse |
| Heresy in the Blood (CC) | B | Fanatic may hunt the next party if 2+ cursed heroes go (20%, 75% with 4) |
| A Veil Lifted (CC) | G | Cures Crimson Curse; after beating a Court boss |
| Cornerstone (CC) | G | +1 blueprint; weeks 7 to 10, once |
| Crystaline Focii (CoM) | choice | Pay 30 shards: every roster hero -50 stress |
| Shard Harvest (CoM) | G | +25 shards |
| They Made a Tonic (CoM) | choice | Pay 30 shards: cure one disease per hero |

Count: roughly 71 wiki entries, about 13 bad. Of the routine (non-plot) bad events there are only 9: Lost Shipment, The Dark is Rising, The Miserable Dark, and the six lockdowns. The good-to-bad skew is deliberate enough that the wiki tells players to turn frequency up.

### 1.3 DD2 (brief)

- Main DD2 campaign has no town; between regions there is the Inn (inn items) and road events. I did not find a weekly event layer there [M].
- **Kingdoms mode** (2025) has a real equivalent: "Every day, there is a chance that an event will occur. Each event lasts for one day." About 65 events, global or for one biome, with gates such as "Once per Kingdoms Campaign", "Cannot Spawn on Escalation 1", "Requires 1 or more Sieges on the Map". [V] https://darkestdungeon.wiki.gg/wiki/Kingdoms/Events
  - The shapes are mostly rate knobs on the next trip: Silver Lining / The Gloaming (flame drain -33% / +33%), Scout Network / Forgotten Pathways (scouting +100% / -100%), Easy Street / Road Warriors (road battles -100% / +100%), Merchant Road (double shop stock), Rousing Speech / Lethargic (start-of-combat buffs/debuffs), Surplus Supply (+20 inn materials), Hot Baths (fatigue heal), Survival Seminar ("stationed heroes" +20% DMG, which rewards the heroes left behind), Defensive Advantage (delay sieges 3 days).
  - Almost every bad event has a good twin (Silver Lining/Gloaming, Easy Street/Road Warriors, All Quiet/No Quarter, Pride & Service/Beleaguered).
- Sieges are telegraphed with countdown timers and can be answered two ways (station heroes, or go there and fight now). [V] https://darkestdungeon.wiki.gg/wiki/Siege

---

## 2. Design lessons from DD town events

1. **The event re-prices the week's menu; it does not add a task.** About 80% of DD events are "this building is free / cheaper / closed / better this week" or "this region pays more next quest". The player's planning phase is already "which buildings do I spend on, which dungeon do I enter", so the event slots straight into a decision the player was going to make anyway. That is why it works with a short planning phase. [V, from the event table]
2. **The bad events are lockdowns with a detour built in.** Each lockdown closes one of three stress buildings and makes the other two -50% (Empty Kegs: Bar closed, Gambling Hall and Brothel half price). The bad event never removes the need's answer. It moves the answer to a different slot and even makes the detour cheaper. Hero quirks (a hero who refuses the Brothel or likes the Bar) make the detour a real puzzle. [V wiki; quirk link M]
3. **Supply events change the length of the expedition.** Bumper Crop makes a long, supply-heavy dungeon cheap this week; Lost Shipment halves what you can buy, so players take a short dungeon instead: it "basically removes the possibility of running a long dungeon that week". This is the cleanest "bad event = plan adjustment" in the game. [V-weak Steam 135508398032165927]
4. **Region buffs steer the quest pick.** The four "+33% Resolve XP and +15% DMG in region X" events are a nudge toward one quest without forcing it. They work because quests in several regions are always on offer. [V]
5. **"Idle" events reward the heroes you did not send.** One Good Week, Wellness Program and the nine class Resolve events only hit idle heroes. That gives meaning to the bench and to which hero you keep home. Airaider's home-job roster is the same shape. [V]
6. **Effects are scoped and reminded.** "This week" or "next quest", never vague, with an indicator on the embark screen as a reminder. [V-weak]
7. **Gating keeps early weeks clean.** The weighted deck has `minimum_week` and progress requirements, and early story events are pinned to week 3 or 5. The first weeks teach the base loop; events join once the loop is known. [V]
8. **Frequency is low and mostly good.** Weight ~3, one event per 8 to 10 weeks in one player's report, and the wiki advises "plentiful" "because most events are positive". DD's events are spice, not a weekly rule. Airaider wants an event every week, which is a much denser cadence than DD's. [V-weak]

**Where players found them annoying (all [V-weak], Steam):**
- *Useless at the wrong time.* "Can you please remove this useless town event?": class-recruit events give level-0 heroes, so late-game they are dead weight. "If they stopped spawning after week 30 or so, I'd be okay with that." Another player: "just another way to restock characters of a certain class." Lesson: events need a late-game version or an expiry, and their value has to scale with progress. https://steamcommunity.com/app/262060/discussions/0/1473095331501457003
- *A repeating nag.* The Town is Abuzz repeats every week until a quest is done: "How the F*& do I make it stop?" The player ended up turning events off. A repeating bad condition that you can only clear by doing a quest feels like a fine, not a choice. https://steamcommunity.com/app/262060/discussions/0/1727575977544495874
- *Loss without a choice.* A Thief in the Night takes 8 trinkets before the player can act. It is the most resented event. https://steamcommunity.com/app/262060/discussions/0/4699035455825445574
- *Tone.* A commenter said a festival breaks the bleak mood (search snippet, thread not opened).
- *Slot theft.* A DLC-advert event takes the week's slot from a real event. https://steamcommunity.com/app/262060/discussions/0/2278205083644751036
- *Invisible rarity.* A player believed "events were supposed to happen every week" and thought the system was broken during a long gap. https://steamcommunity.com/app/262060/discussions/0/3247562523078280466

---

## 3. Other games with a between-missions phase and start-of-turn conditions

| # | Game | Conditions per turn/week | Lesson for airaider | Mark |
|---|---|---|---|---|
| 1 | **Battle Brothers** | Settlement "situations": direwolves make villagers disappear, "which influences both the number of recruits available and the prices you get"; raided granaries make food "scarcer and more expensive"; later 23 more (city fairs, mine cave-ins or rich veins, fishing nets filled or lost, executions and holidays, refugees). Contracts can cause or clear them ("Hunting the threat resolves the situation"). Ambushed Trade Routes raise sell prices there. | The condition is a local price/recruit modifier tied to a place, and a contract can be its cure. Best mirror for "trade or need changed, answer with a quest". | [V] https://battlebrothersgame.com/dev-blog-95-contract-changes/ ; [V] https://www.gamebanshee.com/k4hp6 ; [V-weak] https://steamcommunity.com/app/365360/discussions/0/1649918058731675996 |
| 2 | **XCOM 2** | Each month 3 upcoming Dark Events are shown ahead of time (e.g., ADVENT Midnight Raids: recruit cost x2 for a month; Rural Checkpoints: supplies -50%; Alien Cypher: intel costs x2). A Guerrilla Op cancels one; the op screen offers several, each tied to a different Dark Event. | Telegraph the bad event and let the mission choice be the counter. The menu of "which bad thing do I stop" is the decision. | [V] https://www.gamepressure.com/xcom2/dark-events-game-mechanics/z78546 ; op menu [M] |
| 3 | **Frosthaven** | Outpost phase each week: mark the calendar, draw one Outpost Event from the season's deck (summer vs winter, 10 weeks each), "collectively choose an option, then resolve only the chosen outcome". Winter decks are harsher and include attacks on buildings. | One event per week from a deck that changes with the season; each card is an A/B choice. The closest weekly-town analog to airaider. | [V] https://lehi-innovation.github.io/boardgame-rules/rules/frosthaven/ ; [V] https://cephalofair.com/pages/welcome-to-frosthaven (search snippet) |
| 4 | **DD2 Kingdoms** | One-day events, global or for one biome; rate knobs with good twins; sieges with countdowns. | Pair every bad knob with a good twin of the same knob, so the player learns one rule. | [V] see 1.3 |
| 5 | **Against the Storm** | Seasons loop Drizzle/Clearance/Storm; positive "Forest Mysteries" run in Drizzle, negative in Storm, none in Clearance; 1 to 2 positive and 3 to 5 negative per game, known from the start; negatives need a Hostility level to switch on. | Show the conditions in advance; gate bad ones by a meter the player controls. | [V] search snippets of https://wiki.hoodedhorse.com/Against_the_Storm/Storm_Season (pages 403) |
| 6 | **Pathfinder: Kingmaker** | Kingdom events arrive as cards: Problems (failing lowers stats) and Opportunities (no penalty if missed), each with a deadline; you assign an advisor whose stat and personality decide the roll. | Assigning a person to an event card is the answer, and missing an opportunity costs only the reward. Maps to "assign a merc to the event's job". | [V] https://space4games.com/en/games-en/pathfinder-kingmaker-kingdom-and-advisors-guide/ |
| 7 | **Dragon Age: Inquisition** | War table operations: choose which advisor (Cullen, Leliana, Josephine) handles it, then a real-time timer; result and reward differ by advisor. No weekly conditions. | A "which approach" menu on one event: same problem, three answers with different costs. | [V] search snippets (Prima, segmentnext) |
| 8 | **RimWorld** | Game conditions: Cold snap (-20 C, 1.5 to 3.5 days, 30-day cooldown), Heat wave, Solar flare (powered devices off), Toxic fallout (not before day 60), Volcanic winter, Eclipse, Psychic drone (mood). Each has stock counterplay (heaters, food stockpile, generators). | Conditions have duration, cooldown and an earliest day; the answer is a reserve built earlier. | [V] https://rimworldwiki.com/wiki/Events_Guide |
| 9 | **Persona 5** | Daily weather: Pollen Warning (Shadows doze off in negotiation), Heat Wave (enemies start Burned), Flu Season, Rain (rare Personas, better chests). Shown on the calendar. | Weather changes which dungeon/activity is worth doing today; flavor-cheap, mechanically small. | [V] https://samurai-gamers.com/persona-5/weather-conditions-guide/ (snippet) |
| 10 | **Stardew Valley** | Daily luck set at the start of the day; the TV Fortune Teller tells you the tier ("The spirits are very happy today!"); weather channel forecasts tomorrow. | A morning report the player can read or skip, that changes which activity is worth it today (mining on lucky days). | [V] https://stardewvalleywiki.com/Daily_Luck (snippet; page 403) |
| 11 | **FTL** | Beacon hazards: asteroid field (periodic hits), ion/plasma storm (reactor at half), nebula (slows the rebel fleet), shown before you jump. | The hazard is visible on the map, so it becomes a route choice, and some hazards help as much as hurt. | [V] https://ftl.fandom.com/wiki/Plasma_Storm (snippet) |
| 12 | **Animal Crossing: New Horizons** | Weekly turnip market: buy on Sunday, prices move daily in one of four hidden weekly patterns, turnips spoil after a week. | A weekly trade condition with a deadline creates a real buy/hold/sell decision. (But it is a hidden-pattern guess game, which airaider rules out.) | [V] https://nookipedia.com/wiki/Stalk_Market (snippet) ; https://mcpower.github.io/turnips/info |
| 13 | **Moonlighter** | Items can be in high demand ("Perfect Price (Popular)"); rich customers pay more; disputed by players. | Demand spikes on one good make selling a choice; must be readable or it feels random. | [V-weak] https://allthings.how/moonlighter-price-guide-perfect-selling-prices-for-every-item/ |
| 14 | **Recettear** | News announces item crazes/booms and slumps; prices shown red when hot. | A "market trend" headline at the day start tells the shopkeeper what to stock. | [V-weak] Steam guide snippets (https://steamcommunity.com/app/70400/discussions/0/882957625901874049) |
| 15 | **This War of Mine** | The radio gives weather warnings and economy news; coffee price "is now correlated with radio announcements". Cold-snap/winter and crime-wave periods are announced. | A daily report announces the next condition, so the player stockpiles. | [V-weak] https://www.gogdb.org/product/1207666873/releasenotes ; radio content [V-weak] encyclopedia snippet |
| 16 | **Kingdom Two Crowns** | Blood moons: the music and red sky warn first, and the Greed keep attacking after dawn. | An audio/visual warning before the bad night lets the player prepare walls. | [V-weak] fan guides (search snippet) |
| 17 | **Don't Starve** | Hound attacks every ~5 to 8 days early, with a 120 s growl warning that shrinks over time. | A predictable rhythm plus a short warning; difficulty grows with time survived. | [V] https://dontstarve.wiki.gg/wiki/Periodic_hound_attacks (snippet) |
| 18 | **Fire Emblem: Three Houses** | Weekly calendar: weekdays teach, Sunday is a free day (Explore, Seminar, Battle, Rest); the calendar marks holidays, birthdays and special events; lost items to return. Activity points cap what you do. | A weekly planning budget with calendar specials that change which free-day activity is best. | [V] https://www.imore.com/how-get-most-out-your-free-days-fire-emblem-three-houses ; https://samurai-gamers.com/fire-emblem-three-houses/free-day-activities/ (snippets) |
| 19 | **Sultan's Game** | Each week a Sultan card sets a task due within 7 days; failure ends the run; a new deadline starts on completion. | A weekly demand with a deadline is the spine of the week. Too harsh as an event; fine as a request (airaider's Contracts Office already covers this). | [V] https://3rd-strike.com/sultans-game-review ; https://deltiasgaming.com/?p=191485 (snippets) |
| 20 | **Frostpunk** | Temperature forecast for the coming days; cold drops and the Great Storm announced ahead, so the player stocks coal and upgrades heaters. | The forecast is the event: shown days ahead, answered with stock. | [M] (search found no usable source) |
| 21 | **Football Manager** | Weekly: injuries, international breaks take players away, morale swings, fixture congestion. | A "who is unavailable this week" condition forces roster rotation. | [M] |
| 22 | **The Oregon Trail** | Weather, illness, broken wagon parts at the start of travel days; answer with pace, rations, spare parts. | Stored spares as the answer to a bad event. | [M] |
| 23 | **Crusader Kings III** | Plague approaching events, county modifiers lasting months. | Long modifiers on a place; too slow for a weekly loop. | [M]; vanilla plague events [V-weak] patch-note snippet |
| 24 | **Banished** | Weather and disease without forecast; tornado. | No warning plus no counter feels unfair; avoid. | [M] |
| 25 | **Wartales / Mordheim** | No weekly condition system found in sources. Mordheim has a smuggler shipment demand with a deadline [M]. | Not useful here. | searched, not found |
| 26 | **Slay the Spire / Hades** | No town-week conditions; Neow's opening blessing (StS) is a "pick one of several start-of-run modifiers". | A start-of-period pick-one modifier is a lighter cousin of a weekly event. | [M] |

Verified (V or V-weak): 19 games (rows 1 to 19). Memory only: 6 rows (20 to 24, 26). Searched with no useful result: Wartales, Mordheim.

---

## 4. Catalogue of concrete event shapes

| Pattern | What it changes | G/B | Decision it creates | Source example |
|---|---|---|---|---|
| Free service | Price of one building/job to 0 this week | G | Use that building now, even if you would not; push a hero through it | DD Town Fair, All Saints Day, Mardi Gras, Caregivers Convention |
| Discount | Price -50% | G | Buy now vs later | DD Nomad New Year, Supply Run; Kingdoms Merchant Road |
| Lockdown with detour | One option closed, siblings discounted | B | Re-route to the sibling; reshuffle who goes where | DD Empty Kegs, Absent Abbot, Laundry Day |
| Effectiveness up/down | Output of an activity ±33% | G/B | Do more or less of it this week | DD A Ray of Sunlight / The Miserable Dark |
| Supply quantity cap | Purchasable stock -50% | B | Shorter quest, or draw on stored supplies | DD Lost Shipment |
| Free upgrade token | One free upgrade | G | Which item/building gets it | DD Labour Force, Lost and Found, A Job Well Done |
| Region/quest bonus | Rewards or power in one quest type, next quest | G | Pick that quest | DD Sunshine in the Thicket; Kingdoms Survival Seminar |
| Quest malus | Next quest harder (Virtue -15%, enemy buff) | B | Pick a safer quest or a stronger squad | DD The Dark is Rising; Kingdoms The Fire Rises |
| Bench bonus | Benefit only to idle/stationed units | G | Who stays home | DD One Good Week, class Resolve events; Kingdoms Survival Seminar |
| Recruit surge | +N recruits, or a named class | G | Hire now; swap a weak merc | DD A Day Long Awaited, Call of the Crusade |
| Double yield | One currency/output x2 this week | G | Shift work toward it | DD The Lights, Tangible Legacy |
| Sell price up | Selling value x2 | G | Sell stock now | DD A Bargain for Twice the Price; BB Ambushed Trade Routes |
| Local scarcity | One good scarce and expensive at one place | B | Buy elsewhere, or use stock; a contract clears it | BB raided granaries |
| Supply drop | Income -50% this period | B | Spend reserves | XCOM 2 Rural Checkpoints |
| Cost doubler | One action costs x2 | B | Delay it or pay | XCOM 2 Midnight Raids (recruits), Alien Cypher (intel) |
| Telegraphed threat, one counter | Several bad events shown, the mission choice cancels one | B | Which to stop | XCOM 2 Dark Events + Guerrilla Ops |
| Twin knob | A rate ± the same amount | G/B | Same rule, read once | Kingdoms Silver Lining / The Gloaming |
| Paid opportunity | Pay a currency for a one-off big effect | choice | Spend or keep | DD Crystaline Focii, Experienced Hero for Hire |
| Pick 1 of 3 | Offer three, take one | G | Which | DD From Beyond; StS Neow [M] |
| A/B card | Two answers with different costs | choice | Choose | Frosthaven outpost event |
| Assign-to-event | Put a person on it; their stat sets the result | choice | Whom to spare from other work | Pathfinder Kingmaker; DA:I war table |
| Delay/haste | Push a deadline or threat by N days | G/B | Use the window | Kingdoms Defensive Advantage, Safekeeping |
| Opportunity quest | An extra optional quest with loot, this week only | G | Take it instead of the planned quest | DD Shrieker's Prize |
| Ultimatum quest | Optional quest; skipping costs something | B | Answer now or accept loss | DD Wolves at the Door (skip = 3 upgrades lost) (outside airaider's first-list rules) |
| Weather/day mood | Small combat or activity modifier tied to a day | G/B | Which activity today | P5 Heat Wave, Rain; Stardew luck |
| Forecast | The next condition shown ahead | B | Stockpile | Frostpunk [M]; This War of Mine radio |
| Season deck | Deck swaps by season, harsher in winter | — | Plan the year | Frosthaven; Against the Storm |
| Persistent until fixed | Repeats each week until a task is done | B | Do the task (players hate it) | DD The Town is Abuzz |

---

## 5. Five most useful findings for airaider (short)

1. DD's routine events are price, access and effectiveness knobs on buildings the player already chooses between this week, plus a "next quest" region bonus. No new task. That fits airaider's home jobs and quest pick one to one.
2. DD's bad events are answerable by design: the six lockdowns close one of three options and halve the price of the other two. Lost Shipment turns into "take the short quest". This is the template for "bad = plan adjustment".
3. DD runs a weighted deck with per-event `base_chance`, a pity increment, cooldown in weeks and `minimum_week`/progress gates, one event slot per week, with early story events pinned to week 3 or 5. Airaider can copy that structure as a data table.
4. DD is sparse (about one event in 8 to 10 weeks on default) and skewed good. Airaider wants one every week, which is denser than DD, so the weekly pool needs many small knobs (DD2 Kingdoms' daily one-day events with good/bad twins are the better density model).
5. Complaints are about value that does not scale (level-0 recruits late), repeating nags, and losses without a choice. Events need late-game versions and should never repeat as a fine.

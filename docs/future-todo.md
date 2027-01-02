# Future gameplay TODO

Designer ideas recorded for later consideration. These are not approved implementations or additions to the current balance pass. Current playtest balance feedback lives in [balancer-todo.md](balancer-todo.md).

**What is left for v6, on one page: [v6-todo.md](v6-todo.md)** (D-1103 point 3556). An entry here keeps the exact words and the details; a v6 entry also gets its row there.

## FT-001 — Deadline request system

**Status:** superseded and built: the Contracts Office board (D-0405, D-0418) and the captives and training rework (D-1094, D-1096; design/captives.md, training.md) replaced D-0389's request handover · **Reported:** 2026-11-06

Read D-0389 plus design/requests.md and training.md. Prisoners for preparation/permanent sale only; Thralls workforce/loans. Unified teacher WP, one/two students. Docile earned by Intimidation-led preparation then permits prisoner skill lessons; other lessons do not require Intimidation but benefit. No prisoner character EXP/Terror ceiling. Mercs/Thralls retain real level/EXP and support-limited effective HP; wages real, XP bar holds one level of overflow (D-0390; supersedes D-0389's cap+1 rule). Build order and gold paths: D-0390/D-0391. Skill requirements/goals/caps use BASE learned level before modifiers, independent of actor-level ceiling. War Room-unlocked costly ticket leanings, separate random Contracts/longer Prisoner Orders, ordinary forge commissions and required weekly-report batch flavor retained. Exact tuning/defaults and next sequence in D-0389. No new system implemented; factions after v5 FT-006, rejected types stay rejected.

## FT-002 — Achievement-like objectives

**DROPPED (2026-12-27, D-1103 point 2992), the designer:** "i think we can ditch achievements -- goals IS achievements". The goals (FT-132) do this job, the very hard ones too. What stands below is history.

**AFTER EARLY ACCESS now (2026-12-25, D-1103 point 2566), the designer:** "achivements also after early access, only the tutorial-ish one will be in game". The tutorial goals are FT-132.

**Status:** for Early Access (D-1103 point 905); placement was discussed in D-0364 (superseded by D-0366) · **Reported:** 2026-11-05

Objectives such as hiring a mercenary could supply extra direction and rewards. Record this broader system for later; the current Prestige ladder/integration proposal is [D-0364](decisions/D-0364-show-prestige-milestones-with-an-opening-motivation-and-cont.md), not approval to build a full achievement system now.

**What they give:** points for the avatar, for good ([design/new-company.md](design/new-company.md)). The very hard ones carry the stretch from 100 to about 160 (point 2923). The designer (point 907), verbatim: "achievements will depend on the achievements, some are locked behind hard only. but no need design this for now, as always achievement is the FINAL thing implemented in games".

## FT-003 — Random weekly events

**Status:** built (D-0417; reworked as Events part 1 and 2, D-1126, D-1127; one event a week from week 10, D-1153) · **Reported:** 2026-11-05

Events include favorable opportunities and adverse conditions, independently of the request-unlocking building and request generation. Proposed examples include extra harvest/hunting, favorable trade, heavy rain, crop trouble and temporary Morale pressure. Start at the beginning of a week around week3–5, never at game start, with Darkest Dungeon town events as the reference. Exact onset/frequency/effects remain undecided. Draft this list after the request-list review. Show conditions on main planning screen/forecast. Engine fixes mechanics; AI writes presentation.

## FT-004 — Opening story motivating Prestige

**Status:** designed, its concept art accepted (D-1103 point 2954); to build in v6: one popup with a picture and a few lines, as in RimWorld; [new-company.md](design/new-company.md), "The opening story" · **Reported:** 2026-11-05

A short opening sequence/story could establish why the company wants Prestige and recognition. Prestige remains the visible v5 goal, but story presentation is deferred to keep v5 focused on its core loop.

## FT-005 — Contextual needs/pressure hints

**Status:** dropped (D-1103 point 334: "hints about needs and pressure are not needed, if we need we can add a \"time limit\" in scenario (eg a yearly rent payment, etc)") · **Reported:** 2026-11-05

Contextual explanations for Prestige production, Morale/food and workforce bottlenecks, linked to useful actions. The underlying game remains needs-driven; extra guidance UI waits until after v5.

## FT-006 — Factions and requests tied to them

**Status:** built (factions D-1124, D-1137; the world map D-1125) · **Reported:** 2026-11-05

Add factions later; requests could come from named factions and connect to relationships and differing interests. Persistent reputation, competing employers and faction-specific demand/rewards are possible future design questions, not accepted mechanics. V5 requests work without factions. Do not introduce a v5 faction dependency or revive rejected sponsored expeditions/paid burdens through this TODO. Designer's verbatim instruction is in D-0376.

**2026-11-25 (D-1103 point 336), the effect of factions:** "its effect is adding special quests / requests / events. special quest for example can have a special mod that halve all damage, but quadruples damage by a certain non combat skill (eg negotation), and other similarly "weird" mods." So a faction brings its own special quests, requests and events. A special quest may carry a rule-bending mod that changes which skill wins.

**2026-11-23 (D-1103 point 203):** the designer, verbatim: "plas add todo to add factions featuer, done at the same time with relationship after v5 maybe." So factions are built together with relationships (FT-007), probably after v5. On locations, Claude's answer: a faction need not redraw the location art. Its presence can be its banners and marks drawn on a room by code, or a faction-run enemy type (Soldiers, Inquisitors, Cultists, Bandits are faction-like already), so the location rooms stay faction-free. The E-0398 room prompts keep named heraldry out for that reason.

## FT-007 — Merc relationships

**Status:** built (relationships and the Morale moodlets, D-1123) · **Reported:** 2026-11-14

The designer, during the 2026-11-14 playtest, verbatim: "add a future todo: merc relationship". Nothing more was said about its shape. Related ideas already on record and not built: events that involve certain mercs (FT-018, idea only); the quest and end-of-week dialogue already lets mercs answer and name each other (D-0358, D-0590). The design (what a relationship is, what it changes, how it is shown) is the designer's to open.

## FT-008 — Body type as a trait

**DROPPED (2026-12-30, D-1103 point 3938), the designer:** "body type as trait is never planned, remove."

**Status:** future todo, a question to settle, not designed · **Reported:** 2026-11-14

The designer, during the 2026-11-14 playtest, verbatim: "also pls add to TODO whether we want to add body type to traits." What exists: every picture in the unit art table (E-0208, 540 rows) has a `body` (hunk, curvy, slender, bara, voluptuous, musclegut, athletic, bear, lean, thick, mature); a merc's body traits in the game (Strong / Weak, Tough / Frail, Fat / Skinny and the like, with attribute shifts) are rolled apart from the picture, so a merc rolled Fat can be drawn slender. The question: whether the picture's body type becomes a trait (shown, perhaps with an effect), and whether the rolled body traits should follow the picture. Related: D-0615's question of whether the picture's archetype becomes the merc's personality.

## FT-009 — Rework how quest difficulty is determined

**Status:** built (D-0991, D-0997, E-0370; design/quests.md) · **Reported:** 2026-11-14 · **Designed together with FT-015** (battle tonics; designer 2026-11-17)

The designer, 2026-11-14, verbatim: "pls add todo on the quests to rework how the difficulty is determined. right now its based on threat level, which means its possible to go into death spiral etc. not now, at final stages of v5 or after." What exists: the board's quest level comes from the world level, the land's threat, which grows with the base's progress (Prestige rungs paid) and not with the squad, held within a band around the board squad's fighting level (`docs/design/quests.md`, D-0507, D-0520, D-0521). The worry: a company that falls behind its threat level (losses, deaths, a weak squad) keeps meeting quests it cannot win, which costs it more, a death spiral. To design then: what difficulty should follow instead of, or beside, the threat level.

**The designer's notes for the quest rework (2026-11-18, verbatim; notes only, not designed):** "pls also add notes for quest rewaordk later. basically: initially only easy quests (three easy) are shown. an upgrade later unlocks medium, makit it 2 easy 1 medium. later 1 easy 2 mediu, another upgrade 1 easy 1 medium 1 hard. then the nightmare difficulty. medium requires "battle item" that we'll expand later, hard requires MULTIPLE battle items, while ngithamre requires both good battle items and a good merc. just put as notes for now"

- **The board grows by upgrades.**
  - At the start it shows three easy quests.
  - An upgrade opens medium: 2 easy and 1 medium.
  - Later the board shows 1 easy and 2 medium.
  - Another upgrade shows 1 easy, 1 medium and 1 hard.
  - Then the nightmare difficulty.
- **What each difficulty asks for:**
  - medium asks for a battle item (FT-015's battle tonics, to be expanded);
  - hard asks for several battle items;
  - nightmare asks for good battle items and a good merc.

## FT-010 — A very rare endgame item that raises a skill's star

**Status:** built as the raise items (design/currency.md; D-1103 point 3, D-1120) · **Reported:** 2026-11-14  · **When built:** the last layer of features (D-0968)

**The design process:**
1. **The items have a rarity of their own, and it is the highest star they can raise a skill to.** The designer, 2026-11-17, verbatim: "these currency items must have rarity too indiciating max rarity it can raise the skill into". A 3★ item raises a skill no higher than 3★, a 5★ item to 5★.
2. Then design what each use raises (half a star or a whole one), which skills it works on, and whether the cap rises with the star (D-0298: 4 levels a star plus 1).
3. Then where they come from: **some are given out as Prestige rewards** (the designer, 2026-11-17, verbatim: "we can GIVE OUT some of these items as pretige rewards"), the rest are rare drops. Decide how many of each rarity a game hands out.
4. Design them with FT-012 (the orbs) as one family of currency items.
5. The balancer then counts them in the spine's rising worker star (D-0937). **For now (D-0950, designer):** the spine assumes about 2 items a run that raise a skill to 4★; the designed count replaces it.

The designer, 2026-11-17, verbatim: "ok put todo: we should start designing the "increase star rarity" endgame items. we can GIVE OUT some of these items as pretige rewards", then: "but todo not now, and the todo should start with thd esign process, in particular, that these currency items must have rarity too indiciating max rarity it can raise the skill into". The context: Morale's price is fixed and the level requirement climbs steeply (D-0936). A worker's Job skill stops at its star cap (D-0298), so better workers are the midgame and late-game lever (D-0937). These items are the other way up: they raise the star of a merc the player already has, which fits "units are grown, not replaced" (D-0468).

The designer, 2026-11-14, on finding the gold-and-goods Skill Star-up button, verbatim: "YOU CAN RAISE STARS???? ISNT THAT BROKEN?" and "it should be via a very very rare item in endgame that we havent implemented isnt it?" (D-0632). What exists: the star-up code (`v5/src/engine/roster/starup.ts`, half a star a step to 5 stars) switched off by `P.starUp.on`; the earlier v3/v4 ideas of a star-up item (D-0029, D-0037 in the archive). To design then: what the item is, how rare, where it drops, and whether it raises half a star or sets a star.

## FT-011 — Major UI rework: the roster as an always-there card tray; assign by dragging cards

**Asked for TONIGHT (2026-11-15), the designer, verbatim:** "pls add major UI rework to todolist tonight: things like rimworld, sultan game, keeps the mercs list as a "always there" (either top or bottom). i think we want similar to sultan game where we keep all mercs/thralls as cards at the bottom of the screen, filterable by idle etc. Assignments can just drag the cards to the slots eg for quests and job assignment"

- Every merc and thrall as a card in a tray that stays on screen (the bottom, as in Sultan's Game), on every planning screen.
- Filters on the tray (idle, and the like).
- Assigning is dragging a card to a slot: a Job's place, a quest's squad slot (the base already drags faces to Job slots; the quest board picks by click today).
- References: RimWorld's colonist bar, Sultan's Game's card hand.
- Bears on: the base's bottom bar and idle bench, the quest board's squad picker and squad bar, the Job board, the roster screen. Text-UI parity stays (the text UI assigns by command).
- Same day, already done: the hover card column is gone (a right-click opens the unit card), the base grid is five buildings wide.

## FT-012 — "Orb of augmentation" and the like: rare items that add a skill to a merc

**Status:** built as the Add a skill items (design/currency.md) · **Reported:** 2026-11-16

The designer, 2026-11-16, verbatim: "add a future todo after or end of v5: "orb of augmentation" and the likes, e.g., "give a merc without combat skill a randomc obmat skill" or "give a merc with less than 3 non combat skill a non combat skill"."

- A family of rare items in the Path of Exile currency mould (the name is from its Orb of Augmentation), each with a condition on the merc and one effect: a merc with no combat skill gains a random combat skill; a merc with fewer than 3 non-combat skills gains a non-combat skill.
- They grow a merc the player already has, which fits "units are grown, not replaced" (D-0468).
- To design then: the list of items and conditions, whether the gained skill is random or chosen, its star, how rare and where they drop. Related: FT-010 (the rare item that raises a skill's star) and the Material currencies of forge.md rule 8 (Reforge, Lift, Add) are the same family and should be designed together.

## FT-013 — Idea pool: quests that reward events, and quests that cause a bad event when ignored

**Status:** idea only, not to be implemented · **Reported:** 2026-11-16 · **When:** for the quest design session with the designer

The designer, 2026-11-16, verbatim: "add to idea pool (not impl): quets can also reward events, and some quests if ignore trigger bad events"

- **A quest's reward can be an event**: besides gold, goods and Unknowns, winning a quest brings on a weekly event (the events of FT-003 and events.md).
- **Some quests punish being ignored**: a quest left on the board unsent triggers a bad event.
- Both give the board a reason to choose beyond pay and odds, which is what the designer finds missing in quests ("i dont get the "meaningful choice" i was hoping to get there, but we need to design this together"). Bring them to that session with the standing nightmare quest (D-0804) and the earlier idea of events that involve certain mercs.

## FT-014 — Give units MORE of a good for more Morale (the Song of Syx way)

**Status:** built (D-0929) · **Reported:** 2026-11-17

The designer, 2026-11-17, verbatim: "in fact pls add to tod about song of syx way: you CAN give them MORE. e.g, in song of syx, food needs can be increased later on to get more "morale""

- In Song of Syx, the player can raise how much of a need's good a citizen gets (a bigger food ration, for example), and that gives more happiness for more upkeep.
- Here it would mean a unit may draw more than one share of an item it gets: more units of the good a week for more Morale. With additive draws (D-0928), the cost is simply that item's X again.
- **The designer's shape (2026-11-17, verbatim):** "so for example, balancing wise the "wp cost per merc" for each tiered goods is per tier right? (eg say 0.1 wp for t1, 1 wp for t2, ...) -- when you unlock T2, there should be an upgrade that allows you to increase wood spending to T2 amount, which increases the morale amount apporpriately". So the steps follow the tiers. Once a need's T2 is unlocked, an upgrade lets a T1 item (wood, say) draw at T2's X, and that item then gives Morale to match. The same holds at T3 and T4. Claude's reading: Morale to match means about what a T2 item gives at that X.
- To design then: whether "more" is a per-item step (x1, x2) or a per-need setting; which needs allow it (food first); how much Morale each step gives; whether it unlocks later by a named upgrade (D-0799, unlock by clicking); how it shows in both UIs. Balance it against the spine (balance.md section 5) like any other draw.

## FT-015 — Battle tonics: items a unit carries on a quest, to change its outcome and give the player agency

**Status:** built as the battle items (D-0977 to D-0991; shown in play, D-1119) · **Reported:** 2026-11-17 · **Kept apart from the currency brainstorm** (designer) · **When:** together with FT-009, the quest difficulty rework, not with the currency items (the designer, 2026-11-17, verbatim: "no FT15 is together with FT9. FT16 is separate.")

While the currency items were being brainstormed (design/currency.md), I proposed a battle tonic: a consumable used on a merc before the squad leaves that buffs it for that one quest, for example more Power, or getting back up once from 0 HP. The designer, 2026-11-17, verbatim: "battle tonic is extremely good idea, it can be used to alter quest outcomes. pls put this idea somewhere, but not part of this brainstorming. but excellent idea, fixes a core issue with quests where player has no agency."

- **The concept (designer, 2026-11-17, verbatim):** "battle tonics concept is, when you assign units to quests, you can let them carry ITEMS. these are those class of items." So when the player assigns units to a quest, each can carry items, and battle tonics are the class of items carried. Each carried item works by a trigger in the fight. The designer's example, verbatim: "for example, you can design an item "healing draguht": first time a merc went down to less than 50% hp, heal 100 hp." So the healing draught triggers the first time its merc drops below 50% HP, and heals 100 HP.
- **The core issue it fixes:** the quest is an autobattle the player only watches. After picking the quest and the squad, the player has no say in how it goes. Tonics let the player spend something to tip a quest they care about.
- **The designer's starting idea for the quest rework (2026-11-18, verbatim; designed and built as the Quest Rework, quests.md):** "ok quest: create an artifact for this. my starting idea: we want, starting from medium quests, to make players bring a "combat item" with them. This can be healing draught, shuriken, basically things with effect of "when x, do y" to tilt the battle in their favor. the balancer should later balance itself so without this item, the quests likely fail, and with GOOD item selection and ok merc they can pass it. To minimize micro management, these items should take from GOODS instead, and the amount it take scales with (threat level? but scales with the reward and i think reward scales with threat level times number of mercs?). for hard quests you want two items, for nightmare you want three items AND good mercs combinations. For example, we can make the healight draught costs POTIONs. what do you think?" Then: "player are encouraged to bring the "correct" items depending on the fight. for example, if the enemies are weak to fire, they might want to bring the Fire Bomb. things like that?" Then, on the artifact's v1: "ok i think there should be an item slot per merc going to quest. the item they carry apply to them. for example, fire bomb can be adding a new [cooldown] attack based on their ranged skills, on ranged units only, dealing fire damage. healing draught is when they < 50% use  it, etc. what do you think?"
- To design then: how many items a unit carries, when they are used in the fight; what tonics exist (Power, a second wind, against a quest's twist or foe class), how they show on the win ring (`estimateQuest`, which simulates the real fight), where they come from and what they cost, and whether the auto-player uses them. Combat: [design/combat.md](design/combat.md); quests: [design/quests.md](design/quests.md).

## FT-016 — Timed base buffs as currency items (dropped)

**Status:** dropped (D-1103 point 468: "buff items are deprecated, remove them") · **Reported:** 2026-11-17 · The history below is kept as the record.

In the currency brainstorm (design/currency.md, D-0965) the designer kept items for the base, but as timed buffs: "base ones are good but should instead give a base "buff" for one week (need designing). e.g, buff "+20%" workyard effectiveness for 3 weeks." Then, verbatim: "base ones need thinking and designing later together with the "events" system, should be on the same wavelength. so just postpone but put in the v5 todolist."

- An item gives the base a buff for some weeks, such as +20% Effectiveness at one building for 3 weeks.
- The buffs and the weekly events (design/events.md: good and bad one-week conditions shown at the start of the week) should be on the same wavelength, so they are designed together.
- To design then: the list of buffs, how long they last, how they show beside the week's events, and their stars (D-0963: every item has one).

## FT-017 — Scenarios: a setting and a company theme for each game, replacing per-building theming

**Moved (2026-12-27, D-1103 point 2898): everything is in [design/new-company.md](design/new-company.md)**, the one document for starting a new company: the scenario and all it may change, the difficulty, your own merc, the companions, the home on the map, the name and the flag. **Status:** the system is accepted (point 2925); next its screens' concept art (point 2567), then v6 builds it. Early Access has the picker with one scenario (point 905). Not to forget when it is built: v5's theme menu on each building goes with it (D-0969).

## FT-018 — Events that involve certain mercs, and merc comments on the week's event

**Status:** idea, not designed · **Reported:** 2026-11-11 (moved here from NOW.md in the 2026-11-18 cleanup; FT-007 pointed at it)

The designer, verbatim: "IDEA (dont implement yet): some event should involve certain mercs. ALSO when generating comments / dialogues from mercs for end of week, should also generate merc commenting on the event in the same and put the comment at the start of week screen"

## FT-019 — Shelved art and pictures

**Status:** shelved · **Reported:** 2026-11-12 to 2026-11-15 (moved here from NOW.md in the 2026-11-18 cleanup)

- The Forge's building picture, the designer, verbatim: "forge picture shelved same as contract office until we get 4 buidllins".
- The Pasture's feed pictures (D-0904), the designer, verbatim: "in the image generation they just get different image depending on what they eat for flavor image, but later."
- Claude's idea: the Forge spends an essence to set a relic's Element.

## FT-020 — The Contracts Office's leans

**DROPPED (2026-12-30, D-1103 point 3944), the designer:** "contract office lean is deprecatd."

**Status:** designer idea, later · **Reported:** 2026-11-19 (D-1066 point 4, D-1068)

The designer, verbatim: "eventually we also want to add leans to contract offices." Leans like the War Room's targeting and the Inn's and the Captive Market's notices (D-1068), on the Contracts Office's board (which offers it deals). Not designed.

## FT-021 — Quest text nobody reads: rework or remove

**Status:** closed (D-1103 point 1186, E-0470: cards from written pools per LOCATION, no card call; the run call names the foes, point 1187) · **Reported:** 2026-11-21 (the NEW GAME playtest)

The designer, verbatim: "quest text is read by nobody, so probably need to rework or just remove it or something, its wasted ai tokens."

Claude's note, for when this is picked up: the quest card call (`v5/src/ai/prompts/quest.ts`, one call per board quest) does more than write the title and hook. It also picks the fight twists and check skills from the engine's deal, the Weak/Resist pair for Unknown foes, and names the foes and the boss, and the run call reads those names. Cutting the text means the engine picks those itself and the run call gets them from the engine. Not decided.

## FT-022 — Offline unit art: several work sprites a sheet

**Status:** designer note, later · **Reported:** 2026-11-22 (D-1103 point 5)

The designer, verbatim: "put in TODO: for the offline version we probably want multiple different work sprites so that the sprites are more useful on more mercs."

The fixed offline set is one sheet per race × gender × top skill, so a merc wears its top skill's work pose (work A/B) even while it works another Job. Several work sprites a sheet (one per likely Job, or per Job group) would let one sheet serve a merc at more Jobs. Not designed: how many, which Jobs, and the sheet layout (the D-0565 5x3 grid holds two work frames).

## FT-023 — Events: forecasts and a calendar

**Status:** built (the forecast's rumours and the calendar with years, D-1126) · **Reported:** 2026-11-22 (D-1103 point 7)

The designer, verbatim: "btw add todo later for events to add FORECASTS and CALENDAR so shortages etc are predictable."

Events (winter's halt, shortages and the rest) shown ahead: a forecast of what is coming and a calendar of the known dates, so the player can stock up and plan instead of being hit. Not designed; part of the event design (D-1102 point 1).

## FT-024 — Event idea: Enemy at the Gates

**Status:** designer idea, later (with the event design) · **Reported:** 2026-11-22 (D-1103 point 11)

The designer, verbatim: "(btw, add ideas for events: - enemy at gates: one of the quests become a difficult quest that if you do not do have a penalty, eg., cause a bad event to occur the next week)"

- **Enemy at the Gates:** as an event, one of the week's quests becomes a difficult quest. Leaving it undone has a penalty, for example a bad event the next week.
- It is a case of FT-013's "quests that cause a bad event when ignored", made into an event. With FT-023's forecasts and calendar the player could see it coming and get ready for it.

**2026-11-25 (D-1103 point 336):** "raids on base is already planned for events, marked as special quests that if not done bad things happen (see enemy at the gates)". This is the RimWorld raid in our form.

## FT-025 — Redo the research screen: more gamey

**Status:** designer note, later · **Reported:** 2026-11-22 (D-1103 point 20)

The designer, verbatim: "pls add todo to redo the research screen, its not very gamey yet. ui is not great, have to redo it later"

The research screen ([design/research-screen.md](design/research-screen.md)) works but does not feel like a game yet: redo its UI later (gamified, not a spreadsheet: icons, one key number, a visible goal).

## FT-026 — Targeting quest mods: foes that aim their hits past the front merc

**Status:** held for later (D-1103 point 134) · **Reported:** 2026-11-23

The designer, verbatim: "remove targeting mods for now, we have enough. can revisit them later if needed. easy and medium are plain." Earlier (D-1103 point 26): "we can later (put in writing for when we design them) add mods that cause attacks to hit mercs differently, e.g., \"hit the merc with the lowest hp\". we can add a battle item to counter it". Claude's proposal when it comes back: an ordinary T3 counter mod on the danger budget (+50% left on; its item, Taunt or similar, disables it and deals +20%, R99), one more option for the hard card's T3 slot. The pages: the artifact "Enemy Mods", balance.md R99.

## FT-027 — Quest locations need images

**Status:** in flight (D-1103 point 180: designing places and quest backgrounds is next) · **Reported:** 2026-11-23

The designer, verbatim: "so order is, engine picks athe prize first (not all prizes are allowed, it picks whats allowed to be in skill checks, i.e., the ones that has “entries“ in the prize -> node). also add a todo later: “quest location“ also probably needs images etc. anyways ill leave the node table etc to you overnight. try to make it so every skill can appear there. is there anything else before i let u work overnight?" A quest's location (where the line of fights and checks plays) probably needs its own images, like the obstacle nodes' (point 155). To design with the node images.

## FT-028 — Weapon points for sprite effects: the image model or a vision model, compared by cost

**Status:** idea for later (the designer, 2026-11-23, during E-0395) · **Reported:** 2026-11-23

The designer, verbatim: "(btw for the "making ai draw effects on sprite), just put this as idea for later: comparing $ between using image genrator to generate the points for teh swords etc, or usng text ai and just giving it the image and asking for coordinates". E-0389's weapon-only glow and trail need two points a frame (the hilt and the tip) on the wind-up and attack frames, and getting them automatically was its one unproven step (segmentation was the plan). Compare the cost and the hit rate of two ways: the image generator drawing the points (or a marked copy) when it draws the sheet, versus a text model with vision given the frame and asked for the coordinates. Check on E-0389's 50-frame trial set; below the confidence bar a frame falls back to the whole-body aura.

## FT-029 — The full game is full screen

**Status:** for the full game (D-1103 point 188) · **Reported:** 2026-11-23

The designer, verbatim: "finally, pls note that for the ful game, we want EVERYTHING to be full screen instead of having borders etc like in v5. i understand in v5 we do that because its a prototype." Every screen of the full game (the board, the run's stage, home, the menus) fills the window, without v5's framed panels and page borders. v5 keeps its prototype layout.

## FT-030 — Redraw the painted-in effects; the sprite generator draws none

**Status:** after v5 (D-1103 point 192) · **Reported:** 2026-11-23

The designer, verbatim: "(4) effects painted should be redrawn but yea later after v5. IF we settle with this, we update the sprite generator to not draw painted effects since itll be code-drawn." Most attack frames have a swoosh, trail, rings or a fire wave painted in, in a random colour (E-0389, E-0396). These clash with the effects drawn in code by element, and they cannot be cleanly removed afterwards. After v5, redraw the affected wind-up and attack frames clean. Once the code-drawn effects are settled, the sprite generator's sheet prompt asks for no painted effects.

## FT-031 — Choosing the game engine: what it must support

**Status:** decided for the v6 vertical slice. [D-1230](decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md) selects Godot 4 .NET after E-0438. Integrated graphics remains a production hardware check (D-1103 point 195) · **Reported:** 2026-11-23

The designer, verbatim: "ok just pls add a note for this when we later need to decide engine, has to support this. looks good!" (on E-0397's battle effects, which lagged on the designer's PC without a graphics card).

The engine must support:
- **The approved battle look** (E-0397, https://claude.ai/artifact/2GfFQAarbCSRSGRxsUZY1W):
  - GPU particles in the hundreds, with textures and flipbooks;
  - additive blending under a bloom pass;
  - mesh ribbon trails;
  - displacement (heat haze);
  - glow-outline and colour shaders on sprites;
  - E-0389's sprite shader (flash, tint, element overlay, aura).
- **Data-driven effects:** per-frame anchor points (grip, tip, origin, head) read from a data file, with effect recipes by element and move kind (E-0396).
- **Points for new images at import:** the anchors are read once when any image enters, including user-made and in-game ones (D-1103 point 196). So the import must cut the frames, make one cheap vision call a frame, check the points, and save them with the image. A failed read falls back to an aura.
- **Graphics settings** (Low, Medium, High) for bloom quality, particle count and render resolution, smooth on integrated graphics.
- **Full screen everywhere** (point 188, FT-029).
- **Parallax layers, with weather and light graded in code** (E-0395, E-0396).

E-0389 identified the two candidates. E-0438 implemented both from scratch and ran them on Ubuntu.

## Source and priority

Original future requests D-0362; after-v5 story/hints D-0365, faction ties D-0376 now retained in consolidated **D-0389**. Read D-0389 for final confirmed request/training/progression rules and explicit remaining details; older drafts/rolled-Docile recommendations are superseded history. Research E-0082–0085 supplies inspiration, not evidence of airaider balance. Request/event/refactor gameplay still unimplemented. Remaining design/events separately, main UI mock, agreed implementation, focused checks/fast balance, playtest.

## FT-032 — Quest mods that set the weather

**Status:** for when quest mods are designed (D-1103 point 248) · **Reported:** 2026-11-24

The designer, verbatim: "ALSO later when we add quest mods, it can affect the "weather". for example, an AMBUSH mod can guarntee smoky". The hook is in place: `Particles.dealWeather(type, rand, modWeather)` returns the mod's weather when one is given (v5/src/web/stage/particles.js). Each mod that sets one names a WEATHER kind; the location type's allowed list does not limit it.

## FT-033 — Effects later: a particle budget for crowded moments, colour-blind support

**Status:** dropped (D-1103 point 4057) · **Reported:** 2026-11-24

The designer, verbatim: "crowded moments is overcoding. do it later when needed." Claude's cut idea, for when a crowded fight actually slows or clutters: a per-scene particle budget by the quality setting (lingering and ambient effects thin first, the current hit's impact never), and units that overlap drawn back rank first with a beat's actors lifted to the front.

Also later, the designer, verbatim: "colour blind support is overcoding, later". The cut idea: each element differs in motion and shape as well as colour (fire rises and flickers, frost falls and spreads, storm jumps in jagged lines, dark draws inward, spirit drifts), so the elements read without colour.

## FT-034 — Two versions of every sprite and curio, labelled for a settings toggle

**Status:** enemies have both; the recruit and captive curios get their second version (point 3845, v6-todo B38); production, not v5 (D-1103 point 273) · **Reported:** 2026-11-24

The designer, verbatim: "i think for real version we want male/female versions for EVERYTHING that has gender (including curios, monsters, etc). for v5 its fine to just have one", then: "pls write: for production we want TWO versions of each. if its genderless (eg spiders) then just two versions distinct. if its gendered (eg bandit) then one male one female. for v5 no need though. and this is the same for curios too, eg captive curios. and should be labeled so it can be toggled on/off in settings too."

So in production every enemy concept (each type × archetype × rank, Enemy Concepts page) and every curio is drawn twice:
- **Gendered** (a bandit, an orc, a slime woman, a captive curio): one male version and one female version.
- **Genderless** (a spider, a blob, a chest): two clearly different versions.

Each image carries a label: male, female, or the genderless set's version letter. A settings toggle can then turn either gender off, and the game draws only from what is left. v5 keeps one version a concept.

## FT-035 — A more common item that raises a merc's highest skill star

**Status:** built (D-1120), on the ladder too (D-1103 point 333) · **Reported:** 2026-11-25

The designer, verbatim: "pls put a todo: add a more common item that raises a merc's HIGHEST skill star rating." A cheaper, more common sibling of FT-010's very rare endgame star item: it works only on the merc's best skill (their highest-starred one), so it deepens a specialist instead of patching a weak skill. Design it inside FT-010's family (with FT-012's orbs): its rarity and what that rarity caps (the star it can raise to), half a star or a whole one a use, the tie when two skills share the top star, where it drops, and how it moves the spine's rising worker star (D-0937, D-0950's assumed items a run).

**Built (D-1120):** the Raise item's fifth form, Raise best skill: +½★ to the unit's highest-starred skill (each of a tie a target), up to its star. It sits a tier under the specific raise of its star in the loot table's raise row (2½★ Rare to 5★ Legendary+), at the specific raise's level and value. Its place on the Prestige ladder is left to the ladder's reward redesign, which places both raise sets at the star caps' cusps.

## FT-036 — Difficulty settings for release

**Status:** built in v5 (D-1103 point 971), for v6 too. **The rule is in [design/new-company.md](design/new-company.md), "Difficulty"** (points 906, 971, 975): Hard, Normal, Easy; only the goods Morale and Terror use up; lowered, never raised.

## FT-037 — A world map

**Status:** built (D-1125; the quest board's background, D-1146, D-1150) · **Reported:** 2026-11-25 (D-1103 point 335)

The designer, verbatim, on what RimWorld has that we lack: "a world map i guess". In RimWorld the world map holds the factions' settlements, biomes and travel by caravan. For airaider, Claude's reading: the week's quests are pins on a map, with distance (travel weeks), regions by danger and biome, faction lands and towns to trade with. The quest board becomes a view of the map. Not designed.

**2026-11-26 (D-1103 point 451), designed:** "the main goal is for visuals, looks nice. gameplay wise its minimal." Distance does not matter; one map per scenario; the player clicks the base's spot and its biome gives ±10% to two gatherers (Plains none); after the pick, an AI call places every LOCATION and faction home; faction homes are event-only LOCATIONs; in v5 the base's spot is random. The design is on the World Map page.

**2026-11-26 (D-1103 points 452-462), the painting:** E-0408 settled the recipe for now. Code draws the layout (30 × 20 territories, each LOCATION on its own `biome` with its plain `mapLook`, city circles sized to the cities), and gpt-image-2.5-sunburst paints over it at 3072 × 2048, high, about $0.11 a map. Parked: repainting 4 quarters at full size for a grander scale (the scripts are ready). The design is on the World Map page; the mock is World Map Grid.

## FT-038 — Memories and the chronicle: one system

**Settled for v6 on 2026-12-31 (D-1103 points 4149 to 4166): [memories.md](design/memories.md).** Keep and show come with Early Access; what is left for later is recall, FT-050.

**v6 (2026-12-28, D-1103 point 3462): no screen of its own.** The year's papers (the special edition and its year's page, E-0722) replace the company history, in the same interface. What stands below about a list or a chronicle to look at is history.

**Status:** designed (points 464-466); the ledger is cheap, the full system is likely after 1.0 · **Reported:** 2026-11-25 (D-1103 point 336)

The designer, verbatim: "memories is a good idea. putting them into morale is not. a memory ledger for each merc that players can see and reminisnce is probably a good idea and cheap to do. but this will have to tie with relationship." / "yup chronicle should be the SAME SYSTEM as memories. definitely will have to be thought out properly. a full fledged system is its own thing though and likely out of scope for until 1.0? because this requires mercs recalling etc, which is very complicated."

- **The ledger:** each merc's memories (quests won and lost, who fought beside whom, injuries, finds, events), readable by the player. It never feeds Morale.
- **Tied to relationships** (FT-007): shared memories are what relationships grow from.
- **The chronicle** is the company's view of the same records, not a second system.
- **The full system,** with mercs recalling memories in dialogue, is complicated and likely after 1.0.

**2026-11-25 (D-1103 point 337), the simple form:** "no need to make dedicarted artirfact for memories/chronicle yet. i think a simple one will do, one whose SOLE purpose is for player to reminsince. so its list of events / thinsg, each with a star denoting on how memorable it is. for example, a 5* recdruit is a 5* event, etc." So the first version is a list of what happened, each entry with a memorability star (a 5★ recruit is a 5★ memory), shown for reminiscing only. Its notes sit on the Relationships page.

**2026-11-25 (D-1103 point 338):** "for memory: i think use RARITY instead of STARs. so use the rarity table for most thigns. also things like injury, relationship etc are memory." So each memory takes a rarity word from the rarity table, and injuries and relationship moments are memories too.

**2026-11-26 (D-1103 point 449):** "memory ledger should be postponed, its its own system." So it is designed on its own later, not with relationships. The Relationships page keeps its notes and first rarity readings.

**2026-11-26 (D-1103 point 450):** "next we design world map. after that, we need to design the memory/chronicle system." So it is designed right after the world map.

**2026-11-26 (D-1103 point 464):** "ok memory/chronicles go ahead, we want something simple for now." / "as usual start with goals". Its own page now: [design/memories.artifact.html](design/memories.artifact.html) (claude.ai/artifact/X3KLmcpimJLiysXriHD4d1), with Claude's 7 goals, the games surveyed and a first sketch, for the designer.

**2026-11-26 (D-1103 point 465):** "memories should be one LONG list that references ppl, so A's memory isnt stored in A, but the list of all memories fileterd to those including A. for v5 i think its sufficient just to make them viewable etc." Goals revised (reminisce, and the past referenced later as flavour); the model proposed on the page.

**2026-11-26 (D-1103 point 466):** "just make sure "kind" is extendable. also should have a free text or osmething for describing random ones or is htis not necessary? yes thralls should keep memories too." Kinds a data table, a free-text `moment` kind, thralls keep memories. Designed; built later with the relationships and factions engine.

## FT-039 — An ending

**After Early Access (2026-12-25, D-1103 point 2567), the designer:** "ending is later, after early access."

**Status:** for the real game, not v5 (D-1103 point 496) · **Reported:** 2026-11-25 (D-1103 point 336)

The designer, verbatim: "ending with prestige is fine for now. e.g., ending is reach a certain prestige. later scenario will refine this, each scenario can have an ending." So for now the game ends when the company reaches a set Prestige. Later each scenario sets its own ending ([design/new-company.md](design/new-company.md)).

## FT-040 — More enemy types: Spirit in the Weak and Resist table

**Status:** designed (D-1218: 36 types, 30 on the six-element table, 6 neutral; the Foe Archetypes page, section 6); to build in v5 (the designer, 2026-12-01, verbatim: "adding a few new enemy types that weak to spirit / strong against spirit is a todo that we want to do") · **Reported:** 2026-11-25 (D-1103 point 340)

The designer, verbatim: "need to add more enemies. specifically, rpeviously we only have enemies weak/resist to 5 damage types, with spirit neutral to everything. we need to include spirit int he table. so number of combination grows from 20 to 30 i think".

Today the 20 enemy types with a pair (all but Bandits and Unknown) cover each ordered (Weak, Resist) pair of Physical, Fire, Frost, Storm and Dark exactly once (5 × 4 = 20). Spirit is never Weak or Resist (E-0387, D-1103 point 144). With Spirit in the table there are 6 × 5 = 30 ordered pairs, so 10 new enemy types: Weak to Spirit with each of the 5 other Resists, and Resist to Spirit with each of the 5 other Weaks. Each needs its look, archetype leanings, sprites (FT-034's two versions), a location-type leaning and its own 10 LOCATIONs (E-0398), and a place in the E-0404 host lists. Unknown's dealt pairs (D-0310) may then include Spirit too (point 144 reopens).


## FT-041 — Long-lasting world events: the factions' wars, crises and the rest

**Status:** wanted, with the event design (events last, D-1103 point 342) · **Reported:** 2026-11-25 (D-1103 point 346)

The designer, verbatim, on the faction system's leans (wars between factions as states, leaders, and so on): "these are basically long lasting EVENTS -- pls put in events todo. for example, can say something: "in three weeks, kingdom A and B likely go to war. effect: food prices increase because B is a food producer, some new quests, etc)".

So a faction's war, crisis, feast or change of leader is a long-lasting event. It is forecast ahead ("in three weeks, A and B likely go to war"), and it states its effects as data: prices move because of what a faction produces, new quests appear, and so on. This ties to the forecasts and calendar (FT-023) and to world news (the Factions page). Each faction then needs what it produces, so a war or crisis can move that market. The options and Claude's leans are on the Factions page, in "The faction system".

## FT-042 — Faction leaders, and the NPC unit kind they need

**Status:** todo, a new system; no pictures of them for now (D-1103 point 3493, Claude's reading) · **Reported:** 2026-11-25 (D-1103 points 347, 348)

The designer, verbatim: "leader is defo a todo. it requires a NPC mechanic which we dont have yet. i.e., now unit is either merc, thrall, or captive. this adds a new one NPC. so difficult and a new system". So a faction's named leader waits for a fourth kind of unit, the NPC, beside mercs, thralls and captives. The research behind it: Songs of Syx's rulers with traits and heirs; Kenshi's, CK3's and Bannerlord's leaders whose fate changes their faction; Shadow of Mordor's Nemesis (docs/reference/world-alive-factions-games.md). An NPC could later also serve envoys, guests and the like.

## FT-043 — T5 postgame buildings, unlocked by blueprints

**Status:** todo, postgame; v5 has only the stand-in T5 upgrade · **Reported:** 2026-11-25 (D-1103 point 368)

The designer, verbatim: "(wait im wrong. blueprint should be for T5 buldings, which is "future todo")" and "for POSTGAME buildings". So past the Lv 21 cap, T5 buildings open with blueprints, a faction's final-step present. Until then each building's one T5 upgrade (+10% Effectiveness flat, behind a blueprint) stands in. More blueprint sources are needed before every building can reach T5.

## FT-044 — Moodlets: one system for temporary effects, designed with the events rework

**Status:** built (the Morale moodlets, D-1123; conditions as one list, D-1126) · **Reported:** 2026-11-26 (D-1103 point 434)

The designer, verbatim: "i think we are at the point where we need to add MOODLETS. for example, say you dismiss a merc's lover. then, they get morale penalty that lasts for several weeks. like in rimworld. things to consider: - how to make them scale with level? percentage penalty? - need items related to them, e.g., to halve moodlet effects for a few weeks, etc. - need a PROPER system for this, in particular, the system is basically to cover temporary effects. this should be folded with EVENTS design since it share similarity. - ok just put this in the same TODO with events design. for now assume it exists and we can use it for relationships."

- **What it is:** a timed effect on a unit (RimWorld's moodlets, or "thoughts"): a named line, a size and a number of weeks, shown in the Morale list.
- **To design then:**
  - How a moodlet scales with level: **settled for Morale moodlets (D-1103 point 444):** Morale = points × 1% × the Morale the merc's level expects (P.morale.forLevel), rounded to the nearest whole, at least 1. To check in the rework: whether the other temporary effects use the same rule.
  - How moodlets stack and refresh.
  - Items that act on them, such as halving moodlet effects for a few weeks.
  - How they sit beside the week's events: one effects list (Events page, point 467). The timed base buffs (FT-016) were dropped (point 468).
- **Two targets** (D-1103 point 437, Claude's proposal): a moodlet works on Morale, or on one unit's opinion of another. Relationships make opinion from fixed parts plus opinion moodlets, one per interaction.
- **Fading** (Claude's lean, "decay like in rimworld"): a moodlet fades evenly to 0 over its weeks; it does not sit at full size and then stop. To be settled for both targets.
- **First users:** relationships (the Relationships page lists its moodlets by size and weeks).

## FT-045 — v7: merc backstories, and a merc's own story as a special quest

**Status:** open, v7 (after Early Access, D-1103 point 3312) · **Reported:** 2026-11-26 (D-1103 point 480)

The designer, verbatim: "personal quest is a FUTURE TODO after 1.0."

Claude's idea from the event categories (point 479): a merc's own story turns up as a special quest, built from their kin, their origin faction or their past ("Avenge my Brother", "Bring Back my Father's Sword"), and winning it rewards that merc most. It would read the relationships' family tree, the merc's origin faction and the memories.

<!-- moved from NOW.md 2026-11-27 -->
- Claude's own small debts (not the designer's): with Prestige held below Prestige in use, every cost may read "short of Prestige" (unverified); D-0664's formulas in the open cover buildings only; the GUI check's Reward step still expects the unit card (D-0609); skill names reach the model as game words ("failing Athletics"); rain is still a common recruit remark; the human races never had a browser look or AI samples against their masks (D-0823).

**2026-12-28 (D-1103 point 3312):** the designer, verbatim: "add todo AFTER early access: merc backstory / quests". So a merc gets a backstory, and quests of their own come out of it; the designer: "yes thats the asme thing". This replaces the "after 1.0" above.

## FT-046 — Each merc's bedroom, drawn by gpt-image from its Luxury goods

**Status:** for the real game, not designed · **Reported:** 2026-11-27 (D-1103 point 541)

The designer, verbatim: "this also ties in that later we want to make individual bedroom images with gpt, the goods can help make the bedrooms distinct". The Luxury need (points 538-540) gives every merc its own goods: the fixed flax, furniture, cushions and luxury furniture, plus six goods the AI picked from fixed pools (velvet, books, honey, exotic pets and the like). A merc's bedroom image is drawn with gpt-image from those goods, so each room is distinct and grows richer as its Luxury goods are supplied.

## FT-047 — The base view in several styles: the grid, and a zoomable view of rooms with the workers inside

**Status:** for the real game, not designed · **Reported:** 2026-11-27 (D-1103 point 563)

The designer, verbatim: "add to todo for the real game to make the base view has several options, eg the cute grid like now, and a "zoomable" wher eyou replace each building with the room image and you cutely put the worker sprites inside (for zooming around)". So the base view offers a choice of styles: the cute grid as now, and a zoomable view where each building is drawn as its room image with its workers' sprites placed inside, for zooming and panning around the base.

**Merc bedrooms too** (2026-11-28, D-1103 point 597). The designer, verbatim: "btw for the real game, pls add note next to the one saying building should have multiple views: should also allow you to view merc bedrooms in a similar "room" views." So the same room view also shows the Dormitory's merc bedrooms: each merc's own bedroom image (FT-046, drawn from its Quarters goods), with the merc's sprite inside, to zoom and pan around like the buildings' rooms.

## FT-048 — Building materials: not always wood, and no "a or b" options

**BUILT (D-1136, D-1165):** each cost names its goods by building and half-tier, every one required.

**Status:** for the real game, not designed · **Reported:** 2026-11-27 (D-1103 point 566)

The designer, verbatim: "add todo later to update the "building materials" to not always wood, and to remove the "a or b" option there and just have mandatory ones." So: building and upgrade costs draw on different materials by building and tier, not wood every time (the new tiers: bricks are a T2 material and glassware a T3 one), and a cost never offers a choice between two goods: every material it lists is required.

## FT-049 — The Market: no purchase limit, more goods with each upgrade

**Status:** built (D-1138) · **Reported:** 2026-11-28 (D-1103 point 585)

The designer, verbatim: "pls add todo to change market: no longer has purchasing limit, can buy as many as you want and no goods restriction: each upgrade unlocks more goods to buy, now that markets can only be used to purchase goods". So: the Market only buys goods now; it has no purchase limit (buy as many as you want), and instead of a goods restriction, each Market upgrade unlocks more goods to buy.

## FT-050 — Mercs recall their memories in bubbles and events

**Status:** after v5 (D-1103 point 609) · **Reported:** 2026-11-28

The designer, verbatim: "merc dont recall memories: future todo, not in v5." D-1121 built memories and the chronicle; its page's "later" items, a merc recalling a memory in a speech bubble or an event, wait for after v5.

## FT-051 — A "supremacist" enemy type for each race, the factions' own

**Status:** built (D-1218, D-1223: the nine faction types, each its faction's own forces, on the 6 × 6 table; used above all in faction conflict quests, point 875, and in that faction's debt raids at favour −10 or below, `P.factionDeals.debtLine`: point 900 corrects "negative" below) · **Reported:** 2026-11-28 (D-1103 point 641)

The designer, verbatim: "btw add todo for enemy types: there should be a "supremacist" enemy type for each race, i.e., an enemy type consisting solely of a specific race." and "it corresponds to the factions -- it is used for raids by that faction when your favor is negative w/ them and for quests that lowerse their favor only". So each of the nine races gets an enemy type whose foes are all of that race, tied to that race's faction (D-1122's roster, one faction a race). It appears only in two places: the raids that faction sends while your favour with it is below 0 (point 637's debt raids), and the quests that lower that faction's favour. It is never a random enemy type on the board. Its foes, archetypes and look come from the foe tables (Foe Archetypes, D-1109) and the unit art for that race; the art waits on tokens (D-1103 point 609).

## FT-052 — Integerize the numbers the player reads

**Status:** for the real game, not designed · **Reported:** 2026-11-28 (D-1103 point 650)

**Changed (point 3744): no "times 10" on the screen.** Numbers are rounded there and exact in the details; only the storage is whole, times 10 or 100.

The designer, verbatim: "pls add todo for final game to "integerize" most things like xp, goods maount, etc. probably just multiply by 10/100 etc". So the real game shows whole numbers wherever it can: XP, goods amounts, WP and the like are scaled (by 10 or 100, whatever makes the common values whole) so the player rarely reads a decimal. Gold, Morale and Prestige already show WP x 10 (R13); this extends the idea to the rest.

## FT-053 — Design character names

**Status:** done, built in v5 ([D-1186](decisions/D-1186-names-are-dealt-by-the-engine-from-the-e-0418-lists-non-huma.md), E-0418; `v5/src/engine/names`, `data/names`); v6 builds from E-0418 `names-spec.md` and takes the same lists · **Reported:** 2026-11-30 (D-1103 point 729)

The designer, verbatim: "pls add todo: character names havent been designe/worked on i think". Before that, a unit's name was dealt by the engine (`v5/src/engine/text/index.ts`: short fixed first-name and surname lists per people in `PEOPLE_NAMES`, a generic `FIRST` / `LAST` fallback), and the recruit call takes the dealt name as given (D-0614). Nothing has designed them: how names sound per race and people, how many there are (repeats show up fast with ~10 names a list), whether surnames, titles or nicknames are used, and whether thralls and foes are named the same way. The design is the designer's to open.

## FT-054 — Sprite lines and sizes read by Haiku, in one call

**Status:** tested in E-0422 (D-1103 points 791-795): gpt-6-luna at medium effort, the idle head on a ruler, checked against the template line; proposal page https://claude.ai/artifact/YUaNiAUBZoFiSqNp8iqJYj awaits the designer's picks (D-1103 point 741) · **Reported:** 2026-11-30

The designer, verbatim: "for LATER when we design SPRITES in general, both for enemies and allies, need to have HAIKU draw the head/foot lines for each sprites, so theyre aligned properly also need to change the prompt so height no longer derived from the head line thing we had, and instead ask haiku to name for each sprite. this is ideally done in the same prompt that asks haiku to look at the sprites and assign particle locations too. also asking haiku if the character is X meters tall what the sprite size should be. but yea for later closer to the real game". So when sprites are designed for the real game (allies and enemies alike), one Haiku call per sprite sheet reads: the head and foot lines of every frame (so frames align), the particle locations (as today's sheet read), and the height, asked directly ("if the character is X meters tall, what should the sprite's size be") instead of derived from the head line.

## FT-055 — Building art shows its tier at a glance

**Status:** done (D-1192: the build menu pays a building's Prestige and its build in one purchase; each building's upgrades on its own one-view screen, opened from the menu; D-1103 points 778, 796) · **Reported:** 2026-11-30

The designer, verbatim: "add todo: (1) building images should make it clear at a glance which tier it is, e.g., t1 is wooden, t2 is brick colored, etc." So each tier of a building's picture reads as that tier by its material and colour (T1 wood, T2 brick, then stone, then the grand one), the same ladder across every building.

## FT-056 — Research becomes a build menu; upgrades live in each building

**Status:** done (D-1192: the build menu pays a building's Prestige and its build in one purchase; each building's upgrades on its own one-view screen, opened from the menu; D-1103 points 778, 796) · **Reported:** 2026-11-30

The designer, verbatim: "(2) research menu needs to be reworked completely, specifically the buildings should instead be shown in the build menu, i.e., choosing "which building you want to build?" and it should immediately cost both prestige and the building cost. the upgrades should be found in each individual buildings. best if can be gamified so each building isnt scrolling either, atm its way too scrolley" So: no separate research step; a build menu lists the buildings and one purchase pays both the Prestige and the building's cost; each building's upgrades sit on that building's own screen, gamified and fitting one view (ui-language.md section 11, rule 8).

## FT-057 — Construction is animated

**Status:** open, the real game (D-1103 points 779, 1023); v5: built (D-1190) · **Reported:** 2026-11-30

The designer, verbatim: "add todo for real game, construction should be animated (if you can do in v5 too would be nice), .e.g construct then celebrate with sound or somthg" So building (and raising a tier) plays a short construction animation on the base, then a celebration with a sound.

D-1103 point 1023 (2026-12-05), the designer, verbatim: "in v6 make sure to add animation for when you build foundation/dig too". So in v6 the foundation (digging out a room) plays its own construction beat, as a building does.

## FT-058 — Three AI calls a week: the run, the week's end, the week's start

**Status:** done: the run and the week start are one call each (D-1191; D-1103 point 784, tested in E-0421); the week's end stays two calls (report, moment; E-0421); the recruit fold is closed by D-1103 point 785 (the recruit keeps its ability call) · **Reported:** 2026-12-01

The designer, verbatim: "add a todo to merge the quest prompts into one prompt instead of several prompts. same for run after, should be combined. in general, the prompts are: (1) run prompt. (2) end of week prompt. (3) start of week prompt (including quest generation)" Then: "but do report if combining them cause issues / make the cost actually higher". So the week's AI work folds into three calls: the run's (everything the quest run says), the end of week's (the report, its comments, the paper's comments), and the start of week's (the board's quest cards and anything else written for the new week). Before merging, measure and report on paper: each call's prompt and output tokens today against the merged call's (a merged call can cost more: a longer prompt re-sent, a larger schema, a failure that loses everything at once, a cheap model's quality dropping on a long prompt), and say per merge whether it is cheaper and whether quality holds (the single-shot rule: one call per artifact, no re-rolls).

## FT-059 — Hit sounds by attack type

**Status:** built in v5 (D-1103 point 1990, [sound.md](design/sound.md)); the real game carries it (D-1103 point 782) · **Reported:** 2026-12-01

The designer, verbatim: "add todo for sound design in real game should have different sound depending on attack type, e.g., blade, blunt, etc." So a hit's sound follows the attack's kind (blade, blunt, pierce, arrow, bite or claw, the magic elements), on top of today's sounds by what is struck (E-0405's hit-flesh, hit-metal, hit-wood, ...).

## FT-060 — Save slots

**Status:** built in v5 (D-1103 point 1129: five named slots beside the autosave, src/web/saves.ts); the real game carries it (D-1103 point 786) · **Reported:** 2026-12-01

The designer, verbatim: "full game require: save slots pls add to todo" So the real game keeps several saves side by side: the player names, loads, overwrites and deletes a slot, each shown with its company, week and last-played time (v5 keeps one save).

## FT-061 — Build and the building plots, redesigned to engage

**Status:** proposed in E-0423 (three layouts with mock screens, https://claude.ai/artifact/M6Br9aqxhJZnoJAeioXVhx; A, the Compound, recommended), then round two E-0424 (side-on like Ratopia, the six questions; https://claude.ai/artifact/R55t15kEe5zF12GLJpH18m), the view is side-on, D-1193 (D-1103 points 798-804; point 803: the jobs menu is redone and gamified as the main way to move workers) · **Reported:** 2026-12-01

The designer, verbatim: "build and building plot needs to be redesigned later to make them more engaging, pls add todo in v5." So, in v5 and after the build menu's tree (point 797), the act of building and the Base's building plots (picking a plot, placing, moving, what a plot shows) get a redesign to make them more engaging (ui-language.md: gamified, juicy feedback, one screen).

Then, verbatim (D-1103 point 799): "i think the issue is mostly "presentational", in the sense the building list doesnt feel like a proper base". The research and proposal page come first.

**The room pictures follow E-0425 (D-1103 point 808):** every building room is drawn with its floor filling the bottom band to the picture's bottom edge, edge to edge, and any drop, water or wall behind it, with the ground line placed after the room's own description (E-0398 prompts3.mjs ROOMLINE and GROUND); each new set's bottom band is checked on Haiku.

**The hold in three layers (D-1195, D-1103 point 817):** room picture, a corridor in front of every floor, a decoration layer (ghosted stairs, cosmetic decorations, a solid/faded/hidden toggle); one 2048 sheet per building and place for the four tiers (E-0426 round 4); props shelved.

**The hold's life and Build mode (D-1200, D-1103 points 829-830):** one worker at a time takes a break; the quest squad waits in the War Room; a timber foundation above ground mirrors digging, with one Build mode; rooms move freely; Dormitory and Prison slots hold beds; a four-season panorama; the week's end plays on the hold.

## FT-062 — Decorations become trophies from achievements

*Since point 2992 the goals are the achievements, so a trophy would come from a goal (FT-132).*

**Status:** waits for the final game (D-1200). The designer, verbatim (D-1103 point 830): "decoration: trophies is better yea, it should be from ACHIEVEMENTS. a TODO for after we have the final game. For now, can just put them as prestige rewards."

Once the final game has achievements, each one rewards a cosmetic trophy decoration that names its deed (a boss's horn, a captured banner) and is placed in the hold's corridors in Build mode. Until then, decorations come as Prestige rewards.


## FT-063 — Regenerate every unit image under the new art rules

**Status:** later, when closer to making the real game. The designer, verbatim (D-1103 point 863): "ok pls note that the new rules should be used when we later regenerate ALL o the unit images. by later, when we are closer to creating the real game".

When all unit art is redrawn (mercs, thralls, enemies), every pipeline uses the setup in D-1214, built from these rules settled in E-0429:
- cyan lines are separators only, never borders (D-1210);
- the splash and faces are one image with one line beside the faces and gaps between them (D-1213); the faces are squares (point 857); the splash prompt as accepted (point 861);
- sprite sheets go on a template with stand-ins at about 75% of the cell and no head line, and the prompt names no size, only the stand-in's scale (points 856 and 860); a cheap vision read of the idle's head and feet scales each sheet to the unit's height (D-1208);
- attacks draw only a short burst at the hand or weapon, well inside the cell; the big effects are particles (point 864); every pose source (the writer rules and prompt, the dealt pose ideas, the stored table lines) is fixed to it first (point 865);
- the prompt fixes and contradiction audit from E-0429's last round;
- body, height and work job dealt from the art table's quota per race and gender (D-1211), and Body type as a trait (D-1212).

The enemy images are taken out of this entry by D-1228 (drawn on Codex now, [design/enemy-art.md](design/enemy-art.md) section 0); mercs and thralls stay. v5 builds the in-game regenerate on this setup first (D-1215, spec [design/unit-redraw.md](design/unit-redraw.md); art rules [design/unit-art.md](design/unit-art.md)); this entry stays for the full redraw, run with the same instructions: the offline merc images, the thralls, and the enemy images, first the bosses with none (D-1103 point 867).

## FT-064 — Our own AI server for the real game

**The player's side (prices, packs, what Steam allows): [design/ai-credit.md](design/ai-credit.md)** (D-1103 point 3466, 2026-12-28).

**Status:** for the real game. The designer, verbatim (D-1103 point 870): "for real game, we want to make our AI server with our AI tokens -- our ai server forwwards the requests to openai, for example, the image generation clients just send their inputs, our ai server will do the heavy lifting such as creating the templates etc"

The shipped game holds no provider keys. Clients send only their inputs (a unit's look, a building, a quest's beats) to our AI server. The server:
- owns the prompt templates, such as E-0428's `art.mjs` and the quest prompts;
- fills the templates in;
- calls OpenAI and the other providers with our tokens;
- does the post-processing (cutting, checks, particle reads);
- returns finished assets or text.

Today's v5 proxy (`v5/server`, `src/ai/proxy.ts`) is the seed: it forwards text calls for the prototype.

This builds on D-0247 (every shipped AI call goes through our server; players spend AI tokens, an in-game currency, and can buy more) and D-0248, amended by D-1217 (sold on Steam first; $10 buys about $4 of provider spend). Point 871 adds the metering: each call takes tokens in proportion to what the server actually spent at the provider (its measured usage, such as image and text tokens, times our price), never a flat fee per call. Point 893: the game is fully playable offline; when a player's credits run out, the game offers to continue offline or to buy more tokens. The draft plan, monorepo and monthly cost: [design/ai-server.artifact.html](design/ai-server.artifact.html) (https://claude.ai/artifact/UFCQCiJi9Uq6Y6cNPSL7C6). The production design (Google Cloud Run and a small Cloud SQL, about $10 a month with few players and $100 at 1,000 AI-on players; capacity, sync text and queued art, the ledger, deployment): D-1227, proposed, on the page's first tab. Before building: mock the redraw job path on Cloud Run first and fall back to GKE if it does not hold (the designer is unsure Cloud Run suits the async jobs).

## FT-065 — Low as an option for v6 unit art

**DROPPED (2026-12-28, D-1103 point 3479):** v6 offers 2.5 Medium and 2.6 High only. What stands below is history.

**Default settled by D-1103 points 1793–1794.** Follow [the core art guide](design/art.md#7-how-art-is-made-and-checked) for on-demand generation. Players can pick Low to save tokens. GPT Image 2.5 Sunburst Medium is the default across the six choices. When checking Low, verify native transparency on the source and exported portraits separately (E-0575).

**Earlier requests.** The designer, verbatim (pt 881), "(btw pls add todo for final game to try gpt 2.5 LOW for splash/sprite generation to lower token usage)" and (pt 1094) "for v6 pls add a reminder to lower the image quality to low from medium for the ai server to save player tokens".

## FT-066 — Polish: sound effects on sprites, heard by where the camera is

**Status:** v6; the sounds and everybody's word are made (point 3632, E-0729), the rules are in [sound.md, "The fort"](design/sound.md#the-fort); left: build it. **Reported:** 2026-12-02 (D-1103 point 901)

The designer, verbatim: "btw just add final game todo: polish in particular sound effects. eg sprites should have sound effects sometimes, eg mining animation has rock hitting steel sound. like in rimowrld whether the sound is visible or not depends on map location / zoom"

- Sprites' work and life animations get occasional sounds tied to their frames: a miner's pick ringing on rock, a smith's hammer, a cook's pot.
- As in RimWorld, a sound is heard only when its source is on screen, louder the closer the camera is zoomed in and quieter or silent zoomed out.
- Today the battle stage plays footsteps and hits (web/stage/sound.ts), and the hold is silent.

## FT-067 — Room art: each room drawn distinct, the Farm outdoors

**Status:** for the final game. **Reported:** 2026-12-03

The designer, verbatim: "note for final version: room images are kinda too similar structured right now, e.g., two windows on left right, making all rooms not very visually distinct. in particular, FARM is like indoors for reason??? its a todo, for now its fine"

- The room pictures share one layout (a window on each side, the same wall and frame), so rooms read alike at a glance. Give each room its own structure: shape, openings and props by what the room is.
- The Farm is drawn as an indoor room; it should read as outdoors (fields, open sky or a yard), as should any other open-air building.
- Not now: today's room art stands for the prototype.

**More varied, and the kind reads at a glance** (2026-12-08, D-1103 point 1243). The designer, verbatim: "add to the building redraw todo to make it so the buildings are more varied, and in particular, easier to tell the prestige buidlings, production, etc." So the redraw also gives each kind of building its own look, one family per kind: Prestige buildings, production buildings and the rest (the company's rooms such as the War Room or the Dormitory). A player tells a room's kind from its picture alone, before reading its name. The tier ladder (FT-055) still applies inside each family.

## FT-068 — The real game's architecture: the game, the AI server and the content scripts

**Status:** the [v6 architecture decision](decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md) sets the boundaries for the vertical slice. **Reported:** 2026-12-03

The designer, verbatim: "need to decide game ARCHITECTURE, in particular, we have ai server, game, and "scripts" like regenerating unit iamges, need to design the structure (probably part of ai server arch? unsure but yea)."

The v5 prototype runs three kinds of code in loose places:
- **The game:** the engine and the web client (`v5/src`).
- **The AI server:** today's prompt proxy (`v5/server`, `src/ai/proxy.ts`), which becomes FT-064's server with the prompt templates, the provider keys and the credit ledger (D-1227, proposed).
- **The content scripts:** the redraw pipeline (`server/unitart.ts`, `server/unitart/cut.py`), batch art runs, data porting (`scripts/port-data.mjs`), balance tools (`tools/balance`) and experiment scripts.

D-1230 places campaign rules in one local library shared by the Steam game and CLI. The AI service and game share versioned messages. Live art workers and studio batches share a private generation package. Balance derivation, content compilation and release packaging run on author machines or in the build.

Builds on FT-064 (our own AI server) and D-1227 (its production design, Cloud Run), and on the monorepo sketch on the AI server page, design/ai-server.artifact.html.

## FT-069 — The hold shows a new build at once

**Status:** v6 (the real game). **Reported:** 2026-12-03

On Claude's base-flow list (D-1103 point 949): a room built in the hold is not drawn as built until the view is panned. The designer, verbatim: "(2) minor, ignore until v6 the real game."

## FT-070 — Music for the final game

**Status:** final version (v6, the real game). **Reported:** 2026-12-03

The base rotation and terrain music are settled in [D-1233](decisions/D-1233-one-hold-melody-through-four-seasons-and-a-battle-cue-per-lo.md). Later, if resources allow, give individual named sites their own cues. The designer, verbatim: “for now lets do ten terrain types. later if we have rss we can have 360 for each location”.

## FT-071 — Occasional traders instead of an always-open stall

**DROPPED (2026-12-25, D-1103 point 2567), the designer:** "traveling traders is deprecated."

**Status:** idea, to design · **Reported:** 2026-12-04 (D-1103 point 978)

The designer, verbatim, while the Market screen was redone: "also add todo, if we want rimworld system where traders only come occassionally". In RimWorld a trade caravan or ship comes now and then with its own stock and prices, so the player plans around the visit instead of buying whatever, whenever. To design: whether the Market's stall (D-1138: any good of an open family-tier, any amount, every week) gives way to visiting traders or sits beside them; how often they come, what each carries (by family and tier, a limited stock), their prices against the stall's markup (P.quest.goodsMarkup), and how the balance paper counts goods bought then (today the squad's goods are bought back at the markup, E-0445). The redone Market screen (point 978) already lists what you're short of first, so a trader's visit would read the same "Running short" list.

## FT-072 — T5: the tier after T4

**Status:** final version (v6, the real game), for the release or after · **Reported:** 2026-12-04 (D-1103 point 981)

The designer, verbatim, moving the top consumption raise out of T4: "make it a T5 unlockable (for when we do T5 later, which is a todo for release or after, pls add to the v6 todolist)". Today T5 is only each building's one T5 upgrade (+10% Effectiveness, D-1122) and a need building's Lavish servings (its goods raised to tier 4's portion, point 981), both behind the building's T5 blueprint from a faction's top favour step, and no faction yet gives a need building's blueprint. To design for v6: what T5 is as a tier (its levels, goods, needs, quests and prices on the balance table), which faction gives which T5 blueprint, the need buildings' blueprints included, and whether T5 has its own consumption raises.

**2026-12-25 (D-1103 point 2444):** the designer, verbatim: "until we design tier 5 toggles etc, the buildings for tier 5 should not be drawn yet, and just use placeholder (aka its t4 versions)". So designing T5's upgrades comes first, then each room's text is adjusted to show them ([place-rooms.md](design/place-rooms.md)), then the drawing.

## FT-073 — Workplace and company relic mods

**Status:** shelved · **Reported:** 2026-12-04 (D-1103 point 985, D-1236)

The relic rework (D-1236) asked whether rare, high-Value (mod, star) entries could reach past their merc: a workplace mod ("every worker in the holder's building: +N Effectiveness", "the holder's building uses fewer input goods") or a company mod ("every merc: +N Morale a week", "every building's Prestige"). The designer, verbatim: "workplace/company mods shelved for now. lets just make merc mods only." The sketch with sizes and gates is on E-0449's page (round 3, the Mods tab, https://claude.ai/artifact/3pejfaxe19Bw3bVnDf8gok). To design if revived: which entries, their Value gates and rarities, and how the paper counts a mod that boosts other units.

## FT-074 — Playtest the quest writing: sense, and enemy genders

**Status:** built (E-0468; D-1103 points 1155-1158): the sense audit of 250 live runs, the classes fixed at their source (curio actions, foes and bosses from their art, plain stakes); the prize goods from their curio wait for the designer · **Reported:** 2026-12-05 (D-1103 point 1045)

The designer, verbatim: "add a todo for v5 where you need to playtest the quest writings. many makes no sense, e.g., \"talk the purse down\", talking a purse? also we are planning to have two versions of each enemy iirc, and if appropraite, male/female versions. the game still often misgenders enemies."

- **Sense:** read the quest text across full runs (cards, node lines, checks, the way home, the Reward talk), as a player sees it, and list every line that makes no literal sense ("talk the purse down": a purse is not talked to). Fix the class that made it (the prompt, the dealt words, the stock lines), never the one line (principles, not instance patches).
- **Enemy versions:** check what the art plan says about two versions of each enemy and male and female versions where they fit (the designer's recollection; enemy-art.md has enemy type x archetype x rank, and race and gender in the boss titles), and settle it with the designer before building.
- **Misgendering:** every enemy line (names, pronouns in the quest text and the fight log, the Reward talk) reads one gender a foe has, the same as its art shows. Find where a foe's gender is dealt and where the text takes its pronoun, and make one source.
- Measure on many seeds with the text UI and the Claude stand-ins (Haiku or Sonnet), then show the designer samples before and after.

## FT-076 — The goods panel: icons only, whole numbers

**Status:** (1) v5, to do; (2) final version (v6, the real game) · **Reported:** 2026-12-06 (D-1103 point 1091)

**Changed (point 3744), for (2):** 9.2 bread reads 9, and 9.2 in its popup; no scaling on the screen. (2b) stands.

The designer, verbatim: "the goods screen on the left is way too crowded i think. (1) remove the names, just icons should do (2) in full game, i think we want to get rid of partials (eg. 9.2) and just multiply them into integers and round things."

- **(1) Icons only (built, D-1103 point 1105, grouped by the producing building):** the left goods panel (shell.tsx, redone in point 1076) drops each good's name and shows its icon, the stock and the ⛔/⚠ marks (point 1066); the name moves to the icon's hover and click, and the text UI keeps its names (text-UI parity). Check every good has an icon that reads apart from its neighbours at the panel's size (Haiku on 1:1 crops) before the names go.
- **(2) Whole numbers in the real game:** no fractional goods anywhere a player reads them (stock 9.2, a ration 0.8, a recipe's 1.5 in). Scale the goods' units by one factor (x5 or x10, picked so the smallest portion and recipe amount land on whole numbers) and round what remains; the paper (tools/balance) works in the new unit so prices, rations and recipes stay in step. To settle for v6: the factor, and where rounding happens (amounts held as integers in the engine, or only rounded for display).
- **(2b) Integers in storage too (D-1103 point 1112):** the designer, verbatim: "for v6 coding, pls note that we want integers for most stored things, e.g,. manpower calcs, etc. for example, thralls take 0.5 while mercs take 1.0 right? we can just internally store them as 1 and 2. thingsl ike that." v6 stores counts and costs as whole numbers in a smaller unit (manpower: a merc 2, a thrall 1; goods, favour, XP and WP the same way, one scale each), so sums never drift with floating point and saves compare exactly; display divides where a player should read the old number. List every fractional stored field from v5's types first (P's halves and tenths included) and pick each one's scale.

## FT-077 — Enemy skills: several names each, per faction

**DROPPED (2026-12-28, D-1103 point 3562), the designer:** "they should be just generic names, nobody read them."

**Status:** v5 or later, to do · **Reported:** 2026-12-06 (D-1103 point 1099)

The designer, verbatim: "pls add todo: for enemy skills, make several random names for them for each faction. for example, (zombie, cleave) can have three options: Heave, Sweep, etc"

An enemy's attack and ability now show one fixed name per kind (`data/foes.json`: "Cleave", "Slow Cleave"). To do: a short name list for each (faction or enemy type, skill) pair, about three names each (a zombie's Cleave reads "Heave", "Sweep" or similar), one dealt per foe on the quest's seed so a fight shows a mix, and the mechanics unchanged (the kind stays in the tip: "Heave (Cleave)"). Plain, short names that fit the foe (plain-dialogue rule); the lists are data, written once, not AI calls.

## FT-078 — Translation, or at least its plumbing

**Status:** final version (v6, the real game) · **Reported:** 2026-12-06 (D-1103 point 1106)

The designer, verbatim: "add todo to v6 for translation" / "(or at least the infra should be there for translation in the future)".

For v6 from the start: every player-facing string the code writes (labels, tips, rules, the engine's sentences) goes through one string table with keys and plural and number forms (Godot's translation server and its CSV or PO files: D-1232's engine), never built from fragments a translator cannot reorder; numbers, dates and lists formatted by locale; fonts that cover the scripts we may ship. The AI-written text (quest cards, comments, bios) asks the model in the player's language through one setting the prompts read. To settle: the first languages, whether the AI writes in that language or the game translates, and how a translated build is checked (a pseudo-locale that lengthens every string, to catch clipped text).

No text inside images (D-1103 point 2804; ui-language.md principle 15).

## FT-079 — Plain names for the geeky words (Steam players)

**Status:** final version (v6, the real game) · **Reported:** 2026-12-06 (D-1103 point 1108)

**On the screen only (point 3745):** what goes to the AI can still use the fan words.

**Done in v5 for the archetypes and body types (D-1103 point 1142):** `ARCHETYPE_SHOWN` and `BODY_SHOWN`, display only. Left: any other fandom word a player reads (check the art table's style and look words).

The designer, verbatim: "add todo for v6 to rename the geeky things like 'bara', and the -dere stuffs to a normie term for steam".

The art and personality tables use fandom words a general Steam player won't know: body types ("bara", "musclegut", "twink" and the like) and the anime "-dere" archetypes (tsundere, kuudere, yandere...). For v6: give each a plain player-facing name ("bara" → "burly", "kuudere" → "cool and distant", and so on), shown wherever a player reads it (cards, tips, edit fields, the text UI). The internal keys and the image prompts may keep the precise word where it steers the art better (check with a trial before changing a prompt). List every such word from the tables first, then settle the plain names with the designer.

- **Old GUI tests failing on main (moved from now/4.md 2026-12-05):** `screens.mjs`, `starup.mjs`, `factions.mjs` (paper overflow, map painting), `items.mjs` (waits for the squad bar but the week opens on the paper), and past their room clicks `buy-up`, `food`, `pull`, `art-v2`, `popups`, `pens`, `inn`, `drag`; `contracts-save.ts` crashes. `pay.mjs` and `map-board.mjs` pass.

## FT-080 — A proper name for the game

**Status:** after Early Access (D-1103 point 3963: the domain and the registers) · before v6 (the real game's store page) · **Reported:** 2026-12-06 (D-1103 point 1138)

The designer, verbatim: "pls also add a todo before v6 to give this game a proper name."

"airaider" is the working name. Before v6 goes public (Steam page, title screen, save folder, window title), settle the real name with the designer: a shortlist with the reasons, checked for clashes on Steam and for trademarks, then rename every player-facing place it shows.

**2026-12-25 (D-1103 point 2425):** the name is **Fort Misfits: Fantasy Colony Simulator** (the designer: "Fort Misfits sounds good. lets do with Fort Misfits: Fantasy Colony Simulator"). Checked the same day: "Fort Misfits" is free on Steam's store search and on the US trademark register, and fortmisfits.com is unregistered. Left: the EU and UK registers by hand (tmdn.org/tmview), a lawyer's look at the live "Misfits" marks if we register ours, the .com, then the rename in v6's player-facing places.

## FT-081 — Lootboxes are called treasure chests in v6

**Status:** v6 · **Reported:** 2026-12-07 (D-1103 point 1151)

The designer, verbatim: "(btw in v6 lootbox should be named to treasure chest)".

Every player-facing "lootbox" (the quest board's drops, the ladder's rungs, a request's pay, the week report) reads "treasure chest" in v6. v5's code and records keep "lootbox".

## FT-082 — Redraw the panorama images: a stray line along the top

**Status:** open · **Reported:** 2026-12-07

The designer, verbatim: "add todo to regenerate panorama image since they have a weird line on top sometimes".

Redraw the panoramas that show a line along their top edge (the hold's seasonal panorama behind the base, and any scene panorama with the same fault): find them with a Haiku check of each image's top band, then redraw on the Batch API at medium quality.

## FT-083 — More projectile kinds: firearms and the rest

**Status:** open · **Reported:** 2026-12-07

The designer, verbatim: "add todo that projectiles need other variations too, e.g., ones for firearms".

The stage's projectiles (`v5/src/web/stage/fx.ts` part 7) are an arrow, a bomb, a magic bolt by element and the cast orb and shards. Add more kinds, firearms first (a muzzle flash and a fast tracer or ball), then the others a merc's or foe's weapon calls for (thrown blades and spears, slings, crossbow bolts), each picked from the attacker's weapon. For v6's stage too.

## FT-084 — A tutorial in v6

**REPLACED BY FT-132 (2026-12-25, D-1103 point 2566):** the tutorial is goals at the top right.

**Status:** v6 · **Reported:** 2026-12-07

The designer, verbatim: “add todo: v6 should have a "tutorial"”.

v6 teaches a new player the game as they play it. The design is still open: what it covers (the base and Jobs, the week, the quest board and squad, a fight, the Embassy and factions), and whether it is a guided first stretch of weeks or prompts that fire the first time each screen or feature opens (the unlock-by-clicking upgrades already give each feature a natural first moment).

**Note (2026-12-22, D-1103 point 2013):** the tutorial will probably be told as events, designed later ("the tutorial will be in form of events too i think"; "but not done now, done later when we design it"). The first is in the event list already: the first autumn explains winter (point 2012). **Replaced (2026-12-28, point 3186): tutorial events are deprecated in favour of the goals ([design/goals.md](design/goals.md), FT-132).**

## FT-085 — Lootbox opening sounds by star, without spoiling it

**Status:** v6; the sounds are made, 4½ stars included (point 3632), [sound.md, "Opening an unknown"](design/sound.md#opening-an-unknown); left: build it · **Reported:** 2026-12-07

The designer, verbatim: “add a todo bug: when opening lootbox it should have diffrent sounds effects for 4*, 4.5* and 5*. also the sound should not spoiler it. but yea todo for v6 not actionalbe for v5.”

In v6, opening a lootbox (a treasure chest, FT-081) plays a different sound for a 4★, a 4.5★ and a 5★ find. Each sound starts only as the find is revealed, never during the opening build-up, so the sound does not tell the star before the player sees it. Not for v5.

## FT-086 — Per-call AI switches in v6's settings

**Status:** v6 · **Reported:** 2026-12-08

The designer, verbatim: “for v6 make sure the ai can be toggled in settings which one youd like to activate. for example, maybe some players only want ai for the end of week screen, etc”.

v6's settings list each kind of AI text on its own switch (the end-of-week report and paper, the quest run's lines, recruit greetings and bios, the art redraws, and the rest of the call kinds), so a player can keep AI for some screens and play the others on the stock lines. Each call already falls back to stock text when the AI is off (the preload rule); the switch picks that fallback per kind.

## FT-087 — Offline lines by archetype for every situation (v6)

**Status:** v6 · **Reported:** 2026-12-08

The designer, verbatim: “ad a todo later for v6: for the offline version, we want the comments to all be based on archetype, e.g., add like 50 possible dialogues per archetype or something for each sitaution”.

With the AI off (or its kind switched off, FT-086), every comment a unit makes comes from a written pool per archetype and situation (about 50 lines each): the week's comments, quest lines, reactions to events, level-ups, the way home, greetings. v5 already has two such pools (E-0474's greetings, E-0475's quest remarks), and D-1103 point 1213 makes dealt pools the preferred way; v6 extends them to every situation the stock lines cover today.

## FT-088 — Scenarios where the Market opens only on some weeks

**In [design/new-company.md](design/new-company.md), "The scenario"** (D-1103 point 1265). The designer (2026-12-08), verbatim: "pls add to todo: some (harder) scenarios can allwo market to only open on certain weeks."; on a winter closing in the default game: "ok nvm thats too annoying", "just reserve for harder scenairos".

## FT-089 — Pictures for the events

**Status:** open · **Reported:** 2026-12-09

The designer, verbatim: “add todo to create images for events”.

Every event (events.md: the random events, milestones, the calendar's, threats and raids, faction, relationship and merc moments) gets a picture on its card, as the quests have their room scenes. Events have no art today (no image path in `v5/src/engine/events/`). Make the set like the other art sets: a prompt per event kind from E-0471's pipeline, on Batch at medium, checked by Haiku.

## FT-090 — Remove the Infirmary's Patient Beds upgrade

**Status:** done for v6: it is out (D-1103 point 3845, [design/v6-rules.md](design/v6-rules.md)) · **Reported:** 2026-12-09

The designer, verbatim: “pls add todo to remove the patient beds upgrade -- verya nnoying”.

Today the Infirmary's patient places open only with its tier-1 Patient beds upgrade (D-0799; `params.ts` the Infirmary's places, `base/actions.ts` "needs Patient beds", `base/rules.ts`, `data/names.ts` specials). Remove the upgrade: the beds come with the Infirmary. Redo the Infirmary's tier-1 upgrade list and its costs on paper (a node goes; whatever the beds' worth was folds into the building), and check the auto-player no longer buys it.

## FT-091 — v6 experiment: smoother unit animation without more sprite frames

**Status:** open · **Reported:** 2026-12-09

**The idle is settled (2026-12-23, D-1103 point 2054, E-0623):** option 1, a shader on one picture ("amazing"). Next, when the v6 sheets are made (point 2055): `tools/fx-read.py` also asks for loose parts, the planted weapon line and the held thing (trial on about twenty sprites), and the same breathing is tried on the other held frames.

The designer asked whether the two-sprite idle can be made smoother without drawing many more frames, then, verbatim: “ok just keep the options for v6 expeirments when we get there then, good poinst.”

Options to try in v6 (Godot 4), cheapest first:
1. **Procedural tweens and shaders (no new art):** breathing scale, bob and sway, squash and stretch on hit, a vertex shader bending the upper body with the feet held (`Tween` plus a `CanvasItem` shader). Alive, but no limb moves.
2. **Mesh deformation on the single image:** a polygon mesh over the art, bones with painted weights (Godot's `Polygon2D` + `Skeleton2D`, or Spine with its official Godot runtime). Chest, hair and cloth move, the head tilts; works on our one-image AI art with no cutting; one rig per archetype can carry many units. **Claude's pick for the splash and idle.**
3. **Cut-out (paper doll):** parts on bones (Spine, Darkest Dungeon). Smoothest, but each character must be layered and its hidden edges painted: against the one-image-per-pose pipeline.
4. **Live2D** (community Godot plugin): the anime breathing portrait; costly to author each, portraits only.
5. **AI in-betweening** (RIFE, FILM, ToonCrafter): frames between our two sprites, offline; fine for small moves like the idle, blurs and morphs on big pose changes and softens outlines.
6. **A crossfade or smear between the two frames:** trivial, ghosts; usually worse than the clean swap.

Suggested plan: tweens and shaders everywhere as the baseline, mesh deformation where it shows most (the splash and idle), the frame swap kept for big poses (attack, hurt). First step: a small Godot scene with one unit's splash rigged both ways, for the designer to compare.

## FT-092 — Grab more PeriTune (and Jason Shaw) songs for the soundtrack

**Status:** done (PeriTune E-0489; Jason Shaw E-0643, D-1103 point 2191) · **Reported:** 2026-12-09 · **Updated:** 2026-12-24

The designer, verbatim: “peritune songs are high quality” and “add a todo to grab more peritune songs”; then “jason shaw also good i think (music)”. Prefer a fitting PeriTune piece when replacing a track after a playtest.

**PeriTune completed in [E-0489](../experiments/E-0489-complete-peritune-inventory-and-expand-seasonal-and-quest-mu/README.md), [D-1252](decisions/D-1252-expand-the-soundtrack-with-every-fitting-peritune-recording-.md).** Inventoried all 476 works and downloaded the 277 previously unrepresented works. The legacy category’s 477th post is an announcement. Added 191 recordings: 65 seasonal and 126 quest/battle, including **Folk Roma in place of Mr Lonogan**. The game now has 391 PeriTune recordings, representing 390 works. The full shared soundtrack has 792 recordings, 464 seasonal pieces and 175 location scores; every score belongs to a currently playable site. There is no count ceiling.

**Still unused:** [all 64 works without a suitable current situation, grouped and linked](../experiments/E-0489-complete-peritune-inventory-and-expand-seasonal-and-quest-mu/unused.md): 12 short jingles/stingers, 16 horror/suspense ambience pieces, 26 quiet melancholy/solo/ballad pieces, and 10 modern city/pop/party pieces. These are scene-fit selections from publisher descriptions and instrumentation; a full listening review remains open. A further **22 newer works are held separately for licensing**, not scene fit: commercial bundling requires encryption, while the shared browser/offline library ships open Ogg files. All originals remain in the author cache. The [complete inventory](../experiments/E-0489-complete-peritune-inventory-and-expand-seasonal-and-quest-mu/inventory.csv) records every work’s outcome and assignment.

**Jason Shaw completed in E-0643.** All 399 files on audionautix.com inventoried and measured; 54 added, on top of the 53 already in. The rest is modern band, dance, jazz, comedy and carols, playable on the E-0643 page.

## FT-093 — Far more relic subtypes, each object kind its own, with its own icon

**Status:** open · **Reported:** 2026-12-09

The designer, verbatim: “add todo: relic subtypes should be way, way, WAYYY more, now that its just pure flavor. e.g., each object type for relic should become a relic subtype, and has their own unique icons.”

Today a relic has one of 34 subtypes under its six Types (`RELIC_SUBTYPES`, data/content.ts; D-1183's table: Chair, Table, Storage …), flavour only since D-1236. The name pools already hold the object words under each subtype (`data/pools/relic-objects.json`: about 1,000 a subtype, 32,890 in all; E-0479), so the subtypes can come from there: each object kind (Throne, Stool, Divan, Chaise …) becomes a subtype of its own. Steps: (1) cut the object lists to the kinds that read as a distinct thing with a picture (the lists' heads; the open question on dealing only from each list's first half, E-0479, is the same cut), likely a few hundred in all; (2) the relic's subtype is the object kind, its name's object word from that kind; (3) one icon per kind (gpt-image at medium quality, the Batch API for the full set, D-0581; icon style as the item icons), shown wherever the Type icon is now; (4) the AI's relic call picks the kind (or the engine deals it), as it picks the subtype now. Both UIs show the kind.

## FT-094 — v6: rename "manpower" to "command limit"

**Status:** turned down (2026-12-29, point 3745: "manpower i think is fine") · **Reported:** 2026-12-10

The designer, verbatim: "add small todo for v6 to rename manpower to command limit". The player-facing name of the company's size limit (the Prestige ladder's +1 manpower, the Dormitory rooms, the roster's cap) becomes "command limit" in v6; v5 keeps "manpower".

## FT-095 — v6: players can share the unit art they generate with other players

**Status:** after Early Access (point 3742; the AI server's job, FT-064) · **Reported:** 2026-12-10

The designer, verbatim: "for v6, add a todo: ability for users to allow images they generated to be used by other players -- this is the ai server's job. specifically, requests made by user carrying a certain flag that asks to draw both pose and splash arts can be flagged so it allows the art to be used by other players too."

So the AI server (FT-064) takes an opt-in flag on a player's art request: a request that draws both the poses (the sprite sheet) and the splash art of a unit can carry it, and the server then keeps that art for other players' games too. The client only sets the flag; storing the shared art, and dealing it to other players, is the server's work.

## FT-096 — Sprite scaling never clips: fit into the cell instead

**Status:** done 2026-12-11 (D-1103 point 1377) · **Reported:** 2026-12-11

The designer, verbatim: "btw for tmr: add a safeguard: if you were to enlarge a sprite etc and it would CLIP or go over the borders, then dont and just fit it into the max size without clipping".

So wherever the art pipeline scales a frame up (the unit art's "Scaling the frames" step in `v5/server/unitart/cut.py`, which sizes each frame to the unit's height; any other sprite or picture scaled the same way), it first checks the scaled frame against the frame or cell's bounds. If the scale would push any part past an edge, it uses the largest scale that still fits instead, so nothing is clipped. Check every place a sprite, splash or face is enlarged, not just this one.

## FT-097 — v6: talk to your mercs through the AI

**Status:** open, v6 · **Reported:** 2026-12-11

The designer, verbatim: "add a v6 todo the ability to talk to your mercs via ai" and "it should be a robust system, e.g., it can reference other mercs, memories, etc".

**v5 has the basic version** (D-1103 point 1446): the avatar talks with a merc or a thrall in a chat window, the unit answers in its voice with a face the AI picks and now and then an action between asterisks, with a free-text context and a memory size (the talk's last tokens sent each line); no memories, no other units, no effects. v6 builds the full version on it.

So in v6 the player can open a conversation with any of their units (mercs, and thralls too: one unit kind, D-1103 point 1385) and type freely; the unit answers in its own voice through the AI server (FT-064). It is a robust system, not a one-off chat box: the unit knows and can bring up the other units (its ties, relations and rivals, who it fought beside), its own memories (quests it went on and what happened there, injuries, gifts and relics, its moments with others, its week reports' notes), its persona, speech samples and disposition, and the company's state as it sees it. This needs a per-unit memory the game keeps as it plays (what happened to this unit, compact and retrievable) and a prompt that deals in only the relevant pieces each turn, so the call stays cheap. Open for the design: what a talk can change in play (flavor only, as D-0467 keeps AI text, or small effects like Morale), cost per turn and limits, and Steam's live-AI content rule (D-1103 point 1332).

## FT-098 — v7: a faction quest's giver opens the quest in person, with AI dialogue

**Status:** open, v7 (after Early Access, D-1103 point 1417) · **Reported:** 2026-12-11

The designer, verbatim: "add todo for v7 (pls record v7 as AFTER early access); faction quest should have the quest giver appear at start of quest with ai dialogue".

So in v7 a faction quest starts with its giver on the stage: the envoy who brought the card (DealFaction.envoy, "Sera, emissary of Elven Woods") appears at the quest's start and speaks to the squad through the AI, in the faction's voice (each faction's own letter style, `factions/deals.ts` HOOK), about the job ahead, and the squad answers. v5 already has the pieces: the envoy's name and title on the card, the faction's written voice, and the quest call that writes the squad's lines.

## FT-099 — Gamify the events and the newspaper: more events, flavour names, an image each, a redesigned paper

**Status:** open · **Reported:** 2026-12-12

The designer, verbatim: "add todo to gamify event / newspaper: design more events, an event can have multiple names for flavor (eg +10% workyard can be from good forest, strong summer, etc). THEN, need to conceptualize an image for each. Later need to redesign the newspaper and make the news gamifeid and looks interestig with event images etc".

In order:
1. **More events, each with several flavour names.** Design more events (`docs/design/events.md`, the director's pool); one effect can come under several names dealt for flavour: "+10% Work Yard" as "A good forest", "A strong summer" and so on, so the same rule reads fresh week to week. The names are data (a list per event), picked by hash.
   The designer, verbatim, later the same day: "btw add note: the event drawing thing should also include minor events, e.g., someone homesitkc etc, and its hould have WAY more variations". So the draw holds minor events too (small personal ones: a merc homesick, a letter from home, a feud), and far more variety across all of them.
2. **An image for each.** Conceptualize a picture for every event (and, where they differ enough, its flavour names): the concept first, for the designer's review, then the art pipeline (the image rules, AGENTS.md's art section).
3. **Later: redesign the newspaper.** Make the week's paper gamified and good to look at (`ui-gamified-not-spreadsheet`): the events with their images, the news laid out as a real front page, not a list. A redesign: audit, a games survey and tabbed mocks first, the designer picks (the UI mock rule).

- **Sprite prompts for v6 (D-1103 point 1058, step 2).** Next: trim the sheet, splash and look prompts (E-0462 `coldread/README.md`), the spec check that drops poses naming gear in other words, the key's despill, and the look writer's cold-read list (point 1093). Artifact https://claude.ai/artifact/1rQw2qMKZG5eoLmPHWqqXM.
- **v6 music in the vertical slice.** When the production hold and quest scenes exist, use the music player (`v6/apps/game/Sound`), wire Music volume and credits, playtest room ambience, voices and combat hits ([authoring guide](../v6/tools/music/README.md)).

## FT-100 — A difficulty setting that opens the Market only on some weeks or seasons

**Status:** open · **Reported:** 2026-12-13

The designer, verbatim: "but do put it as an avenue to explore: a certain difficulty settings will make it so market only opens on certain weeks OR certain seasons (for example, can make market close on winters)".

Since D-1103 point 1497 the Market shuts every winter on every difficulty (its T4 Winter Stall keeps it open at double prices). The avenue: a difficulty step (P.difficulty) that narrows the Market further, to certain weeks (a market day every N weeks, a travelling trader as in RimWorld's caravans) or certain seasons. Needs the balance paper's stall rows read by season first (balance.md R81's open line).

## FT-101 — Quest flavor text far more varied

**Status:** done: 7,740 texts by place, enemy and faction, accepted (D-1103 point 2780, E-0683); building them into v6 is FT-134; a conflict's own texts are FT-102 · **Reported:** 2026-12-14

The designer, verbatim: "add todo: the quest flavor text should be way, WAY more varied".

The quest's flavor (its card hook, the run call's intro and room lines, the stock lines with the AI off) reads alike from quest to quest. The way in is the samples SOP (design/samples.md): find which fields repeat (the log audit of section 5 over the designer's ai-calls.jsonl, the top-ten share per field), then grow or key their dealt pools (per location type, foe, client, difficulty) so the AI's examples and the offline text differ each time, and cut any fixed example the prompts still carry.

## FT-102 — Quest flavor text of its own for a quest from a conflict

**Status:** done for v6: a war's quests have their own 1,440 texts (E-0683, the enemy is the other faction's people); trade and cold wars and alliances need none, their work is contracts (points 2598, 3764, 3768) · **Reported:** 2026-12-14

The designer, verbatim: "add todo: quest flavor text should also be different if the quest originates from a conflict".

A faction quest dealt by a relation event (a war, a trade war, a cold war between two factions: D-1124, factions/relations.ts questWar) reads like any quest of its client. Its card hook, intro and lines should say what the conflict is and whose side the company takes (the quest-start comment already can, D-1103 point 1330), with their own pool keyed by the conflict's shape (war, trade war, cold war, alliance).

## FT-103 — Grok experiments, once the xAI key has credit: its pictures (magenta vs transparent, splash and sprites) and grok-4.3 vs the newest Grok on structured answers

**Status:** done (E-0528, 2026-12-14) · **Reported:** 2026-12-14

The designer, verbatim: "add a todo after i put some $ into groke: experiment with the image generator (in particular transparent background / magenta, same for sprites), and experiment with 4.3 vs latest grok in say structured formats".

1. **Pictures** (D-1103 points 1559-1560: the Art AI setting's Grok Imagine and Grok Imagine 2.0): xAI documents no transparent background and answers JPEG, so the splash is drawn on magenta and keyed (`server/unitart/fit_key.py`) and the sheet keyed by cut.py. Test both models at 1k and 2k on a few mercs: whether any wording gets a real transparent background, how clean the magenta key is on JPEG (fringe, despill, the vignette's edge), the sprite sheet on the template (the several-image edit's REST shape is undocumented: `images` as sent), and the cut's code checks and Haiku reads against GPT medium. An experiment record (`rec.mjs experiment`), samples to the designer.
2. **Text**: grok-4.3 (the chat's and the API writer's, the cheapest) against the newest Grok (grok-4.7 on the API; grok-4.5 and 4.6 are listed too) on the game's structured prompts: the chat (strict JSON schema), the unit art's look and pose write (any JSON object), a quest or report prompt; per model the share that parses and passes the engine's checks, the voice, the time and xAI's cost (`cost_in_usd_ticks`), at reasoning none and low.

## FT-104 — The late game's Prestige tiers (21-30) and their events

The designer (2026-12-16, D-1103 points 1603, 1604), verbatim: "tiers 21-30 are for the (not yet designed) late game" / "for 21-30 just igve them numbered names, e.g., Legends Tier 1, Legends Tier 2, etc." / "Have like 2-3 random options per region per prestige tier up to and including prestige 20. 21 - 30 just leave out for now and as future todo." Owed with the late game: the Core Balancing Table's rows 22-30, the Prestige each tier starts at (`P.prestige.lockedTiers` become `standings`), the foes' level table past Lv 25, and the tiers' events (21-30, 2-3 a region). Tier 21 is reachable today and has no event of its own.

## FT-105 — v6: every Prestige tier has its own image

**REMOVED (2026-12-29, D-1103 point 3629), the designer:** "prestige pictures is deprecated no? remove." A tier's painting is your own fort as it stood then (D-1103 point 2394; the screens are accepted, point 2403, FT-122). What stands below is history.

The designer (2026-12-16), verbatim: "add todo for v6 -> prestie tigers should have images. but v6" (Prestige tiers; not in v5). Owed in v6: one picture a tier, Unknown to Legendary and the Legends tiers, shown where the tier is (the tier-up, the Prestige screen, the ladder). The names say how famous the company is (D-1103 point 1608), so the pictures should show that fame grow.

## FT-106 — v6: the weather at the base too, seen and heard

The designer (2026-12-16), verbatim: "add todo for v6: weather in base too (background/sound)". Owed in v6: the week's weather shows on the base's background (rain, snow, fog, a storm's light) and is heard there, as it is on the quests.

**The sounds are made** (point 3632, E-0729): one loop for each weather and a background for each land, [sound.md, "The fort"](design/sound.md#the-fort).

## FT-107 — Before v6: random skill names for the offline version

**Status:** done (D-1103 point 3596): v6 uses v5's system and its lists as they are, personality word included; copy `names/moves.ts`, `move-modifiers.json` and `move-actions.json` over.

The designer (2026-12-16), verbatim: "add todo for before v6 to generate random skill names for the offline version". To do before v6 starts. What exists: with the AI off a move's name is two dealt parts, a front word from the merc's personality or the move's mod and an action word for its skill, style and move (E-0479, `v5/src/engine/names/moves.ts`, "Furious Rank Breaker"); `data/pools/move-names.json` (87 keys, 8,492 whole names by move and personality) is written and unwired. Owed: check that every skill, style and move has enough names that a whole offline game does not repeat them, read them for quality, and fill the gaps.

## FT-108 — Redo the room pictures in the shared scene style

The designer (2026-12-17), verbatim: "we want to use the same thing for like room images for both battle locations and buildings, and other non splashes/sprites when we redo them later." When the quest rooms, the fort's building rooms and the other scenes are redrawn, use `docs/design/scene-art.md`'s style line and rules (D-1103 point 1654). Try two or three rooms with units standing in front first: the rooms were drawn plain so the units stand out.

## FT-109 — Rework the Broker's Hall whole (next, after the event images)

The designer (2026-12-17), verbatim: "broker office needs to be reworked completely. it is very annoying right now, requiring much micro management." / "its the only remaining game feature thats not great" / "add a todo after we finish fixing event images". D-1103 point 1659. Start by listing every click it asks for in a week and what each one decides, then propose a design with far fewer (a redesign gets mocks before code).

## FT-110 — Event writer chooses each merc’s pose for the event

The designer (2026-12-19, D-1103 pt 1803), verbatim, “pls add todo for the event writer: the mercs shown on event should pick pose dependsing on what the evnet is.”

For each merc sprite on an event card, choose an existing pose that fits what that merc is doing or how they react. Two mercs in the same incident may need different poses. Carry those choices from the [event writer’s pass](design/events.md#how-events-are-made-now-e-0553) to the cast shown on the card.

## FT-111 — v6: one music a quest, not two

**Status:** built in v5 (D-1103 point 1837: the battle recording plays the whole quest); v6 still owed · **Reported:** 2026-12-20

The designer (2026-12-20), verbatim: "add a todo: for v6 quests, we just want one music instead of two musics." / "so just use the same music for the non battl ean db attle. quests are too short to have two music". Today each quest score is an exploration and battle pair that crossfade at every room ([D-1233](decisions/D-1233-one-hold-melody-through-four-seasons-and-a-battle-cue-per-lo.md), the [music authoring guide](../v6/tools/music/README.md), `v6/apps/game/music/music_director.gd`). Owed in v6: one track plays the whole quest, through the walking rooms and the fights alike, with no switch between them. Choose which recording each terrain and named site keeps. Then update the catalog, the director's `set_combat` handling, the authoring guide and D-1233.

## FT-113 — v6: a dismissed merc or a captive let go leaves only at End week

**Status:** open, v6 · **Reported:** 2026-12-24 (D-1103 point 2197)

The designer (2026-12-24), verbatim: "add note for v6: dismissing/let going a merc/captive should only let go after you press end week". In v5 they are gone the moment you press it. Owed in v6: Dismiss (a merc) and Let go (a captive) only mark the person; they leave when the player presses End week.

*Claude's reading, to confirm when it is built:* until End week the person shows as leaving and the player can take it back; the same holds for a Stranger turned away on the Unknowns screen (point 1884). Open: whether the bed or cell, the Job and the relic free up at once or at End week.

## FT-114 — v6: sales at the Broker's Hall and the Contracts Office happen at End week

**Status:** open, v6 · **Reported:** 2026-12-24 (D-1103 point 2221)

The designer (2026-12-24), verbatim: "broker hall pls add note in v6 the sale should not be instant for both broker hall and contract office but triggers at week end instead" / "contract office, the unit being loaned stand there. broker hall: the captive bieng sold is displaeyd there". In v5 a captive's sale, a side quest's handover and a Supply delivery pay the moment you press them; only a Merc loan already pays at End week. Owed in v6: all of them are only marked during the week, then paid and handed over at End week, and until then the captive being sold stands in the Broker's Hall and the merc being loaned in the Contracts Office. The same idea as FT-113 (dismissing, letting go).

*Claude's reading, to confirm when it is built:* the player can take a marked sale back until End week; a Supply's goods are set aside at once, so they are not spent twice; the captive keeps its pen until it leaves; the gold cannot be spent before End week.

## FT-115 — Events with a travelling market

**DROPPED with FT-071 (2026-12-25, D-1103 point 2567;** *Claude's reading* of "traveling traders is deprecated")**.**

**Status:** open, no date · **Reported:** 2026-12-24 (D-1103 point 2225)

The designer (2026-12-24), verbatim: "market should have one or two. i think we will eventually add events on it that has traveling market". The Market's room is drawn with one or two standing places for it. *Claude's reading, to confirm when it is designed:* the people standing there are the visiting traders; what they sell and for how long is not designed.

## FT-116 — v6: the background behind a dialogue portrait shows the feeling

**Status:** open, v6 · **Reported:** 2026-12-25

The designer (2026-12-25), verbatim: "btw pls add idea for v6: when mercs are in dialogue, the background behind their character portrait should be used to indicate their feeling. e..g, angry, the background is like fire or something. when dreamy its clouds with happy face, etc."

So in v6 the picture behind the speaker's face changes with how they feel in that line: fire when angry, clouds with the happy face when dreamy. *Claude's:* the drawn faces are cut out from their backgrounds, so one shared set of feeling backgrounds serves every unit and no face is redrawn; and since there are only four faces (neutral, happy, angry or serious, surprised), one face with different backgrounds can say more feelings (happy with clouds is dreamy, happy with something else is proud). Open for the design: the list of feelings, whether the backgrounds move, and who picks the feeling for a line (the AI that writes the line, which already picks the face, or the engine).

## FT-117 — v6: build the reveal screen (the covers fly off)

**Status:** open, v6; the covers' art is done, and the sounds ([sound.md](design/sound.md#opening-an-unknown)); the ankle cuffs are not · **Reported:** 2026-12-25 (D-1103 points 2298, 2310, 2342; at most five at once, 2356, 2362, 2365)

The designer (2026-12-25), verbatim: "ok make sure everything is written down etc so that v6 implementor later can pick it up". Recruits, captives, relics and treasure chests (point 2961) are opened together in the foyer; hiring and capturing happen on a page of its own, Who stays. **Start at [concept-art.md, "To build it in v6"](design/concept-art.md#to-build-it-in-v6-ft-117):** the rules, the files, the sizes and the motion. Art: `v6/covers` (assets repo). The next page, Who stays, is in the same section; marking someone to leave is FT-113.

## FT-118 — v6: build the lootbox: the list in the Warehouse and the opening

**Status:** open, v6; the boxes' art, the motion, the sounds and every item's picture (E-0670, E-0660) are done · **Reported:** 2026-12-25 (D-1103 points 2356, 2366, 2372, 2373, 2379, 2381)

The designer (2026-12-25), verbatim: "and since you already drew the chests etc, pls also put it in notice so the implementor knows what to do". **Changed 2026-12-27 (points 2949, 2956): it waits on the page Fortune and opens there with recruits, captives and relics, up to five together.** Before: a won box waits on the Warehouse's Lootboxes tab until the player opens it, one at a time; it opens in the fort's foyer and its finds come up on cards. **Start at [concept-art.md, "The lootbox: notes for the v6 implementor"](design/concept-art.md#the-lootbox-notes-for-the-v6-implementor-ft-118):** the rules, the files, the steps with their times and sounds. Art: `docs/img/concept-art/lootbox/boxes/`.

## FT-119 — v6: loot on cards on every screen

**Status:** open, v6; every item's picture is drawn (E-0670, E-0660) · **Reported:** 2026-12-25 (D-1103 points 2383, 2384, 2386)

The designer (2026-12-25), verbatim: "small cards looks best for quest board, and making it consistent rhroughout. yea cards are generally best i think." Every reward is a loot card with its rarity's band: small on the quest screens, large when it is won. **Start at [concept-art.md, "Loot on cards everywhere"](design/concept-art.md#loot-on-cards-everywhere-notes-for-the-v6-implementor-ft-119).** The opened lootbox is FT-118.

## FT-120 — v6: the AI paints your fort for a Prestige tier

**Status:** after Early Access (point 3742) · **Reported:** 2026-12-25 (D-1103 point 2394)

The designer (D-1103 point 2394, 2026-12-25): "add a v6 todo: there is an option to "ai paint" it, so have the AI paint your fort instead" / "(given your fort layout, give it creative freedom)".

- On the Prestige menu each reached tier hangs a picture of the player's own fort as it stood when the tier was reached: by itself the game's own screenshot (free, always there).
- **The option:** the player can have the AI paint that fort instead. It gets the fort as it is (the screenshot, and the layout: rooms, floors, tiers, season) and is free in everything else: view, light, weather, style, what happens around it.
- *Claude's:* the screenshot is kept, so the painting can be switched back; a live picture costs money, so it is asked for by a button, never made by itself, and counts on the player's AI allowance (FT-064); until it is finished the screenshot hangs there. Paintings of people follow the usual picture rules (adults only).
- **The brief is the designer's (points 2400, 2403):** attach the in-game cross-section and ask for a beautiful painting of it with very much creative liberty, only the ROUGH places of the rooms kept, in ONE style: a romantic oil. The exact text: `prompts/c1.txt` in E-0662. GPT Image 2.6 Sunburst High, 2048 x 1072, about $0.051 a picture.
- A sample and the screen: [E-0662](../experiments/E-0662-prestige-screens-for-v6-the-menu-a-small-step-and-a-major-ti/README.md).

## FT-121 — Final phase: draw the enemies that are left (D-1103 point 2402)

**Status:** being done since 2026-12-27 (points 2900 to 2910), folder 1: all splashes, then all sheets, on Codex. How and what is left: [E-0654 HOWTO.md](../experiments/E-0654-the-enemy-concept-table-35-factions-96-enemies-each-one-writ/HOWTO.md).

## FT-122 — v6: build the Prestige screens

**Status:** open, v6 · **Reported:** 2026-12-25 (D-1103 points 2391, 2393, 2394, 2403)

The designer (2026-12-25), verbatim: "ok pick romantic oil. then ettle ave and record, thee concept arts work." The menu with a painting of the player's own fort for every tier, the small step's popup, the new tier in the gallery. **Start at [concept-art.md, "The Prestige screens"](design/concept-art.md#the-prestige-screens-notes-for-the-v6-implementor-ft-122).** The game must keep a picture of the fort at each tier reached. The AI's painting is FT-120.

## FT-123 — v6: no Power number anywhere

**Status:** open, v6 · **Reported:** 2026-12-25 (D-1103 point 2414)

The designer (2026-12-25), verbatim: "remove power. power is deprecated, rmeov eit from v6 entirely (add note)".

- **v6 has no Power:** not on a screen, not as a sort, not in the AI's texts, not in the rules. A merc is read by level, stars, skills, attributes, HP and the attack's own numbers (its hit, its damage a second).
- **Where v5 uses it, so that it is not carried over:** the merc card's emblem, the roster's cards, table and sort, the tray's figure and sort, the board's squad chips, the quest briefing, the level-up lines (`week/views.ts`), the text screens, and inside the engine the order in which mercs are proposed for a squad (`quest/board.ts`, `quest/index.ts`) and `squadPower` (`fight/index.ts`).
- *Claude's:* where an order of fighters is needed, v6 sorts by the level of the skill they fight with; how a squad stands against a quest is the quest's own estimate, as now. An accepted picture or an older page that still shows Power is out of date on that point only.
- v5 keeps it; nothing changes there.

## FT-125 — v6: the Contracts Office gives out every request, the captive ones too

**Status:** v6 (the real game) only; v5 stays as it is · **Reported:** 2026-12-25 (D-1103 point 2437), the designer: "Contract office now the sole building responsible for spawning both captive request and merc request, because the building was underperforming. -- the captive request should ONLY appear after classroom is built though."

- Captive requests (v5: the Broker's Hall's side quests, [captives.md](design/captives.md) items 6 to 8) come from the Contracts Office, beside its supply runs and merc loans ([requests.md](design/requests.md)). The Broker's Hall (v6: Obedience Classroom, then Obedience School) only trains.
- None appears before the Obedience Classroom is built.
- **Once the office has two requests, one is always a resource request (Supply) and one always a merc loan** (D-1103 point 3274); v5 draws each at random.
- Its upgrade for one captive request more moves along (v5: Second Request, shown as Buyer Ledgers; v6's name in E-0648 `upgrades.txt`).
- *Claude's, open:* the classroom's screen keeps the training queue and "train and fulfill"; which building's tier and Effectiveness set the captive requests' stars and pay is for the balance pass (v5 reads the Prestige tier).

## FT-124 — v6: build a unit's own page (merc, thrall, captive)

**Status:** open, v6 · **Reported:** 2026-12-25 (D-1103 point 2486)

The designer (2026-12-25), verbatim: "excellent they will do well as concept arts. just use them straight i think as concept art slash mocks." **Start at [concept-art.md, "A unit's own page"](design/concept-art.md#a-units-own-page-notes-for-the-v6-implementor-ft-124).** The woodblock strips are ready to use in `docs/img/concept-art/merc/strips/` (point 2487: "do save the wood separator too / we can use it fr v6").

## FT-127 — NOTICE: draw the background images of the unit pages (art on paper)

**Status:** drawn, all 810 (2026-12-26, point 2630); a unit gets its main skill's, point 4241; open: building it into v6 · **Reported:** 2026-12-25 (D-1103 point 2486)

One drawing for each race, gender and skill or fighting style, the same for merc, thrall and captive: **810, all drawn** (points 2494, 2515, 2542, 2630).

- **How:** the table of all 810 is written; **follow [HOWTO.md](../experiments/E-0668-paper-drawings-the-table-and-the-plan-for-the-line-drawings-/HOWTO.md) step by step**; the look in [art-on-paper.md](design/art-on-paper.md).
- **Drawn:** `v6/paper-drawings/<race>-<gender>/two-handed-heavy.webp` (assets repo), one for each race and gender; and one for each of the other 44 jobs. The eleven early ones by kind (`docs/img/concept-art/paper/drawings/`) are concept art only.

## FT-128 — Level-up events for building levels 5 and 6, and the pictures of levels 2 to 4

**Status:** open, v6 events · **Reported:** 2026-12-25 (D-1103 point 2512)

The designer (2026-12-25), on whether every level-up should have its own picture: "yes they should. pls todo the tier 5/6, since their concepts arent done yet."

- **Levels 5 and 6:** no stories and no pictures: 106 of each (53 buildings, two levels). Each level's one-line room concept is written (E-0648 `tiers.txt`), its upgrades are not (FT-072); start once they are designed. The way: E-0553 `buildings_steps2.py` and `buildings_steps2_pick.py` for the stories, `steps2_art.py` and `art_lean.py` for the picture table.
- **Tiers 2, 3 and 4: the stories are done (point 3322):** three a tier-up, 159 events in the final list (the land story is out, point 3399). Every event has its picture (point 3335; E-0553 README "Four stories for every tier-up"). For tiers 5 and 6 write the same way: 1★ minor news (point 3370), men, women, both; no land story, no gift.

## FT-129 — v6: icons drawn on paper, and a font that fits them

**Status:** icons started in E-0670: colour woodcut picked (point 2559), the work tiles' look accepted (point 2577); every icon drawn 2026-12-26 (902 pictures, E-0670, point 2613) and accepted (point 2624); moodlets, weather and omens, body types and items by half star done (point 3590); settings are words only (E-0703); left: copying the icons (`raw/cut/`, `where.json`) into the v6 assets when v6 needs them · **Reported:** 2026-12-25 (D-1103 points 2524, 2525)

- **Icons:** every icon of the v6 interface (goods, skills, traits, gold, Prestige, Morale, Terror, weeks, arrows) in the style of the end of the week's version A, "looks like drawn on paper". The model: `docs/img/concept-art/paper/icons-on-paper.jpg`; the rule: design/ui-language.md, principle 13. v5's painted icons and the inline SVG icons of the concept mocks are stand-ins until then. First one sheet of a few icons for the designer, then the list, then all.
- **Font:** one with a free licence for a Steam game (OFL) close to the lettering in version A (`experiments/E-0669-*/raw/pics/dr-a2.png`): compare a handful side by side on the real screen, with numbers, minus signs and accents. **Done: Merriweather** (point 2770, E-0682), files in `v6/apps/game/fonts/merriweather/`; the credits screen must show its licence.

## FT-130 — v6: undo a purchase that costs Prestige

**Status:** open, v6 · **Reported:** 2026-12-25 (D-1103 point 2533)

**Changed (point 3738): only toggles can be undone.** Everything else bought with Prestige stays; what is said below about Prestige, gold and goods holds for toggles.

The designer (2026-12-25), verbatim: "v6 needs to add the ability to undo a purchase that costs prestige, except tier increases or goods unlock. for example, they can undo the toggles they bought, rendering them unusable. just add notes".

- **What can be undone:** anything bought that holds Prestige, such as a building's toggles. An undone toggle can no longer be used.
- **What cannot:** a tier increase and a goods unlock.
- **Where it stands in v5:** nothing can be undone. v5 had a Disable switch, removed on 2026-12-09 ("Remove Disable", point 1291) with the dimming of upgrades; the Morale and Terror penalty for a Prestige shortfall stays. Only production buildings hold Prestige (point 1635). design/prestige.md "Spending and shortfall".
- **Undoing gives the Prestige back.** The designer (2026-12-25), verbatim: "yes undoing gives the prestige back. its a way to prevent death spiral". So it must stay possible during a shortfall.
- **Gold and goods do not come back, but buying it again is free.** Verbatim: "the gold and goods does not come back, but it becomes free to re-pruchase". *Claude's reading:* free of gold and goods; it holds its Prestige again, so it needs that much free.
- **Job slots are not part of it:** "job slots dont cost prestige anymore". In v5's tree what is left to undo is a production building's toggles and special upgrades (battle item supplies, the T5 upgrade); its yields are goods unlocks.
- *Claude's:* a toggle that is on when it is undone switches off.

## FT-131 — v6: build the paper screens: Who stays, the relic page, the quest's unit list, the goods list, the end of the week, the small Prestige step, Morale and Terror

**Status:** open, v6 · **Reported:** 2026-12-25 (D-1103 points 2549, 2550, 2552)

The designer (2026-12-25), verbatim: "all the choosing people, who stays, etc are good and finalized, pls save them as the up-to-date concept arts". **Start at [concept-art.md](design/concept-art.md)** (the section of each screen) and [art-on-paper.md](design/art-on-paper.md) for the rules (where a woodcut may stand, the wood carving a row). Working mocks to copy from: E-0669 `mock/play/` (`stays.html`, `goods.html`, `step.html`) and E-0667 `mock/play/mood.html`; the end of the week and the relic page follow their pictures. Most woodcuts are printed fainter than in the pictures (point 2538).

## FT-132 — v6: goals at the top right teach the game (the tutorial), like Conan Exiles

**Status:** for Early Access; **the design is ACCEPTED (point 3058): [design/goals.md](design/goals.md)**; **the concept art is ACCEPTED too (point 3090, E-0701): [design/concept-art.md](design/concept-art.md)** (point 2958; [E-0696](../experiments/E-0696-the-goals-that-teach-the-game-the-system-like-conan-exiles-j/README.md), https://claude.ai/artifact/RAiJ7qvXkuPSptBpxCmKyG); its menu is called "Goals" · **Reported:** 2026-12-25 (D-1103 point 2566)

The designer, verbatim: "the TUTORIAL or first weeks' hints will be in the form of Achievements, like conan exiles. i.e., you have the "goals" on the top right that when done gives you achievement. For example, an achievement path can be to gain prestige. the first goal is build a prestige building, then staff it, etc." and "they, like the ACTUAL achievmeents, rewards character creation points, in a mini roguelite way".

- **Up to five active goals stand at the top right,** with their steps (point 3014: "up to 5 active goals maybe"; it was one). "The first quest" is active when a new game starts.
- **The game brings a path's card up the first time the player needs it,** unless it is already completed: the first time a merc could level up but lacks Morale, the Morale card opens (point 3014). The first time a good is lacking, any good, the Market's card opens. **Appearing is not unlocking** (point 3017): a family is unlocked when it stands in the menu; only some cards appear by themselves, never Introduction to Production or Introduction to Building. Lists: E-0696 `paths.py` `UNLOCK`, `APPEAR`.
- **Every step is tracked retroactively and persists between plays** (point 2987): a deed done before its path opens counts when it opens, and single steps, not only finished paths, stay done in every later company. *Claude's:* so the deeds are tallied from week 1 and kept outside the saves, like the Bestiary (FT-149); a path pays once.
- A finished path is kept for good, across games, and gives points for the avatar in every later game: from 40 to the target of 100 (points 2920, 2923; [design/new-company.md](design/new-company.md)).
- It replaces v5's strip "Prestige building next" and the separate tutorial (FT-084). Tutorial events are deprecated in favour of the goals (point 3186); the first autumn's event on winter (point 2012) is dropped, and the goal "The first winter" opens with the first autumn and explains winter.
- **A menu of its own, and each card explains its subject** (point 2962): what Prestige is and what it is needed for, before any goal.
- **Families, each a tree of small paths like "The first quest"; a finished path pays points and opens more, so the player is not overwhelmed** (point 2964).
- Families so far (points 2972, 2982, 2986): Quests, Side quests, Prestige, **Morale** (never "Needs"), **Manpower** (never "People"), Production (*Claude's*, was Farmland and Industry), Buildings, **Efficiency** (toggles, point 3011), Gold and the Market, **Fortune** (opening chests and the rest, point 3005), **Relics**, **Items**, Captives, Thralls, Factions. One goal teaches the Prestige buildings' unique bonus.
- **A tutorial first, achievements second; never tedious; no step names which building or good to pick, so nobody is forced into one order** (point 3013); no step that is done by itself, like serving a need (point 3026); no step needs a building that no step before it told the player to build (point 3044), nor an upgrade no step told them to buy (point 3051). Morale's later paths end in plain levels: 7, then 10, 15, 20 (point 3028).
- **51 paths of 2 to 5 steps (one of 7, one of 9)** (point 2991); the 106 achievements are a page of their own, 1 creation point each (point 3723). **Every path pays the same** (point 2998); *Claude's:* 3 points, so any 20 reach 100 and all 51 reach 193. The list: E-0696 `paths.py`.
- **Some paths go in any order,** like "Well prepared" (point 3001); their card says so. The others are numbered.
- **"A great name" follows "A name for yourself": reach rung 21, 22, 23, 24, 25** (points 3010, 3015); it can be finished once those rungs exist (FT-104).
- **Every step TEACHES something the player needs to play** (point 3010); opening a screen, like the Bestiary, is never a step.
- **Every family has a trigger that unlocks it** (point 3007): Quests from the start, Side quests after the first quest; the others in E-0696 `paths.py` (*Claude's*).
- **All families accepted** (point 3058). The menu is called "Goals" (3077). The event for a new Envoy's Office still gives 10 favor, although that alone finishes "Reach 10 favor": fine (3093).
- **Done (point 3059, accepted in 3090):** concept art of how the goals are presented and how the active ones show in game: the up to five active goals at the top right, a card that comes up, the menu, a finished path.

## FT-133 — v6: build the homecoming with each merc's XP above the prizes

**Status:** open, v6 · **Reported:** 2026-12-25 (D-1103 points 2570, 2574)

The designer (2026-12-25), verbatim: "yup looks good. pls record as final concept art for this." One screen: a row of XP cards, the prizes, the squad evenly apart on the floor of the Gate's room. **Start at [concept-art.md, "Loot on cards everywhere"](design/concept-art.md#loot-on-cards-everywhere-notes-for-the-v6-implementor-ft-119),** the homecoming's lines.

## FT-134 — v6: only quests have texts; a request shows only who asks

**Status:** open, v6 · **Reported:** 2026-12-26 (D-1103 point 2598)

The designer (2026-12-26), verbatim: "we are going to remoev (pls note this) those texts in v6. only actual quests have texts. ordinary requests only have the quest giver as flavor". Leave out v5's sentences on requests (`contracts/index.ts` and `contracts/broker.ts`, `o.text` / `r.text`): a goods, relic, loan or captive request shows its giver (`quest-givers.json`) and its data. A quest's text comes from the pool by location and faction (E-0683, for v6's final places; point 2773): `experiments/E-0683-the-quest-texts-again-for-v6-s-final-places-and-enemies/quest-texts.jsonl`, a line for each of the 360 places (`id` as in E-0676, one enemy each), 2 texts a faction and 4 for nobody's (`none`); " / " in the woods' texts is a line break, which replaces v5's one `HOOK` a faction (`factions/deals.ts`).

## FT-135 — v6: draw the 72 envoys, and the nine faction homes

**Status:** done: the homes, all 72 envoy pictures (point 3668), their sprites, the full merc sheet of 14 pictures, and the nine flags (point 3700), in assets `v6/envoys`; the look and the rules: [concept-art.md](design/concept-art.md), the envoys. What they say at the quest's start: FT-174 · **Reported:** 2026-12-26 (D-1103 point 2602)

The designer (2026-12-26), verbatim: "envoy is basically just the envoy splash and sprites, correct? in that case, we want two for each faction, one male one female". Each faction's envoy (title, race, look and voice in `v5/src/engine/data/factions.ts`: a shieldbearer, a knight of the court, a court scribe, a trade captain, a warrior, a fence, an emissary, an appraiser, a slave trader) as a man and as a woman, a splash and sprites by [unit-art.md](design/unit-art.md). The scene: `quest/snow-wastes/snow-wastes-1-faction-envoy.jpg`. The nine homes (one line each: `v5/src/engine/data/worldmap.json` landmarks) are places for the world map and the quests that events open, drawn as any place.

## FT-136 — v6: a grander picture for each building's "increase tier" step

**Status:** done: all 53 buildings at tiers 1 to 4 accepted and in the assets repo, `v6/fort/increase-tier` (D-1103 point 3252, [E-0709](../experiments/E-0709-the-increase-tier-pictures-every-building-as-a-small-island-/README.md)); tiers 5 and 6 wait for their upgrades (FT-072) · **Reported:** 2026-12-26 (D-1103 point 2636)

The upgrade menu's step to the next tier gets a grand picture, not an icon, for each building; only tiers 1 to 4 for now (53 buildings).

- **Where it goes:** the head card of a tier's column. In the accepted menu (`docs/img/concept-art/screens/building-2-farm-upgrades.jpg`) it is about 160 x 125 px with a building picture of about 110 x 50; in the paper farm (E-0675 `mock/play/farm.html#ups`) a tier step looks like any other upgrade, 142 x 132 px, with one stand-in icon (`step`).
- **What each tier is:** names and what stands in it, E-0648 `tiers.txt`; the rooms in words, `rooms.txt`; tier 1's rooms are painted (`raw/final`), tiers 2 to 4 wait.
- **The icons without a sign and the empty signs** (E-0670 `rest.py` `PLAIN`, `raw/cut/sign-*.webp`) are there to build on.
- **Changed (point 3233): the room as an open box, a floor and two walls, no building, in the same woodcut style;** the tier's color on the upper walls, contents from the rooms' table (point 3235, E-0709), or from the icon's own row where the room's does not read, never a flag (point 3239, `icon_rows.py`). Before that: the whole building with its ground as one small island of land, cut out, no frame, seen from above at an angle, a colour woodcut.** The pattern is the farm's: E-0675 `prompts/tu-c-2.txt` (written by `tiers.py`, kind `c`), result `raw/pics/tu-c-2.png`, with E-0670 `raw/pics/c4-farm1.png` as the style reference. One sheet a building keeps its tiers alike and each step grander: the farm's has six (2 rows of 3, 1536 x 1024); tiers 1 to 4 are wanted now, so 2 rows of 2.
- **Words to fill in a tier:** the material from place-art.md "The six tiers", the two to four big things from `tiers.txt`.
- **Cutting out:** E-0675 `mock/assets.py`, the block "the grand tier pictures" (cuts along the emptiest lines, clears the paper outside each island). Shown up to 352 px square for the next tier, about 110 to 180 px for the others, so each needs about 500 px.
- **Ten more are drawn (E-0688, point 2847), and none is an icon:** at about 100 px an island cannot be read; only for the big picture.
- **An indoor building is an open-fronted house on its island** (the smithy, the pilot: E-0675 `smithy.py`, `prompts/tu-smithy-1.txt`, shown with the accepted smithy, point 2649); a room under the ground still needs its own try.

## FT-137 — Toggles for the rooms' shading in the fort screen

**Status:** for v6's fort screen, later (D-1103 point 2660) · **Reported:** 2026-12-26

The designer: "we can put this as toggles in the fort screen later". The room's dark: whole room (the default), borders only, off; shown on E-0674's page, code in its `page3.html` (`cellOf`).

## FT-138 — v6: every inside-building screen's concept art redone in the new paper frame, with a wood carving for each building

**Status:** the screens are done and accepted (D-1103 point 2750, E-0678); left: the woodcuts (FT-141), the rooms above tier I · **Reported:** 2026-12-26 (point 2682)

The designer: "after we finalize the top bar and embassy concept arts, we should redo the concept arts for morale buildings, domritory rooms, basically all the inside building concept arts to use the new one). in particular, you have to create the wood carving for every single building."

- **The frame:** points 2649, 2656, 2662 and E-0675: the room's picture at the left, the workers along the bottom, the carved strip in the tier's colour, one great sheet at the right, the game's top bar.
- **Done, on paper:** `docs/img/concept-art/screens/building-1` to `-17`, how each works in concept-art.md, clickable: https://claude.ai/artifact/QhN3CKJTHWHBNWGqUVxEfh. The other need buildings are the Tavern's screen with their own goods (point 2745; data in E-0678 `buildings.js`).
- **For v6:** the farm, the smithy and every production building take the one toggle too (concept-art.md, "One toggle"); their pictures still show the old one.
- **The carved strips:** done for all 53 (point 2736): `docs/img/concept-art/building-strips/`, how: `docs/design/wood-carvings.md`.

## FT-139 — v6: demolish a building, an empty foundation or an empty dug room

**Status:** v6 (the real game) · **Reported:** 2026-12-26 (D-1103 point 2721)

**Changed (point 3737): of the buildings only a Dormitory or a Prison, from the second one on; nothing comes back.** Empty foundations and dug rooms as below.

The designer, verbatim: "add note for v6: allow demolishing foundation as long as its empty. same for mines".

- An empty **foundation** (above ground) can be taken down, and an empty **dug room** (below ground) filled in. Since point 2855 a **building** can be demolished too ("btw you can also demolish foundaint/buildings … its a RARE case."): it leaves its empty foundation. Shown in the Build layer's mock (E-0685): a small button beside "Where does it go?", asked twice. An animation is optional, the implementor's choice, and needs no concept art (for example the drape and the squash of the other animations, with dust).
- Claude read "mines" as the dug rooms, not the Mine building.
- **To settle when it is built:** a slot that holds up another (a foundation or building above it, a dug room reached only through it), and whether any of the gold comes back.
**FT-140: Dialogue for every curio (D-1103 point 2741).** **Replaced (D-1103 point 4339, 2 January 2027): not by curio but by personality and skill, twenty lines a skill, written, in E-0684 `final/`.** What stood here before: The designer: "for all curios that requires talking, will have to create 1-2 dialogues per combination of (merc personality, curio)"; "i think each curio should have dialogues no? at least the merc saying things?" **What is written (point 2765, replaces the earlier count):** "should be (curio, ARCHETYPE, skill for curio, (is the chance < 33%, between 33 and 66, or above 66)). for each, write the comment before, comment when success, comment when failure." So nine comments for each curio, archetype (the 152 voices of `archetypes.json`) and skill of that curio: before, success and failure, at a chance under 33%, 33 to 66%, over 66%. Things too: "a doctoring bag? how curiosu". **What holds now (point 2783):** the curio never answers, only the merc speaks; lines about the curio itself only before at 50% or better and for success; under 50% and failure use lines shared between curios, five each by archetype and skill (before under 50%, failed at a bad chance, failed at a good one). Claude's pick, not answered yet: the two curio lines are the same whichever skill is used (1.9 million lines; with the skill 3.7 million). Thralls too. Samples: https://claude.ai/artifact/AStmnk6g9m22wY3WFhn3qJ, "Curios". **For now general lines, used at every curio (point 2787): PLACEHOLDERS, to be replaced by this to-do. One an archetype at first; since 1 January 2027 twenty more for each archetype and gender, twelve for a thing or an animal and eight said to a person (E-0684 "At a curio, and the year in the special edition").** The writing for each curio waits for the designer's word; all other lines are written first (E-0684 `BRIEF.md`). **Also to do: take the target's reply out of E-0676's talking demo** (`demo2.js` `S.reply`, the `reply=` in `demo2_data.py`). **Earlier count:** per single curio that is about 12.9 million lines; Claude proposes per kind of curio (about 50), about 270,000. Only a to-do, not to be started yet ("just put it on the todolist so wedont forget"). The count since (point 2781): 16.4 million with 194 voices; the way is asked in E-0684. After the curios are final; read prompts.md first (plain speech, "who says that?").
**Waits (point 2881): for now a curio gets the archetype's one generic line, written in E-0684.** **Piloted 2026-12-27: [E-0689](../experiments/E-0689-what-a-merc-says-at-each-curio/README.md); a curio that is a person is spoken to (point 2875).** **Not split by gender; next after E-0684 (point 2851).** The designer: "oh ok, not that many then. we dont split by gender for curio. if this one works we can try that next." Two lines for each curio and archetype, shared by man and woman, and the shared ones by skill: about 1.9 million at 4,680 curios, 2.5 times E-0684. Write it E-0684's cheap way (its README, "What it costs").

## FT-141 — v6: two background woodcuts for each building's sheet

**Status:** done 2026-12-29 (points 3684, 3688): 106 drawings in the assets repo, `v6/building-woodcuts` · **Reported:** 2026-12-26 (D-1103 points 2750, 2892, 2895, 2899)

The designer: "pls add todo to draw the woodchips too"; "for the background ones, we want the style to mimic the one we use for merc cards"; "for building background go with two."

**Everything needed is in [woodcuts.md](design/woodcuts.md), section 2:** the style, the table to fill, the tool (E-0692 `buildings/`), the checks, the strengths on the screen and where the pictures go. **All 53 buildings;** Smithy, Kitchen and Library are drawn as samples, 100 drawings are left. The table comes first and needs the designer's yes; the tool stops without it. Until then the inside-building screens borrow the end-of-week paper's (E-0678 `mock/assets.py`).

## FT-143 — v6: the company's flag

**Status:** designed and drawn (D-1103 points 3623, 3624), to build in v6 · **Reported:** 2026-12-26 (D-1103 point 2812) · **Choosing it** is part of the new company: [design/new-company.md](design/new-company.md)

The designer, on the middle of the building tree: "just put our FLAG there or something" / "(flag is a v6 todo)".

- **The set and how to build it:** `v6/flag/`, [design/flag-art.md](design/flag-art.md).
- **Where it goes first:** the middle of the building tree, standing free, no circle round it (E-0685 `prompts/page-tree-2.txt` has a plain red stand-in).
- **Ruled (point 2902):** a background motif and an emblem, about 100 of each, chosen at the start; the rules are decided (point 2908, [design/new-company.md](design/new-company.md)). The lists and the drawings are done (point 3623); the player also sets the emblem's size, within limits (point 3624). Left: the Godot picker and the cloth's shader.

**Asked for the fort too, the same day (D-1103 point 2817).** "can you make it so it shows the company flag once we get to making it? so just make it a flagpole or something"; "and add this to v6 todo: company flag".

- **What:** each company has its own flag, and the fort flies it. How the player gets or makes it is open (the New company screen is the natural place).
- **Ready for it:** the fort's pieces are drawn with bare flagpoles and bare rods instead of a painted flag (E-0674 `concept.py`); where each pole's top is stands in E-0674 `raw/kit/flags.json`, so the game sets the flag there. The old concept pictures still show a blue flag with a white stag.
- **Left:** the flag's design and its maker, its place in the New company screen, and the flag drawn moving on a pole and hanging from a rod.

## FT-144 — v6: buildings can have decoration slots too

**Status:** a note for when v6's buildings are made · **Reported:** 2026-12-26

**Settled (points 3736, 3769, 3770): for looks only; the rooms' slots are the only place for decorations, and each goal and achievement gives one (FT-145).**

The designer, verbatim: "btw add note for building later when we do the buildings: building can have decoration slots too." **One slot a room, the same system as the job slots** (D-1103 point 2894; tried in E-0691 round 2). What goes in it (*Claude's reading:* the pieces of the Decorate chest) and whether it does anything is not said yet: ask then. Near it: the trophies from achievements (FT-062) and the hold's decoration layer (D-1195), both cosmetic.

## FT-145 — v6: decorations for the rooms, one for every goal and achievement

**Status:** drawn, E-0740; to build in v6 · **Reported:** 2026-12-26

**All 157 are drawn and described (points 3769 to 3786, 3790): [decorations.md](design/decorations.md).** Those won in earlier games are kept in every new company (3797). What follows is the older plan.

The designer (D-1103 point 2833): "i suggest it should b ethe same with the fort (which is the same with sprites) so it all blends?" The accepted Decorate screen (E-0685) shows v5's 48 pictures as placeholders. The list: `v5/src/engine/data/decor.ts`; the style: [scene-art.md](design/scene-art.md#quest-curios), the sprites' own line, on transparency. The list can grow far beyond 48. Concept and art concept tables first (points 2831, 2832), size and price proposed before drawing. Near it: trophies from achievements (FT-062), decoration slots in buildings (FT-144). The menu's Relics icon is missing too (E-0670 has none; the mock uses a pot).

## FT-146 — v6: when a good is short, building toggles take it before needs

**Status:** v6 (the real game) · **Reported:** 2026-12-27 (D-1103 point 2866)

The designer, verbatim: "pls add note for v6: when in shortage goods priority should go to toggles first before needs/consumptpin".

- **The rule:** when the stock cannot cover everything, the switched-on toggles of the buildings draw first; what is left goes to the units' needs, shared out as today.
- **v5 already runs in this order:** the week's home work with its toggles comes before the needs (`week/index.ts`, steps 3 and 4). Keep it in v6, and let the shortage forecast and the screens say the same.
- **To settle when it is built:** (1) recipes: in v5 the buildings work one after another, so an earlier building's recipe can use up a good that a later building's toggle needs; (2) whether food is an exception, since a toggle could now leave mercs hungry, and a merc short of food for weeks leaves.

## FT-147 — v6: many more newspaper pictures, so adverts and small news are drawn by chance

**Status:** pictures done; the drawing by chance is for the v6 build · **Reported:** 2026-12-27 (D-1103 point 2895)

The designer: "newspaper engraving is NOT done generating, we want way more so the ads are randomly picked not the same vo erna dn over".

- **What:** the paper's filler (points 2000, 2001, 2017): boxed adverts and unrelated small news, each a Newspaper Engraving with one line of text; and the large picture of a week with no events. The game picks by chance and does not repeat one until the pool is through *(Claude's)*.
- **How many (point 3766, over 3727 and 2896):** 400 adverts, 200 small news, 100 large pictures.
- **Done (points 3734, 3765, 3766):** 404 adverts, 200 small news, 105 large pictures, assets `v6/newspaper/` with `newspaper.json`. How they are drawn and shown: [woodcuts.md](design/woodcuts.md) section 4, E-0735.
- **To make more:** E-0735 `HOWTO.md`.

## FT-148 — v6: a warning before building something nobody can work in

**Status:** v6 (the real game) · **Reported:** 2026-12-27 (D-1103 point 2963)

The designer, verbatim: "add note for v6: if you are about to build a building with no eligible worker it shoudl warn you".

- **When:** a building with a Job is about to be built and nobody in the company may take that Job: nobody holds its skill, or only thralls do and the Job is for mercs.
- *Claude's:* it warns and does not forbid, for the right person may come later. It names the skill that is missing. No warning for a building without a Job (Prison, War Room, Warehouse), nor for a Job on a common skill, which anyone can take. Somebody already busy elsewhere counts as able.
- **Where:** the Build layer and the building tree ([concept-art.md](design/concept-art.md), "The Build layer and Decorate"); the text game says it too.

## FT-149 — v6: the bestiaries, and new unique bonuses for eight Prestige buildings

**Status:** v6 only (v5 stays as it is) · **Reported:** 2026-12-27 (D-1103 points 2973, 2976, 2977, 2979, 2988, 2994, 2995)

The designer, verbatim: "add note for v6 only: change guild hall to be based on used manpower. change tournament grounds and colosseum this way: zoo is a ROGUELITE based on number of enemy types you defeated, from all the (enemy family, archetype) combination. Colosseum unlocks Bestiary menu which you can see all enemies youve defeated, each variant tracked separately (so the zoo bonus is more "lenient" than the bestiary). The bestiary itself is a "rougelite" element that persists from playthroughs. Tournament Grounds unlock the location version of bestiary that tracks all rooms the player have COMPLETED a quest in, its bonus is based on the number of different LOCATION they have completed a quest in. again, the "bestiary" is rougliet, but the prestige feffect is per playthrough. museum unlocks the relic bestiary, same concept, and museum bonus is based on the fractino of (relic skill, relic type) youve gained throughout the game. relic bestiary similarly persists."

| Building | Its unique bonus grows with, in this playthrough | The collection it opens, kept across playthroughs |
|---|---|---|
| **Guild Hall** | the different epithet conditions met by anyone in the company (point 2988; it was the manpower used) | **Buildings** (point 2979): every building at every tier, 53 × 6 = 318 |
| **Colosseum** | the kinds of enemy defeated: (enemy type, archetype), 36 × 16 = 576 | **Bestiary:** every enemy defeated, each variant by itself: 36 × 128 = 4,608 (E-0654: four normal, two elite, two boss) |
| **Tournament Grounds** | the different locations where a quest was completed, of 360 | **Locations:** every room of a completed quest, of 4,320 |
| **Museum** | the different curios met (point 2977; it was the kinds of relic gained) | **Curios** (point 2977): every curio met, of 4,680; and **Relics:** every relic gained, of 2,112 |
| **Library** | unchanged: the Prestige spent | **Events** (point 2976): every event met, with its picture and story, of about 6,600 |
| **Garden** | the kinds of goods ever produced (point 2979; it was the kinds made this week), of 121 | **Goods** (point 2979): every good ever produced |
| **Salon** | the blueprints received from the factions, of 18: a race search and a T5 building from each of the nine (point 2994; it was favour) | **Characters** (point 2979): every merc and thrall who was ever in the company *(what counts is Claude's reading)* |
| **Armory** | the different traits met on anyone who was a merc or thrall of the company (point 2994; it was the skills with a 5★ holder), of about 127 | **Traits** (point 2994): every trait met that way |
| **Port** | the different items acquired, each rarity by itself (point 2995; it was the gold earned), of 105 | **Items** (point 2995): every item acquired, each rarity by itself |
| **Zoo** | unchanged: Morale or Terror (point 2994: Claude's other ideas overlap with the Colosseum) | **the Map** (point 3224): the world map, only to look around |

- **One menu, the Bestiary, with an option for each collection** (point 2979); a building opens its own option. The Guild Hall's and the Salon's bonuses do not read their collections. The designer: "guild hall should unlock the building bestiary. Salon unlock the character bestiary. Neither prestige depends on those. the bestiary itself is one single menu with several options. all notes for v6. -- its fine to be smoe easy some hard. Garden unlocks goods bestiary,a nd garden effect should instead be based on goods you EVER produce. lower the 15% share to 10% in the core balancing table."
- **The Guild Hall counts epithet conditions, each once however many meet it** (point 2988, the designer: "guild hall should be based on unique epithet conditions youve unlocked on any merc. we're going to add a bunch later"). Today's conditions ([mercs.md](design/mercs.md) "Epithets"): the first skill at level 20 and a skill at 5★, each by skill, and twenty years' service: 21 + 21 + 1 = 43. **More are to be designed for v6;** full means all of them. *Claude's reading:* thralls count too, since they earn epithets, and a condition once met stays counted when its unit leaves. The first of each kind also fires an event: FT-150.
- **Two counts, never one:** the bonus starts at nothing in each new game; the collection is one for all games, stored outside the saves.
- "Zoo" in the first text means the Colosseum; the Zoo keeps its Morale or Terror bonus (point 2994, the designer: "zoo overlaps though? ok keep it then we dont have better suggestion. change Salon to blueprint completion instead. Armory should unlock trait bestiary, and its effect is baed on the number of unique traits youve ever encounterd as a merc/thrall.").
- **A kind of relic is its effect and stars,** 66 × 4 = 264 (point 2977, the designer: "kind of relic is effect x stars yes"). It can group the relics' collection; the Museum's bonus no longer reads it.
- *Claude's reading, to confirm:* the Museum keeps the relics' collection and gets the curios' beside it.
- **Every unique bonus tops at +30%, the Guild Hall's too** (point 2979, the designer: "30% its fine sine its additive"). The +60% it shared with the Colosseum (point 1262) is gone.
- **Some bonuses are easy and some hard, and that is fine** (point 2979): Claude's proposal of equal full marks and a top of +20% is not taken up, so the top stays +30% and full means all of the count.
- **For v6's core balancing table: the unique bonus counts +10% at Lv 21, no longer +15%** (point 2979). *Claude's:* the 5% goes back to the Prestige buildings' gold levels, 35% to 40% (they were 40 before point 3056), since the 15% came out of them (point 1189), so the row's total holds. v5's table and engine stay as they are.
- **How full each is at Lv 21 in normal play** (Claude's estimate, one quest a week for 366 weeks): Zoo 100%, Garden 90% or more, Armory about 85%, Library 83%, Colosseum 77%, Tournament Grounds 52 to 70%, Port about 45%, Museum 15%. The Salon is not worked out: a T5 blueprint asks 1,000 favour with its faction. The Guild Hall waits for the new epithets.
- **What counts as an item** *(Claude's reading)*: the consumables of the Inventory, v5's 16 kinds at each star they come in: 105. The items for one skill ("Raise Cooking") count once for all skills. Battle items, tickets, goods and relics are not in it.
- **What counts as a trait** *(Claude's reading)*: race 9, gender 2, background 38, fighting style 26, personality 24, body 10, body type 12, mark 2, mood 4, as in v5's lists; injuries do not count. A trait stays counted when its unit leaves. More blueprints later (FT-043) raise the Salon's count.
- **Screens:** the Bestiary is the journal, accepted (point 3251, E-0708); the Museum's picture (`screens/building-10-museum.jpg`) still shows "relics held".
- **The curios have a collection after all** (point 2977, the designer: "have museum unlock curio bestiary and lbirary unlock events bestiary. actually sure just make museum bonus scale with curio completion why not"; this replaces point 2976's no). Goods and buildings came in with point 2979.

## FT-150 — v6: the first epithet of each kind fires an event, and an epithet gained is news

**Status:** to do, v6 · **Reported:** 2026-12-27 (D-1103 point 2989)

The designer, verbatim: "the first time you get an epithet of a kind an event should fire too. (todo)" / "and that epithet gaining should be a news"

- **The event:** the first time in a playthrough that anyone earns an epithet of a kind, an event fires, with its picture and story. It is the same moment the kind starts to count for the Guild Hall's bonus (FT-149).
- **The news:** the epithet is in the week's newspaper. Point 2005 already asks for small news "per type of epithet or several variations"; that covers the later ones of a kind too *(Claude's reading)*.
- **They are designed (point 3283): write from [epithets.md](design/epithets.md) "For the event writer".**
- **After the new epithets are designed:** the list of kinds sets how many events are written and drawn. Point 2005 has the news' variations.
- **A changed ruling:** an epithet was taken off the events' triggers before ([events.md](design/events.md), "Removed from the triggers"); it comes back for the first of a kind only.
- **To settle:** whether the event gives anything or only celebrates.

## FT-151 — v6: an item that comes in several rarities has an icon for each

**Status:** done 2026-12-29 (D-1103 point 3590, E-0670): 102 icons, one for each half star · **Reported:** 2026-12-27 (D-1103 point 2996)

The designer, verbatim: "add a todo: items like haling potion that have different rarities shouldhave different icons too"

- **Now:** one icon a kind of item, whatever its stars: a 1★ and a 5★ healing potion look the same (E-0670, "9 kinds of items").
- **Which:** healing potions, raises, Add a skill, Skill XP, reroll orbs and exalt orbs. An attribute trade, an attack reroll and Annul a skill come in one rarity each and keep one icon.
- **Why it matters more now:** the items' Bestiary shows each rarity by itself (FT-149).
- **An icon for every half star** (point 3009, the designer: "it should change every half stars"): 102 in all, 13 kinds of item at 6 to 9 stars each. An item for one skill has one icon for all skills *(Claude's reading)*.
- **Before drawing:** size and price to the designer, and one kind first at all its stars, to see that neighbours half a star apart can be told from each other at icon size.

## FT-152 — v6: concept art for the Bestiary and the Inventory

**Status:** done (points 3251, 3272) · **Reported:** 2026-12-27 (D-1103 point 2996)

The designer, verbatim: "add a todo: concept art for bestiary and inventory"

- **The Bestiary: done** (point 3251, E-0708): the journal, [concept-art.md](design/concept-art.md) "The journal with the map and all collections".
- **The Inventory and using an item: done** (point 3272, E-0711): [concept-art.md](design/concept-art.md) "The Inventory, and using an item".

## FT-153 — v6: a gold level costs a little Prestige

**Status:** open, v6; built in v5 on the same day (points 3056, 3057, 3061: one gold level a building, 30 at most; five free of Prestige, then 20, 40, 60, ... a level): v6 takes the same rule and prices · **Reported:** 2026-12-27 (D-1103 point 3023)

The designer, verbatim: "the gold levels dont cost prestige? it should right like small amt of prestige, theyre late game prestige sinks?"

- Today none does: D-1018 made production's gold levels gold only and the others' also hold Prestige; point 1635 ("only production should cost prestige") then freed the others.
- **Production only, confirmed by the designer:** "just rmb that only production upgrades cost prestige including gold levels." So point 1635 holds. Another session does this work. A Prestige building that costs Prestige could lock a company in a "death spiral" (point 1289).
- The amount and its growth are the balancer's, small and growing slowly (D-1018, the designer: "the gold cost, prestige cost increase should be flatter/linear ish").

## FT-154: Talking with a unit, after v6 is released

**Status:** waits for v6's release · **Reported:** 2026-12-27 (D-1103 point 3050)

The designer, verbatim: "talking with a unit is for after v6 is released so just potspone."

- The screen where the player talks with a merc or a thrall has no concept art (key list item 5, point 2879). None is drawn before v6 is out.

## FT-155: PeriTune's newest music, once v6 ships encrypted

**Status:** dropped (D-1103 point 4057) · **Reported:** 2026-12-27 (D-1103 point 3071, E-0702)

PeriTune's works from March 2026 on may go in a paid game if the files cannot be taken out directly ([terms](https://peritune.com/about/)). Godot can encrypt its package. Then the 22 works E-0489 held back and the newer *Emperor's Capital* and *Snowy Stroll* are free to add; *Relentless* is a full battle piece.

**Not worth encrypting for (the designer, D-1103 point 3609: "thats annoying"):** no such piece is used. Only if the released game is encrypted anyway.

## FT-156: an event when Prestige first reaches rung 6: raids may soon begin

**REPLACED BY A GOAL (2026-12-28, D-1103 point 3190):** "Defend the fort" unlocks and appears when the company first reaches rung 6, and its card explains raids ([goals.md](design/goals.md)). No event is written.

## FT-157: v6: a smarter automatic success chance for quests, that never lags

**Status:** open, for v6 · **Reported:** 2026-12-27 (D-1103 point 3125)

The designer, verbatim: "add todo for v6 that the auto calculation for the quest success chance should be smarter in v6, but put emphasis on efficiency, cannot lag. lag is a major issue in v5".

- **No lag comes first.** The budgets and rules are [D-1268](decisions/D-1268-v6-has-no-perceptible-lag-a-responsiveness-budget-and-the-en.md)'s: worked out off the interface thread, a first answer at once and then refined, only what changed worked out again, dropped when the squad changes. Choosing a squad and packing an item go into its performance gate, on the late-game save.
- **What v5 does:** a quest card with no squad chosen shows the chance of the squad Auto-pick would send, which is the units with the most Power, whatever the quest asks for (`quest/index.ts` autoSquad). The chance itself plays the fights out up to 64 times and reads every skill check as passed (`fight/index.ts` playOut). Those test fights are what lagged (points 1570 and 2209).
- **Smarter (*Claude's reading*, to settle when v6's quests are designed):** the squad behind the number is chosen for this quest: its checks, its foes and their mods, battle items, who is hurt; and the chance counts the checks. Auto-pick sends that same squad, so the card and the button agree.
- **A heuristic is fine (point 3749):** "doesnt have to be optimal".
- **Cheap (*Claude's idea*):** a quick score per unit and quest narrows the roster to a few squads, and only those are played out.

## FT-158: the Wasteland, the 14th land (D-1103 point 3182)

The designer: "we are adding a new biome: Wasteland." What a land has in v6, to make for it (nothing is made yet):
- **Events:** 10 that read the fort's land, and 42 more so that every other land has 10 too (point 3187): Volcanic and Taiga 6, Jungle, Tundra and Savanna 5, Desert 4, Riverlands, Hills and Marsh 3, Mountains and Plains 1; Forest and Waterside have theirs. **DONE: written, drawn, in the final list** (e5374 to e5425, 2026-12-28; E-0553 README, last section).
- **The view round the fort:** concept picture, then the painted strips by season, its weathers (E-0700 HOWTO.md, land-and-sky.md).
- **Settled (points 3181, 3213: it covers battlefields and old ruins):** the map (the dead land round the closed city and the endless battlefield) and the bonus, Mine +10%, Farm -10%.

## FT-159: v6: design the epithets

**Status:** designed, FINAL at 106, which are also the hard achievements (points 3328, 3371, 3376; [epithets.md](design/epithets.md), E-0718); all the offline names are written (E-0714 `final/`); the events are another session's (FT-150) ([E-0712](../experiments/E-0712-epithets-for-v6-the-conditions-rare-enough-that-each-first-o/README.md)), v6 · **Reported:** 2026-12-28

The designer, verbatim: "add todo for design for v6: epithets".

- **What there is:** [mercs.md](design/mercs.md) "Epithets": the first skill at level 20, a skill at 5★, twenty years' service, 43 conditions in all. Point 2988: "we're going to add a bunch later".
- **What hangs on the new list:** the Guild Hall's bonus counts each kind once (FT-149), and the first of each kind fires an event and is news (FT-150). So the epithets are designed before those events are written.

## FT-162 — v6: the AI writes the twenty years' epithet as the unit's core epithet

**Status:** to do, when v6 builds its AI epithets · **Reported:** 2026-12-28 (D-1103 point 3281)

The designer, verbatim: "for this particular epithet the naming shouldnt stem from things like old etc. it should be the core epithet of the unit, so essentially their epithet is unlocked after 20 years. pls RECORD this rule also for later when v6 impl ai epitehts".

- What the AI's call gets for every epithet, and which name the card shows: [epithets.md](design/epithets.md) "For the builder" (point 3304).
- The call for this epithet is given who they are, never "twenty years" as the thing to name; the written names for the AI-off game follow the same rule ([epithets.md](design/epithets.md) "Names").

## FT-161 — Decide which AI options v6 offers

**Status:** decided (D-1103 point 3479): Luna for all writing, pictures by GPT Image 2.5 Medium or 2.6 High only, no key of the player's own; [ai-credit.md](design/ai-credit.md) · **Reported:** 2026-12-28

The designer, verbatim: "add todo: decide what ai options to provide for v6".

- **Already asked for:** FT-086, a switch in the settings for each use of the AI. The switches stand on the AI credit box (accepted, D-1103 point 3476); its kinds are *Claude's* stand-ins: they follow the calls v6 makes.
- **What bears on it:** our own AI server and credits (FT-064, D-0247, D-0248 as amended by D-1217), and the pictures' quality in the game (point 1094, in the notes above).

## FT-163: v6: the epithet events

**Status:** to do: the list is full and final (point 3371), the hold is over; 271 main events, the pilot is liked · **Reported:** 2026-12-28 (D-1103 point 3297)

- **Two main events for every epithet both can earn, one merc's and one thrall's (point 3343), one for the others, and 4 small news items (points 3297, 3305):** epithets.md "For the event writer". Read it first: the deed is the trigger, {A} can be a man or a woman, and the story works with any name.
- **The pilot's shared main events were written to fit both,** so each becomes the merc's or the thrall's (whichever its stories suit) and the other one is written new. `epithets.py` still tells its writer "true for both": change that first. Work: E-0553 `epithets.py`.
- **No reward (point 3322).** The 43 older nickname events are out of the final list (kept in E-0553 `table/tiers/taken-out.jsonl`).

## FT-166 — Map every merc's and thrall's job to an in-game background trait

**Thug and Bandit are one, Outlaw (point 3372); still to do:** (the epithet is done, point 3376: Same Old Gang, the Outlaw against the Bandits; the events are done too: 45 for Outlaw, 27 for Traveler (points 3375, 3379; E-0553 `renames.py`);) the icons too (point 3590): Outlaw has the Bandit's, Beast Handler its own.

**Status:** done for today's cast: Beast Handler is the one new background (D-1103 point 3361, E-0710 `backgrounds/map.json`, docs/design/backgrounds.md); left: the new jobs' people once the jobs are chosen · **Reported:** 2026-12-28

The designer: "while youre doing job, remind me later to also map every single one to an existing in-game background trait, to see if theres a particular background trait gap that we should add". Every job in the cast (the old ones and the new ones) gets one existing background trait; jobs that fit none, and traits that nobody has, go on a list with proposed new traits. Claude reminds the designer when the list of new jobs is handed over.

## FT-167 — Events for the new background Beast Handler
**Status:** done, 36 events and 36 pictures accepted and filed (point 3413; https://claude.ai/artifact/9JmEAH82JZNNzEhdm3N1Zq; E-0553 README, last section; D-1103 points 3369, 3374) · **Reported:** 2026-12-28

36 events with a merc or thrall who was a beast handler, four stories each, one picture each (the first 5 pictures as a pilot), and one line of minor news for "a merc joins". Its epithet belongs to FT-159.

## FT-168 — v6: an icon for every body type

**Status:** done 2026-12-29 (D-1103 point 3590, E-0670): 16, eight for women and eight for men · **Reported:** 2026-12-28

The designer, verbatim: "ad todo to add icons for all the body types too".

- **Which (12, `BODY_TYPES` in v5's `content.ts`):** Hunk, Bara, Musclegut, Bear, Chubby, Lean, Mature, Slender, Curvy, Voluptuous, Athletic, Thick. They show an emoji today (D-1212) and were not among E-0670's 902 icons. Slender is a man's and a woman's; *Claude's question:* one icon or two.
- **How:** the accepted colour woodcuts, four to a call ([art.md](design/art.md#8-icons-and-small-art), E-0670).

## FT-169 — v6: a "skip battle" button

**Status:** to build, v6 · **Reported:** 2026-12-28

The designer, verbatim: "for v6 add a "skip battle" button that just skip the current battle, pls add this note" (D-1103 point 3507).

- **What it does:** jumps to the end of the battle being watched; the quest then plays on (the next place, a check, the next battle). The result is the one already worked out, as with watching.
- **Today:** v5's Skip (`Run.tsx`) jumps to the result of the whole quest. *Claude's question for the v6 screen:* keep that one beside it, or not.
- **Where:** the watched quest's screen, `screens/midquest-1-fight.jpg` ([concept-art.md](design/concept-art.md)).

## FT-170 — v6: polish, things move the way they would by hand

**Status:** to do, v6 · **Reported:** 2026-12-28

The designer, verbatim: "add note for v6: polish. for example, newspaper should unfurl, thigns like that. do not make it annoying but make it polished" (D-1103 point 3517).

- **The idea:** when a thing opens, closes, arrives or is pressed, it moves as the real object would. The week's paper unfurls.
- **Already asked for:** the faction pennant unfurls like a flag (point 2670), the sprites' own sounds (FT-066), rain bouncing off the roofs (point 3076).
- **Never annoying, *Claude's* measure until the designer sets one:** under half a second for anything opened often; the player never waits for it (a press finishes it at once, and the content can be read and pressed meanwhile); the bigger moves only for things seen once a week or less; one switch in the settings turns them down.
- **Next, in v6:** one pass over every screen with a list of its things and the one movement each gets, shown to the designer before it is built.

## FT-171 — v6: the sprite pass also reads each pair's offset, so a unit never jumps

**Status:** running since 2026-12-29 (E-0737, 20 units shown moving) · **Reported:** 2026-12-29

The designer, verbatim: "btw add todo when haiku later does the sprite pass to do particles etc, it should also check if the work sprites are misaligned and should be offsetted so the unit doesnt teleport"; "(same for attack / windup)" (D-1103 point 3686).

- **The pairs:** the two work pictures (the movement starts, the same movement finished), and the wind-up and the attack.
- **The question for Haiku:** when the game swaps the first picture for the second, does the body jump? If it does, how far must the second picture move, across and up or down, so the unit stays where it stood?
- **What is saved:** one offset (x, y) for each pair, beside the anchors; the game moves the picture by it.
- *Claude's:* what should stay put is whatever does not move in the act: the planted foot, else the hips or the seat. A real step, lunge or leap is the pose and stays. Haiku marks that one spot in both pictures and code takes the difference; first tried on about 20 sheets and shown to the designer as moving pictures.

## FT-172 — v6: a huge number of background stories for the game without AI

**Status:** done, accepted, all 47,880 (D-1103 points 3972, 3973, 3999, E-0761 `final/`) · **Reported:** 2026-12-29 (D-1103 point 3689)

The designer, verbatim: "btw add todo: we want for the offline version a HUGE number of background stories yea?"

- **What:** the bio on a unit's page, written beforehand, so a company played without AI rarely meets the same life twice.
- **What there is:** v5's `bios.json` (2,793) and `captive-bios.json` (2,781), about 100 for each of 28 backgrounds. They were written as examples for the AI and are one line each; ten newer backgrounds have none.
- **Settled:** two for each archetype, background, gender, and merc or captive, in RimWorld's way, about 31 words ([prompts.md](design/prompts.md) 4d).

## FT-173 — v6: a name for every pair of archetypes, for the game without AI

**Status:** done, accepted (D-1103 point 3801, E-0743) · **Reported:** 2026-12-29 (D-1103 point 3689)

The designer, verbatim: "also add todo: for every apri of archetype we want a name too for the offline version".

- **What:** with AI, a unit's one or two archetypes become a phrase of two or three words ("Stoic himbo", "Smug opportunist"; ui-ai.md rule 20). Without AI only the first archetype's name shows. So every pair gets its own ready name.
- **How many:** 165 archetypes ([archetypes.md](design/archetypes.md)), 13 of them for one gender, make at most 13,490 pairs; pairs that can never be dealt together drop out.
- **Where it shows:** at the bottom right of the unit's page, in quiet grey, no label (E-0732).
- **The order matters (point 3793):** A × B is another person than B × A; the front archetype is the dominant one. So every pair has two names, about 27,000 in all. Done: E-0743 `names.json`.
- *Claude's:* a name reads as a kind of person, never as a title or an epithet. A few dozen to the designer first.

## FT-174 — v6: what a faction's envoy says at the quest's start, and the merc's answer

**Status:** the envoys' personalities, 36 lines and the reply bubble accepted (point 3712); the 8,505 merc replies written and accepted (point 3722); the envoys' own 6,300 lines written and accepted (points 3759, 3761); left: to build it in v6 (v6-todo.md C11) · **Reported:** 2026-12-29 (D-1103 point 3696)

The designer, verbatim: "add todo after this: the envoy dialogue at quest start should be different than quest text. its the envoy DIRECTLY speaking, so shorter". "the ultimate goal is, for every quest text, we have the corresponding "opening dialogue". it should be short and like a normal quest dialgoue thing. for example, "The undead are weak to fire" etc." (point 3701) "when talking it should be the envoy personality showing" (point 3702) "the texts should reflect that the company is taking up on their offer, as context. in game, the merc will reply too, if ai is on ai will also write both the envoy and the reply dialogue. with no ai, the merc should have a dialogue for replying to them, e.g., several options per combination of (archetype, gender, faction) maybe?" (point 3704) "ahve one writer writes MOST of it instead of one per writer, to make them varied" (point 3712)

- **The rules, the accepted lines, how many and how to write them:** [E-0725 README](../experiments/E-0725-faction-envoys-and-leaders-for-v6-who-they-are-then-their-pi/README.md) step 4. **The personalities:** [factions.artifact.html](design/factions.artifact.html). **The scene:** [concept-art.md](design/concept-art.md), "The envoy speaks".
- **The lines:** the envoys' in E-0725 `openings.jsonl` (by place, in the order of its quest texts), the mercs' in E-0684 `final/`.
- **To build in v6:** the envoy speaks, then a merc of the squad answers, before the first stop. A quest of ordinary people has no envoy and no such scene (point 3761). AI on: one call writes both, from the quest's text, the envoy's personality and the merc's archetype entry.

## FT-175: Music made by Google's Lyria, maybe later

The designer (2026-12-29), verbatim: "also it seems lyria is pretty cheap and decent for generating music?"; then "just add it, but it seems the music quality is not great actually, kinda random noises mixed in".

- **Not now.** The game's music is chosen and stays; this is for a gap no licensed piece fills. Listen again when a better Lyria comes.
- The models our Gemini key lists today: `lyria-3.5`, `lyria-4`, and two previews of `lyria-3`. Not tried, and the price and the terms for a sold game not checked. The other ways to make music with AI: [E-0377](../experiments/E-0377-ai-music-for-the-game-options-survey/README.md).

## FT-176: A unit's own voice, made in the game

The designer, 2026-12-29 (D-1103 point 3812): "(add todo to add this voice generation to the in-game menu too, charged in the same ai tokens)".

- **What it is:** where the player remakes a unit's look and lines, also a new voice: described in words or taken from the unit's personality, then its clips recorded. Paid from the AI credit.
- **The price** *(Claude's arithmetic, at Gemini's prices from January 2027 and ai-credit.md's rate)*: a voice about 7 credits, its 12 clips about 4, so about 11 for a whole new voice; a line said again about a third of a credit.
- **To design:** hearing the voice before keeping it, and going back to the old one. **To settle before the build:** Google keeps 200 made voices a project, so a player's voice is made, recorded and let go; and the limits of requests a day for all players together.

## FT-177: Versions and version numbers for Steam (the designer, 2026-12-29)

- **The designer:** "add todo for steam ensure we ahve versioning and version numbers".
- *Claude's reading:* every build has its own number, shown in the game and named in crash reports; every save says which version made it, and an older save still opens after an update. How saves are kept: D-1230, "Saving, updates and release checks". In the core list: [v6-todo.md](v6-todo.md) C44.

## FT-178: Voice clips for the envoys on their faction page (the designer, 2026-12-30)

- **The designer:** "add todo: envoys should have 5-6 lines too randomly chosen when you open their faction page"; then: "actually 10 lines: 5 when under 10, 5 when 10 or over".
- *Claude's reading:* voice clips, as a merc's Hello: the written greetings are there already (about 100 for each faction and step of favour, points 3865, 3869), and one of the clips plays over whichever is shown. "10" is the faction's favour, where it becomes Acknowledged: five cool clips below it, five warm ones from 10 on. Ten clips for each of the 18 envoy voices (nine factions, him and her) are 180. The words fit any greeting, as every clip does ([voices.md](design/voices.md)). In the core list: [v6-todo.md](v6-todo.md) B39.
- **The designer, later the same day:** "oh i forgot, envoy should also have grunts for when they give the quest starting dialogues". *Claude's reading:* the short noises of a merc's text (telling, asking, thankful and so on, [voices.md](design/voices.md)), one as each of their lines at a quest's start opens; 6,300 such lines are written.

## FT-179: Voices for the talking curios and for the enemies (the designer, 2026-12-30)

- **The designer:** "also todo: need voices for the talking curios, voices for enemies".
- *Claude's reading:* made with Gemini, as the mercs'. **Curios:** 1,457 of the 4,680 are people, and some others talk (to count); a shared stock of voices by kind of person, him and her, with the short noises of a text, not one voice a curio. **Enemies:** the idea of D-1103 point 3811 is now wanted. In the core list: [v6-todo.md](v6-todo.md) B41, B36.

## FT-180: The sounds of the curios: wished freely first, then found or made (the designer, 2026-12-30)

- **The designer:** "the key todo there is to map the sound effects. in particular, first i think we want haiku etc to map for each curio, action, etc., what its sounds shoudl be, freely. Then, once we have the FULL list of requested sounds, we figure out what sounds we want, from the free list, or if we need to create some."
- So, in this order: (1) Haiku reads every curio and every action on it and writes in its own words what it should sound like, **not from the closed list of 16 materials**; (2) the wishes are gathered into one full list, alike ones together; (3) for each: a sound we have, one from the free libraries, or one to make. The closed list in [sound.md](design/sound.md) then follows from it.
- *Looked up by Claude, nothing tried:* Gemini's pages name no sound effects (speech, and Lyria for music); Lyria's 30-second clip ($0.04) or the sound of an Omni video (about $0.07 a second) might still do. Made for effects: ElevenLabs (plans from about $6 a month, needed for commercial use; about $0.12 a minute, sources differ) and Stable Audio (reported free to download, its free licence up to $1M revenue a year). Check the licences at the source first. Claude can't hear: the designer judges new sounds.
- **Widened to all content (point 3910):** sprites, enemies, rooms, places and decorations in the same pass; how it runs: [sound.md](design/sound.md) Part B.
- **Done 2026-12-30** (E-0758, point 3977): the lists, the picks for all content and the 463 recordings: [sound.md](design/sound.md) Part B.

## FT-181: A couple's child, raised by the fairies (the designer, 2026-12-30)

- **The designer:** "a married man/female couple can get a pregnancy, which queues two events: in 9 months a birth event, and in 16 years a coming of age event"; then "magically grown or something"; "ok lets do this. it should also add a very strong compaitblity bonus making it difficult to get divorced when pregnant".
- Changed the same day (point 3998): a core document of its own: [family.md](design/family.md), and again with point 4001 (sent to their own people's land on the first birthday; 126 events for the children). To build: with Relations in v6.

## FT-182: The player's own marriage: Love Interest and Propose (the designer, 2026-12-30)

- **The designer:** "add a todo that player (avatar) can also get married and player can choose their partner (a button or something to try and flirt with them or something) and that player (avatar) character should NEVER be participating in a random lover or marriage event" (the whole text: D-1103 point 4001).
- The design: [family.md](design/family.md), "The player's own marriage". To write: 45 wedding events, for the mercs and the player alike (point 4011). To build: with Relations in v6.

## FT-183: Winning a captive over by a request of their own: DROPPED (the designer, 2026-12-31)

Dropped the same day (D-1103 points 4087, 4088). The idea's words: points 4085, 4086. What comes instead: one week, then a time of recovery (E-0771).

## FT-185: A font for the languages Merriweather can't write (Claude, 2027-01-01)

Counted in the file the game uses: Merriweather has German, Polish, Turkish, Vietnamese and Russian; it has no Greek, Chinese, Japanese, Korean, Arabic or Thai. Those need a second font that Godot falls back to (a free one with the same weight on paper), and Arabic also runs from right to left. Nothing to do until the designer names the languages; no text is in a picture (D-1103 points 2804, 4247), so nothing has to be drawn again.

## FT-186: A scarier late game (the designer, 2027-01-02)

- **The designer,** asked whether random events should turn worse late: "not planned yet, maybe after EA" (D-1103 point 4440).
- Today: 60% good, 40% bad from Prestige tier 4 to the end, each star equally rare throughout. *Claude's suggestion then:* slowly to about 50% good at the highest tiers. The older note: balance.md section 6 point 17.

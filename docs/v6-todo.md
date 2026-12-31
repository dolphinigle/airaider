# What is left to make for v6 (the core list)

**The one list of what v6 still needs** (D-1103 point 3556), in three parts: **concept art** (how a thing should look), **content** (the many pictures, texts and sounds made after an accepted look), **future work** (systems to design or build, and what waits until after Early Access).

- **A row is one line:** what it is, how much, where it stands. The details stay where the link leads. Rows keep their number.
- **Where it stands:** *in work* (a session has it), *waits for the designer*, *to do*, *later*.
- **When something is finished, its row leaves.** A new wish of the designer's for v6 gets a row here; its exact words stay in [future-todo.md](future-todo.md). What is accepted: [concept-art.md](design/concept-art.md).

## A. Concept art

Left:

| | What | Where it stands |
|---|---|---|
| A3 | **The key art:** the one big picture of the game | once the game is playable (pt 3792) |
| A4 | **The game's logo:** Fort Misfits | once the game is playable (pt 3792) |
| A5 | **The Steam page's pictures,** made from the key art | once the game is playable (pt 3792) |

Not drawn, and nothing to draw: they follow an accepted screen (*Claude's reading*): "skip battle" (C11), the warning before building (C9), the switch for sharing art (C8), changing the flag later (the picker of the new company), the credits for music and fonts (a general dialog). A bedroom (C5) gets a picture once it is designed.

## B. Content

### Pictures

| | What | How many | Where it stands |
|---|---|---|---|
| B25 | **Every event with men only and with women only,** both drawn together; **then the 937 older stories still without a picture of their own** (904 of them small news and a faction's first times, where several stories share one so far; every story gets its own, pt 4065) | about 11,700; 937 | **stopped** at about 8,900 of the 11,700 (pt 4081), goes on after the Codex reset on the designer's word (pt 3886, folder 2, [E-0553](../experiments/E-0553-the-event-list-from-scratch-4-000-events-dealt-by-place-tone/README.md)); the second mixed pictures are done (pt 3693) |

### Texts

| | What | How many | Where it stands |
|---|---|---|---|
| B17 | **What a merc says at each curio** | every curio, by personality | parked: one line a personality serves for now (point 2881, E-0689) |

### Sounds

| | What | How many | Where it stands |
|---|---|---|---|
| B18 | **Voices:** every set recorded anew with Gemini 3.8 (point 3810): the lines of all 377 sets written (383 before point 4044) from scratch from archetypes.md, 50 clips each, then recorded, best before the price doubles on 1 January 2027 | 377 sets, 18,850 clips, about $8 | recording since 30 December, 242 sets done, 135 left, by itself on 1, 2 and 3 January at 15:02 (at the new price about $5.40), in the game's folder as Ogg (`v6/voices`, point 3905); after each batch `tools/voices/to_ogg.py`; rules, kinds of noise and the way of asking accepted on four sets ([voices.md](design/voices.md), [E-0749](../experiments/E-0749-the-voices-of-v6-which-noises-and-how-every-personality-soun/README.md)) (point 3839) |
| B39 | **Voices for the envoys:** five cool and five warm greetings for their faction page, 24 short noises for their lines at a quest's start (point 4123) | 18 voices, 612 clips: written, matched to the 6,300 lines and tested; the recorder runs and waits for Google's limit of the day (1 January 15:00) | folder 5, [E-0770](../experiments/E-0770-the-voices-of-everybody-but-mercs-and-thralls-envoys-enemies/README.md): [voices.md](design/voices.md) section 11 |

### Data

| | What | How many | Where it stands |
|---|---|---|---|
| B50 | **The sprite sheets of the 325 new characters** (points 3994, 4047) | 325 sheets | folder 5, [E-0763](../experiments/E-0763-328-new-characters-for-the-weak-spots-of-the-cast-246-mercs-/README.md): splashes, rows, backgrounds and who gets them are done, the poses are written; **to resume from 6 January 2027, 11:09 WIB: the seven steps under "Next" in its README** (draw, look, cut, effects) |
| B57 | **A second copy in Google Drive of the merc and thrall figures and of all measurements,** which lie on this disk only | 6,222 sheets on magenta (E-0710 `raw/pics` and the sets before it, 16 GB); `people.json`, `data2` (E-0737), `raw/units/data`, `raw/game` (E-0744), about 250 MB | to do, **not by the implementor** (pt 4072); the marks' runs have all ended (31 December); the small data files: a copy of 31 December is in Drive as `v6-marks-2026-12-31` (`airaider-data/art-archive/v6-marks-2026-12-31/go.sh`); once more now, with what sways (E-0744 `raw/game/sway` and `raw/a`), under a new date |

### For the Holiday Room and the Mail Room (pts 4154 to 4165)

| | What | How many | Where it stands |
|---|---|---|---|
| B60 | **An epilogue for everybody who retires:** what became of them, "a LOT" of flavor text. By the AI when it is on, from texts written ahead when it is off. Read in the newspaper and on their card in the Mail Room | 262 jobs and 43 homes, final (4185), one picture a home (4203), all 43 written and accepted, the Farm drawn, the rest from 6 January 2027 on Codex (4197 to 4203, [E-0779](../experiments/E-0779-the-homes-of-the-retired-a-picture-behind-each-in-the-fort-r/README.md), folder 3); 76,230 texts planned, not started | *in work:* [epilogue.md](design/epilogue.md), **folder 4** (4170), with the retiring event (pts 4164, 4165) |
| B61 | **Their pictures:** the rooms of tiers 1 to 4 above and under the ground, the same as boxes for the upgrade screen, a building sign and three more icons, carved strips, faint woodcuts, a drawing and a decoration for each of the two goals | 16 rooms, 1 winter one, 8 boxes, 4 icons, 2 strips, 4 woodcuts, 2 and 2: 27 drawings, no money | *planned:* every row and prompt is written, in the style of the finished sets; **the names are final (4196); the 16 rooms and the small pictures are accepted (4201, 4203)** ([the page](https://claude.ai/artifact/EAo2ozTpyQHQv4H6rXjfzx)), then Codex from 6 January 2027, 11:09: **[RESUME.md](../experiments/E-0779-the-homes-of-the-retired-a-picture-behind-each-in-the-fort-r/RESUME.md)**. **How and where: E-0776 [pictures/HOWTO.md](../experiments/E-0776-inside-the-holiday-room-and-the-mail-room-their-screens-as-a/pictures/HOWTO.md)** (`go.sh first`, then `go.sh all`) |
| B62 | **Their prices on paper:** both buildings, each tier, *Thralls Welcome*, the Prestige they hold; their short texts for the building page, and the up to three sounds heard in each room, from the finished list (E-0758) | 2 buildings | to do, folder 3; before v6 builds the Fort ([holiday-room.md](design/holiday-room.md), [mail-room.md](design/mail-room.md), "Still to make") |

### Small gaps found by the plan (E-0768; details: [v6-content.md](design/v6-content.md) part 7)

| | What | How many | Where it stands |
|---|---|---|---|

## C. Future work

### To design

| | What | Where it stands |
|---|---|---|
| C23 | **A small question to settle when it is built:** which drawing the page of a unit with several skills gets | FT-127 |

### To build

**For the implementor: start with the architecture, not with a screen or an effect** (the designer, pt 3800). *The steps are Claude's, from the records they name.*

0. **Before the go: plan again with the features settled after the plan** (pt 4133); the popups it waited for are done (pt 4140): [v6-work.md](design/v6-work.md) section 1a.
1. **Read [v6-build.md](design/v6-build.md)** (approved, pt 3848): the parts, how nothing lags, the data, the checks, the order of the seven steps. It rests on [D-1230](decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md) and [D-1268](decisions/D-1268-v6-has-no-perceptible-lag-a-responsiveness-budget-and-the-en.md). Then [v6-rules.md](design/v6-rules.md) (the rules) and [concept-art.md](design/concept-art.md) (the screens).
2. **Read [v6-foundations.md](design/v6-foundations.md)** (pt 3849): the modules, the classes, the shared languages, how a new thing is added. **Build the core first** (step 2), with its lag test; the biggest possible fort comes with step 3. **No vertical slice** (the designer, pt 3842).
3. **Then the rows below, one system at a time,** in its order; the AI server beside them, since the AI is in on release day (pt 3842). The effects (C42) are one system like the others: [particles.md](design/particles.md) section 7.

The game itself, from the accepted screens and rules. The designer's notes that no screen shows:

| | What | Notes |
|---|---|---|
| C8 | **The AI server,** with a switch for every use of the AI; what it makes follows our own rules for the same thing (pt 3746) | FT-064, FT-086 |
| C39 | **Drawing a unit in play:** words, splash, sheet, cutting out, measuring, lining up | the whole procedure with its scripts: [live-pictures.md](design/live-pictures.md); the screen: concept-art.md "Character" |
| C9 | **Every rule that changes from v5** (approved, pt 3748), each with its source | the core document: [v6-rules.md](design/v6-rules.md) |
| C25 | **The balance once more,** for all of C9 | once every rule is in (v6-build.md, step 7); [balance.md](design/balance.md), [balancer-todo.md](balancer-todo.md) and the open questions on [v5's last board](archive/v5-last-board.md) |
| C10 | **Words and numbers:** rounded numbers on the screen, exact ones in the details, whole ones inside (pt 3744), "treasure chest" for lootbox, ordinary words on the screen for fan slang such as "bara", every building's description right | FT-052, FT-076, FT-081, FT-079, E-0730 `notes.md` |
| C11 | **Quests:** a faster and smarter success chance, "Skip battle" beside "Skip quest", one music a quest, firearms and other shots, the envoy's opening scene | FT-157, FT-169, FT-111, FT-083, FT-174 |
| C12 | **Polish:** things move as they would by hand (the paper unfurls), building is animated, a build shows at once | FT-170, FT-057, FT-069 |
| C26 | **Sound in the fort and at the openings:** louder the nearer the camera, the week's weather heard, the reveal's sounds by star | all made, never heard in play; [sound.md](design/sound.md), FT-066, FT-085, FT-106 |
| C27 | **Settings of our own:** men or women can be switched off in the game's pictures, credits for music and fonts | FT-034 (the second versions are made: pt 3963, E-0676), FT-129 |
| C28 | **All finished art into the game's files:** icons, big pictures, enemies, quest rooms and curios, events, goals, chests, the map lie in their own folders | [archive.md](archive.md); icons FT-129 |
| C37 | **Drawn on Codex by the implementor, who is free to draw these and anything else the interface needs, missing wood carvings, woodcuts and icons too (pts 4138, 4139), but no content without asking (pt 4134); **never cut out of a concept picture: the implementor chooses the pieces and has each drawn, woodcuts and carvings in black and white with the colour put behind by the game (pt 4191, concept-art.md "For every screen")**; 2% of the week is kept back from events for it (pt 4072):** the interface's own pieces (one set of buttons for every menu, none black: at rest, under the mouse, pressed, not possible, red; paper, bars, frames, stamps, plates, boards) and the small drawings (the AI credit's gems as a woodcut, the digits 0 to 9 of the week's title, the drape, pickaxe and raw hole, the bolder carved strips for mercs and thralls) | pts 3713, 3724, 3699; the look: the unit's page, [concept-art.md](design/concept-art.md) |
| C29 | **How it is built:** nothing ever lags, one code for mercs and thralls, one unit list, every screen in the text game too | [D-1268](decisions/D-1268-v6-has-no-perceptible-lag-a-responsiveness-budget-and-the-en.md), [D-1230](decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md), [grand-plan.md](grand-plan.md) |
| C40 | **Loading the pictures: is a loading screen needed or not?** The game has a huge set of pictures (tens of thousands, many GB), but only a few are on the screen at a time, and all will be WebP, so the files are small (pt 3789) | the implementor finds out by measuring. *Claude's:* WebP is small on the disk only: opened, a room of 1774 × 887 takes about 6 MB of memory, and opening it takes time, so measure that. Load only what the open screen shows, fetch the likely next ones in the background (the next room, the squad's sprites, the week's paper), let go of the rest; a loading screen only where that still makes the player wait |
| C22 | **The right icon for every workplace,** on every screen; the concept pictures often show a wrong one | concept-art.md "For every screen" (pt 3703) |
| C21 | **The land round the fort in Godot:** the finished pictures (assets `v6/land`) moving in depth, running water, snow, rain, sandstorm, blizzard and falling ash, lights in the cities at night, ships and birds; and the Gate view for the squad's return | [land-and-sky.md](design/land-and-sky.md) (pts 3086, 3406); every step in E-0700's [HOWTO.md](../experiments/E-0700-the-land-round-the-fort-for-v6-ground-background-and-weather/HOWTO.md) |
| C41 | **Decorations in the fort:** 161, won by goals and achievements; a slot in every room and in front of every wall between two rooms (the wall turns plain), unlimited copies of some, flipped left/right by the player, a moving effect on each | drawn, with their data in the assets repo `v6/decorations`; everything to know: [decorations.md](design/decorations.md) (pts 3785, 3790, 3797); the water wheel needs real moving water |
| C42 | **The effects in Godot:** 59 kinds, the attacks with their elements, abilities, mods, enemy traits, battle items, weather, footsteps, building, moments | the list is final (pt 3796) and every look is described in words: [particles.md](design/particles.md) sections 2, 3, 5 and 7. One fight and one room first, moving, for the designer's eye; then the rest. Swings: section 3, "Which way a swing goes", tested with [swing-cases.json](design/swing-cases.json) (pt 3954) |
| C43 | **Making a unit's own voice in the game's menu,** paid from the same AI credit as texts and pictures | the designer, pt 3812; FT-176: [voices.md](design/voices.md), [ai-credit.md](design/ai-credit.md), [unit-redraw.md](design/unit-redraw.md) |
| C47 | **In a shortage, building toggles take goods before needs;** the forecast and the screens say the same | FT-146 (pt 2866) |
| C48 | **Switches for the rooms' shading in the fort screen:** whole room, borders only, off | FT-137 (pt 2660) |
| C49 | **The game on the designer's Windows PC over the home network, with our AI server running on this PC** | accepted (pts 3935, 3943, 3948), to build in step 2; the throwaway trial worked (E-0760): [v6-build.md](design/v6-build.md) section 10a |
| C51 | **Pregnancy, birth, the first birthday and the child's return:** pregnancy 162 stories, birth 153, first birthday 153, return 324 (pt 4028), written and in the list, pictures still to draw (folder 2); the rules are ready to build | rules: [Relations.md](design/v6-modules/Relations.md) part 10; why: [family.md](design/family.md) (pts 3998, 4001, FT-181) |
| C52 | **The player's own marriage:** Love Interest and Propose on a merc's card, "Try for a child" on the Character screen, never a random romance; the same gender too. **45 wedding events written, to draw** (one a pair of peoples, four stories each), for the mercs and the player alike | rules, ready to build: [Relations.md](design/v6-modules/Relations.md) parts 3 and 10; why: [family.md](design/family.md) (pts 4001, 4006 to 4011, FT-182) |
| C55 | **The pictures of the 1,670 new stories** (written, accepted and in the list; counted 1 January: cruel ones, small pair events, the family, the homes of the retired, the two new buildings, Mercenary and Shaman, recovery): to draw after the Codex reset, on the designer's word; a card without one carries `new`; nine events have no picture at all until then; and about eight new ones for the merc-or-thrall events whose picture shows a collar | E-0553 README, last section (pts 4062 to 4081) |
| C53 | **Character creation: every flavor text of the avatar can be changed freely** (background, name, sexual orientation, body type and so on); no points, no stats | [new-company.md](design/new-company.md) (pt 3996) |
| C45 | **Who likes whom:** a list on the unit's page, read only, after RimWorld's social list; no concept art | rules: [Relations.md](design/v6-modules/Relations.md) part 10, "The list on the unit's page" (pts 3845, 4035) |

### To release

| | What | Notes |
|---|---|---|
| C31 | **Steam, for Windows and Linux** (pt 4071)**:** the account (papers handed in on 30 December 2026, the check may take until about March 2027, pt 3858), the page's text, the trailer, a demo, the questions on AI and age | [grand-plan.md](grand-plan.md), "Phase 4 checklist" |
| C32 | **Terms and a privacy policy,** for the accounts and the AI credit | the same |
| C33 | **Other people play it** before it is sold | the same |
| C44 | **Versions and version numbers, in place before the first build goes on Steam** | the designer, FT-177. *Claude's reading:* every build has its own number, shown in the game and named in every crash report; every save says which version made it, and an older save still opens after an update ([D-1230](decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md), "Saving, updates and release checks") |

### After Early Access

| | What | Notes |
|---|---|---|
| C30 | **The name made safe:** buy fortmisfits.com, search the EU and UK registers | after (pt 3963; FT-080) |
| C1 | **Tiers 5 and 6 of the buildings:** what they do, their rooms, their 106 level-up events | after (pt 3937; FT-072, FT-128) |
| C2 | **Prestige tiers 21 to 30:** the late game and its events | after (pt 3937; FT-104) |
| C3 | **More scenarios** beside the mercenary company | Early Access has one ([new-company.md](design/new-company.md)) |
| C5 | **A bedroom of its own for each merc,** drawn from its luxury goods | FT-046, FT-047 |
| C7 | **Other languages.** Early Access is in English; the game is built ready for more | FT-078, pt 3937 |
| C13 | **Talking with a unit,** with the feeling shown behind its face | FT-154, FT-097, FT-116 |
| C14 | **The ending** | FT-039 |
| C15 | **A merc's own story as a special quest** | FT-045 |
| C16 | **A faction's quest giver opens the quest in person** | FT-098 |
| C17 | **Faction leaders,** and the new kind of unit they need | not now, no date (FT-042) |
| C19 | **Scenarios made by players with the AI** | [new-company.md](design/new-company.md) |
| C34 | **Mercs recall their memories** in bubbles | FT-050 |
| C35 | **More than one view a land** | with free credits (pt 3078) |
| C38 | **Players share the pictures they had made; the AI paints your fort** | pt 3742; FT-095, FT-120 |
| C50 | **Older ideas:** long-lasting world events such as a war between factions; Enemy at the Gates; foes that aim past the front merc; quest mods that set the weather; a difficulty with a rarer Market | FT-041, FT-024, FT-026, FT-032, FT-100 |
| C54 | **The weakest computer the Steam page promises** | after the game is built (pt 4030); working figure in [v6-media.md](design/v6-media.md) |

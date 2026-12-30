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
| B25 | **Every event with men only and with women only,** both drawn together | about 11,700 | *in work* since 30 December (pt 3886, folder 2, [E-0553](../experiments/E-0553-the-event-list-from-scratch-4-000-events-dealt-by-place-tone/README.md)); the second mixed pictures are done (pt 3693) |
| B38 | **The other sex of every recruit and captive curio:** each place has one of either kind, drawn as a man or as a woman only | 721 curios, before and after, about 361 sheets of two; then their effect marks (E-0744) | *in work*, folder 1 (pt 3963): the rows first, then a few drawn to look at (pt 3845, FT-034; [E-0676](../experiments/E-0676-quest-locations-and-curios-for-v6-the-tables-the-art-styles-/README.md)) |

### Texts

| | What | How many | Where it stands |
|---|---|---|---|
| B17 | **What a merc says at each curio** | every curio, by personality | parked: one line a personality serves for now (point 2881, E-0689) |
| B22 | **Background stories for the game without AI:** a unit's bio, written beforehand | two for each of the 23,940 combinations of archetype, background, gender, and merc or captive; the first sentence is the picture's own line | in work, folder 3: [pilot](https://claude.ai/artifact/9KmR7o1tFP2ZxoQeSZAEMA) with the designer (E-0761, FT-172) |
| C46 | **Leftovers in the 6,600 events,** found when they were given their v6 words: five ask for somebody "on a loan", which is never true when events come; eight promise "stronger foes, more pay" without a size; "high spirits" (6) has no measure; no text for losing to debt collectors; the raid texts say "this week" though the card stands four; about 30 from 3★ up say "this week" where the effect lasts two to six weeks (point 3863); v5's names of regions; no event brings Blood Moon or Dread Fog, though they are drawn | about 50 | to do; E-0752; [Events](design/v6-modules/Events.md), "Doesn't fit yet" |

### Sounds

| | What | How many | Where it stands |
|---|---|---|---|
| B18 | **Voices:** every set recorded anew with Gemini 3.8 (point 3810): the lines of all 383 sets written from scratch from archetypes.md, 50 clips each, then recorded, best before the price doubles on 1 January 2027 | 383 sets, 19,150 clips, about $8 | recording since 30 December, 129 sets done, in the game's folder as Ogg (`v6/voices`, point 3905); after each batch `tools/voices/to_ogg.py`; rules, kinds of noise and the way of asking accepted on four sets ([voices.md](design/voices.md), [E-0749](../experiments/E-0749-the-voices-of-v6-which-noises-and-how-every-personality-soun/README.md)) (point 3839) |
| B36 | **Voices for the enemies, made with Gemini too:** battle cries, threats, hurt and death cries of orcs, goblins, demons and beasts | to settle | to do, wanted by the designer (pt 3811, FT-179), after B18; today's cries are library sounds ([sound.md](design/sound.md)) |
| B39 | **Voices for the envoys** (ten clips each for their faction page: five for favour under 10, five for 10 or over; FT-178, pt 3881) | 18 voices, 180 clips | best recorded with B18; where every clip plays: https://claude.ai/artifact/JzhwVgJ5YqH6fAQAX7Kns2. Lines written later (B37) get their expression with [E-0754](../experiments/E-0754-where-every-voice-clip-of-v6-plays-and-whether-haiku-must-ch/README.md) `expr.py run` |
| B40 | **The sounds of all content, read from the texts by Opus low (never Haiku, pt 3925), in the designer's order:** (1) the demo of 20 people: attack, work, now and then leisure (pt 3929); (2) the full list of sounds wanted, read from the poses there are, growing as it goes; (3) the pose writer's prompt also picks the sounds, for all poses to come; (4) the sounds go into the pose tables that exist; (5) the same for curios, rooms, places, decorations, lands; (6) have, find or make each recording | 6,212 mercs and thralls, 4,608 enemies, 72 envoys, 4,680 curios (9,393 actions), 4,320 quest rooms, 360 quest places, 404 fort rooms, 157 decorations, 14 lands | to do before the code (pts 3904, 3910, 3911, FT-180): [sound.md](design/sound.md) Part B; **system accepted (pt 3922), steps on the page's Plan tab (pts 3932, 3933); steps 1 and 2 done 30 December (E-0758): 174 effects and 148 ambience sounds, accepted and in 19 categories (pt 3939). Step 3: the prompt is built and tried, the guides say so; ten new mercs made with it from table to moving figure, accepted (pt 3955). Steps 4 and 5: the picks for all 20,907 things there are lie as data by id in E-0758 `sounds/`. Step 6, the recordings: 460 of 463 done and filed in the assets' `v6/sound`, unheard (30 December, pts 3957, 3961); left: cow, gulls, elephant, which the designer downloads (links: E-0758 README "Next").** The interface needs nothing now (its Part A) |
| B41 | **Voices for the talking curios:** a stock of voices by kind of person, him and her, with the short noises of a text (FT-179) | 1,457 curios are people; how many others talk, and how many voices, to settle | to do, after B18; which voice fits whom comes with B40 |

### Data

| | What | How many | Where it stands |
|---|---|---|---|
| B37 | **Two new dispositions, Protector and Snitch, and two with a new text, Enduring and Still in charge** (pts 3813, 3817): their lines for the game without AI, both genders, in E-0684's way (the old lines of Enduring and Captured noble go); their voices, with B18's; and a look in every thrall group, from the pictures there are, for these four and Oathbound, Repentant, Seasoned (*Claude's:* nothing new to draw) | about 10,800 lines; 8 voice sets; 7 dispositions in 306 groups | to do; the texts are in [archetypes.md](design/archetypes.md), faces in [archetypes-data.json](design/archetypes-data.json) |
| B32 | **Effect marks on the unit pictures:** where effects, trails and shots start | 6,212 merc and thrall sheets, 4,608 enemies, 72 envoys | *in work*: all three sets: the columns written again by Opus (point 3927), then the marks looked at again (folder 4, E-0738 `again.py`, E-0744 `bulk_units.py`); folder 1 packs them; new units: [unit-art.md](design/unit-art.md) section 8, "The effects of a sprite"; [effect-points.md](design/effect-points.md) |
| B35 | **All marks in one data form,** old names turned into the new ones | every set above, and the 157 decorations | the form is written: [particles.md](design/particles.md) section 8; the converter is E-0744 `export.py`: fort rooms and lands done (`v6/fort/rooms/effects.json`, `v6/land/effects.json`), the others when each set is finished |
| B42 | **Which looks each archetype likes,** made again for the 165 archetypes and 34 dispositions | today's table knows v5's 152 and 30 | to do: [Units](design/v6-modules/Units.md), "Doesn't fit yet" |

## C. Future work

### To design

| | What | Where it stands |
|---|---|---|
| C23 | **A small question to settle when it is built:** which drawing the page of a unit with several skills gets | FT-127 |

### To build

**For the implementor: start with the architecture, not with a screen or an effect** (the designer, pt 3800). *The steps are Claude's, from the records they name.*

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
| C27 | **Settings of our own:** men or women can be switched off in the game's pictures, credits for music and fonts | FT-034 (the second versions: B38), FT-129 |
| C28 | **All finished art into the game's files:** icons, big pictures, enemies, quest rooms and curios, events, goals, chests, the map lie in their own folders | [archive.md](archive.md); icons FT-129 |
| C37 | **Drawn on Codex by the implementor when needed:** the interface's own pieces (one set of buttons for every menu, none black: at rest, under the mouse, pressed, not possible, red; paper, bars, frames, stamps, plates, boards) and the small drawings (the AI credit's gems as a woodcut, the digits 0 to 9 of the week's title, the drape, pickaxe and raw hole, the bolder carved strips for mercs and thralls) | pts 3713, 3724, 3699; the look: the unit's page, [concept-art.md](design/concept-art.md) |
| C29 | **How it is built:** nothing ever lags, one code for mercs and thralls, one unit list, every screen in the text game too | [D-1268](decisions/D-1268-v6-has-no-perceptible-lag-a-responsiveness-budget-and-the-en.md), [D-1230](decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md), [grand-plan.md](grand-plan.md) |
| C40 | **Loading the pictures: is a loading screen needed or not?** The game has a huge set of pictures (tens of thousands, many GB), but only a few are on the screen at a time, and all will be WebP, so the files are small (pt 3789) | the implementor finds out by measuring. *Claude's:* WebP is small on the disk only: opened, a room of 1774 × 887 takes about 6 MB of memory, and opening it takes time, so measure that. Load only what the open screen shows, fetch the likely next ones in the background (the next room, the squad's sprites, the week's paper), let go of the rest; a loading screen only where that still makes the player wait |
| C22 | **The right icon for every workplace,** on every screen; the concept pictures often show a wrong one | concept-art.md "For every screen" (pt 3703) |
| C21 | **The land round the fort in Godot:** the finished pictures (assets `v6/land`) moving in depth, running water, snow, rain, sandstorm, blizzard and falling ash, lights in the cities at night, ships and birds; and the Gate view for the squad's return | [land-and-sky.md](design/land-and-sky.md) (pts 3086, 3406); every step in E-0700's [HOWTO.md](../experiments/E-0700-the-land-round-the-fort-for-v6-ground-background-and-weather/HOWTO.md) |
| C41 | **Decorations in the fort:** 157, won by goals and achievements; a slot in every room and in front of every wall between two rooms (the wall turns plain), unlimited copies of some, flipped left/right by the player, a moving effect on each | drawn, with their data in the assets repo `v6/decorations`; everything to know: [decorations.md](design/decorations.md) (pts 3785, 3790, 3797); the water wheel needs real moving water |
| C42 | **The effects in Godot:** 59 kinds, the attacks with their elements, abilities, mods, enemy traits, battle items, weather, footsteps, building, moments | the list is final (pt 3796) and every look is described in words: [particles.md](design/particles.md) sections 2, 3, 5 and 7. One fight and one room first, moving, for the designer's eye; then the rest. Swings: section 3, "Which way a swing goes", tested with [swing-cases.json](design/swing-cases.json) (pt 3954) |
| C51 | **The sound picker** of the Character screen: the player changes the sounds of a merc's or thrall's attack, work and leisure | the lists and categories are done: [sound.md](design/sound.md) "The finished lists" (pt 3939); the picker is described there; its mock on the accepted Character screen is made, done on the designer's word (pt 3963): https://claude.ai/artifact/WmeqfX3LFpx8Y8XiiU9eT9 (pt 3940, E-0720) |
| C43 | **Making a unit's own voice in the game's menu,** paid from the same AI credit as texts and pictures | the designer, pt 3812; FT-176: [voices.md](design/voices.md), [ai-credit.md](design/ai-credit.md), [unit-redraw.md](design/unit-redraw.md) |
| C47 | **In a shortage, building toggles take goods before needs;** the forecast and the screens say the same | FT-146 (pt 2866) |
| C48 | **Switches for the rooms' shading in the fort screen:** whole room, borders only, off | FT-137 (pt 2660) |
| C49 | **The game on the designer's Windows PC over the home network, with our AI server running on this PC** | accepted (pts 3935, 3943, 3948), to build in step 2; the throwaway trial worked (E-0760): [v6-build.md](design/v6-build.md) section 10a |

### To release

| | What | Notes |
|---|---|---|
| C31 | **Steam, for Windows only for now** (pt 3948)**:** the account and its papers, the page's text, the trailer, a demo, the questions on AI and age | [grand-plan.md](grand-plan.md), "Phase 4 checklist" |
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
| C45 | **Who likes whom:** a part or a popup of the unit’s page, after RimWorld’s social list | pts 3845, 3937 |
| C5 | **A bedroom of its own for each merc,** drawn from its luxury goods | FT-046, FT-047 |
| C7 | **Other languages.** Early Access is in English; the game is built ready for more | FT-078, pt 3937 |
| C13 | **Talking with a unit,** with the feeling shown behind its face | FT-154, FT-097, FT-116 |
| C14 | **The ending** | FT-039 |
| C15 | **A merc's own story as a special quest** | FT-045 |
| C16 | **A faction's quest giver opens the quest in person** | FT-098 |
| C17 | **Faction leaders,** and the new kind of unit they need | not now, no date (FT-042) |
| C19 | **Scenarios made by players with the AI** | [new-company.md](design/new-company.md) |
| C20 | **PeriTune's newest music** | once the game's files are encrypted (FT-155) |
| C34 | **Mercs recall their memories** in bubbles | FT-050 |
| C35 | **More than one view a land** | with free credits (pt 3078) |
| C38 | **Players share the pictures they had made; the AI paints your fort** | pt 3742; FT-095, FT-120 |
| C36 | **Colour-blind support, fewer effects in crowded fights** | when needed (FT-033) |
| C50 | **Older ideas:** long-lasting world events such as a war between factions; Enemy at the Gates; foes that aim past the front merc; quest mods that set the weather; a difficulty with a rarer Market | FT-041, FT-024, FT-026, FT-032, FT-100 |

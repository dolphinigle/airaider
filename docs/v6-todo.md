# What is left to make for v6 (the core list)

**The one list of what v6 still needs** (D-1103 point 3556), in three parts: **concept art** (how a thing should look), **content** (the many pictures, texts and sounds made after an accepted look), **future work** (systems to design or build, and what waits until after Early Access).

- **A row is one line:** what it is, how much, where it stands. The details stay where the link leads. Rows keep their number.
- **Where it stands:** *in work* (a session has it), *waits for the designer*, *to do*, *later*.
- **When something is finished, its row leaves.** A new wish of the designer's for v6 gets a row here; its exact words stay in [future-todo.md](future-todo.md). What is accepted: [concept-art.md](design/concept-art.md).

## A. Concept art

Left:

| | What | Where it stands |
|---|---|---|
| A8 | **The Goods page:** a page of its own for all goods | one filterable list by building, and the chain in the popup, wait for the designer (E-0742; pt 3798): https://claude.ai/artifact/CpbumEhtNkUQdZ7mR8VxAD; there are the goods bar, the list that opens from it and a good's popup |
| A3 | **The key art:** the one big picture of the game | once the game is playable (pt 3792) |
| A4 | **The game's logo:** Fort Misfits | once the game is playable (pt 3792) |
| A5 | **The Steam page's pictures,** made from the key art | once the game is playable (pt 3792) |

Not drawn, and nothing to draw: they follow an accepted screen (*Claude's reading*): "skip battle" (C11), the warning before building (C9), the switch for sharing art (C8), changing the flag later (the picker of the new company), the credits for music and fonts (a general dialog). A bedroom (C5) gets a picture once it is designed.

## B. Content

### Pictures

| | What | How many | Where it stands |
|---|---|---|---|
| B1 | **Sprites of the mercs and thralls:** all drawn and accepted (pt 3733) but nine heavy men, whose splash is drawn once more first | 9 | to do ([late-fixes.md](../experiments/E-0710-the-cast-mended-varied-work-pictures-fewer-bells-the-missing/body/late-fixes.md)) |
| B25 | **A second picture for every event,** so a man and a woman lead in turn; after it one with men only | 6,081, then about 5,000 | the first in work, the second paused (pt 3693, [E-0553](../experiments/E-0553-the-event-list-from-scratch-4-000-events-dealt-by-place-tone/README.md)) |

### Texts

| | What | How many | Where it stands |
|---|---|---|---|
| B17 | **What a merc says at each curio** | every curio, by personality | parked: one line a personality serves for now (point 2881, E-0689) |
| B22 | **Background stories for the game without AI:** a unit's bio, written beforehand | a huge number, to settle | to do (FT-172) |

### Sounds

| | What | How many | Where it stands |
|---|---|---|---|
| B18 | **Voices for the new personalities:** 13 of mercs, 3 of thralls, the missing gender of three older ones, and the berserker | 36 sets | the lines are being written; recording (about $1.10) waits for the designer ([E-0745](../experiments/E-0745-voices-for-the-13-new-personalities-3-new-dispositions-and-3/README.md)) |

### Data

| | What | How many | Where it stands |
|---|---|---|---|
<<<<<<< HEAD
| B30 | **The 13 new personalities and 3 dispositions in the rules:** the traits that deal them, a temperament for their art | 16 | to do ([archetypes.md](design/archetypes.md), "For v6 they also need") |
| B32 | **Effect marks on the unit pictures:** where effects, trails and shots start | 6,212 merc and thrall sheets, 4,608 enemies, 72 envoys | *in work*: mercs and thralls (E-0738, folder 1's E-0737); then the enemies, then the envoys; [effect-points.md](design/effect-points.md) |
| B33 | **Effect marks on the places:** the table says which, one look says where | 4,320 quest rooms, 438 fort rooms and front pieces, 85 in other seasons, 6 foyers of the reveal, title and world map, the last of the 14 lands | to do, after B32; the question is ready (E-0741 `places.py`) |
| B34 | **The curios' effects by the table:** what moves before and after, what each skill sets off; clears the false "breath" and "glint" marks | 4,680 | to do (marked already, E-0676) |
| B35 | **All marks in one data form,** old names turned into the new ones | every set above, and the 157 decorations | the form is written: [particles.md](design/particles.md) section 8; the converter when a set is finished |
=======
| B30 | **The 13 new personalities and 3 dispositions in the rules:** the traits that deal them, a temperament for their art | 16 | proposed, waits for the designer: https://claude.ai/artifact/Vkqgr1d93cpp2iF79Cz24X ([E-0746](../experiments/E-0746-which-traits-lead-to-the-13-new-personalities-and-the-dispos/README.md)) |
| B32 | **MAJOR: the particle system for Godot, and one Haiku pass over all art that needs effect points:** sprites (with height, no jumping between two pictures, loose parts), rooms, curios, the fort, the lands | about 20,000 pictures and sheets in 12 sets | the list of effects is final (pt 3796), the sprites are being read, the curios and decorations are marked. Left: the looks seen moving, one data format, the other sets: [particles.md](design/particles.md) section 8, [effect-points.md](design/effect-points.md) |
>>>>>>> 14368106e (The traits of the 13 new personalities, a proposal; 36 voice sets to write (E-0745, E-0746))

## C. Future work

### To design

| | What | Where it stands |
|---|---|---|
| C1 | **Tiers 5 and 6 of the buildings:** what they do, their rooms, their 106 level-up events | for the release or after (FT-072, FT-128) |
| C2 | **Prestige tiers 21 to 30:** the late game and its events | for the late game (FT-104) |
| C3 | **More scenarios** beside the mercenary company | Early Access has one ([new-company.md](design/new-company.md)) |
| C5 | **A bedroom of its own for each merc,** drawn from its luxury goods | to do (FT-046, FT-047) |
| C7 | **Translation:** which languages first | to do; the game is built ready for it (FT-078) |
| C23 | **Small questions to settle when they are built:** which drawing the page of a unit with several skills gets, leans for the Contracts Office, whether body type is a trait with an effect | FT-127, FT-020, FT-008 |

### To build

**For the implementor: start with the architecture, not with a screen or an effect** (the designer, pt 3800). *The steps are Claude's, from the records they name.*

1. **Read:** [D-1230](decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md) (what runs where, the folders, saving, the first milestone), [D-1268](decisions/D-1268-v6-has-no-perceptible-lag-a-responsiveness-budget-and-the-en.md) (nothing ever lags), [v6-rules.md](design/v6-rules.md) (the rules), [concept-art.md](design/concept-art.md) (the screens).
2. **Write the architecture down before the code:** the parts and what each may know, the form of every data file (pictures, places, effects, sounds, texts, balance), how pictures are loaded and let go (C40), how a screen is built from shared pieces. Then look for what is missing or does not fit together, and ask the designer only what changes the game.
3. **Build D-1230's first milestone:** one whole week, from the fort to the report, in the game and in the text version, with final art and few contents. Its four checks decide whether to go on.
4. **Then the rows below, one system at a time.** The effects (C42) are one system like the others: [particles.md](design/particles.md) section 7.

The game itself, from the accepted screens and rules. The designer's notes that no screen shows:

| | What | Notes |
|---|---|---|
| C8 | **The AI server,** with a switch for every use of the AI; what it makes follows our own rules for the same thing (pt 3746) | FT-064, FT-086 |
| C39 | **Drawing a unit in play:** words, splash, sheet, cutting out, measuring, lining up | the whole procedure with its scripts: [live-pictures.md](design/live-pictures.md); the screen: concept-art.md "Character" |
| C9 | **Every rule that changes from v5** (approved, pt 3748): 84 lines, each with its source | the core document: [v6-rules.md](design/v6-rules.md) |
| C25 | **The balance once more,** for all of C9 | after v5's balance; [balance.md](design/balance.md) |
| C10 | **Words and numbers:** rounded numbers on the screen, exact ones in the details, whole ones inside (pt 3744), "treasure chest" for lootbox, ordinary words on the screen for fan slang such as "bara", every building's description right | FT-052, FT-076, FT-081, FT-079, E-0730 `notes.md` |
| C11 | **Quests:** a faster and smarter success chance, "Skip battle" beside "Skip quest", one music a quest, firearms and other shots, the envoy's opening scene | FT-157, FT-169, FT-111, FT-083, FT-174 |
| C12 | **Polish:** things move as they would by hand (the paper unfurls), building is animated, a build shows at once | FT-170, FT-057, FT-069 |
| C26 | **Sound in the fort and at the openings:** louder the nearer the camera, the week's weather heard, the reveal's sounds by star | all made, never heard in play; [sound.md](design/sound.md), FT-066, FT-085, FT-106 |
| C27 | **Settings of our own:** men or women can be switched off in the game's pictures, credits for music and fonts | FT-034 (it also wants two versions of every curio), FT-129 |
| C28 | **All finished art into the game's files:** icons, big pictures, enemies, quest rooms and curios, events, goals, chests, the map lie in their own folders | [archive.md](archive.md); icons FT-129 |
| C37 | **Drawn on Codex by the implementor when needed:** the interface's own pieces (one set of buttons for every menu, none black: at rest, under the mouse, pressed, not possible, red; paper, bars, frames, stamps, plates, boards) and the small drawings (the AI credit's gems as a woodcut, the digits 0 to 9 of the week's title, the drape, pickaxe and raw hole, the bolder carved strips for mercs and thralls) | pts 3713, 3724, 3699; the look: the unit's page, [concept-art.md](design/concept-art.md) |
| C29 | **How it is built:** nothing ever lags, one code for mercs and thralls, one unit list, every screen in the text game too | [D-1268](decisions/D-1268-v6-has-no-perceptible-lag-a-responsiveness-budget-and-the-en.md), [D-1230](decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md), [grand-plan.md](grand-plan.md) |
| C40 | **Loading the pictures: is a loading screen needed or not?** The game has a huge set of pictures (tens of thousands, many GB), but only a few are on the screen at a time, and all will be WebP, so the files are small (pt 3789) | the implementor finds out by measuring. *Claude's:* WebP is small on the disk only: opened, a room of 1774 × 887 takes about 6 MB of memory, and opening it takes time, so measure that. Load only what the open screen shows, fetch the likely next ones in the background (the next room, the squad's sprites, the week's paper), let go of the rest; a loading screen only where that still makes the player wait |
| C22 | **The right icon for every workplace,** on every screen; the concept pictures often show a wrong one | concept-art.md "For every screen" (pt 3703) |
| C21 | **The land round the fort in Godot:** the finished pictures (assets `v6/land`) moving in depth, running water, snow, rain, sandstorm, blizzard and falling ash, lights in the cities at night, ships and birds; and the Gate view for the squad's return | [land-and-sky.md](design/land-and-sky.md) (pts 3086, 3406); every step in E-0700's [HOWTO.md](../experiments/E-0700-the-land-round-the-fort-for-v6-ground-background-and-weather/HOWTO.md) |
| C41 | **Decorations in the fort:** 157, won by goals and achievements; a slot in every room and in front of every wall between two rooms (the wall turns plain), unlimited copies of some, flipped left/right by the player, a moving effect on each | drawn, with their data in the assets repo `v6/decorations`; everything to know: [decorations.md](design/decorations.md) (pts 3785, 3790, 3797); the water wheel needs real moving water |
| C42 | **The effects in Godot:** 59 kinds, the attacks with their elements, abilities, mods, enemy traits, battle items, weather, footsteps, building, moments | the list is final (pt 3796) and every look is described in words: [particles.md](design/particles.md) sections 2, 3, 5 and 7. One fight and one room first, moving, for the designer's eye; then the rest |

### To release

| | What | Notes |
|---|---|---|
| C30 | **The name made safe:** buy fortmisfits.com, search the EU and UK registers | the designer's (FT-080) |
| C31 | **Steam:** the account and its papers, the page's text, the trailer, a demo, the questions on AI and age | [grand-plan.md](grand-plan.md), "Phase 4 checklist" |
| C32 | **Terms and a privacy policy,** for the accounts and the AI credit | the same |
| C33 | **Other people play it** before it is sold | the same |

### After Early Access

| | What | Notes |
|---|---|---|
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

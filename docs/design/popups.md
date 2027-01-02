# Popups: the core document

**Every thing in v6 that opens a popup when it is pressed, what stands on each, and the one look they share.** Asked for by the designer (D-1103 point 4121: "pls create a core popup document explainng what are all things we want cliabkle"). **All of it is accepted** (points 4124 to 4140): the list, the popups of the mock, the eleven carvings and the 36 enemy type icons.

**The pictures,** should the mock be gone: `docs/img/concept-art/popup-guide/` (trait, attribute, skill, kind of damage, building, enemy, enemy type), `popup-strips/` (carvings), `enemy-type-icons/` (one file a type).

**To click:** [the popups](https://claude.ai/artifact/4hsse3ustefb9sGWib29af) (trait, attribute, skill, person; code in [E-0774](../../experiments/E-0774-a-trait-s-popup-for-v6-what-a-trait-does-where-it-helps-and-/README.md) `mock/`) and [a good](https://claude.ai/artifact/EXhuc9FJegHpeyQ9E2k7Fj) (E-0731).

## The rules

1. **A thing with facts of its own can be pressed wherever its icon, name or face stands,** and its popup is the same everywhere. *(Claude's wording of points 3713, 4104 and 4121.)*
2. **One look: the good's popup** (point 3663). Paper between two wood carvings over the darkened screen; the picture large at the top with name, kind and one line of flavor text in dark grey; under it cards with an icon, a name and a number. One component in the code. **A person is the exception** (4128): the unit page itself, at 94% of the screen, without its round buttons and its row of faces. **Its look is that of the painted pages** `merc/unit-page-1-merc.jpg`, `-3-thrall.jpg` and `-5-captive.jpg` (point 3698), not that of the mock, which still runs on the older working page (4130: "you are using an old outdated design for it").
3. **One carving for each kind of thing,** not for each thing: every trait has the same "trait" carving (4121). Goods keep that of the building that makes them (3663); a person has the laurel, chain or bars of their page.
4. **As few words as possible** (4121): no heading over what explains itself ("What it does", "Who has it"), the plain name of a number ("Morale +5%") and not how it is worked out.
5. **It only informs** (3658): nothing in it to buy, switch or change. *Claude's:* at most one button, to the page that belongs to the thing. **A press goes straight to the page where the player wants to go there; it never leads through a popup first** ([below](#popup-or-page), point 4137).
6. **A thing pressed inside a popup opens in its place, with Back;** cross and Escape close everything. *(As goods, 3798.)*
7. **What isn't built or bought yet** is the grey card with a dashed edge and a lock (3658).
8. **A press that already does something keeps doing it** *(Claude's)*: it lifts a person on the fort and in Jobs, picks a row in a list, puts a good in the Market's basket. There the right mouse button opens the popup, a person's too (4369).
9. **An icon says its name when the pointer rests on it** (4121: "most icons should also have text when hovered, e.g., morale icon when hovered say Morale"), in a popup and on every other screen, also those that open nothing. Not where the name already stands beside it *(Claude's)*. No fact stands only there.

**As built** (v6 `apps/game/Asked/`, its facts `packages/simulation/Views/Topics.cs`): one popup for all kinds, a list of facts at the left, who has it at the right, at most twenty faces and then "+12". Every number comes from the same rows the rules use, so a popup can't say anything else than the game does. Beyond the mock, *Claude's*: a mood without an icon of its own has the good or the bad mood's; a fact about a building that doesn't stand has the dashed card with the lock. Not yet in it: a decoration. **An upgrade** shows its price but no Buy button, and leads to its building *(Claude's: it is opened from a good or a need, where nothing is bought)*; **a relic** has its stars where others have a count.

**The world outside (6.12, as built; `Views/WorldTopics.cs`, *Claude's*):** **a faction**: what it is to us now, the next step and the best thing it brings, whom it is at odds or friends with and for how long, its people, its enemy type; at the right what it likes to give; the way to the Embassy. **A condition**: what it changes, where it lies and for how many weeks more; at the right the quests on the board it lies on. **An epithet**: the deed in one line, and who of ours has it. Opened from the notice and its side note, and from a person's page. Trials: `topic-faction`, `topic-condition`, `topic-epithet`.

**A person has both** (4565, 4566): their **page** (`People/PersonPage.cs`: the whole screen, a figure that greets, what one can do as round buttons, reasons of their Morale, everybody like them along the foot, arrow keys) and the **popup** (`People/PersonPopup.cs`: the same paper at 94%, nothing to do on it, one button "Open page"). Both lay the same paper (`OwnPaper`) by a plan of places (`OwnPlan`), with the woodcut of their kind and skill behind it in the colours of their clothes (`PaperDrawing`, `PaperInks`). Dismiss, Retire and Let go ask once more *(Claude's)*. While a quest is watched the popup has no button.

**A click beside a popup closes it** (4568); a dialog, which asks something, stays.

## Popup or page

**Asked for by the designer** (point 4137: "make sure the game chooses wisely whether each should open the popup or the page. having to open popup then click open cookhouse for the important places (eg clicking from fort menu) is going to be really annoying"). The test and the table are *Claude's*.

**The test: does the player press it to GO there, or to ask WHAT IT IS?** Go: the page, in one press. Ask: the popup. Two signs decide it:

- **It is a place or a list to work in, and it was pressed on the fort, in a menu or as a list's own subject: page.** Most of all buildings.
- **It is only mentioned, while the player reads or decides something else** (a story, a person's card, another popup, a fight, a quest's notice): **popup,** so that they lose nothing of where they were. Its one button goes on to the page.

| Pressed | Opens |
|---|---|
| A room on the fort; a place in the left menu; a number on the top bar | **the page,** at once |
| A building's name or picture in the Jobs screen, in "End the week?", in a warning ("the Cookhouse has nobody") or in a goal | **that building's page,** at once: the player wants to put it right |
| A building named on a person's card, in a story, in a skill's, trait's or good's popup | popup, with the button to its page |
| A person's row or card in the Roster, the captive list, Morale, Terror: a list of people | **their page,** at once |
| A person's face in the paper, a report, a story or a popup | popup, with the button; the right mouse button opens the popup from anywhere (4369) |
| A faction on the Embassy, a relic on Relics, an item in the Inventory | picked there, its facts beside it; no popup |
| The same three named anywhere else | popup, with the button |
| The pointer on a trait, mood, injury, background or epithet, wherever it stands | no popup: a tip with its name and its effects in short, "+1 CHA" (4812) |
| What has no page of its own (a trait, skill, injury, ability, kind of damage, enemy, mod ...) | popup, always |

**A new case** is settled by the test. In doubt on the fort or in a menu: the page. In doubt on top of something else: the popup.

## All things that open one

"Look": **have** = accepted (points 4124, 4130, 4132, 4137).

### People

| Thing | How many | What is on it | Carving | Look |
|---|---|---|---|---|
| **A merc, thrall or captive,** where a face only speaks or is listed: comments in the paper and the report, stories, Relations, Calendar, "who has it" in a popup, a goal, a squad in the news | everybody | **the first page of their own page, the same screen, nearly full size** (4128), with the total of Morale or Terror but not what makes it. Button: their page | laurel, chain or bars in their rarity's colour | have |
| **An enemy,** in a fight, on a quest's notice, in the news | 36 kinds, 20 classes | **like a person's, nearly full screen** (4132): its splash with name, level, kind, class, elite or boss; on the paper its figure, HP, damage, place in the line, ability, changes of its attack; what it is weak to and what it resists; the quest's mods; a line about its kind. **Its type's icon and name, under its own name, open the enemy type's popup** (4140) | enemy | have |
| **An enemy type** ("Zombies"): its icon at each fight on a quest's route, on an enemy's popup, in a kind of damage's | 36, **the nine peoples of the factions too, apart from the faction** (4135) | what it is weak to and what it resists; the classes most of them fight as; who of ours deals the damage it is weak to, sorted and marked as for a kind of damage. Icons: `enemy-type-icons/`, a head each, never the faction's emblem | enemy | have |

### What a person is

| Thing | How many | What is on it | Carving | Look |
|---|---|---|---|---|
| **An attribute** | 5 | what a point of it gives; the skills that use it; who has the most | attribute | have |
| **A skill** | 21 | its attribute; **every** building that works with it, the needs' too (Cooking: Cookhouse and Mess Hall), "mercs only" where it is so; who has it, best first | skill | have |
| **A trait:** personality, background, body, mark, mood, people, fighting style, orientation, the avatar. Not man or woman, not the body type | 124 | what it changes; the building it helps in; what it clashes with; who has it | trait | have |
| **An injury** | 5 kinds | the attribute it takes and how much; the fee; the weeks to heal; who has it | injury | have |
| **A mood** ("Got married", "Taken prisoner") | 40 | how much Morale, for how many weeks more, what brings it | mood | have |
| **An epithet** | 107 | the deed that earns it; who has it | the town criers (have) | have |

### Fighting

| Thing | How many | What is on it | Carving | Look |
|---|---|---|---|---|
| **An attack's ability** ("Cleave") | 29 | what it does, in one sentence with its numbers; who has it | fighting | have |
| **A mod of an attack** ("Keen", "Heavy") | 14 | what it changes; who has it | fighting | have |
| **A kind of damage** (Fire, Frost ...) | 6 | which enemies are weak to it and which resist it; who deals it, **by the level of the skill they fight with, its icon at the face; "improvised" under who has no fighting skill** (4132; the same for abilities and changes of an attack) | fighting | have |
| **A mod of an enemy** ("Vampiric") | 16 | what it does; the battle item that beats it | enemy | have |
| **A battle item** | 22 | what it does; the good it is made of; how many there are | that of the Arsenal (have) | have |

### Goods and things

| Thing | How many | What is on it | Carving | Look |
|---|---|---|---|---|
| **A good** | 121 | the week as a sum, every use, its chain | its building's (have) | have: E-0731, E-0742 |
| **A relic** | 2,112 | picture, story, bonuses; who wears it. Button: Relics | the jewels in its rarity's colour (have) | have: the relic card |
| **An item** (star, orb, potion) | 16 kinds | what it does; how many there are. Button: Inventory | item | have |
| **A decoration** | 163 | picture large; what it was given for; where it stands | decoration | have |

### The fort

| Thing | How many | What is on it | Carving | Look |
|---|---|---|---|---|
| **A building,** where only its icon or name stands: on a person's card, in a story, in another popup | 55 | what it is; tier; who works there; what it makes or gives; its toggles. **One that produces** (4132): each good it makes and its total a week, each good it uses (toggles too) with the stock and the weeks it lasts and the total, all workers' work, Effectiveness, tiles at work. Button: its page | its own (have) | have |
| **A toggle or an upgrade** (on its building's own page the sheet from the bottom takes this place: `screens/building-20-upgrade-opened.jpg`, 4394) | 345, 4381, 4394, 4400, 4401 | what it gives (a toggle: two lines, "Uses [good]" and "Increases Effectiveness", never a choice of strength; that is made on the work tab and the Toggles layer); the good it takes or makes, which can be pressed; its price and a Buy button while not bought (a press on the upgrade itself buys nothing) | its building's (have) | have |
| **A need** (Food, Baths ...) | 10 | what serves it, what is missing; how many people get it. Button: Morale or Terror | its building's (have) | have |

### The world

| Thing | How many | What is on it | Carving | Look |
|---|---|---|---|---|
| **A faction** | 9 | favour and what the next step brings; its people; what it likes to give; its enemy; its relations now. Button: Embassy | faction | have |
| **A condition on a quest** ("Blood Moon") | 7 | what it changes; how long it lasts; the quests it lies on | omen | have |

## What opens none

- **The numbers on the top bar** (gold, Prestige, Morale, Control ...): each opens its page.
- **The left menu, layers and buttons:** they do something.
- **A story, a goal, a step of Prestige, "Smithy built!":** they already open a sheet of their own ([v6-screens.md](v6-screens.md) section 1).
- **An envoy, a faction's leader, a land or a place, the weather, the season** (4124: "no need").
- **Stars, rarity, level, XP, prices:** plain signs; the pointer says their name.
- **An archetype, a life story, a disposition:** flavor text on the person's own page.

## The carvings

**Eleven, one for each kind that has none** (points 4124, 4130, 4137), drawn in E-0774 (`carvings/`) after [wood-carvings.md](wood-carvings.md) on the Codex subscription. All are in `docs/img/concept-art/popup-strips/<carving>.webp`, 112 px wide.

| Carving | What is carved | Ground | |
|---|---|---|---|
| **Skill** | Hammers and feather quills, a tool belt round them | green | accepted (4130) |
| **Omen** (a condition on a quest) | A full moon and comets, fog round them | blue | accepted |
| **Decoration** | Flower vases and lanterns, a garland round them | rose | accepted |
| **Item** | Potion bottles and stars, a ribbon round them | gold | accepted |
| **Enemy** | Horned skulls and claws, a spiked tail round them | black | accepted |
| **Trait** | A laughing and a weeping jester, their belled caps winding on | blue | accepted (4137) |
| **Attribute** | Strong arms and winged sandals, a studded strap round them | brown | accepted |
| **Injury** | Broken bones and drops of blood in a torn bandage | red | accepted |
| **Mood** | A smiling sun and a weeping cloud, wind between | purple | accepted |
| **Fighting** | Upright swords in flames | dark red | accepted |
| **Faction** | Flags on crossed lances under crowns | teal | accepted |

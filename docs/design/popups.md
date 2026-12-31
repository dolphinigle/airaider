# Popups: the core document

**Every thing in v6 that opens a popup when it is pressed, what stands on each, and the one look they share.** Asked for by the designer (D-1103 point 4121: "pls create a core popup document explainng what are all things we want cliabkle"). **The list is accepted** (point 4124: "the rest are good"), and so are the popups of the mock.

**To click:** [the popups](https://claude.ai/artifact/4hsse3ustefb9sGWib29af) (trait, attribute, skill, person; code in [E-0774](../../experiments/E-0774-a-trait-s-popup-for-v6-what-a-trait-does-where-it-helps-and-/README.md) `mock/`) and [a good](https://claude.ai/artifact/EXhuc9FJegHpeyQ9E2k7Fj) (E-0731).

## The rules

1. **A thing with facts of its own can be pressed wherever its icon, name or face stands,** and its popup is the same everywhere. *(Claude's wording of points 3713, 4104 and 4121.)*
2. **One look: the good's popup** (point 3663). Paper between two wood carvings over the darkened screen; the picture large at the top with name, kind and one line of flavor text in dark grey; under it cards with an icon, a name and a number. One component in the code. **A person is the exception** (4128): the unit page itself, at 94% of the screen, without its round buttons and its row of faces.
3. **One carving for each kind of thing,** not for each thing: every trait has the same "trait" carving (4121). Goods keep that of the building that makes them (3663); a person has the laurel, chain or bars of their page.
4. **As few words as possible** (4121): no heading over what explains itself ("What it does", "Who has it"), the plain name of a number ("Morale +5%") and not how it is worked out.
5. **It only informs** (3658): nothing in it to buy, switch or change. *Claude's:* at most one button, to the page that belongs to the thing.
6. **A thing pressed inside a popup opens in its place, with Back;** cross and Escape close everything. *(As goods, 3798.)*
7. **What isn't built or bought yet** is the grey card with a dashed edge and a lock (3658).
8. **A press that already does something keeps doing it** *(Claude's)*: it lifts a person on the fort and in Jobs, picks a row in a list, puts a good in the Market's basket. There the right mouse button opens the popup; for a person it opens their page, as it does now (D-0545).
9. **An icon says its name when the pointer rests on it** (4121: "most icons should also have text when hovered, e.g., morale icon when hovered say Morale"), in a popup and on every other screen, also those that open nothing. Not where the name already stands beside it *(Claude's)*. No fact stands only there.

## All things that open one

"Look": **have** = accepted or in the mock; **same** = made of the same cards, needs no mock of its own.

### People

| Thing | How many | What is on it | Carving | Look |
|---|---|---|---|---|
| **A merc, thrall or captive,** where a face only speaks or is listed: comments in the paper and the report, stories, Relations, Calendar, "who has it" in a popup, a goal, a squad in the news | everybody | **the first page of their own page, the same screen, nearly full size** (4128), with the total of Morale or Terror but not what makes it. Button: their page | laurel, chain or bars in their rarity's colour | mock |
| **An enemy,** in a fight, on a quest's notice, in the news | 36 kinds, 20 classes | kind, class, level, HP, attack; what it is weak to and what it resists; its mods | enemy | same |

### What a person is

| Thing | How many | What is on it | Carving | Look |
|---|---|---|---|---|
| **An attribute** | 5 | what a point of it gives; the skills that use it; who has the most | attribute | mock |
| **A skill** | 21 | its attribute; **every** building that works with it, the needs' too (Cooking: Cookhouse and Mess Hall), "mercs only" where it is so; who has it, best first | skill | mock |
| **A trait:** personality, background, body, mark, mood, people, fighting style, orientation, the avatar. Not man or woman, not the body type | 124 | what it changes; the building it helps in; what it clashes with; who has it | trait | mock |
| **An injury** | 5 kinds | the attribute it takes and how much; the fee; the weeks to heal; who has it | injury | same |
| **A mood** ("Got married", "Taken prisoner") | 31 | how much Morale, for how many weeks more, what brings it | mood | same |
| **An epithet** | 107 | the deed that earns it; who has it | the town criers (have) | same |

### Fighting

| Thing | How many | What is on it | Carving | Look |
|---|---|---|---|---|
| **An attack's ability** ("Cleave") | 29 | what it does, in one sentence with its numbers; who has it | fighting | same |
| **A mod of an attack** ("Keen", "Heavy") | 14 | what it changes; who has it | fighting | same |
| **A kind of damage** (Fire, Frost ...) | 6 | which enemies are weak to it and which resist it; who deals it | fighting | same |
| **A mod of an enemy** ("Vampiric") | 16 | what it does; the battle item that beats it | enemy | same |
| **A battle item** | 22 | what it does; the good it is made of; how many there are | that of the Arsenal (have) | same |

### Goods and things

| Thing | How many | What is on it | Carving | Look |
|---|---|---|---|---|
| **A good** | 121 | the week as a sum, every use, its chain | its building's (have) | have: E-0731, E-0742 |
| **A relic** | 2,112 | picture, story, bonuses; who wears it. Button: Relics | the jewels in its rarity's colour (have) | have: the relic card |
| **An item** (star, orb, potion) | 16 kinds | what it does; how many there are. Button: Inventory | item | same |
| **A decoration** | 161 | picture large; what it was given for; where it stands | decoration | same |

### The fort

| Thing | How many | What is on it | Carving | Look |
|---|---|---|---|---|
| **A building,** where only its icon or name stands: on a person's card, in a story, in another popup | 53 | what it is; tier; who works there; what it makes or gives; its toggles. Button: its page | its own (have) | same |
| **A toggle or an upgrade** | 344 | what it gives; the good it takes; its price while not bought | its building's (have) | same |
| **A need** (Food, Baths ...) | 10 | what serves it, what is missing; how many people get it. Button: Morale or Terror | its building's (have) | same |

### The world

| Thing | How many | What is on it | Carving | Look |
|---|---|---|---|---|
| **A faction** | 9 | favour and what the next step brings; its people; what it likes to give; its enemy; its relations now. Button: Embassy | faction | same |
| **A condition on a quest** ("Blood Moon") | 7 | what it changes; how long it lasts; the quests it lies on | omen | same |

## What opens none

- **The numbers on the top bar** (gold, Prestige, Morale, Control ...): each opens its page.
- **The left menu, layers and buttons:** they do something.
- **A story, a goal, a step of Prestige, "Smithy built!":** they already open a sheet of their own ([v6-screens.md](v6-screens.md) section 1).
- **An envoy, a faction's leader, a land or a place, the weather, the season** (4124: "no need").
- **Stars, rarity, level, XP, prices:** plain signs; the pointer says their name.
- **An archetype, a life story, a disposition:** flavor text on the person's own page.

## The carvings

**Eleven, one for each kind that has none, ordered in point 4124.** Drawn in E-0774 (`carvings/`) after [wood-carvings.md](wood-carvings.md): two sheets, 1536 x 1024, on the Codex subscription. **They wait for the designer's look.** One colour each; the file is `docs/img/concept-art/popup-strips/<carving>.webp` once accepted.

| Carving | What is carved | Ground |
|---|---|---|
| **Trait** | Round faces, one laughing, the next angry, a ribbon round them | blue |
| **Attribute** | Ox heads and fox heads, a ribbon round them | brown |
| **Skill** | Hammers and feather quills, a tool belt round them | green |
| **Injury** | Crutches and healing leaves, a bandage round them | red |
| **Mood** | A whole heart and a cracked one in turn, between clouds | purple |
| **Fighting** | Crossed battle axes and spiked maces, flames round them | dark red |
| **Enemy** | Horned skulls and claws, a spiked tail round them | black |
| **Item** | Potion bottles and stars, a ribbon round them | gold |
| **Decoration** | Flower vases and lanterns, a garland round them | rose |
| **Faction** | Banners with a lion and with an eagle, a tasselled cord round them | teal |
| **Omen** (a condition on a quest) | A full moon and comets, fog round them | blue |

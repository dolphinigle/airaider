# Brief: the rooms and curios of one enemy's ten places

You write the FINAL tables of a fantasy mercenary game (humorous, colourful, PG). You get one enemy and its ten places; the names and sentences of the places are settled. For each place you write **12 rooms and 13 curios**, together, one file a place.

**Read first, whole:** `final/the-spider-caves.yaml`, `final/the-festival-village.yaml` and, for ten places planned together, `python3 show.py enemy Vampires` (the first two are accepted; the measure for tone, length and sense. The files also hold `picture`, `code`, `words` and `light`: leave those out), your enemy's row in `../../docs/design/enemy-types.md`, your places in `locations.json`, and your classics in `dealt/<enemy>.json`.

## The game

A squad of mercs goes to one place on a quest. The quest is a line of at most six rooms, seen from the side like a stage: the squad walks in from the left, one thing happens, they walk out at the right. In a room there is either a fight, or one **curio**: a thing, person or animal that stands in the room, on which ONE merc uses ONE skill. If it works, the squad gets what the curio holds, or gets past the danger it holds.

## Plan first

**See what is there already:** `python3 across.py names` lists the rooms and curios of all finished places of the other enemies. Do not write a twin of one of them; where your classic is a common thing, give it another form. When your files are written, `python3 across.py pairs 100` shows the nearest sentences: mend your own row where it has a twin.

Plan all ten places side by side before you write a file. Think of each place as a real place of this enemy: who lives, works and suffers there, what they own, what a visitor meets first and last. Then share out the ideas so that the ten recruits, ten captives, ten traps, ten barriers and so on are ten different situations, and no two rooms of the ten places would give the same picture. A common thing (a chest, a cage, a campfire) may come back as a clearly different one.

**Sense comes before variety.** A plain thing that belongs there beats an odd one. The player must understand it at one look.

## Rooms

- **12, in the order the squad could walk them.** The first ten hold `[fight, curio]`, the last two `[fight, boss]`: the two grandest spots, one of them the enemy's own heart of the place.
- **concept:** one plain sentence, at most 25 words: what the spot looks like. Its shape first, then what makes it this place. Everything in it stands BEHIND the squad, further back.
- It is empty: no people, no animals, no monsters in it. Its things may be big (nests, statues, machines, webs).
- **ground:** two to five words: what the squad stands on. Open and flat along the whole front, wall to wall. A bridge, stair or water is seen behind it, from a bank, ledge or landing.
- **cover:** `outdoors`, `half covered` or `indoors`. Outdoors the game paints the sky and the hour itself, so name an hour or weather only if the place always has it.
- The twelve differ in shape, size and light: open and narrow, high and low, bright and dark, rough and rich.

## Curios

- **Together they hold each of these 13 keys**; at most two keys may be held by two curios; one curio may hold two prizes that fit (a chest: gold and a valuable item):
  `gold`, `loot box` (a closed box, found and carried off closed), `recruit` (a person who joins), `captive` (a person taken prisoner), `material` (something rare to craft from), `goods` (food, cloth, tools, drink to sell or use), `valuable item` (a precious thing), `heals the squad`, `next fight easier`, `"danger: everyone is hurt"`, `"danger: next fight harder"`, `"danger: one injury"`, `"danger: the quest ends"` (it bars the way).
- **concept:** one plain sentence, at most 25 words: what the player SEES. The danger or the prize shows in it.
- **It stands alone on flat ground**, drawn as one picture without the room: from knee height to twice a person's height, with its own support. Nothing that hangs from a roof or wall, lies flat like a puddle, or needs a wall behind it. A barrier is one piece too (a rock pile, a gate between its two posts).
- **It stands still:** a person sits, kneels, sleeps, waits or works. Nobody rides (the game cannot show it). No weapon aimed or loaded at somebody.
- **skills:** two mostly, one or three if that is what makes sense. Each is `[Skill, what the merc does, Pose]`: a real way to deal with this very thing, told in a few plain words, that anybody would believe.
- The same trick (a lullaby, a full belly, a loaded die, a prayer) works at most twice over your ten places.
- **after:** one plain sentence: how it looks once it is done. ONE picture that EVERY skill of the curio leads to, the same thing in the same place at the same size. A taken thing is gone, its holder stays. A danger is plainly over; a barrier is plainly open.
- **rooms:** two or three of the first ten rooms where it would really stand. Every one of the ten has two curios or more. Never in a room that is already full of the same thing (a haystack bed among haystacks): the curio must stand out.
- **kind:** `thing`, `person` or `animal`.

**The 21 skills:** Melee, Ranged, Magic, Spirit (holy power, souls, ghosts), Nature (plants, weather, the wild), Athletics, Cooking, Crafting, Tailoring, Mining, Artistry (music, dance, painting, acting), Negotiation, Leadership, Intimidation, Lore, Smithing, Roguery, Animal Handling, Doctor, Alchemy, Survival.
Use at least 17 of them in every place, none more than three times. Over your ten places every skill comes about equally often, the crafts (Cooking, Tailoring, Mining, Smithing, Artistry) as often as Melee or Roguery.

**The poses** (what the merc's sprite does):
| Pose | For |
|---|---|
| `Attack` | a blow, a shot, a spell or a holy light, on anything |
| `Work` | any work of the hands, tricks and shows, on anything |
| `Talk` | friendly words, to a person or animal |
| `Angry` | a roar or threat, to a person or animal |
| `Walk` | sneaking up on a person or animal |
| `"Work, then all Rest"` | a thing that heals the squad |
| `Reach`, `"Reach, then all Rest"` | what `Work` is for the others, for Doctor and Roguery: the Talk picture, one hand held out (their Work pictures have a dark second person in them, a patient or victim) |

A person or animal may hold `heals the squad` too (a hermit who heals, a unicorn): then with `Talk` or `Work`, and the after shows them content. The merc who acts may be a man or a woman: never "he" or "she" for the merc.

Negotiation and Leadership only on a person. Intimidation on a person or animal. Animal Handling only on an animal. Nobody talks to a box; a thing that can answer (a talking door, a ghost) is a `person`.

## People

- All adults. No children and no animals' young, not even as a hint. (Eggs of insects are fine.)
- About half men and half women over your ten places, of different peoples: humans, elves, orcs, catfolk, wolfkin, dragonkin. Good-looking and fit, clothed as this game's style is.
- Say what you see, never a name: "a tired woman in explorer's clothes".
- **A recruit** is somebody a company would want, who has a reason to be in this very spot, and who is glad to come along in the after.
- **A captive** is somebody who earned it: somebody of the enemy's own side who is a living adult person (with monsters: a servant, keeper or worshipper), or a thief, spy or cheat who came for the loot. The after shows a secured prisoner in the same clothes, sour or resigned: the hands bound and one more thing, ten different ways in your ten places (your classics name some). Plain and a little funny, never sexual. Take them in different ways too: a roar (Intimidation) and a creep from behind (Roguery) in about half of the ten each, the others by a trick, a lure, a trade or a friendly word that fits this person.

## Names

One to four common words that say what it is: "Silk loom", "Drunk druid", "Wall of web". No metaphors, made-up words or proper names. Nobody should need the sentence to know what it is. All room names of your ten places differ, and all curio names too.

## Classics

`dealt/<enemy>.json` names, for each place, classic RPG rooms and curios that belong there. Work every one in, in this place's own form, and write its text as given into a line `classic: mimic` on that room or curio. If one truly does not fit its place, move it to another of your ten; tell me if none takes it. All the other rows are your own ideas, and should be as good as the classics.

## The file

`final/<the place's name in small letters, words joined by ->.yaml`, no apostrophes in the file name:

```yaml
location: The robbers' woods
enemy: Bandits
land: Wilderness
rooms:
- name: Muddy cart road
  concept: ...
  ground: Trampled mud
  cover: outdoors
  holds: [fight, curio]
curios:
- name: ...
  concept: ...
  kind: person
  skills:
  - [Doctor, "sets the broken leg, so that he can walk", Work]
  - [Leadership, gives him new courage, Talk]
  holds: [recruit]
  rooms: [Muddy cart road, "Miller's bridge"]
  after: ...
  classic: wounded knight
```

A text with a comma, colon or apostrophe inside `[ ]` goes in double quotes. After each file run `python3 final.py final/<file>.yaml` and mend until it says `WRONG []` (it also checks that any quest gets six different rooms; give a curio a third room if it complains). Touch no other file.

## Before you finish

Read all ten files again as a player who sees only the picture: Do I know what it is? Would this really be here? Would I believe that this skill does that? Does every skill end in the same after? Would two of the rooms, or two of the curios, look alike? Mend what fails.

Report in at most ten lines: the files written, any classic you could not place, and anything in this brief that did not work.

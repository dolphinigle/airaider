# The sound system of v6 (accepted, points 3920, 3922)

**The note it grew from. What holds now stands in [sound.md](../../docs/design/sound.md) Part B,** how an attack plays too; where they differ (one finished sound in place of `act` and `on`, `meets` only for enemies, no walking), sound.md is right.

The words: [`lists.py`](lists.py). Shown to the designer: the tab "The system" of https://claude.ai/artifact/NPi2mm6FmUbRP1L5c5mNq5. Accepted so far (point 3920): the layers, several shared sounds for each element, effects and ambience apart. When all is accepted it goes into [sound.md](../../docs/design/sound.md) Part B.

**No human noises anywhere (point 3928). Being changed (point 3922):** pictures, and curios too if the designer agrees, get one finished sound by its name from `sounds.py` in place of `act` and `on`.

**The idea: no thing has a sound made only for it; short lists combine.** One list of materials serves the weapon, the body that is struck and the curio that breaks.

## What Opus says for each thing

| Thing | Fields |
|---|---|
| **Person, enemy, envoy** | `start`; `blow`; `touches` (material of the part that touches the enemy; empty for pure light or force); `along` (0 to 2 materials that rattle along); `meets` (what a blow on them meets: armour first) and `under`; `gait`; `cry` if they are not people |
| **Each of their pictures** | `act`, `on` (the material heard, never the tool): effects; `beside`: 0 or 1 ambience word for what sounds by itself in the picture (about 1 in 12) |
| **Curio** | `of` (main material); `voice` (person or animal); `waits` (ambience); each skill: `act`, `on`, `works`, `works on`; `after` (ambience) |
| **Room**, quest and fort | `step` (ground); `heard`: 0 to 3 ambience words, no air of the place |
| **Quest place, land, faction home** | `air` 1 to 2, `life` 1 to 3, `far` 0 to 1; lands by season and night |
| **Decoration** | `heard`: 0 or 1 |

- **Effect or ambience is never asked.** Ambience is what would still be heard if nobody did anything; each field reads one pool only. `waits`, `after`, `beside`, `heard`, `air`, `life`, `far` are ambience, all others effects.
- A field that the game can know is not asked: `FLIES` gives the start, the air and the blow for all 29 flying things, and Opus only corrects the blow of a thing thrown (a pie splashes); a creature that does the attack brings its own `cry`.
- **How it plays belongs to the word,** never asked (point 3783): on each stroke, there and back, while it lasts, once: `ACT[...]['how']`.
- Every answer is checked in code; an unknown word goes to a list for a look and plays its nearest meanwhile.

## How an attack plays

| When | Layer |
|---|---|
| It leaves | `start`; magic: the element's **cast** (plain magic for Physical) |
| It flies longer than 0.3 s | from what flies: whistle, whirr, tumble, flutter, fizz, rush; magic: the element's **hold** |
| It lands, all within 20 ms | `blow` 1; the element's hit of that blow's shape (`SHAPE`) 0.9 with a longer tail; the body: `meets` 0.8, `under` 0.4; the weapon's material 0.7, **only for smash, slap, thump, lash, wrap, burst, swarm**; `along` 0.4 |
| After | critical, blocked and the other outcomes; cries on heavy hits; the element's **linger** while its harm lasts |

- **Never twice:** the weapon's material is left out when it is the body's too (a fist on flesh); fire in `along` is left out when the element is fire. A spirit body takes away the material and half of the blow.
- **A block** has its own sound in place of the body's.
- **A beam or stream** holds as long as it is seen; the struck bodies stir instead of being knocked.
- **A song** strikes no body.
- **Several at once:** three arrows let go together are one start; the first lands whole, the others only their blow, 60 ms apart. Several enemies: one blow, at most three bodies.
- **Falling:** a body drop (light, normal, heavy), what they wear stirring, the held thing dropping; hard bodies break.
- **Force and height** change volume and pitch as now (sound.md "Fights").

## Curios

`waits` stops when it gives way, unless `after` names the same. **A try that fails:** the thing's material breaks (hard ones) or slams; a person answers angrily in a recorded voice, an animal with its cry. Laughs, talk, shouts, cheers and gasps are always the voice of the person.

## Recordings

- A material is recorded *struck* (all 23), *breaking* (the 11 hard ones), *stirring* (the 15 loose ones).
- An act has 1 to 4 variants, and every material belongs to one: pour = water, grain, thick, coins. So a new pair can never be missing.
- **An element:** cast, hold, linger and five hits: quick, piercing, big, snapping, long. Each blow belongs to one.
- About 550, 144 of them ambience, counted by `lists.py`. The most used get 2 or 3 takes.
- Every list has a default, so nothing is silent by mistake: `light swing`, `smash`, `wood`, `flesh`, `rustle`, `stone`.

## Set by hand once

The elements, weather with dripping eaves and sliding snow, what a hit does (with weak, resisted, thrown back, shield breaks), abilities, traits, battle items, conditions of a quest, under the fort and outside its walls (the volcano, torches, the flag). Birds, ships and herds that cross the view sound when they are seen. Shackled people add *loose metal* to their steps.

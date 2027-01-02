---
id: E-0803
title: Three more homes for each of the nine factions, so that the Embassy has four backdrops each
date: 2027-01-02
status: done
type: lab
question: What are three more homes for each of the nine factions, as grand as the accepted one, so that the Embassy has four backdrops each?
verdict: "yes; all 27 accepted (D-1103 point 4586) and in the assets, so each faction has four homes"
decisions: [D-1103]
commit:
---

## Question

Point 4490: "pls spawn subagent to make each faction has four possible faction backdrops instead of always one. ensure it uses the same procedure, then put the thing as proposal in aritfact". Point 4491: "the concept: all of them should be similarly GRAND btw".

## Setup

- **The same way as the nine** (E-0725 rounds 3 to 21): Codex on the subscription, 1536 x 1024, painted from words; only the faction's logo on grey attached, optional and "never force it" (points 3554, 3555), none for the Empire (`home-empire-20`); the events' style block; the right third quiet; painted again from scratch, never edited (point 3563).
- **Files:** `table.py` holds the rows (round 1's that stay and round 2's; the rows they replaced are in git, commit cb54e264ee) (concept, art concept, what makes it grand, view, light, the quiet third) and writes `table.json`, `art-table.json` (the gate's list) and `prompts/`. `draw.py` paints (2 at a time), `look.py` asks Haiku, `page.py` and `page.html` make the page in `airaider-data/faction-backdrops/`.
- **The table, *Claude's*:** all 27 written side by side. The first draft had humble places (river quarter, shipyard, quay, courtyard); eleven were replaced after point 4491. A fresh Opus reader then read the rows beside the nine; its faults in 17 rows are mended (two halls too alike, quiet thirds that were not quiet, clever likenesses a painter would paint). A second fresh reader read the 17 again: five more faults of view or quiet third mended, twelve rows fine.
- The designer has not seen the table: it is shown with the pictures, as a proposal.

## Result, round 1

**All 27 were painted and shown:** https://claude.ai/artifact/SM7LgbYjWBVXwKmHccM1dm (source: `airaider-data/faction-backdrops/`; full size: `raw/pics/<faction>-2|3|4.png`, on the page New A, B, C). Nothing is in the assets repo.

- **31 Codex calls,** 70 to 165 s each. The week's limit stood at 67% after the first and 70% after the last, with other sessions drawing on it too.
- **Painted again once each, from scratch** (the first tries are in `raw/old/`): the river gate (`kingdom-3`, the pilot: only a gate, no city behind, 6 against the accepted 9), the totem hill (`tribes-4`, its people looked human), the golden court (`bazaar-4`, the same), the dragons' terrace (`throne-4`, a pale camp with tents and catapults, no golden roofs).
- **What the pilot taught:** "great size is the point" was not enough. The line that worked: the great things tower to the top of the picture, layer behind layer fades into haze, tiny windows, stairs and people show the size, dramatic light; and the whole city stands behind the thing.
- **How grand, by Haiku** (`rank.py`: a faction's four on one sheet in mixed order, not told which is accepted). The accepted one first, then A, B, C: Kingdom 7, 9 9 8; Jarldom 6, 8 9 9; Empire 8, 9 8 9; Isles 7, 8 9 8; Tribes 4, 8 9 9; Bazaar 8, 9 8 7; Woods 8, 9 9 7; Throne 9, 9 8 8; Horde 7, 9 8 9. **The accepted Wolfkin village was named as clearly the least grand both times (5, then 4), and the accepted fjord once (6).** Told which one is accepted, Haiku puts that one higher nearly always (`look.py`), so those scores say little.
- No writing, no flag on a ship, no malformed person found; no two of a faction's four look like the same place.
- **Doubtful:** the golden court's tiny people still read as plain humans after the second try; the dragons' terrace still has a few carts and a catapult, and its small people are hard to tell; the frozen falls has a bridge and tower where the envoy stands (an envoy in front of it still stood out well); the vault and the forge show hardly any of the Throne's curved golden roofs.

## Result, round 2 (point 4526)

The designer's words on round 1 are point 4526: eight places to paint anew, what is not named stays. Then they chose the giant tree for the elves and the night bonfire for the orcs. **Nine are painted, one Codex call each (40 calls in all), and shown on the same page, waiting for the designer.** The week's limit stood at 72% before and 73% after.

| New | Takes the place of | Blind grandeur: new (accepted) |
|---|---|---|
| The royal city, `kingdom-5` | the water gardens | 7, 8, 8 (8, 8, 7) |
| The audience hall, `empire-5` | the same hall with a pillar before the seat | 8 (7) |
| The imperial gardens, `empire-6` | the mountain academy | 9 (7) |
| The great port, `isles-5` | the great lighthouse | 7, 8, 7 (7, 7, 6) |
| The great forest, `tribes-5` | the mammoth road | 9, 9, 7 (6, 6, 6) |
| The Tree of Life, `woods-5` | the star tower | 9 (7) |
| The dragon's lair, `throne-5` | the dragons' terrace | 9 (8) |
| The night of the war drums, `horde-5` | the horde on the move | 9 (7) |
| The great village, `tribes-6`, an extra proposal | beside the accepted village, which stays until the designer says otherwise | 7, 8, 8 (6, 6, 6) |

- **The dragon,** by Haiku: majestic, 9 of 10; one head, two wings, one tail, two forelegs, the hind legs hidden by how it lies; its head in the middle, clear of the envoy, who covers part of a wing.
- **The audience hall:** the seat stands free in the middle, pillars only in two rows at the sides.
- No writing, no flag on a ship, no malformed person or child found. The wolfkin of both new pictures read as wolfkin.
- **Doubtful:** the port and the war drums are busy where the envoy stands (with an envoy in front, Haiku says both envoys still stand out clearly); the envoy covers a lower corner of the village's lodge and the edge of the hall's golden screen; the war drums have some captives in iron collars in the crowd.

## Result, round 3 (points 4555 to 4557)

On round 2 the designer accepted the audience hall, the imperial gardens and the Tree of Life; the accepted Wolfkin village stays and `tribes-6` is dropped. **Six are painted anew and shown at the top of the same page, waiting for the designer.** Nine Codex calls (49 in all), one of which gave no picture (Codex tried a size field the tool does not have; `draw.sh` now says so). The week's limit still stood at 73%.

| New | The designer's word | What Haiku found |
|---|---|---|
| The great market, `kingdom-6` | another section of the city | clearly another section, nothing seen behind the roofs; blind grandeur 7, the lowest of the Kingdom's four (8 9 7 10) |
| The river gate, `kingdom-7` | the sun is incorrectly located | no sun in sight; light from the low left on all things, shadows to the right, no sun path on the water; grandeur 10 |
| The great port, `isles-6` | have piers | four or five long piers with ships moored along them, a main part of the picture; grandeur 7, as the accepted one |
| The snowy pine forest, `tribes-7` | a proper snowy pine forest, no villages | nobody and nothing built; thick snow on every bough, one sun; grandeur 7 (the accepted village 5) |
| The dragon's lair, `throne-6` | no dragonkin, far more treasure, no skeletons | made from `throne-5` as an edit: the dragon the same in every part; no figure and no bone in the whole picture or in three enlarged pieces; the treasure immense |
| The great bonfire, `horde-6` | a bonfire surrounded by orcs | a ring of dark shapes, no face seen clearly, no drum, no captive; the giant stone idol stays behind the fire; grandeur 8 |

- **Second tries:** the market (a small castle on a hill still stood behind the roofs: the common line "layer behind layer fades into haze" brought it in) and the forest (bare reddish trunks that looked like redwoods). `OWN` in `table.py` gives such a picture its own lines in place of the common ones.
- **Doubtful:** the market is the least grand of the Kingdom's four; with an envoy in front (Haiku, on the page's samples) every envoy stands out clearly, but the envoy covers much of the gate's right king and, with the axe, the right part of the bonfire.

## Result, round 4 (point 4581)

The designer accepted the great market and the river gate ("the rest are fine") and sent four back, **painted anew from scratch, nothing attached**. Two takes each; the port and the orcs got a third, because Haiku still found the designer's own complaint in them. Eleven Codex calls (60 in all), one of them without a picture (my slip: the prompt file was missing). The week's limit went from 73% to 74%. **The designer chose (point 4586): the port `isles-7a`, the forest `tribes-8a`, the lair `throne-7b`, the orc feast `horde-7c`.**

| Picture | First on the page | Second | What Haiku found in the first |
|---|---|---|---|
| The great port | `isles-7c` | `isles-7a` | every ship in the water, also in enlarged pieces; no bridge; beauty 8, grandeur 9 |
| The snowy pine forest | `tribes-8a` | `tribes-8b` | one hut, three wolfkin with wolf heads, one sun; beauty 8, grandeur 8; the two takes won once each |
| The dragon's lair | `throne-7b` | `throne-7a` | majestic 8, two tiny dragonkin, no bones, treasure everywhere; beauty 8, grandeur 9; won both times |
| The bonfire feast | `horde-8b` | `horde-8a`, then `horde-7b`, `-7c`, `-7a` | about fourteen large orcs in a loose ring, the nearest from behind, the ones across the fire laughing, no drum; near hands and limbs sound in enlarged pieces; beauty 7, grandeur 8 |

- **Ships above stone:** a ship behind a pier, seen from above, seems to stand on it. What helped: piers seen end-on, the ships on our side of the quay, "nothing stands between us and any ship".
- **The orcs, painted five times:** a crowd of small dancers gave plain faces and unclear hands every time (beauty 5 to 6). Two more takes (`horde-8`, the coordinator's order; 62 calls in all) with few, large orcs, the nearest seen from behind, came out at 7. Take `8a` has a drummer, which the designer does not want, so `8b` leads.
- **Doubtful:** in `horde-8b` one bald orc across the fire has a rough, blocky face and a stiff hand, and the picture is a little less grand than the crowd of `7b`. In the lair a front leg and the tail cross at the lower left, and the jaw is open. In the forest the great tree by the hut looks more like a cedar than a pine.

**In the assets:** all 27, `v6/faction-homes/<people>-2|3|4.webp` (`to_assets.py`), and in [concept-art.md](../../docs/design/concept-art.md).

## Verdict

Yes. All 27 new homes are accepted (points 4526, 4555 to 4557, 4581, 4586): each faction has four. They are in the assets as `v6/faction-homes/<people>-2|3|4.webp`, in concept-art.md, and on the page's first tab. Haiku's order was not the designer's: of the four last ones the designer took Haiku's first choice twice, and its second port and its fourth orc feast.

## Next

Nothing here. Folder 1 lets the Embassy show one of a faction's four (the game looks up one home by the faction's plain name today).

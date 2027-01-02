---
id: E-0803
title: Three more homes for each of the nine factions, so that the Embassy has four backdrops each
date: 2027-01-02
status: running
type: lab
question: What are three more homes for each of the nine factions, as grand as the accepted one, so that the Embassy has four backdrops each?
verdict:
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

## Verdict

Waiting for the designer.

## Next

On the yes: WebP into assets `v6/faction-homes/`, the pictures into concept-art.md, and folder 1 told that a faction has four. The accepted Wolfkin village is replaced by `tribes-6` only on the designer's word.

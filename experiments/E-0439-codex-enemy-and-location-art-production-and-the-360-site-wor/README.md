---
id: E-0439
title: Codex enemy and location art production and the 360-site world map
date: 2026-12-03
status: running
type: lab
question: Do the approved enemy, location and map concepts stay distinct and readable in their actual game assets?
verdict:
decisions: [D-1231]
commit: 523b5130a
---

## Setup

E-0436 supplies the enemy sheet template. The Codex image tool draws one source per job. The design tables live in `docs/design/enemy-art.md` and `docs/design/location-coverage.md`. Run `node tools/check-enemy-concepts.mjs` and `node tools/check-location-concepts.mjs` to check their coverage and variety. Each installation checks real cuts and game paths. Luna reviews grouped images and flagged cuts.

## Production checkpoint

At the first subscription reset, 1,125 of 2,032 enemy sources and 1,363 of 2,380 location sources had passed. The game used 618 new enemy sets and 300 sites. Folder 1 served a new normal sprite, boss splash and location room from the running game at commit `523b5130a`. The checked files are also published into the shared art directories used by the other local clones. An HTTP 429 provided the next drawing time of 2026-12-03 13:41:59 UTC.

## Resumed production

At 2026-12-03 15:32:21 UTC, 2,895 of 4,412 sources had passed. The game registry and runtime paths verify 810 new sets (560 boss, 215 normal and 35 elite), in addition to the 208 preserved normals. 560 boss splashes are on disk. Enemy sources are at 1,373/2,032 and LOCATION sources are at 1,522/2,380. 84 new or restored sites have installed cuts, and 310 sites are active. 231 new sets have ten-frame Luna effects reads. 579 use the game's alpha-based effects fallback.

All 560 boss sets and splashes passed the rank gate. The 800-set review traced suspected Vampire and Slime artifacts to the original weapon, companion or face crops. A separate Slimes Sniper check found two actual four-pixel divider strips. The repaired set passed all nine dividers and ten cells, and all eleven installed WebPs matched staging. The Slimes Rogue elite remains on its provider moderation hold. For rooms with plausible sky openings, the remaining LOCATION lanes request real alpha with the authored prompt unchanged. The opaque mode remains in use for fully enclosed rooms.

Continue the eligible elite and normal rows and Orc Horde. A founder enters the shared release after all ten sites pass the installed-cut review. Preserve the Slimes Rogue elite hold.

## World map

The designer requested the same procedure as the shipped map and allowed the synchronous API. E-0408's selected v6 prompt (566 words) and one 3072×2048 high-quality edit produced [the final-size painting](world-360-native.jpg) in 93 seconds for $0.11158. The [layout](layout-360.json), [reference](layout-360.png), [prompt](prompt-v6-360.txt), [request](request.json), [usage](cost.json), and [pixel checks](art-verification.json) are retained here. The reference includes all 360 sites and nine homes. Original sea, land and home geometry comes from E-0408.

From this folder run `node prepare.mjs inputs`, `node port/v5/scripts/port-worldmap.mjs`, `node prepare.mjs layout`, then `python3 -I draw-reference.py` to rebuild the reference. `python3 -I finish-map.py --input raw/paint-360-high-v6-3072x2048.png --output-dir raw` checks native size and opacity, encodes the game JPEG at the shipped settings and overlays the geometry.

Luna passed the final JPEG. It found clear major regions and settlement-like landmarks at all nine marked homes. The smaller western and southern landmarks were harder to distinguish on the contact sheet. The underlying painting has no visible labels, grid or red circles. Between the 300-site playtest and the final port, 61 centers move and 46 cross a painted tile boundary. Install the JPEG with the 360-site port after comparing its territory geometry with the saved layout.

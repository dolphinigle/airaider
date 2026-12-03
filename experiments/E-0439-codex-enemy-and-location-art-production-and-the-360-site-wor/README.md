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

At 2026-12-03 17:00:43 UTC, 3,206 of 4,412 sources had passed. The game registry and runtime paths verify 977 new sets (560 boss, 294 normal and 123 elite), in addition to the 208 preserved normals. 560 boss splashes are on disk. Enemy sources are at 1,540/2,032 and LOCATION sources are at 1,666/2,380. 92 new or restored sites have installed cuts, and 320 sites are active. 428 new sets have ten-frame Luna effects reads. 549 use the game's alpha-based effects fallback.

Orc Horde added ten sites and ten territories, bringing the map to 320 sites and nine homes. All 350 published PNGs verified. Luna confirmed the repaired Hanging Drum Altar retains its drum, stained glass and solid floor, with real sky visible in a side arch. The 950-set sample traced portrait-edge marks to gear in the original idle. A focused source-grid check also confirmed ten intact poses on the low-divider Eldritch Animal Master sheet. Typecheck and 33 stage, quest and map tests passed.

Continue Southern Isles locations and the remaining eligible normal and elite rows. Preserve the Slimes Rogue elite hold. Arm the native JPEG only at the 360-site geometry check.


## Production checks

- The boss inventory passed at 560 sheets, 560 native splashes and 560 registered sets before Sol switched the three lanes to elite. Each new sprite prompt included the E-0437 ink line. The 208 preserved normals matched the original registry and all 2,288 shared WebPs and 208 effects reads verified.
- Northern Jarldom added ten sites and ten territories after all 180 sources and 350 game PNGs passed. Nineteen room repairs removed painted sky placeholders, restored the walking floor, or finished a closed window. The original sources and prompts remain in the run. For subsequent rooms with plausible sky openings, the image tool requests real alpha with the authored prompt verbatim. Fully enclosed rooms use opaque mode.
- Native-scale checks caught detached divider strips in the Slimes Sniper elite and a hammer-centered Ghosts Heavyweight elite portrait. The corrected cuts passed Luna. The Insects Balanced Fighter elite idle retained nine clear rows beneath both feet in its native canvas. A tight contact-sheet thumbnail had hidden the margin.
- Enemy installs, location publication and shared-store snapshots use the same lock. Complete founders publish with the runtime port. All four local clones resolved the sampled boss splash and Northern room to the same canonical files. Linking 2,733 byte-identical historical source copies recovered 6.58 GiB.

## World map

The designer requested the same procedure as the shipped map and allowed the synchronous API. E-0408's selected v6 prompt (566 words) and one 3072×2048 high-quality edit produced [the final-size painting](world-360-native.jpg) in 93 seconds for $0.11158. The [layout](layout-360.json), [reference](layout-360.png), [prompt](prompt-v6-360.txt), [request](request.json), [usage](cost.json), and [pixel checks](art-verification.json) are retained here. The reference includes all 360 sites and nine homes. Original sea, land and home geometry comes from E-0408.

From this folder run `node prepare.mjs inputs`, `node port/v5/scripts/port-worldmap.mjs`, `node prepare.mjs layout`, then `python3 -I draw-reference.py` to rebuild the reference. `python3 -I finish-map.py --input raw/paint-360-high-v6-3072x2048.png --output-dir raw` checks native size and opacity, encodes the game JPEG at the shipped settings and overlays the geometry.

Luna passed the final JPEG. It found clear major regions and settlement-like landmarks at all nine marked homes. The smaller western and southern landmarks were harder to distinguish on the contact sheet. The underlying painting has no visible labels, grid or red circles. Between the 300-site playtest and the final port, 61 centers move and 46 cross a painted tile boundary. Install the JPEG with the 360-site port after comparing its territory geometry with the saved layout.

# Combined height, effects and quality procedure

A first-attempt review still makes one Luna-medium subscription call after the native and export checks. The clean game strip and native idle ruler remain the first two inputs. Two labelled grids cover the regular effects cells. Image 5 isolates the wide attack, using the visible attack pixels to bound its horizontal field and padding by the existing 2% point-check scale. Its top, ground and native height remain in view. A standing-scale case gets the same anatomy ruler as Image 6.

In the new `cropped-attack-v1` receipt, code saves the exact crop and full game dimensions. It maps attack coordinates back to the original canvas before applying the existing point, required primary item and visual gates. The compact prompt omits glow-circle measurements and swing-midpoint estimates because code derives glow circles from item geometry and alpha and can derive an arc pivot. The response reader accepts one complete JSON object with an optional trailing brace or Markdown fence. Incomplete fields, malformed coordinates and actual visual defects still hold.

A splash export capped at alpha 254 is eligible for a proven derivation before its first read. The cutter replays the exact left crop against the unchanged native PNG and matches the entire pre-derivation WebP raster. Only alpha 254 becomes 255. The decoded RGB and every other alpha value match, all other exports retain their hashes, and the original PNG and original WebP remain available. This also handles a full PNG with alpha 255 confined to the portrait column. The proof and retained WebP are bound into the new combined receipt.

| Full prompt | Before | Updated |
| --- | ---: | ---: |
| Merc with native height | 1,471 | 1,221 |
| Merc with standing-scale anatomy | 1,617 | 1,367 |
| Thrall with native height | 1,515 | 1,265 |
| Thrall with standing-scale anatomy | 1,617 | 1,367 |

The ten-word system prompt is identical. Run `python3 combined-review-preflight.py raw/combined-review-NEXT` to recapture every variant and check exact board hashes, the original receipts, representative invalid geometry and the four alpha cases. The recorded run is raw/combined-review-v5. Its manifest SHA-256 is `d76859d12c3f7b982dff15b5e0b1c2fc98a7a9fbd553bbee4aefe15477ee1382`. It reproduced the four prior prompts byte for byte, replayed a complete legacy pass without another call, and exercised one simulated combined read through the new coordinates, exact receipt reuse and thrall delivery verification. The four previously held crop fixtures derived 28, 3, 5 and 8 alpha pixels in isolated copies. The historical E-0497 standalone mock supplies old full-canvas coordinates to a fresh workdir and is specific to its frozen legacy procedure.

Freeze `v6/tools/merc-looks/alpha_export.py`, the existing E-0492 `recovery-webp.c` fallback and the shared review helpers in future queue captures. The preflight made zero provider calls. Its simulated reads establish geometric and receipt correctness. A representative new first-attempt pilot is still needed to measure Luna's accuracy on the new board.

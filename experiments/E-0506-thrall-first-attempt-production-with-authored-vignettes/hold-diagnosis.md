# Why the vignette run holds sprite pairs

Read-only receipt audit. Count each completed look once, taking the final outcome across E-0505 V1, fair V2 and E-0506 V2. Exclude in-flight work and old trials. At 00:42 WIB the original snapshot had 35 passes and 88 holds. At 01:00 WIB the sample had 40 passes and 98 holds from 138 complete pairs. The detailed latter ledger is raw/hold-diagnosis-1800-utc.json, SHA-256 `77af4004802bfc3afa839eccd8d5ac8a9924ee5007bdd4a4d3c1d2e4e5ccfbef`.

| First recorded hold | 00:42 | 01:00 merc | 01:00 thrall | 01:00 total |
| --- | ---: | ---: | ---: | ---: |
| Native layout, crop or delivery alpha | 43 | 37 | 13 | 50 |
| Wide-attack coordinate validation | 27 | 15 | 14 | 29 |
| Visual/relative-scale review | 12 | 8 | 5 | 13 |
| Invalid answer, schema or missing measurements | 6 | 4 | 2 | 6 |
| **Held** | **88** | **64** | **34** | **98** |

The 50 pre-vision holds include 36 sprite-frame contacts, 12 outer cyan guides, seven splash/face-separator edge contacts, four alpha-ceiling checks and eight standing-size coflags. A pair can have several flags. The sheets account for most concrete source layout problems. The standalone visual/scale holds involve wrong kit, outfit, silhouette, repeated movement, missing restraints or measurements outside the 90–110% standing-size band. The earlier E-0499 cohort also had 39 sprite holds for 14 published looks, and E-0497 passed two of eight fresh pairs. Only seven of the 98 latest holds specifically flag a splash edge.

The wide-attack check converts Luna's numbered grid to the 1280 × 512 sprite and tests body and primary-strike points against the alpha mask. Code replay found 27 invalid or missing primary items and nine body-point fallbacks among the 29 cases, with seven overlapping. The stored screen first reports the body error or the item error. The visual booleans were all true in 22 cases and also flagged a defect in seven. For `catkin-woman/single-weapon-3`, the reported sword grip lands on the sprite, but the tip is at x1165 and the visible sprite ends at x717. For `westerner-woman/thrall-smithing-2`, the head, chest and ground validate while the reported hammer grip is at x947 and the sprite ends at x607. Those large misses suggest poorly located annotations and cannot be repaired by a small coordinate tolerance. Their saved evidence includes sprite-read.json, u-attack.webp and sprite-review.log.

The four splash alpha cases have complete source PNGs with alpha to 255 in the portrait panel. The exact left mask already tops at 254, with only 28, 3, 5 and 8 pixels at that value. The WebPs preserve those counts. E-0492's ceiling derivation currently requires the entire PNG to top at 254. A crop-scoped proof could distinguish these slight alpha issues while preserving the exact source and every RGB value.

The six read-data outcomes include three malformed JSON reports, two malformed tuples and one error-only response that cited missing cuffs and ruler evidence. In-memory removal of one trailing brace from each of two reports still left invalid primary attack anchors in both, plus failed motion/restraint checks in one. Recover only geometry or alpha that can be proven on the existing bytes. Keep genuine clipping and visual failures held. For later first attempts, a clearer wide-attack coordinate view within the single combined read is the largest review-side test candidate. This audit used existing files and made zero provider calls.

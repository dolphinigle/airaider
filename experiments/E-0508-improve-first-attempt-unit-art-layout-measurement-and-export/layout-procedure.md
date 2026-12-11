# Source layout and cut procedure

The frozen E-0506 cohort had 36 pairs with sprite-frame contacts and 12 with outer cyan guides after the existing conservative cleanup. The sprite contact report most often marked the left edge of Hurt (10) and Wind-up (7). Every unresolved outer guide involved the bottom edge. In ten of those sheets a near-full-width bottom stroke was partly erased, with segments near foreground retained. The original prompt and reference both put ground support directly on the crop edge. All 14 reference figures reached the final pixel of their cell. That left the generator no space for flexible foot placement and brought cyan and real ink together. The other two outer-guide holds had different, unproven cyan structures. The seven splash edge holds were lateral, three at the canvas side and four at the separator. Native alpha on those sides reached 75–252. Those touches were retained as defects.

`audit-native-snapshot.py` reproduces the edge distributions from the frozen records. The exact audit output is `raw/native-layout-audit.json`, SHA-256 `9fb06218d2ca393586ef8342263d59cdf8388df77b3a40046dfbe591fe992cee`.

The prior E-0429 tests favor reference figures and full-length interior separators. Bare grids led to much larger figures. Ground cues and the wide attack's reach marker improved gross placement. E-0462 found that opaque magenta plus the established ink and effects instructions delivered clean edges. The inset candidate keeps those successful inputs. Its first line separates reference geometry from character identity and keeps named pose props inside their own cells. Placement allows a compact backswing and an inward angle for long gear without changing the authored action. One body scale applies to all poses. Authoring, restraints, scenery and sprite motions keep their exact fields.

The two preparers accept `LOOK_ID WORK_DIR --inset-layout`. Fresh inputs bind `_offlineArtLayout: "inset-layout-v1"` and the same 1280 × 1008 opaque PNG. In that template the approved figures are at 94% of their former size at one common scale. Idle is 239 px tall, compared with 254 px before. The unchanged separators keep the three 332 px rows. A 20 px magenta gap below the stand-ins shows the intended floor position and keeps the canvas perimeter plain apart from separator ends. The cutter still registers the drawn lines and derives delivered ground from the occupied pixels. It permits only proven registered fringe, and the revision additionally holds art that reaches the bottom crop edge. Legacy preparations keep the original prompt, template and floor rule.

Splash rendering remains one transparent image with one vertical separator. The revised prompt leaves a fully transparent margin about 3% of the splash width on each side, including beside the divider. A broad painted vignette fills the interior and tapers inside that margin. Compact settings remain compact. Four unframed portraits occupy four fifths of the face-column width, with transparent gaps and no scenery. The numeric settings (94%, 20 px, 3%, and four fifths) are experimental choices for the offline shared-look pipeline. The existing splash edge gate and game canvas dimensions stay in force.

## Offline checks

- `build-inset-template.py --check` reproduced `v6/tools/merc-looks/t-inset-mag.png`. SHA-256 `88a66868fd368a8186fe852f0807bfffc50a858d2c43ffa956074d3e5e84f64a`. Its cyan pixels match the old template exactly.
- `check-native-layout.py` cut all 14 clean frames after nearest-neighbor resizing the fixture to 1413 × 1113, one of the native provider sizes in the old cohort. The 20 px reference gap landed at 22–23 native px. The exact WebP ground stayed on row 501 within one pixel. A genuine side or bottom contact, ambiguous cyan, and an alpha-200 splash edge still hold. No provider call was made.
- E-0450's `check-outer-guides.py` passed synthetic guide cases on all four sides and archived E-0448 replays. Opaque gear and ambiguous cyan were preserved.
- `npm run -s typecheck` passed in v5 under the shared heavy-check lock.
- `render-layout.mts layout-v1 <E-0501 render-v6 index path>` rendered and hashed both full prompt arms for all 5,258 rows reviewed in E-0501. All legacy concept, spec, splash and sheet hashes match. The revised spec differs only by its layout marker. Both sprite arms have identical final Ink and paint, Effects and Background lines. The extra internal grounding and staging directions were written into shorter layout instructions. New full prompt files and exact word counts are at `raw/layout-v1/`. Index SHA-256 `e99a63b33e3d161a6ef4b79e16b7f064fd1d9414087551668ba8cb1adf6c4a1b`.

| Catalog | Role | Legacy words | Inset words |
| --- | --- | ---: | ---: |
| Merc (3,745) | Splash | 660–807 | 641–789 |
| Merc (3,745) | Sheet | 1,287–1,471 | 1,171–1,355 |
| Thrall (1,513) | Splash | 691–879 | 672–861 |
| Thrall (1,513) | Sheet | 1,204–1,865 | 1,088–1,749 |

| Fresh pilot look | Splash words | Sheet words |
| --- | ---: | ---: |
| Merc elf-woman/polearm-4 | 702 → 684 | 1,359 → 1,243 |
| Merc orc-man/weapon-and-shield-4 | 699 → 681 | 1,368 → 1,252 |
| Merc wolfkin-woman/unarmed-4 | 709 → 690 | 1,346 → 1,230 |
| Merc catkin-man/lightning-magic-4 | 720 → 702 | 1,421 → 1,305 |
| Thrall orc-man/thrall-artistry-2 | 745 → 727 | 1,322 → 1,206 |
| Thrall dragonkin-woman/thrall-mining-2 | 782 → 763 | 1,353 → 1,237 |
| Thrall catkin-woman/thrall-cooking-3 | 782 → 764 | 1,380 → 1,264 |
| Thrall westerner-man/thrall-melee-2 | 741 → 723 | 1,233 → 1,117 |

These offline checks establish input compatibility and demonstrate the new source geometry reaches the existing game canvas. First-attempt yield still needs the independent prompt read and native pilot outcomes.

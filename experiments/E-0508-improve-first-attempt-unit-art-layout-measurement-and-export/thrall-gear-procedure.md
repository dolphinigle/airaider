# Thrall gear prompt follow-up

The first pilot delivered all eight source pairs through native layout and wide-attack coordinate checks. Three mercs have unambiguous passing receipts. The fourth merc, `orc-man/weapon-and-shield-4`, returned all positive booleans alongside a note that Idle and Work lacked distinct paired motion. Its archived receipt is contradictory. The four thralls were held. This pass uses saved source prompts, canonical specs, geometry reports and the existing combined read only.

| Thrall | What the saved read found |
| --- | --- |
| `catkin-woman/thrall-cooking-3` | The pastry stamp and work clothes read. The reviewer saw neither the tan rawhide collar nor the separate dull iron wrist manacles and set `restraint: false`. The sheet already repeated “Collar and separate wrist manacles” in all 14 cells. |
| `dragonkin-woman/thrall-mining-2` | The ore sieve read. The unlinked tan rawhide cuffs did not, and the tied shirt and knee-length wool skirt over shorts differed from the spec. `restraint` and `outfit` were false. The frozen selection blurb calls this a collar. The authoritative concept specifies light rawhide wrist cuffs. The captured blurb remains part of the original receipt. |
| `orc-man/thrall-artistry-2` | The spec is unbound and calls for both a stubby brush and a small glazed bowl in Work A/B. The read set `kit: false` and returned no note. The receipt leaves the particular failed component unresolved. |
| `westerner-man/thrall-melee-2` | The reviewer saw the carving hook and no obvious restraint while marking the restraint field true. Serious measured 112.7% of Idle in code. The saved anatomy read left one ratio at 112.2%, outside the 90–110% band, and the set was held. |

In the old prompts, the outfit and worn pieces sat at the end of a long subject line. The sheet explicitly asked the model to copy outfit and gear from the splash, even if that image omitted them. The combined read examined sprites, so it cannot establish whether the omissions started in the splash or during the sheet draw. Repeating generic part names failed to prevent omission in the middle-restraint case. Those repetitions did not include the authored materials or placement.

The prospective `--inset-thrall-gear` profile moves the existing full outfit, restraint phrase, and work kit into three named lines near the beginning of both calls. The full-body splash emphasizes the visible kit and worn pieces. The sheet takes face, skin or fur, build and colors from the splash. The written fields govern outfit, kit and restraints for every frame, with the working tools explicitly visible in Work A/B. Unbound, light and middle rows use that single source instruction. The 242 heavy rows also retain every per-cell restraint phrase from D-0913 exactly. The sprite clothing line reuses the existing splash-only tailoring exclusion. The same physical gear, movement, wardrobe, adult rules, vignettes, magenta template and sprite style apply to both profiles. The canonical concept and spec are preserved except for the new prompt marker.

The source prompt review caught a late legacy line that still told the model to copy the splash outfit. The final profile applies the written outfit and restraints throughout, preserving the worn edges and reserving new tears for Hurt. That replacement cuts 12 words from every candidate sheet. The splash prompts and all prepared concepts and specs match the prior revision.

## Offline evidence

- `render-layout.mts layout-v3 <E-0501 render-v6 index path>` reproduced 5,258 legacy pairs and the entire earlier inset index byte-for-byte.
- `render-thrall-gear.mts thrall-gear-v3` rendered all 1,513 fresh thrall pairs. It checked the old inset hashes, one added spec marker, all 14 role lines, exact heavy role-line parity, the written outfit and Hurt rule, and the unchanged final sprite ink, effects and magenta instructions. The full prompt arms and per-look word counts are under `raw/thrall-gear-v3/`. Index SHA-256 `c8099474e205cc57c45d1536fcaa50099787432bf7bb33e9bb44e2f500680ae5`. The three CLI preparations reproduced those exact new prompt files.
- The standard CLI prepared the three prospective thrall IDs with `prepared.json.renderer: "thrall-gear-v1"`, `_offlineThrallPrompt: "thrall-gear-v1"`, and `_offlineArtLayout: "inset-layout-v1"`. The template SHA-256 remains `88a66868fd368a8186fe852f0807bfffc50a858d2c43ffa956074d3e5e84f64a`.
- v5 typecheck passed under the shared heavy-check lock.

| Weight | Rows | Splash words, inset → gear | Sheet words, inset → gear |
| --- | ---: | ---: | ---: |
| None | 425 | 672–796 → 661–781 | 1,088–1,242 → 1,052–1,206 |
| Light | 470 | 691–823 → 688–816 | 1,114–1,273 → 1,071–1,230 |
| Middle | 376 | 706–844 → 703–837 | 1,175–1,318 → 1,090–1,233 |
| Heavy | 242 | 713–861 → 710–854 | 1,191–1,749 → 1,176–1,730 |

| Fresh follow-up case | Splash words | Sheet words |
| --- | ---: | ---: |
| `dragonkin-man/thrall-doctor-2` (unbound) | 766 → 751 | 1,214 → 1,174 |
| `westerner-man/thrall-cooking-2` (light) | 716 → 713 | 1,177 → 1,134 |
| `catkin-woman/thrall-mining-3` (middle) | 731 → 728 | 1,232 → 1,147 |

The fresh cases test explicit kit and worn-gear rendering. The old held sets retain their original outputs and review evidence. Acceptance still depends on paired motion, exact kit and outfit, visible authored restraints, and anatomy in the existing size band.

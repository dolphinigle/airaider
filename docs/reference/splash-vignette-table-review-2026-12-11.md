# Shared splash table review (2026-12-11)

Independent Sol text review for E-0501, after merging the other live session's separate ArtSpec.vignette field. The designer accepted the E-0502 pictures and asked for larger settings and separate pose/vignette columns. This review checks the authored tables and rendering contract; it generated no images or vision calls.

**PASS.** All 6,410 rows have nonblank separate pose and vignette fields: 4,520 merc and 1,890 thrall concepts. There are 4,821 broad painted settings and 1,589 compact settings. Every one of 882 merc groups and 378 thrall groups has at least two settings. All CSV and semantic-diff rows match the canonical values. The reviewer read 32 revised and 14 retained pose/setting pairs across work, combat and quieter moments. Early tool, animal-motion and backdrop-variety issues were corrected; the fencing hall retains its window, bench and practice peg, and the forge retains hearth, anvil and sword rack.

The reviewer verified all 5,258 complete final prompt pairs and their recorded hashes in E-0501/raw/render-v5/index.json. The setting occurs in the dedicated Vignette line and not in sprite prompts. 1,309 renderable rows use compact framing and 3,949 use broader framing. Every sheet hash matches the prior render. The live writer chooses work, attack or quiet poses and writes vignette separately; the sprite-only writer excludes it. An older look without the field infers a broad setting. The independent live 74-file capture is preserved in E-0501/raw/independent-final-review-v1.

Preservation checks covered all 426 frozen E-0492 runtime paths, 38 stock-media files in the E-0497 pilot plan, E-0499's recorded terminal receipt and stop marker, and all 10 frozen E-0502 inputs plus both native image hashes. Mappings, identity, equipment, clothing, restraint and sprite-pose fields remain fixed. The two E-0502 fade holds remain in their original receipts, alongside the measured alpha disagreement and the designer's acceptance. Broader/larger vignette framing has no new image trial beyond those accepted samples.

| Evidence | SHA-256 |
| --- | --- |
| Merc catalog | 11dd96a5fa0e670d4c63338d2586d6528b2a40c50c9b86bb83d9fdae9156829e |
| Thrall catalog | cb1094ff6df77dbf6662fee03bb495d2f80a39c50d5fd7864a27ba7d7a52c52e |
| Full CSV | 9e1398bd75c4f870a65825f1c5d9eb9ca8d0792e67911fad505fc04c7808a1c4 |
| Final render index | 6ac367467ba6007b487be7bed397b6d8563ef933d902d2c173c0446549c6ae7a |
| Semantic diff | ae729810af8262e1e76f8760aaba6072803a712e6de0d69dd615da4dc744dd38 |

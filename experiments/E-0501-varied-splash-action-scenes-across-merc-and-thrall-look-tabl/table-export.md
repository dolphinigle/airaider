# Full splash concept export

The [CSV](raw/splash-concepts.csv) has 6,410 records. Open it in a spreadsheet to read the splash pose and vignette columns side by side. The export also gives each concept's race, gender, top skill, style where applicable, and retained-art status. In the catalog JSON, merc pose text is in action and thrall pose text is in splash. Both store the scenery in vignette.

| Catalog cohort | Painted fragment | Small vignette | Total |
| --- | ---: | ---: | ---: |
| Merc work skill | 1,131 | 399 | 1,530 |
| Merc fighting style | 1,915 | 571 | 2,486 |
| Archived merc combat | 385 | 119 | 504 |
| Thrall | 1,390 | 500 | 1,890 |
| **Total** | **4,821** | **1,589** | **6,410** |

Painted fragments reach almost to the edges of the splash and fade to a narrow transparent rim. The smith scenes show an anvil, a rack of hanging swords and, in the larger scene, a red hearth. The fencing-hall scene shows a cut ribbon falling by the practice peg, a tall window and jackets folded on a bench. Other scenes include quiet moments near a stable trough or in a reading recess. The same base pose stays on 5,817 rows. The 593 action changes cover 361 work poses and 232 combat poses.

Every vignette is a proposal. The [per-ID semantic diff](concept-diff.jsonl) records earlier pose text, revised fields and evidence for retained art. A separate proposal column on stock and designer-approved rows preserves their exact prior specs and sources. The per-ID comparison confirmed that table identities, wardrobe, equipment, complexion, restraints and sprite poses stayed fixed, and all mapping files match the pre-revision bytes. Every multi-look group has at least two distinct settings. If a group draws the same vignette for all slots, its builder chooses an eligible pose without a new action and deals a compatible alternative.

## Reproduce the export

From the repository root, with the E-0501 raw link and its baseline snapshots present:

```sh
python3 experiments/E-0501-*/audit-scenes.py
node v6/tools/merc-looks/build-splashes.mjs --check
node v6/tools/thrall-looks/build-table.mjs --check
```

The script generates the CSV with the current local and origin published-art evidence. The [audit](audit.json) records the registry commit, CSV and source hashes, coverage and grouping. Merc JSON formatting is one look per line. Merc and thrall catalogs are 9,438,473 and 9,730,999 bytes.

The [render index](raw/render-v5/index.json) contains concept, resolved spec and prompt hashes plus word counts for 5,258 complete prompt pairs from renderable rows. Merc splash prompts are 660–807 words and their sheets 1,287–1,471. Thrall splash prompts are 691–879 words and their sheets 1,204–1,865. Each sheet is byte-identical to its pre-revision look rendered through the same current preparer. The full comparison also checks that every authored vignette lands on its own splash prompt line and that small and broad rows get the matching framing. To recapture, run the render script with a fresh version name:

```sh
v5/node_modules/.bin/tsx experiments/E-0501-*/render-scenes.mts render-v7
```

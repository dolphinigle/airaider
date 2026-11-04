# Example-free ticket wording comparison

All candidates ran as full structured quest-card calls, with every concrete output example removed. Four engine-dealt quest contexts, each with a controlled recruit/captive/material/relic list. One call per context/variant; no rerolls, rewrite passes or AI judges. Codex Luna low via subscription.

| Variant | Instruction approach | Manual read |
|---|---|---|
| A | How each person/item turns up; identity comes with reveal | Mostly named trades and item identities. |
| B | Circumstances of finding/meeting/capture; still unidentified | Useful discovery fragments in Humanoid/Unknown contexts, but trades and item descriptions persisted elsewhere. |
| C | Place/circumstances; labels on unopened tickets; descriptions later | Still named scouts, ferrymen, materials and relic types. Longer clarification did not help. |
| D | Discovery notes; report circumstances only; people/contents later | More location/scene language, but some trades/item identities and some empty scenery. |
| **E** | **Text after the unopened ticket’s kind label; how/where encountered; find itself revealed later** | **Selected direction: all 16 lines leave the find’s identity unspecified, tied to the quest. Mostly natural location fragments.** |

E’s exact field instruction is in prompts/*-E.json. The kind list is input data, not examples. No required opening verbs, noun exclusion list or sentence template.

Actual E outputs (all unedited):

| Context | Recruit | Captive | Material | Relic |
|---|---|---|---|---|
| Humanoid / border fort | In a bandit tent | In a raider cage | Under the fort steps | In the Hag's silk chest |
| Undead / river ford | Under a drowned ferryman’s cloak | Tied to a stake in the reeds | Buried beneath the ford stones | Clutched in the bishop’s dead hand |
| Beast / ash woods | At a beast den | Under a mushroom bed | In the ash-choked stream | Beneath Saint’s altar |
| Unknown / ash woods | Beside a lantern in the nest | Caged beneath the burned roots | Tangled in the nest ash | Buried under the oldest stump |

Some locations are thin or odd (“Under a mushroom bed” for a captive). This is a small direction-finding lab, not a broad reliability or creativity guarantee. The unrolled find’s own profession/species/material/relic type is left open; scene props may still be named.

All 20 replies pass current engine field validation (80 drop strings). A/B each have a ten-word line despite “under ten”; C/D/E stay below ten, E max seven. No semantic filters were added. Transport usage: 160,664 reported input tokens and 2,390 output tokens across 20 subscription calls; Codex CLI overhead is included. No API-key calls.

Runtime remains unchanged pending designer review. If applying E, replace the old drop field definition rather than stacking rules. This lab also removes unrelated quest voice/foe output examples to satisfy the example-free condition; any retained/restored examples in runtime would be a different prompt and need its own verification.

## Designer review supersedes initial selection

The designer rejected E as irrelevant to the quest. The table’s initial “selected direction” judgment only established identity withholding and setting compatibility, not a meaningful narrative connection to the quest. E is not approved for runtime.

---
id: D-1172
title: A Type the Material leans to is free at the Forge
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-29
decided-by: designer      # D-1103 point 684
supersedes: []
amends: [D-1096]
superseded-by:
evidence: []
sources: []
---

**Ordering a Type the Material leans to cuts nothing;** any other Type cuts the value 10% (P.relic.pickCut), as before (relics.md section 2). The designer had found every Type at −10% and asked whether the Type leans were missing; they were not, the rule cut every Type.

Where: `roster/forge.ts` `typePicks` (0 on a Type lean, else 1), read by `forgePreview` (and so the strike), the relic request's near Materials (`contracts/broker.ts` `relicNear`) and the auto-player (`cli/policy.ts`). The Forge screen shows "0% Value" in green for a lean Type and "· no cut" on its Type tile; the text UI says the same. The paper keeps one cut on its anchor relic (it is forged to its slot's Type, which a lean rarely names), noted in derive.mjs.

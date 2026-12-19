---
id: E-0581
title: Image prompt audit across the three game styles
date: 2026-12-19
status: done
type: research
question: Where do image prompts mix reusable rendering with scene, reference or delivery instructions?
verdict: All 5303 new offline sheets now share the quiet idle. The table pilot still imports hand-inked art. Proposal below.
decisions: [D-1103]
commit: 6f6ddab20
---

## Question

D-1103 pt 1797 asks for an audit of all three styles before any further changes. Which problems can affect the next draw, and which belong to historical examples only?

## Setup

Use [OpenAI’s Image prompting guide](https://developers.openai.com/api/docs/guides/image-prompting), especially prompting fundamentals for GPT Image 2.5 and 2.6, edit constraints, reference roles and transparency. [Art §2](../../docs/design/art.md#before-changing-or-testing-a-style) records the method. The three finishes, reference limits, ink, background order and geometry are game decisions. The guide gives no universal word limit.

Review by image family, including prompt sources with no live renderer. Count historical wording separately from freshly assembled prompts. No paid, generation or vision calls. From the repo root after pt 1797, run

```sh
python3 experiments/E-0579-*/build.py
python3 experiments/E-0581-*/audit.py
v5/node_modules/.bin/tsx experiments/E-0581-*/sheets.mts
v5/node_modules/.bin/tsx experiments/E-0557-*/check.mts
```

## Result

- [audit.py](audit.py) scanned 1,827 tracked text snapshots under experiment `prompts/` directories in 48 experiments, excluding two text AI tests. 917 contain “flat color blocks”, 595 “style reference”, 111 “hand-inked” and six “one flat cut-paper shadow”. These overlapping counts locate older wording. Some cues suit icons or were deliberate controls. The sweep covers that file pattern only. We also read the relevant templates and builders, including those outside those directories.
- [sheets.mts](sheets.mts) checked final offline prompts after all substitutions. All 3,790 merc and 1,513 thrall pairs contain Clean Cel B in the splash and Shaded Mini, one quiet Idle B and a final magenta line in the sheet. The merc renderer used to lift the forearm. Thralls rewrote all fourteen poses from the table and asked for distinct limb positions in every pair. Both now use the shared idle while retaining the authored action pairs and restraint cues. Stored looks and prepared jobs are unchanged.
- The event table pilot rendered 35 cards in a temporary copy. All 35 use the Clean Cel block. 23 explain every beastfolk type. Two animal-only cards retain “depth behind the figures”. The six saved E-0578 enemy splashes have Clean Cel, full opacity and no portrait panels. All 18 revised E-0579 sheet prompts agree outside the style line within each enemy, including the new Idle B.
- E-0557 checked the full offline splash finish. The game-side suite checked live prompts, template and splash ordering, native alpha, keyed sprites and stubbed redraws. These checks establish what the model receives. The compact wording and quieter loop still need a visual trial.

## Verdict

Keep the shared finishes. The clearest risk is starting a new draw from a generator that still embeds a previous style. Separate subject, layout and rendering first, then test any actual wording change independently.

## Next

**Proposals for the designer.** Only Shaded Mini, Idle B and the guide are settled in this pass. No historical jobs, review policies or installed art change.

| Family and source | What to keep | Proposed change |
|---|---|---|
| Live unit splash and four faces, `v5/src/unitart/prompts.ts` and `v5/server/unitart.ts` | Full left panel, native alpha on the right, named expressions, cyan splits, explicit API settings | Move the region and alpha instructions to one last layout block. The live text currently ends with Style. Keep the existing panel sizes and face crops. |
| Offline units, `v6/tools/merc-looks/event-finish.mjs`, E-0564 `unit_table.py lean` | Current offline finishing step replaces the old style with Clean Cel B | **First fix** the table pilot’s import of E-0559 `write2.G`, which still requests dense hatching. Read the shared style directly in new builders. Keep frozen replays intact. |
| Shared illustrations, `illustration-style.json` | Keep “richly detailed”, the full setting and location lighting | The lighting field contains the no-text rule. Move it to constraints. Keep eyes, hair and fur with characters, and keep props and depth with settings. Make this a field split preserving the chosen look. |
| Events including raids, fixed stories and Prestige, E-0553 `table_pics.py`, `art_pilot.py` and `prompts.py` | Card facts, cast, place, time, view and one shared style. Earlier E-0516, E-0534, E-0539 and E-0542 pictures are historical. | Mark the quoted title and story as context only. Give just the visible traits of each race present. Use the existing empty-scene depth variant where appropriate. Keep the opaque delivery instruction distinct. |
| Enemy and boss splashes and sheets, E-0578 and E-0579 | Square opaque source without faces, ten poses, template first and own splash second | Use the approved example to replace the old batch path before a new set. `tools/foe-art-prompts.mjs` and `foe-art-next.mjs` still use transparent sheets, a style strip and boss-only splash generation. |
| Merc and thrall sheets, live and offline | Fourteen poses, scale, planted feet, rightward attacks, kit and clothing continuity, distinct action pairs, magenta and no effects | Test combining repeated scale, outline and gear instructions. Offline totals are 1,090–1,274 words per merc sheet and 982–1,635 per thrall sheet. Cut repetition only where it survives the loop comparison. Keep the D-1266 review policy and frozen historical checks separate. |
| Pose repairs, E-0450 `draw-repair.py` | The anchor provides pose scale, the splash confirms identity | Before reuse, replace the parser for the obsolete `const INK` with a shared ink field. State the exact edit, size and preserved features. The old parser cannot find that literal in current source. |
| Quest rooms, hold interiors, entrances, corridors, stairs, decorations and seasonal panorama, E-0398, E-0428, E-0430, E-0434, E-0568 | Floor line, tier landmarks, layer boundaries, windows, gaps and seams | Replace old film brushwork, fixed cheerful lighting and room style references with Clean Cel subject to place and hour. Keep separate masks and transparent cut-outs where the game composites the sky or foreground. |
| Quest curios, `tools/location-art-plan.mjs` and E-0398 `prompts3.mjs` | Same view, size and ground point on the two states. Native transparency. | Replace the old single-shadow finish and hero style strip. Apply Shaded Mini rendering to objects and people. Give only people the human proportion line. |
| World atlas, E-0408 and `world-map.artifact.html` | Stable terrain geometry, readable scale, separate pins | Use landscape Clean Cel. The old paint-over needs a layout input. Decide whether to allow a geometry-only input for this job under the text-only rule, or composite terrain to the layout in code. |
| Goods, skills, traits, attributes, relics and backgrounds, E-0198, E-0212, E-0214, E-0384, E-0415–17, E-0541, E-0546 | One clear symbol at button size, dark silhouette, transparent gaps | Use one editable icon line. Let each sheet describe its subjects, grid, reading order and background. The attribute family shares the icon spec. |
| Production and recipe tiles, chibis and building tiers, E-0441, E-0463, E-0466, E-0471, E-0476, E-0568 | Station or product, one distinctive building feature and visible tier differences | Use that same icon line. Move the number of panels and square fill into layout. Compare transparent symbols and full tiles at play size. Retire the old attached room as a style source. |
| Quest papers, crests, seals, faction marks and card decoration, E-0469 and art §8 | Blank readable centre, narrow decorated border, crest cut-outs and UI-drawn text | Share icon rendering. Specify border width and clear area per surface. Keep code-drawn banners, effects and frames in code. Prestige scene cards use illustrations and small emblems use icons. |

**First comparison after approval.** Re-render the same Blidger, a thrall, an animal-only card and a beastfolk event. Compare existing and proposed text before drawing. Keep subject and settings fixed per pair. Check the idle at game size and verify alpha and dividers separately. Evaluate room and icon choices in their scheduled reviews.

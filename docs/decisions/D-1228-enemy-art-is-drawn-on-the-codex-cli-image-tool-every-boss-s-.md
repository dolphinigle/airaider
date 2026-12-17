---
id: D-1228
title: Enemy art is drawn on the Codex CLI image tool: every boss's splash and sheet, the first 22 types redrawn on the v76 setup, the 13 new types' locations
status: accepted
date: 2026-12-02
decided-by: designer
supersedes: []
amends: [D-0581]
superseded-by:
evidence: [E-0435, E-0436]
sources: []
---

## Context

The image work ran on the OpenAI API: medium quality, paid per image, with full sets on Batch (D-0581).

- **E-0435:** the Codex CLI's built-in image tool, on the designer's ChatGPT Pro login, draws gpt-image-2 cut-outs with real alpha. It has no size, quality or model setting.
- **E-0436:** five bosses drawn there with our own prompts:
  - the tool got every prompt word for word;
  - the sheets fit the v76c template (9 of 9 lines matched, 49 of 50 frames clear);
  - the Pro weekly meter stayed at 0.0% after 14 images.
- **Watch:** a pale wash came back on 2 of 7 sheet draws, and every sheet carries an outline.

The art no longer has a per-image price. That makes the enemy work that waited on cost worth finishing (docs/design/enemy-art.md section 7):
- boss art (none drawn; D-1215 put bosses first);
- the first 22 types still on their E-0403 art (FT-063);
- the 13 new types' own LOCATIONs (D-1218's consequences).

## Decision

The designer, verbatim, after the E-0436 page: "ok looks good, i think its usable. lets do that. pls prepare doucment so i can handoff to codex, willb e resumed by codex. i think with this unlimitedc image generation we can finish the enemy work properly". Then: "yes codex will make them too. just make a doc so i can swtich over to codex."

1. **Route:** enemy art is drawn through the Codex CLI image tool on the ChatGPT login, with our prompts passed verbatim. The API and Batch are no longer used for it.
2. **Bosses:** every boss row gets a splash and a sheet drawn from that splash (E-0436's recipe): 352 rows in E-0403's tables and 208 in E-0432's. The game shows the boss's own sheet in fights and its splash in the boss intro.
3. **The first 22 types** are redrawn on the v76c setup the 13 new types use (FT-063's enemy part), 352 normal sheets.
4. **The 13 new types get their own LOCATIONs:** 10 each, 130 in all, on E-0398's system, with hosts as in E-0404.
5. **Mechanical failures redraw automatically:** the wash, a prompt not sent verbatim, a failed call or a refusal. Taste is not re-rolled (point 170): the corpse look stays an open point for the designer.

The build handover is docs/design/enemy-art.md section 0.

## Consequences

- enemy-art.md gets a section 0, the Codex run; its section 7's boss item becomes this run.
- FT-063's enemy part is taken by this run; mercs and thralls stay in FT-063.
- The 36th engine type, Unknown, has no table rows and is out of scope.
- The Pro plan's hidden image cap (codex issue #49214) is unmeasured. The run reads the meter as it goes and stops on a usage-limit error.
- D-0581's Batch rule no longer covers enemy art; other art types keep it until a run says otherwise.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).

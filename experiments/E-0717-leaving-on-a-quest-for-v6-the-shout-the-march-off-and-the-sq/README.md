---
id: E-0717
title: "Leaving on a quest, for v6: the shout, the march off, and the squad on the map"
date: 2026-12-28
status: done
type: lab
question: "What does the player see from the press on Send until the squad is on its way?"
verdict: "Three moments: the shout over the whole screen, the march out with SENT on the notice, the squad walking on the board's real map. Accepted (point 3324)."
decisions: [D-1103]
commit:
---

## Question

Wanted in D-1103 point 3308; the designer now: "next is leaving on a quest, should be simple yea. go ahead and concept art it". v5 plays it already (D-1117, point 182: "adds a LOT to the soul of the game"; D-1150: the walk on the map): the leader's shout, the battle cry, the march out, SENT, then the squad walks along the board's map. v6 keeps that order.

## Setup

Three whole-screen pictures, 1672 x 941, on Codex (`draw.sh`, $0), each an edit of an accepted screen: `shout` of `screens/quest-2-assignment.jpg`, `march` of `shout`, `map` of `screens/quest-1-selection.jpg` with the real world map in its panel (`plan.py`: places from `world-map.json`). Prompts in `prompts/`.

*Claude's choices:* the lists slide away and the scene fills the screen; the last in line looks back and waves; the walk is seen on the quest board's own map; the button under the sent notice says "Call Back" until the week ends (v5 lets the player change the squad until then).

## Result

### Round 1

Shown: https://claude.ai/artifact/P9Ayc9z2wXVKkkmANByJQL (slug `b34d2609-e086-4f33-b24c-598def283d6d`, `page.py`), three tabs.

- `shout-1`: first try. Sonnet: the same three people, whole, adult, nothing left of the lists.
- `march-2` (1: steps alike, nobody had left yet, the stamp tilted over the beasts).
- `board.png` is assembled by `board.py` from the accepted board, the real map and painted figures (`walkers`), as the repaint `map-1` lost landmarks, added two pins and had the leader walking last. The stamp is its own print, laid level on both notices by code.

## Verdict

Accepted (point 3324: "yeah looks fine."), "Call Back" too. Saved as `docs/img/concept-art/screens/quest-7` to `quest-9`; notes for v6 in [concept-art.md](../../docs/design/concept-art.md), "Leaving on a quest".

---
id: D-1056
title: "Quest drops derived from the Unknowns the rows need: recruits from the manpower row, from T2 D-0808's Materials; the rest of a slot gold; the materials a share of the spendable gold"
status: accepted
date: 2026-11-19
decided-by: claude
supersedes: []
amends: [D-1055]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

D-1055's confirming run collapsed. The Unknown drops (45% of the slots, about 0.8 a week at medium) took a T1 quest's surplus, so a T1 quest paid no gold. The drop shares were hand-set. The designer's rulings on drops say what kinds, not how many. D-0426 item 4, verbatim: "RELICS and MATERIALS should be RARE drops and hence exciting", "HIGH STAR TICKETS are rare and exciting", and quest drops are "mostly gold and goods". D-0808, verbatim: "material should be like, one every 2-4 weeks, not that rare. but should only start showing up once you build the Forge."

## Decision

The Unknowns a week are what the rows need, one quest a week (`balance-table.mjs --trace`).
- **T1:** recruits only (no Forge, no pens). That is the manpower the tier adds over its weeks, less the ladder's two recruit prizes (D-1028); the walkthrough staffs no Inn Recruiter. The result is 0.10 a week.
- **From T2:** the larger of the recruits ÷ the recruit kind's share and D-0808's Materials ÷ the material kind's share. Materials come one every `MATERIAL_WEEKS` (3, Claude's midpoint of "2-4") once the Forge and relic slots stand. There are no captives: the thrall company is optional, and its pens add the kind. The result is 0.83 a week.
- **Per drop slot:** a slot is an Unknown that often over the weekly quest's slots, × payF. The goods share stays the design's (0.25). The rest is gold: `quest.goldDropShare` by tier = 0.69 / 0.26 / 0.40 / 0.37 (engine: by the tier of the quest's level).
- **Materials** are a share of the spendable gold after the 1x part (engine and table), sized to the purchases' goods part, never "the rest": 0.54 / 0.88 / 0.59 / 0.53.
- **T1 gold, on paper:** the quest's gold plus the office's side incomes from Lv 2 cover two purchases' gold part a week from Lv 3. Lv 1-2 run on the opening (85 gold); the walkthrough's gold is 85 → 37 → 3 → 7 → 52 → 140.

## Consequences

- T1 price 0.6 wood + 13 gold; T2 1.9 + 38; T3 23.2 + 463; T4 182.5 + 3,649.
- The opening is 85 gold, 11.2 vegetables, 8.3 water, 8.1 wood.
- A T2 quest's Unknowns (D-0808's Materials) take about half its surplus, so T2's progress leans on the office. This is a note for the designer.

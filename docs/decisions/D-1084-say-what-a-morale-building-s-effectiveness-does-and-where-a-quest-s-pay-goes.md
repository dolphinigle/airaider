---
id: D-1084
title: "The screens say what a merc need building's Effectiveness raises (its staff's service) and where a quest's pay goes (gold, goods, build materials)"
status: accepted
date: 2026-11-20
decided-by: designer
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Decision

The designer, verbatim (2026-11-20): "what does morale building effectiveness does?", "ok so just wrong tooltip/explanation then", and "so i dont get quest reward. it says: "138 banked on the road", then only "36 after squad cha and traits". what is going on here", "i dont understand though, where did the gold go?"

1. A merc need building's Effectiveness raises read "+10% effectiveness to the staff's Food service" (was "+10% Food effectiveness", read as raising the goods items); its card says Effectiveness raises the staff's service, shared by every merc and thrall, and the goods give their own Morale.
2. A quest's pay is shown step by step (`Run.payParts`): banked on the road → after the squad's CHA and traits → less the part paid as goods (what the company ate last week, D-1049) → less the part paid as build materials (D-1054) → the gold. The tooltip blamed the whole gap on CHA and traits. Both UIs.

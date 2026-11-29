---
id: D-1177
title: A Merc loan pays the sent merc's own week
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-29
decided-by: designer      # D-1103 point 692
supersedes: []
amends: [D-1019, D-1035]
superseded-by:
evidence: []
sources: []
---

**A Merc loan pays the merc that goes:** its own week, W(its BASE level in the asked skill) x (1 + the row's target Effectiveness the offer was priced at), plus the surplus S as before. The offer's card shows the asked level's fee. Each candidate's face shows its own pay, with "+N" under it when its level is over the ask. Accepting sets the fee; cancelling takes the extra off. A faction loan's gold moves the same way. The skill XP stays a week of work's at the asked level.

The designer found that sending a merc above the ask earned nothing more. The docs (requests.md, D-1019, D-1035) priced the fee at the asked level only.

**On the paper:** neutral. The merc's week stands for what it would have made at home, and the surplus is S either way.

Where: `contracts/index.ts` (`loanOver`, `setOver`, the accept and cancel, the choice's label and preview), `types/contracts.ts` (`LoanOffer.target`, `over`), `web/screens/Contracts.tsx`; requests.md; test `contracts.test.ts`.

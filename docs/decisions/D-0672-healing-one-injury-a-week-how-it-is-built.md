---
id: D-0672
title: Healing one injury a week: how it is built
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0671 (the designer, verbatim: "i think it should heal one injury per week as long as the injury fee is paid. like in darkest dungeon"; then on the Doctor: "isnt doctor a morale staff like server in common room?") replaces the injury work model with a bed and a fee. How the engine does it is Claude's.

## Decision

- **The rule in the engine** (`heal()` in `v5/src/engine/base/week.ts`, step 3 of the week): each merc in a Patient slot heals its oldest injury when `healFee(m)` (D-0670: 15 + 8 × level, unchanged) is paid from gold; short of it the injury stays, the merc keeps the bed, "X's Y is ready to heal: N gold short (treatment F gold)". One injury a Patient a week, however many it carries. A merc with no injury left leaves the bed.
- **The Doctor has no part in healing**: the Infirmary's work serves Medicine as any need building's staff does; its toggles and tier mods keep their Medicine part.
- **Deleted**: `P.roster.healWpBase`, `healWpPerLevel`, `healPatientShare`, `healPerDoctorWp`, an injury's `wp` field, the report's "heals X n/m WP" line (now "in bed: X next, one a week"), and **the Visiting Surgeon event** (D-0406: its one effect was "the Infirmary heals ×2", heal work that no longer exists; `P.events.surgeonMult` and its banner, director weight and icon went with it). The ledger's Infirmary text now reads the new rule.
- **In the open**: the Infirmary's "How it adds up" box (`workDoes`, both UIs) says "A bed heals one injury a week for its fee. The Doctor serves Medicine."; each Patient's fee shows under its face and on the merc card (D-0670).
- **The auto-player** beds the injured fighters (and anyone with two injuries) whether or not a Doctor is placed (it used to bed only the badly hurt without a Doctor), and staffs the Doctor by its plain need-building priority (Medicine 60; the "someone is injured" bump to 93 and the staff-anyway-when-injured exception went). Its fee reserve is unchanged (the bedded Patients' fees).

## Consequences

- An injured fighter is benched one week an injury when the gold is there; the quest lines move, unbenched here (E-0251: the one balance pass at the end reads them); the fee is not tuned.
- The Visiting Surgeon is gone from the event pool; if the designer wants it back it needs a new effect (a design call).
- Design pages: quests.md, base.md, mercs.md, balance.md, events.md.

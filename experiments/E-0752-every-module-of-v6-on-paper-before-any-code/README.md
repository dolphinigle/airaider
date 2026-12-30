---
id: E-0752
title: Every module of v6 on paper before any code
date: 2026-12-30
status: done
type: research
question: Does every rule of the game have one place in the 25 modules, and what about the game is still undecided?
verdict: "yes: 25 modules on 24 pages, every name with one owner; the seven open questions answered (point 3863)"
decisions: []
commit:
---

## Question

The designer wants v6 planned further before any code (D-1103 point 3856). Each module of v6-foundations.md is written out on paper; what does not fit shows on paper instead of in code.

## Setup

Five fresh Opus readers, a group of modules each, with the template of [v6-modules](../../docs/design/v6-modules/README.md) and one brief ([brief.md](brief.md)). Sources: v6-rules.md, the design pages, D-1103, v5's code. Then one more reader holds all pages side by side: does what one asks for exist where it is asked, and does every line of v6-rules.md stand in exactly one page?

## Result

- **24 pages** (about 4,800 lines) and **[all-words.md](../../docs/design/v6-modules/all-words.md):** 463 commands, facts, raised numbers, effect and condition words, each with one owner, and the 45 steps of a week. A script found every name on its owner's page and on the pages that use it.
- **The five writers, who could not see each other's pages, disagreed in many places:** about 20 commands of the same name, the squad planned here and written there, conversions in two orders, facts nobody told. One editor mended them.
- **Coverage, read by another:** nearly every line of v6-rules.md stands on its page; seven slips, mended. More than 25 rules of v5 taken by chance: no miss.
- **Of 14 questions raised for the designer, half were already answered** in D-1103 or the design pages (found by grep before asking). Six are left.
- The worked examples are done by hand, not run.


**Every unmarked rule held against v5 and the rulings (2026-12-30, after point 3902):** the Units page said a captive has no fighting style, which was Claude's invention and stood there unmarked. Two fresh readers (Opus) then went through all 24 pages: 23 more places, 21 contradicted, 2 unbacked ([sweep-1.md](sweep-1.md), [sweep-2.md](sweep-2.md)). All are mended after a look at the source, two of them by a "Claude's" mark; selling an orb with only the Relic Room stays as it was (its page is open there, point 3845). The most noticeable: Survival is not a skill everybody has (D-1080; the same mistake was in mercs.md, new-company.md, v6-rules.md and on the question card behind point 3847), several kinds of loot can be targeted, a loan is never refused for manpower, "Stock up" buys for the shut week and as far as the gold goes, debt collectors never come as a nightmare. The readers did not work out every example again.

## Verdict

Open.

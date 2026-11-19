---
id: E-0378
title: The thrall rework (D-1063, D-1064) built and balanced on paper
date: 2026-11-19
status: running
type: sim
question: Does the thrall rework derive from the key table on paper, every number traced to a row, with the 1 master to 4 thralls peg holding through Control and Defiance?
verdict:
decisions: [D-1063, D-1064]
commit:
---

## Question

The designer, verbatim (2026-11-19): "ok save and record, then ready for /compact. after that you can go ahead and implement, balance etc", "with this thralls should be balanced i think", "ready for impl and balance pls dont forge t the lessons", and after the compact: "PLEASE BALANCE PROPERLY WITH THE LESSONS WE HAD, ie pen on paper and everything is MATHED out not guess worked. as usual do balancing should be done with mostly mathing. PLS PLS PLS DONT MAKE THE SAME MISTAKE AS LAST NIGHT."

On the Torture Chamber, mid-build: "same with most buildings the torture chamber should have repeatable upgrades too yea?" (Claude: yes, the unlimited Thrall master places as a repeatable slot node, +1 a click, goods and gold, no Prestige, as every unlimited Job; and gold levels at T4 as every building.)

The method is balance.md section 0: derive every number from a key-table row by a one-line formula, no benching (no text-UI or auto-player runs) until the paper is confident, a failure reproduced on paper, a trace list audited by a fresh agent, at most one confirming run at the end.

## Setup

- Branch `code/thrall-rework`, worktree `/home/irvan/airaider-thrall`, from main a443a4d20.
- Build: an Opus builder from D-1063, D-1064 and the Production Chains source (`docs/production-chains.html`, v178).
- Paper balance: `tools/balance/derive.mjs` (the thrall section), `tables.mjs`, `writes.mjs`; `node tools/balance-table.mjs --check`; `node tools/balance-apply.mjs`.

## Result

(running)

## Verdict

## Next

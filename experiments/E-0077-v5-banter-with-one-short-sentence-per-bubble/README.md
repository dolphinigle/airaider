---
id: E-0077
title: v5 authored combat and skill-check dialogue timing and cadence
date: 2026-11-05
status: done
type: lab
question: Which sparse engine-selected cadence best fits short authored before-and-after encounter dialogue?
verdict: Recommend a capped half-of-encounters selection with the final fight included; authored before/after shape awaits review, no model calls.
decisions: [D-0358]
commit: 68259eac
---

## Question

Designer steering, in order and verbatim:

> one sentence max per dialogue it hink, two is way too long

> for combat fights, two setnences max, should be short ones since theyrebasically on it. For skill checks, best is like a pre-skillcheck soomeone says something, then a dialogue after the skill check

> for combat: one sentence before fight, then one/two after fight

> and dont make them appear on every single one, let engine choose but always include last one maybe? pls experiment and see which one best. dont use luna first, first you get the shape/dialgoue right first yourself

Latest steering controls: author the shape/dialogue and compare cadences first. No Luna calls. Interpret one sentence per bubble; selected combat has one pre-fight sentence and one/two post-fight sentences, split into short bubbles. Selected checks have a setup line and result-specific dialogue afterward. Solo stays one sentence per moment. Engine chooses which encounters speak; final encounter is the proposed guaranteed beat. Earlier 2–3 pre-fight bubbles are superseded.

Cross-check: E-0075 authored writing target was accepted; E-0076 shape passed but multi-sentence bubbles were too long. New work is a paper flow/selection comparison, not another model trial or runtime implementation.

## Setup

Read actual quest lengths/order from engine params.ts and quest/board.ts: easy 2 fights+1 check, medium 3+2, hard 4+2; final node is always boss. cadence.mts enumerates possible earlier selections for four candidate policies and prints exact selected counts, probability of dialogue on every node, and worst-case sentence budget (three per selected node). No outcomes, game RNG or saves changed. Authored sample quest and outcome branches are illustrative writing fixtures, not a played game. No prompt generation/evaluation, model calls, API use or servers.

Run: `v5/node_modules/.bin/tsx experiments/E-0077-v5-banter-with-one-short-sentence-per-bubble/cadence.mts`.

## Result

[Authored proposal](samples/proposal.md), [exact cadence counts](samples/cadence.json). Four policies compared over actual easy/medium/hard lengths of 3/5/6 encounters. Independent 50% selection of earlier encounters plus final has a 25% / 6.25% / 3.125% chance of selecting all encounters; it does not guarantee the requested silence. Half rounded up has exactly 2/3/3 selected encounters and never selects every node at these lengths; final-only gives 1/1/1.

Paper recommendation: half rounded up, always final, other slots chosen by the engine. Keep setup+result paired per selected encounter. Authored examples show one combat pre-line, two win reactions, a Crafting pre-line, separate success/nonterminal-failure exchanges, and a solo format illustration. Outcome truth and actual performer stay engine-owned. Human preference only: the probe establishes frequency bounds, not fun or writing approval.

Zero model/API calls. The earlier uncommitted prompt scaffolding was discarded when the designer steered to authored shape first; it was never used for generation. No runtime edits, game RNG, saves or servers touched.

## Verdict

A bounded selection is a better paper fit for this request than independent per-node rolls: it preserves silence and the final encounter while leaving variety in earlier picks. The authored writing/timing/cadence are proposals, not approved implementation. Show them and stop for designer review before Luna.

## Next

Designer reviews authored shape, cadence recommendation and short samples before any further Luna trial or runtime work.

## Designer review — accepted

> sound good. do allow things like Ouch! etc too.

The authored shape/cadence is accepted. Interjections are valid short bubbles; E-0078 can now trial the agreed target with Luna. Runtime implementation remains pending.

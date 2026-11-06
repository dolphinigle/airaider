---
id: E-0091
title: Freeform commissions research: forgery, creative briefs, story-driven artifacts and tag scoring
date: 2026-11-06
status: done           # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: How do the best games turn a client's open brief (a subject, a mood, a forgery target) into a made work that is scored fairly, and what should airaider's third crafting family (Artistry, Lore, Roguery) do?
verdict: no game scores a brief against the player's own history, but the parts are proven (aspect matching, Calico-style bands, Chronicle tokens, Papers Please tells with a delayed check); proposed in D-0399 as one Commissions family; untested
decisions: [D-0399]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Designer (D-0398, verbatim there): Doctor is a division; a third family of freeform client commissions is wanted, where Alchemy-type benches are RECIPES but this family depends on what the client specifically asks for. Skills: Artistry (renamed Performance), Lore, Roguery ("forgeries is excellent idea"). The designer asked to research first and reuse earlier research. A result showing no good precedent for scoring a freeform brief fairly in a text UI would send this family back to the Edits engine.

## Setup

Opus research agents, notes in `notes/`, in waves of three (shared search budget): **X** forgery, deception and document games; **Y** story-driven artifacts and procedural art, books and songs that record the game's own history; **Z** tag and aspect matching as scoring, and creative-brief tabletop games. Claude synthesizes. No code.

## Result

Notes X, Y, Z in `notes/` (about 30 games each; many sources blocked, marked as snippets or memory). Key points: history text alone is loved but inert, history matters as a spendable token (Y); briefs feel creative with visible asks, Motif parts with two tags and a breakable twist (Z); forgery is a delayed check against a named examiner with a Heat track and no destruction (X). Synthesis in [D-0399](../../docs/decisions/).

## Verdict

D-0399 proposes the Commissions family. Untested; needs a paper prototype and a blind 10-brief lab.

## Next

Optional. The follow-up it suggests.

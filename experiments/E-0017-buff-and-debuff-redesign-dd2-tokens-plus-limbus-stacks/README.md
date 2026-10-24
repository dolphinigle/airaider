---
id: E-0017
title: Buff and debuff redesign: DD2 tokens plus Limbus stacks
date: 2026-10-24
status: running           # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: What status system replaces the DD-style durations and the E-0007 effects list, taking Darkest Dungeon 2's tokens and Limbus Company's potency × count, and with which resistances (statuses and damage types)?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0177, D-0178, D-0179, D-0180, D-0181]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

NOW.md step 8, before the v4 build. Designer, 2026-10-24: "first pls propose your design. this covers damaging debuffs and non damaging ones like stun, buffs like protection, etc. big questions include things like debuff resistance, bleed resistance etc do we want and other stuffs" · "also is the part about 'damge type' done? i.e., i remember some enemies likely have resistance / wekaness to damage typse right? thats designed yet?"

Inputs: E-0007 effects list (brainstorm.md), D-0066 / D-0070 (damage types, % per family), D-0115 (status landing on a skill flip), D-0170 (statuses proc at turn start), E-0012 (2-round stun-proof window, statuses worth 7-8 quest points), E-0016 (Bleed missed 5 of 5 at skill Lv 1).

## Setup

Claude's proposal: `proposal.md`. Designer rulings go below as they land.

Stack-resistance sim (A Ailment / B Defense by type / C none): `node sim.mjs`, read in `results.md` (Claude leans B; unruled).

## Result

Rulings so far: D-0177 (tokens vs stacks, shields an HP layer, damage-type steps of 25%), D-0178 (stacks always land with coin-rolled potency and fixed count, tokens on a pure %), D-0179 (resistances in %, consecutive stuns get harder, Defense cap 90%).

Stack-resistance sim (`results.md`, seed 17017):
- A as recorded plays like C at base: potency 1–4 rounds up through a 10% cut.
- B gives the widest squad-per-family spread (0.30–0.75 vs 0.21–0.68).
- B kills a kit only at a 50% resist or an immunity; at one 25% step every kit stays at 80 or above.
- Cost of B: Bleed stops answering armor (index 74 under A, 56 under B); the answer becomes switching damage type or an armor-break token.
- Foe card: 5 numbers under A, 4 under B.
- Designer picked B: D-0180 (no Ailment resistance; Defense by type cuts stacks); then D-0181 brings back a DoT resistance, added to the type's Defense.

Token research (2026-10-24, darkestdungeon.wiki.gg/wiki/Tokens; slaythespire.wiki.gg/wiki/Debuffs):
- **DD2:** each copy is spent by its use (Strength and Weak on the next attack, Block and Vulnerable on the next damaging attack taken, Guard when an attack is redirected, Stun on the next action). Unused copies expire after 3 turns. Caps: Stun, Speed, Daze 1; Strength, Weak, Vulnerable, Blind, Crit 2; Block, Dodge, Guard, Taunt 3. A token and its opposite never coexist. Copies add uses, not strength. After a stun: +50% Stun resistance for 1 turn.
- **Slay the Spire:** Weak and Vulnerable are durations; each stack is one turn, ticking down each round; stacks add turns, never intensity (Weak −25%, Vulnerable +50%).

Token gap check against DD2 and Slay the Spire: added Stealth (Taunt's opposite, for the Stealth skill) and Ward (StS Artifact) (designer); Crit for Keen open; Frail and Disarmed / Silenced kept as candidates.

## Verdict

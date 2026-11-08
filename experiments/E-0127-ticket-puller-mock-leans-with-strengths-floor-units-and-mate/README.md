---
id: E-0127
title: ticket puller mock: leans with strengths, floor, units and Materials (D-0464, D-0466)
date: 2026-11-08
status: running           # planned | running | done | abandoned
type: playtest            # sim | playtest | lab | judge | research
question: Does the proposed ticket puller (leans shown as chips with strength words, a starred lean as a floor on one fixed curve, a multi-pull result screen, the Material ladder on the inherent star) feel good to pull when the designer plays it?
verdict: pending (the designer plays it)
decisions: [D-0464, D-0466, D-0467]
commit:                   # no engine code ran; the mock is one HTML file
---

## Question

D-0464 and D-0466 (proposed) rework recruit, captive and Material tickets into one system: a ticket is its leans (group, name, optional star, strength word), a starred lean is a floor (stars below it removed and renormalized on the one fixed q = 0.4 curve), the unit ticket's star is a computed label, a unit's star is its best skill star with no game effect, and a Material keeps an inherent base star and the pull ladder. D-0467 makes the AI text flavor only. The numbers are placeholders, so the question is feel, judged by playing: is pulling exciting, do the strength words read, does the floor make the promise feel kept with upward surprises, and does the board's quality curve feel like progress? What would change our minds: rated pulls mostly meh or bad, Probably and Maybe misses feeling like broken promises, or the multi-pull reveal reading as noise.

## Setup

`ticket-puller-mock.html` in this folder: one self-contained HTML file, vanilla JS, no engine, no network, seeded RNG (seed field and Reseed). Three kinds (Stranger, Captive, Material), Board quality tier 1 to 5 (week 1 to week 200 feel) with presets, Deal 5 / Deal 10, ticket cards with the computed star label, price, lean chips (strength word printed, colour as a second cue), a flavor line and an Odds drawer per ticket (per lean: strength chance and the floor-truncated star distribution; Materials also the ladder outcome distribution).

- Multi-pull is the default (designer requirement, 2026-11-08): select tickets (checkboxes, Select all) and Pull, or Pull x1 / x5 / x10 fresh tickets at the current quality. A full-screen result screen deals face-down cards that flip one by one with a rising rhythm, the best card last after a short build-up, tap to flip, Flip all, Skip; rarity glow by the display star; a summary strip (best star, skills 3+/4+/5, leans hit and missed), a good / meh / bad rating for the whole pull, Keep all (log), Pull again with the same selection, Back to board. Instant flips under prefers-reduced-motion.
- Every result card shows its ticket (designer requirement, verbatim: "the flip should ALSO indicate what the ticket was so unit know the pull is from which ticket"): face-down it carries the ticket number (#1 to #10, the board number), its star label or Material base star and its lean chips with strength words; flipped it shows "Ticket promised" (hit chips ticked with the landed star, missed chips struck through) above "You got".
- Careful reveal: one ticket step by step (Next, Auto, Skip) with its odds open: each lean's strength roll, each starred lean's star landing on its floor curve, the free slots, the traits, then the card; for a Material the ladder climbs step by step.
- Pull 100 (no animation): 100 fresh tickets at the current quality, or the one selected ticket 100 times, as a distribution table (not logged).
- The log (pulls, tickets, ratings per pull and per ticket, hit rate by strength word, Probably and Maybe misses, share of units with a 3+/4+/5 skill, Material surprise-upward share, one line per ticket) is copied with Copy log; it persists in the browser's local storage when allowed.
- Every number is a placeholder named in the page's Assumptions footer (strengths 100/75/40%, q = 0.4 curve, D-0345 slot counts, the ticket-star formula, lean budgets per tier, Material base stars and caps, v4 ladder stop chances, prices).

Engine check (node, 20,000 fresh tickets per tier, seed 7): a Guaranteed 4★ floor rolls 4★ 64.1%, 4½★ 25.6%, 5★ 10.3%; Probably and Maybe leans hit 75% and 40%; units with a 3★+ skill rise from 23% at tier 1 to 88% at tier 5 (5★ from 0.4% to 25%); Materials climb the ladder 43% at tier 1 and 24% at tier 5. Checked headless at 1280 px light and 420 px dark: no page errors, no horizontal scroll.

## Result

Pending. The designer's rated log (Copy log) is the result; paste it here with the designer's comments.

## Verdict

Pending (the designer plays it).

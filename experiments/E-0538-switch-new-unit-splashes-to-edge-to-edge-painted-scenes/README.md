---
id: E-0538
title: Switch new unit splashes to edge to edge painted scenes
date: 2026-12-16
status: running
type: lab
question: Can full painted splashes ship alongside transparent portraits without changing existing art or sprite generation?
verdict:
decisions: [D-1273]
commit:
---

## Question

Can the shared live and offline pipeline produce opaque full-panel splashes while retaining transparent face cutouts, unchanged sprites and historical deliveries?

## Setup

D-1273. Prepare new merc and thrall prompts and compare the sprite prompts to the earlier renderer. Test full-scene intake, cutting and delivery independently of historical cutouts. Use the existing subscription allowance only for previously unrequested production art. Do not add a style redraw or a second review.

## Result

The first controller stopped cleanly on Dec 16 at 01:26:53 WIB. Its 1,439 keys had 494 splash requests including three sets still in progress, leaving 945 fresh splashes. The 491 terminal sets included 338 archived sets, of which 336 were installed. Preserve the two pending installs and the full first-pass evidence.

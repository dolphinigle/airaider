---
id: E-0598
title: Eleven storeys of the Hold and a three-room zoom
date: 2026-12-20
status: done
type: lab
question: Can a crowded fort read at a distance and still show the two paths of movement when zoomed in?
verdict: Two concept paintings for review. Use free zoom, three across as the close reference and four scenery layers.
decisions: []
commit: 421aad438
---

## Question

Request five storeys above the street and five below, plus a closer view. Place independent workers inside the rooms and walkers on the front corridor. Test a separate near edge for each.

## Setup

Carry forward [E-0596 B](../E-0596-working-behind-room-foregrounds-in-the-3b-hold/samples/B.jpg) for the close composition and 3B’s golden light. A asks for five columns and eleven levels with a central gate. B brings the camera to street level, close enough to see two people at different depths by the same table. Both ask for four scenery layers with two independent lines of movement (pt 1822).

Run `python3 prepare.py` to build [both prompts](prompts/). Two opaque text-only drawings on the Codex subscription at requested 1920 × 1080. Save originals by letter in `raw/pics/`. No paid calls or extra vision reviews. Use `sha256sum -c sources.sha256` for the saved originals and `node review.mjs` with Chrome and the v5 Playwright dependency for the JPEG copies and comparison. Open [viewer.html](viewer.html) locally. Drag, scroll or use the slider. The gate button zooms A. The close painting button switches to B.

## Result

[Hold Page](https://chatgpt.com/space/page_c2936b5e4e7081919cb3a209146dc570) · [Pair](samples/index.jpg) · [A, overview](samples/A.jpg) · [B, close painting](samples/B.jpg)

Two distinct opaque 1672 × 941 originals, 6,943,554 bytes in total. In A the horizontal light changes in the central 1000 pixels are consistent with floor divisions around y = 98, 164, 235, 306, 366, 451, 554, 615, 682, 752, 815 and 872. These are approximate guide marks. They do not verify every room or occupant. Checked viewer zoom, drag, view switching and reset in Chrome at 1600 × 900 and 390 × 800.

## Verdict

Awaiting the designer’s read of the crowded fort and corridor edge. The close painting is a separate interpretation of the middle three bays. The viewer can also magnify the original overview, including its painted interface. In play the same world should zoom continuously with the controls staying at screen scale. Neither painting changes building capacity or the prototype.

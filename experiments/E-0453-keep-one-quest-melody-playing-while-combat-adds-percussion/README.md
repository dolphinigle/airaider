---
id: E-0453
title: Keep one quest melody playing while combat adds percussion
date: 2026-12-04
status: done
type: lab
question: Does keeping the same melodic recording audible while combat adds other stems solve the two-track impression?
verdict: The demonstration keeps the exploration recording at a constant gain and adds synchronized layers on combat entry. The musical fit awaits the designer’s listen.
decisions: [D-1240]
commit: 823b97138
---

## Question

The designer’s read of E-0452, verbatim: "hmm it felt like two different tracks." Try additive orchestration with a fixed melodic bed. Audition both directions before choosing the production approach.

## Listen

[Interactive Page and 35-second reel](https://chatgpt.com/space/page_fef93bb939848191b5aae9f03da18572). The Page controls play a short excerpt. The [longer reel](samples/enter-the-tomb.mp3) adds the combat parts at 11.7 seconds and eases them out at 23.4 seconds. For the full 94-second loop, run `python3 listen.py` from this folder. It opens a standalone local browser player.

## Source and mix

*Enter the Tomb* by Imperial Dawn Audio, from the [Lurking Layers music pack](https://imperial-dawn-audio.itch.io/lurking-layers). The publisher tags the pack CC0 and the accompanying readme permits use of its music. [CC0 terms](https://creativecommons.org/publicdomain/zero/1.0/). The original loop WAVs are 44.1 kHz stereo. All eight used stems have exactly the same number of sample frames.

The melodic bed combines the two low-numbered layers, the low strings melody and the second strings melody. It runs at fixed gain. Combat brings in two additional rhythmic layers, horns and the upper strings melody over half a bar. The two buses start on the same audio clock and loop at the same point. The full player opens halfway into the piece so the low string phrase is already present. The listening Page uses a three-bar excerpt from that passage.

To rebuild the two stereo Ogg buses, download the pack and run `python3 mix.py /path/to/Enter_The_Tomb_Layers`. The script records each input name and mix weight. The player uses a 32-bar, 82 BPM loop. The package, source WAVs and full mix level have not been added to v5’s release catalog.

## Checks

Chromium decoded both the full loop player and the short Page player and switched both ways. A separate offline render compared the result sample by sample to the same uninterrupted melodic bus alone. Before combat and after its fade-out the RMS difference was below 0.000001; during combat it was above 0.005. The 35.12-second reel measures −21.0 LUFS and −7.5 dBTP.

## Verdict

The mechanism directly addresses E-0452’s “two different tracks” feedback: the exploration performance carries on under combat with its playhead and volume unchanged. Whether the added parts give this quest enough urgency is for the listening review.

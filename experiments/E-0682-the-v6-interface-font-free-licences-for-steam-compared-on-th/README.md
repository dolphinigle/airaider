---
id: E-0682
title: The v6 interface font: free licences for Steam, compared on the real paper screens
date: 2026-12-26
status: done
type: research
question: Which freely licensed font, safe to ship in a paid Steam game, should the v6 interface use?
verdict: Merriweather, SIL OFL 1.1, picked by the designer (D-1103 point 2770)
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

FT-129, D-1103 point 2525: a font like the lettering of version A of the end of the week (`E-0669 raw/pics/dr-a2.png`). The designer (2026-12-26): "i think lets pick the font yeah", "ensure the font license is good", "and usable for steam". The designer's pick settles it.

## Setup

`get.py` fetches fonts with their own licence files from Google Fonts' repository (its folder is written `gf/`, beside the script); `cov.py` reads the licence, the embedding flag, digits and missing characters. `shots.cjs` puts a font into the working paper screens (E-0669, E-0675, E-0667 `raw/page/`) in place of the stand-in, scaled so capital plus small-letter height equals Spectral's (`fonts.json` holds the scales; its paths point at the scratch copy: fetch again), and prints what no longer fits. `page.html` is the page.

## Result

**Page:** https://claude.ai/artifact/LaoM6u1AQ6xrJCdMh1u4So (slug `9e95bdb5-1cee-46c7-9e84-27d5fd364664`; files in `/mnt/work/airaider-splash/pages/fonts/`).

- **Licence:** the seven shown are all SIL OFL 1.1 with identical terms (`licences/`): may be "bundled, redistributed and/or sold with any software" if each copy carries the copyright notice and the licence; never sold by itself. Embedding flag 0 (no limit) in each. "Merriweather" is a reserved name: ship that file unchanged, or rename a changed one.
- **The stand-in is Spectral SC Bold,** small capitals with 230 characters, not Spectral; version A's names and bubbles are ordinary upper and lower case.
- **Closest to version A** (Haiku, 23 fonts in the same words, unnamed): Merriweather, Manuale, Vollkorn, Gelasio, Source Serif 4, practically tied. Most old-book or carved: Grenze, Eczar. Gelasio left out: near Source Serif 4, and no Russian.
- **Languages:** Vollkorn and Source Serif 4 have Russian, Greek and Vietnamese; Merriweather Russian and Vietnamese; Manuale and Grenze Vietnamese; Eczar neither. None has Chinese, Japanese or Korean: those need a second font whatever is picked.
- **Fit:** none of the six runs out of its place on five screens; the check does find a font made 35% larger. Haiku on two screens: nothing cut off; small text easiest in Merriweather and Source Serif 4, then Vollkorn, then the other three.

## Verdict

**Merriweather** (D-1103 point 2770): "merriweather looks best to me". Claude had suggested Vollkorn. The files, upright and italic, unchanged, and the licence are in `v6/apps/game/fonts/merriweather/`; the rule for builders is in design/ui-language.md, "Fonts".

---
id: E-0692
title: Woodcut and wood carving styles for v6: the core kinds, named, with samples
date: 2026-12-27
status: done
type: lab                 # sim | playtest | lab | judge | research
question: Which woodcut and wood carving styles does v6 use, and does each have a sample and a recipe?
verdict: Vivid Woodcut (late Gothic, colour for interface, sepia for decoration), Background Woodcut (the merc card's), Wood Carving, Newspaper Engraving; two from opposite corners on buildings; all with samples and recipes in woodcuts.md
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 2892): "lets finalize the core woodchip/wood carving style documents", "pls propose via na artifact with sampels".

## Setup

Codex, no money, 70 to 90 s a picture (`draw.sh`). `prompts/bg-*`: backgrounds for the Smithy, Cookhouse and Library with the merc card's words, 1536 x 1024, no reference picture. `prompts/col-tug`, `col-divider`: the picked Gothic woodcut in colour on two pieces of interface, with E-0690's `goth-colour.png` attached. The sepia scenes: E-0690 `prompts/goth-*`. `page.py` builds the page, `look.mjs` photographs it.

## Result

The page: https://claude.ai/artifact/Ws4jHruuqTpQtdtw7MKkS1 (slug `f1d681ff-d646-4991-ad38-9ef6b9ff4786`; files in `/mnt/work/airaider/airaider-splash/pages/woodcuts/`). The guide: `docs/design/woodcuts.md`.

## Verdict

"All looks fine to me" (point 2895): the vivid styles are accepted, older concept pictures stay. The animal is only the merc's subject, so the three buildings were drawn again with their things alone and growing from the lower right corner (`prompts/bg2-*`), shown on three sheet shapes beside the old all-round layout. Both settled (point 2896): one corner, or two woodcuts in two corners; 200 adverts, 100 small news, 50 large newspaper pictures (FT-147).

The two-corner version, asked for by the designer, is the standard (point 2899: "for building background go with two"). `buildings/` is the tool for all 53: `table.txt`, `make.py`, `draw.sh`, `show.mjs`, `seen.mjs`; tried on Smithy, Kitchen and Library (`raw/pics/wb-*`), clean at the first try, about a minute a drawing. The guide is `docs/design/woodcuts.md`.

## Next

FT-141 (50 building backgrounds) and FT-147 (350 newspaper pictures): each a table first. E-0690 goes on.

**The buildings' woodcuts, five as a demo (2026-12-29, point 3680), accepted (point 3684):** Farm, Tavern, Prison, Museum, War Room, each behind the facts of its own accepted screen: https://claude.ai/artifact/81rgo7f276DeYKhQmsjAsT (slug `38ce973d-6624-4727-9aec-2eafe69ba0a2`; `node buildings/own.mjs`, `python3 demo_page.py OUT`). Ten drawings, 1536 x 1024, Codex, no money, 70 to 200 seconds each. Haiku: every word on the screens easy to read. Drawn again (first tries in `raw/pics/first`): a plow built wrong (now a wheelbarrow), a straw hat like coiled rope (a watering can), tin mugs like little buckets (clay mugs), shackles like handcuffs (wide cuffs on a long chain), a round stone table like a birdbath (a wooden one on four legs). The War Room's first prompt (little flags stuck in a miniature land, a war horn) was refused by the tool as a possible policy breach; a simpler description went through.

**The table of the other 45 (2026-12-29), accepted (point 3688: "its fine. go ahead"):** `buildings/table.txt`. Written side by side by Claude from E-0648 `tiers.txt`; a fresh Opus reader read all 53 rows, 32 rows mended: a rope that hung like a noose, pairs of buildings with the same thing (two saws, two washtubs, two fishing nets, two cages), tops with five or six things. No plant twice.

**All drawn (2026-12-29):** the 90 in 29 minutes on Codex, no money, about 75 seconds each, four at once; none refused, none failed. `make.py check`: no fault. Haiku looked at all 45 pairs (`buildings/look.py`): nothing to redraw, no person, animal, face or letter. Small flaws left: the anchor crosses the boat's outline (Port), the clamped book looks like a roll (Scriptorium), the axe lies on the block more than it sticks in it (Work Yard), the vat is a little dark (Brewery), a flag pole stands close to a gift box (Embassy). All 106 in the assets repo, `v6/building-woodcuts/<key>-br.webp`, `-tl.webp` (47 MB, transparent, at full strength); the page shows all 53. The PNG originals stay in `raw/pics` for now.

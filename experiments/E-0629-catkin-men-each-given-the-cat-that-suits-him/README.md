---
id: E-0629
title: Catkin men, each given the cat that suits him
date: 2026-12-23
status: done
type: lab                 # sim | playtest | lab | judge | research
question: Can the catkin men move to the approved mix of cats with every cat fitting the man, not picked at random?
verdict: 'Yes: one agent cast 304 men side by side to the approved mix, the designer liked the samples; short splash lines with no face-shape words make the handsome faces.'
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The catkin men's mix is approved (D-1103 point 2092). The designer on how to get there: "i think you should not pick them randomly. instead, have an agent asked to change and make sure the species "make sense" too for the descriptions. e.g., warriors probably want the cooler ones".

## Setup

- `men.txt`: all 304 men, one a line (job, archetype, story, build, clothes, the cat he was, drawn or not). One Opus agent reads them side by side and casts every cat: `cast.json` {id: cat, coat, why}. Code only counts.
- `recast.py count|write|check|save`: Opus low writes the new cat into the table line and the splash line of the men who change; everything else about them stays.
- E-0620 `write.py`: the prompt said "a furry anthro cat" of every catkin man; it now names his own cat from `cast.json`.
- Then about ten drawn for the designer, before the rest. The large-bulge men belong to the folder 3 session (E-0627), which redraws its own.

## Result

- **Cast (168 of 304 men change, 136 stay):** orange tiger 58, lion 58, white tiger 43, black panther 34, other tigers 32, snow leopard 31, house cat 24, leopard or jaguar 15, lynx, puma or cheetah 9. No job has one cat three times. Fighters: two house cats of 112 (a baker with two swords, a juggling clown). *Claude* changed one of the agent's choices: draconic-2, a black panther in a black suit, is a white tiger.
- **Written:** 168 table rows and splash lines; no old cat left in any line (a lynx spirit and a leopard-print pair of trunks are meant), no name twice. The prompt names the cat for every man.
- **Redraws:** 92 of the 168 had a picture, 59 in E-0626 and 33 large-bulge men in E-0627 (`cast.json` with `drawn.json`). Fit came before saving pictures, so ten more than the 82 first said.
- Ten samples are drawn first; the men stay in `paused.txt` until the designer has looked.
- **First nine samples:** cheek fur too long, faces too wide. The words were ours: 47 of 304 splash lines named cheek ruffs or fluffy cheeks and 58 a "broad" muzzle, most of the new ones from *Claude's* brief ("heavy cheek ruffs", "a strong, broad, masculine muzzle"). `recast.py shapes` took nose, cheeks, jaw, brows, ears and every "broad" out of all 304 lines and put nothing in their place (24 words to 20). Seven samples drawn again on the shorter lines.
- For the wolfkin and dragonkin men: write the splash line this short from the start.
- **Then the other way:** with no face words at all the designer wanted some faces defined "to make them more handsome". `recast.py handsome`: one Opus call read all 304 and gave 192 men one feature of 2 to 5 words; "broad", "massive" and "heavy" were cut out of its wording and the gaunt ones dropped, leaving 183 (`handsome.json`). Eight drawn as samples.
- `words.py`: the wolfkin men's cheek ruffs and fluffy cheeks (57 splash lines, 132 rows) and the undrawn Southerners' broad nose (67).
- **Samples for the designer (2026-12-23):** seven catkin men with a feature (https://claude.ai/artifact/JaHgB2itjf8EPuJBhDPCdn) and seven wolfkin men before and after the cheek fur words went (https://claude.ai/artifact/4fVQsGaobRAvMDfHEpHFNg). Waiting for the answer.
- **Cheek fur back on a tenth** (point 2105): `recast.py cheeks`, one Opus call chose 30 of 304 (6 orange tigers, 5 other tigers, 5 house cats, 4 lynxes, 4 white tigers, 6 others; 12 thralls), short ruffs in most, "fluffy cheeks" on six (`cheeks.json`).
- **The handsome feature was a step back:** "makes their faces weird", "the previuos was ok". Taken out of all 183 lines (`recast.py handsome undo`). Five men still have a picture drawn with it and must be drawn again: animal-companion-1, draconic-2, roguery-2, smithing-1, throwing-1.

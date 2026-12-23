# Marks to read off each picture
Each picture `/mnt/work/airaider-splash/pages/anim/grid/UNIT-FRAME-grid.jpg` shows one chibi game character who faces RIGHT, with a ruler grid: white lines every 20, red lines every 100, numbers along the top (x) and left (y). Read positions in RULER UNITS (not screen pixels), to within about 5. Look at each picture carefully; estimate between lines. The clean picture without grid is `UNIT-FRAME.png` in the same folder, in the same units, if something is hard to see.
"near" = the limb closer to us (drawn in front), "far" = the limb partly behind the body.
For each picture give (a mark that does not exist or is hidden is null):
- head: centre of the face; crown: top of the head (skull, not a hat's tip or horns); neck: under the chin; chest: middle of the chest; belly: middle of the belt line
- nearShoulder, farShoulder, nearHand, farHand (centre of each fist or hand)
- nearFoot, farFoot: the point where each foot meets the ground (middle of the sole)
- tools: a list, one entry for each held weapon or tool: {"name", "grip": where the hand holds it, "tip": its far working end (hammer head, blade tip, ladle bowl), "butt": its other end}
- loose: a list of hanging things that would swing: {"name", "root": where it is attached, "end": its free end} (hair, braid, tail, sash end, cape, ribbons, long ears), at most 4
- still: a list of [x, y] points, 3 to 8 of them, spread over every thing that stands on the ground or leans and is NOT held (boulder, pot, tub, stool, leaning maul): its corners and centre; [] if none
Write ONE JSON object {"FRAME": {...}, ...} to `/mnt/work/airaider-splash/pages/anim/grid/UNIT-marks.json` and check that it parses with python3. Every point is [x, y]. Then reply with one line only: done, plus the name of any picture where a limb was hard to read.

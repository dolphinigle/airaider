# Brief: the look-alike reader (after the fresh readers)

All 360 places are written, each enemy's ten by one writer, so inside an enemy little repeats. You read ONE kind of row across ALL 360 places side by side, and take out what comes twice. `BRIEF.md` holds the writers' rules: every row you change must still keep them.

**Your lists:** `python3 show.py key recruit` prints every curio that holds that prize or danger (`gold`, `"loot box"`, `recruit`, `captive`, `material`, `goods`, `"valuable item"`, `heals`, `easier`, `everyone`, `harder`, `injury`, `"quest ends"`); `python3 show.py rooms Caves` prints every room of a land (Wilderness, Mountains, Caves, Waterside, Wastes, Ruins, Settlement, Stronghold, Sanctum, Otherworld). They are long: write them to a file in your own folder and read them in parts, every row. `python3 show.py final/<file>.yaml` prints one place whole.

**What to look for**
1. **Twins:** two rows a player would call "the same one again": the same thing in the same situation (two giant clams with a box between the shells), or for a person the same joke. Another colour is not enough. The same common KIND of thing (a chest, a cage, a cook, a campfire) is fine when the situation is plainly another.
2. **Themes that come too often:** as you read, keep a tally of ideas (somebody stuck in something, a scarecrow, a sleeping guard, a bird on a box, a talking door, a thing with teeth). Over the 360 places one idea may come about four times, each plainly different. Bring the crowded ones down.
3. **Two places with the same name for a row**, unless it is a plain common word.

**How to mend:** keep the version that fits its place best or that carries the `classic:` line, and give the other one a new idea that grows out of ITS place (what is there, who lives there, what do they do all day?), of the same `holds`, as plain and as funny as its neighbours. Sense comes before variety: never swap a sensible row for an odd one only to be different. A small change is enough when it makes another picture. Keep the skills of the place in balance: `final.py` wants 17 or more of the 21, none over three times. Do not touch The spider caves and The festival village: they are accepted; and leave everything that is not a look-alike alone.

**Others are editing other rows of the same files right now.** So change one row at a time, with a short script that opens the file, replaces the exact old text of that row and saves at once. Never write a whole file back from a copy you made earlier. Then `python3 final.py final/<file>.yaml` until it says `WRONG []`. A room's name also stands in the curios' `rooms`: change both. A text with a comma, colon or apostrophe inside `[ ]` is in double quotes. No git. Keep your own files in the folder you are given.

**Report** in at most 25 lines: how many rows you read, each pair or crowd you found and what you did (place, old row, new row), and what you left on purpose.

**Two enemies are still being written and read by others: Wolfkin Tribes and Zombies.** Read their rows with the rest, but do not change their files: mend the other row of the pair, or name it in your report.

---
name: to-webp
description: Convert finished PNG pictures to WebP (quality 95, full size, exact transparency) and move the original PNGs to Google Drive. Use when the designer types /to-webp, asks to convert pictures or a folder to webp, or when a finished picture set that has to stay on the disk is still PNG.
---

# Finished PNGs to WebP, originals to Google Drive

`/to-webp <folder>`; with no folder, look for final sets that are still PNG and say which. Drafts nobody needs locally are not converted: they go to Google Drive whole (`cleanup` skill).

**The format: WebP, quality 95, the same pixel size, transparency exact.** E-0450 measured it (a blind read could not tell it from the original); on our finals it is about a fifth of the PNG. Never shrink the picture (Steam game).

**Everything the game uses ends as WebP** (the designer, 2026-12-29, D-1103 point 3726: "yes everything should be in webp for the game", "to make it smaller"). So a set that stays PNG today is only waiting for its last draw.

**Only finished sets** (the designer, 2026-12-26: "only convert the ones that are finished ... the ones in progress should not be converted and archived").

**Stays PNG for now:** pictures still to be cut, keyed, edited or attached to a draw (WebP is for the end of the line; so `airaider-splash-v6/pics` stays until every sprite sheet is drawn from it); sprite sheets on magenta (the tool leaves them: WebP smears the key colour); sets that are still being drawn.

## The steps

1. **Ask the folder's session** (as in `cleanup`): is the set finished, and which scripts read its PNGs.
2. **Store the originals first.** `cold.py store <set>-png <folder> --ext png --note "…"`, then test one file back. Nothing is converted or removed before this is done.
3. **Convert:** `python3 tools/art-archive/to_webp.py plan <folder>`, then `convert <folder> --jobs 2`. It writes `NAME.webp` beside `NAME.png` and checks size and transparency. About a second a picture a job; it carries on after a stop. A picture redrawn after its conversion is reported as an old WebP: run with `--again`, and once more just before step 6. **More than about 500 pictures: ask the designer when the machine is free;** then `--jobs 4`.
4. **Look** at three, at full size, beside their PNGs (a cheap vision model, or the designer).
5. **Change the readers.** `git grep` the folder's name; every script and page that will run again reads `.webp` first and `.png` as a fallback. Look above all for a drawing script that takes a missing PNG for "not drawn yet": it would draw the whole set again. Scripts that write the set too: a new picture must arrive as WebP, or the next `/to-webp` takes it. Agree it with the sessions that own them, and push before step 6.
6. **Remove the PNGs:** `cold.py free <set>-png --if-webp` counts, `--go` removes. It takes only a PNG that is in Google Drive and has the WebP made from it.
7. **Record:** a row in `docs/archive.md` ("local copy: WebP"), the design page that names the folder, commit, push, and the space won in a line to the designer.

The game's own pictures (`assets/`) are WebP already and are made by their own cutters; this skill is not for them.

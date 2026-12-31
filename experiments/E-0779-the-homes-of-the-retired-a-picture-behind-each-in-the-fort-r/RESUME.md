# From 6 January 2027, 11:09: draw the two new buildings and the retirement homes

**The designer says "resume": do this from the top.** Everything is written and accepted (D-1103 points 4196, 4201, 4203, 4206); their "resume" is the word to draw. No design work is left, and no money is spent: Codex on the ChatGPT subscription. **69 drawings:** 42 homes (this folder) and 27 for the Holiday Room and the Mail Room ([E-0776](../E-0776-inside-the-holiday-room-and-the-mail-room-their-screens-as-a/README.md)). About a minute to a minute and a half each, up to six at a time.

**Put this line in front of every command below** (a new shell forgets it):
`cd /mnt/work/airaider/3; H=$(ls -d experiments/E-0776-*); Q=$(ls -d experiments/E-0779-*)`

## 1. Is everything ready

1. `git pull --rebase`, then `date` (after 6 January 11:09).
2. **Codex has reset:** `python3 experiments/E-0654-*/codexleft.py` shows `usedPercent` near 0 (it was 99 on 31 December). Still high: stop and tell the designer.
3. **Nobody else is drawing:** `pgrep -af "codex exec"` prints nothing. Otherwise the runs share one limit: ask the designer which goes first.
4. `bash $Q/go.sh plan` says "42 to draw"; `bash $H/pictures/go.sh plan` says "26 to draw" and no "MISSING" (the 27th is the winter room, in step 7). A MISSING picture may have gone to Google Drive: [docs/archive.md](../../docs/archive.md).

## 2. Four first, then show them

1. `bash $Q/go.sh first` (Bakery, Harbour, Cave home), then `bash $H/pictures/go.sh first` (the Holiday Room, tier 1).
2. Haiku looks, never Claude's own eye: `bash $Q/look.sh` and `bash $H/pictures/look.sh`. A real fault (a person, writing, a thing in the person's place, the wrong place): draw it again, step 5, and here always with `go.sh first`: **before the designer's yes never `go.sh all`,** it draws everything.
3. **Show the designer, link first** (step 6), and wait for their word.

## 3. The rest

1. `bash $Q/go.sh all`, then `bash $H/pictures/go.sh all`: one after the other, each in the background (a homes run is about 10 minutes, the buildings' about 10). Both skip what is drawn: after a stop, run the same line again. Finished when `bash $Q/go.sh plan` and `bash $H/pictures/go.sh plan` both say 0 to draw.
2. The same two looks (homes and rooms). The 10 sheets (boxes 2, icons 1, strips 1, goals 1, decorations 1, woodcuts 4) are not in them: Haiku looks at each with the questions of its set's README, and always: any writing, anything missing from the prompt, anything touching its neighbor. Show samples while it runs, then all of it.

## 4. The winter room comes last

It is painted over the finished room, so it waits for step 7.

## 4b. The letter in the newspaper

The designer wants it designed by Codex (4216). One concept picture: E-0780 `prompts/letter.txt`, image 1 its `raw/look/out.jpg`, image 2 `docs/img/concept-art/screens/mail-room-2-letters.jpg`; run it like `$H/draw.sh`. Show it; once accepted, the envelope for the game is drawn as a part of its own, never cut out of the concept picture (4191).

## 5. One again

- A home: `bash $Q/go.sh again harbour` (keeps the old one in `raw/pics/old/`).
- A room or sheet: move its PNG out of the set's `raw/pics/` into `raw/pics/old/`, then `bash $H/pictures/go.sh all` (the first room: `first`).
- **Changed words:** homes in `homes.txt` (`go.sh` makes the prompts itself). Rooms in `$H/pictures/layouts.txt`, `layouts-below.txt`, `rooms.txt`, then `python3 $H/pictures/make.py`.

## 6. The page

https://claude.ai/artifact/EAo2ozTpyQHQv4H6rXjfzx, slug `6aa4dd3f-8db0-4bb5-98c6-317f49b28ec9`, tabs `#rooms` and `#homes`.

1. `python3 $H/pictures/page.py`: every drawn room and home appears at its own row, the homes with a stand-in person, on the open letter and small.
2. Look at it wide and on a phone: `(cd $H && ../E-0674-*/heavy.sh node pictures/look.cjs homes)` (and `rooms`): the third number must be 0.
3. `get_artifact` for the version, then `publish_files` with that slug and `base_version`: `index.html` and the new pictures (`d-*.webp` homes, `solo-*.webp` rooms). Give each file by its real path, `/mnt/work/airaider/airaider-data/experiments/E-0776-inside-the-holiday-room-and-the-mail-room-their-screens-as-a/raw/play/plan/…`: a path through the `raw` link is refused. At most 256 files a call.

Icons, strips, woodcuts, goals and decorations are shown from their own sets after cutting.

## 7. Into the game, after the designer's yes

- **Homes:** `python3 $Q/export.py` writes `v6/homes/<home>.webp` and `homes.json` (where the person stands, the two cuts) into the assets. It is a new folder there: add `v6/homes` to `tools/assets.txt` and `.gitignore`, run `node tools/rec.mjs links`, commit and push in `/mnt/work/airaider/assets`. The sprite needs a soft shadow under its feet (*Claude's*; v6's implementor).
- **The two buildings:** [HOWTO.md](../E-0776-inside-the-holiday-room-and-the-mail-room-their-screens-as-a/pictures/HOWTO.md): first "Before drawing" 3, the rows into the home tables (needed for cutting, not for drawing), then "Cutting and filing", from the top row to the bottom; the winter room is drawn there.
- The PNG originals: folder 1 takes them to Drive (`/to-webp`).

## 8. Records

A D-1103 point for the designer's words (`node tools/rec.mjs point`); B61 out of `docs/v6-todo.md` and the homes' part of B60 changed; `docs/design/epilogue.md` row 10; the row in `docs/now/3.md` out; this README's Result and verdict; `node tools/rec.mjs check`; commit by name, push. `docs/design/holiday-room.md` and `mail-room.md`: their "Pictures" rows. Tell the designer: folder 1 (v6) and folder 4 (the epilogue) can use the pictures.

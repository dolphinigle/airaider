# Check brief for run work2 (E-0213, 2026-11-15)

Folder E = /home/irvan/airaider/experiments/E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass.

Read E/image-check-brief.md first and follow its rules (the Redraw / Note lists, the sheet checks, the hurt-box rule on women), with these changes:

- Check only the mercs in your part file (ids like "catkin-man/polearm"; files use "__" for "/").
- The sheet is E/raw/work2/<race>-<gender>__<key>-sheet.png; its splash (same merc, identity and outfit) is E/raw/work2/<race>-<gender>__<key>-splash.png. Look at each sheet at full size with the Read tool, and zoom into boxes with a short PIL crop script (boxes: top row idle A, idle B, leisure, rest A, rest B; middle serious, hurt, victory, work A, work B; bottom walk A, walk B, wind-up, attack wide). Scan the box lines for anything drawn across them.
- Why these were redrawn: the work boxes (9 and 10) now show the merc doing a real job of their trade (spec `poses.work` in E/specs/<race>-<gender>.json under the key). Check in particular:
  - work A and B show that job, readable, with the named tool and its object;
  - the object, the tool and the merc's weapon or kit are present in BOTH work frames (not appearing in one only);
  - A and B are clearly different ends of the motion (not near-identical);
  - nothing in the work boxes is cut by the box lines; no weapon duplicated (in hand and also on the back);
  - no second person (a companion the spec gives is fine).
- Everything else in the brief still applies to all 14 boxes (anatomy, adult, SFW, outfit kept outside hurt, weapons placed, wind-up and serious inside their box).

Write your report to E/checks/work2-<part>-sheet.json as {"redraw": {"<full id>": "what is wrong, concretely"}, "note": {"<full id>": "..."}} and nothing else. Reply with: how many checked, the redraw list (one line each), and any pattern across sheets.

## Changes for run work2

- These 90 rows failed the work1 check and had their spec lines fixed (E/work-redo/work2-reasons.json has each row's work1 fault; check that it is fixed).
- A weapon or kit the spec stows on the body (slung, sheathed, tucked) that is absent from BOTH work frames is a note, not a redraw: it reads as set aside for the job and does not flicker. A tool, object or weapon present in one work frame but not the other stays a redraw.

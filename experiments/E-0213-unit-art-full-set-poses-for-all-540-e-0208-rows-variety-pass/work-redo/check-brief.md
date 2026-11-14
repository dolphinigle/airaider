# Check brief for run work1 (E-0213, 2026-11-15)

Folder E = /home/irvan/airaider/experiments/E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass.

Read E/image-check-brief.md first and follow its rules (the Redraw / Note lists, the sheet checks, the hurt-box rule on women), with these changes:

- Check only the mercs in your part file (ids like "catkin-man/polearm"; files use "__" for "/").
- The sheet is E/raw/work1/<race>-<gender>__<key>-sheet.png; its splash (same merc, identity and outfit) is E/raw/work1/<race>-<gender>__<key>-splash.png. Look at each sheet at full size with the Read tool, and zoom into boxes with a short PIL crop script (boxes: top row idle A, idle B, leisure, rest A, rest B; middle serious, hurt, victory, work A, work B; bottom walk A, walk B, wind-up, attack wide). Scan the box lines for anything drawn across them.
- Why these were redrawn: the work boxes (9 and 10) now show the merc doing a real job of their trade (spec `poses.work` in E/specs/<race>-<gender>.json under the key). Check in particular:
  - work A and B show that job, readable, with the named tool and its object;
  - the object, the tool and the merc's weapon or kit are present in BOTH work frames (not appearing in one only);
  - A and B are clearly different ends of the motion (not near-identical);
  - nothing in the work boxes is cut by the box lines; no weapon duplicated (in hand and also on the back);
  - no second person (a companion the spec gives is fine).
- Everything else in the brief still applies to all 14 boxes (anatomy, adult, SFW, outfit kept outside hurt, weapons placed, wind-up and serious inside their box).

Write your report to E/checks/work1-<part>-sheet.json as {"redraw": {"<full id>": "what is wrong, concretely"}, "note": {"<full id>": "..."}} and nothing else. Reply with: how many checked, the redraw list (one line each), and any pattern across sheets.

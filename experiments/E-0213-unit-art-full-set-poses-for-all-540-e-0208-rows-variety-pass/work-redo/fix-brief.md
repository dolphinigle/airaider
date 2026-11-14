# Spec fix brief for run work2 (E-0213, 2026-11-15)

Folder E = /home/irvan/airaider/experiments/E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass.

These rows' sheets were redrawn (run work1) after their work pose was rewritten to show the trade's real job, and an image check found faults. You fix the SPEC lines so the next draw comes out right. You do not see the images; the checker's words for each row are in `E/work-redo/work2-reasons.json`.

Read first: `E/../E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/pose-writer-rules.md` in full, `E/work-redo/brief.md` (the jobs per trade, the designer's rulings: Roguery is the Salon's court charm, Artistry is performance only), and each of your rows' full spec in `E/specs/<race>-<gender>.json` under its key.

How the sprite prompt uses the work slot now: box 9 gets "work A, the work is <trade>: <pose>, <a>", box 10 gets "work B, the same work with the same tool, object and carried items, at the other end of its motion (the arms, hands and tool clearly moved from work A, not just the face): <b>".

## Fix by cause

- **A and B near-identical** (the most common): the model drew one pose twice because the two ends differed by a small hand move, a sound, or only a face. Rewrite `a` and `b` as two clearly different body positions: the tool raised vs struck down, the arm drawn back vs reached out, crouched vs standing, the object picked up vs set down, the cloth held up vs pulled taut. A reaction or a face goes with the body change, never alone. If the job's motion is too small to show (reading, reciting, a card flick, holding a tray), change the task to one of the same job with a big motion (see brief.md).
- **The tool or object in one frame only**: name the tool and the object in BOTH `a` and `b` ("the needle pushed in, the shirt in her left hand" / "the needle pulled out at arm's length, the shirt in her left hand"). A B line that only "checks" or "admires" the result dropped the tool; keep the tool in hand.
- **Doubled props** (a second pestle, a second bow, two blades from one fist): count them in the line ("her one fiddle bow", "one pestle") and keep each hand's item named.
- **A stowed weapon missing**: optional; you may move it to where the model draws it more reliably ("leaning upright against her hip", "planted upright beside him") or leave it.
- **Props running into the box line** (a rack, a net flung wide, a long plank, a stack): make the object small and close in front of the feet ("one short plank", "a knee-high stack in front of his boots"), and keep the motion inside the figure's width.
- **Wind-up or serious crossing a box line**: rewrite that slot so the weapon stands upright, hangs straight down beside the leg, or is held across the body inside the figure's width (rules: "Wind-up" and "Every narrow-box pose fits its one cell").
- **Hands or skin drifting** (a dragonkin's hands drawn as human hands, a furry man's chest bald): name the trait in the work line ("his scaled clawed hands").
- **SFW faults in the hurt box or outfit drift**: these are mostly chance; the row is redrawn anyway. Don't change `clothes` (the splash already shows them). If the hurt line itself invites it, keep the tears to sleeves, hem and outer layers.

Keep every rule of pose-writer-rules.md: feet named in `pose`; `_kit` and `_companion` nouns in the `pose` line; no "over/on his shoulder", "across his shoulders", "overhead", "above his head", "raised high", "held high", "skyward"; pose 15 to 35 words; the trade value unchanged.

## Output

A JSON array to the output file named in your task, one object per changed slot:
`{"id": "<race>-<gender>/<key>", "path": "poses.work" | "poses.windup" | "poses.serious" | ..., "new": <the new value: the full {trade, pose, a, b} object for poses.work, a string for the others>, "why": "work2 fix: <checker's fault> -> <what you changed>"}`

Every row in your part file gets at least its work slot rewritten (even when only a and b change, give the full object). Write only your output file. Self-check with a script before you finish: every id present; kit/companion nouns in pose; no forbidden phrase; feet word; 15 to 35 words; trade unchanged. Then reply with the count and three sample rows (before and after).

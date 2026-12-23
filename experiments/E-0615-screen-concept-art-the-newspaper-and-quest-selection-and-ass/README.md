---
id: E-0615
title: Screen concept art: the newspaper and quest selection and assignment
date: 2026-12-22
status: done
type: lab
question: What do the week's paper and the quest board (selection and assignment) look like as the finished game's screens, painted as concept art?
verdict: works: the paper (three weeks and the story popup), quest selection (full, early, complications) and assignment accepted (pt 2033); final concept art pt 2056 (finals pts 2038-2053) in docs/img/concept-art/screens/
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer named the next concept art (D-1103 pt 1978): the newspaper and the quest selection and assignment screens; the merc moment and thralls at home are already covered by the Hold and fort concepts. Each screen is drawn as one painting of the whole screen as the finished game would show it, carrying the screen's settled content: the paper (pts 468, 1558, 1638, 1639, 1867; `v5/src/web/screens/Paper.tsx`) and the board with the briefing (presentation.md "The board", quests.md "The quest card", `Board.tsx`). The designer's verdict on each picture decides the next round.

## Setup

Round 1, `make-r1.py` writes `prompts/{N1,Q1,Q2}.txt`; `draw.sh <id> [refs]` (from E-0612) draws each on the Codex subscription (gpt-image via `codex exec`), 1672x941.
- **N1, the week's paper:** the masthead, the twelve-week calendar strip, the lead story's picture across the wide left column (a spice caravan at the gate, 3 stars), its effect chips, the merc's comment, three news cards; This week and Coming up on the right. No reference picture.
- **Q1, quest selection:** four contract posters (easy, medium, hard, nightmare), each a window onto its place with its foes and the glowing boss, over the dimmed world map with numbered pins and leader lines; the hovered card's route lit. Refs: `raw/ref-crypt-fight.jpg` (crypt-4, the quest finish), `raw/ref-world.jpg` (the game's world map).
- **Q2, assignment:** the picked poster (the Crypt) wide as the briefing stage, two mercs in their seats and one empty, the Power gauge toward the target; the route, foes and reward on the right; the unit tray with a merc card being dragged to the empty seat. Refs: crypt-4, `raw/ref-03G.png` (sprite style), the world map.
- One interface style for all three (cream parchment cards, dark oak frames, brass trim), Claude's draft for the designer to judge. A few short quoted labels are the only text; no crosses (no plus signs or X buttons); adults only.
- Checks: two zero-context Opus prompt readers before drawing; Haiku reads after (text transcription, crosses, ages, layout).

## Result

Round 1 (2026-12-22): the readers' 44 fixes (`fix-r1.py`: cross-proofing (plank gate, rayless sun disc, rounded headstones, the knight's spear, a tent for the rest node, a crown for the chalice, a healer for the priestess), adult wording for the small figures, the text rule "in this description", the lead picture as a 5:2 banner, pins in the open band, five route nodes) went in before drawing. All three drew first try (about 2 minutes each). Samples: `samples/N1c.jpg` (the paper), `samples/Q1b.jpg` (the board), `samples/Q2.jpg` (the briefing).
- **Haiku reads:** every quoted label spelled right on all three, no garbled text; the grey strokes stand in for the rest. Everyone adult. Layout as asked: the paper's twelve calendar tiles, the lead picture across the left column, This Week and Coming Up on the right; the board's four posters (Medium glowing, its route lit to pin 2, a leader line to each pin); the briefing's two mercs and the empty dashed seat, the Power bar 190 toward 240, the five-stop route and the chest, seven tray cards with the catfolk's lifted toward the seat.
- **Fixed after drawing:** the paper's two banner poles by the gate had crossbars (a + each): a pixel patch left a faint bar, so an edit (`prompts/N1p.txt`) made them pennant poles, blended back with `softbox.py` (N1c), clean on a zoomed read. On the board a tiny four-point glint on the Easy ribbon and a stray letter "T" on the Hard poster's faction tab were painted out with `patch.py` (Q1b).
- **Off from the prompt:** the briefing's skeleton knight is a third skeleton with a spear, barely taller and not glowing; the orc holds a club, not an axe; the healer's head covering reads as a shawl (not a nun's veil).
- On the Quest concept art page as the tab "Screens, round 1" (https://claude.ai/artifact/5Wi1xdTFkGcrPEXomZgMrp), for the designer's look.

Round 2 (2026-12-22, pt 1984): several layouts each, `make-r2.py` (the readers' fixes folded in: geometry checked on 1672x941, cross-proofing, threat cards with no level or stars). Eleven drawn first try:
- **The paper, four:** A split front page (picture left, words right), B picture first (full height, sidebar), C classic broadsheet (three columns), D a busy week (stories sized by stars). The event picture's people are not the mercs; the mercs it touched are faces beside it (Haiku: none matches a painted person, except D's wolves merc, redrawn as a huntress).
- **Quest selection, four, seven cards** (the War Room's five and two threats): A posters in a row over the map, B cards pinned on the map with a detail panel, C a list with the picked quest large, D the war table.
- **Assignment, three, about forty mercs:** A the stage over a face grid with filters, B the stage beside a list sorted by fit, C suggested squads and the company grouped by the room they work in.
- **The 3:2 picture:** the model drew the paper's picture frames at 1.87 (A), 1.37 (B), 1.69 (C), 1.97 and 2.10 (D's small ones), and only D's lead near 1.51. `fit32.py` trims each to a true 3:2 inside its frame (snapping to the frame's ink border); `fills.py` fills what that frees with page parts: a column of text strokes beside A's picture, C's twelve-week calendar row above B's. A bare gap read as unfinished to Haiku; the fills read as part of the page.
- **Fixed after drawing:** the scarred merc's scar read as an X in B, C, D: an edit made it a single line (A, B, D) or removed it (C), blended in at the portrait (`softbox.py`). A hooded bandit on board A's first poster read as a teen: an edit gave him a stubbled jaw and a heavy build. All checked on zoomed Haiku reads.
- **Off from the prompts, left as drawn:** the grid printed made-up levels (Lv 51-58, the game's soft cap is 20); the list and groups print invented scores and room names; roster faces repeat across the three; board labels all spelled right.
- On the page as the tab "Screens, round 2", for the designer's picks.

Round 3 (2026-12-22, pts 1996, 1998-2000): the picks refined with v5's information, `make-r3.py` (+ `fix-r3.py`, `fix-r3b.py`, the readers' and the designer's fixes). A first draw (`raw/pics/*-v0.png`) still had placeholder strokes and round faces and was set aside; the redraw:
- **PC, the paper (layout C):** the lead's mercs as sprites on its picture in event-picked poses (work, celebrate), as v5's EventCast; the left column's notices and news with sprites in their poses (leisure, hurt, sitting together, work, celebrate); Coming Up as "1w" to "7w"; real text everywhere; a square face; decoration under Coming Up (an unrelated turnip story and two adverts). Its picture came out at 1.72 and was trimmed to 3:2 keeping the cast's side, centred (`fit32.py`, now `left>centre`).
- **QS, quest selection:** the list (five rows, the rest scrolls), the map with seven pins and the lit route, the picked quest's card with v5's poster facts (requester and their words, difficulty and level, win odds and verdict, injury chance, weak / resist and mods, the route's odds, gold and loot, the squad size, Choose Squad).
- **QB3, assignment (layout B):** the stage with the seats in order (seat 1 at the front), the route with odds and who takes the check, v5's slot under each seat (face, HP, place bonus, item, Power, injuries, matchups, the check skill), the summary (win ring, injury chance, gold with the charm bonus, work lost at home, Clear, Auto-Pick, Send), the roster sorted by fit with real names and levels.
- **Checks (Haiku):** every label right on all three, no placeholders, no crosses (the hourglass reads as a timer), everyone adult, faces square. The model added "Seat 1/2/3" labels (kept) and drew the farm tool as an axe.
- **Marked copies (`annotate.py`, `marks/*.json`):** magenta dashes for what clicks, blue with an arrow for what scrolls, numbered; boxes from Haiku's reads on a pixel grid, each checked on the marked copy. The legend on the page says what each click does and whether v5 does it already or it is Claude's proposal. Gold markers were dropped because the game's own seat badges are gold.
- On the page as the tab "Screens, round 3".

Round 4 (2026-12-22, pt 2001): `make-r4.py` + `fix-r4.py` (the readers' fixes, applied to the rendered prompts), seven pictures, all first try:
- **PD, the paper fixed:** the caravan without a cast or Go (not about the company's people; Go only where an event's answer has a screen, D-1150); the comment kept; the calendar in four-week seasons with their names; Coming Up "1w" to "5w"; the filler (a turnip story, one advert) in the right column's spare space. Picture drawn at 1.76, trimmed to 3:2.
- **PP1, PP2, click results:** a news story (New Lovers) as a popup: its picture with its cast, line, the two mercs' faces with Mood and Lovers chips, Close; next week's raid as a popup: picture, line, what is lost if nobody goes, the quest that answers it, To the Quest Board, Close. Pictures drawn at 2.0 and 2.1, trimmed to 3:2; a weathervane in PP2's dimmed background read as a cross and was blurred out.
- **QA4, QB4, quests at a glance:** rich rows beside the map (five rows, the list scrolls), or seven full posters beside the map; each contract shows the faction (or "Company work"), difficulty and level, weak and resist, mods, route, win chance, injury chance, reward and seats; only the picked quest shows each route stop's odds (the readers: 35 near-identical percentages garble). The threats show their deadline and what is lost. QA4 added column headings on row 1 with Claude's working words ("Seal", "Heart"); QB4's Thrall Escape poster is nearly blank.
- **SA, SB, the generic selector:** v5's unit tray (filters All / Idle / Hurt / Can level / Thralls, sorts Place / Power / Level, cards with a square face, level, health, name and a fact line of Power with a match arrow), as a side panel or as the bottom tray; no arrow on level chips. SA's work-lost chip came out unlabelled.
- **Checks (Haiku):** every label right, no placeholders, no crosses, everyone adult, faces square; markers checked on each marked copy (three moved).
- On the page as the tab "Screens, round 4", clean and marked copies with legends (`page-r4.py`).

Round 5 (2026-12-22, pts 2007, 2011): `make-r5.py` + `fix-r5.py` (the readers) + `fix-r5b.py` (faction notices, full threat facts); three pictures; no marked copies (the designer: the numbered markers are not concept art).
- **PE, the paper:** every story picture fills its frame with its title over it; the left column as eight minor-news picture tiles, more below; the lead without a cast; four-week seasons; the filler in spare space. Off: the tiles' mercs came out painted in, not as outlined sprites; the lead's frame is about 1.76 (left full-frame, as asked).
- **QC5, quest selection:** posters three across, six visible, the seventh scrolls; each a quest notice on its giver's paper (company cream with a tack, the Elven Woods' pale green with vines and leaf and crescent symbols, the Wolfkin Tribes' rough hide with claw scratches and a bone fang, the Southern Isles' saffron with teal waves, the threats' dark red); the threats with every fact plus the deadline and "If nobody goes" (v5: events/threats.ts; rounds 4 and 5 had cut them by mistake); the map's points with lines to small tags, none crossing. A first draw before the faction note was set aside (`raw/pics/QC5-v0.png`).
- **SQ5, assignment:** seven quest tabs to switch; the picked quest's card at the left; the stage, seats and summary in the middle; the selector with icon filters that toggle on their own and its sort menu open with every skill as an icon, sorted by Survival. Off: the faction tabs got only a thin coloured edge; the Wolfkin card's paper came out tan. First draw set aside (`raw/pics/SQ5-v0.png`).
- **Checks (Haiku):** every label right, no placeholders, no crosses, everyone adult, faces square.
- On the page as the tab "Screens, round 5" (`page-r5.py`).

Round 6 (2026-12-22, pt 2014): `make-r6.py` + `fix-r6.py` (the readers), four pictures, first try:
- **PFA, a quiet week:** a small lead (First Frost, no cast), two minor news in one column, the rest filler (three adverts, two unrelated stories).
- **PFB, a week about the company:** the lead (Brawl in the Mess Hall) with its cast as outlined sprites on its picture (an orc, a bearded merc, a thrall kitchen hand); the minor news in one column, each with its cast; no filler (page full). The hall's ceiling braces and an overturned table crossed into X shapes: an edit (`prompts/PFBx.txt`) blended in three boxes around the title and the sprites (PFBf), clean on Haiku's read.
- **QC6, quest selection:** each faction's notice a different object (cream notice with tacks; elven vellum with vines; wolfkin hide on a branch with a fang; isles harbour bill; charred nightmare parchment; torn red threat posters with nails); the raid laid out like every quest. Off: the isles bill reads cream more than saffron.
- **SQ6, assignment:** full-size tabs scrolling right (the seventh cut off under an arrow); icon filters and one closed sort button. Off: the tabs again only a coloured edge, not their faction's paper.
- **Checks (Haiku):** every label right, no placeholders, no crosses after the fix, everyone adult.
- On the page as the tab "Screens, round 6" (`page-r6.py`).

Round 7 (2026-12-22, pt 2017): `make-r7.py` + `fix-r7.py`, two pictures, first try:
- **PFA2, the quiet week fixed:** the lead ends with a merc's comment; all filler as small ink engravings (parallel shading, no cross-hatching), its words in a small brown serif (came out darker than asked).
- **QC7, quest selection:** round 6's papers with a brass pin on every notice; no row labels; each check carries one outcome badge (recruit, heal, injure, gate seen; the coin on Robbers' Woods' key missing); candle timers in place of hourglasses (an X silhouette).
- **Checks (Haiku):** every label right, no crosses, everyone adult.
- On the page as the tab "Screens, round 7" (`page-r7.py`). The company-week paper (PFBf) and assignment (SQ6) stand from round 6.

Round 8 (2026-12-22, pt 2021): `make-r8.py`, two pictures, first try (no prompt readers: small changes from round 7):
- **PFC, a week with no events:** one big unrelated story in the centre (a two-headed calf) with brown text and the merc's comment; filler only in the left column. Drawn as a colour painting with fence posts crossing rails and a steeple tile; an edit (`prompts/PFCx.txt`) made it a brown-ink engraving with a stone wall and a plain round tower, blended into the picture's frame (found from its border lines) and the tile (PFCf).
- **QC8, quest selection:** every goods reward with its count (grain 20, gem 1, furs 12, crystal 2, logs 40); a captive reward on Robbers' Woods as a bandit's face with two stars. The crown came without a count.
- On the page as the tab "Screens, round 8" (`page-r8.py`).

Round 9 (2026-12-22, pt 2024): `make-r9.py`, two pictures, first try:
- **PFD, the no-events week in the common layout:** an ordinary unrelated story (the old mill at Ashford) in the usual lead frame with its title over it, no merc comment, the right column only This Week, Coming Up and the button, filler only in the empty minor-news column. Drawn in colour; an edit (`prompts/PFDx.txt`) made it a brown-ink drawing (solid wheel, no spokes), blended into the picture's box only (PFDf).
- **QC9, the cards rearranged:** squad size on the window's top-right, the win seal beside the name, the bottom row only the injury chance and the reward with counts; nothing squeezed (Haiku).
- On the page as the tab "Screens, round 9" (`page-r9.py`).

Round 10 (2026-12-22, pt 2025): `make-r10.py`, two pictures (QC10 took two tries; the first returned no image):
- **PFE, the no-events week:** the unrelated story a brown-ink picture only, no title, no words, four grey placeholder bars under it (the designer's exception to pt 1998 for this decoration).
- **QC10, one card layout:** every card banner; picture (difficulty top-left, squad size top-right); name; the win seal and the injury heart side by side; weak, resist, then mods in one row; route; rewards with counts. Haiku: the same order on every card.
- On the page as the tab "Screens, round 10" (`page-r10.py`).

Round 11 (2026-12-22, pt 2028; the paper accepted): `make-r11.py`, one picture, first try:
- **QC11, the win stamp:** each card's body in two parts, the win chance a big upright red wax stamp at the right with the injury heart under it, the name, foes row, route and rewards stacked at the left; the same on every card, nothing cramped (Haiku). Off: the gate badge (iron door) came out arched like a tombstone; the captive shows three stars.
- On the page as the tab "Screens, round 11" (`page-r11.py`).

Round 12 (2026-12-22, pt 2031): `make-r12.py`, one picture, first try: **QC12**, the win stamp over the window's bottom-right corner, the injury heart under it beside the name and foes row, the route on its own full-width row, the rewards under it; the same on every card (Haiku). On the page as the tab "Screens, round 12".

Quest board QS used one built-in Codex image generation with `prompts/QS.txt` verbatim, followed by the quest fight and world map references in that order. The opaque 1672 × 941 PNG is in `raw/pics/QS.png`, verified byte-for-byte against the generated file. The design review is pending.

SQ5 used one built-in Codex generation with `prompts/SQ5.txt` verbatim and the quest fight and Shaded Mini G sheet references in that order. The opaque 1672 × 941 PNG in `raw/pics/SQ5.png` matches the generated file byte-for-byte. The sort menu sits above the first row of portraits. Design review is pending.

QC6 used one built-in Codex generation with `prompts/QC6.txt` verbatim and the quest fight and world map references in that order. The opaque 1672 × 941 PNG in `raw/pics/QC6.png` matches the generated file byte for byte. Design review is pending.

Finals (2026-12-22, pt 2038): `make-final.py` builds six prompts from the accepted ones (PFA2, PFB, PFE, QC12, SQ6, and round 4's popup PP1) with the leftovers fixed and the set made consistent: one week, the same Snow Wastes numbers on the board and in assignment (58% win, 35% injury, route 88/70/76/61, 340 gold, 12 furs, 2 crystals), assignment's card in the board's layout with the requester's line, its tabs cut from each quest's own paper. Two zero-context Opus readers; their fixes that lower a risk without moving an accepted layout were folded in (the mods stay on the foes row, pt 2025). Six drawn first try (FPA took two: the first returned no image), then:
- **FPA-s, the quiet week:** the filler's captions came out dark brown again; `soften.py` pulled their ink about half way to the paper (pale tea brown), boxes found by Haiku on a grid and refined from the ink rows.
- **FPBf, the company week:** a brawler's vest laced in an X and a kitchen hand who read 20-30; an edit (`prompts/FPBx.txt`) gave a plain vest and a stubbled man in his thirties, blended in at the two figures (`softbox.py`).
- **FPEf, the no-events week:** the mill wheel had a hub with spokes crossing it and some crossing timbers; an edit (`FPEx`) made a solid board disc, plain eaves, parallel shading, blended into the picture's frame (found from its border lines).
- **FPPf, the popup:** the first draw (FPP) painted the couple into the picture at full size; redrawn (FPP2) with the cast as sticker-outlined sprites standing on the picture; its dimmed backdrop blurred further in the pixels so nothing reads as print.
- **FQBf, quest selection:** the model added a second row of seat circles at the end of every reward row; an edit (`FQBx`) removed them, merged in padded boxes. The gate badge is flat-topped; the Snow Wastes notice still reads cream more than hide, as in QC12.
- **FASf, assignment:** an edit (`FASx`) gave Odo and Tamsin the popup's faces and the raid tab three skulls, merged at those spots.
- **Checks (Haiku, full picture plus six enlarged tiles, then zooms at each fix):** every label right, no placeholder print except the no-events bars, no crosses left, everyone adult.
Filed by `page-final.py`: `docs/img/concept-art/screens/` (six JPEGs), `samples/`, and the tab "Screens, final" on the Quest concept art page.

Finals, second pass (2026-12-22/23, pts 2039, 2040; the six accepted with these changes): `make-early.py`.
- **FQE, the early board:** Week 2, three quests (Robbers' Woods, Wolf Den, Old Barrow) in one row of the same grid, the board's planks bare below, three points on the map, the pointer on Old Barrow's Thorns icon with its tooltip ("Thorns" / "Foes hurt whoever hits them.", v5's words). One reader; its fixes (only this board's papers and badges, no timer chip) folded in. First try; Haiku: every label right, no extra print, no crosses.
- **FQBg, FASg, mods as icons:** edits (`FQBm`, `FASm`) turned the "Thorns", "Regenerating" and "Elite" chips into round icons (a thorny stem on red, a leaf on green, a crown on purple), merged at the chips. Off: Ember Lair's crown icon sits close to its heart's "70%".
- **FPAg, FPBg, FPEg, the masthead:** edits (`FPAn`, `FPBn`, `FPEn`) set "The Grey Lanterns Paper" and replaced the brass plaque with the edition line printed on the paper ("EDITION" over "WEEK 14"), merged across the masthead band (FPB's merge reached the band's bottom and right edge to drop the old plaque's last pixels). The rule breaks for the edition text, as on an old paper.

Finals, third pass (2026-12-23, pts 2047, 2049):
- **FPAh, FPBh, FPEh, the season:** edits (`FPAs`, `FPBs`, `FPEs`) put a round painted emblem in a brass ring (a blazing oak shedding leaves) and "AUTUMN" at the masthead's left, merged across the masthead band. A first, smaller version (an ink leaf) was stopped when the designer asked for something more visual.
- **FQC, a week of complications:** `make-complex.py` from FQB's prompt, six quests in Week 18 showing what v5 already has: conditions (Blizzard, Dread Fog, Favourable Omens, Blood Moon) as a badge on the picture's bottom-left with their effects, a faction's weird mod as a gold-ringed request icon with its tooltip ("Needs an elf", v5's numbers from `weirdText`), favour gained and lost in the rewards, and a conflict quest with the other side's emblem on a red ribbon. One reader (its fixes: no "x4" glyph, a palisade with no crossbeams, the plus in a favour count allowed); first try. Haiku: every label right, no crosses, everyone adult. Off: Moonwell Grove has a stray badge on its picture's corner; Ember Lair's crown reward has no count. The designer accepted it ("the quest one looks good").

Finals, fourth pass (2026-12-23, pt 2051): the season as the emblem alone (A) or a mural behind the title (B), the three papers in three seasons.
- **A:** `FPAa` removed "AUTUMN" (FPAi). The winter (Week 17) and spring (Week 21) papers took two edits each: `FPBa`/`FPEa` changed the emblem, the week, This Week (Midwinter Feast; Planting Fair, Spring Rains) and Coming Up (Blizzard; Late Frost), but every multi-change edit miscounted the calendar row (13 and 15 tiles, badges moved; also `FPBa2`, `FPEa2` with the count spelled out). A tile-only edit naming each of the twelve tiles (`FPBt`, `FPEt`) kept the frames and badges; `compose.py` took the masthead and right column from the first edit and the tile band from the tile-only one (FPBj, FPEj). The tiles reach to 28-32% of the height, below the prompt's 22%, so merge boxes are measured from the pixels.
- **B:** `FPAb`, `FPBb`, `FPEb` put a painted mural of the season across the masthead band, faded toward cream behind the title (FPAm, FPBm, FPEm). Haiku: titles crisp, no seams, no crosses.
- On the page: A as the three papers, B as three more pictures on the same tab; the designer picks.

Finals, fifth pass (2026-12-23, pt 2053): the designer picked the mural ("the one with background is very good") and dropped the calendar's season names ("it serve n purpose"). `unlabel.py` erased the names in the pixels (FPAn2, FPBn2, FPEn2): the label strip refilled as paper, a blend between the clean rows above and below with one grey grain at the paper's robust spread, the season rules kept (a rule is a column still dark in the clean rows below the names; testing the strip itself kept tall letter stems). Three passes to clean: a mask of dark letters left pale letter-shaped ghosts; a whole-strip fill with colour noise speckled; the grey robust grain reads as plain paper (Haiku). Erasing the names left an empty strip of paper under the masthead (40-45 px); the designer rightly called it wasted space. Fixed: an edit per paper (`FPAx`, `FPBx2`/`FPBx3`, `FPEx2`) carried the mural down through the strip, taken down to its own double rule, which now sits on the calendar's top rule (FPAp, FPBp, FPEp). Measured, every title then sat high in the taller band (6 px above, 37-54 below); an edit per paper (`FPAx4`, `FPBx4`, `FPEx4`) moved it to the middle, taken above the calendar (FPAq, FPBq, FPEq: 18-38 px above, 25 below). A pixel move of the title (`movetitle.py`) was tried first and dropped: its matte speckled the letters and streaked the cream. Haiku on all three: no strip, no seam, titles centred and crisp, no crosses. These are the paper finals in `docs/img/concept-art/screens/`.

## Round 13: mercs comment on at most two of the news (pt 2162)

`make-r13.py`, `draw-r13.sh`, `merge-r13.py`: edits of the accepted papers (E-0624's PA1m, PA2m, PA4m), only the changed area pasted back. A comment is a row under its news tile: the merc's face and a speech bubble. C1 the quiet week with one, C2 the company week with two, C4 the opened story with the comment its tile has. The lead story keeps its own. A first pass edited the older papers without the rarity look by mistake (`raw/pics/old13`).

## Verdict

Accepted after twelve rounds (pt 2033): the paper's three example weeks (PFA2 quiet, PFBf company, PFE no events), quest selection (QC12) and assignment (SQ6), all in `samples/`. The rules they settle are D-1103 points 1978-2031. Lessons: the image model ignores a stated shape for a picture inside a picture (trim or fill afterwards); concept screens need real text or none (placeholder strokes rejected), each faction's notice as its own object, one fixed card layout, and the odds a player scans (win, injury) side by side and large.

## Next

Done: the finals are THE final concept art for the paper and the quest screens (pt 2056), in `docs/img/concept-art/screens/` and concept-art.md section 5. The interface pass after all the concept art (pt 1961) takes them up. Round 13 (comments on the news) is accepted (pt 2167) and replaces paper-1, paper-2 and paper-4 there; the quest screens are to be redone with side quests (pt 2160).

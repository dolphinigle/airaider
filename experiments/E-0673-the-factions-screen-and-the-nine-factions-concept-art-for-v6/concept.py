"""Round 7: the top bar thought out again, and the nine's column, as pictures -> prompts/bar-<a|b|c>.txt, col-<a|b|c>.txt; bash run-concept.sh draws them on Codex. A bar is drawn as two halves one above the other, twice its size; join.py puts them together on the screen"""
BAR = """The top bar of a fantasy company game's screen, drawn large, 3:2 landscape on a pure white ground. The bar is very long and low, so it is shown cut into two halves: the upper strip is its LEFT HALF, the lower strip is its RIGHT HALF, which continues it. Each strip runs across the whole width of the picture from edge to edge, straight and level, 118 pixels high in a picture of 1536 x 1024, with wide empty white between the two.

The first attached picture is the bar as it was before, in the same two halves: keep what it tells, its order, and above all how easily it reads: every thing has its own shape, its own colour, its own size, words where they help, and coloured gauge bars. What changes is that the bar is now SOLID, never see-through, and made in the game's print style, shown in the second attached picture: colour woodcut, bold carved dark lines, a few flat matte inks, handmade by a printer. No glow, no gloss, no bevel.

THE LOOK: {look}

Left half, from left to right:
1. the calendar: an autumn maple leaf with "Week" small and "14" big
2. what comes next: crossed swords with "Raid" and "in 2 weeks", in red
3. gold: a gold coin with "1,240"
4. Prestige: a purple shield with a white "3", a purple gem with "46" and a purple gauge half full
5. Morale: a yellow smiling face with a big "7.5", a small green arrow up, and a yellow gauge three quarters full
Right half, from left to right:
6. people: two small figures with a big "16 / 18" and under it small "12 mercs, 8 thralls"
7. Terror: an iron chain with a big "5.6", a small red arrow down, and a dark red gauge half full
8. Control: a grey round shield with "12 / 9" and the small word "Control"
9. captives: a barred cell window with "3 / 4"
10. two warnings as small round red badges: a bandage with "2", a sad face with "1"
11. a big button "End Week"
12. a small gear

The big numbers are the largest thing and all of the same strong old-style letter, clear at a glance; the small words are half their size. The things have different widths and clear space between them, so that nobody reads one long row of icons and numbers. Every item appears once. All words and numbers exactly as given; no other text. Background: pure white, opaque."""
B = dict(a="one long sheet of warm cream paper, cut straight, with a thin printed double line along its lower edge. Each thing stands on it as its own printed shape in its own flat colour: the calendar as a square calendar leaf with an orange head, the raid as a red pennant with cream words, gold as an ochre plate, Prestige as a purple plate, Morale and Terror as wide pieces with their gauge under the number, people on moss green, Control on slate grey. End Week is a big mustard-gold plate with dark words.",
 b="a dark walnut wood bar, flat and quiet, with a thin carved cream line along its lower edge. On it lie separate cream paper labels with clean edges, one for each thing, like tickets in a printer's tray; each label has a broad coloured head at its left with the icon in cream on it (orange calendar, red raid, ochre gold, purple Prestige, yellow Morale, green people, dark red Terror, slate Control, brown captives) and the number in dark ink on the paper at its right, with the gauge as a coloured strip along the label's foot. End Week is a big mustard-gold label with dark words.",
 c="one long sheet of warm cream paper, cut straight, with a thin printed double line along its lower edge. The icons are large colour woodcuts, almost as high as the bar, each a strong simple object with its own silhouette; no plates behind them. Three groups are clearly apart, with a small carved leaf ornament between groups: time (calendar and raid), wealth (gold and Prestige), people (all the rest). Gauges are bold printed bars with a dark outline under their numbers. The raid's words are red. End Week is a big red wax-coloured carved button with cream words.")
for k, v in B.items(): open(f'prompts/bar-{k}.txt', 'w').write(BAR.format(look=v))
COL = """A small part of a fantasy game's screen, drawn large as concept art, 2:3 portrait, on a plain flat dark brown ground. It is a very narrow column of nine peoples at the left edge of the screen, shown twice side by side. LEFT: the column as it usually stands, all nine small. RIGHT: the same column with the first people pressed: only its line has opened sideways into a wide plate, the other eight stay as they were.

The first attached picture shows the nine peoples' marks: take these exact marks, in this order from top to bottom: row one left to right, then row two, then row three. The second attached picture is a plain layout of the same thing: take from it only what stands where. The third attached picture is the game's print style: colour woodcut, bold carved dark lines, a few flat matte inks, cream paper, handmade by a printer. No glow, no gloss, no bevel.

THE LOOK: {look}

Each people has its mark, large and clear, and two numbers that overlap the mark: how much it likes the company at the mark's top right, and this week's change, a small green arrow up or red arrow down with a number, at its bottom right. From top to bottom:
96 and red ▼2
61 and red ▼2
34 and green ▲9
52 and red ▼21
38 and red ▼1
27 and red ▼1
18 and green ▲5
8 and green ▲3
-12 (in red) and green ▲10

The opened first line at the right, from left to right: the mark, the name "Northern Jarldom" with a gauge under it six tenths full and a small "160" at the gauge's end, a big "96", a red "▼2".

The numbers are strong, dark and easy to read at a small size. All nine are the same size, evenly spaced, tidy and handsome. All words and numbers exactly as given; no other text."""
C = dict(a="each people is a small cloth pennant hanging from a slim dark wooden post, in the people's own colour (from top to bottom: slate blue, deep navy, brick red, amber, earth brown, plum purple, leaf green, charcoal black, dark moss green), its mark printed on it in cream. The favour stands on a round cream paper seal, the change on a small cream tag below it. The opened one is the same pennant pulled out long to the right.",
 b="one slim upright strip of cream paper cut straight, with a thin printed double line along its right edge. Each people is a round printed medallion in its own colour (from top to bottom: slate blue, deep navy, brick red, amber, earth brown, plum purple, leaf green, charcoal black, dark moss green) with a dark carved ring, its mark in cream within; thin leaf ornaments between the medallions. The favour stands on a small dark round button with cream digits, the change on a small cream tag under it. The opened one is a cream paper plate with a dark carved frame that grows out of its medallion.",
 c="each people is a separate small card of cream paper cut straight, like a printed playing card laid on its side, with a broad edge in the people's own colour at its left (from top to bottom: slate blue, deep navy, brick red, amber, earth brown, plum purple, leaf green, charcoal black, dark moss green); its mark is printed large in full colour. The favour stands in a corner plate of the people's own colour with cream digits, the change in plain coloured digits on the paper below it. The opened one is the same card, long, with the same coloured edge.")
for k, v in C.items(): open(f'prompts/col-{k}.txt', 'w').write(COL.format(look=v))

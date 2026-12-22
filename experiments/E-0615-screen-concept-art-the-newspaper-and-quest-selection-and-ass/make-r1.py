# E-0615 round 1 (D-1103 pt 1978): three screens as concept art, each one painting of the whole screen as the finished game shows it.
#   N1 the week's paper (pts 468, 1558, 1638, 1639, 1867; Paper.tsx): the calendar on top, the lead story's picture across the wide left column,
#      This week and Coming up in the narrow right column.
#   Q1 quest selection (presentation.md "The board", Board.tsx): the contract posters over the dimmed world map, pins and leader lines.
#   Q2 quest assignment: the picked poster wide as the briefing stage, the squad seats filling, Power toward its target, the unit tray.
# Content rules: adults only; no crosses (no plus signs, X close buttons, sword crossguards); a few short exact labels only.
import os
here = os.path.dirname(os.path.abspath(__file__))

UI_STYLE = ("The interface style, the same on every panel: a dark fantasy mercenary game drawn like a polished Japanese mobile RPG. Panels float over "
            "the background, each a clean rounded card of warm cream parchment with a thin dark oak frame and a thin brass trim, a soft shadow under "
            "it. Headings in a bold readable serif, dark brown ink on the parchment; small labels in a plain bold sans-serif. Every label is "
            "horizontal, large enough to read at a glance, and high contrast against what is behind it. Icons are small painted pictures in the same "
            "anime finish, round or square, never flat clip art. Numbers sit in chips: a rounded pill with its icon on the left and the number on "
            "the right. The game's colours: parchment cream, dark oak brown, brass gold, deep navy for shadows, green for good and red for bad.")

ILLU = ("Every painted picture inside a panel is in this game's illustration finish: richly detailed Japanese mobile RPG anime art, smooth digital "
        "colouring, sharp controlled linework, hard-edged cel shadows and glossy highlights, expressive anime eyes, textured lived-in materials, "
        "layered light and shadow with clear rim lighting.")

FACE = ("A face portrait is the head and shoulders of a grown adult in the illustration finish, turned slightly, in a round frame with a thin "
        "brass rim.")

RULES = ("Every person shown is a grown adult with an adult face and build. No cross shapes anywhere: no plus signs, no X marks, no close "
         "buttons with an X, no crossed weapons, no swords with crossguards; arrows, triangles, stars with five points, circles and T shapes are "
         "fine. Every glow is round and soft-edged. The only words and numbers on the screen are the ones written in quotation marks below, each "
         "spelled exactly as written and shown once; every other line of small print is drawn as soft grey strokes with no letters.")

# ---------------------------------------------------------------- N1: the week's paper
N1 = f"""A screenshot of the full game screen, 16:9, the start-of-week newspaper of a fantasy mercenary company management game. The paper opens by itself as each week begins: it tells the player what happened to the company and what is coming.

{UI_STYLE}

The whole screen is one broadsheet newspaper laid flat, edge to edge: warm cream newsprint with fine dark ink rules between its columns, a faint paper grain, its corners slightly worn. The layout, top to bottom:

1. The masthead, a band across the top 9% of the screen: at the left the title "The Week's Paper" in a large bold blackletter-style serif, dark brown ink; at the right a brass chip reading "Week 14". A thin double ink rule under the band.

2. The calendar, a strip just under the masthead across the full width, about 11% of the screen's height: twelve small square tiles side by side, the coming twelve weeks, each tile a tiny painted landscape of the season, the first seven in autumn oranges and golds, the last five white with snow. The first tile, this week, has a bright brass border and a soft glow. Four tiles carry one small round icon badge in their corner: tile 2 a red badge with a burning torch (a raid), tile 4 a purple badge with a paper lantern (a festival), tile 6 a blue badge with a war banner (an envoy), tile 8 a white badge with a grey snow cloud (winter).

3. Under the calendar, two columns: a wide left column, about 66% of the width, and a narrow right column, about 30%, a fine ink rule between them.

The wide left column, top to bottom:
- The lead story's picture, spanning the whole width of the left column, about 3:2 wide-format cropped to about 45% of the screen's height, framed by a thin dark ink border: a painted event scene in the illustration finish. A southern spice caravan has arrived at the company's stone fort on an autumn afternoon: two laden camels with striped saddle blankets and bundles of green herbs, a broad bearded caravan master in his fifties in a deep red robe and turban bowing in greeting, and two of the company's mercenaries at the open wooden gate: a tall red-haired Northern shieldmaiden in her thirties in mail with a round shield on her back, and a grey-furred wolfkin man in his forties with a wolf's head and a brown coat. Golden low sun, long shadows, falling leaves.
- Under the picture, the headline in large bold serif: "Spice Caravan at the Gate", followed by three gold five-pointed stars in a row.
- One short line of story under it, in a smaller serif: "Southern traders paid in herbs to rest at our walls."
- A row of effect chips: a green chip with a painted bundle of green herbs and "129"; a gold chip with a painted gold coin and "40"; a chip with two tiny round face portraits of the two mercs in the picture.
- The merc's comment, a slim strip: a face portrait of the red-haired shieldmaiden at the left, and beside it a white speech bubble pointing at her with "Herbs again? I wanted wine."
- At the bottom of the column, three small news cards side by side, each a small square painted picture on the left and a two-word title on the right in bold sans-serif: a picture of two faces with a small pink heart and "New Lovers"; a picture of a glowing anvil and "Smithy Upgraded"; a picture of a broken bandit hood on the ground and "Raid Repelled".

The narrow right column, top to bottom:
- A card headed "This Week" with three rows, each a round painted icon, a short label and a small coloured triangle at the right: a basket of apples, "Harvest Fair", a green triangle pointing up; a frosted blue leaf, "Cold Snap", a red triangle pointing down; an iron ingot, "Iron Scarce", a red triangle pointing down.
- A card headed "Coming Up" with four rows, each a small brass week tag at the left, a round icon, and a short title: "W15", a red torch icon, "Bandit Raid" in red; "W17", a purple lantern icon, "Moon Festival"; "W19", a blue war banner icon, "Jarl's Envoy"; "W21", a grey snow cloud icon, "Winter Comes".
- At the bottom right corner of the screen, a large rounded brass button with "To the Hold" in bold dark lettering and a small arrow pointing right.

{ILLU}

{FACE}

{RULES}"""

# ---------------------------------------------------------------- Q1: quest selection
Q_MAP = ("The second picture attached is this game's world map. It is the background of this screen: the same painted map with the same land, coasts, "
         "mountains and colours, filling the whole screen behind the panels, dimmed to about half its brightness with a dark navy vignette at the "
         "edges so the panels stand out. Take only the map from it.")

Q1 = f"""A screenshot of the full game screen, 16:9, the weekly quest board of a fantasy mercenary company management game. The player picks one quest a week for a squad of their mercenaries; the board shows this week's contracts, each one a poster that is a window onto its place.

Two pictures are attached. The first is a quest painting from this game: it sets how a quest's place and its little figures are painted on each poster, the super-deformed anime figures about 2.5 heads tall with bold dark outlines and clean cel shading, the place richly painted behind them. Take only the finish from it. {Q_MAP}

{UI_STYLE}

The layout:

1. A slim header bar across the top 7%: at the left "Quest Board" in bold serif on a dark oak strip; at the right a brass chip reading "Week 14".

2. Four contract posters side by side across the upper part of the screen, from 9% to 66% of the screen's height, evenly spaced with small gaps, the map showing between them. Each poster is a tall parchment card with a dark oak frame, a coloured ribbon across its top naming its difficulty, a round numbered brass badge at its top-left corner, and a red wax seal at its top centre. Its upper half is a painted window onto its place, in the first picture's finish: the place's land, its foes standing in a short line facing left, the strongest foe at the right with a soft round glow around it, and the prize, a small gold-banded chest, half hidden in the background. Its lower half, on the parchment: the quest's name in bold serif; a row of chips: a level chip, the stars, the squad's seats as small round empty seat rings; a row of reward chips; a row of two small round element icons, one marked with a green triangle (its weakness) and one with a red triangle (what it resists). The four posters, left to right:
   - Poster 1, a green ribbon with "Easy", badge "1": a sunny green forest with a log palisade camp, three ragged bandits with clubs and a hatchet, the bandit chief glowing. Name "Robbers' Woods". Chips: "Lv 6", two gold stars, two seat rings. Rewards: a gold coin chip "120", a small wooden crate chip. Elements: a flame icon with a green triangle, a wind swirl icon with a red triangle.
   - Poster 2, a blue ribbon with "Medium", badge "2": a crumbling crypt among dead trees at dusk, three skeleton warriors with rusty shields, a tall skeleton knight glowing pale green. Name "The Crypt". Chips: "Lv 7", three gold stars, three seat rings. Rewards: a gold coin chip "210", a small purple gem chip. Elements: a sun icon with a green triangle, an ice crystal icon shaped like a hexagon with a red triangle. This poster is the one the pointer rests on: it is lifted slightly, larger by a tenth, with a warm gold glow around its frame.
   - Poster 3, an orange ribbon with "Hard", badge "3": snowy mountain slopes in falling snow, a dire wolf and a lynx, a huge cave bear glowing. Name "Snow Wastes". Chips: "Lv 8", four gold stars, three seat rings. Rewards: a gold coin chip "340", a small iron-bound chest chip. Elements: a flame icon with a green triangle, an ice crystal hexagon icon with a red triangle. A small blue war banner tag on its ribbon: a faction's quest.
   - Poster 4, a deep purple ribbon with "Nightmare", badge "4": a red volcanic cave mouth, two horned lava imps, a great black drake glowing red. Name "Ember Lair". Chips: "Lv 10", five gold stars, three seat rings. Rewards: a gold coin chip "800", a gold relic chalice chip. An hourglass chip "3 weeks left" under the ribbon.

3. The map window: from 68% down to the bottom of the screen, the panels leave the map open. On it, the company's fort as a small glowing stone keep icon near the centre-left, and four round numbered brass pins, 1 to 4, at the four quests' places: pin 1 in green forest near the fort, pin 2 among grey hills, pin 3 high in white mountains to the north, pin 4 on a red volcanic rim far east. A thin faint leader line runs from the bottom of each poster down to its pin. Pin 2's route is lit: a dotted gold path from the fort to pin 2, pin 2 glowing.

4. At the bottom right corner, a small dark oak button with "Skip Week".

{ILLU}

{RULES}"""

# ---------------------------------------------------------------- Q2: quest assignment (the briefing)
Q2 = f"""A screenshot of the full game screen, 16:9, a fantasy mercenary company management game, the moment after the player picks a quest: the squad is being chosen for it. The picked quest's poster opens wide as the briefing stage, the mercs the player puts in the squad walk into their seats on it, and the squad's power fills toward what the quest needs.

Three pictures are attached. The first is a quest painting from this game: it sets how the quest's place and its figures are painted on the stage, super-deformed anime figures about 2.5 heads tall with bold dark outlines and clean cel shading, the place richly painted behind them; take only the finish from it. The second is a character sprite sheet from this game: every little figure on the stage is drawn in exactly that sprite style; take only the drawing style from it. {Q_MAP.replace('second picture', 'third picture')}

{UI_STYLE}

The layout:

1. A slim header bar across the top 7%: at the left a small dark oak tab "All Quests" with an arrow pointing left; then "The Crypt" in bold serif, a blue ribbon chip "Medium", a chip "Lv 7" and three gold stars.

2. The briefing stage, a wide panel at the left, from 9% to 62% of the screen's height and from 2% to 64% of the width, framed in dark oak with brass corners: the quest's place painted in the first picture's finish, side-on like a side-scrolling RPG, a crumbling crypt among dead trees at dusk, violet sky, low green mist. On its right half, facing left, three skeleton warriors with rusty round shields and a tall skeleton knight glowing pale green, all in the sprite style. On its left half, facing right toward the foes, three seats marked on the ground as glowing brass rings:
   - seat 1 holds a tall human priestess in her thirties, white and gold robes, a staff topped by a plain sun disc, standing proudly;
   - seat 2 holds a big green-skinned orc man in his forties, heavy fur and iron armour, a huge two-handed axe resting on his shoulder;
   - seat 3 is empty: a dashed glowing ring with a faint upward arrow, waiting.
   Under each filled seat, a small chip: under the priestess a green chip with a sun icon and a green triangle (she is strong against these foes); under the orc a grey chip with a level chip "Lv 7".
   Along the bottom edge of the stage, a wide power gauge: a long rounded bar, its left 80% filled with glowing gold, a brass tick mark standing at about 95% (the power the quest needs), a clenched fist icon at its left end and the chip "Power 190 / 240" at its right end.

3. The quest's details, a tall card at the right, from 9% to 62% of the height and from 66% to 98% of the width:
   - "The Route" heading, then the route as a row of seven round node icons joined by a dotted line, left to right: a red badge with a hand axe (a fight), a blue badge with an open eye (a check), a red badge with a hand axe, a green badge with a camp fire (a rest), a blue badge with an open eye, a red badge with a hand axe, and a larger purple badge with a horned helmet (the boss), then a small gold chest at the end.
   - "Foes" heading, then a row: a small skeleton face icon, a sun icon with a green triangle, an ice crystal hexagon icon with a red triangle.
   - "Reward" heading, then two chips: a gold coin chip "210" and a purple gem chip.
   - At its bottom, two buttons side by side: a dark oak button "Auto-Pick" and a large glowing brass button "Send".

4. The unit tray, a dark oak bar across the bottom 34% of the screen, holding a row of seven merc cards side by side. Each card is a small parchment card: a big face portrait at its top, under it a level chip and a slim green health bar. The cards, left to right: the priestess (dimmed, a brass "1" badge on it: she is in seat 1); the orc (dimmed, a brass "2" badge); a lean catfolk huntress in her twenties, a human woman's face with cat ears and short black hair, green leathers; an elf fire mage man in his thirties with long silver hair and a red robe; a broad wolfkin man in his forties with a grey wolf's head and a scarred muzzle; a stocky bearded human carpenter in his fifties with a tool apron; a Southern storm mage woman in her thirties with dark skin and white braids. The catfolk huntress's card is being dragged: it is lifted out of the tray, tilted slightly, larger, with a glowing gold trail curving up from the tray toward the empty seat 3 on the stage.

5. Behind the panels, the map shows only as a thin dimmed margin at the screen's edges.

{ILLU}

{FACE}

{RULES}"""

for k, v in {'N1': N1, 'Q1': Q1, 'Q2': Q2}.items():
    open(os.path.join(here, 'prompts', f'{k}.txt'), 'w').write(v + "\n")
    print(k, len(v.split()), 'words')

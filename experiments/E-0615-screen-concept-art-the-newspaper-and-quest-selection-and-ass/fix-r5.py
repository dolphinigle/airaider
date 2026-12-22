# E-0615 round 5: the two zero-context readers' fixes, applied to the rendered prompts (make-r5.py runs this before writing).
PE = fix('PE', PE, [
    ("Every picture on this page fills its frame edge to edge, with no margin inside the frame, and carries its title over the picture's top-left in white letters with a dark outline.",
     "Every story picture (the news tiles and the lead story) fills its frame edge to edge, with no margin inside the frame, and carries its title over the picture's top-left in white letters with a dark outline. The small sprites are grown adults with adult faces."),
    ("the fourth row cut off by a soft fade at the column's bottom and a slim scrollbar on its right edge: more below.", "the four rows ending near the column's bottom, a slim scrollbar on its right edge: more below."),
    ("grouped by season, each season four weeks:", "grouped by season (a full season is four weeks; only autumn's last two and summer's first two show here):"),
    ("a moonlit smooth stone wall with no openings;", "a moonlit smooth stone wall with no openings, a full moon and no stars in the sky;"),
    ("a warm tavern corner;", "a warm tavern corner with no windows;"),
    ("a dusty training yard with straw targets with no arrows; its cast, a tall grown elf woman in her thirties with one arm in a plain white sling, in her hurt pose;",
     "a dusty training yard with round straw archery butts with painted rings lying on bales; its cast, a tall grown elf woman in her thirties with one arm in a plain white sling, its strap over one shoulder only, standing a little hunched as if it aches;"),
    ("a red-scaled dragonkin smith in his work pose at the anvil;", "a red-scaled dragonkin smith hammering at the anvil;"),
    ("a big green orc in his celebrate pose, one fist raised;", "a big green orc cheering, one fist raised;"),
    ("a busy little town market under striped awnings, townsfolk at the stalls; no cast;", "a busy little town market under striped awnings on single upright poles, grown townsfolk at the stalls; no cast;"),
    ("a round stone well in a farmyard with a new wooden roof; no cast.", "a round stone well in a farmyard with a smooth new cone roof and no windlass; no cast."),
    ("two laden camels with striped saddle blankets", "two laden camels with soft saddle pads and blankets striped one way"),
    ("golden low sun, long shadows", "golden low light as a soft round glow with no rays, long shadows"),
    ("in a deep red robe and turban, bowing with one hand on his chest", "in a deep red robe and a merchant's red head-wrap, giving a merchant's bow"),
    ("Then, filling the column's spare space, as decoration with nothing to do with the company: a small unrelated news item, a tiny engraving-style picture of a huge turnip on a cart with its title \"Giant Turnip Wins Fair\"; and one small boxed advertisement with a thin ink border, a tiny engraving-style picture of a round wooden bathtub with steam curling up and \"Hot Baths at the Goose\".",
     "Then, filling the column's spare space, as decoration with nothing to do with the company, one row with two small boxes side by side: an unrelated news item that is only a tiny engraving-style picture of a huge turnip on a cart and its title \"Giant Turnip Wins Fair\", no body text; and an advertisement with a thin ink border, a tiny engraving-style picture of a round wooden bathtub with steam curling up and \"Hot Baths at the Goose\"."),
])
PE = PE.replace("; a level chip is its text alone, with no icon.", ".").replace("a dark fantasy mercenary game drawn like a polished Japanese mobile RPG", "a fantasy mercenary game drawn like a polished Japanese mobile RPG, here drawn light, as printed newsprint")

QC5 = fix('QC5', QC5, [
    ("each about 20.5% of the screen's width and 43% of its height, with small gaps; two full rows (quests 1 to 6), and below them only the top edge of a third row (quest 7, its banner and name showing) cut off at the screen's bottom, with a slim scrollbar on the grid's right edge: the grid scrolls down for it.",
     "each about 20.5% of the screen's width and 41% of its height, with small gaps; two full rows (quests 1 to 6), and below them only the top edge of a third row (quest 7, its timer chip and name showing) cut off at the screen's bottom, with a slim scrollbar in the gap between the grid and the map: the grid scrolls down for it."),
    ("a painted 2:1 window of its place in the first picture's finish, filling its frame,", "a painted 5:2 window of its place in the first picture's finish, the painting filling the window edge to edge,"),
    ("The two threat posters have dark red flame-edged frames.", "The threat posters (6 and 7) have dark red flame-edged frames and no difficulty pill, no weak and resist row, no route and no heart."),
    ("and a glowing brass button \"Choose Squad\" sits along its bottom edge.", "and a glowing brass button \"Choose Squad\" overlaps its bottom frame, half into the gap below."),
    ("in its difficulty's colour (green, blue, orange, orange, purple, red, red)", "in its difficulty's colour (green, blue, orange, orange, purple; the threats red)"),
    ("No two lines cross. Snow Wastes' point and tag glow, and a dotted gold route runs to its point from the fort.", "No two lines cross, and the route crosses no line. The map has no grid lines; its roads and rivers are drawn faint. Snow Wastes' point and tag glow, and a dotted gold route runs to its point from the fort."),
    ("a larger glowing skull (the boss)", "a larger glowing skull"),
    ("instead of a reward, what is lost if nobody goes: red chips, a plain gold coin \"150\" and green herbs \"60\";", "instead of a reward, what is lost if nobody goes: two red-edged chips, a plain gold coin \"150\" and a bunch of green herbs \"60\";"),
    ("a squat stone vault in a hillside at dusk with no graves", "a squat stone vault in a hillside at dusk with a blank stone lintel and no symbols, no graves"),
    ("a pale blue hexagon gem, red triangle", "a pale blue hexagon gem with a smooth face and no lines inside, red triangle"),
    ("horned lava imps;", "horned lava imps with craggy adult faces;"),
    ("a broken iron chain on a muddy forest path.", "a broken iron chain on a muddy forest path, its links lying in a loose line."),
    ("Each seal is a round red wax seal", "Every skull is a bare skull with no bones under it. Each seal is a round red wax seal"),
])
QC5 = QC5.replace("each shown on its own entry", "each shown on its own poster").replace("a dark red threat entry", "a dark red threat poster")

SQ5 = fix('SQ5', SQ5, [
    ("then six small quest tabs side by side,", "then seven small quest tabs side by side,"),
    ("\"Robbers' Woods\" \"92%\", \"The Crypt\" \"74%\", \"Snow Wastes\" \"58%\", \"Sunken Mill\" \"46%\", \"Ember Lair\" \"19%\", \"Raid on the Hold\" \"81%\".",
     "\"Robbers' Woods\" \"92%\", \"The Crypt\" \"74%\", \"Snow Wastes\" \"64%\", \"Sunken Mill\" \"46%\", \"Ember Lair\" \"19%\", and two threat tabs with a dark red top edge and no skulls, \"Raid on the Hold\" \"81%\" and \"Thrall Escape\" \"70%\"."),
    ("one tall parchment card with a dark oak frame, top to bottom:", "one tall parchment card with a dark oak frame, its painted window filling the card's top half, top to bottom:"),
    ("seat 1 at the front holding a red-haired Northern shieldmaiden in her thirties in mail with a plain round wooden shield with a round central boss,",
     "seat 1, nearest the beasts, holding a red-haired Northern shieldmaiden in her thirties in mail with a plain round wooden shield with a round central boss and no bands across it,"),
    ("chips: a clenched fist \"74\", a green triangle pointing up, a glowing brown pawprint \"6\";", "chips: a clenched fist \"74\", a flame with a small green triangle pointing up, a glowing brown pawprint \"6\";"),
    ("chips: a clenched fist \"86\", a green triangle pointing up, a red triangle pointing down;", "chips: a clenched fist \"86\", a flame with a small green triangle pointing up, a snowflake-free pale blue gem with a small red triangle pointing down;"),
    ("the summary, from 78% to 98% of the height, a dark oak strip: a round ring gauge filled two-thirds in orange with \"64%\" and \"Risky\"; a chip with a cracked red heart and \"Injury 30%\"; a plain gold coin \"340\" with a small green chip, an up triangle and \"10%\"; a chip with a small anvil and a small hoe, each with a short red down triangle, and the label \"Work lost\"; two dark oak text buttons \"Clear\" and \"Auto-Pick\" stacked, and a large glowing brass \"Send\" button.",
     "the summary, from 78% to 98% of the height, a dark oak strip in three groups: at the left a round ring gauge filled two-thirds in orange with \"64%\" and \"Risky\"; in the middle three chips stacked in a column, a cracked red heart and \"Injury 30%\", a plain gold coin \"340\" with a small green up triangle and \"10%\", and a small anvil and a small hoe side by side, not touching, each with a short red down triangle, with the label \"Work lost\"; at the right two dark oak text buttons \"Clear\" and \"Auto-Pick\" stacked beside a large glowing brass \"Send\" button."),
    ("a small helmet (mercs), lit; an iron neck ring (thralls), dim; a bed (idle), dim; a cracked red heart (hurt), dim; an arrow pointing up (can level), dim;",
     "a small helmet, standing for mercs, lit; an iron neck ring, standing for thralls, dim; a bed, standing for idle units, dim; a cracked red heart, standing for hurt units, dim; an arrow pointing up, standing for units that can level, dim;"),
    ("it is open, and under it a sort menu drops over the top of the cards:", "it is open, and under it a sort menu drops over the upper half of the top row's right three cards, their names and fact lines showing below it:"),
    ("a glowing white orb, a green leaf, a running boot, a cooking pot, a hammer, a spool of thread with a needle, a pickaxe, a paintbrush, two clasped hands, a banner, a snarling face, an open book, an anvil, a brass key, a horseshoe, a mortar and pestle,",
     "a pale blue orb, a green leaf, a running boot, a cooking pot, a hammer, a spool of thread with a needle lying flat beside it, a pickaxe, a paintbrush, two hands in a handshake, a pennant on a single pole, a snarling face, a closed brown book, an anvil, a brass key, a horseshoe, a mortar with its pestle standing upright in the bowl,"),
    ("one fact line that, sorted by Survival, reads a small brown pawprint and that skill's level.", "one fact line that, with this sort, reads a small brown pawprint and that skill's level."),
    ("Mira's card glows gold as the pointer rests on it;", "Torv's card glows gold as the pointer rests on it;"),
])
SQ5 = SQ5.replace("a snowflake-free pale blue gem", "a pale blue gem with a smooth face")

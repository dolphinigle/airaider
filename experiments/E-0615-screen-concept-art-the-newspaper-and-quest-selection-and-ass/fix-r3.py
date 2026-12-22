# E-0615 round 3: the two zero-context readers' fixes to make-r3.py (geometry, names only where quoted, cross-proofing).
p = 'make-r3.py'; s = open(p).read()
OVR = '''exec(open(os.path.join(here, 'make-r2.py')).read())
# readers' fixes to the shared paper blocks (round 3)
EVPIC = EVPIC.replace("bundles of green herbs, their stems parallel and tied once", "bundles of green herbs, their stems wrapped in a wide band").replace("in a deep red robe and turban, bowing", "in a deep red robe and turban, bowing with one hand on his chest")
CAL = (CAL.replace("twelve small square tiles side by side", "twelve small square tiles in a row, centred and evenly spaced")
          .replace("tile 6 a blue badge with a plain blue banner", "tile 6 a blue badge with a plain blue pennant of one solid colour")
          .replace("a purple badge with a paper lantern", "a purple badge with a plain unmarked paper lantern"))
RULES_P = RULES
'''
R = [
 ("exec(open(os.path.join(here, 'make-r2.py')).read())\n", OVR),
 ("box around them, each lightly outlined in white with a soft shadow at its feet, its first name in small white letters with a dark \"\n        \"outline under it. Each stands in the pose the event picks for it.\")",
  "box around them, each lightly outlined in white with a soft shadow at its feet. Each appears in the pose the event picks for it. Only \"\n        \"the two mercs of the lead story carry a first name, in small white letters with a dark outline under them; no other sprite has a name.\")"),
 ("a stocky bearded dwarf sitting on a crate with a mug, at leisure;", "a stocky bearded dwarf sitting on a barrel with a mug, at leisure;"),
 ("a lean elf woman standing with one arm in a white sling, in her hurt pose.", "a lean grown elf woman in her thirties standing with one arm in a white sling, in her hurt pose."),
 ("a moonlit fort wall, two adult sprites", "a moonlit smooth stone wall with no openings, two adult sprites"),
 ("Under the picture, one row: at its left the story line \"Traders paid us in herbs.\" and the two effect chips (a green chip with a bundle of green herbs with parallel stems and \"129\", a gold chip with a plain gold coin and \"40\"), then a small dark oak button \"Go ▸\"; at its right a white speech bubble with a small round face of Hedda: \"Herbs again? I wanted wine.\"",
  "Under the picture, two rows: first the story line \"Traders paid us in herbs.\", the two effect chips (a green chip with a bundle of green herbs with parallel stems and \"129\", a gold chip with a plain gold coin and \"40\") and a small dark oak button \"Go ▸\"; then a white speech bubble with a small round face of Hedda: \"Herbs again? I wanted wine.\""),
 ("\"5w\", a plain blue banner with no emblem, \"Jarl's Envoy\"", "\"5w\", a plain blue pennant of one solid colour, \"Jarl's Envoy\""),
 ("\"3w\", a purple paper lantern,", "\"3w\", a plain unmarked purple paper lantern,"),
 # QS
 ("green stripe, a sunny forest with bandits,", "green stripe, a sunny forest with bandits holding clubs,"),
 ("blue stripe, a flat-roofed stone tomb among rounded headstones at dusk,", "blue stripe, a squat stone vault in a hillside at dusk with no graves,"),
 ("orange stripe, a flooded watermill in a misty marsh,", "orange stripe, a half-sunk mill house in a misty marsh with no wheel,"),
 ("coin \"800\", seal \"19%\", a small hourglass chip \"3 weeks\".", "coin \"800\", seal \"19%\", and under its coin line a small straight-sided sand timer chip \"3 weeks\"."),
 ("and a small pill \"2 more\" with a small down arrow at the list's bottom centre.", "and a soft fade at the list's bottom: more rows below."),
 ("the world map from the second picture at full brightness.", "the world map from the second picture at full brightness, cropped to fill the tall frame, never squeezed."),
 ("seven round brass pins carrying \"1\" to \"7\" at the quests' places,", "seven round brass pins at the quests' places, carrying \"1\", \"2\", \"3\", \"4\", \"5\", \"6\" and \"7\","),
 ("pin 3, high in the white mountains to the north, glows,", "pin 3, on white snowy heights, glows,"),
 ("- the place window, a wide painting in the first picture's finish:", "- the place window, a wide 2:1 painting in the first picture's finish:"),
 ("a dire wolf and a lynx in a short line facing left and a huge cave bear glowing softly;", "three beasts side by side facing left: a dire wolf, a lynx, then a huge cave bear glowing softly;"),
 ("one line of soft grey strokes (the warrior's request);", "one line of soft grey strokes;"),
 ("and a small red-tinted chip \"Injury 35%\";", "and a small red-tinted chip with a cracked red heart and \"Injury 35%\";"),
 ("one with a small spiky round seed and \"Thorns\"", "one with a short thorny twig and \"Thorns\""),
 ("a brown pawprint (a Survival check) \"70%\"", "a brown pawprint \"70%\""),
 ("then a small gold chest;\n   - the reward: a gold coin \"340\" and two loot icons, a bundle of grey furs and a small blue crystal shard;\n   - the squad: three hollow brass circles and \"3 mercs\";",
  "then a small gold chest banded horizontally;\n   - one row: the reward, a gold coin \"340\" and two loot icons (a bundle of grey furs and a small blue crystal shard), and at its right the squad, three hollow brass circles and \"3 mercs\";"),
 # QB3
 ("The picked quest's poster opens as the briefing stage, the mercs put in the squad stand in its seats, and the panel under it shows how the squad would do.",
  "The left panel is the briefing stage: the mercs put in the squad stand in its seats, and the panel under it shows how the squad would do."),
 ("On its right, facing left: a dire wolf, a lynx and a huge cave bear glowing softly.", "On its right, facing left: a dire wolf, a lynx and a huge cave bear glowing softly, the bear filling the stage's lower two-thirds."),
 ("On its left, facing right, three seats as glowing brass rings: seat 1 at the front, nearest the foes, with a small round shield badge over it, holds a tall red-haired Northern shieldmaiden in her thirties in mail with a round shield and a hand axe; seat 2 holds",
  "On its left, facing right, three seats as glowing brass rings in a row; from left to right they are seat 3, seat 2 and seat 1, seat 1 being the front, nearest the foes, with a small plain round badge over it. Seat 1 holds a red-haired Northern shieldmaiden in her thirties in mail with a plain round wooden shield with a round central boss and no bands, her hand axe held low at her side; seat 2 holds"),
 ("3. Under the stage, from 2% to 60% of the width and 47% to 78% of the height, three columns, one under each seat:",
  "3. Under the stage, from 2% to 60% of the width and 47% to 78% of the height, three equal columns in the same left-to-right order as the seats: seat 3, seat 2, seat 1. Their contents:"),
 ("a small square item slot holding a glowing red potion flask;", "a small square item slot holding a plain round red potion flask with no label;"),
 ("a white bandage roll and \"0\" (injuries)", "a cracked red heart and \"0\""),
 ("a clenched fist and \"86\" (Power)", "a clenched fist and \"86\""),
 ("a bandage roll and \"0\",", "a cracked red heart and \"0\","),
 ("a glowing brown pawprint chip \"6\" (his Survival, the check he takes);", "a glowing brown pawprint chip \"6\";"),
 ("with a tiny face of the wolfkin under it (he takes that check)", "with a tiny face of the wolfkin under it"),
 ("a gold coin \"340\" with a small green chip, an up triangle and \"10%\" (the squad's charm raises the pay);", "a gold coin \"340\" with a small green chip, an up triangle and \"10%\";"),
 ("a small anvil and a sickle, each with a short red down triangle; then three buttons: a dark oak \"Clear\", a dark oak \"Auto-Pick\" and a large glowing brass \"Send\".",
  "a small anvil and a small hoe, each with a short red down triangle; and at its right end a large glowing brass \"Send\", with two small dark oak text-only buttons \"Clear\" and \"Auto-Pick\" stacked to its left."),
 ("a header with three sort chips (a clenched fist, a green triangle, a small tool)", "a header with three sort chips (a clenched fist, a green triangle, a small hammer)"),
 ("(an anvil, a sickle, a cooking pot) or a small bed for an idle one.", "(an anvil, a hoe, a cooking pot) or a small bed for an idle one."),
 ("the seventh row is greyed with a small red bandage badge (injured, cannot go).", "the seventh row is greyed with a small cracked red heart badge."),
 ("A slim scrollbar on the list's right edge shows it runs on for about forty.", "A slim scrollbar on the list's right edge, its thumb a quarter of its track."),
 ("a face portrait of the shieldmaiden with a slim green health bar;", "a face portrait of the shieldmaiden with a slim green health bar with no icon;"),
 ("with a slim green health bar; a small square item slot holding a coil of rope;", "with a slim green health bar with no icon; a small square item slot holding a coil of rope;"),
]
bad = [a[:60] for a, b in R if s.count(a) != 1]
if bad: print('MISSING', bad); raise SystemExit(1)
for a, b in R: s = s.replace(a, b)
s = s.replace("for k, v in dict(PC=PC, QS=QS, QB3=QB3).items():", "PC = PC.replace('Layout C, the classic broadsheet, refined.\\n\\n', '')\nfor k, v in dict(PC=PC, QS=QS, QB3=QB3).items():")
open(p, 'w').write(s); print('applied', len(R))

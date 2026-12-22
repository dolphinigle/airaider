# E-0612 round 1 (D-1103 pt 1963): a raid fought in a hold room (D-1224), the accepted Smithy at T3 built from its layers (E-0606
# detail 9) as the room, the quest fight staging of E-0607's finals (presentation.md "Quest staging"). Two framings to compare:
#   F1 the whole bay as the fort shows it (the arch, both piers, the walkway and rail), the fighters at the fort's people size;
#   F2 the camera closer, the fighters at the quest fights' pinned size (E-0607 PIN), the room cropped round them.
import os
here = os.path.dirname(os.path.abspath(__file__))

REF = ("Three pictures are attached. The first two are character sprite sheets from this game. They set only how every figure in the painting is drawn: "
       "super-deformed anime figures about 2.5 heads tall with big heads, expressive mature faces, broad compact torsos and oversized hands and feet; bold "
       "dark outlines, strongest around each figure's outer silhouette; sharp controlled linework; clean digital colouring with hard-edged cel shadows and "
       "small hard-edged glossy highlights. Draw every figure in the painting exactly in that sprite style, each painted into the scene and lit by its light "
       "like the stone around it. Take only the drawing style from the sheets; the characters, outfits and poses are the ones described below.\n\n"
       "The third picture is this game's fort: one room of it, the Smithy, finished, with every layer of the fort in place. It is the place of this "
       "painting: draw the same Smithy with the same stone, wood, colours and light, {where}, as listed below. Take "
       "only the place from it: every person in the third picture is left out; the room holds no one, and the walkway holds only the six fighters.")

ROOM = ("The place, from the third picture, back to front:\n"
        "- the room: the fort's Smithy, cut open and seen straight from the side, very slightly from above: the big stone-hooded forge glowing orange at "
        "the left with a little smoke rising, the wooden tool wall, closed tongs and hammers each hanging head-down on its own peg, side by side, none crossing, the box bellows, the "
        "anvil, the round-topped window, one undivided pane with no glazing bars, the autumn view through it, the stone stair climbing at the right, "
        "the ceiling beams running level and parallel with no diagonal braces; its stone floor empty of people;\n"
        "- the room's foreground: the long low oak quench trough of water standing at the front of the room's floor, a lantern and a hoist hook "
        "hanging on chains from above, {hang};\n"
        "- the facade: the fort's dressed grey stone {facade};\n"
        "- the walkway: the long strip of grey stone flagstones on carved stone brackets running across the whole bottom of the frame in front of the "
        "room, one step lower than the room's floor, {walk};\n"
        "- the rail: the low stone balustrade along the walkway's front edge, short round balusters of light stone under a dark grey top rail, only as "
        "tall as a boot, {rail};\n"
        "- the decorations, on the walkway just behind the rail: the potted palm in front of the left pier, inside the left 6% of the width, its fronds "
        "ending before the swordswoman; at the right, in front of the right pier, inside the right 6%, three spears standing upright and parallel, side "
        "by side in a low wooden floor stand, with no bar across them.")
FACADE_1 = "arch spanning the top of the frame and its two piers at the left and right edges, framing the room's opening, as in the third picture"
FACADE_2 = "piers at the very left and right edges of the frame, the arch above them out of the frame"
WALK_1 = ("its back edge at about 77% of the frame's height from the top and its front edge at about 83%, its front face and brackets below it "
          "down to the bottom edge; the room's floor edge, one step up, at about 75%")
WALK_2 = ("its back edge at about 85% of the frame's height from the top and its front edge at about 91%, its front face below it running on to "
          "the bottom edge; the room's floor edge, one step up, at about 83%")

STAGE_1 = ("Side-on 2D view, level with the figures, like a side-scrolling RPG. The fight is staged on the fort's walkway, the room behind it: the "
           "fighters stand on the walkway's flagstones in front of the room's foreground and behind the rail, the rail covering only their boots. "
           "The camera frames the whole room as the third picture does: every foot on the "
           "walkway at about 80% of the frame's height from the top; standing upright the dragonkin's head top would be at about 38%, in his lunge "
           "at about 40%; the tops of the other two mercs' heads at about 42%, the first bandit's and the archer's at about 42%, the brute's at "
           "about 34%, a head taller than the dragonkin and no more. Neighbours stand shoulder to shoulder without overlapping. The three mercs fill "
           "the left half of the walkway.")
STAGE_2 = ("Side-on 2D view, level with the figures, like a side-scrolling RPG. The fight is staged on the fort's walkway, the room behind it: the "
           "fighters stand on the walkway's flagstones in front of the room's foreground and behind the rail, the rail covering only their boots. "
           "A close stage, the camera near the fighters, the room seen closer than in the third picture. The figures are big, each standing over "
           "half the frame's height: every foot on the walkway at about 88% of the frame's height from the top; standing upright the dragonkin's "
           "head top would be at about 32%, in his lunge at about 34%; the tops of the other two mercs' heads at about 38%, the first bandit's and "
           "the archer's at about 38%, the brute's at about 26%, a head taller than the dragonkin and no more. The upper third of the room shows "
           "above the heads: the beams, the lantern and hook high up, the forge hood at the left, the top of the window, the health bars just above "
           "the heads, inside the frame. Neighbours stand shoulder to shoulder without overlapping; the brute stays between 64% and 78% of the "
           "width. The three mercs fill the left half of the walkway.")

LINE = ("One horizontal battle line, the two sides facing each other on the same walkway line, a narrow strip of open flagstones between them, the two "
        "lines close. The raiders have broken into the fort and the company fights them off at home.")

SQUAD = ("The squad on the left, three adult mercs of the company facing RIGHT, each turned in "
         "three-quarter view toward the right edge, face and chest toward the bandits, never the back, listed from left to right: the swordswoman at about 12% of the width, "
         "the spearman at about 26%, the dragonkin at about 40%; open flagstones between his front foot and the first bandit:\n"
         "- the swordswoman, a tall, broad-shouldered human mercenary woman in her thirties with a strong jaw, a mature woman's face and a full womanly "
         "figure, as tall as the men, brown hair tied back, a full shirt and a buckled jerkin covering her chest, standing in her idle pose, waiting her "
         "turn, her sword held low on the side toward the left edge, its blade pointing down, a plain round disc guard with no crossbar;\n"
         "- the spearman, a Northern human man in his late forties with a weathered face, a grey-streaked beard and a broad build, a quilted coat under "
         "a mail shirt, standing in his idle pose, waiting his turn, his spear held upright beside him, a plain leaf-shaped head with no lugs or crossbar, its butt on the flagstones;\n"
         "- the dragonkin, a dragonkin mercenary man in his thirties, the company's smith, fully scaled with a dragon's head, red scales with a cream "
         "belly, short horns swept back, a broad, heavy-armed build; a leather smith's apron over a sleeveless tunic, fighting on the walkway with the "
         "others, never in the room, smashing in his attack pose: lunged forward, his front foot at about 46% of the width, a heavy smith's war hammer, "
         "a plain square head with the handle ending in it, no spike, swung down in both hands, reaching across the open gap onto the first bandit's "
         "shield at about 53%, his eyes on the target.")

FOES = ("The raiders on the right half, three bandits of one gang in three builds, all three facing LEFT toward the mercs, mirroring the mercs: each "
        "bandit turned in three-quarter view toward the left edge, his face, chest and toes pointing toward the left edge of the frame at the mercs, "
        "never his back, drawn by the same hand as the mercs, in their super-deformed style: grown men in their thirties and forties, stubbled, "
        "scarred, in patched hoods, mismatched mail and worn brown and green cloth. Listed left to right:\n"
        "- the first bandit at about 58% of the width, as tall as the spearman, a plain round shield of upright planks with a round iron boss, no "
        "emblem, and a short hatchet;\n"
        "- the brute at about 72%, a huge half-giant bandit, the tallest figure, a third broader than the dragonkin, a big belly and heavy arms, a "
        "giant wooden club with iron studs, his health bar inside the frame;\n"
        "- the archer at about 87%, as tall as the spearman, very lanky and thin, a gaunt stubbled adult face, half as broad as the first bandit, "
        "holding only a short bow; on his back a closed quiver, its flap over the arrows.\n"
        "The first bandit is struck: he shows his own hurt pose, his whole figure under a brief see-through white flash, every line of his drawing "
        "showing through, rocked back on his heels, face and shield still toward the dragonkin, his shield arm knocked back and up by the blow, the shield still under the "
        "hammer, his hatchet held low against his own hip, inside his outline, no wound or blood on him; the brute and the archer stand in their idle pose, facing LEFT toward the mercs: the brute with his club hanging "
        "in front of his belly, its head resting on the flagstones between his feet, its top showing above the rail; the archer with his bow held "
        "down on the side toward the right edge. Every weapon stays inside its owner's outline width; the gaps between figures show only flagstones.")

MOMENT = ("The moment, the one attack, a crushing hammer blow: where the hammer's head meets the first bandit's shield, at about 53% of the width, a "
          "big round soft ball of bright white light, a short thick orange arc trailing the hammer's head down along its swing, ending at the white ball, "
          "a round ring of orange light facing the viewer, centred on the white ball, and splinters of wood flying off the shield as particles, each "
          "splinter separate, none touching or crossing another. "
          "Every figure is drawn whole and unchanged in its own pose; an effect shows only laid over or "
          "around the figure. Every effect is strong, bright and easy to see at a glance, while every face still reads.")

FX = ("The particle effects, painted in as the game plays them: the round white hit flash, the orange hammer arc and its ring; the wood splinters; "
      "the white flash over the struck bandit; small round sparks drifting up from the forge and its thin smoke, as the room always shows them. "
      "Status effects, shown as the game shows them, as an effect laid over the unchanged figure and a round marker the size of a fist just right of "
      "its health bar, with no lettering: the spearman is guarded: a glowing blue shell following his outline a hand's width out, his spear "
      "inside it, its surface a soft honeycomb pattern of glowing hexagons with a bright blue rim, his marker a blue disc with a small plain round shield shape, no emblem on it.")

UI = ("On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each bandit, the first "
      "bandit's bar about half empty, the spearman's marker beside his bar; plain solid bars with no ticks or numbers. The only interface is the slim health bars and the one round marker; no "
      "panels, frames or buttons.")

STYLE = ("Style of the scenery: Richly detailed Japanese mobile RPG anime art, the third picture's finish. Smooth digital colouring, sharp controlled "
         "linework, hard-edged cel shadows and glossy highlights.\n"
         "Figures: bold simple shapes in the hair and scales.\n"
         "Setting: Textured materials, lived-in surfaces, layered depth.\n"
         "Lighting: the third picture's light: warm autumn late-afternoon light through the window, the forge's orange glow from the left; white and "
         "orange from the hit.\n"
         "The figures on the stage: every figure drawn in the attached sheets' sprite style, all by the same hand: super-deformed anime figures, "
         "about 2.5 heads tall, big-headed, with expressive mature faces, broad compact torsos and oversized hands and feet; bold dark outlines, "
         "sharp controlled linework, clean digital colouring, hard-edged cel shadows and small hard-edged glossy highlights. Grown adults in sprite "
         "form: adult faces with defined jaws and narrow adult eyes, adult shoulders, chests, defined waists and hips. Every merc is a grown adult in "
         "their thirties or forties: the dragonkin is the tallest and broadest, the spearman about nine tenths of his height, the swordswoman as "
         "tall as the spearman. The bandits differ in size as listed.")

TAIL = ("No two weapons or tools overlap; the spear and the hammer stand apart from every other weapon.\n\n"
        "Every glow, flash and spark is round and soft-edged, with no rays or star points.\n\nNo text, letters or numbers anywhere.\n\n"
        "No signs, banners or plaques anywhere.\n\nBackground: opaque, painted edge to edge.")

HEAD = ("Draw one 1920 × 1080 landscape concept painting of a finished 2D fantasy strategy game's battle screen: a raid on the company's own fort, "
        "fought in one of its rooms; one instant of play, with the game's particle effects painted in. Fighters act one at a time: this instant is "
        "the dragonkin's attack, and every other merc stands still in their idle pose, waiting their turn.")

def write(name, stage, facade, walk, where, hang, rail):
    parts = [HEAD, REF.format(where=where), stage, ROOM.format(facade=facade, walk=walk, hang=hang, rail=rail), LINE, SQUAD, FOES, MOMENT, FX, UI, STYLE, TAIL]
    open(f'{here}/prompts/{name}.txt', 'w').write('\n\n'.join(parts) + '\n')

write('F1', STAGE_1, FACADE_1, WALK_1, 'every layer where the third picture has it', 'high above the health bars', 'its top at about 79%, its base on the walkway\'s front edge at about 83%')
write('F2', STAGE_2, FACADE_2, WALK_2, 'every layer in the same order as the third picture, seen closer', 'high above the health bars, in the gaps between the figures', 'its top at about 87%, its base on the walkway\'s front edge at about 91%')
print('F1 F2 written')

# F3: F2 drew the figures at about 40% of the frame (feet 84%, heads 36-45%; Haiku on the grid), short of the quest fights' 44-51%; as in
# E-0607 (PIN2), ask higher lines so the size lands near the quest finals
t = open(f'{here}/prompts/F2.txt').read()
for a, b in [("every foot on the walkway at about 88% of the frame's height from the top; standing upright the dragonkin's "
              "head top would be at about 32%, in his lunge at about 34%; the tops of the other two mercs' heads at about 38%, the first bandit's and "
              "the archer's at about 38%, the brute's at about 26%",
              "every foot on the walkway at about 91% of the frame's height from the top; standing upright the dragonkin's "
              "head top would be at about 22%, in his lunge at about 24%; the tops of the other two mercs' heads at about 28%, the first bandit's and "
              "the archer's at about 28%, the brute's at about 16%"),
             ("The figures are big, each standing over half the frame's height", "The figures are big, each standing about two thirds of the frame's height"),
             ("The upper third of the room shows above the heads: the beams, the lantern and hook high up, the forge hood at the left, the top of the window,",
              "A band of the room shows above the heads: the beams, the lantern and hook high up, the forge hood at the left, the top of the window,"),
             ("its back edge at about 85% of the frame's height from the top and its front edge at about 91%", "its back edge at about 88% of the frame's height from the top and its front edge at about 94%"),
             ("the room's floor edge, one step up, at about 83%", "the room's floor edge, one step up, at about 86%"),
             ("its top at about 87%, its base on the walkway's front edge at about 91%", "its top at about 90%, its base on the walkway's front edge at about 94%")]:
    assert a in t, a[:50]; t = t.replace(a, b)
open(f'{here}/prompts/F3.txt', 'w').write(t)
print('F3 written')

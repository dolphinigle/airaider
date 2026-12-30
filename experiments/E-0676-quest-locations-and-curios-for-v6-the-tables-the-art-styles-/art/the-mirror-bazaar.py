# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Silver mirror gate": ("A golden mirror as high as a castle gate, standing alone, its glass rippling like water. Coloured market flags and brass lanterns on tall posts, under a violet sky.", "soft violet light", "a violet sky"),
"Snow mirror row": ("A row of tall golden mirrors with snowy mountains behind the glass, real snow lying around wooden stalls of fur hats and sledges. Icicles on the frames.", "brass lamps on the snowy stalls"),
"Jungle mirror row": ("A row of tall golden mirrors with a steaming green jungle behind the glass, vines growing out over the frames and over wooden stalls of bright fruit.", "a green glow from the mirrors"),
"Sea mirror row": ("A row of huge mirrors with a sunken ship and coral behind the glass, blue light rippling over stalls of shells and pearls. Nets and silver frames.", "rippling blue light from the mirrors"),
"Hall of bent mirrors": ("A long hall of curved golden mirrors that make every lamp and pillar look terribly long, fat or crooked. Red silk curtains and striped pillars.", "round red lamps"),
"Lane of empty frames": ("A narrow lane between carved golden picture frames without glass, stacked and leaning as high as houses. Ladders, ropes and dust sheets.", "a few lanterns hung on the frames"),
"Mirror makers' furnace": ("A hot brick workshop with a glowing glass furnace, a tank of liquid silver and new mirrors cooling in wooden racks. Long iron tools and leather aprons on hooks.", "the glowing furnace"),
"Corner of broken mirrors": ("A dark hall corner with cracked black mirrors and glittering heaps of broken glass as high as hills. Bent frames and torn grey curtains.", "one weak lantern, glinting everywhere"),
"Market under the mirror roof": ("A market square of silk-roofed stalls under one vast mirror roof, in which the same market hangs upside down. Rugs, brass pots and baskets.", "hundreds of coloured lanterns"),
"Flower mirror arcade": ("A row of arched mirrors with fields of lavender and roses behind the glass, petals blowing out over shelves of tiny perfume bottles. White carved pillars.", "a warm pink glow from the mirrors"),
"Ring of nine mirrors": ("A huge round hall with nine giant golden mirrors in a ring, each showing another land under another sky: snow, desert, sea, forest, city.", "the many colours of the mirrors"),
"Throne behind the glass": ("A hall of black polished stone with one mirror as high as a cathedral. Behind its glass stands a shining golden throne, and on this side there is none.", "the golden glow of the mirrored throne"),
}
C = {
"Gold behind the glass": ("A round magic mirror on a stand, a big heap of gold shining behind its glass, the first coins already rolling out of the frame.", "The round mirror shows only a bare floor and one last forgotten coin.", 1.2),
"Cube of mirrors": ("A big cube made of six mirrors, a small locked box showing through a crack in one side.", "One side of the mirror cube is gone, with splinters at its foot, and there is nothing inside.", .6),
"Woman in a snow globe": ("A giant glass ball on a golden foot, snow whirling inside it, an elf woman in furs knocking for help on the glass from within.", "The glass is gone, and she stands laughing on the golden foot with snow on her hair.", 1.4),
"Blackmailer with letters": ("An elegant elf man in a silk scarf, sitting on a trunk full of folded letters and reading one of them aloud with a nasty smile.", "He sits on the closed trunk, gagged with his own silk scarf, his wrists tied with a pink ribbon, and rolls his eyes.", None),
"Pot of liquid mirror": ("A black iron pot on three legs, full of bubbling liquid silver, as shiny as a mirror.", "The black iron pot is empty, with a thin silver rim where the liquid was.", .7),
"Perfume stand": ("A seller's wooden stand with five steps full of fine glass perfume bottles in every colour, each with a silk ribbon.", "The five steps of the stand are empty except for a few glass stoppers.", 1.0),
"Vain magic mirror": ("A hand mirror of solid gold, set with big rubies, on a velvet stand. A beautiful face in its glass smiles at itself.", "The stand is empty, with only its velvet cloth hanging over it.", 1.0),
"Hot spring in a mirror": ("A tall mirror with a steaming green spring behind the glass, warm water running over the frame into a wooden tub.", "The mirror's glass is grey and dull, no more water runs, and the wooden tub is empty.", 1.4),
"Angel in a mirror": ("A tall mirror with a bright heaven behind the glass, a kind angel with white wings leaning out of it, golden light streaming from her open hands.", "The angel is gone, and behind the dim glass of the mirror there are only quiet white clouds.", 1.5),
"Mirror full of fire": ("A tall mirror with a volcano behind the glass, a stream of fire and burning stones shooting out of it.", "A thick wet cloth covers the whole mirror, and no fire comes out.", 1.5),
"Mirror full of guards": ("A catfolk woman in a guard's armour before a tall golden mirror. Two more guards just like her climb out of the glass with their swords drawn.", "One guard stands there alone and silent, and her two doubles are back behind the glass of the mirror.", 1.5),
"Crocodile in a mirror": ("A golden mirror with a green swamp behind the glass, a huge crocodile leaning halfway out of it and snapping its jaws.", "The mirror's glass is whole and smooth, and the crocodile lies far back in the swamp behind it.", 1.5, "figure"),
"Door with a mirrored handle": ("A tall mirror door shut in its silver frame, without any handle on it. Only deep in its glass a golden handle can be seen.", "The mirror door stands wide open in its silver frame.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman in a snow globe": ('A giant glass ball on a golden foot, snow whirling inside it, a handsome elf man with shoulder-length dark hair, in furs, knocking for help on the glass from within.', 'An elf man with shoulder-length dark hair, in winter furs, stands laughing on a golden foot with snow on his hair, the glass ball gone.', 1.4),
 "Blackmailer with letters": ('An elegant elf woman with pinned-up red hair, in a long velvet dress and a silk scarf, sitting on a trunk full of folded letters and reading one of them aloud with a nasty smile.', 'An elegant elf woman with pinned-up red hair, in a long velvet dress, sits on a closed trunk, gagged with her own silk scarf, her wrists tied with a pink ribbon, and rolls her eyes.', None),
}

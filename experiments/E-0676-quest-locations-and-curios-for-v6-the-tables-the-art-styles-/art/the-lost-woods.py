# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Leaning tree gate": "Two giant grey trees leaning together like a gateway, with white mist and countless trunks just like them behind. Rough bark, pale ferns and fallen boughs.",
"Signpost crossroads": "An open crossing of five forest paths, with a tall old wooden signpost whose dozen blank arms point every way. Misty grey trunks, roots and toadstools.",
"Rows of equal trees": "Giant grey trunks standing in long straight rows like the pillars of a church, each exactly like the next, fading into mist. Low ferns and thin drifts of dead leaves.",
"Ring of arrow stones": "A round clearing with a ring of tall white stones, each carved with an arrow that points to the next one. Small white flowers and misty old trees.",
"Moss-covered tents": "A clearing full of canvas tents from many different years, the oldest nearly swallowed by moss and ferns. Rusty lanterns, rotten packs and cold fire pits.",
"Mist-filled hollow": "A wide forest hollow full of thick white mist, with dozens of old ropes tied to the trees at its edge and leading down into it. Bent roots and wet ferns.",
"Archers' lookout trees": "Three giant trunks with wooden steps winding around them, up to small archers' platforms with leaf-green roofs. Rope railings, arrow baskets and white mist.",
"Trees of lost lanterns": "A dark part of a misty forest where hundreds of old travellers' lanterns hang from low branches, many still burning. Rusty iron, cracked glass and twisted roots.",
"Split giant tree": "The inside of a giant tree split open like a high, narrow tent, with a footpath leading out at the back. Rippled old wood, shelf mushrooms and old cobwebs.",
"Wardens' root room": ("A low round earth room under a tree, with roots for a ceiling. Leaf-green cloaks on wooden hooks, beds of moss, longbows and clay cups.", "a green glass lantern on a root"),
"Meeting place of trees": "A wide clearing where giant trees stand in a ring on their root feet, leaning towards each other as if they were whispering. Knotted trunks like old faces, and mist.",
"Loom of mist": "A wooden loom as high as a house between two grey trees, weaving white mist into long sheets that drift away into the forest. Carved beams and huge spools.",
}
C = {
"Post with nailed coins": ("An old wooden post covered from top to bottom with gold coins, each held by an iron nail.", "The old post is bare and full of small nail holes.", 1.5),
"Tree around a box": ("A crooked little tree that has grown around a small locked box and holds it tightly in its trunk.", "The little tree's trunk has an open, empty hollow where the box was.", 1.6),
"Explorer with a string": ("An orc man in explorer's clothes, sitting on his backpack in a tangle of string. He stares helplessly at both ends of it in his hands.", "He sits there laughing, the string rolled up into a neat ball in his hand.", None),
"False forest guide": ("A sly catfolk man in a big green guide's hat, sweetly beckoning with one hand. Behind his back he hides a rope and an open sack.", "He stands there offended, his wrists roped together and a big cowbell around his neck.", None),
"Stump with feet": ("A thick tree stump on two root feet, stiff in the middle of a step. Golden light glows out of every crack in its wood.", "Only the two root feet are left standing there.", .9),
"Basket of elf bread": ("A tall woven basket of flat golden breads, each one wrapped in a green leaf.", "The basket is empty except for a few green leaves and crumbs.", .8),
"Silver way lantern": ("A mossy stone statue of an elf, holding up a big silver lantern set with diamonds, which sparkle in its white light.", "The mossy stone elf holds up an empty hand.", 1.8),
"Blue elf fire": ("A blue fire without smoke in a ring of white stones, with four fat, inviting moss cushions around it.", "Only white ash is left in the ring of stones, the moss cushions around it pressed flat.", .7),
"Long-nosed talking tree": ("A crooked living tree with a face, a long wooden nose and a wink. Its branches hold two kicking elf men in leaf-green leather tight.", "The tree smiles broadly, the two elves wrapped up in its branches to their noses. Their bows lie broken at its roots.", 2.1),
"Wild signpost": ("A tall wooden signpost with ten long blank arms, spinning like a top, its arms whirling around like clubs.", "The signpost stands still, all its ten arms pointing the same way.", 2.0),
"Hooting warden": ("An elf woman in leaf-green leather sitting on a log, her cheeks puffed and both hands at her mouth, hooting loudly like an owl.", "She sits there at ease on the log, with her hands in her lap.", None),
"Owlbear": ("A huge brown bear with an owl's beak, round eyes and feathers, reared up and striking down with its long claws.", "The owl-headed bear sits peacefully on its bottom, its head turned all the way round to the back.", 1.7),
"Rolled-up path": ("A forest path rolled up like a giant carpet, earth inside, grass and flowers outside. It is jammed between two tree trunks.", "The path lies rolled out flat between the two tree trunks, with flowers along both its edges.", 1.7),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Explorer with a string": ("An orc woman in explorer's clothes, sitting on her backpack in a tangle of string. She stares helplessly at both ends of it in her hands.", 'She sits there laughing, the string rolled up into a neat ball in her hand.', None),
 "False forest guide": ("A sly catfolk woman in a big green guide's hat, sweetly beckoning with one hand. Behind her back she hides a rope and an open sack.", 'She stands there offended, her wrists roped together and a big cowbell around her neck.', None),
}

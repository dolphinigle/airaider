# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Dark canal": "A wide dark canal between tall old palaces, with striped mooring poles and red lanterns mirrored in the water. Pointed windows, stone balconies and black boats.",
"White prison bridge": "A covered bridge of white marble with barred windows, high over a canal between two black stone walls. Carved stone faces, iron rings and water steps.",
"Palace boathouse": "A long arched brick boathouse with black boats on the dark water, their curly bows shining with gold. Oars in racks, coils of rope and hanging lanterns.",
"Flooded entrance hall": ("A grand entrance hall whose lower half has sunk under still green water, a marble staircase rising out of it. Drowned statues, tall pillars and faded wall paintings.", "candles along the staircase"),
"Room of secret portraits": ("A round room hung to the ceiling with portraits, every one covered by a black cloth with a red wax seal. Golden frames, dark panels and a velvet bench.", "candles in golden wall holders"),
"Snail stair courtyard": "A narrow brick courtyard with a white stone stair tower winding up like a snail's shell, open arches all the way to the top. A stone well, ivy and shuttered windows.",
"Glass room over the canal": ("A round room built out over dark water, all tall windows, with little white tables and clouds painted on its ceiling. White chairs, golden trim and silver coffee pots.", "a pink glass chandelier"),
"Narrow back canal": "A canal hardly wider than a boat, with washing lines, crooked balconies and little back doors above green water. Peeling plaster, flower boxes and mossy steps.",
"Palace roof terrace": "A roof terrace with stone vases, over a sea of tiled roofs and chimneys shaped like flowerpots. A carved railing, climbing vines and iron chairs.",
"Bedroom with a boat bed": ("A bedroom with a golden bed shaped like a boat, blue silk curtains for its sails and waves painted all around. Pearl lamps, shell-shaped chairs and a sea chest.", "small pearl lamps"),
"Golden palace landing": "A palace front covered in gold leaf, rising straight out of a dark canal, with wide marble steps and a dozen black boats before it. Pointed arches, striped poles and red lanterns.",
"Boat throne hall": ("A vast marble hall with a canal running through it, and a huge black boat that carries a devil's throne. Golden pillars, horned statues and red silk hangings.", "red lanterns over the water"),
}
C = {
"Chest with a devil's face": ("A red treasure chest so full that gold coins squeeze out under its lid. Its lock is a golden devil's face biting on the key.", "The red chest stands open and empty, and the golden devil's face on its lock pokes out its tongue.", .8),
"Blackmailing painter": ("An elf woman at an easel with brush and palette, grinning slyly as she paints two nobles in a secret kiss.", "Her sour face looks out of a hole in the painting, the frame tight around her arms and her wrists tied with rope.", None),
"Lady with poisoned wine": ("A laughing lady in a black silk gown, splashing smoking green wine in a wide arc from a big jug.", "She sits on the ground, green in the face and hiccuping, with the empty jug beside her.", None),
"Woman in a mortar tub": ("A woman in a sailor's striped shirt, stuck with both feet in a wooden tub of hard grey mortar, scolding loudly and tugging at her leg.", "She dances barefoot beside the broken tub and laughs.", 1.1),
"Giant powdered wig": ("A white powdered wig as tall as a person on a wooden stand, the corner of a small locked box peeping out of its curls.", "The white wig stands on its wooden stand with a big hole in its curls.", 1.5),
"Golden lace pillow": ("A round pillow on a wooden stand with a half-finished piece of lace, made of shining gold thread on little wooden bobbins.", "Only the bare round pillow with a few pins is left on the stand.", 1.1),
"Rack of velvet slippers": ("A little wooden rack with rows of velvet slippers in every colour, embroidered with golden boats and stars.", "The wooden rack is empty except for two slippers that do not match.", 1.1),
"Fat palace lapdog": ("A very fat white lapdog on a little golden chair, panting happily, with a collar of big sparkling diamonds around its neck.", "The fat white lapdog lies on its back on the little golden chair with its tongue out, and its neck is bare.", 1.0),
"Tower of cakes": ("A silver stand with five layers of little cream cakes, pink, white and green, and a steaming pot of hot chocolate.", "Only crumbs and one single cherry are left on the silver stand, the chocolate pot tipped over.", 1.1),
"Lion cannon and boat": ("A fat bronze cannon shaped like a roaring lion, its mouth right in front of a golden boat with horned devil shields, resting on two trestles.", "The bronze lion's mouth smokes, and of the golden boat only splinters and one lantern are left.", 1.2),
"Bursting wine glasses": ("A small round table full of trembling crystal wine glasses, bursting one after the other, sharp splinters flying far.", "The little round table is covered with glittering broken glass, and nothing moves.", 1.2),
"Nosy countess": ("An old countess in a huge feathered hat, a spyglass at her eye, swinging a big brass bell to raise the alarm.", "She giggles behind her hand, the spyglass and the bell forgotten at her feet.", None),
"Giant golden sofa": ("A gigantic golden sofa with red cushions, wedged tightly between two marble pillars.", "The golden sofa stands upright on one end beside one of the two marble pillars, and the way between them is free.", 1.6),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Blackmailing painter": ('An elf man with long black hair and a paint-stained shirt, at an easel with brush and palette, grinning slyly as he paints two nobles in a secret kiss.', 'An elf man with long black hair and a paint-stained shirt, his sour face looking out of a hole in a painting, the frame tight around his arms and his wrists tied with rope.', None),
 "Woman in a mortar tub": ("A strong human man with red curls, in a sailor's striped shirt and trousers, stuck with both feet in a wooden tub of hard grey mortar, scolding loudly and tugging at his leg.", "A strong human man with red curls, in a sailor's striped shirt and rolled-up trousers, dances barefoot beside a broken wooden tub and laughs.", 1.1),
}

# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Garden drain": "The round mouth of a brick tunnel behind a bent iron grate, a green palace garden showing outside. A trickle of water in a stone gutter, an old rake and stacked flower pots.",
"Brick arch tunnel": ("A long tunnel of red brick arches, one behind the other, with a burning torch on each. Old wooden doors, rusty pipes and iron rings.", "the burning torches"),
"Behind the bookcase": ("A rough stone passage that ends at the back of a wooden bookcase. It stands open like a door on a bright golden library. Stacks of old books, a wooden stool and candle stumps.", "the golden lamps of the library"),
"Peephole corridor": ("A dark, narrow corridor of old wooden planks with a long row of peepholes, each sending a thin beam of light through the dust. Footstools, ear trumpets and cobwebs.", "thin beams of light from the peepholes"),
"Stairs in the walls": ("A high, cramped shaft between two rough brick walls, criss-crossed by small wooden stairs that lead to little doors. Rope railings, wooden beams and bell wires.", "small oil lamps beside the little doors"),
"Laundry chute cellar": ("A whitewashed cellar where five wooden chutes end above mountains of white laundry. Wicker baskets, wooden tubs and washing lines.", "hanging lanterns"),
"Walled-up ballroom": ("A forgotten ballroom with bricked-up windows, white sheets hanging over its crystal chandeliers, tall mirrors and golden chairs. Gilded pillars, peeling silk wallpaper and a forgotten harp.", "a few candles in golden wall holders"),
"Escape boat canal": ("A low canal under a vault of old stone, with a small golden royal boat tied up on the black water. Blue velvet cushions, iron rings and packed travelling chests.", "a lantern on the boat's bow"),
"Spies' dressing room": ("A long wood-panelled closet with rows of wigs, false beards, hats and servants' coats around one mirror with lamps. Pots of face paint and shoes of every kind.", "the lamps around the mirror"),
"Secret study": ("A tiny round study of dark wood, with walls of pigeonholes full of letters and a big map of a palace. A small desk, a velvet armchair and sealing wax.", "a green glass desk lamp"),
"Hall of hidden doors": ("A round brick hall with a ring of doors made to look like tall clocks, fireplaces, wardrobes and paintings in golden frames. A few stand open on dark passages.", "candle holders between the doors"),
"Secret council hall": ("A high hall of black stone with a long polished table, velvet chairs and a lamp shaped like a giant golden crown. Black pillars and dark blue banners.", "the giant crown lamp"),
}
C = {
"Rack of bribes": ("A wooden rack with rows of small, full purses on little chains, gold coins peeping out of them. Each has a tiny portrait of a courtier.", "The purses are gone, and only the tiny painted faces are left on the rack.", 1.4),
"Small black writing desk": ("A narrow black writing desk on golden lion's feet. The corner of an iron box is jammed in its one locked drawer.", "The drawer of the black desk is pulled out, and it is empty.", .9),
"Lost footman": ("A thin catfolk man in blue palace livery, sitting on the ground covered in cobwebs, a tray with a bowl of soup on his knees. He looks lost and miserable.", "He sits there grinning and wears the silver tray on his arm like a shield. The soup bowl is empty.", None),
"Spy with listening horn": ("An elf woman in grey velvet on a stool, listening with a sly smile at a big brass horn on a stand and writing in a notebook.", "She sits on the stool with her wrists roped to the brass horn, a cloth tied over her mouth, and rolls her eyes.", None),
"Kettle of royal wax": ("A copper kettle on a small iron stove, full of glowing red sealing wax with golden sparks in it.", "The kettle on the stove is scraped empty, a few hard red drips down its side.", 1.1),
"Basket of tapestries": ("A tall wicker basket full of rolled-up tapestries, woven knights, unicorns and roses showing at their ends.", "The tall basket is empty except for a few coloured threads.", 1.2),
"King's spare crown": ("A golden crown with jewels in an open hat box on a small table, a big mousetrap set right inside the crown.", "The hat box on the table holds only the mousetrap, snapped shut.", 1.0),
"King's secret cake": ("A little round table with a tall cream cake with strawberries under a glass cover, one slice already gone.", "Only crumbs and a golden fork are left under the glass cover on the little table.", 1.2),
"Cannon in the passage": ("A fat bronze cannon on wheels, its mouth pushed right up against a stack of blue shields with golden crowns and soldiers' halberds.", "The cannon smokes from its mouth. The shields and halberds before it are a heap of splinters.", 1.1),
"Spinning bookcase door": ("A heavy oak bookcase on a post, whirling wildly round and round like a turning door. Books fly out of its shelves.", "The bookcase stands still, a thick book jammed under its corner, a free gap beside it.", 2.0),
"Frightened chambermaid": ("A chambermaid in a white cap and apron, a candle in one hand and an armful of towels, her eyes huge and her mouth wide open to scream.", "She stands there giggling, one hand over her mouth, the towels under her arm.", None),
"Dancing marble courtier": ("A smiling courtier of white marble, come to life in a wild waltz, whirling round with wide, grabbing arms and flying coat tails.", "The marble courtier stands quite still in a polite bow, one hand on his chest.", 1.0),
"Portrait with a password": ("A tall golden frame, closed like a door between two brick posts. The painted duchess in it leans out in her blue gown, strict, one finger raised.", "The golden frame has swung open like a door on its post, the duchess smiling in it. The gap between the brick posts is free.", 2.0, "thing"),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Lost footman": ("A slender catfolk woman in a blue palace maid's dress with a white apron, sitting on the ground covered in cobwebs, a tray with a bowl of soup on her knees. She looks lost and miserable.", "She sits there grinning in her blue maid's dress and wears the silver tray on her arm like a shield. The soup bowl is empty.", None),
 "Spy with listening horn": ('A lean, handsome elf man in a grey velvet doublet, his long brown hair tied back, on a stool, listening with a sly smile at a big brass horn on a stand and writing in a notebook.', 'He sits on the stool with his wrists roped to the brass horn, a cloth tied over his mouth, and rolls his eyes.', None),
}

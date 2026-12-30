# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Carriage drive": ("A grand drive high above the clouds, a row of black carriages without horses in front of a palace of dark towers. Stone lamps, under a huge red moon in the night sky.", "red moonlight", "night with a huge red moon"),
"Red palace stairs": ("The foot of two wide curving marble stairs with a red carpet and stone roses, leading up to open golden doors. Black towers, under a huge red moon in the night sky.", "red moonlight and golden doors", "night with a huge red moon"),
"Guests' cloakroom": ("A low room panelled in dark wood, with endless rows of black cloaks, top hats and walking sticks behind a long wooden counter. Brass rails and velvet stools.", "red glass lamps on the counter"),
"Hall of music boxes": ("A long narrow hall with a row of open music boxes as big as wardrobes, of painted and gilded wood, a pair of porcelain dancers standing in each.", "small lamps inside the music boxes"),
"Ball dressing room": ("A cosy pink room with a row of dressing tables, powder boxes, wigs on stands and golden frames with nothing in them but bare wall. Silk stools and feather fans.", "rows of small candles on the tables"),
"Vampires' game room": ("A dark green room with card tables, a big dice table and leather chairs, its walls hung with giant playing cards. Heaps of golden coins and crystal glasses.", "low green lamps over the tables"),
"Buffet hall": ("A round hall of cream marble with ring-shaped tables along its wall, full of silver covers, towers of glasses and red fountains. Golden pillars.", "a ring of golden chandeliers"),
"Little concert hall": ("A half-round hall of warm wood with rows of golden chairs facing a low stage, a black grand piano and music stands on it. Red velvet curtains.", "candles on the music stands"),
"White flower terrace": ("A long palace terrace with white night flowers in stone urns and a marble railing above a sea of clouds, under a huge red moon in the night sky.", "red moonlight", "night with a huge red moon"),
"Bridge between the towers": ("A black marble bridge with rows of statues, crossing from one dark palace tower to another above a sea of clouds, under a huge red moon in the night sky.", "red moonlight", "night with a huge red moon"),
"Great ballroom": ("An enormous marble ballroom with golden balconies and crystal chandeliers, its back wall one row of open arches, and outside a huge red moon in the night sky.", "crystal chandeliers and red moonlight", "night with a huge red moon"),
"Red moon dance floor": ("A round open-air dance floor with broken white columns around it, high above the clouds, under a huge red moon that fills half of the night sky.", "red moonlight", "night with a huge red moon"),
}
C = {
"Wheel of fortune": ("A tall painted wheel of fortune on a wooden stand, with one golden field and a pointer above it. A bowl of gold coins stands at its foot.", "The golden field stands at the top of the wheel under the pointer, and the bowl is empty.", 1.4),
"Tower of presents": ("A tall, swaying tower of wrapped presents in bright paper with ribbons, a small iron box at the very bottom.", "The tower of presents still stands, and the iron box at its bottom is gone.", 1.3),
"Waiter in a collar": ("A huge orc man in a waiter's black suit that is far too tight, an iron collar on his neck, unhappily holding a tray of tiny glasses.", "He stands there with a bare neck and a huge grin, the broken collar lying on his tray.", None),
"Masked spy": ("A woman in a green ball gown and a golden half-mask, sitting on a gilded chair and secretly scribbling in a notebook behind her fan.", "She sits tied to the chair with a thick golden cord, her hands behind it, her mask pushed up and her face annoyed.", None),
"Red moon rock": ("A big, rough rock glowing red from within, standing in a ring of broken floor tiles.", "Only a small grey lump without any glow is left in the ring of broken tiles.", .75),
"Fine ball gowns": ("Three headless tailor's dummies on wooden stands, wearing splendid ball gowns of red, black and silver silk.", "The three headless tailor's dummies stand there bare.", 1.0),
"Ghostly instruments": ("A violin, a flute and a cello of pure gold, set with jewels, playing by themselves on three red velvet chairs in blue ghost light.", "The three red velvet chairs are empty, and the blue light is gone.", .9),
"Cold buffet table": ("A round table with a white cloth, piled high with cold roast, lobster, grapes and little cakes.", "Only bones, crumbs and empty plates are left on the round table.", .85),
"Chained winged horse": ("A white winged horse chained to an iron post, rearing and tearing at its chains. A black top hat and a cane lie trampled under its hooves.", "The horse stands free with spread wings and shining eyes, ready for battle, the broken chains under its hooves.", 1.7),
"Firework cake": ("A tall white cake with five layers, firework rockets and burning sparks shooting out of its top.", "The top of the white cake is cut off flat, and there is no firework and no spark on it.", 1.1),
"Countess with blood jug": ("A pale vampire woman with fangs, in a countess's red gown, pouring glowing blood from a golden jug for two vampire guards in armour, whose eyes begin to burn.", "She smiles behind her black fan, the golden jug lies empty on the ground, and the two guards stand there pale and yawning.", None),
"Clockwork dancer": ("A metal dancer with a big key in her back, spinning on one toe, her wide skirt of sharp blades whirling around her.", "The metal dancer stands bent forward with hanging arms, quite still, a small dark keyhole in her back.", 1.1),
"Doorman at golden doors": ("A tall, pale vampire man with fangs, in a doorman's red coat, standing with folded arms before two closed golden doors in a marble frame.", "He bows and points the way, and both golden doors stand wide open.", 1.7),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Waiter in a collar": ("A towering, muscular orc woman with short, spiky red hair, in a waitress's black dress and white apron, far too small, an iron collar on her neck, unhappily holding a tray of tiny glasses.", "A towering, muscular orc woman with short, spiky red hair, in a waitress's black dress and white apron, far too small, stands with a bare neck and a huge grin, a broken iron collar lying on her tray.", None),
 "Masked spy": ('A slim, handsome man with smooth blond hair, in a green tailcoat and a golden half-mask, sitting on a gilded chair and secretly scribbling in a notebook behind his top hat.', 'A slim, blond man in a green tailcoat sits tied to a gilded chair with a thick golden cord, his hands behind it, his golden half-mask pushed up and his face annoyed.', None),
}

# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Gambling house front": "A grand white house with a red carpet running down its steps, between two golden dice as big as wagons. Tall columns, bright windows and red awnings.",
"Card garden": "A garden with green hedges cut into hearts, clubs and diamonds, and white paths lit by round lamps. Marble benches, red roses and a small fountain.",
"Pawn room": ("A narrow room of brown wood where trousers, boots, wigs and wooden legs hang on hundreds of hooks, a blank tag on each. A barred counter and brass scales.", "a green glass lamp on the counter"),
"Dice hall": ("A low smoky hall with rows of green felt dice tables, each under its own red lamp. Dark wood panels, high stools and brass rails.", "the red lamps over the tables"),
"Room of the great wheel": ("A round room with a wheel of fortune as high as a house, painted in red, black and gold. Red velvet curtains, golden pillars and little bells.", "a ring of golden lamps"),
"Golden bar": ("A long curved bar of gold with a wall of a thousand glowing bottles, up to the ceiling. High red stools, crystal glasses and rolling ladders.", "the glowing bottles"),
"Losers' sofa room": ("A quiet pink room full of soft velvet sofas, with a big box of handkerchiefs on every little table. Tasselled cushions, silk wallpaper and wilted roses.", "small pink table lamps"),
"Private card room": ("A small dark green room with one round table and one crystal lamp, heavy velvet curtains on all sides. Carved chairs, stacks of chips and a drinks cabinet.", "the one crystal lamp"),
"Loan office": ("A cold marble office with a desk as big as a boat before a wall of iron safe doors, and one tiny low chair for visitors. Coin scales and stacked strongboxes.", "white lamps on the desk"),
"Cheaters' cellar": ("A brick cellar with a row of wooden pillories, its walls covered with marked cards, loaded dice and false sleeves. Iron rings, chains and barrels.", "torches on the brick walls"),
"Grand gambling hall": ("An immense hall of red and gold under a glass dome full of stars, with three rings of balconies and a waterfall of crystal lamps. Red pillars and golden devil statues.", "the waterfall of crystal lamps"),
"Giant board game": ("A hall whose floor is one huge painted board game, with wooden pieces as high as houses and a staircase of red dice. Golden walls and red curtains.", "big round golden lamps"),
}
C = {
"Gambler in debt": ("A catfolk man in a gambler's coat with card suits on it, up to his waist in a heap of unpaid bills, holding his head in despair.", "He throws a big armful of torn bills into the air like confetti and laughs.", None),
"Loan shark": ("An orc woman in a fur coat, lounging with her boots up on a golden pillory and greedily counting a heap of other people's rings.", "She stands stooped with her head and hands locked in the golden pillory, scowling, the rings at her feet.", None),
"Guard caught in a card": ("A giant glowing card of fate on a golden stand, a red-skinned, horned devil guard sunk into it up to his chest, stuck and struggling.", "The devil guard is only a flat painted picture on the giant card now, with a very surprised face.", 1.8),
"Imp with loaded dice": ("A small table bending under a huge heap of gold coins, a tiny red imp with horns behind it shaking a dice cup.", "The imp sits behind the bare table with its chin in its hands, the empty cup turned over before it.", 1.2),
"Raffle drum": ("A big glass raffle drum on a wooden stand, with paper slips tumbling in it, a small locked box with a red bow on top.", "The glass drum stands still on its stand with its little door open, and the place on its top is empty.", 1.6),
"Dragon bone dice": ("Two waist-high dice of white dragon bone, shimmering like pearls in all colours.", "Only a little heap of white bone dust is left.", .7),
"Rail of pawned coats": ("A long clothes rail full of fine fur coats and silk scarves, a small paper tag on every one.", "Only one single sock full of holes hangs on the empty rail.", 1.2),
"Bulldog at cards": ("A fat bulldog on a chair at a card table, five cards in front of it and a shining golden watch as its stake.", "The bulldog lies asleep with its head on the cards, and the golden watch is gone.", 1.0),
"Barmaid with a tray": ("A smiling catfolk woman in a barmaid's apron behind a little bar on wheels, holding out a tray of tall, cool fruit drinks.", "She leans on her little bar with a smile, among a lot of empty glasses.", None),
"Wild roulette wheel": ("A roulette table gone wild, its big red and black wheel spinning and firing iron balls like a cannon.", "The red and black wheel on the table stands still, its last iron ball lying quietly in it.", 1.0),
"Lady with a guard lift": ("A red-skinned devil lady with horns and a red gown, pulling a golden lever. Two guards with axes are already rising out of the floor on a round lift.", "The round lift is down and closed, and the devil lady stands beside her golden lever and makes a deep bow.", None),
"Brass card dealer": ("A card dealer made of brass, with gears in his neck, behind a small table. He flings sharp steel cards out of his sleeves in a wide spray.", "The brass dealer hangs over his table with a smoking neck, among scattered steel cards.", 1.3),
"Door with three dice": ("A closed red double door in a golden frame, three big dice set in it in a row, showing one, two and three dots.", "All three dice show six dots, and both wings of the red door stand wide open in the golden frame.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Gambler in debt": ("A catfolk woman in a fitted gambler's coat with card suits on it, long loose hair, up to her waist in a heap of unpaid bills, holding her head in despair.", "A catfolk woman with long loose hair, in a fitted gambler's coat with card suits on it, throws a big armful of torn bills into the air like confetti and laughs.", None),
 "Loan shark": ("An orc man in a fur coat over a silk waistcoat, broad and handsome with slicked-back hair, lounging with his boots up on a golden pillory and greedily counting a heap of other people's rings.", 'A broad, handsome orc man with slicked-back hair, in a fur coat over a silk waistcoat, stands stooped with his head and hands locked in the golden pillory, scowling, the rings at his feet.', None),
}

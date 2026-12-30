# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Grey outer wall": "A prison wall of grey stone as high as a cliff, with rows of tiny barred windows, a rope of bed sheets hanging from one. Iron spikes and round corner towers.",
"Double prison gate": "A dark stone passage between two huge iron gates, with thick chains and arrow slits in its walls. A raised portcullis, a guard's bench and iron lamps.",
"Yard of iron posts": "A wide bare prison yard full of iron posts with rings, set in straight rows like trees in an orchard. Grey stone walls, foot chains and iron balls.",
"Long cell hall": ("A long grey stone hall with three floors of barred cells, iron walkways and a dirty skylight. Spiral stairs, tin buckets and folded grey blankets.", "iron lamps along the walkways"),
"Guards' messy room": ("A cosy, messy stone guardroom with a round iron stove, a card table, half-eaten pies and socks on a string. Beer mugs, a key rack and sagging armchairs.", "the round stove and an oil lamp"),
"Cabbage kitchen": ("A steamy vaulted brick kitchen with a hill of cabbages, soup kettles as big as bathtubs and stacks of tin plates. Chopping blocks and giant ladles.", "the fires under the soup kettles"),
"Prison sewing room": ("A long bare stone room with rows of tiny sewing tables and heaps of grey cloth, under one high barred window. Spools of thread, stools and folded prison shirts.", "small lamps on the sewing tables"),
"Shackle store": ("A narrow stone store, its walls covered with iron shackles, from thin ones to giant ones as thick as trees. Barrels of padlocks, key rings and coils of chain.", "one hanging lantern"),
"Chained chapel": ("A small plain stone chapel with a row of foot chains on every wooden bench, under one round coloured window. A bare altar and iron candle stands.", "a few thin candles"),
"Windy wall walk": "The top of a grey prison wall, with iron spikes along its edge, small lookout huts and grey hills far behind. Alarm bells, fire baskets and torn flags.",
"Hall of failed escapes": ("A high stone hall full of failed escapes, shown off on stands: bent spoons, rope ladders, homemade wings and a patched balloon. Glass cases and velvet ropes.", "tall iron lamps"),
"Giant's cell": ("A stone cell as big as a church, with iron bars as thick as trees and giant shackles hanging on its wall. A heap of straw as high as a house, and a giant bucket.", "torches outside the iron bars"),
}
C = {
"Prisoner with wings": ("A woman in grey prison clothes with big homemade wings of bed sheets and broomsticks on her arms, one of them torn and broken. She looks at it sadly.", "She stands there beaming, both wings whole and spread wide, a small travel bag on her back.", None),
"Prison warden": ("A stiff man in a dark uniform with a huge moustache and many keys on his belt, sitting on a stool and counting the knots in a long rope of bed sheets.", "He sits on the stool wound up in bed sheets to his moustache, his hands tied, his keys on the ground.", None),
"Guards' swear jar": ("A glass jar as big as a barrel with a rusty screw lid, full of gold coins.", "The rusty lid lies beside the glass jar, and the jar is empty.", .9),
"Hollow iron ball": ("A prisoner's iron ball as big as a barrel, with a chain and a crack around its middle, a small wooden box showing inside.", "The iron ball lies there in two hollow halves, and the box is gone.", .9),
"Giant's tears": ("A giant's dented tin cup, as big as a bathtub, full of sparkling blue crystal tears as big as fists.", "Only a few cloudy grey drops are left in the giant tin cup.", .8),
"Tower of willow baskets": ("A high stack of finely woven willow baskets, one in the other.", "Only one crooked willow basket is left on the ground.", 1.5),
"Prisoner's velvet coat": ("A worn velvet coat on a wooden stand, red jewels sparkling through a tear in its lining.", "The lining hangs out of the velvet coat on its stand, and nothing sparkles in it any more.", 1.4),
"Cake with a file": ("A tall cream cake on a small wooden table, the end of an iron file sticking out of it.", "Only crumbs and the iron file are left on the plate on the table.", 1.1),
"Giant in a small cage": ("A giant man in grey prison clothes, squeezed into a small iron cage, bending two of its bars apart with his bare hands.", "The cage door is open. The giant sits before it, stretching his arms and grinning.", 1.4),
"Cook throwing cabbages": ("A furious, fat cook in a dirty apron beside a heap of cabbages, hurling one with each hand.", "The cook sits on the heap of cabbages and beams, holding out a full bowl of soup.", None),
"Wire with bells": ("A thin wire at knee height between two wooden posts, hung with a row of brass alarm bells.", "The brass bells hang silent on their wire between the posts, each one stuffed full of something soft and white.", .6),
"Wild sewing machine": ("An iron sewing machine as big as a horse, running wildly by itself, its needle as long as a sword stabbing down.", "The big sewing machine stands still, its leather belt hanging down in two pieces.", 1.5),
"Corrupt guard": ("A high barred iron gate between two stone posts. A guard with a ring of keys leans on it, whistling, one open hand held out.", "The barred gate stands wide open. The guard beside it looks the other way, his hand closed.", 1.7),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Prisoner with wings": ('A handsome man with tousled blond hair, in grey prison clothes, big homemade wings of bed sheets and broomsticks on his arms, one of them torn and broken. He looks at it sadly.', 'A handsome man with tousled blond hair, in grey prison clothes, stands beaming, his homemade wings of bed sheets and broomsticks whole and spread wide, a small travel bag on his back.', None),
 "Prison warden": ('A stiff, beautiful woman in a dark uniform with huge round glasses, a tight brown bun and many keys on her belt, sitting on a stool and counting the knots in a long rope of bed sheets.', 'A woman with huge round glasses and a tight brown bun sits on a stool wound up in bed sheets to her glasses, her hands tied, her keys on the ground.', None),
}

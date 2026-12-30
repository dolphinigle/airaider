# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Round garden door": "A high stone garden wall under thick ivy, with a perfectly round doorway and green leaves behind it. Climbing roses, ferns and two mossy stone urns.",
"Lawn of statues": "A wide, overgrown lawn with dozens of mossy stone statues, kings, dancers and beasts, standing about like guests at a party. Wild flowers and old trees.",
"Stone face maze": "A narrow maze path between tall, ragged hedges, with a big stone face looking out of the leaves at every corner. Brambles, fallen leaves and worn stone steps.",
"Fountain court": "A square garden court with three dry fountains in a row, each one a tower of stone fish, shells and moss. Low walls, stone benches and wild hedges.",
"Long green pool": "A long, straight pool of still green water, with a row of stone maidens pouring from empty jugs. Water lilies, reeds and overgrown hedges.",
"Old lemon house": ("A long glass house with half its panes gone, its lemon trees grown tall and crooked and out through the roof. Cracked clay tubs, rusty iron ribs and vines.", "daylight through the broken glass roof"),
"Shell grotto": ("A cool, dim garden cave with walls of white and pink sea shells, and stone water gods sitting in its niches. Trickling water, moss and little basins.", "candles in big sea shells"),
"Stone dog walk": "A long garden walk with a row of mossy stone dogs along it, from tiny lapdogs up to a hound as high as a house. Clipped old trees and rusty garden lamps.",
"Gardener's yard": "A yard with a low brick shed, high stacks of clay flowerpots and a row of statues without heads. Rakes, a wheelbarrow and a shelf of new stone heads.",
"Stone audience": "A small round garden theatre, its curved grass steps filled with rows of mossy stone people who sit and watch. Tall hedges and stone vases.",
"Middle of the maze": "A round clearing deep in a hedge maze, with a sleeping stone giant sitting among the leaves, the hedges growing over his shoulders. Birds' nests, wild roses and snails.",
"Ivy summer palace": "A white summer palace sinking under green ivy, winged stone beasts crouching along the whole edge of its roof. Tall broken windows, columns and stone urns.",
}
C = {
"Stone frog with coins": ("A fat, mossy stone frog sitting in a round fountain basin, gold coins shining in the green water around it.", "The round basin is dry, and the stone frog sits in it without a single coin.", 1.0),
"Sundial with a drawer": ("A stone sundial on a thick pillar, a secret drawer in it open by a crack. The corner of a small box shows inside.", "The drawer in the pillar of the sundial is pulled all the way out, and it is empty.", 1.0),
"Man stuck in a lion": ("A big wolfkin man, one arm stuck up to the shoulder in the mouth of a stone lion. He leans on it and tries to look relaxed, sweat on his forehead.", "He leans on the stone lion with a broad grin and wiggles all five fingers of his freed hand.", 1.1),
"Orchid thief": ("An elf man in a straw hat and a black mask, kneeling at a big stone pot of vines. He digs a glowing white orchid out of it, his sack full of flowers.", "He kneels there with bound hands, wrapped in green vines from his knees to his chin, a flower stuck in his hair.", None),
"Marble roses": ("A rose bush in an old stone pot, every flower turned to thin white marble with glittering veins of pure gold.", "The rose bush in its stone pot has only green leaves and cut stems left.", 1.2),
"Rack of lavender": ("A tall wooden rack hung with fat bundles of purple lavender.", "The tall wooden rack is bare, with a few purple crumbs under it.", 1.4),
"Cat with emerald eyes": ("A mossy stone cat as big as a cow, sitting upright, with two shining green emeralds for eyes.", "The mossy stone cat has two dark holes where its emerald eyes were.", 1.4),
"Flower bed with a pillow": ("A raised stone flower bed full of soft white camomile, clipped into the shape of a real bed with a plump pillow.", "The white flowers in the stone bed are pressed flat in the shape of a sleeper.", .7),
"Angry marble lady": ("A living white marble lady, furiously beating a stone gargoyle over the head with her own broken-off arm. Cracks already run all over the gargoyle.", "She stands on a heap of rubble with a proud smile, her broken-off arm over her shoulder like a club.", 1.2),
"Hopping stone rabbits": ("Four grey stone rabbits as big as pigs, leaping high and landing hard, the ground cracking and stones flying.", "The four stone rabbits sit quite still in a row, their paws on their bellies.", 1.2),
"White peacock": ("A white peacock screaming on top of a stone vase. Two marble guards beside it already open their eyes and grip their swords.", "The white peacock sits silent on the vase with its beak shut, and the two marble guards are plain statues.", 1.6),
"Marble discus thrower": ("A living white marble athlete on a round base, a stack of stone discs beside him. He spins and hurls one disc after the other.", "He stands proudly on his base beside the stack, the last disc under one arm, and waves.", 1.6),
"Overgrown gate": ("A tall iron garden gate between two stone posts, sewn shut all over by ivy stems as thick as an arm.", "Both wings of the iron gate stand open between the stone posts, rags of ivy hanging down from them.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man stuck in a lion": ("A stone lion with its jaws closed on the arm of a tall, strong wolfkin woman: her whole arm is inside its mouth up to the shoulder. She wears a sleeveless leather vest and trousers, leans against the lion's head and tries to look relaxed, sweat on her forehead.", 'The tall, strong wolfkin woman in a sleeveless leather vest and trousers leans on the stone lion with a broad grin and wiggles all five fingers of her freed hand.', 1.1),
 "Orchid thief": ('An elf woman with a long copper braid, in a straw hat and a black mask, kneeling at a big stone pot of vines. She digs a glowing white orchid out of it, her sack full of flowers.', 'The elf woman with the long copper braid kneels there with bound hands, wrapped in green vines from her knees to her chin, a flower stuck in her hair.', None),
}

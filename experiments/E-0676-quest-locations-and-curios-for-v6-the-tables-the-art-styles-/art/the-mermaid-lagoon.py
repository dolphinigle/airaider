# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"White palm beach": "A half circle of white sand around a bright blue lagoon, with palm trees leaning far out over the water. Coconuts, pink shells and flowering bushes.",
"Smooth white rocks": "Big white rocks, washed as round and smooth as sleeping animals, with clear blue pools between them. Starfish, tufts of beach flowers and small arches of stone.",
"Blossom pool": "A round blue pool under trees full of pink and orange blossoms, with swings of flowering vines hanging over the water. Floating petals, ferns and mossy stones.",
"Pearl beds": "A wide shallow bay with long rows of wooden posts and ropes, on which hundreds of pearl oysters hang in the clear water. Baskets, little rafts and a hut on posts.",
"Pearl sorting hut": "A long open hut with a palm-leaf roof, its wooden tables covered with trays of white, pink and black pearls. Brass scales, silk pouches and baskets of oysters.",
"Lagoon waterfall": "A high white waterfall falling from green cliffs into a blue lagoon, a rainbow in its mist. Hanging vines, big jungle flowers and smooth wet rocks.",
"Cave behind the waterfall": ("A round white cave with three natural arches at its back, a curtain of bright blue falling water behind each of them. Ferns, small pools and seats of smooth stone.", "a blue glow through the falling water"),
"Mermaids' hairdressing grotto": ("A round grotto lined with pink shells, with a row of tall mirrors, stone seats and shelves of combs and flower wreaths. Perfume bottles and bowls of pearls.", "glowing pearls around the mirrors"),
"Siren rocks": "Dark, jagged rocks rising steeply from a blue lagoon, with smooth seats worn into their tops and broken wooden ships below them. Torn sails, floating planks and white surf.",
"Water theatre": "A half circle of white stone seats rising around a small round stage that stands in shallow blue water. Shell-shaped canopies, garlands of flowers and slender columns.",
"Terraces of giant shells": "A hillside of enormous white shells, one above another, with blue water running from each one down to the next. Palm trees, flowering vines and pink corals.",
"Pearl queen's grotto": ("A high round sea cave with walls of shining mother-of-pearl, and a throne under a canopy of ten thousand hanging pearls. White corals, silk cushions and open shells.", "softly glowing pearls"),
}
C = {
"Vain merman": ("A handsome merfolk man with long golden hair, admiring himself in a tall mirror, a big open bag of gold coins at his feet.", "He blows a kiss to his own reflection in the tall mirror. The bag of gold is gone.", 1.2),
"Palm tree with a box": ("A short, crooked palm tree on a heap of white sand, its bare roots closed around a small locked box like fingers.", "The crooked palm tree stands there with an empty hollow between its roots.", 1.9),
"Bard without a voice": ("A catfolk man with a lute, sitting unhappily on a stone, a thick scarf around his neck, one hand at his sore throat.", "He stands on the stone and sings with his mouth wide open, the scarf thrown off and one arm in the air.", None),
"False mermaid": ("A big orc man in a wig of green seaweed and a sewn cloth fish tail, lying on a flat rock with a bag of stolen golden combs.", "He sits with roped hands and a crooked wig, his own fish tail pulled up to his armpits and tied with a cord.", None),
"Rack of mermaid hair": ("A wooden rack with thick, long locks of shining blue-green hair hanging on it like yarn.", "The wooden rack is bare except for a few short blue-green hairs.", 1.4),
"Table of sun cream": ("A white wooden table with neat rows of blue pots of white sun cream, one of them open.", "The white table is empty except for one open pot, scraped clean.", .9),
"Yawning giant clam": ("A sleepy giant clam with blue lips, as wide as a cart, yawning, a pearl as big as a head on its tongue.", "The giant clam is shut and fast asleep, a string of small bubbles rising from its blue lips.", 1.0),
"Coconut bar": ("A little bamboo bar with a palm-leaf roof, eight green coconuts, slices of pineapple and a bowl of straws on it.", "Only empty coconut halves with straws in them are left on the little bamboo bar.", 1.7),
"Bent palm with coconuts": ("A springy palm tree, bent down to the ground by a tight rope and loaded with coconuts like a catapult. It aims at a small guardhouse of white shells.", "The palm tree stands up straight. The guardhouse is a heap of broken shells with coconuts on top.", 1.6),
"Singing siren": ("A beautiful blue-haired merfolk woman on a rock, singing so shrilly that her song flies out of her mouth in visible rings and cracks the stones.", "She sits on her rock with her mouth shut and her arms folded, deeply offended.", 1.6),
"Lifeguard with a whistle": ("A muscular merfolk man in a red cap on a high wooden chair, a shell whistle at his lips and his cheeks puffed, one arm raised in alarm.", "He leans back in his high chair, his cap over his eyes, the whistle hanging on its string.", 2.0),
"Lion with a fish tail": ("A golden lion with a long blue fish tail for its hind part, roaring and slashing with its huge claws.", "The golden lion with the fish tail lies on its back and pats the air with its paws like a playful cat.", 1.2),
"Gate of two shells": ("Two giant white shells shut like a double door between two stone posts.", "The two giant white shells stand wide open between their stone posts.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Bard without a voice": ("A catfolk woman in a colourful bard's dress with a lute, sitting unhappily on a stone, a thick scarf around her neck, one hand at her sore throat.", "She stands on the stone in her colourful bard's dress and sings with her mouth wide open, the scarf thrown off and one arm in the air.", None),
 "False mermaid": ('A big, strong orc woman in a wig of green seaweed, a short cloth top and a sewn cloth fish tail, lying on a flat rock with a bag of stolen golden combs.', 'She sits with roped hands and a crooked wig of green seaweed, her own cloth fish tail pulled up to her armpits and tied with a cord.', None),
}

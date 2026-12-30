# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Crack in the mountain": "A narrow gap between two high snowy cliffs, opening onto a green valley far behind. Icicles, grey boulders and small blue flowers in the cracks.",
"Slim white bridge": "A thin white stone bridge curving high over a mountain river, with small waterfalls on both sides of it. Carved railings, mossy rocks and dark firs.",
"Golden pear orchard": "Terraces of old pear trees between low white walls, heavy with golden pears, with snowy mountains behind. Woven baskets and wooden ladders.",
"Waterfall pavilion": "A high waterfall coming down into a clear pool, with a slim white pavilion standing beside it in the spray. Ferns, wet rocks and pointed arches.",
"Street of white houses": "Slim white houses with pointed blue roofs, one above the other on a slope, with little streams running between them. Tiny bridges, round windows and flower pots.",
"Blue flower meadow": "A wide mountain meadow of blue flowers below a glacier, with a row of old white stone benches. Grey rocks, a thin stream and low pines.",
"Open reading porch": "A long open porch with thin white columns and low bookshelves, high above a green valley. Cushioned benches, rolled maps and climbing flowers.",
"Harp maker's workshop": ("A wooden workshop with unfinished harps along its walls, from tiny ones to one as high as the ceiling. Coils of silver string, carving tools and curled shavings.", "white glass lamps over the workbench"),
"Water wall dining hall": "A white dining hall without a back wall, where a waterfall comes down like a curtain behind the long tables. Slim columns, silver plates and tall glass jugs.",
"Guests' bedroom": ("A narrow white bedroom with a carved bed, silk curtains and one round window full of snowy mountains. A washbowl, a small harp and a vase of blue flowers.", "a silver lamp beside the bed"),
"Elder's terrace": "A half-round terrace with a ring of tall white stone chairs, high above a whole green valley and its waterfalls. Thin columns, blue banners and snowy mountains.",
"Hall of star windows": ("A high white hall with columns like slender trees and tall blue windows full of silver stars. Carved branches overhead, silver bowls and a raised stone seat.", "blue light through the star windows"),
}
C = {
"Golden wind chime": ("A tall white wooden frame hung with hundreds of gold coins on threads, glittering and swinging.", "The white frame is hung with bare threads, without a single coin.", 1.7),
"Fat sleeping marmot": ("A very fat marmot asleep on top of a small locked box, its paws folded on its belly.", "The marmot sleeps flat on the ground with its paws on its belly, without any box.", .8),
"Bored guest": ("A big warrior man in a flowery silk robe far too small for him, sitting over a tiny teacup. His chin on his fist, he is dying of boredom.", "He sits there beaming, the silk sleeves torn off and his old sword on his knees.", None),
"Druid with a vine": ("An elf woman in a robe of leaves, a druid with a cold smile. From her hand a flowering vine darts out like a snake, ready to tie somebody up.", "She is wrapped in her own flowering vine from her shoulders to her knees, wrists and all, with a very sour face.", None),
"Silver edelweiss": ("A grey rock with a thick cushion of silver edelweiss flowers that shine like polished metal.", "The grey rock is bare, with a few silver specks on it.", .8),
"Rack of pear wine": ("A white wooden rack of slim glass bottles full of golden pear wine.", "The white rack is empty.", 1.4),
"Golden harp": ("A golden harp on a round stone, its strings swinging as it plays by itself. Three small birds sleep at its foot.", "Only the round stone and the three sleeping birds are left.", 1.5),
"Healer hermit": ("A silver-bearded elf man in a patched robe on a tree stump, little jars of ointment all around him. He waves with a kind smile, a roll of bandage in his hand.", "He sits there smiling with closed eyes, all his little jars empty.", None),
"Wardens' frost bows": ("A white wooden frame with four long elven war bows, their silver strings crackling with blue frost. Two of the strings have snapped and curled up.", "The four bows hang there dull and grey, all their strings slack and curly.", 1.6),
"Goats kicking stones": ("Three white mountain goats on top of a tall rock, kicking a hail of heavy stones down from it.", "The three goats lie on top of the rock, chewing on green leaves, without a stone falling.", 2.3),
"Elf woman spinning fog": ("An elf woman in a silver robe at a white spinning wheel, spinning thick white fog. Three armed elf men are already stepping out of it.", "She sits with folded hands and a thin smile at the still wheel. The fog and its warriors are gone.", None),
"Angry elf poet": ("An elf man in blue velvet beside a tall reading desk, red with anger, hurling heavy inkpots. Black ink splashes through the air.", "He stands by his desk with one hand on his heart, bowing deeply, his inkpots in a neat row.", None),
"Swan gate": ("A high gate made of two white stone swans, their long necks wound tightly around each other.", "The two stone swans stand apart with raised heads, a wide open way between them.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Bored guest": ('A tall, strong warrior woman with cropped blonde hair, a flowery silk robe far too small for her over shirt and trousers, sitting over a tiny teacup. Her chin on her fist, she is dying of boredom.', 'She sits there beaming in her flowery silk robe over shirt and trousers, the silk sleeves torn off and her old sword on her knees.', None),
 "Druid with a vine": ('An elf man in a robe of leaves, a tall druid with long golden hair and a cold smile. From his hand a flowering vine darts out like a snake, ready to tie somebody up.', 'He is wrapped in his own flowering vine from his shoulders to his knees, wrists and all, with a very sour face.', None),
}

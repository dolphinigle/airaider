# Round 3: the tiles' look inside the production room, four ways, farm and smithy. Writes prompts/<way>-<building>.txt
import json, os
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(f'{H}/../..')
S = json.load(open(f'{R}/v5/src/unitart/illustration-style.json')); SP = json.load(open(f'{R}/v5/src/unitart/sprite-prompt.json'))['style']
B = {
 'farm': dict(place="a big stone-built farmhouse garden hall in late spring", around="Dressed grey stone walls and a slate roof edge frame the scene; the far side is open onto a green meadow with blossoming trees; garden tools, watering cans, baskets of harvest and hanging herbs around the edges. Warm morning sunlight.",
  sq='plot', rows=[["tall golden wheat", "tall golden wheat", "blue-flowering flax", "small apple trees heavy with red apples"], ["orange carrots and round green cabbages in rows", "orange carrots and round green cabbages in rows", "tall golden wheat", "rows of bright red and yellow tulips"], ["orange carrots and round green cabbages in rows", "blue-flowering flax", "bare dark tilled soil, empty", "wild ground with weeds, stones and an old stump"]],
  who=["a broad grown human man in a patched tunic cutting the wheat in the first {sq} of the back row with a sickle", "a broad-shouldered grown orc woman with green skin and a full work dress watering the cabbages in the first {sq} of the middle row", "a burly wolfman with grey fur pulling carrots in the first {sq} of the front row", "a shapely grown elf woman in a long-sleeved dress picking apples in the last {sq} of the back row"]),
 'smithy': dict(place="a big stone-built castle smithy", around="Dressed grey stone walls with a great glowing forge and chimney hood at the back, tool racks, bellows, coal heaps and a water trough around the edges, a tall window with evening light. Orange firelight against cool blue shadow, sparks and thin smoke.",
  sq='bench', rows=[["a small smelting furnace pouring glowing orange iron into bar moulds", "a small smelting furnace pouring glowing orange iron into bar moulds", "a bench of finished hammers, axes and shovels", "a bench of heavy iron chains in coils"], ["an anvil with a glowing sword and a rack of finished swords", "an anvil with a glowing sword and a rack of finished swords", "a stand with a half-built iron cage", "a small smelting furnace with stacked bright silver steel bars"], ["a wooden stand wearing a polished breastplate and helmet", "a bench of finished hammers, axes and shovels", "a bare swept stone floor, empty", "broken stones, rubble and an old cracked barrel"]],
  who=["a broad grown human man in a leather apron tending the furnace in the first {sq} of the back row", "a red-scaled dragonkin man with a dragon head hammering the glowing sword in the first {sq} of the middle row", "a broad-shouldered grown orc woman with green skin and a full leather apron over a shirt polishing the breastplate in the first {sq} of the front row", "a burly wolfman with grey fur coiling the chains in the last {sq} of the back row"]),
}
# way: the view, what holds a square, how the squares lie
W = {
 '1-floor': dict(name='set in the floor', farm="The camera looks down into the room from high at the front. The floor holds twelve square garden plots, four across and three deep, each a sunken bed with a low kerb of cut stone, its plants growing up out of it full and lush, narrow flagstone paths between.",
   smithy="The camera looks down into the room from high at the front. The floor holds twelve square work bays, four across and three deep, each a low square platform of cut stone with an iron edge and its own station standing on it, narrow flagstone paths between."),
 '2-trays': dict(name='little models on steps', farm="The room is seen from the front. In front of the wall stand three long broad stone steps, each higher and further back than the one before, and on every step stand four big square planters side by side, thick chunky oak boxes with iron corners, each a complete little garden like a model, its plants spilling over the rim.",
   smithy="The room is seen from the front. In front of the wall stand three long broad stone steps, each higher and further back than the one before, and on every step stand four big square stands side by side, thick chunky blocks of dark stone with iron corners, each carrying a complete little workshop scene like a model."),
 '3-frames': dict(name='framed pictures on the wall', farm="The room is seen straight from the front. Its middle is filled by one great carved oak lattice, twelve large square openings, four across and three high, all exactly the same size with rounded corners and brass studs. Each opening is a small window into its own garden scene, with its plants close up and big, sunlit, and a little depth behind.",
   smithy="The room is seen straight from the front. Its middle is filled by one great riveted iron lattice, twelve large square openings, four across and three high, all exactly the same size with rounded corners and brass studs. Each opening is a small window into its own workshop scene, with its work close up and big, lit by its own fire, and a little depth behind."),
 '4-alcoves': dict(name='open cells, cut away like a doll house', farm="The room is seen straight from the front, tall and cut away. Three garden terraces rise one above the other up the whole back of the room, each terrace divided by low stone piers into four square open cells, all exactly the same size, each cell a small garden of its own with deep soil shown in cross-section along its front edge, vines and small waterfalls running down between the terraces, wooden stairs at the side.",
   smithy="The room is seen straight from the front, tall and cut away. Three galleries rise one above the other up the whole back of the room, each gallery divided by stone piers into four square open cells under low arches, all exactly the same size, each cell a small workshop of its own glowing with its own firelight, chains and hoists running down between the galleries, iron stairs at the side."),
}
ORD = ['back', 'middle', 'front']; UP = ['top', 'middle', 'bottom']
for w, V in W.items():
    for b, D in B.items():
        rn = ORD if w == '1-floor' else UP; sq = 'square'
        rows = '\n'.join(f"- {rn[i].capitalize()} row, left to right: " + '; '.join(r) + '.' for i, r in enumerate(D['rows']))
        who = '; '.join(x.format(sq=sq).replace('back row', f'{rn[0]} row').replace('front row', f'{rn[2]} row') for x in D['who'])
        open(f'{H}/prompts/{w}-{b}.txt', 'w').write(f"""A finished screen from a 2D fantasy management game: {D['place']}, where the player chooses what each square makes. 16:9 landscape, 1920 x 1080. The room fills the frame to every edge.

{V[b]} The squares take up most of the picture, are all the same size, and line up exactly in rows and columns. What a square makes reads at a glance from its shape and colour, and two squares that make the same thing look the same.

What the twelve squares hold:
{rows}

Four workers, each busy inside one square, big enough to read, never hiding what the square makes: {who}. The other squares have nobody in them.

Around the squares: {D['around']}

{S['rendering']}
{S['setting']}
{S['lighting']}
The workers: {SP['proportions']} Grown adults in their thirties with defined adult faces, broad or shapely adult builds, dressed for the work, tops covering the chest.

{S['constraints']} No interface, icons, signs or labels.

Background: opaque, painted to every edge.
""")

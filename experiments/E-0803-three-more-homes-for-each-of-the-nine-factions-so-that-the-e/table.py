"""E-0803: the new faction homes, those of rounds 1 and 2 that stay and 6 of round 3 (points 4555, 4557; the rows they replace are in git and raw/old/). Row: number | name | concept (what the place is) | art concept (what this picture shows) | what makes it grand | view | light | the quiet right third.
Claude wrote all 27 side by side, beside the nine accepted ones (E-0725), after the factions' cards, all equally GRAND (point 4491) (docs/design/factions.artifact.html: how they build).  python3 table.py: checks the table, writes table.json, art-table.json and prompts/<id>.txt"""
import glob, json, os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
T = {
'kingdom': ('Western Kingdom', [
  (2, 'The royal hall', 'The immense white hall of the castle where the King receives his guests.',
   'A hall of white stone as vast as a cathedral, its slender pillars and pointed arches soaring out of sight. A deep blue carpet runs to the King’s empty golden throne under a colossal rose window. Lords, ladies and knights stand in small groups.',
   'The vault is so high that the whole court looks tiny beneath it.',
   'from a low place just inside the doors, looking up along the hall', 'Golden morning sun falls in long shafts through the tall windows. Solemn, noble and bright.', 'only pale pillars and soft sunlit haze'),
  (6, 'The great market', 'The evening market on the great square, in the heart of the King’s city.',
   'A vast paved square is closed in on all sides by guild halls of carved white stone and painted timber, with tall stepped gables and steep blue slate roofs. On the left a colossal open market hall soars on pointed arches above a wide flight of steps. A huge tiered fountain with stone lions stands in the middle, among rows of bright striped stalls full of bread, cloth, fruit and copper, and crowds of townspeople.',
   'The guild halls are as high as cathedrals, and the crowd under the arches is tiny.',
   'from the paving of the square itself, at eye level; the tall fronts rise steeply all round and only the evening sky stands above their roofs', 'Clear blue evening, first stars, thousands of warm lamps in the windows, arches and stalls, gleaming wet paving. Lively, warm and festive.', 'only one plain guild hall front in blue shade and empty paving'),
  (7, 'The river gate', 'The great river gate of the royal city.',
   'Two colossal white stone kings, taller than any tower, hold up the huge arch of the river gate, and sailing ships pass below it. Behind it the royal city climbs a whole mountain, white walls, blue slate roofs and spires in tier over tier, up to the King’s castle among the clouds.',
   'The kings are higher than any ship’s mast by ten times, and the city behind them fills the sky.',
   'from a boat far out on the river, low, the whole gate left of the middle and the mountain city high above it', 'Early morning. There is one sun, low and far to the left, outside the picture, so no sun is seen. Its warm light falls from the left on everything: every left side is golden, every right side lies in cool blue shade, and every shadow falls to the right. The water mirrors only the pale sky and the gate, with no sun and no sun path on it. Ancient, proud and beautiful.', 'only open river, mist, far hills and plain pale sky')]),
'jarldom': ('Northern Jarldom', [
  (2, 'The Jarl’s hall', 'The enormous timber hall from which the Jarl rules the north.',
   'An enormous dark timber hall, its carved pillars whole giant trees, its beams ending in dragon heads high in the smoke. A fire as long as a ship burns between heavy oak tables, and the Jarl’s empty high seat stands under two gigantic carved axes.',
   'The pillars are as thick as houses and fade into the dark above.',
   'from a low place at the end of the long fire, looking up along the hall', 'Night, warm firelight, thin smoke under the black roof. Proud, warm and ancient.', 'only dark pillars, shadow and a little smoke'),
  (3, 'The ship cavern', 'A giant sea cave under the city, where the Jarl keeps his war fleet.',
   'A sea cave as high as a mountain, with dozens of longships at timber docks built storey over storey up its rock walls. The Jarl’s own giant longship, with a carved dragon prow, lies in the middle, and icicles as long as masts hang above it.',
   'The longships are small under the high roof of rock.',
   'from the dark water inside, out toward the bright mouth of the cave', 'Cold pale daylight pours in through the huge cave mouth, amber lanterns on the docks, steel blue water. Mighty, cold and secret.', 'only the bright cave mouth, sea mist and calm water'),
  (4, 'The frozen falls', 'The Jarl’s mountain fortress beside a waterfall of ice.',
   'A frozen waterfall as high as the mountain hangs beside a fortress of dark timber halls and watchtowers, stacked up the sheer cliff and joined by endless stone stairs. A giant beacon fire burns on the topmost tower.',
   'The topmost tower stands among the clouds, and the halls are small beside the ice.',
   'from the foot of the cliff, steeply up', 'Winter sunrise, pink peaks, blue shadow, light shining through the ice. Wild, hard and majestic.', 'only open air, blowing snow and far peaks')]),
'empire': ('Eastern Empire', [
  (3, 'The grand canal', 'The widest canal of the city, lined with towers full of lanterns.',
   'Crimson towers ten floors high, every floor with its own curved black roof and glowing paper screens, line the left bank of a broad canal as far as one can see. Far down the canal, in the middle of the picture, a giant red bridge with a gatehouse arches over the water, and thousands of lanterns float along the towers and up into the sky.',
   'The boats are tiny below the towers.',
   'from a boat on the canal, low over the water, looking up', 'Deep blue night, a huge full moon, red and gold lantern light. Dreamy, rich and beautiful.', 'only dark water, a few far lanterns and night sky'),
  (5, 'The audience hall', 'The great palace hall where the Empress receives a thousand guests.',
   'An immense crimson hall with a dark polished floor under a carved golden ceiling. The Empress’s empty golden seat stands high on broad white steps before one giant golden screen of painted cranes. The whole seat, its steps and the way to it are free and open, and the crimson pillars stand only in two long rows, one along each side wall.',
   'The pillars are as high as pagodas, and the guests kneeling along the sides are tiny.',
   'from the middle of the open floor, straight at the seat, which stands a little left of the middle of the picture with nothing in front of it', 'Soft spring morning, light falling in between the pillars, petals on the floor. Calm, splendid and precious.', 'only the far row of pillars, pale blossom and haze'),
  (6, 'The imperial gardens', 'The Empress’s gardens, as large as a country.',
   'Immense gardens of winding lakes, rocky hills and seas of pink cherry trees and hanging wisteria. Crimson pavilions many roofs high stand on islands, red arched bridges as long as streets join them, and high waterfalls drop into the lakes. The Empress’s palace crowns a far hill.',
   'The gardens reach to the horizon, and the court ladies on the bridges are tiny.',
   'from a high garden terrace, wide over the lakes and islands', 'Clear spring morning, fresh light, thin mist on the water, white cranes in flight. Graceful, rich and dreamlike.', 'only open lake, mist and far blossoming hills')]),
'isles': ('Southern Isles', [
  (3, 'The feast hall', 'The domed palace hall where the Prince feeds the whole city, open to the sea.',
   'An enormous round white hall under a dome of blue and turquoise tiles as wide as a harbour, ringed by arches as high as masts and open to the sea. Long low tables are heaped with roast fish, fruit and wine, and hundreds of guests celebrate among saffron cushions.',
   'The guests are tiny under the dome.',
   'from a low place at the edge of the hall, over the feast and up into the dome', 'Starry tropical night, a thousand hanging brass lanterns, moonlight on the sea. Merry, warm and splendid.', 'only open arches, night sea and stars'),
  (4, 'The water palace', 'The Prince’s summer palace, built on arches in a lagoon.',
   'A vast white palace with a crowd of turquoise domes and golden tips stands on hundreds of round arches in a clear lagoon. Waterfalls pour from its hanging gardens of pink flowers, and wide white stairs go down into the water.',
   'It is as large as a whole island, and the boats sail in under its arches.',
   'from just above the water, looking up', 'Sunset, pink and orange sky, the whole palace mirrored in the lagoon. Peaceful, sweet and radiant.', 'only still water, glowing sky and far palm islands'),
  (6, 'The great port', 'The busiest port of all the seas, with its long piers.',
   'Long piers are the main thing: broad white stone piers and wooden ones on thick posts run far out into the turquoise water, one behind another. Big round-bellied merchant ships with saffron sails lie moored along both sides of each, under tall wooden cranes. Porters and traders crowd the planks among barrels, clay pots, fruit and bright cloth. Behind, the white city rises up the cliffs, turquoise dome over turquoise dome.',
   'The piers are as long as streets, a hundred ships lie along them, and the people on them are tiny.',
   'from above the head of the nearest pier, looking along it over the water to the city; the piers begin at the left and in the middle', 'Hot bright noon, deep blue sky, sparkling turquoise water. Loud, sunny and generous.', 'only open turquoise water, one far pier, a few far sails and bright sky')]),
'tribes': ('Wolfkin Tribes', [
  (2, 'The Chieftain’s lodge', 'The gigantic round lodge where all the tribes meet round one fire.',
   'A gigantic round lodge of whole pine trunks, its roof held up by a ring of mammoth tusks as tall as trees. A bonfire as high as a house burns in the middle, with rings of fur-covered log benches rising around it, and great hides and antlers hang above.',
   'The hunters at the fire are tiny under the arch of the tusks.',
   'from a low place just inside the entrance, looking up over the fire', 'Winter day, a broad shaft of white snow light falls through the roof opening onto the fire. Wild, warm and proud.', 'only log walls, soft daylight and thin smoke'),
  (4, 'The totem hill', 'The holy hill in the forest, where the tribes honour their greatest hunters.',
   'Wooden wolf totems as tall as castle towers, each carved from one giant pine, crown a snowy hill above an endless forest. Hundreds of log steps lead up between great fires to the largest, a howling wolf that stands over all the treetops.',
   'The hunters on the steps do not reach the totems’ paws.',
   'from the foot of the steps, steeply up at the totems', 'First light of a winter dawn, golden rays through freezing mist. Silent, ancient and mighty.', 'only misty treetops and soft light'),
  (7, 'The snowy pine forest', 'The old pine forest of the north, deep in snow.',
   'A wild, untouched northern pine forest in deep winter. Mighty old pines, seen whole from their snowy feet to their pointed tops, stand on both sides of a white glade, every bough thick with dark green needles and bent under heavy cushions of snow. Behind them rank upon rank of snow-white pines climbs up into the mist. Untrodden snow lies in high soft drifts, and a small frozen stream winds through it.',
   'The pines are taller than any castle, and a whole mountain is covered with them.',
   'low from the snow of the glade, along the stream into the depth and up to the treetops', 'Cold clear winter morning. One low sun stands hidden behind the pines at the upper left; its long golden shafts fan out from there, and blue shadows stretch away from it over glittering snow. Silent, wild and sublime.', 'only smaller far pines, smooth snow and pale mist')]),
'bazaar': ('Catfolk Bazaar', [
  (2, 'The covered market', 'The largest market hall in the world, where anything can be bought.',
   'A sandstone market hall as high as a cathedral, with five storeys of pointed arches and galleries full of stalls, under a long row of golden domes. Rugs, brass lamps, jewels and spices overflow everywhere, and violet silks as long as sails hang from the vault.',
   'The crowd in the main aisle is tiny under the domes.',
   'from a low gallery, along the whole hall and up into the domes', 'Afternoon, slanting beams of sun through openings in the domes, golden dust. Rich, warm and full of secrets.', 'only hanging silk, shaded arches and golden dust'),
  (3, 'The caravan gate', 'The giant desert gate where all the caravans come in.',
   'A cream sandstone gate as high as a cliff, its pointed arch covered in gold and violet tiles, stands between two huge round towers with golden domes. Endless lines of loaded camels stream over the dunes toward it, and through the arch shines the great golden dome of the city.',
   'The camels are tiny before the gate.',
   'from the crest of a dune outside, low, looking up at the gate', 'Early morning, pale gold sky, long blue shadows on the sand. Vast, rich and dreamlike.', 'only open dunes, thin dust and pale sky'),
  (4, 'The golden court', 'The inner court of the Bazaar Master’s palace.',
   'A palace court as large as a city square, ringed by twelve floors of carved arches and lace-like balconies, with golden domes only at the very top. A star-shaped pool with a towering golden fountain fills its middle, among palms, flowering vines and violet silks.',
   'The fountain is as high as a tower, and the people beside it are tiny.',
   'from under the lowest arches, over the pool and up to the domes', 'Warm starry night, thousands of small brass lamps mirrored in the pool, violet shadows. Sly, silent and luxurious.', 'only dark arches, vines and a few small lamps')]),
'woods': ('Elven Woods', [
  (2, 'The Elder’s hall', 'The council hall of the elves inside a living giant tree.',
   'A hall as high as a mountain inside one living hollow tree, its pale walls grown into slender pillars, winding stairs and tall pointed windows. A seat of white roots stands above a clear spring, and hundreds of silver lanterns hang from leafy branches far above.',
   'The elves at the spring are tiny, and the top is lost in green light.',
   'from a low place on the mossy floor, steeply up through the hall', 'Morning, soft green light through leaves and windows. Holy, gentle and very old.', 'only pale root walls and soft green light'),
  (3, 'The lantern bridges', 'The great bridges high in the treetops, where the elves walk at night.',
   'A white arched bridge as fine as lace sweeps in a long curve through the crowns of colossal trees, toward a cluster of tall slender towers. Dozens of other bridges hang above and below it, with a thousand silver lanterns and white blooming vines.',
   'Below the bridges the trunks go down and down into the mist, with no ground to be seen.',
   'from high on the bridge, along its curve to the towers', 'Clear night, a huge silver moon, green leaves in blue moonlight, drifting fireflies. Magical, silent and a little sad.', 'only dark leaves, moonlit mist and stars'),
  (5, 'The Tree of Life', 'The giant tree that gives the woods their life, with the elves’ first city in it.',
   'One ancient tree as large as a mountain, its whole crown in white blossom, stands over a lake as still as a mirror. A city of slender white towers, stairs and arched terraces lies among its giant roots and climbs along its boughs, full of silver lanterns.',
   'Clouds drift through the tree’s branches, and a whole tower stands on a single bough.',
   'from the shore across the lake, looking up at the whole tree, which stands left of the middle', 'First light of dawn, pale pink and silver blue sky, white petals drifting over the water. Silent, tender and sublime.', 'only still water, mist and far low forest')]),
'throne': ('Dragon Throne', [
  (2, 'The great vault', 'The Hoardlord’s treasure vault, deep inside the mountain.',
   'A cavern as large as a city, filled with mountains of gold coins, crowns and gems. Colossal black stone dragons hold up its roof, and a golden throne stands on top of the highest hill. Fires burn on pillars as tall as towers.',
   'A lone dragonkin guard on the gold is tiny beside the stone dragons.',
   'from a ledge above the gold, over the whole vault', 'Hundreds of fire bowls, the whole cavern shining gold, black shadows above. Greedy, grand and menacing.', 'only dark rock, shadow and a faint gold shimmer'),
  (3, 'The great forge', 'The forge in the heart of the mountain, where the dragonkin work steel in lava.',
   'Lava pours from the jaws of a stone dragon’s head as large as a castle, into wide glowing channels. Chains with links as large as gates hang from the dark roof, and a few dragonkin smiths hammer glowing blades at black anvils.',
   'The falling lava is higher than any tower, and the smiths are tiny before it.',
   'from a low bridge in the cavern, steeply up at the dragon’s head', 'Deep black and burning orange, heat haze, showers of sparks. Fierce, loud and overwhelming.', 'only black rock, smoke and dull red glow'),
  (6, 'The dragon’s lair', 'The lair of the oldest dragon, in a ruined temple on the mountain’s peak, with all its treasure.',
   'The same painting as raw/old/throne-5-a.png, edited: the dragon, the temple and the sky stay as they are. The dragonkin and all bones are gone, and the dragon lies among mountains of gold coins, jewels, crowns, goblets and open chests that cover the whole floor.',
   'The dragon is as large as a castle, and its treasure lies as high as hills.', 'as before', 'As before, with the gold gleaming in it.', 'as before')]),
'horde': ('Orc Horde', [
  (2, 'The Warchief’s hall', 'The monstrous hall where the Warchief feasts and sells his captives.',
   'A monstrous hall of black timber and dark hides, held up by curved tusks as tall as towers. A giant throne of skulls and iron stands above a fire pit as wide as a street. Orcs drink at long tables, and captives of many races sit in hanging iron cages.',
   'The throne is as high as a watchtower, and the orcs do not reach its first step.',
   'from a low place before the fire pit, steeply up at the throne', 'Night, blood red firelight, thick smoke, hard black shadows. Savage, loud and threatening.', 'only dark hides, smoke and dull red light'),
  (3, 'The fighting pit', 'The giant arena where the orcs fight for rank.',
   'An arena as large as a crater, dug deep into the earth and ringed by rows of black log stands full of roaring orcs. Two huge orc warriors fight an armoured war beast in the sand. A ring of gigantic tusks curves over it all, and striped hide tents crowd the far rim.',
   'Ten thousand orcs fill the stands, and the tusks are higher than any tree.',
   'from the crater’s rim, above the highest stands, down into the arena', 'Burning hot afternoon, hard sun, clouds of yellow dust. Brutal, wild and thrilling.', 'only the bare earth rim, dust and hazy sky'),
  (6, 'The great bonfire', 'The great night fire of the whole horde.',
   'A single bonfire of whole tree trunks, as high as a tower, blazes in the middle of a wide dark valley. A great unbroken ring of hundreds of orcs stands round it, row behind row, black shapes against the glare, seen from behind, with raised axes, spears and horned helmets. Behind the fire a giant stone idol of an orc with huge real tusks towers out of the smoke, half lit from below.',
   'The fire is higher than a castle tower, the idol is higher still, and the orcs in the ring are tiny.',
   'from a dark rise some way behind the ring, over the backs of the crowd to the fire, which stands a little left of the middle', 'Black night, one huge orange red fire as the only light, a storm of sparks, smoke under a dim red moon. Wild, savage and mighty.', 'only dark valley, low smoke and a few far rows of black shapes')]),
}
NEW = {'kingdom-6': 'kingdom-5', 'kingdom-7': 'kingdom-3', 'isles-6': 'isles-5', 'tribes-7': 'tribes-5', 'throne-6': 'throne-5', 'horde-6': 'horde-5'}   # round 3 (points 4555, 4557): the new one and the one it takes the place of
NOLOGO = {'empire-3', 'empire-5', 'empire-6', 'tribes-7', 'throne-6', 'horde-6'}
WHO = {  # a people in the words that painted it right (E-0725's last prompts; art.md "Beastfolk")
'kingdom': 'Any people are western humans in fine medieval clothes', 'jarldom': 'Any people are northern humans in wool and fur, four or five in the whole picture', 'empire': 'Any people are eastern humans in long robes', 'isles': 'Any people are brown- and dark-skinned southern humans in light, bright clothes',
'tribes': 'Any people are wolfkin. The men are wolves who walk upright: a wolf’s head, and one thick coat of grey, brown or white fur over the whole body, with furry arms and big furry, clawed hands wherever the sleeves end. The women have human faces and human arms, wolf ears and one bushy wolf tail each. All are bareheaded, their wolf heads and ears plain to see',
'bazaar': 'Any people are catfolk in robes and sashes, all bareheaded, two pointed cat ears plain to see on every one. The men are furry cats who walk upright, with a cat’s head; the women have human faces and cat ears. Their robes fall straight and cover their tails, and the outline of every figure is clean',
'woods': 'Any people are elves with long pointed ears, in flowing robes', 'throne': 'Any people are dragonkin: scaled from head to foot, with a dragon’s head, two long horns swept back and one heavy scaled tail, in black plate with dull gold edges',
'horde': 'The orcs are green-skinned, tusked men and women in hide and iron. Captives are grown men and women in iron collars and plain rough clothes'}
LOVE = dict(kingdom='deep blue, white and gold', jarldom='snow blue, white and dark wood', isles='saffron yellow and teal', tribes='brown, bone white and grey', bazaar='plum violet and gold', woods='pale green, moss and silver', throne='black, ember red and gold', horde='dark green, bone and rust red')
LOGO = dict(kingdom='a rearing lion', jarldom='two crossed axes', isles='a sun over waves', tribes='a howling white wolf’s head', bazaar='a golden key', woods='a round tree with curling roots', throne='a flying dragon', horde='an orc skull with a stripe')
MOOD = dict(throne='An awe-inspiring dark fantasy', horde='A ferocious fantasy')
SHIPS = {'kingdom-7', 'jarldom-3', 'isles-4', 'isles-6'}
GRAND = 'Great size, height and depth are the point of this painting: the great things tower to the top of the picture, layer behind layer fades into haze, and countless tiny windows, stairs and people show how huge everything is. Dramatic light and deep shadow.'
OWN = {   # what stands in place of the common lines: size, people, logo (None = the common one)
 'kingdom-6': ('Great size and height are the point of this painting: the market hall and the guild halls tower to the top of the picture like cliffs of carved stone, and countless tiny windows, stairs and people show how huge they are. The square is a closed room under the sky: behind the roofs there is nothing but open evening sky, no hill, no castle and no far city. Dramatic light and deep shadow.', 'Everybody is a grown western man or woman in fine medieval clothes, all of an adult’s full height, small, in the middle distance or beyond, busy with the market. Nobody stands close to us and nobody poses.', None),
 'tribes-7': ('Great size, height and depth are the point of this painting: the trees tower out of the top of the picture, and trunk behind trunk fades into the mist. Dramatic light and deep shadow.', 'This is pure wild nature, with nobody in it and nothing built or made by hands: only trees, snow, rock, ice and light.', 'There are no signs or emblems.'),
 'horde-6': ('Great size, height and depth are the point of this painting: the fire and the idol tower to the top of the picture, and row behind row of tiny dark shapes fades into the smoke. Dramatic light and deep shadow.', 'Everybody here is a grown orc, broad and strong, with horned helmets and axes. They are seen from behind or as black shapes against the fire, all small and far from us, so that no face is seen. They stand and raise their arms and weapons to the fire.', 'There are no signs, emblems or banners.')}
EDIT = {'throne-6': ('throne-5', '''Edit the attached painting, 1536 x 1024 pixels, wide landscape format. Keep it the same painting: the same huge dragon, with exactly the same head, face, eyes, horns, scales, wings, claws, tail, pose, size, place and colours, the same ruined temple, storm sky, light, style and composition. Change only these things:

1. Take away the three small armoured figures in front of the dragon. Nobody is in the picture but the dragon.
2. Take away every skull, skeleton and bone.
3. Fill the lair with an immense treasure, far more than now. Hills and mountains of gold coins cover the whole floor, lie heaped round the dragon and against the pillars, and spill down the steps to the lower edge. In the gold lie crowns, goblets, jewelled swords, golden plates, strings of pearls, great red, green and blue gems and open chests full of more. The gold gleams in the light that is already there. The heaps lie in front of, beside and behind the dragon and leave its head, chest, wings and claws as free as they are now.

On the right third the treasure lies lower and calmer, because a person will stand in front of it later. No text, letters or numbers anywhere. Painted to every edge.''')}   # a picture painted from the one before
STYLE = '''Style: Richly detailed Japanese mobile RPG anime art. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows and glossy highlights.
Setting: Textured materials, lived-in surfaces, layered depth and small props that tell whose place this is.
Lighting: Layered light and shadow, clear rim lighting. Light and colours match the scene's mood, weather and hour.
No text, letters or numbers anywhere. Painted to every edge.
'''
def prompt(k, i, r):
    _, name, concept, art, grand, view, light, quiet = r; fac = T[k][0]
    first = f'{MOOD.get(k, "A breathtaking")} background painting for a fantasy RPG, wide landscape format, 1536 x 1024 pixels: {concept[0].lower() + concept[1:]} It belongs to the {fac}.' + (' Above all it is beautiful: a place anybody would long to visit.' if k not in MOOD else '') + ' At first glance one sees how huge and grand it is.'
    people = f'{WHO[k]}. Everybody is a grown adult, small, in the middle distance or beyond, busy with their own day. Nobody stands close to us and nobody poses.'
    me = f'{k}-{i}'; size = GRAND
    if me in EDIT: return EDIT[me][1]
    if k == 'empire': logo = 'The buildings, the trees, the lanterns and the light tell whose place this is. There are no flags, banners or emblems anywhere.'
    else: logo = f'''The people's logo: the attached picture shows it, {LOGO[k]}. It is optional. Use it only if a place in this painting truly calls for it, and never force it: the painting is about the place, and it is just as good with no logo at all. If you use it, use it sparingly and choose yourself where and on what, the way this people would really use it: a hanging, a tapestry, a painted wall, a carving, in whatever shape comes naturally.{" The ships and boats carry no flags." if f"{k}-{i}" in SHIPS else ""}

Wherever it appears, only the shape of the logo matters: keep it the same. Its colours are free: this people love {LOVE[k]}, in whatever tone fits the thing it is on and the light around it. It is small and at a distance, whole, worn and old, part of the place, in the same light, shadow and mist as everything around it, and never brighter than what is beside it. Never copy the picture's flat look or its grey ground. The foreground has none.'''
    if me in OWN: size, people, logo = (new or common for new, common in zip(OWN[me], (size, people, logo)))
    return f'''{first}

Scene: {art}

What makes it grand: {grand} {size}

{people}

{logo}

Atmosphere: {light} Great depth from the nearest things to the far distance.

Composition: Seen {view}. The main things rise in the left and middle of the picture. The right third stays quieter, {quiet}, because a person will stand in front of it later.

{STYLE}'''
rows = [dict(id=f'{k}-{r[0]}', faction=k, name=r[1], concept=r[2], artConcept=r[3], grand=r[4], view=r[5], light=r[6], quiet=r[7]) for k, (_, R) in T.items() for r in R]
if __name__ == '__main__':
    bad = []; LIGHT = r'\b(?:daylight|sunlight|sunny|sunset|sunrise|dawn|dusk|moonlight|noon|evening|morning)\b'; DRAWS = r'\b(?:clock|cards|portraits?|mirrors?|signs?|posters?|letters?|books?|flags?|banners?|cross|crosses|slaves?)\b'; KID = r'\b(?:child|children|kids?|baby|babies|cubs?|kittens?|boys?|girls?|young)\b'
    for r in rows:
        n = len(r['artConcept'].split())
        if not 25 <= n <= 75: bad.append(f"{r['id']}: art concept of {n} words")
        for what, rx in (('light', LIGHT), ('draws writing, flags or people', DRAWS), ('child', KID)): bad += [f"{r['id']}: {what}: {m}" for m in re.findall(rx, r['artConcept'].lower())]
    assert len({r['id'] for r in rows}) == len(rows) == len({r['name'] for r in rows}) == 27
    os.makedirs('prompts', exist_ok=True); json.dump(rows, open('table.json', 'w'), indent=1, ensure_ascii=False)
    json.dump(dict(pilot=dict(ids=[*NEW], point=4557, words='remove the dragonkins underneath')), open('art-table.json', 'w'), indent=1)
    for k, (_, R) in T.items():
        for r in R: i = r[0]; open(f'prompts/{k}-{i}.txt', 'w').write(prompt(k, i, r))
    print('rows', len(rows), 'words', min(len(r['artConcept'].split()) for r in rows), max(len(r['artConcept'].split()) for r in rows), *bad, sep='\n')

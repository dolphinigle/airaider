"""E-0803: the 27 new faction homes. Row: name | concept (what the place is) | art concept (what this picture shows) | what makes it grand | view | light | the quiet right third.
Claude wrote all 27 side by side, beside the nine accepted ones (E-0725), after the factions' cards, all equally GRAND (point 4491) (docs/design/factions.artifact.html: how they build).  python3 table.py: checks the table, writes table.json, art-table.json and prompts/<id>.txt"""
import glob, json, os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
T = {
'kingdom': ('Western Kingdom', [
  ('The royal hall', 'The immense white hall of the castle where the King receives his guests.',
   'A hall of white stone as vast as a cathedral, its slender pillars and pointed arches soaring out of sight. A deep blue carpet runs to the King’s empty golden throne under a colossal rose window. Lords, ladies and knights stand in small groups.',
   'The vault is so high that the whole court looks tiny beneath it.',
   'from a low place just inside the doors, looking up along the hall', 'Golden morning sun falls in long shafts through the tall windows. Solemn, noble and bright.', 'only pale pillars and soft sunlit haze'),
  ('The river gate', 'The giant gate where the river enters the royal city.',
   'Two colossal white stone kings, taller than any tower, hold up the huge arch of the river gate, and sailing ships pass below it. Behind it the royal city climbs a whole mountain, white walls, blue slate roofs and spires in tier over tier, up to the King’s castle among the clouds.',
   'The ships are no higher than the stone kings’ knees.',
   'from a boat far out on the river, low, the whole gate left of the middle and the mountain city high above it', 'Sunrise, low golden light and long shadows, deep mist over the river. Ancient, proud and beautiful.', 'only calm water, a low misty bank and far hills'),
  ('The water gardens', 'The royal gardens, built down a whole mountainside below the castle.',
   'A giant stair of white marble basins and waterfalls pours down a whole mountainside from the King’s white castle with its blue slate spires. Terraces of blooming roses, clipped hedges and marble lions line it, and a great round lake with swans lies at its foot.',
   'The stair of water has a hundred steps, each as wide as a castle.',
   'from the lake at its foot, up the whole slope to the castle', 'Clear early summer noon, fresh green, white clouds, rainbows in the spray. Bright, splendid and romantic.', 'only low terraces, open sky and soft blue hills')]),
'jarldom': ('Northern Jarldom', [
  ('The Jarl’s hall', 'The enormous timber hall from which the Jarl rules the north.',
   'An enormous dark timber hall, its carved pillars whole giant trees, its beams ending in dragon heads high in the smoke. A fire as long as a ship burns between heavy oak tables, and the Jarl’s empty high seat stands under two gigantic carved axes.',
   'The pillars are as thick as houses and fade into the dark above.',
   'from a low place at the end of the long fire, looking up along the hall', 'Night, warm firelight, thin smoke under the black roof. Proud, warm and ancient.', 'only dark pillars, shadow and a little smoke'),
  ('The ship cavern', 'A giant sea cave under the city, where the Jarl keeps his war fleet.',
   'A sea cave as high as a mountain, with dozens of longships at timber docks built storey over storey up its rock walls. The Jarl’s own giant longship, with a carved dragon prow, lies in the middle, and icicles as long as masts hang above it.',
   'The longships are small under the high roof of rock.',
   'from the dark water inside, out toward the bright mouth of the cave', 'Cold pale daylight pours in through the huge cave mouth, amber lanterns on the docks, steel blue water. Mighty, cold and secret.', 'only the bright cave mouth, sea mist and calm water'),
  ('The frozen falls', 'The Jarl’s mountain fortress beside a waterfall of ice.',
   'A frozen waterfall as high as the mountain hangs beside a fortress of dark timber halls and watchtowers, stacked up the sheer cliff and joined by endless stone stairs. A giant beacon fire burns on the topmost tower.',
   'The topmost tower stands among the clouds, and the halls are small beside the ice.',
   'from the foot of the cliff, steeply up', 'Winter sunrise, pink peaks, blue shadow, light shining through the ice. Wild, hard and majestic.', 'only open air, blowing snow and far peaks')]),
'empire': ('Eastern Empire', [
  ('The audience hall', 'The great palace hall where the Empress receives a thousand guests.',
   'A hall with a hundred crimson pillars and a dark polished floor, under a carved golden ceiling. The Empress’s empty seat stands high on white steps before giant golden screens painted with cranes. One whole side is open to a sea of cherry trees.',
   'The pillars are as high as pagodas, and the guests are tiny between them.',
   'from a low place on the floor, slantwise through the hall to the garden', 'Soft spring morning, petals drifting in over the floor. Calm, splendid and precious.', 'only the open garden, pale blossom and haze'),
  ('The grand canal', 'The widest canal of the city, lined with towers full of lanterns.',
   'Crimson towers ten floors high, every floor with its own curved black roof and glowing paper screens, line the left bank of a broad canal as far as one can see. Far down the canal, in the middle of the picture, a giant red bridge with a gatehouse arches over the water, and thousands of lanterns float along the towers and up into the sky.',
   'The boats are tiny below the towers.',
   'from a boat on the canal, low over the water, looking up', 'Deep blue night, a huge full moon, red and gold lantern light. Dreamy, rich and beautiful.', 'only dark water, a few far lanterns and night sky'),
  ('The mountain academy', 'The scholars’ city of libraries and pagodas on the peaks over the clouds.',
   'Crimson pagodas and long libraries with curved black roofs crown a row of needle-steep peaks above the clouds. Endless white stairs and covered bridges join peak to peak, and a waterfall drops a thousand metres between red maples.',
   'The stairs climb for miles, and the scholars on them are tiny.',
   'from a neighbouring peak, straight over the gorge', 'Autumn morning, white mist between the peaks, clear soft sun. Quiet, learned and sublime.', 'only mist, clouds and far pale peaks')]),
'isles': ('Southern Isles', [
  ('The great lighthouse', 'The giant lighthouse at the mouth of the Prince’s harbour.',
   'A colossal white lighthouse with round arches, balconies and a shining turquoise dome rises out of the sea on a rock. A long white bridge on arches joins it to the city on the cliffs, and big merchant ships with saffron sails pass at its foot.',
   'The tallest masts do not reach its first balcony.',
   'from the deck of a small boat among the waves, steeply up', 'Hot bright noon, deep blue sky, white spray on turquoise waves. Bold, sunny and proud.', 'only open turquoise sea, white clouds and far small sails'),
  ('The feast hall', 'The domed palace hall where the Prince feeds the whole city, open to the sea.',
   'An enormous round white hall under a dome of blue and turquoise tiles as wide as a harbour, ringed by arches as high as masts and open to the sea. Long low tables are heaped with roast fish, fruit and wine, and hundreds of guests celebrate among saffron cushions.',
   'The guests are tiny under the dome.',
   'from a low place at the edge of the hall, over the feast and up into the dome', 'Starry tropical night, a thousand hanging brass lanterns, moonlight on the sea. Merry, warm and splendid.', 'only open arches, night sea and stars'),
  ('The water palace', 'The Prince’s summer palace, built on arches in a lagoon.',
   'A vast white palace with a crowd of turquoise domes and golden tips stands on hundreds of round arches in a clear lagoon. Waterfalls pour from its hanging gardens of pink flowers, and wide white stairs go down into the water.',
   'It is as large as a whole island, and the boats sail in under its arches.',
   'from just above the water, looking up', 'Sunset, pink and orange sky, the whole palace mirrored in the lagoon. Peaceful, sweet and radiant.', 'only still water, glowing sky and far palm islands')]),
'tribes': ('Wolfkin Tribes', [
  ('The Chieftain’s lodge', 'The gigantic round lodge where all the tribes meet round one fire.',
   'A gigantic round lodge of whole pine trunks, its roof held up by a ring of mammoth tusks as tall as trees. A bonfire as high as a house burns in the middle, with rings of fur-covered log benches rising around it, and great hides and antlers hang above.',
   'The hunters at the fire are tiny under the arch of the tusks.',
   'from a low place just inside the entrance, looking up over the fire', 'Winter day, a broad shaft of white snow light falls through the roof opening onto the fire. Wild, warm and proud.', 'only log walls, soft daylight and thin smoke'),
  ('The mammoth road', 'The road to the village, under the bones of giant mammoths.',
   'A snowy road runs through an endless row of colossal mammoth skeletons, their ribs and tusks arching over it like a high roof. Ox sledges and hunters travel along it toward the great tusked lodge and its village under giant pines.',
   'The sledges are tiny under the ribs, which are as high as castle towers.',
   'from the open snow to the right of the road, outside the bones, slantwise along the row, looking up', 'Bright cold winter noon, blue sky, glittering snow, long clear shadows. Proud, wild and awe-inspiring.', 'only snowy forest, far pines and pale sky'),
  ('The totem hill', 'The holy hill in the forest, where the tribes honour their greatest hunters.',
   'Wooden wolf totems as tall as castle towers, each carved from one giant pine, crown a snowy hill above an endless forest. Hundreds of log steps lead up between great fires to the largest, a howling wolf that stands over all the treetops.',
   'The hunters on the steps do not reach the totems’ paws.',
   'from the foot of the steps, steeply up at the totems', 'First light of a winter dawn, golden rays through freezing mist. Silent, ancient and mighty.', 'only misty treetops and soft light')]),
'bazaar': ('Catfolk Bazaar', [
  ('The covered market', 'The largest market hall in the world, where anything can be bought.',
   'A sandstone market hall as high as a cathedral, with five storeys of pointed arches and galleries full of stalls, under a long row of golden domes. Rugs, brass lamps, jewels and spices overflow everywhere, and violet silks as long as sails hang from the vault.',
   'The crowd in the main aisle is tiny under the domes.',
   'from a low gallery, along the whole hall and up into the domes', 'Afternoon, slanting beams of sun through openings in the domes, golden dust. Rich, warm and full of secrets.', 'only hanging silk, shaded arches and golden dust'),
  ('The caravan gate', 'The giant desert gate where all the caravans come in.',
   'A cream sandstone gate as high as a cliff, its pointed arch covered in gold and violet tiles, stands between two huge round towers with golden domes. Endless lines of loaded camels stream over the dunes toward it, and through the arch shines the great golden dome of the city.',
   'The camels are tiny before the gate.',
   'from the crest of a dune outside, low, looking up at the gate', 'Early morning, pale gold sky, long blue shadows on the sand. Vast, rich and dreamlike.', 'only open dunes, thin dust and pale sky'),
  ('The golden court', 'The inner court of the Bazaar Master’s palace.',
   'A palace court as large as a city square, ringed by twelve floors of carved arches and lace-like balconies, with golden domes only at the very top. A star-shaped pool with a towering golden fountain fills its middle, among palms, flowering vines and violet silks.',
   'The fountain is as high as a tower, and the people beside it are tiny.',
   'from under the lowest arches, over the pool and up to the domes', 'Warm starry night, thousands of small brass lamps mirrored in the pool, violet shadows. Sly, silent and luxurious.', 'only dark arches, vines and a few small lamps')]),
'woods': ('Elven Woods', [
  ('The Elder’s hall', 'The council hall of the elves inside a living giant tree.',
   'A hall as high as a mountain inside one living hollow tree, its pale walls grown into slender pillars, winding stairs and tall pointed windows. A seat of white roots stands above a clear spring, and hundreds of silver lanterns hang from leafy branches far above.',
   'The elves at the spring are tiny, and the top is lost in green light.',
   'from a low place on the mossy floor, steeply up through the hall', 'Morning, soft green light through leaves and windows. Holy, gentle and very old.', 'only pale root walls and soft green light'),
  ('The lantern bridges', 'The great bridges high in the treetops, where the elves walk at night.',
   'A white arched bridge as fine as lace sweeps in a long curve through the crowns of colossal trees, toward a cluster of tall slender towers. Dozens of other bridges hang above and below it, with a thousand silver lanterns and white blooming vines.',
   'Below the bridges the trunks go down and down into the mist, with no ground to be seen.',
   'from high on the bridge, along its curve to the towers', 'Clear night, a huge silver moon, green leaves in blue moonlight, drifting fireflies. Magical, silent and a little sad.', 'only dark leaves, moonlit mist and stars'),
  ('The star tower', 'The tower above the whole forest, where the sages watch the stars.',
   'A slender white tower, grown out of the highest tree of all, rises far above an endless sea of treetops. Winding stairs and balconies as fine as lace circle it up to an open silver dome, and smaller towers stand around it in the green.',
   'The forest reaches to the horizon, and white birds circle only halfway up.',
   'from the air above the treetops, level with the lower balconies, looking up', 'Late afternoon, golden light on the leaves, tall white clouds. Free, serene and sublime.', 'only the far green sea of leaves, clouds and sky')]),
'throne': ('Dragon Throne', [
  ('The great vault', 'The Hoardlord’s treasure vault, deep inside the mountain.',
   'A cavern as large as a city, filled with mountains of gold coins, crowns and gems. Colossal black stone dragons hold up its roof, and a golden throne stands on top of the highest hill. Fires burn on pillars as tall as towers.',
   'A lone dragonkin guard on the gold is tiny beside the stone dragons.',
   'from a ledge above the gold, over the whole vault', 'Hundreds of fire bowls, the whole cavern shining gold, black shadows above. Greedy, grand and menacing.', 'only dark rock, shadow and a faint gold shimmer'),
  ('The great forge', 'The forge in the heart of the mountain, where the dragonkin work steel in lava.',
   'Lava pours from the jaws of a stone dragon’s head as large as a castle, into wide glowing channels. Chains with links as large as gates hang from the dark roof, and a few dragonkin smiths hammer glowing blades at black anvils.',
   'The falling lava is higher than any tower, and the smiths are tiny before it.',
   'from a low bridge in the cavern, steeply up at the dragon’s head', 'Deep black and burning orange, heat haze, showers of sparks. Fierce, loud and overwhelming.', 'only black rock, smoke and dull red glow'),
  ('The dragons’ terrace', 'The highest terrace of the palace, where the great dragons land.',
   'A bare terrace of black basalt as wide as a battlefield, edged by giant worn dragon statues. An enormous living dragon rests on it, with three dragonkin guards before it. Behind it the palace rises like a second mountain, wide sweeping roofs of golden glazed tiles with upturned ends, tier over tier, crowned by three huge carved dragon heads.',
   'The dragon is larger than any ship, and the palace towers far above it.',
   'from the air just beyond the terrace’s edge, level with the dragon, looking up at the palace, black peaks and ash clouds far below at the right', 'Before dawn, a thin line of cold gold light on the horizon, dark storm sky, wind. Lonely, cold and majestic.', 'only clouds, wind and far peaks')]),
'horde': ('Orc Horde', [
  ('The Warchief’s hall', 'The monstrous hall where the Warchief feasts and sells his captives.',
   'A monstrous hall of black timber and dark hides, held up by curved tusks as tall as towers. A giant throne of skulls and iron stands above a fire pit as wide as a street. Orcs drink at long tables, and captives of many races sit in hanging iron cages.',
   'The throne is as high as a watchtower, and the orcs do not reach its first step.',
   'from a low place before the fire pit, steeply up at the throne', 'Night, blood red firelight, thick smoke, hard black shadows. Savage, loud and threatening.', 'only dark hides, smoke and dull red light'),
  ('The fighting pit', 'The giant arena where the orcs fight for rank.',
   'An arena as large as a crater, dug deep into the earth and ringed by rows of black log stands full of roaring orcs. Two huge orc warriors fight an armoured war beast in the sand. A ring of gigantic tusks curves over it all, and striped hide tents crowd the far rim.',
   'Ten thousand orcs fill the stands, and the tusks are higher than any tree.',
   'from the crater’s rim, above the highest stands, down into the arena', 'Burning hot afternoon, hard sun, clouds of yellow dust. Brutal, wild and thrilling.', 'only the bare earth rim, dust and hazy sky'),
  ('The horde on the move', 'The whole war camp rolling over the steppe to its next raid.',
   'War wagons as tall as castles, of black logs and iron spikes with hide tents and towers on top, roll over the steppe behind shaggy tusked beasts as big as hills. Endless columns of orc warriors march beside them, with iron-barred cage wagons full of captives.',
   'The columns reach to the horizon, and a wheel is higher than ten orcs.',
   'from a low rise beside the track, the first wagon towering over us', 'A black thunderstorm over dry yellow grass, lightning, one red strip of evening sky. Ferocious, heavy and unstoppable.', 'only open steppe, far rain and storm clouds')]),
}
WHO = {  # a people in the words that painted it right (E-0725's last prompts; art.md "Beastfolk")
'kingdom': 'Any people are western humans in fine medieval clothes', 'jarldom': 'Any people are northern humans in wool and fur, four or five in the whole picture', 'empire': 'Any people are eastern humans in long robes', 'isles': 'Any people are brown- and dark-skinned southern humans in light, bright clothes',
'tribes': 'Any people are wolfkin. The men are wolves who walk upright: a wolf’s head, and one thick coat of grey, brown or white fur over the whole body, with furry arms and big furry, clawed hands wherever the sleeves end. The women have human faces and human arms, wolf ears and one bushy wolf tail each. All are bareheaded, their wolf heads and ears plain to see',
'bazaar': 'Any people are catfolk in robes and sashes, all bareheaded, two pointed cat ears plain to see on every one. The men are furry cats who walk upright, with a cat’s head; the women have human faces and cat ears. Their robes fall straight and cover their tails, and the outline of every figure is clean',
'woods': 'Any people are elves with long pointed ears, in flowing robes', 'throne': 'Any people are dragonkin: scaled from head to foot, with a dragon’s head, two long horns swept back and one heavy scaled tail, in black plate with dull gold edges',
'horde': 'The orcs are green-skinned, tusked men and women in hide and iron. Captives are grown men and women in iron collars and plain rough clothes'}
LOVE = dict(kingdom='deep blue, white and gold', jarldom='snow blue, white and dark wood', isles='saffron yellow and teal', tribes='brown, bone white and grey', bazaar='plum violet and gold', woods='pale green, moss and silver', throne='black, ember red and gold', horde='dark green, bone and rust red')
LOGO = dict(kingdom='a rearing lion', jarldom='two crossed axes', isles='a sun over waves', tribes='a howling white wolf’s head', bazaar='a golden key', woods='a round tree with curling roots', throne='a flying dragon', horde='an orc skull with a stripe')
MOOD = dict(throne='An awe-inspiring dark fantasy', horde='A ferocious fantasy')
SHIPS = {'kingdom-3', 'jarldom-3', 'isles-2', 'isles-4'}
STYLE = '''Style: Richly detailed Japanese mobile RPG anime art. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows and glossy highlights.
Setting: Textured materials, lived-in surfaces, layered depth and small props that tell whose place this is.
Lighting: Layered light and shadow, clear rim lighting. Light and colours match the scene's mood, weather and hour.
No text, letters or numbers anywhere. Painted to every edge.
'''
def prompt(k, i, r):
    name, concept, art, grand, view, light, quiet = r; fac = T[k][0]
    first = f'{MOOD.get(k, "A breathtaking")} background painting for a fantasy RPG, wide landscape format, 1536 x 1024 pixels: {concept[0].lower() + concept[1:]} It belongs to the {fac}.' + (' Above all it is beautiful: a place anybody would long to visit.' if k not in MOOD else '') + ' At first glance one sees how huge and grand it is.'
    people = f'{WHO[k]}. Everybody is a grown adult, small, in the middle distance or beyond, busy with their own day. Nobody stands close to us and nobody poses.'
    if k == 'empire': logo = 'The buildings, the trees, the lanterns and the light tell whose place this is. There are no flags, banners or emblems anywhere.'
    else: logo = f'''The people's logo: the attached picture shows it, {LOGO[k]}. It is optional. Use it only if a place in this painting truly calls for it, and never force it: the painting is about the place, and it is just as good with no logo at all. If you use it, use it sparingly and choose yourself where and on what, the way this people would really use it: a hanging, a tapestry, a painted wall, a carving, in whatever shape comes naturally.{" The ships and boats carry no flags." if f"{k}-{i}" in SHIPS else ""}

Wherever it appears, only the shape of the logo matters: keep it the same. Its colours are free: this people love {LOVE[k]}, in whatever tone fits the thing it is on and the light around it. It is small and at a distance, whole, worn and old, part of the place, in the same light, shadow and mist as everything around it, and never brighter than what is beside it. Never copy the picture's flat look or its grey ground. The foreground has none.'''
    return f'''{first}

Scene: {art}

What makes it grand: {grand} Great size, height and depth are the point of this painting: the great things tower to the top of the picture, layer behind layer fades into haze, and countless tiny windows, stairs and people show how huge everything is. Dramatic light and deep shadow.

{people}

{logo}

Atmosphere: {light} Great depth from the nearest things to the far distance.

Composition: Seen {view}. The main things rise in the left and middle of the picture. The right third stays quieter, {quiet}, because a person will stand in front of it later.

{STYLE}'''
rows = [dict(id=f'{k}-{i}', faction=k, name=r[0], concept=r[1], artConcept=r[2], grand=r[3], view=r[4], light=r[5], quiet=r[6]) for k, (_, R) in T.items() for i, r in enumerate(R, 2)]
if __name__ == '__main__':
    bad = []; LIGHT = r'\b(?:daylight|sunlight|sunny|sunset|sunrise|dawn|dusk|moonlight|noon|evening|morning)\b'; DRAWS = r'\b(?:clock|cards|portraits?|mirrors?|signs?|posters?|letters?|books?|flags?|banners?|cross|crosses|slaves?)\b'; KID = r'\b(?:child|children|kids?|baby|babies|cubs?|kittens?|boys?|girls?|young)\b'
    for r in rows:
        n = len(r['artConcept'].split())
        if not 25 <= n <= 65: bad.append(f"{r['id']}: art concept of {n} words")
        for what, rx in (('light', LIGHT), ('draws writing, flags or people', DRAWS), ('child', KID)): bad += [f"{r['id']}: {what}: {m}" for m in re.findall(rx, r['artConcept'].lower())]
    assert len(rows) == 27 and len({r['name'] for r in rows}) == 27
    os.makedirs('prompts', exist_ok=True); json.dump(rows, open('table.json', 'w'), indent=1, ensure_ascii=False)
    json.dump(dict(pilot=dict(ids=[r['id'] for r in rows], point=4490, words='pls spawn subagent to make each faction has four possible faction backdrops instead of always one')), open('art-table.json', 'w'), indent=1)
    for k, (_, R) in T.items():
        for i, r in enumerate(R, 2): open(f'prompts/{k}-{i}.txt', 'w').write(prompt(k, i, r))
    print('rows', len(rows), 'words', min(len(r['artConcept'].split()) for r in rows), max(len(r['artConcept'].split()) for r in rows), *bad, sep='\n')

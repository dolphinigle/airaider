"""Writes prompts/<room>.txt: one shared frame round each room's own words (rooms from E-0648 buildings.tsv, places from slots.tsv)."""
import json, pathlib
H = pathlib.Path(__file__).resolve().parent; S = json.load(open(H.parents[1]/'v5/src/unitart/illustration-style.json'))
FRAME = """An empty room in a fantasy mercenary company's fort, painted as the scenery of a 2D side-view management game; the game adds its people later. The attached picture shows the whole fort: match its finish and its building materials, and paint only this one room, filling the whole wide 16:9 picture. The view is straight from the side and very slightly from above, as if the front wall were taken away.

{room}

{floor} The floor runs on to the bottom edge of the picture. A grown person standing on it would be a little under half the picture's height, and everything in the room is sized for them. Nobody is in the room.

""" + '\n'.join([S['rendering'], S['setting'], S['lighting'], S['constraints']]) + '\n'
ROOMS = {
 'mine-T1': ("The Mine: a tunnel dug into raw rock, held up by rough timber props. One passage runs straight back into the dark, and two side shafts branch off left and right. At the back left a big wooden lift wheel stands over the mine shaft, its rope going down. Veins of copper and iron ore shine in the rock walls, with a few small crystals among them. Lanterns hang from nails on the props, and water drips into a puddle.",
   "The floor is trodden rock and gravel, crossed by cart rails that come out of the middle passage. A small ore cart, half full, stands at the front right."),
 'port-T2': ("The Port: a timber boathouse with its whole back open onto a harbour, the water, moored boats and far shore in clear morning light. A half-built wooden ship comes in from the water on a slipway, bow first, taking up the back half of the room, its upper ribs still bare and a carved sea-serpent figurehead on its bow. Sails hang drying from the rafters, a hand crane stands at the left wall, and coils of rope and new planks lie along the right wall.",
   "In front of the bow the floor is wide old ship's boards, bleached and tar-stained, with room to walk on both sides of the ship."),
 'warroom-T3': ("The War Room: a stone chamber panelled in oak to head height, where the company plans its quests. In the middle of the floor, toward the front, stands a huge oak planning table, waist-high, its top one great painted map of mountains, rivers and forests with little carved armies set out on it. Behind the table the floor is open, with space for several people to stand and lean over the map. Along the back wall are a wide window seat under a row of tall windows, a chest stuffed with rolled maps, and a war horn on a stand. Torn banners captured from enemies hang high on the walls, with a wyvern's skull between them, and a rack of spears stands at the right.",
   "The floor is dark boards with a large worn rug under the table."),
 'pillory-T3': ("The Pillory Hall: a bare, high stone hall where prisoners are punished in public. Broad stone steps rise across the whole back of the room to a platform like a stage, and along it stands a line of heavy wooden pillories, all open and empty. High barred windows behind them throw long bands of daylight down the steps. At the left is a raised judge's bench of dark wood. Clubs hang in a rack on the right wall, and iron rings are set in the stone.",
   "In front of the steps the floor is wide worn flagstone with an iron drain."),
 'bathhouse-T4': ("The Bathhouse: a round bath hall under a low dome, tiled from floor to ceiling in old hand-painted tiles, with carved stone and gilding. A round sunken pool of steaming water fills the middle of the floor behind a low stone rim, fed by spouts shaped like lions' heads in the back wall. Small round windows in the dome let shafts of light down through the steam. A hot-stone stove glows in an alcove at the left, and curved stone benches with folded towels, oil jars and a basket of sponges follow the wall at the right.",
   "The tiled floor goes all the way round the pool, wet and shining, with room to stand in front of it and at both sides.")}
(H/'prompts').mkdir(exist_ok=True)
for k, (room, floor) in ROOMS.items():
    t = FRAME.format(room=room, floor=floor); (H/f'prompts/{k}.txt').write_text(t); print(k, len(t.split()), 'words')

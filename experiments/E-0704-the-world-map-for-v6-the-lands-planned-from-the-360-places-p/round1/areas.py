"""The lands of v6's world map (D-1103 point 3105). Every one of the 360 places (E-0676 locations.json, by row number) is in exactly one land, by what the place looks like.
A row: key | biome | whose country (- nobody's) | x,y of its middle on a 160 x 90 map | the painter's words for the whole land | its places.  Claude's draft."""
ROWS = """
jarldom | tundra | jarldom | 88,14 | snow and ice, a cold grey sea with icebergs, dark timber halls | 300-303 305-308
frost | mountains | jarldom | 67,18 | high snowy peaks and glaciers, a palace of blue ice | 21 71 91 101 131 151 161 181 221 351
wolfkin | taiga | tribes | 46,19 | deep snowy pine forest, mammoths on a frozen plain, hide tents | 340-348
bearwood | taiga | tribes | 31,29 | birch and pine woods, a wide river with beaver dams | 10 11 12 13 18 160 180 206
greycoast | waterside | - | 20,39 | a grey, rainy, rocky coast with wrecks and leaning houses | 53 66 93 123 153 163 173
kingdom | hills | kingdom | 34,50 | green hills, white castles with blue roofs, a clear lake | 330-338
cliffs | waterside | kingdom | 21,55 | high white sea cliffs, coves, a lighthouse | 2 3 5 33 83 87 137
farms | plains | kingdom | 49,48 | wheat fields, orchards, hedges and small villages | 16 36 103 106 116 126 146 216
moors | hills | kingdom | 48,36 | bare misty hills with ruined castles, burial mounds and standing stones | 7 30 90 92 97 157 197 205 207 208
night | forest | - | 65,32 | black pine forest and cliffs with a tall black vampire castle, mist | 67 96 98 220 223 225 226 227 228 250 251
dead | plains | - | 84,28 | grey dead fields, a whole city of grey tombs, open graves | 8 95 150 155 156 158 350 354 355 357 358
elves | forest | woods | 119,22 | giant old trees with a pale city built in their branches | 280-288
fairy | forest | woods | 104,20 | a bright mossy wood with a silver forest, a swan lake and a glass palace | 80 147 148 215 190 192 195 210 212 213 217 218 240
dark | forest | - | 135,31 | dark tangled forest: spider webs, twisted purple trees, one part always burning | 0 17 37 40 50 60 100 110 120 122 128
peaks | mountains | - | 66,46 | the highest mountains of the world: a beanstalk into the clouds, monasteries, a mountain with eyes | 1 22 31 61 81 111 121 141 171 191 201 211 241
throne | volcanic | throne | 87,44 | black rock and lava, a gilded palace, dragon skeletons | 260-268
ash | volcanic | throne | 101,49 | a smoking volcano, rivers of lava, ash deserts, burned and melted cities | 41 42 43 44 45 46 47 48 51 52 55 56 57 58 62 252
gears | hills | - | 102,34 | hills that are sleeping stone giants, a brass city of gears, a fortress on stone legs | 25 26 27 28 290 291 292 294 295 296 297 298
empire | riverlands | empire | 135,49 | misty rock towers along a slow river, red temples, cherry trees, a great wall | 270-278
white | hills | empire | 121,37 | a white hill city of hanging gardens, a castle on a floating rock | 196 198 242 245 246 247 248
lakes | riverlands | empire | 118,52 | many lakes, rivers and dams, lily pads, a shrine island | 23 73 136 143 183 193 203
oldcity | riverlands | - | 70,61 | one enormous old walled city of slate roofs, canals and a dark cathedral, the largest city in the world | 6 32 85 86 88 152 172 222 253 255 256 257 258 352 356 15 112
war | plains | kingdom | 54,60 | a trampled plain with a star-shaped fort, a besieged city and a great white cathedral | 35 38 115 117 118 182 185 186 187 188
marsh | marsh | - | 57,72 | green and black swamp with sunken ruins, slime and a hut on chicken legs | 20 65 68 105 170 175 176 177 178 353
horde | savanna | horde | 34,64 | a sea of yellow grass with felt tents, giant boars and a log fortress with red banners | 310-318
badlands | savanna | horde | 45,73 | dry grass, tar pits, stacks of stones, a wagon ring, tall white banners | 102 104 107 108 114 165 174 194 202 254
thralls | hills | - | 88,61 | tidy purple gardens, marble palaces and prisons under a round hilltop temple | 70 72 75 76 77 78 166 167 168
canyon | desert | - | 104,64 | deep red canyons with a city cut in the walls and a giant stone face | 14 74 82 125 127 162 204 214
bazaar | desert | bazaar | 128,64 | golden dunes, a domed oasis city, a colossal stone cat | 230-238
sands | desert | bazaar | 116,70 | an endless desert: pyramids, a half-buried bronze giant, a white tower into the clouds, a field of green glass | 4 24 34 54 64 84 94 124 144 154 164 184 224 244
jungle | jungle | isles | 74,74 | steaming jungle with stepped golden temples and a waterfall | 130 133 140 142 145 200 321 325
isles | waterside | isles | 88,76 | a bright tropical coast and green islands, white domes and stilt houses, ships | 322 326 327 132 134 138 293
"""
# places that stand in the sea: x,y,radius
SEA = {304: (103, 7, 2.6), 63: (4.5, 48, 2.4), 113: (8, 40, 1.7), 243: (9, 57, 1.7), 323: (112, 82, 2.0), 324: (65, 85, 2.0), 320: (74, 85.5, 2.4), 328: (100, 82, 1.7), 135: (150, 44, 2.2)}
SEA_OWNER = {304: 'jarldom', 323: 'isles', 324: 'isles', 320: 'isles', 328: 'isles', 243: 'kingdom'}
ISLES = [(87, 82.5, 7.2, 4.2), (74, 85.5, 2.6, 2.0), (65, 85, 2.1, 1.6), (8, 40, 1.5, 1.1), (9, 57, 1.5, 1.1), (100, 82, 1.4, 1.0)]
# the 36 places that are not of this world: the map's four corners (key | words | places)
CORNERS = """
sky | the heavens: bright piled clouds with floating green islands, a white marble court, a golden feast hall, a floating temple, sky ships at a wooden dock | 9 29 39 59 249 269 309
night | the night: deep blue sky with stars and a huge moon with a green jade palace on it, a turtle swimming with an island on its back, a palace under a red moon | 69 209 229 239 279 299 329 349
hell | the underworld: red burning sky, a proud red city of iron towers, a mountain of skulls, a black river with empty ferries, a bottomless chasm | 49 99 119 159 169 189 259 319 359 89
fairy | the fairy worlds: flowers as tall as houses, a gingerbread land, giant glowing mushrooms, a folded-paper castle, a tree as tall as a mountain | 19 79 109 129 139 149 179 199 219 289 339
"""
# what the painter is told to draw where: the places one would know from the sky (the others are small roofs, ruins and camps of their land)
MARKS = {305: 'longship graves', 308: 'black wooden temple', 301: 'steaming blue pools', 303: 'longship harbour', 21: 'round metal gate in mountain', 221: 'blue ice palace', 151: 'frozen battlefield', 181: 'wall across pass', 101: 'goblin huts on cliff',
 344: 'mammoths', 345: 'stone wolf head gate', 347: 'fort of tusks', 11: "giant bird's nest", 18: 'giant stone bear', 206: 'longhouses', 66: 'leaning fishing village', 93: 'ghost ship', 153: 'shipwrecks', 337: 'white castle, blue roofs', 333: 'castle in lake', 338: 'hill of swords', 331: 'tall lone tower', 335: 'broken aqueduct',
 83: 'lighthouse', 3: 'pirate cove', 16: 'farm', 146: 'orchard village', 103: 'mossy ogre bridge', 30: 'ring of standing stones', 97: 'haunted castle', 197: 'tower with blue flame', 205: "giants' ruined castle", 227: 'black vampire castle', 250: 'black and red carnival tents', 251: 'witch bonfires on peak', 155: 'city of grey tombs', 357: 'black tower, green light', 350: 'scarecrow fields',
 285: 'fallen tree city', 288: 'unicorn meadow', 217: 'glass palace', 213: 'swan lake', 240: 'silver forest', 147: 'castle in thorns', 215: 'upside-down castle', 120: 'webbed forest', 60: 'twisted purple forest', 40: 'burning forest', 50: 'dragon nests in trees', 61: 'mountain of eyes', 141: 'giant beanstalk', 241: 'cloud monastery', 171: 'coloured pools',
 267: 'gilded palace on black rock', 265: 'dragon skeletons', 268: 'bowl of fire', 41: 'smoking volcano, lava', 55: 'melted city', 57: 'roofless scorched castle', 47: 'black iron keep', 43: 'red steaming lake', 290: 'sleeping stone giants', 25: 'brass city of gears', 297: 'fortress on stone legs', 295: 'stone maze', 298: 'tower, lightning',
 273: 'misty rock towers', 274: 'great wall', 278: 'pink cherry hill, red temple', 275: 'broken pagodas', 246: 'hanging gardens', 247: 'castle on floating rock', 248: 'round white temple', 23: 'great dam', 143: 'giant lily pads', 193: 'shrine island', 88: 'dark cathedral', 253: 'canals', 187: 'star-shaped fort', 185: 'besieged city, smoke', 118: 'white cathedral', 353: 'hut on chicken legs', 170: 'green slime swamp', 177: 'castle full of slime',
 317: 'log fortress, red banners', 316: 'town on wheels', 310: 'round felt tents', 315: 'broken arena', 104: 'ring of wagons', 174: 'tar pits', 194: 'totem poles', 114: 'white banners', 78: 'round temple, purple spiral', 75: 'purple silk ruins', 77: 'purple mansion', 204: 'city in red cliff', 74: 'giant stone face', 125: 'termite towers', 238: 'colossal stone cat', 234: 'golden-domed palace', 233: 'spice harbour',
 34: 'stepped pyramid', 24: 'buried bronze giant', 244: 'white tower into clouds', 54: 'green glass desert', 124: 'sandworm', 64: 'crater, purple glow', 200: 'golden jungle temples', 321: 'waterfall cliffs', 293: 'stone giant astride harbour', 327: 'white and blue palace', 138: 'drowned temple', 322: 'glowing blue cave',
 304: 'icebergs', 63: 'giant whirlpool, tentacles', 113: 'prison rock', 243: 'white abbey on rock', 323: 'great golden warship', 324: 'treasure island', 320: 'skull-shaped island', 328: 'sea god statue', 135: 'city under a bubble in the sea'}
HOMES = {  # country: (land, x,y, radius, the painter's line)
 'tribes': ('wolfkin', 45, 17, 1.7, 'a village: a ring of fur-hung lodges round a great bonfire'),
 'jarldom': ('jarldom', 88, 13, 2.1, 'a Nordic town of dark timber and snowy roofs beside a frozen fjord'),
 'woods': ('elves', 121, 21, 2.7, 'a great city of pale towers grown into giant trees'),
 'kingdom': ('kingdom', 35, 49, 2.9, 'a great walled city with a white stone castle on a hill'),
 'throne': ('throne', 86, 43, 2.5, 'a gilded fortress built into a black mountain with falls of lava'),
 'empire': ('empire', 137, 48, 2.9, 'a great Japanese castle city of curved tiled roofs beside a wide river'),
 'horde': ('horde', 33, 64, 1.8, 'a war camp of hide tents behind sharpened logs, red banners'),
 'isles': ('isles', 89, 82.5, 2.2, 'a harbour city of white domes and stilt houses, ships in its bay'),
 'bazaar': ('bazaar', 130, 63, 2.7, 'a domed oasis city of sandstone under silk awnings'),
}
def nums(s):
    out = []
    for t in s.split():
        if not t.replace('-', '').isdigit(): continue
        a, *b = t.split('-'); out += range(int(a), int(b[0]) + 1) if b else [int(a)]
    return out
LANDS = [dict(key=k, biome=b, owner=None if o == '-' else o, at=tuple(map(float, p.split(','))), words=w, places=nums(n)) for k, b, o, p, w, n in ([c.strip() for c in r.split('|')] for r in ROWS.strip().split('\n'))]
WORLDS = [dict(key=k, words=w, places=nums(n)) for k, w, n in ([c.strip() for c in r.split('|')] for r in CORNERS.strip().split('\n'))]
if __name__ == '__main__':
    import collections, json, glob
    L = json.load(open(glob.glob('../E-0676*/locations.json')[0])); c = collections.Counter(sum([l['places'] for l in LANDS + WORLDS], []) + list(SEA))
    print('missing', [(i, L[i]['name'], L[i]['land']) for i in range(360) if not c[i]]); print('twice', [(i, L[i]['name']) for i in c if c[i] > 1])
    print('not Otherworld in a corner', [L[i]['name'] for w in WORLDS for i in w['places'] if L[i]['land'] != 'Otherworld'], 'Otherworld on land', [L[i]['name'] for l in LANDS for i in l['places'] if L[i]['land'] == 'Otherworld'])
    b = collections.Counter(); [b.update({l['biome']: len(l['places'])}) for l in LANDS]; print(b, len(LANDS))

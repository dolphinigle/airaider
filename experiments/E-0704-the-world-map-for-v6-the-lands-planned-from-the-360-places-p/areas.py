"""The lands of v6's world map (D-1103 point 3105). Every one of the 360 places (E-0676 locations.json, by row number) is in exactly one land, by what the place looks like; every land belongs to one of the nine kingdoms (point 3110).
A row: key | biome | whose country (- nobody's) | x,y of its middle on a 160 x 90 map | the painter's words for the whole land | its places.  Claude's draft."""
ROWS = """
jarldom | tundra | jarldom | 89,11 | snow and ice, a cold grey sea with icebergs, dark timber halls | 131 300 301 302 305 308 309
frost | mountains | jarldom | 62,12 | high snowy peaks and glaciers, a palace of blue ice | 21 71 91 101 151 161 181 221 351
wolfkin | taiga | tribes | 33,10 | deep snowy pine forest, mammoths on a frozen plain, hide tents | 340 341 342 343 344 345 346 347 348 349
bearwood | taiga | tribes | 24,21 | birch and pine woods, a wide river with beaver dams | 10 11 12 13 18 160 180 206
greycoast | waterside | tribes | 10,27 | a grey, rainy, rocky coast with wrecks and leaning houses | 33 53 66 123 153 173
kingdom | hills | kingdom | 27,46 | green hills, white castles with blue roofs, a clear lake | 17 330 333 336 338 339
cliffs | waterside | kingdom | 8,49 | high white sea cliffs, coves, a lighthouse | 2 3 5 9 83 87 137
farms | plains | kingdom | 43,44 | wheat fields, orchards, hedges and small villages | 16 32 36 37 103 106 116 126 146 148 216 334
moors | hills | kingdom | 30,35 | bare misty hills with ruined castles, burial mounds and standing stones | 7 28 30 92 97 157 197 207 208
night | forest | tribes | 46,26 | black pine forest and cliffs with a tall black vampire castle, mist | 67 90 96 98 150 220 223 227 228 250 251
dead | wasteland | jarldom | 78,27 | grey dead fields, a whole city of grey tombs, open graves | 8 99 155 156 158 159 350 354 355 357 358
elves | forest | woods | 125,14 | giant old trees with a pale city built in their branches | 50 280 281 283 284 285 288 289
fairy | forest | woods | 105,18 | a bright mossy wood with a silver forest, mushroom rings and a castle in thorns | 80 147 190 192 196 210 212 215 240
meadows | riverlands | woods | 117,28 | flower meadows and still lakes: a swan lake, a glass palace, flowers as tall as towers | 149 179 213 217 218 219
dark | forest | woods | 143,27 | dark tangled forest: spider webs, twisted purple trees, one part always burning | 0 40 60 100 110 120 122 128 282
peaks | mountains | throne | 60,42 | the highest mountains of the world: a beanstalk into the clouds, monasteries, a mountain with eyes | 1 22 31 59 61 81 111 121 141 171 191 201 211 231 241
throne | volcanic | throne | 86,37 | black rock and lava, a gilded palace, dragon skeletons | 260 261 263 265 268 269
ash | volcanic | throne | 82,54 | a smoking volcano, rivers of lava, ash deserts, burned and melted cities | 41 42 43 44 47 48 49 51 52 55 56 57 58 252
gears | hills | empire | 110,39 | hills that are sleeping stone giants, a brass city of gears, a fortress on stone legs | 25 26 27 29 205 290 291 292 294 295 296 297 298 299
empire | riverlands | empire | 144,48 | misty rock towers along a slow river, red temples, cherry trees, a great wall | 195 198 270 271 272 273 274 279
white | hills | empire | 127,36 | a white hill city of hanging gardens, a castle on a floating rock | 85 119 242 245 246 247 248 249
lakes | riverlands | empire | 122,54 | many lakes, rivers and dams, lily pads, a shrine island | 23 73 143 183 193 199 203
war | wasteland | kingdom | 38,57 | a trampled plain with a star-shaped fort, a besieged city and a great white cathedral | 35 38 114 115 117 118 187 188 189
marsh | marsh | horde | 49,71 | green and black swamp with sunken ruins, slime and a hut on chicken legs | 20 65 68 105 109 170 175 353
horde | savanna | horde | 21,69 | a sea of yellow grass with felt tents, giant boars and a log fortress with red banners | 310 311 312 313 314 315 316 317 318 319
badlands | savanna | horde | 34,78 | dry grass, tar pits, stacks of stones, a wagon ring, tall white banners | 62 102 104 107 108 165 174 194 202 209 254
thralls | hills | isles | 74,61 | tidy purple gardens, marble palaces and prisons under a round hilltop temple | 39 70 75 78 79 167 168
canyon | mountains | bazaar | 103,67 | deep red canyons with a city cut in the walls and a giant stone face | 14 74 82 89 125 127 162 204 214 264
bazaar | desert | bazaar | 137,69 | golden dunes, a domed oasis city, a colossal stone cat | 4 163 232 233 234 235 238 258
sands | desert | bazaar | 117,75 | an endless desert: pyramids, a half-buried bronze giant, a white tower into the clouds, a field of green glass | 24 34 54 64 69 84 94 124 134 144 154 164 184 224 244
jungle | jungle | isles | 68,75 | steaming jungle with stepped golden temples and a waterfall | 19 129 130 140 142 145 200 321 325
isles | waterside | isles | 87,75 | a bright tropical coast and green islands, white domes and stilt houses, ships | 132 133 138 293 322
royal | hills | kingdom | 35,47 | a great walled city of steep blue roofs under its white castle | 86 112 331 332 335 337
nightcity | forest | tribes | 47,27 | a dark old city of pointed roofs, dead rose gardens and closed shutters | 88 222 225 226 229 255
plague | plains | jarldom | 84,28 | a dead grey city behind high walls | 95 152 352 356 359
jarltown | tundra | jarldom | 88,9 | a timber town with grass roofs round its harbour | 303 306 307
gilded | volcanic | throne | 86,40 | a rich city of golden roofs on black rock | 262 266 267
hell | volcanic | throne | 76,55 | a proud red city of iron towers, wide stairs and fire | 45 46 169 259
canal | riverlands | empire | 149,52 | old houses and palaces along dark canals, with a port at its edge | 6 136 253
bazaarcity | desert | bazaar | 131,64 | a sandstone city of domes and stairs under bright awnings | 230 236 237 239 256
masters | hills | isles | 72,62 | the grim rich capital of the slavers: black stone, violet roofs, barred pens round a great slave market | 72 76 77 166 257
slimetown | marsh | horde | 50,68 | an old brick town with coloured slime in its streets | 15 172 176 177 178
siege | plains | kingdom | 45,55 | a walled city with burning roofs and ladders on its walls | 182 185 186
imperial | riverlands | empire | 138,46 | a great castle city of curved tiled roofs, with old brick pagodas at its edge | 275 276 277 278
treecity | forest | woods | 121,20 | a city of pale round houses high in the greatest trees | 286 287
harbourcity | waterside | isles | 88,82.5 | a harbour city of white domes on its own island, ships in its bay | 326 327
"""
# places that stand in the sea: x,y,radius
SEA = {93: (7, 26, 2), 139: (52, 86, 2.6), 329: (118, 85, 3.6), 304: (101, 5.5, 3.4), 63: (6, 46, 3.6), 113: (5, 37, 1.7), 243: (6, 57, 1.7), 323: (107, 84, 2.0), 324: (60, 85.5, 1.9), 320: (72, 84.5, 3.8), 328: (100, 82, 1.7), 135: (154, 43, 2.2)}
SEA_OWNER = {93: 'tribes', 139: 'isles', 329: 'isles', 63: 'kingdom', 113: 'tribes', 135: 'empire', 304: 'jarldom', 323: 'isles', 324: 'isles', 320: 'isles', 328: 'isles', 243: 'kingdom'}
ISLES = [(88, 82.5, 7.2, 4.2), (72, 85, 4.2, 3.0), (60, 85.5, 2.1, 1.5), (5, 37, 1.5, 1.1), (6, 57, 1.5, 1.1), (100, 82, 1.4, 1.0)]
# the landmarks: the few places drawn large, each known by its outline alone. place: (the word on the plan, the painter's line)
MARKS = {
 221: ('ICE PALACE', 'a tall palace of blue ice with needle spires'), 305: ('LONGSHIPS', 'two whole longships with dragon heads half buried in a green hill'), 308: ('STAVE TEMPLE', 'a tall black wooden stave temple with stepped roofs'), 155: ('TOMB CITY', 'a town of grey stone tombs and mausoleums behind a wall'), 304: ('ICEBERGS', 'three great white icebergs'),
 344: ('MAMMOTHS', 'three woolly mammoths with long curved tusks'), 345: ('WOLF GATE', "a gate that is a giant stone wolf's head with open jaws"), 11: ('GIANT NEST', "a giant bird's nest with eggs on top of a sharp rock peak"), 227: ('VAMPIRE CASTLE', 'a thin black castle on a cliff with red windows and bats'), 153: ('SHIPWRECKS', 'broken ship hulls on a grey beach'),
 334: ('WINDMILLS', 'three big windmills in a wheat field'), 30: ('STONE RING', 'a ring of huge standing stones'), 187: ('STAR FORT', 'a stone fort in the shape of a five-pointed star with a moat'), 83: ('LIGHTHOUSE', 'a tall striped lighthouse on a white cliff'), 333: ('SWORD LAKE', "a round lake where a giant hand holds a sword up out of the water"),
 217: ('GLASS PALACE', 'a palace of coloured glass domes like butterfly wings'), 215: ('UPSIDE-DOWN CASTLE', 'a castle turned upside down, standing on the points of its towers'), 120: ('SPIDER WEBS', 'dark trees under huge white spider webs with one giant black spider'), 40: ('BURNING FOREST', 'a wood in tall orange flames'), 219: ('GIANT FLOWERS', 'flowers as tall as towers, red, pink and yellow'),
 41: ('VOLCANO', 'a great black volcano with red lava running down'), 265: ('DRAGON BONES', 'the whole white skeleton of a giant dragon lying on black rock'), 141: ('BEANSTALK', 'a giant green beanstalk twisting up from the peaks into a cloud'), 61: ('MOUNTAIN OF EYES', 'a crooked mountain with huge open eyes in its cliffs'), 297: ('WALKING FORT', 'a stone fortress walking on four huge stone legs'), 290: ('SLEEPING GIANT', 'a stone giant asleep on his side, a green hill grown over him'), 29: ('CLOCK CITY', 'a giant round brass clock face among turning gears'),
 274: ('GREAT WALL', 'a long stone wall with watchtowers snaking over the hills'), 278: ('CHERRY TEMPLE', 'a red five-storey pagoda among pink cherry trees'), 247: ('FLYING CASTLE', 'a white castle on a rock floating in the air, waterfalls pouring off its edge'), 199: ('SPIRIT TREE', 'one tree as tall as a mountain with small shrines on its branches'), 279: ('MOON PALACE', 'a green jade palace standing on a huge fallen crescent moon'),
 319: ('SKULL MOUNTAIN', 'a mountain made of skulls with a stone throne on top'), 316: ('TOWN ON WHEELS', 'a town of iron huts on giant wheels'), 353: ("WITCH'S HUT", 'a crooked hut standing on two giant chicken legs in a swamp'), 104: ('WAGON RING', 'a ring of spiked wagons'),
 320: ('SKULL ISLAND', 'an island with a mountain shaped like a skull, palms round it'), 200: ('GOLD PYRAMIDS', 'stepped temples with gold roofs rising out of the jungle'), 293: ('STONE GIANT', 'a stone giant standing with one foot on each side of a harbour mouth, ships between his legs'), 329: ('TURTLE ISLAND', 'a giant sea turtle swimming with a green island on its back'), 78: ('SPIRAL TEMPLE', 'a round white temple with a big purple spiral on its dome'), 63: ('WHIRLPOOL', 'a giant whirlpool with tentacles reaching out of it'),
 238: ('SPHINX CAT', 'a colossal stone cat lying in the sand'), 34: ('PYRAMID', 'one great stepped stone pyramid'), 24: ('BRONZE GIANT', 'the head, shoulders and one raised arm of a giant bronze man sticking out of the sand'), 244: ('WHITE TOWER', 'an endlessly tall white spiral tower whose top is lost in a cloud'), 74: ('STONE FACE', 'an enormous human face carved in a red cliff'), 124: ('SANDWORM', 'a giant sandworm rising out of the dunes with an open round mouth'),
}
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
# the kingdoms: the middle each grows from, in a 3 x 3 (their homes' compass points), so that each fits one picture
KING = dict(tribes=(28, 17), jarldom=(78, 14), woods=(127, 18), kingdom=(25, 46), throne=(78, 44), empire=(132, 46), horde=(30, 73), isles=(78, 73), bazaar=(125, 73))
# short working names, for talking about the lands (Claude's)
CITY = set('royal nightcity plague jarltown gilded hell canal bazaarcity masters slimetown siege imperial treecity harbourcity'.split())   # the great cities, each its own region
SEAT = dict(tribes=346, jarldom=307, woods=287, kingdom=337, throne=267, empire=277, horde=317, isles=327, bazaar=230)   # each people's headquarters: one of the 360 places
NAME = dict(imperial='The imperial city', treecity='The tree city', harbourcity='The harbour city', royal='The royal city', nightcity='The old dark city', plague='The plague city', jarltown="The jarl's town", gilded='The gilded city', hell='The city of hell', canal='The canal city', bazaarcity='The bazaar city', masters="The masters' town", slimetown='The slime town', siege='The besieged city', jarldom='The fjords', frost='The ice mountains', dead='The grave fields', wolfkin='The snowy pines', bearwood='The birch woods', greycoast='The grey coast', night='The black woods', kingdom='The castle hills', cliffs='The white cliffs', farms='The farmlands', moors='The misty moors', war='The war plains', elves='The great trees', fairy='The fairy woods', meadows='The flower lakes', dark='The spider woods', peaks='The high peaks', throne='The gilded mountain', ash='The burning lands', gears='The giants\' hills', empire='The red temples', white='The white hills', lakes='The river lakes', marsh='The slime swamp', horde='The great steppe', badlands='The tar plains', thralls='The purple hills', canyon='The red canyons', bazaar='The oasis dunes', sands='The lost desert', jungle='The jungle', isles='The palm coast')
# what runs along a border between two kingdoms, so that it reads as a border without a line
EDGE = {('woods', 'throne'): 'ridge', ('tribes', 'jarldom'): 'ridge', ('tribes', 'kingdom'): 'river', ('jarldom', 'woods'): 'river', ('jarldom', 'throne'): 'ridge', ('kingdom', 'throne'): 'ridge', ('throne', 'empire'): 'ridge', ('woods', 'empire'): 'river', ('kingdom', 'horde'): 'river', ('isles', 'bazaar'): 'river', ('throne', 'isles'): 'ridge', ('empire', 'bazaar'): 'river', ('throne', 'bazaar'): 'ridge', ('horde', 'isles'): 'river'}
def nums(s):
    out = []
    for t in s.split():
        if not t.replace('-', '').isdigit(): continue
        a, *b = t.split('-'); out += range(int(a), int(b[0]) + 1) if b else [int(a)]
    return out
LOOK = {}; SITE = {}
for r in open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), 'looks.txt')):
    if r[0] != '#': p, a, b = (c.strip() for c in r.split('|')); SITE[int(p)] = a; LOOK[int(p)] = b
LANDS = [dict(key=k, biome=b, owner=None if o == '-' else o, at=tuple(map(float, p.split(','))), words=w, places=nums(n)) for k, b, o, p, w, n in ([c.strip() for c in r.split('|')] for r in ROWS.strip().split('\n'))]
WORLDS = []
if __name__ == '__main__':
    import collections, json, glob
    L = json.load(open(glob.glob('../E-0676*/locations.json')[0])); c = collections.Counter(sum([l['places'] for l in LANDS + WORLDS], []) + list(SEA))
    print('missing', [(i, L[i]['name'], L[i]['land']) for i in range(360) if not c[i]]); print('twice', [(i, L[i]['name']) for i in c if c[i] > 1])
    n = collections.Counter(); [n.update({l['owner']: len(l['places'])}) for l in LANDS]; print(n, 'marks', len(MARKS))
    b = collections.Counter(); [b.update({l['biome']: len(l['places'])}) for l in LANDS]; print(b, len(LANDS))
# how large each is drawn: the radius of its picture in map units (big, small, else middle), and the clear space kept between any two
BIG = {p for p in MARKS} | {205, 175, 247, 57, 63, 319, 250, 317, 243, 187} - {8, 158}
SMALL = {218, 8, 15, 92, 102, 103, 110, 112, 114, 116, 122, 142, 154, 158, 160, 164, 166, 172, 182, 191, 195, 197, 202, 208, 212, 218, 222, 224, 254, 283, 332, 352}
import flags as FL
R = {p: (2.35 if p in BIG else 1.6 if p in SMALL else 1.95) if p in FL.MARK else 1.0 for p in range(360)}
INCITY = {p: l['key'] for l in LANDS if l['key'] in CITY for p in l['places']}; R.update({p: 1.9 if p in SEAT.values() else 1.5 if p in FL.MARK else .8 for p in INCITY}); R[346] = 2.1; GAPC = .45   # parts of one city stand close
R.update({p: max(R[p], 1.9) for p in SITE if SITE[p] == 'lake'}); GAP = 1.7; GAP0 = .5   # clear ground between two landmarks; between a plain place and anything
SEEN = {p: FL.MARK.get(p) or FL.OTHER.get(p) or FL.LAND[l['key']] for l in LANDS for p in l['places']} | {p: FL.MARK[p] for p in SEA_OWNER}
KINDS = dict(moon=r'\bmoon\b', people=r'stone kings|turned to grey stone|statues', statue=r'giant (stone|bronze|human|gold)|stone (giant|kings|cat|bear)|colossal|enormous human', cave=r'\bcave|mine mouth|tunnel', castle=r'castle|keep\b|fort\b|fortress', church=r'church|cathedral|abbey|chapel|convent|monastery', temple=r'temple|shrine|altar', tower=r'\btower\b|lighthouse', town=r'\b(town|village|houses|cottages|huts)\b', camp=r'\btents?\b', wood=r'\b(wood|forest|trees|pines|oaks|firs)\b', grave=r'grave|tomb|crypt|mound', pit=r'\b(pit|crater|chasm|quarry)', ruin=r'ruin|broken|fallen')
# gentle places and grim ones do not stand side by side (a dream temple beside a burning city)
GENTLE = {39, 26, 149, 179, 213, 217, 218, 219, 210, 190, 192, 147, 148, 240, 288, 289, 287, 286, 283, 301, 249, 248, 246, 247, 243, 193, 199, 196, 278, 279, 276, 143, 146, 331, 333, 337, 339, 338, 336, 133, 322, 327, 326, 232, 234, 230, 336, 70}
GRIM = {41, 42, 43, 44, 45, 46, 47, 48, 49, 51, 52, 55, 56, 57, 62, 169, 252, 259, 292, 298, 60, 40, 120, 122, 110, 354, 352, 355, 356, 357, 95, 150, 155, 156, 158, 8, 152, 159, 67, 88, 229, 222, 227, 228, 106, 116, 126, 185, 189, 182, 112, 166, 167, 168, 257, 72, 164, 124, 144, 90, 97, 353, 319, 174}

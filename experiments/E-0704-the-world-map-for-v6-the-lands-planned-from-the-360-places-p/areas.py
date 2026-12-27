"""The lands of v6's world map (D-1103 point 3105). Every one of the 360 places (E-0676 locations.json, by row number) is in exactly one land, by what the place looks like; every land belongs to one of the nine kingdoms (point 3110).
A row: key | biome | whose country (- nobody's) | x,y of its middle on a 160 x 90 map | the painter's words for the whole land | its places.  Claude's draft."""
ROWS = """
jarldom | tundra | jarldom | 89,11 | snow and ice, a cold grey sea with icebergs, dark timber halls | 300-303 305-308 309
frost | mountains | jarldom | 62,12 | high snowy peaks and glaciers, a palace of blue ice | 21 71 91 101 131 151 161 181 221 351
wolfkin | taiga | tribes | 33,10 | deep snowy pine forest, mammoths on a frozen plain, hide tents | 340-348 349
bearwood | taiga | tribes | 24,21 | birch and pine woods, a wide river with beaver dams | 10 11 12 13 18 160 180 206
greycoast | waterside | tribes | 12,27 | a grey, rainy, rocky coast with wrecks and leaning houses | 53 66 93 123 153 163 173 359
kingdom | hills | kingdom | 24,45 | green hills, white castles with blue roofs, a clear lake | 330-338 339 86
cliffs | waterside | kingdom | 10,51 | high white sea cliffs, coves, a lighthouse | 2 3 5 33 83 87 137 9
farms | plains | kingdom | 43,44 | wheat fields, orchards, hedges and small villages | 16 36 103 106 116 126 146 216 32
moors | hills | kingdom | 30,35 | bare misty hills with ruined castles, burial mounds and standing stones | 7 30 90 92 97 157 197 205 207 208
night | forest | tribes | 46,26 | black pine forest and cliffs with a tall black vampire castle, mist | 67 96 98 220 223 225 226 227 228 250 251 229 222 255 88
dead | plains | jarldom | 78,27 | grey dead fields, a whole city of grey tombs, open graves | 8 95 150 155 156 158 350 354 355 357 358 99 159 152 352 356
elves | forest | woods | 125,14 | giant old trees with a pale city built in their branches | 280-288 289
fairy | forest | woods | 105,18 | a bright mossy wood with a silver forest, mushroom rings and a castle in thorns | 80 147 215 190 192 195 210 212 240
meadows | riverlands | woods | 117,28 | flower meadows and still lakes: a swan lake, a glass palace, flowers as tall as towers | 148 149 179 213 217 218 219
dark | forest | woods | 143,27 | dark tangled forest: spider webs, twisted purple trees, one part always burning | 0 17 37 40 50 60 100 110 120 122 128
peaks | mountains | throne | 60,43 | the highest mountains of the world: a beanstalk into the clouds, monasteries, a mountain with eyes | 1 22 31 61 81 111 121 141 171 191 201 211 241 59
throne | volcanic | throne | 79,41 | black rock and lava, a gilded palace, dragon skeletons | 260-268 269
ash | volcanic | throne | 97,49 | a smoking volcano, rivers of lava, ash deserts, burned and melted cities | 41 42 43 44 45 46 47 48 51 52 55 56 57 58 62 252 49 169 259
gears | hills | empire | 110,39 | hills that are sleeping stone giants, a brass city of gears, a fortress on stone legs | 25 26 27 28 290 291 292 294 295 296 297 298 29 299
empire | riverlands | empire | 144,48 | misty rock towers along a slow river, red temples, cherry trees, a great wall | 270-278 279
white | hills | empire | 127,36 | a white hill city of hanging gardens, a castle on a floating rock | 196 198 242 245 246 247 248 119 249 85
lakes | riverlands | empire | 122,54 | many lakes, rivers and dams, lily pads, a shrine island | 23 73 136 143 183 193 203 199 253 6
war | plains | kingdom | 38,57 | a trampled plain with a star-shaped fort, a besieged city and a great white cathedral | 35 38 115 117 118 182 185 186 187 188 189 112
marsh | marsh | horde | 49,71 | green and black swamp with sunken ruins, slime and a hut on chicken legs | 20 65 68 105 170 175 176 177 178 353 109 172 15
horde | savanna | horde | 21,69 | a sea of yellow grass with felt tents, giant boars and a log fortress with red banners | 310-318 319
badlands | savanna | horde | 34,78 | dry grass, tar pits, stacks of stones, a wagon ring, tall white banners | 102 104 107 108 114 165 174 194 202 254 209
thralls | hills | isles | 74,61 | tidy purple gardens, marble palaces and prisons under a round hilltop temple | 70 72 75 76 77 78 166 167 168 39 79 257
canyon | mountains | bazaar | 103,67 | deep red canyons with a city cut in the walls and a giant stone face | 14 74 82 125 127 162 204 214 89
bazaar | desert | bazaar | 137,69 | golden dunes, a domed oasis city, a colossal stone cat | 230-238 239 256 258
sands | desert | bazaar | 117,75 | an endless desert: pyramids, a half-buried bronze giant, a white tower into the clouds, a field of green glass | 4 24 34 54 64 84 94 124 144 154 164 184 224 244 69
jungle | jungle | isles | 68,75 | steaming jungle with stepped golden temples and a waterfall | 130 133 140 142 145 200 321 325 19 129
isles | waterside | isles | 87,75 | a bright tropical coast and green islands, white domes and stilt houses, ships | 322 326 327 132 134 138 293 139
"""
# places that stand in the sea: x,y,radius
SEA = {329: (118, 85, 3.6), 304: (101, 5.5, 3.4), 63: (6, 46, 3.6), 113: (5, 37, 1.7), 243: (6, 57, 1.7), 323: (107, 84, 2.0), 324: (60, 85.5, 1.9), 320: (72, 84.5, 3.8), 328: (100, 82, 1.7), 135: (154, 43, 2.2)}
SEA_OWNER = {329: 'isles', 63: 'kingdom', 113: 'tribes', 135: 'empire', 304: 'jarldom', 323: 'isles', 324: 'isles', 320: 'isles', 328: 'isles', 243: 'kingdom'}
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
NAME = dict(jarldom='The fjords', frost='The ice mountains', dead='The grave fields', wolfkin='The snowy pines', bearwood='The birch woods', greycoast='The grey coast', night='The black woods', kingdom='The castle hills', cliffs='The white cliffs', farms='The farmlands', moors='The misty moors', war='The war plains', elves='The great trees', fairy='The fairy woods', meadows='The flower lakes', dark='The spider woods', peaks='The high peaks', throne='The gilded mountain', ash='The burning lands', gears='The giants\' hills', empire='The red temples', white='The white hills', lakes='The river lakes', marsh='The slime swamp', horde='The great steppe', badlands='The tar plains', thralls='The purple hills', canyon='The red canyons', bazaar='The oasis dunes', sands='The lost desert', jungle='The jungle', isles='The palm coast')
# what runs along a border between two kingdoms, so that it reads as a border without a line
EDGE = {('tribes', 'jarldom'): 'ridge', ('tribes', 'kingdom'): 'river', ('jarldom', 'woods'): 'river', ('jarldom', 'throne'): 'ridge', ('kingdom', 'throne'): 'ridge', ('throne', 'empire'): 'ridge', ('woods', 'empire'): 'river', ('kingdom', 'horde'): 'river', ('isles', 'bazaar'): 'river', ('throne', 'isles'): 'ridge', ('empire', 'bazaar'): 'river', ('throne', 'bazaar'): 'ridge', ('horde', 'isles'): 'river'}
def nums(s):
    out = []
    for t in s.split():
        if not t.replace('-', '').isdigit(): continue
        a, *b = t.split('-'); out += range(int(a), int(b[0]) + 1) if b else [int(a)]
    return out
LANDS = [dict(key=k, biome=b, owner=None if o == '-' else o, at=tuple(map(float, p.split(','))), words=w, places=nums(n)) for k, b, o, p, w, n in ([c.strip() for c in r.split('|')] for r in ROWS.strip().split('\n'))]
WORLDS = []
if __name__ == '__main__':
    import collections, json, glob
    L = json.load(open(glob.glob('../E-0676*/locations.json')[0])); c = collections.Counter(sum([l['places'] for l in LANDS + WORLDS], []) + list(SEA))
    print('missing', [(i, L[i]['name'], L[i]['land']) for i in range(360) if not c[i]]); print('twice', [(i, L[i]['name']) for i in c if c[i] > 1])
    n = collections.Counter(); [n.update({l['owner']: len(l['places'])}) for l in LANDS]; print(n, 'marks', len(MARKS))
    b = collections.Counter(); [b.update({l['biome']: len(l['places'])}) for l in LANDS]; print(b, len(LANDS))

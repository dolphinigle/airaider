"""How each place is seen on the map (points 3121): a landmark (what one sees), or only part of the land (its region's own look). Every id once."""
# the look of each region, where nothing special stands
LAND = dict(imperial='castle city of curved tiled roofs', treecity='pale houses high in giant trees', harbourcity='harbour city of white domes', royal='walled city of blue roofs', nightcity='dark old city of pointed roofs', plague='dead grey walled city', jarltown='timber town with grass roofs', gilded='rich city of golden roofs', hell='red city of iron towers', canal='old houses along dark canals', bazaarcity='sandstone city under bright awnings', masters='rows of neat painted houses', slimetown='brick town with slime in its streets', siege='walled city with burning roofs', wolfkin='snowy pine forest', bearwood='white birch forest', greycoast='grey rocky shore', night='black pine forest', jarldom='snowy shore with dark firs', frost='snowy peaks', dead='grey fields with graves', elves='giant old trees', fairy='bright mossy forest', meadows='flower meadows with small lakes', dark='dark tangled forest', kingdom='green hills with woods', cliffs='white cliffs', farms='golden fields with farm cottages', moors='misty hills with old ruins', war='trampled fields with trenches', peaks='bare high peaks', throne='black rock with lava streams', ash='ash fields with glowing cracks', gears='rocky green hills', empire='bamboo and misty rocks', white='white hills with flowers', lakes='small lakes with houses on stilts', marsh='green slimy swamp', horde='yellow grass with hide tents', badlands='dry grass with black tar pools', thralls='purple gardens with pale houses', jungle='thick jungle', isles='white beach with palms', canyon='red canyons', bazaar='golden dunes with palms and tents', sands='empty dunes')
# plain places whose look is another than the region's
OTHER = {}
MARK = {}
for r in '''
344 Woolly mammoths|345 Giant wolf's head gate|347 Fort of tusks|348 Howling wolves' rock
11 Giant bird's nest|18 Giant stone bear|206 Bark longhouses
53 Giant sea serpent|66 Leaning fishing village|93 Ghost ship|113 Prison island
67 Asylum with tentacles|88 Black cathedral|227 Vampire's castle|229 Red-moon palace|223 Manor in a misty lake|250 Black and red carnival|251 Witches' bonfire peak|255 Roofless opera house
303 Longship harbour|305 Buried longships|306 Giant beer kettle|307 Great timber hall|308 Black temple and hammer|309 Golden shield hall|304 Icebergs
21 Giant metal door|71 Steaming marble baths|101 Goblin huts on a cliff|181 Great pass wall|221 Ice palace
95 Chained-up city|99 Silver gates|155 City of tombs|159 Black river ferries|357 Necromancer's tower|358 Boarded-up church
50 Dragons in giant trees|281 Hidden white valley|283 Glowing fountain|284 Striped stone trees|285 Fallen tree city|287 Living tree palace|288 White unicorns|289 Wood of four seasons
80 Statue maze|147 Castle in thorns|196 Maypole village|215 Upside-down castle|240 Silver trees and angel
149 Giant flower|179 Candy land|213 Swan lake|217 Glass butterfly palace
40 Burning forest|120 Giant spider's web|128 Moth temple|282 Dark elf cave city
3 Pirate cove|137 Round sea fort|331 Rose tower|333 Lake castle and sword|335 Broken aqueduct|336 Jousting ground|337 White castle|338 Hill of swords|339 Open storybook
9 Sky pirates' port|83 Lighthouse|87 Bridge of watchtowers|63 Giant whirlpool|243 Island abbey
36 Giant mask town|103 Ogre's bridge|148 Giant greenhouse|334 Windmills
30 Standing stones|97 Haunted castle|197 Blue-flame beacon|207 Ringed hillfort
35 Temple in scaffolding|38 Red-bannered cathedral|115 Burned wizards' college|117 Cross-shaped fort|118 White cathedral|185 City under siege|187 Star fort
22 Dwarf city gate|31 Fire altar peak|59 Sky isles|61 Mountain of eyes|121 Giant wasp nests|141 Giant beanstalk|171 Jelly terraces|211 Ring of stone gates|241 Cloud monastery
261 Thousand-step stair|262 Gold vault doors|263 Dragon warships|265 Dragon skeletons|267 Dragon palace|268 Fire bowl temple|269 Sun forge
41 Volcano|43 Boiling red lake|47 Black iron keep|49 Abyss|51 Dragon on a peak|52 Hill of gold coins|55 Melted city|57 Dragon's castle|58 Golden dragon statue|252 Prison pit|259 City of hell|264 Ruby mine
25 City of gears|26 Toy town|27 Cannon fort|28 Wizard's tower|29 Great clock|205 Giants' stone chair|290 Sleeping giants|291 Giants' bridge|295 Stone labyrinth|297 Walking fortress|298 Lightning tower|299 Giant chessboard
195 Fox shrine stair|271 Fighting monks' temple|272 Clay army|274 Great wall|276 Giant teapot town|277 Winter palace|278 Red pagoda|279 Moon palace
85 Dinosaur museum|242 Giant crystals|245 Broken observatory|246 Hanging gardens|247 Flying castle|248 Sunbeam temple|249 Golden cloud thrones
23 Great dam|143 Giant lilies|193 Candle-boat shrine|199 Mountain-high tree|253 Canal palaces|135 Bubble city
20 Sunken machines|65 Tilted black stones|68 Spiral library|105 Junk town|109 Giant glowing mushrooms|177 Slime castle|353 Witch's hut on legs
313 War rafts|314 Boar racetrack|315 Old colosseum|316 Rolling town|317 Orc fortress|319 Mountain of skulls
62 Sea monster's skeleton|108 Looted temple|194 Totem poles|209 Blue spirit herd
39 Cloud dream temple|77 Mirror mansion|78 Purple spiral dome|79 Giant puppet stage|168 Hanging cage temple|257 Black courthouse
19 Dinosaurs|129 Giant beehive|133 Mermaid lagoon|200 Golden temples|321 Great waterfalls|325 Snake-mouth temple
138 Coral temple|293 Harbour giant|326 Floating boat town|327 Prince's white palace|139 Coral towers|320 Skull island|323 Golden warship|324 Treasure island|328 Sea god statue|329 Turtle island
74 Giant stone face|125 Termite towers|162 White salt hill|204 Cliff city|214 Fairy chimneys
232 Tiger-mouth cave|234 Genie's palace|236 Town of cloths|238 Great stone cat|239 Giant mirrors|256 Golden dice house|258 Golden scales temple
24 Buried bronze giant|34 Sun pyramid|54 Glass spikes|64 Fallen star crater|84 Stone kings|124 Sandworm|134 Stranded ships|244 Tower to heaven
'''.replace('\n', '|').split('|'):
    if r: MARK[int(r.split()[0])] = r.split(' ', 1)[1]
# after the reader of the flags (round 5)
MARK.update({69: 'Floating star rocks', 123: 'Beach of giant eggs', 349: 'Giant moon over trees', 260: 'Smoking red pines', 311: 'Smoking forge mountain', 144: 'Giant meat-eating plants', 219: 'Giant butterflies', 218: 'Giant wishing well', 286: 'Treetop village', 275: 'Broken pagodas', 81: 'Cliffs of stone monsters', 341: 'Hawk nest cliffs', 114: 'Burning mountain of books', 45: 'Crooked black city', 86: 'Steep city roofs', 205: "Giants' ruined castle", 85: 'Ruined museum', 276: 'Red-lantern tea town', 232: 'Cave of jewel trees', 99: 'Silver gates', 249: 'White thrones on clouds', 256: 'Grand gambling house', 306: 'Big brewery', 278: 'Temple in pink blossom', 36: 'Town of masks', 217: 'Coloured glass palace', 68: 'Twisted library'})
# the great cities (point 3127): what stands out inside each; the other parts are just the city
for p in (86, 45, 185, 95): MARK.pop(p, None)
MARK.update({95: 'City gate in chains', 185: 'Walls under attack', 169: 'Red demon market', 259: 'Fountains of fire', 337: 'White castle', 331: 'Rose tower', 335: 'Broken aqueduct'})
MARK.update({346: 'Great tribal camp', 230: 'Lantern market', 277: 'Imperial palace', 327: "Prince's palace", 307: "Jarl's great hall", 287: 'Living tree palace'})   # the headquarters among them

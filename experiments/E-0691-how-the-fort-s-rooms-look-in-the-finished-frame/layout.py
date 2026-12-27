"""Round 3: every room has a layout of its own, chosen by the writer: its big thing, where it stands, and the floor left open for the people and the decoration.
  python3 layout.py -> prompts/lay-t<tier>-<l|r>.txt (words only), mark-... (the places are marked in the attached picture too: raw/plan/mark-t<tier>-<l|r>.png)"""
import os, sys, glob, json; H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0648-*')[0]; sys.path[:0] = [H, X]
import words as T
# building: (the space, the big thing, where it stands: left / right / middle / back, what else, the open floor in the room's own words)
LAY = {1: {
 'Kitchen': ('A plank cook-room', 'a great black pot over an open fire on flat stones', 'left', 'fat strings of onions along the back wall, a chopping block beside the fire', 'a bare plank floor'),
 'Mage Tower': ('A plank study with one small round window', 'a giant glass jar of glowing blue mana on a stack of old books', 'right', 'notes pinned all over the back wall, a narrow desk against it', 'a bare floor with a chalk circle drawn on it'),
 'Smithy': ('A small plank forge room', 'a huge round clay furnace full of glowing coals, with its bellows', 'right', 'horseshoes and tongs hanging on the back wall, an open hatch', 'a floor of bare flat stones'),
 'Gate': ('A short passage of upright logs', 'a tall plank gate standing wide open onto the road', 'back', 'a loaded handcart and a rack of rough spears against the side walls', 'the trodden earth of the road'),
 'Brewery': ('A cool earth cellar', 'a giant wooden fruit press, juice running into its tub', 'middle', 'rows of clay jugs on shelves cut into the back wall, apples heaped at the foot of the press', 'bare earth'),
 'Torture Chamber': ('A dirt cellar', 'a heavy cage of tied logs, big enough for three', 'left', 'a small smoking fire bowl at its corner, tongs and rope on the back wall, a ladder far back', 'bare dirt'),
 'Library': ('A small plank reading room', 'a crooked tower of bookshelves with a wobbly ladder, running up out of sight', 'left', 'rolled maps and a small window in the back wall, a low table with an oil lamp far back', 'bare planks and a worn rug'),
 'Shrine': ('A bare plank room', 'the carved trunk of a huge old tree, ribbons round it and candles at its foot', 'middle', 'wildflowers and loaves of bread laid along the back wall', 'bare planks'),
 'Tavern': ('A rough log taproom', 'a big bar of planks on barrels, kegs stacked high behind it', 'right', 'strings of onions and clay cups on the back wall, a bench below them', 'a bare plank floor'),
 'Farm': ('Open farmland under a log lean-to', 'a giant scarecrow over a heap of enormous pumpkins', 'left', 'rows of vegetables running far out into the field, a low stick fence', 'a path of trodden earth'),
 'Bathhouse': ('A washroom in a hollow of clay and earth', 'a giant steaming pool, sunk into the floor', 'middle', 'a hot spring running down the back wall into it, towels on log posts', 'a dry deck of planks'),
 'Warehouse': ('A cool earth cellar', 'a mountain of crates, sacks and barrels', 'right', 'deep bins of roots and grain in the back wall, coils of rope', 'bare earth')},
 4: {
 'Kitchen': ('A grand white brick kitchen', 'a great fireplace with a whole ox turning in it', 'right', 'a wall of copper pans, a tower of sweets on a narrow table far back', 'polished tiles'),
 'Mage Tower': ('A many-sided white brick sanctum with high windows', 'a giant glowing crystal floating above a silver ring', 'middle', 'fire and frost in glass jars along the back wall, a chained spellbook on a stand', 'a round red carpet'),
 'Smithy': ('A grand white brick foundry', "a huge forge of magic fire carved like a lion's open mouth", 'left', 'a geared machine on the back wall, a finished suit of armor in a niche', 'smooth stone slabs'),
 'Gate': ('A white brick gate hall', 'tall carved hardwood doors standing wide open onto the road', 'back', 'captured shields on the walls, ceremonial spears against the sides', 'a long red carpet running out of the doors'),
 'Brewery': ('A round white brick cellar hall', 'a giant hardwood cask with a carved front, twice as tall as a man', 'right', 'shelves of crystal bottles along the back wall, a small copper still', 'a tiled floor'),
 'Torture Chamber': ('A white brick chamber', 'a giant copper coil spitting sparks', 'middle', 'iron coffins standing open in niches of the back wall, blades on red cloth between them', 'bare stone slabs with a red carpet'),
 'Library': ('A round white brick library lined with dark carved bookcases', 'a globe of the world, taller than a man, in a bronze stand', 'middle', 'a bronze telescope at the back, silver candlesticks', 'a red carpet'),
 'Shrine': ('A white brick temple hall', 'a white altar with a tall carved hardwood screen, up three wide steps', 'back', "saints' tapestries on the back wall, tall candles at the sides", 'a red carpet on polished stone'),
 'Tavern': ('A grand white brick tavern', 'a carved hardwood bar with a wall of coloured bottles behind it, running up out of sight', 'left', 'red booths and silver candlesticks along the back wall', 'a polished wooden floor'),
 'Farm': ('A long glasshouse of white brick and dark wood', 'a great old apple tree heavy with fruit', 'left', 'beds of flowers along the back, far doors open onto golden wheat', 'a brick path'),
 'Bathhouse': ('A white brick bathing hall underground', 'a giant pool of warm turquoise water, sunk into the floor', 'middle', 'a waterfall down the back wall into it, red towels and perfume bottles in niches', 'a dry deck of dark hardwood'),
 'Warehouse': ('A white brick treasure chamber', 'a mountain of gold coins and open chests', 'right', 'a round door with many locks in the back wall, silver bars on shelves', 'a red carpet on stone')}}
SAY = {'left': ('It fills the left side of the room, about two fifths of its width', 'The rest of the floor, all the way to the right wall, is {o}, open and empty: that is where the workers stand.'),
       'right': ('It fills the right side of the room, about two fifths of its width', 'The rest of the floor, all the way to the left wall, is {o}, open and empty: that is where the workers stand.'),
       'middle': ('It stands in the middle, about two fifths of the room\'s width', 'To its left and to its right the floor is {o}, open and empty: that is where the workers stand.'),
       'back': ('It is in the middle of the back wall and nearly as tall as the room', 'The whole floor before it is {o}, open and empty: that is where the workers stand.')}
N, M, B = (60, 94), (56, 89), (52, 84)
PLACES = {   # across %, (height, feet), turned left: five people, the first two are the usual ones; last the decoration
 'left': [(55, N, 1), (76, N, 1), (65, B, 1), (84, B, 1), (46, M, 1), (90, (42, 96), 1)],
 'middle': [(20, N, 0), (76, N, 1), (12, B, 0), (85, B, 1), (30, B, 0), (90, (42, 96), 1)],
 'back': [(27, N, 0), (73, N, 1), (40, B, 0), (86, M, 1), (60, B, 1), (13, (42, 96), 0)]}
PLACES['right'] = [(100-x, d, 1-l) for x, d, l in PLACES['left']]
def slots(t, b): P = [[x, *d, l] for x, d, l in PLACES[LAY[t][b][2]]]; return {'people': P[:5], 'deco': P[5]}
def text(t, h, mark=False):
    R = []
    for i, (w, b) in enumerate(zip(T.WHERE, T.FORT[h])): s, big, at, more, o = LAY[t][b]; a, c = SAY[at]; R.append(f'- {w}, {T.room(b, t, i > 3)[0]}. {s}. Its one big thing: {big}. {a}. Behind: {more}. {c.format(o=o)}')
    P = T.text('sprite', t, h).split('\n\n'); i = next(k for k, p in enumerate(P) if p.startswith('- Top left')); P[i] = '\n'.join(R)
    P[i+1] = "Each room's big thing is what the eye goes to first. The smaller things keep to the back wall and the corners, richly detailed, so that the open floor stays open." + (' The pale figures in the grey rooms mark where people and a decoration will stand later: keep the floor under and around each of them clear, and leave the figures themselves out.' if mark else '') + '\n\n' + P[i+1]
    return '\n\n'.join(P)
def marks():
    import cast as C, room7 as R; from PIL import Image
    cast = C.cast(); Z = R.Z
    for t in (1, 4):
        for h in 'lr':
            im = Image.open(f'{H}/raw/plan/t{t}-{h}.png').convert('RGB')
            for i, b in enumerate(T.FORT[h]):
                c, r = i % 2+(2 if h == 'r' else 0), 1-i//2; x0, y0 = (c*1600+80-R.X0[h])*Z, (-r*784-720-R.Y0)*Z; L = C.five(b, cast); k, f = C.unit(R.WHO[b]); L.sort(key=lambda u: u[0] != k); s = slots(t, b)
                for (kk, ff), (x, hh, y, l) in sorted(zip(L, s['people']), key=lambda q: q[1][2]):
                    q, px = C.sprite(kk, ff); z = .9*hh*7.2/(185*px)*Z; q = q.resize((max(1, round(q.width*z)), max(1, round(q.height*z))), Image.LANCZOS); q = q.transpose(Image.FLIP_LEFT_RIGHT) if l else q; e = Image.new('RGB', q.size, (240, 240, 240)); im.paste(e, (round(x0+x/100*1440*Z-q.width/2), round(y0+y/100*720*Z-q.height)), q.getchannel('A'))
                x, hh, y, l = s['deco']; w, g = 24, round(.9*hh*7.2*Z); im.paste((240, 240, 240), (round(x0+x/100*1440*Z-w/2*1.6), round(y0+y/100*720*Z-g), round(x0+x/100*1440*Z+w/2*1.6), round(y0+y/100*720*Z)))
            im.save(f'{H}/raw/plan/mark-t{t}-{h}.png')
if __name__ == '__main__':
    for t in (1, 4):
        for h in 'lr': open(f'{H}/prompts/lay-t{t}-{h}.txt', 'w').write(text(t, h)); open(f'{H}/prompts/mark-t{t}-{h}.txt', 'w').write(text(t, h, True))
    marks(); print(text(1, 'r', True))

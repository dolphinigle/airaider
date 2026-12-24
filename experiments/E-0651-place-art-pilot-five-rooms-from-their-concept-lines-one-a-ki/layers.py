"""Round 5 (the designer: "figure out how to write which ones are foreground which ones are background" / "two calls or one calls?"). Each room's words split in two: BACK (call 1, the room without its front pieces) and FRONT (call 2, room picture attached, only those pieces on magenta).
  python3 layers.py write | stack     (stack: people between the two layers -> raw/shown/<id>-L.jpg)"""
import json, pathlib, sys
import tiers as T
H = pathlib.Path(__file__).resolve().parent; RAW = H/'raw'
BACK = """A room in a fantasy mercenary company's fort, painted as the scenery of a 2D side-view management game; the game adds its people and its front furniture later. The attached picture shows the whole fort: match its finish{mat}, and paint only this one room, filling the whole wide 16:9 picture. The view is straight on and very slightly from above, as if the front wall were taken away.

{room}

The floor in front of all this is open and runs on to the bottom edge of the picture. A grown person standing on it would be a little under half the picture's height, and everything in the room is sized for them. Nobody is in the room.

"""
FRONT = """The attached picture is a room from a 2D side-view game. Draw the furniture that stands at the front of this room as a separate layer, to be laid over that picture: the same wide 16:9 frame, the same view, light, finish and materials, at the size it would have in that room.

The front pieces: {front}.

Each piece is whole, about waist high to a person or lower, and stands on the floor in the bottom part of the picture. Between and around them the picture is empty, so the people standing behind them can be seen. The whole rest of the picture is one flat, even magenta, #FF00FF, with no floor, no shadow and no glow on it.

"""
ONE = """One tall picture made of two wide pictures of the same size, one above the other, for a 2D side-view game. The attached picture shows the whole fort: match its finish and its building materials.

The upper picture is a room in a fantasy mercenary company's fort, seen straight on and very slightly from above, as if the front wall were taken away. {room} The floor in front of all this is open. Nobody is in the room.

The lower picture is that room's front furniture alone, to be laid over the upper picture, at the size and place it has there: {front}. Each piece is whole, about waist high to a person or lower. The whole rest of the lower picture is one flat, even magenta, #FF00FF.

"""
R = {  # room: (background words, front pieces)
 'warroom-T3': ("The War Room, where the company plans its quests: a stone chamber panelled in oak, solid and well furnished. Around the walls are war banners, trophies, a window seat, chests of maps, a war horn and a rack of spears.", "one big planning table across the middle, a painted map and little carved armies on its top"),
 'mine-T1': ("The Mine: a tunnel dug into raw rock, held up by rough timber props. One tunnel runs straight back into the dark and a side tunnel branches off. A big wooden lift wheel stands over a pit at the back, veins of ore and crystals shine in the walls, and lanterns hang from the props.", "a small ore cart, half full, at the right; a heap of ore with a pick stuck in it at the left"),
 'pillory-T3': ("The Pillory Hall: a bare, high stone hall. Broad steps rise across the back to a platform like a stage, with a row of heavy wooden pillories along it. High barred windows throw daylight down the steps, and a rack of clubs hangs on a wall.", "a judge's desk with its scales, at the left; a basket of old vegetables at the right"),
 'port-T2': ("The Port: a timber boathouse with its whole back open onto a harbour. A half-built wooden ship stands on a slipway in the middle of the back, its bow towards us. Sails hang drying from the rafters, and a hand crane stands at one wall.", "a shipwright's workbench with its tools, at the left; a stack of planks and a coil of rope, at the right")}
HAND = {'pillory-T3': [(26, 81, True), (46, 73, True), (62, 88, False), (75, 72, True), (89, 75, True)]}  # places set by hand: Haiku kept putting a Punisher under the desk's edge
if __name__ == '__main__' and sys.argv[1] == 'write':
    for k, (b, f) in R.items():
        (H/f'prompts/{k}-Lback.txt').write_text(BACK.format(room=b, mat='' if k == 'mine-T1' else ' and its building materials')+T.END)
        (H/f'prompts/{k}-Lfront.txt').write_text(FRONT.format(front=f)+T.STYLE+'\nNo text, letters or numbers anywhere.\n')
    b, f = R['warroom-T3']; (H/'prompts/warroom-T3-one.txt').write_text(ONE.format(room=b, front=f)+T.END)
if __name__ == '__main__' and sys.argv[1] == 'stack':
    import numpy as np, place as P; from PIL import Image; from scipy import ndimage as N; from concurrent.futures import ThreadPoolExecutor
    sys.path.insert(0, str(H.parents[1]/'v5/server/unitart')); import magenta_key as K
    def prep(r):
        k = r+'-L'; b = Image.open(RAW/f'pics/{r}-Lback.png').convert('RGBA'); f = Image.open(RAW/f'pics/{r}-Lfront.png').convert('RGB').resize(b.size, Image.LANCZOS); f.save(RAW/f'pics/{k}-front.png')
        q = K.key(np.asarray(f)); q = Image.fromarray(np.asarray(q[0] if isinstance(q, tuple) else q).astype('uint8'), 'RGBA'); (RAW/'cut').mkdir(exist_ok=True); q.save(RAW/f'cut/{k}-front.png')
        a = np.asarray(q)[..., 3] > 40; W, Hh = b.size; lab, n = N.label(a, np.ones((3, 3)))
        for i, s in enumerate(N.find_objects(lab), 1):
            if (lab[s] == i).sum() > 1500: print(k, 'piece x', round(s[1].start/W*100), '-', round(s[1].stop/W*100), ' y', round(s[0].start/Hh*100), '-', round(s[0].stop/Hh*100))
        b.alpha_composite(q); b.convert('RGB').save(RAW/f'pics/{k}.png'); P.CAST[k] = P.CAST[r]; P.HINT[k] = P.HINT.get(r, ''); return k
    ks = [prep(r) for r in (sys.argv[2:] or R)]
    with ThreadPoolExecutor(4) as ex: got = dict(ex.map(P.haiku, ks))
    for k in ks:
        if k[:-2] in HAND: got[k]['places'] = [dict(x=x, y=y, behind=b, why='by hand') for x, y, b in HAND[k[:-2]]]; (RAW/f'places/{k}.json').write_text(json.dumps(got[k], indent=1))
        for p in got[k]['places']: print(k, p['x'], p['y'], p['behind'], p['why'])
        full = RAW/f'pics/{k}.png'; Image.open(RAW/f'pics/{k[:-2]}-Lback.png').save(full); P.show(k)   # the room alone at the back, then people, then the front
        Image.alpha_composite(Image.open(full).convert('RGBA'), Image.open(RAW/f'cut/{k}-front.png')).convert('RGB').save(RAW/f'shown/{k}-empty.jpg', quality=90)

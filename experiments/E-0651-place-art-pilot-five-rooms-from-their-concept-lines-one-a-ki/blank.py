"""The designer's way to set a room's scale (D-1103): a blank screen with our sprites standing on it goes with the fort picture, and the room is asked for EMPTY, built to that scale; then the same sprites go back on the same spots.
  python3 blank.py ask  -> raw/ref/size/blank-<room>.png + prompts/rooms/<room>b2.txt     python3 blank.py put -> raw/shown/rooms/<room>b2.jpg"""
import sys, room as R, place as P, rooms as N; from PIL import Image, ImageDraw, ImageFilter
LINE = [(x, 92, 48) for x in (11, 30.5, 50, 69.5, 89)]   # the default (the designer: "by default we place the five mercs in a line"): one depth, one size, every room; feet close to the bottom, just above the 7% the walkway covers
ROOMS = {'library-T4': ('Library', 4, LINE), 'laundry-T2': ('Laundry', 2, LINE)}
import guide as G
UNITS = [p[3] for p in G.PLACES]+[u for u, _ in P.CAST['warroom-T3'][:2]]
def stand(im, spots, shadow=False):
    im = im.convert('RGBA').resize((1672, 941), Image.LANCZOS)
    for (x, y, h), u in sorted(zip(spots, UNITS), key=lambda t: t[0][1]):
        f = P.frame(u, 0); f = f.crop(f.getbbox()); H = h*9.41; f = f.resize((round(f.width*H/f.height), round(H)), Image.LANCZOS); X, Y = x*16.72, y*9.41
        if shadow: s = Image.new('RGBA', im.size); r = f.width*.36; ImageDraw.Draw(s).ellipse([X-r, Y-r*.16, X+r, Y+r*.16], fill=(0, 0, 0, 95)); im.alpha_composite(s.filter(ImageFilter.GaussianBlur(4)))
        im.alpha_composite(f, (round(X-f.width/2), round(Y-f.height)))
    return im.convert('RGB')
ASK = """{name} in a fantasy mercenary company's fort: {space}, with {things}; {tier}. The empty scenery of a side-view game, seen straight on, as if the front wall were taken away. The walls run on up out of the picture, and the room's own floor, level and dry, fills the bottom to its very edge.

The first attached picture is the fort: match its materials. The second is only a measure: a blank screen with five of the company's people standing in a line. Build the room to their scale, so that each of them could stand on its floor exactly there, at exactly that size. Leave the people themselves out: the room is empty.{glass}

"""
if __name__ == '__main__':
    for r, (b, t, sp) in ROOMS.items():
        if sys.argv[1] == 'ask':
            stand(Image.new('RGB', (1672, 941), (206, 206, 204)), sp).save(f'raw/ref/size/blank-{r}.png'); w = R.ROWS[b]
            (R.H/f'prompts/rooms/{r}b2.txt').write_text(ASK.format(name='The '+b.lower(), space=w['space'], things=w['things'], tier=R.TIER[t], glass=' Wherever the outdoors would show through a window or an opening, paint flat, even magenta, #FF00FF, instead.')+R.STYLE+' The things in the room are colourful. No text, letters or numbers anywhere.\n')
        else:
            import land; im = stand(land.behind(r+'b2', 'plains', 2, 1, None, 700), sp, True); im.save(f'raw/shown/rooms/{r}b2.jpg', quality=92); k = dict(quality=88); S = (1500, 844)
            im.resize(S, Image.LANCZOS).save(f'samples/rooms/{r}-4c.jpg', **k); Image.open(f'raw/pics/rooms/{r}b2.png').convert('RGB').resize(S, Image.LANCZOS).save(f'samples/rooms/{r}-4b.jpg', **k); Image.open(f'raw/ref/size/blank-{r}.png').convert('RGB').resize(S, Image.LANCZOS).save('samples/rooms/blank-line-4a.jpg', **k)

"""Haiku on the six-room fort in every style, zoomed out and in: python3 compare.py"""
import look as L, styles as T; from PIL import Image, ImageDraw; from concurrent.futures import ThreadPoolExecutor
S = ['before', *T.ALL]
def sheet(v, box, w):
    I = [Image.open(f'{L.H}/raw/shots2/{s}-{v}.png').convert('RGB') for s in S]; W, H = I[0].size; I = [i.crop(tuple(round(b*n) for b, n in zip(box, (W, H, W, H)))) for i in I]; h = round(w*I[0].height/I[0].width); sh = Image.new('RGB', (3*(w+8), 3*(h+34)), 'white')
    for k, i in enumerate(I): x, y = k % 3*(w+8), k//3*(h+34); sh.paste(i.resize((w, h), Image.LANCZOS), (x, y+30)); ImageDraw.Draw(sh).text((x+4, y), str(k+1), fill='black', font_size=26)
    return sh
if __name__ == '__main__':
    J = [(sheet('fort', (.17, 0, .83, 1), 510), 'Seven versions of one wooden fort in a game, seen whole. Only the pictures inside its six rooms differ (and the rooms of 2 to 7 are wider, with bigger people). For each number: do rooms stand apart from the honey-brown timber frame; can you tell what each room is; does it look good. Then rank all seven for this zoomed-out view, best first, one reason each.'),
         (sheet('three', (0, 0, 1, 1), 510), 'Seven versions of one wooden fort in a game, seen closer. Only the pictures behind the people differ. For each number: how handsome are the rooms; do the people (clean anime figures with outlines) belong in that room or look pasted on; do the people stand out. Then rank all seven for this view, best first, one reason each.')] + [(Image.open(f'{L.H}/raw/shots2/{s}-one.png'), 'One room of a wooden fort in a game, seen near, five people in it, a timber frame round it. List faults only: people overlapping so one is hidden, people floating or sunk, someone standing in or on furniture, things cut off, odd colours, pink or magenta left at window edges. Where (left/right %). Then a mark 1-10. Short.') for s in ('bold', 'chunky')]
    with ThreadPoolExecutor(4) as x: [print('=====\n' + a) for a in x.map(lambda j: L.ask([j[0]], j[1]), J)]

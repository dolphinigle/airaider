"""A close count of ears and horns: a picture in 8 overlapping crops, each enlarged three times and asked twice (Haiku). python3 beast_ears.py ID.. ; prints heads with one bare side"""
import sys, json, tiers4_zoom as Z
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
def one(a):
    i, k, t = a; m = Image.open(Z.B + f'pics/{i}.png').convert('RGB'); w, h = m.size; x = (k % 4) * .24; y = (k // 4) * .33; p = f'{Z.W}/{i}-c{k}-{t}.png'
    m.crop((int(x*w), int(y*h), int((x+.28)*w), int((y+.42)*h))).resize((int(.28*w*3), int(.42*h*3)), Image.LANCZOS).save(p)
    r = Z.ask(f'''Read the picture {p}, an enlarged part of an anime-style picture. For every head in it with animal ears or dragon horns that is wholly inside the picture, count the ears (or horns) really drawn. Do not assume the second one; many pictures are faulty. Where only one is drawn, say what is at the other's place. Answer with one JSON line only: {{"heads":[{{"who":"short, with place","count":2,"other":"" or "bare head in full view" or "hidden by hair, hat, a neighbour or the turn of the head"}}]}}''')
    return i, k, t, [(h['who'], h['other']) for h in (r or {}).get('heads', []) if h['count'] == 1], None if r else 'no answer'
if __name__ == '__main__':
    with ThreadPoolExecutor(5) as ex:
        A = [r for r in ex.map(one, [(i, k, 1) for i in sys.argv[1:] for k in range(8)]) if r[3] or r[4]]
        for r in ex.map(one, [(r[0], r[1], 2) for r in A]):  # only what the first look marked is looked at again
            if r[3] or r[4]: print(*r, flush=True)
    print('looked')

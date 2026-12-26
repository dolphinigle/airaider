#!/usr/bin/env python3
"""E-0676, the skills demo: which mercs have a second, shadowy figure in their Work pictures (Haiku) -> raw/play/solo.json. solo.py sheet .."""
import json, os, sys
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from look import ask
import stills as S
def one(u):
    d = json.load(open(S.FX + f'data/{u}.json')); im = Image.open(S.FX + f'cut/{u}.png').convert('RGBA'); b = Image.new('RGBA', (1100, 720), (150, 175, 165, 255)); x = 10
    for p in ('work', 'work-b'): f = d['frames'][p]; c = im.crop((*f['at'], f['at'][0] + f['size'][0], f['at'][1] + f['size'][1])); k = min(1.8, 520 / c.width); c = c.resize((round(c.width * k), round(c.height * k))); b.alpha_composite(c, (x, 700 - c.height)); x += 545
    f = f'raw/play/d3/solo-{u}.jpg'; b.convert('RGB').save(f); r = ask('Two pictures of the same game character at work. Besides the character, is a SECOND person in either picture, such as a flat dark silhouette of a patient, victim or customer (also only a part, a head or an arm)? Answer with only YES or NO, then a comma and at most eight words.', f); return u, r.strip()[-90:]
if __name__ == '__main__':
    J = json.load(open('raw/play/solo.json')) if os.path.exists('raw/play/solo.json') else {}
    with ThreadPoolExecutor(14) as ex: J.update(ex.map(one, [u for u in sys.argv[1:] if u not in J]))
    json.dump(J, open('raw/play/solo.json', 'w'), indent=1); print(*[f'{u}: {J[u]}' for u in sys.argv[1:]], sep='\n')

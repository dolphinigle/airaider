"""Haiku looks at a cut: python3 -B look.py ROOM.. (the room without its cloth; then each piece's edge, cut close)"""
import sys, os, json; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../tools'); from art_vision import read_haiku
sys.path.insert(0, H); from rooms import W as PW, HH as PH
SK = json.load(open(H + '/skip.json'))
def go(r):
    e = Image.open(f'{H}/raw/cut/{r}-edge.png').convert('RGB'); J = json.load(open(f'{H}/raw/cut/{r}.json')); B = {o['name'] + str(o['box']): o for o in json.load(open(f'{H}/raw/find/{r}.json'))}; Q = []
    p = f'{H}/raw/tmp/{r}-plate.jpg'; Image.open(f'{H}/raw/cut/{r}-plate.png').convert('RGB').resize((1560, 1560 * PH // PW), Image.LANCZOS).save(p, quality=92); Q.append(('ROOM', [p], 'A painted game room from which some hanging cloth was taken away. Any leftover of cloth, ghost, smear, seam or doubled line where it hung? Answer FINE or BAD: where and what, at most 25 words.'))
    for i, t in enumerate(J['parts']):
        b = t['box']; im = e.crop((max(0, b[0] - 20), max(0, b[1] - 20), min(PW, b[2] + 20), min(PH, b[3] + 20)))
        n = max(1, round(im.width / 700))      # a long row is looked at in pieces
        for k in range(n):
            q = im.crop((k * im.width // n, 0, (k + 1) * im.width // n, im.height)); z = 1000 / max(q.size); f = f'{H}/raw/tmp/{r}-e{i}-{k}.jpg'; q.resize((round(q.width * z), round(q.height * z)), Image.LANCZOS).save(f, quality=93); Q.append((f"{t['names'][0]} (+{len(t['names']) - 1}) {k + 1}/{n}", [f], 'A painted game room. A thin bright line (cyan or green or yellow) was drawn round this hanging cloth: ' + ', '.join(t['names']) + '. Look only at that one; other cloths near it have a line of their own or none, which is right. The rod, rope, peg or tassel at its rim may be in or out. The piece will sway in the wind. Would one see it tear: a clear part of this cloth left outside the line, or a clear part of wall, wood or something else swaying along with it? Answer GOOD, SMALL (a little, at a rim) or BAD, then where, at most 25 words.'))
    with X(6) as ex: return [(r, n, a.strip().replace('\n', ' ')[:170]) for (n, _, _), a in zip(Q, ex.map(lambda t: read_haiku(t[1], t[2], 'You look at pictures strictly and honestly.'), Q))]
if __name__ == '__main__':      # by hand, when an edge is in doubt; sway3.py decides what hangs still
    for r in sys.argv[1:]: [print(' | '.join(t)) for t in go(r)]

"""Step 1 for a room in another season (D-1103 point 4002): the usual room's list of cloth, each piece looked at in the season's picture. python3 -B season.py ROOM-winter ..  -> raw/find/<room>.json, wind and skip as the usual room's; then make.py, pic.sh, go-mask.sh as ever"""
import sys, json, os; from find import *
Q = """A close-up from a painted game room, %s. In the usual picture of this room a cloth hangs in the middle here: %s. Look at this one. Answer with only JSON: {"there": true when a hanging cloth is there now, "name": the cloth in 2 to 5 words with its colour as it is here, "behind": what one would see in its place if it were gone, 3 to 10 words, snow or ice only if it lies there, "solid": true when it is frozen stiff or lies under snow}."""
def one(r):
    b, s = r.rsplit('-', 1); im = Image.new('RGB', (W, HH), '#9fb7c9'); a = Image.open(ROOM(r)).convert('RGBA'); im.paste(a, (0, 0), a); O = []
    def ask(o):
        x0, y0, x1, y1 = o['box']; m = max(40, .3 * max(x1 - x0, y1 - y0)); q = [max(0, int(x0 - m)), max(0, int(y0 - m)), min(W, int(x1 + m)), min(HH, int(y1 + m))]; f = f"{H}/raw/tmp/{r}-{o['n']}.jpg"; c = im.crop(q); z = min(3, 1000 / max(c.size)); c.resize((round(c.width * z), round(c.height * z)), Image.LANCZOS).save(f, quality=93); return js(f, Q % ('in ' + s, o['name']))
    F = json.load(open(f'{H}/raw/find/{b}.json'))
    with X(4) as ex: V = list(ex.map(ask, F))
    O = [dict(o, name=v['name'], behind=v['behind'], usual=o['name']) for o, v in zip(F, V) if v.get('there') and not v.get('solid')]; json.dump(O, open(f'{H}/raw/find/{r}.json', 'w'), indent=1)
    for g in ('wind.json', 'skip.json'):
        d = json.load(open(f'{H}/{g}'))
        if b in d: d[r] = d[b]; json.dump(d, open(f'{H}/{g}', 'w'), indent=1)
    return r, len(F), len(O), [(o['name'], v) for o, v in zip(F, V) if not v.get('there') or v.get('solid')], [f"{o['usual']} > {o['name']} | {o['behind']}" for o in O]
if __name__ == '__main__':
    for r in sys.argv[1:]: x = one(r); print(*x[:4], flush=True); [print('    ', l) for l in x[4]]

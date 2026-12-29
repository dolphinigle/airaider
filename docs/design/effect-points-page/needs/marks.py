"""One real picture of each kind of art, marked by Haiku (rooms) or from the marks we have (curio, decoration) -> i/*.webp, marks.json"""
import sys, json, re, glob, os; from concurrent.futures import ThreadPoolExecutor as T; from PIL import Image, ImageDraw, ImageFont
W = '/mnt/work/airaider/4/'; sys.path.insert(0, W + 'tools'); from art_vision import read_haiku
Q = glob.glob(W + 'experiments/E-0676-*')[0]; TMP = os.environ['CLAUDE_JOB_DIR'] + '/tmp/'; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
R = json.load(open(Q + '/rest.json')); rooms = [r['name'] for r in json.load(open(Q + '/final/the-dream-temple.json'))['rooms']]; n = rooms.index('Giant candles') + 1
PIC = {'room': (f'{Q}/raw/pics/q040-r{n}.webp', 'a quest room with giant candles'), 'fort': (W + 'v6/fort/rooms/smithy-t3.webp', "a smithy in the player's fort"), 'foyer': (W + 'docs/img/concept-art/opening/foyer-T4.jpg', 'the entrance hall of a fort')}
ASK = 'A painted game room, {w}, with a grid over it. The numbers along the top (0 to 100, left to right) and along the left side (0 to 100, top to bottom) are percent of the picture. The game wants to bring it to life. List the places, at most 7, the most important first: each fire or flame ("flame" or "embers"), each lamp or fire that lights the room ("lamp"), a beam of light falling in ("beam"), smoke or steam ("smoke"), falling or running water ("water"), each opening or window through which the outside is seen ("outside"), something hanging that would sway ("sways"). Only what is really drawn. Read the numbers carefully from the grid lines. Answer with JSON only: [{{"name": one of those words, "x": centre x, "y": centre y, "w": width, "h": height}}], all in percent.'
def grid(k):
    im = Image.open(PIC[k][0]).convert('RGB'); im = im.resize((1300, round(1300 * im.height / im.width)), Image.LANCZOS); g = Image.new('RGB', (im.width + 60, im.height + 40), '#8c8c8c'); g.paste(im, (50, 30)); d = ImageDraw.Draw(g)
    for q in range(11):
        x, y = 50 + im.width * q / 10, 30 + im.height * q / 10; c = '#00e5ff' if q % 5 else '#ff00d4'; d.line([(x, 30), (x, 30 + im.height)], fill=c); d.line([(50, y), (50 + im.width, y)], fill=c); d.text((x - 8, 6), str(q * 10), fill='white', font=F); d.text((6, y - 10), str(q * 10), fill='white', font=F)
    g.save(TMP + k + '.png'); return TMP + k + '.png'
def read(k): a = read_haiku([grid(k)], ASK.format(w=PIC[k][1]), 'You read places on a grid exactly.'); return k, json.loads(re.search(r'\[.*\]', a, re.S)[0])
M = dict(T(3).map(read, PIC))
def save(im, k, w): im = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS); im.save(f'i/{k}.webp', quality=84); return list(im.size)
S = {k: save(Image.open(p).convert('RGB'), k, 1000) for k, (p, _) in PIC.items()}
P = json.load(open(Q + '/points.json')); c = next(v for l in P.values() for k, v in l.items() if v['sheet'] == 'q002-c8-11-1')
for z, k in (('a', 'before'), ('b', 'after')): S['curio-' + k] = save(Image.open(f'{Q}/raw/cuts/q002-c8-11-1{z}.webp').convert('RGBA'), 'curio-' + k, 420)
M['curio-before'] = [{'name': s['type'], **{q: s[q] * 100 for q in 'xywh'}} for s in c['before']['sources']] + [{'name': 'touch: ' + h['skill'], 'x': h['x'] * 100, 'y': h['y'] * 100, 'w': 5, 'h': 5} for h in c['before']['hits']]; M['curio-after'] = [{'name': s['type'], **{q: s[q] * 100 for q in 'xywh'}} for s in c['after']['sources']]
D = glob.glob(W + 'experiments/E-0740-*')[0]; S['decoration'] = save(Image.open(D + '/raw/page/img/glow-8.webp').convert('RGBA'), 'decoration', 288); M['decoration'] = json.load(open(D + '/points.json'))['8']
S['envoy'] = save(Image.open(W + 'v6/envoys/empire-man1.webp').convert('RGBA'), 'envoy', 420)
json.dump({'size': S, 'marks': M}, open('marks.json', 'w'), indent=0); [print(k, [(q['name'], round(q['x']), round(q['y']), round(q['w']), round(q['h'])) for q in v]) for k, v in M.items()]

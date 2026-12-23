"""The page "How the event art is written" (the proposal of 2026-12-23): python3 art_page.py OUTDIR -> index.html and img/*.webp"""
import html, json, os, sys
from PIL import Image
import art_table as T
out = sys.argv[1]; os.makedirs(out + '/img', exist_ok=True); h = html.escape
S = {k: (e, c) for k, e, c in T.stories('pilot1')}; R = {r['id']: r for r in T.load(T.T + 'pilot1.jsonl')}
EV = '/home/irvan/airaider/assets/v5/public/img/events/'
def img(name, src):
    p = f'{out}/img/{name}.webp'
    if not os.path.exists(p): im = Image.open(src).convert('RGB'); im.thumbnail((1200, 800)); im.save(p, quality=84)
    return f'img/{name}.webp'
TONE = {'slice': 'Slice of life', 'middle': 'Middle', 'hot': 'Hot'}
def text(k):
    e, c = S[k]; t = c['text']
    for a, n in R[k]['names'].items(): t = t.replace('{' + a + '}', n)
    return t
def card(k):
    src = f'raw/pics/ar-{k}.png'
    if not os.path.exists(src): return ''
    return f'<figure><a href="{img(k, src)}"><img src="{img(k, src)}" alt="{h(S[k][1]["title"])}" loading="lazy"></a><figcaption><b>{h(S[k][1]["title"])}</b> <i>{TONE[R[k]["tone"]]}</i><p>{h(text(k))}</p></figcaption></figure>'
LE = {e['id']: e for n in ('lean1', 'lean2') for e in json.load(open(f'table/art/{n}-in.json'))}; LR = {r['id']: r for n in ('lean1', 'lean2') for r in T.load(f'table/art/{n}.jsonl')}
def ltext(k):
    t = LE[k]['text']
    for a, n in LR[k]['names'].items(): t = t.replace('{' + a + '}', n)
    return t
def lcard(k, pre='al'):
    u = img(('ten-' if pre == 'am' else 'new-') + k, f'raw/pics/{pre}-{k}.png'); return f'<figure><a href="{u}"><img src="{u}" alt="{h(LE[k]["title"])}" loading="lazy"></a><figcaption><b>{h(LE[k]["title"])}</b> <i>{TONE[LR[k]["tone"]]}</i><p>{h(ltext(k))}</p></figcaption></figure>'
def pair(k): return f'<h3>{h(LE[k]["title"])}</h3><p>{h(ltext(k))}</p><div class="grid">' + old('was-' + k, f'raw/pics/ar-{k}.png', '<b>First page:</b> many instructions') + old('new-' + k, f'raw/pics/al-{k}.png', '<b>Now:</b> few words') + '</div>'
def lrow(k):
    r = LR[k]; f = lambda n, v: f'<tr><th>{n}</th><td>{v}</td></tr>'
    return '<table>' + f('Place', h(r['place'])) + f('People', '<br>'.join(h(f'{p[0]}: {p[1]} {p[2]}, {p[3]}') for p in r['people'])) + f('Behind them', h(', '.join(r.get('others', [])) or 'nobody named')) + f('Tone', TONE[r['tone']]) + f('Mood', h(r['mood'])) + f('Hour', h(r['hour'])) + f('View', h(r['view'])) + '</table>'
def old(name, src, cap): return f'<figure><img src="{img(name, src)}" alt="{h(cap)}" loading="lazy"><figcaption>{cap}</figcaption></figure>'
def row(k):
    r = R[k]; f = lambda n, v: f'<tr><th>{n}</th><td>{v}</td></tr>'
    return '<table>' + f('Tone', TONE[r['tone']]) + f('Place', h(r['place'])) + f('People', '<br>'.join(h(f"{p[0]}: {p[1]} {p[2]}, {p[3]}. {p[4][0].upper() + p[4][1:]}. {p[5][0].upper() + p[5][1:]}. {p[6][0].upper() + p[6][1:]}.") for p in r['people'])) + f('Mood', h(r['mood'])) + f('Hour, light', h(r['hour'])) + f('View', h(r['view'])) + '</table>'
page = open(sys.argv[2] if len(sys.argv) > 2 else 'art_page.html').read()
NEW = open('raw/al-new.txt').read().split()
for k, v in {'PAIRS': ''.join(pair(k) for k in ('e2078-2', 'e2078-1', 'e0697-2', 'n0652-1')), 'TEN': ''.join(lcard(k, 'am') for k in open('raw/am-new.txt').read().split()), 'BUTCHER': lcard('e1567-1', 'am'), 'NEW8': ''.join(lcard(k) for k in NEW), 'NROWPIC': lcard('n0688-1', 'am'), 'NROW': lrow('n0688-1'), 'FOUR1': ''.join(card(f'e2078-{i}') for i in (1, 2, 3, 4)), 'FOUR2': ''.join(card(f'e0697-{i}') for i in (1, 2, 3, 4)),
             'SEVEN': ''.join(card(k) for k in ('e3964-3', 'n0004-7', 'n0534-1', 'e3829-1', 'n0652-1', 'n0444-1', 'n0787-1')), 'ROWPIC': card('e0697-4'), 'ROW': row('e0697-4'),
             'OLD1': old('old1', EV + 'MT-021-t1.webp', '<b>December 13 to 17.</b> The set in the game now.'),
             'WAYA': old('waya', 'raw/pics/ap-11A.png', '<b>A.</b> The AI writes the moment and the exact place.'), 'WAYB': old('wayb', 'raw/pics/ap-11B.png', '<b>B.</b> Only the story text.'),
             'WAYD': old('wayd', 'raw/pics/ap-11D.png', '<b>C with a plain place.</b> Story text, plus place, people, mood, hour and view. Your pick.')}.items(): page = page.replace('<!--' + k + '-->', v)
open(out + '/index.html', 'w').write(page); [os.remove(f'{out}/img/{f}') for f in os.listdir(out + '/img') if f'img/{f}' not in page]; print(len(page), sorted(os.listdir(out + '/img')))

# E-0206 round 6: the standalone model comparison page (page6.html) with prices from cost.json and the samples.   python3 build6.py <out.html>
import os, sys, json, base64, io
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(HERE, 'raw')
def uri(p, w, q=82):
    im = Image.open(p).convert('RGB'); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=q); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
C = {x['tag']: x for x in json.load(open(os.path.join(HERE, 'cost.json'))) if x.get('ok')}
SRC = {  # model|row -> (raw file, cost tag)
    'gpt-image-2|splash-low': ('r3-splash-wolf-1024x1024-a', 'r3-splash-wolf-1024x1024-a'),
    'gpt-image-2|splash-medium': ('r3-splash-wolf-1024x1024-med', 'r3-splash-wolf-1024x1024-med'),
    'gpt-image-2|sprites-low': ('r5-mini-wolf-w3', 'r5-mini-wolf-w3'),
}
for m in ['gpt-image-2.5-sunburst', 'gpt-image-2.5-flare', 'gpt-image-2.6-sunburst', 'gpt-image-2.6-flare']:
    for r in ['splash-low', 'splash-medium', 'sprites-low', 'sprites-medium']:
        t = f'r6-{m}-{r}'
        if os.path.exists(os.path.join(RAW, t + '.png')): SRC[f'{m}|{r}'] = (t, t)
S = {}
for k, (f, t) in SRC.items():
    p = os.path.join(RAW, f + '.png'); c = C[t]
    S[k] = {'src': uri(p, 360), 'big': uri(p, 1024, 86), 'price': f"${c['cost']:.4f}", 'tok': c['out']}
c = lambda t: C[t]['cost']
g2 = {'sl': c('r3-splash-wolf-1024x1024-a'), 'sm': c('r3-splash-wolf-1024x1024-med'), 'pl': c('r5-mini-wolf-w3'),
      'pm': c('r3-sprites-hibit-wolf-1024x1024-med') + 1024 * 8 / 1e6}  # medium text-only sheet + the reference's image input
g25 = {'sl': c('r6-gpt-image-2.5-sunburst-splash-low'), 'sm': c('r6-gpt-image-2.5-sunburst-splash-medium'), 'pl': c('r6-gpt-image-2.5-sunburst-sprites-low'), 'pm': c('r6-gpt-image-2.5-sunburst-sprites-medium')}
g26 = {'sl': c('r6-gpt-image-2.6-sunburst-splash-low'), 'sm': c('r6-gpt-image-2.6-sunburst-splash-medium'), 'pl': c('r6-gpt-image-2.6-sunburst-sprites-low'), 'pm': None}
tok = lambda t: f"{C[t]['out']} tok"
d = lambda v, est=False: ('~' if est else '') + f'${v:.4f}' if v is not None else 'not run'
def row(name, g, toks, pick=False, est_pm=False):
    lo, me = g['sl'] + g['pl'], (g['sm'] + g['pm'] if g['pm'] is not None else None)
    return {'name': name, 'pick': pick, 'cells': [
        [d(g['sl']), toks[0]], [d(g['sm']), toks[1]], [d(g['pl']), toks[2]], [d(g['pm'], est_pm), toks[3]],
        [f"${lo:.3f} / " + (('~' if est_pm else '') + f'${me:.3f}' if me is not None else '–'), ''],
        [f"${lo * 384:.2f} / " + (('~' if est_pm else '') + f'${me * 384:.2f}' if me is not None else '–'), '']]}
PRICES = [
    row('gpt-image-2 (today)', g2, [tok('r3-splash-wolf-1024x1024-a'), tok('r3-splash-wolf-1024x1024-med'), tok('r5-mini-wolf-w3'), 'estimate'], est_pm=True),
    row('gpt-image-2.5 · Sunburst or Flare', g25, [tok('r6-gpt-image-2.5-sunburst-splash-low'), tok('r6-gpt-image-2.5-sunburst-splash-medium'), tok('r6-gpt-image-2.5-sunburst-sprites-low'), tok('r6-gpt-image-2.5-sunburst-sprites-medium')], pick=True),
    row('gpt-image-2.6 · Sunburst or Flare', g26, [tok('r6-gpt-image-2.6-sunburst-splash-low'), tok('r6-gpt-image-2.6-sunburst-splash-medium'), tok('r6-gpt-image-2.6-sunburst-sprites-low'), '']),
]
raw = lambda p: 'data:image/gif;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
GIF = {'s': raw(os.path.join(RAW, 'r6-gpt-image-2.6-sunburst-gif-low-f4.gif')), 'f': raw(os.path.join(RAW, 'r6-gpt-image-2.6-flare-gif-low-f4.gif'))}
out = open(os.path.join(HERE, 'page6.html')).read().replace('/*DATA*/', 'const S=' + json.dumps(S) + ';const PRICES=' + json.dumps(PRICES) + ';const GIF=' + json.dumps(GIF) + ';')
open(sys.argv[1], 'w').write(out); print('wrote', round(len(out) / 1e6, 2), 'MB'); print(json.dumps(PRICES, indent=0)[:1500])

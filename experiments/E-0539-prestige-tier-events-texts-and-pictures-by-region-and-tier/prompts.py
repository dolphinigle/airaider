# E-0539: raw-scenes/*.txt -> prompts/<ID>-t1.txt in E-0516's prompt form (the tone dealt by id: a third hot, the rest middle). python3 prompts.py
import collections, glob, json, os, re, zlib
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(H + '/../..')
pa = open(glob.glob(R + '/experiments/E-0516-*/pics/prompts_all.py')[0]).read()
ns = {n: json.loads(re.search(rf'^{n} = (".*")$', pa, re.M).group(1)) for n in ('FRAME', 'HOT', 'STYLE', 'STYLE_REF', 'BEAST_RULE')}
MID = 'Every person is a hot, very attractive adult like the cast of a popular modern gacha game, in practical outfits that show a little skin.'
G = {'m': ' Only men.', 'f': ' Only women.', 'mixed': ' Men and women.'}
ids = [e['id'] for e in json.load(open(R + '/v5/src/engine/data/tier-events.json'))]; got, n, bad = {}, collections.Counter(), []
for f in sorted(glob.glob(H + '/raw-scenes/*.txt'), key=lambda f: ('/tier-' in f, f)):
    for l in open(f):
        m = re.match(r'(TI-[A-Z]{2}-\d\d[a-c]) \| (m|f|mixed) \| (.+)', l.strip())
        if m: got[m[1]] = (m[2], m[3])
        elif l.strip(): bad.append(l[:80])
os.makedirs(H + '/prompts', exist_ok=True)
for i in ids:
    if i not in got: bad.append(i + ' no scene'); continue
    who, sc = got[i]; w = len(sc.split()); n[who] += 1; n['smile'] += bool(re.search(r'\b(smil|grin|laugh|beam)', sc))
    if not 40 <= w <= 105: bad.append(f'{i} {w} words')
    open(f'{H}/prompts/{i}-t1.txt', 'w').write('\n\n'.join([ns['FRAME'], sc + G[who], ns['BEAST_RULE'], ns['HOT'] if zlib.crc32(i.encode()) % 3 == 0 else MID, ns['STYLE'], ns['STYLE_REF']]) + '\n')
print(len(got), dict(n), bad)

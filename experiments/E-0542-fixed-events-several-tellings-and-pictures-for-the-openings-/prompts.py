# E-0542: events.txt -> prompts/<ID>-t1.txt in E-0516's prompt form (as E-0539: the tone dealt by id, a third hot, the rest middle), and the
# texts -> v5/src/engine/data/fixed-events.json. python3 prompts.py
import glob, json, os, re, zlib
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(H + '/../..')
pa = open(glob.glob(R + '/experiments/E-0516-*/pics/prompts_all.py')[0]).read()
ns = {n: json.loads(re.search(rf'^{n} = (".*")$', pa, re.M).group(1)) for n in ('FRAME', 'HOT', 'STYLE', 'STYLE_REF', 'BEAST_RULE')}
MID = 'Every person is a hot, very attractive adult like the cast of a popular modern gacha game, in practical outfits that show a little skin.'
G = {'m': ' Only men.', 'f': ' Only women.', 'mixed': ' Men and women.'}
KEY = {'INN': 'key.inn', 'WAR': 'key.warehouse', 'EMB': 'key.embassy', 'PRI': 'key.prison', 'WIN': 'cal.winter'}
os.makedirs(H + '/prompts', exist_ok=True); out = {v: [] for v in KEY.values()}; hot = 0
for l in open(H + '/events.txt'):
    if l.startswith('#') or not l.strip(): continue
    i, t, line, who, sc = [x.strip() for x in l.split('|')]; k = i.split('-')[1]
    if k in KEY: out[KEY[k]].append({'id': i, 't': t, 'l': line})
    h = zlib.crc32(i.encode()) % 3 == 0; hot += h
    open(f'{H}/prompts/{i}-t1.txt', 'w').write('\n\n'.join([ns['FRAME'], sc + G[who], ns['BEAST_RULE'], ns['HOT'] if h else MID, ns['STYLE'], ns['STYLE_REF']]) + '\n')
open(R + '/v5/src/engine/data/fixed-events.json', 'w').write(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
print({k: len(v) for k, v in out.items()}, 'hot', hot)

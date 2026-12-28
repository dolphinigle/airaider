"""Deadly Sins' own loop archive (YouFulca), added to raw/yf.json. As yf_loops.py, for one work: python3 deadly.py"""
import hashlib, html, json, re, subprocess, zipfile
from pathlib import Path
H = Path(__file__).parent; OUT = H / 'raw/src/yf-zip'
def curl(*a): return subprocess.run(['curl', '-sL', '-m', '40', '-A', 'Mozilla/5.0', *a], capture_output=True).stdout
for page in ('https://youfulca.com/2022/08/14/battle_deadly-sins/', 'https://youfulca.com/2022/08/14/battle_deadly/', 'https://youfulca.com/2022/08/14/boss_deadly-sins/', 'https://youfulca.com/2022/08/14/battle_deadlysins/', 'https://youfulca.com/2022/08/14/boss_deadly/'):
    t = curl(page).decode('utf8', 'ignore'); links = [l.replace('&#038;', '&') for l in dict.fromkeys(html.unescape(x) for x in re.findall(r'https://youfulca\.com/wp-admin/admin-post\.php\?action=yf_download[^"\' ]+', t))]
    print(page, len(t), len(links), re.findall(r'<title>(.*?)</title>', t)[:1])
    if not links or 'eadly' not in t: continue
    songs = [re.search(r'song=(\d+)', l)[1] for l in links]
    for l in [l for l, s in zip(links, songs) if songs.count(s) > 1]:
        z = OUT / 'deadly.zip'; z.write_bytes(curl(l))
        if zipfile.is_zipfile(z): break
    else: print('no zip'); continue
    r = dict(key='deadly', page=page, title=re.findall(r'<title>(.*?)</title>', t)[0], download=l, sha=hashlib.sha256(z.read_bytes()).hexdigest(), files=[])
    with zipfile.ZipFile(z) as a:
        for n in a.namelist():
            if not n.lower().endswith('.ogg'): continue
            f = OUT / f'deadly-{Path(n).name}'; f.write_bytes(a.read(n))
            e = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(f)], capture_output=True, text=True, errors='ignore').stderr
            d = re.search(r'Duration: (\d+):(\d+):([\d.]+)', e)
            r['files'].append(dict(name=n, rate=int(re.search(r'(\d+) Hz', e)[1]), sec=int(d[2]) * 60 + float(d[3]), loop=dict(re.findall(r'^\s*(\w*LOOP\w*)\s*:\s*(\d+)', e, re.M | re.I))))
    y = [x for x in json.loads((H / 'raw/yf.json').read_text()) if x['key'] != 'deadly'] + [r]
    (H / 'raw/yf.json').write_text(json.dumps(y, indent=1, ensure_ascii=False)); print(r); break

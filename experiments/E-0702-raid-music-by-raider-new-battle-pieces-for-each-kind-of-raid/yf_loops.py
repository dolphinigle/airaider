"""Fetch the YouFulca picks' own loop archives (official download links on each work page) and read their loop points."""
import concurrent.futures as cf, hashlib, html, json, re, subprocess, zipfile
from pathlib import Path
OUT = Path(__file__).parent / 'raw/src/yf-zip'; OUT.mkdir(parents=True, exist_ok=True)
P = {'western':'battle-arms','dark':'battle_dark','beast':'boss_beast-from-hell','kannagi':'boss_kannagi','noble':'battle_noble-excution','ayakashi':'boss_ayakashi','rapier':'battle_rapier','masyou':'boss_masyou'}
def curl(*a): return subprocess.run(['curl', '-sL', '-m', '50', '-A', 'Mozilla/5.0', *a], capture_output=True).stdout
def one(kv):
    k, slug = kv; page = f'https://youfulca.com/2022/08/14/{slug}/'
    links = [html.unescape(x) for x in re.findall(r'https://youfulca\.com/wp-admin/admin-post\.php\?action=yf_download[^"\' ]+', curl(page).decode('utf8', 'ignore'))]
    links = [l.replace('&#038;', '&') for l in dict.fromkeys(links)]
    songs = [re.search(r'song=(\d+)', l)[1] for l in links]
    for l in [l for l, s in zip(links, songs) if songs.count(s) > 1]:
        z = OUT / f'{k}.zip'; z.write_bytes(curl(l))
        if zipfile.is_zipfile(z): break
    else: return k, 'NO ZIP', len(links)
    r = dict(key=k, page=page, download=l, sha=hashlib.sha256(z.read_bytes()).hexdigest(), files=[])
    with zipfile.ZipFile(z) as a:
        for n in a.namelist():
            if not n.lower().endswith(('.ogg', '.mp3', '.wav', '.m4a')): continue
            f = OUT / f'{k}-{Path(n).name}'; f.write_bytes(a.read(n))
            e = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(f)], capture_output=True, text=True, errors='ignore').stderr
            h = re.search(r'Duration: (\d+):(\d+):([\d.]+)', e); tags = dict(re.findall(r'^\s*(\w*LOOP\w*)\s*:\s*(\d+)', e, re.M | re.I))
            r['files'].append(dict(name=n, rate=int(re.search(r'(\d+) Hz', e)[1]), sec=int(h[1]) * 3600 + int(h[2]) * 60 + float(h[3]), loop=tags))
    return r
with cf.ThreadPoolExecutor(4) as p: R = list(p.map(one, P.items()))
(OUT.parent.parent / 'yf.json').write_text(json.dumps(R, indent=1, ensure_ascii=False))
for r in R: print(r if isinstance(r, tuple) else (r['key'], [(f['name'], f['rate'], round(f['sec'], 1), f['loop']) for f in r['files']]))

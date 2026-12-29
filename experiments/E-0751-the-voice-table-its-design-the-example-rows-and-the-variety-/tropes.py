"""tropes.txt -> the opening text of every trope page from All The Tropes (open wiki, its public API) -> raw/tropes.json; python3 tropes.py"""
import json, re, time, pathlib, urllib.request, urllib.parse
H = pathlib.Path(__file__).resolve().parent; F = H/'raw/tropes.json'; C = json.loads(F.read_text()) if F.exists() else {}
M = {k.strip(): [y.strip() for y in v.split(';')] for k, v in (l.split('|') for l in (H/'tropes.txt').read_text().splitlines() if l[0] != '#')}
def api(T):
    q = urllib.parse.urlencode(dict(action='query', prop='revisions', rvprop='content', rvslots='main', redirects=1, titles='|'.join(T), format='json', formatversion=2))
    return json.load(urllib.request.urlopen(urllib.request.Request('https://allthetropes.org/w/api.php?'+q, headers={'User-Agent': 'trope-reader/1.0'}), timeout=30))['query']
def clean(s):
    s = re.sub(r'<!--.*?-->|<ref.*?</ref>|<[^>]+>', '', s, flags=re.S)
    for _ in range(3): s = re.sub(r'\{\{[^{}]*\}\}', '', s)
    s = re.sub(r'\[\[(?:File|Image|Category):[^\]]*(?:\[\[[^\]]*\]\][^\]]*)*\]\]', '', s); s = re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]*)\]\]', r'\1', s); s = re.sub(r"'{2,}", '', s)
    s = re.split(r'\n(?:==|\{\{examples)', s, flags=re.I)[0]; return re.sub(r'\n{2,}', '\n', s).strip()
if __name__ == '__main__':
    T = sorted({t for v in M.values() for t in v if t not in C})
    for i in range(0, len(T), 20):
        q = api(T[i:i+20]); name = {}
        for x in q.get('normalized', [])+q.get('redirects', []): name[x['from']] = x['to']
        P = {p['title']: p for p in q['pages']}
        for t in T[i:i+20]:
            u = t
            while u in name: u = name[u]
            p = P.get(u, {}); C[t] = dict(title=u, text=clean(p['revisions'][0]['slots']['main']['content'])) if 'revisions' in p else None
        F.write_text(json.dumps(C, ensure_ascii=False, indent=1)); time.sleep(1)
    print(len(C), 'pages; not found:', [t for t in C if not C[t]]); print('short:', [(t, len(C[t]['text'])) for t in C if C[t] and len(C[t]['text']) < 250])
    print('no page at all:', [k for k, v in M.items() if not any(C.get(t) for t in v)]); print('words', sum(len(x['text'].split()) for x in C.values() if x))

"""Google's own voice library: every ready voice with its description -> raw/library.json; which words Google uses"""
import sys, json, re, collections, pathlib
H = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(next(H.parent.glob('E-0747*')))); import gem
F = H/'raw/library.json'
if not F.exists():
    L = []; t = ''
    while 1:
        r = gem.call('voices?type=prebuilt&page_size=1000'+(f'&page_token={t}' if t else '')); L += r.get('voices', []); t = r.get('next_page_token') or r.get('nextPageToken')
        if not t: break
    F.write_text(json.dumps(L, indent=1))
L = json.loads(F.read_text()); print(len(L), L[:2]); E = [v for v in L if str(v.get('language_code', '')).startswith('en')]; print(len(E), 'English')
for k in ('persona', 'pitch', 'gender', 'accent', 'context', 'contexts'): print(k, collections.Counter(str(v.get(k)) for v in E).most_common(25))
c = collections.Counter(w for v in L for w in set(re.findall(r'[a-z-]+', (v.get('description') or '').lower()))); print([x for x in c.most_common(260) if len(x[0]) > 3])

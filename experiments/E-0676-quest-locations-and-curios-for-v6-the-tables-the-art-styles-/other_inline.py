"""E-0676: after other_page.py: the page with its rows and the shown pictures inside it (raw/round-other/one.html), so an update of the page is one file; the old pictures o-*.webp stay beside it."""
import base64, glob, json, re
O = 'raw/round-other/'; t = open(O + 'index.html').read(); D = {f[-7:-5]: json.load(open(f)) for f in sorted(glob.glob(O + 'o-*.json'))}
i = t.index('<script>') if '<script>' in t else t.index('<script'); t = t[:i] + '<script type="application/json" id="rows">' + json.dumps(D, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c') + '</script>\n' + t[i:]
a = re.search(r"const get=k=>.*?;return r\.json\(\)\}\)\.catch\(e=>\{delete C\[k\];throw e\}\)\);", t)[0]; t = t.replace(a, "const D=JSON.parse(document.getElementById('rows').textContent),get=k=>Promise.resolve(D[k]);")
t = re.sub(r'src="(p-[^"]+\.webp)"', lambda m: 'src="data:image/webp;base64,' + base64.b64encode(open(O + m[1], 'rb').read()).decode() + '"', t); open(O + 'one.html', 'w').write(t); print(len(D), 'enemies,', t.count('data:image/webp'), 'pictures,', len(t) >> 10, 'KB')

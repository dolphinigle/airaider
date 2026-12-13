# E-0516: the SOP tab of the events page: docs/design/event-sop.md rendered (the designer: "pls add the SOP / procedure / link to this
# artifact"). Usage: python3 build-sop.py BASE.html OUT.html
import markdown, sys, re
base, out = sys.argv[1:3]
md = open('../../docs/design/event-sop.md', encoding='utf-8').read()
GH = 'https://github.com/dolphinigle/airaider/blob/main/'
md = re.sub(r'\]\((?!https?:)([^)]+\.md)\)', lambda m: f']({GH}docs/design/{m.group(1)})', md)  # the design pages' relative links to GitHub
body = markdown.markdown(md, extensions=['tables', 'fenced_code'])
sec = f'<section id="s-sop" hidden><div class="sop">{body}</div><p class="note">This tab is rendered from <a href="{GH}docs/design/event-sop.md">docs/design/event-sop.md</a>; the page in the repo is the one kept current.</p></section>'
CSS = ('<style>#s-sop .sop table{border-collapse:collapse;width:100%;font-size:14px;margin:10px 0 18px}#s-sop .sop th,#s-sop .sop td{padding:6px 9px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}'
 '#s-sop .sop th{color:var(--mut);font-weight:600}#s-sop .sop pre{background:#0002;padding:12px;border-radius:8px;overflow-x:auto;font-size:13px}#s-sop .sop code{font-size:13px}#s-sop .sop li{margin:4px 0}#s-sop .sop h2{margin-top:30px}#s-sop .sop a{color:#9ecbff}</style>')
s = open(base, encoding='utf-8').read()
m = re.search(r"\[('[a-z0-9]+'(?:,'[a-z0-9]+')*)\]\.includes\(x\)\?x:'([a-z0-9]+)'", s)
assert m and 's-sop' not in s
keys, dflt = m.group(1), m.group(2)
s = s.replace(m.group(0), f"[{keys},'{dflt}'].includes(x)?x:'sop'".replace(f"[{keys},'{dflt}']", f"['{dflt}',{keys}]"), 1)
s = s.replace(f"for(const k of ['{dflt}',", f"for(const k of ['sop','{dflt}',", 1)
s = s.replace('<nav>', '<nav><a href="#sop" id="t-sop">SOP · How events are made</a>', 1)
first = re.search(r'<section id="s-[a-z0-9]+" hidden>', s).group(0)
s = s.replace(first, sec + first, 1)
s = s.replace('</style><script>new MutationObserver', '</style>' + CSS + '<script>new MutationObserver', 1)
assert "x:'sop'" in s
open(out, 'w', encoding='utf-8').write(s); print('ok', len(s))

# E-0553: the writer pilot (2026-12-17): the 16 events of pilots 2 and 3 written again by Opus medium, Opus low and Sonnet medium,
# one event a call, all at once (pilot.py write m3|m4|o3|o4|s3|s4). python3 compare.py OUTDIR -> index.html, text only.
import json, sys, os, re, html, glob
from check import D, P
from reader import ROW
NAMES = [('Aldric', 'Tobin'), ('Mira', 'Yuna'), ('Aldric', 'Yuna'), ('Mira', 'Tobin')]  # as page3.py
def chip(e, d): return ' · '.join(x.get('text') or f'{ROW.get(x["row"], "?")}: {x.get("what", "")} {x.get("sign", "")}' for x in (d.get('effects') or e.get('effects') or [])).replace(' at Lv 9', '')
here = os.path.dirname(os.path.abspath(__file__)); R = here + '/raw/pilot3'; out = sys.argv[1]; os.makedirs(out, exist_ok=True)
W = [('m', 'Opus, medium effort'), ('o', 'Opus, low effort'), ('s', 'Sonnet, medium effort')]
IDS = ['FA-035', 'FA-064', 'N1056', 'MT-133', 'N0983', 'N1560', 'N1169', 'H14', 'H81', 'N0562', 'N0280', 'N1068', 'N1207', 'G001', 'G005']
def load(w, i):
    for s in '34':
        f = f'{R}/{w}{s}-{i}.jsonl'
        if os.path.exists(f) and (s == '4' or i not in ('N1207',)): return json.loads(open(f).readline())
STAT = {}
for w, _ in W:
    xs = [l for f in glob.glob(f'{R}/log-{w}[34].txt') for l in open(f) if 'events,' in l]
    t = [int(re.search(r'(\d+) s$', l.strip())[1]) for l in xs]; k = [int(re.search(r'(\d+) tokens', l)[1]) for l in xs]; bad = sum(int(re.search(r'(\d+) with faults', l)[1]) for l in xs)
    STAT[w] = f'{len(xs)} events · {sum(t) // max(len(t), 1)} s a call on average (longest {max(t, default=0)} s) · {sum(k) // max(len(k), 1)} output tokens a call · {bad} with faults left'
def card(e, d, k, t):
    if not t: return '<div class="c none">missing</div>'
    a, b = NAMES[k - 1]; n = lambda x: html.escape(x.replace('{A}', a).replace('{B}', b))
    return f'<div class="c"><h3>{n(t["title"])}</h3><p>{n(t["text"])}</p></div>'
def event(i):
    d = D[i]; E = {w: load(w, i) for w, _ in W}; rows = []
    for k in range(1, len(d['tellings']) + 1):
        f = d['tellings'][k - 1]
        rows.append(f'<p class="m">Telling {k}: {f["tone"]} · {html.escape(P[f["place"]]["name"])}</p><div class="g">' + ''.join(card(E[w], d, k, E[w]['tellings'][k - 1] if E[w] else None) for w, _ in W) + '</div>')
    return (f'<section><h2>{"★" * d["star"]} <span>{html.escape(d.get("trigger") and "When " + d["trigger"] or "Any week")}</span></h2>'
            f'<p class="fx">{"Good" if d["side"] == "good" else "Bad"}: {html.escape(chip(E["m"] or {}, d))}</p>{rows[0]}' +
            (f'<details><summary>Its other {len(rows) - 1} tellings</summary>{"".join(rows[1:])}</details>' if len(rows) > 1 else '') + '</section>')
TITLE = 'Event writers compared'
page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>{TITLE}</title>
<meta name="claude:search" content="The same fifteen events for a fantasy mercenary-company game written by three writers side by side: Opus at medium effort, Opus at low effort and Sonnet at medium effort, with their speed.">
<link href="https://fonts.googleapis.com/css2?family=Grenze:wght@600&family=Alegreya+Sans:wght@400;700&display=swap" rel="stylesheet"><style>
:root{{color-scheme:light dark;--bg:light-dark(#f3f1f4,#17131b);--ink:light-dark(#1d1722,#efe9f2);--dim:light-dark(#5f5568,#ab9fb5);--p:light-dark(#fff,#231d29);--a:light-dark(#9c2f5b,#f08bb0);--band:light-dark(#2c1f36,#0f0b13)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 "Alegreya Sans",system-ui,sans-serif;overflow-x:clip}}
header{{background:var(--band);color:#f4edf7;padding:28px max(4vw,16px)}}main{{padding:8px max(4vw,16px) 64px;max-width:1400px;margin:auto}}
h1,h2,h3{{font-family:Grenze,Georgia,serif;font-weight:600;line-height:1.15;margin:0}}h1{{font-size:clamp(34px,5vw,48px)}}h2{{font-size:26px;color:var(--a)}}h2 span{{color:var(--ink);font-size:22px}}h3{{font-size:21px}}
header p,header li{{max-width:80ch}}header ul{{margin:10px 0 0;padding-left:20px}}section{{margin:40px 0}}.fx{{margin:4px 0 8px;color:var(--dim)}}.m{{color:var(--dim);font-size:15px;margin:14px 0 6px}}
.g,.k{{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}}.k{{position:sticky;top:0;background:var(--bg);padding:10px 0;z-index:1;font-weight:700;color:var(--a);border-bottom:1px solid var(--dim)}}
.c{{background:var(--p);border-radius:8px;padding:12px 16px}}.c p{{margin:6px 0 0}}.none{{color:var(--dim)}}
@media (max-width:760px){{.g,.k{{grid-template-columns:1fr}}.k{{display:none}}.c:nth-child(1)::before{{content:"Opus medium"}}.c:nth-child(2)::before{{content:"Opus low"}}.c:nth-child(3)::before{{content:"Sonnet medium"}}.c::before{{color:var(--a);font-size:14px;font-weight:700}}}}
details{{margin-top:6px}}summary{{cursor:pointer;padding:8px 0;color:var(--a)}}summary:focus-visible{{outline:3px solid var(--a)}}</style></head><body>
<header><h1>{TITLE}</h1><p>The 15 events of pilots 2 and 3, written again by three writers under the same brief, one event a call, all at once, each checked by the same Opus reader. The first telling of each event is shown; open the fold for the rest. The names are samples.</p>
<ul>{"".join(f"<li><b>{n}:</b> {STAT[w]}</li>" for w, n in W)}</ul></header><main>
<div class="k">{"".join(f"<div>{n}</div>" for _, n in W)}</div>
{"".join(event(i) for i in IDS)}</main></body></html>'''
open(out + '/index.html', 'w').write(page); print(len(page), {w: sum(bool(load(w, i)) for i in IDS) for w, _ in W})

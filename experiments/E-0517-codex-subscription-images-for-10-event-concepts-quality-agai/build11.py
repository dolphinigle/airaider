# E-0517: tab 11 of the events page: the 10 Codex pictures (with their concept and Haiku's read) beside 5 API pictures from E-0514.
# Usage: python3 build11.py BASE.html OUT.html HAIKU_DIR IMG_OUT_DIR
import json, glob, re, html, sys, os
from PIL import Image
E = html.escape
base, out, hdir, imgdir = sys.argv[1:5]
ev = {json.loads(l)['id']: json.loads(l) for p in glob.glob('../E-0516*/list/p*.jsonl') for l in open(p, encoding='utf-8')}
def haiku(k):
    t = open(f'{hdir}/{k}.haiku.json').read(); m = re.search(r'\{.*\}', t, re.S)
    return json.loads(m.group(0))
IDS = ['BU-118', 'MT-021', 'FA-030', 'PR-085', 'CO-038', 'UK-010', 'QU-078', 'GI-188', 'NE-056', 'PR-006']
API = ['r4-dog', 'r4-duet', 'r4-venison', 'r5-purse', 'r5-swordmaster']
sc = lambda d: f'fits the scene {d["matches_scene"]}/10 · style {d["style"]}/10 · overall {d["overall_quality"]}/10'
h = ['<section id="s-codex" hidden><h1>Ten pictures from the ChatGPT subscription (Codex)</h1>',
     '<p class="lede">Your ask: “ok i want u to try generating like 10 with codex free image generation from subscription and see if the quality is ok”</p>',
     '<p class="note">Ten concepts from tab 10 (3 slice of life, 4 middle, 3 hot; one take each, its genders picked by the cast), drawn through the Codex CLI’s built-in image tool on the ChatGPT plan with the same prompt format and style reference as the API pictures on tabs 6-7. Each came back 1536×1024 in 50-74 seconds. Haiku read each one blind against its scene, and five API pictures the same way: <b>Codex 7.8 / 8.1 / 8.0</b> (fits the scene / style / overall), <b>API 7.8 / 8.2 / 8.0</b>. Haiku’s notes are under each.</p><div class="cg">']
for k in IDS:
    e, d = ev[k], haiku(f'codex-{k}')
    Image.open(f'raw/{k}.png').convert('RGB').save(f'{imgdir}/{k}.jpg', quality=86)
    h.append(f'<figure><img src="e517/{k}.jpg" loading="lazy" alt=""><figcaption><b>{E(e["title"])}</b> <span class="st">{"★"*e["star"]}</span> · {E(e["family"])} · picture: {e["picture"]}<br><small>{E(sc(d))}</small><br><small><i>{E(d["one_line"])}</i></small><br><small>Misses: {E(d["scene_misses"])}</small></figcaption></figure>')
h.append('</div><h3>For comparison: five API pictures (gpt-image at medium, tabs 6-7)</h3><div class="cg">')
for k in API:
    d = haiku(f'api-{k}')
    h.append(f'<figure><img src="img/{k}.jpg" loading="lazy" alt=""><figcaption><small>{E(sc(d))}</small><br><small><i>{E(d["one_line"])}</i></small></figcaption></figure>')
h.append('</div></section>')
CSS = '<style>#s-codex .cg{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:18px;margin:14px 0}#s-codex figure{margin:0;border:1px solid var(--line);border-radius:10px;overflow:hidden}#s-codex img{width:100%;display:block}#s-codex figcaption{padding:8px 12px 12px;font-size:14px}#s-codex .st{color:#e8c25a}#s-codex small{color:var(--mut)}</style>'
s = open(base, encoding='utf-8').read()
OLD = "['frame','list','hot','samples','mocks2','mocks','rarity','value','draft'].includes(x)?x:'concepts'"
assert OLD in s and 's-codex' not in s
s = s.replace('<nav><a href="#concepts"', '<nav><a href="#codex" id="t-codex">11 · Codex pictures</a><a href="#concepts"', 1)
s = s.replace(OLD, "['concepts','frame','list','hot','samples','mocks2','mocks','rarity','value','draft'].includes(x)?x:'codex'")
s = s.replace("for(const k of ['concepts',", "for(const k of ['codex','concepts',", 1)
s = s.replace('<section id="s-concepts" hidden>', ''.join(h) + '<section id="s-concepts" hidden>', 1)
s = s.replace('</style><script>new MutationObserver', '</style>' + CSS + '<script>new MutationObserver', 1)
assert "x:'codex'" in s
open(out, 'w', encoding='utf-8').write(s); print('ok', len(s))

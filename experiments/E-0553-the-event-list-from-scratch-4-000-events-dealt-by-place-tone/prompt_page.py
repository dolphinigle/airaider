"""The trial pictures with the exact prompts they were drawn from: python3 prompt_page.py OUTDIR"""
import html, os, re, sys
from PIL import Image
import art_lean as A
out = sys.argv[1]; os.makedirs(out + '/img', exist_ok=True); h = html.escape; head = open('art_page3.html').read(); head = head[:head.index('<header>')]
NOW = 'Draw only adults between twenty and sixty years old, in the background too, with grown-up faces.'; THEN = 'Draw only adults, in the background too, with grown-up faces and adult builds.'
def prompt(i):  # as sent (checked against the worker logs, 2026-12-23)
    t = open(f'prompts/{i}.txt').read().strip()
    if i == 'am-e2223-1': t = t.replace(' Anybody else near them is a man.', '')
    if i[:3] == 'al-' and i not in ('al-e4414-1', 'al-e0020-2'): t = t.replace(NOW, THEN)
    return t
FIXED = [A.AP.FRAME.strip(), A.AP.STYLE.strip(), NOW, THEN, 'Everyone is drawn as appealingly as the heroes of a popular fantasy gacha game, dressed for who they are, the work and the weather, and every face shows what that person feels right now.']
def show(t):
    t = h(t)
    for f in FIXED: t = t.replace(h(f), '<span class="fix">' + h(f) + '</span>')
    return ''.join(f'<p>{p}</p>' for p in t.split('\n\n')).replace('\n', '<br>')
def card(i):
    im = Image.open(f'raw/pics/{i}.png').convert('RGB'); im.thumbnail((1200, 800)); im.save(f'{out}/img/{i}.webp', quality=82); t = prompt(i); n = re.search(r'The event: "(.+?)"\.', t)[1]
    return f'<article><a href="img/{i}.webp"><img src="img/{i}.webp" alt="{h(n)}" loading="lazy"></a><div class="pr"><h3>{h(n)}</h3>{show(t)}</div></article>'
MIX = 'e0388-3 e3139-1 e3755-1 e1293-1'.split()  # drawn again with several animals to pick from (point 2104)
NEW = 'e1205-3 e4005-2 e3703-1 e0407-1 e4848-1 e4463-2 e0440-2'.split()
S = [('The seven new ones', ['av-' + x for x in NEW]), ('The thirteen you have seen', ['av-' + x for x in open('raw/av-ids.txt').read().split() if x not in NEW]), ('Four drawn again, with different animals behind', ['aq-' + x for x in MIX]), ('The other six of the ten', ['ap-' + x for x in open('raw/ap-ids.txt').read().split() if x not in MIX]), ('The four before', ['ap-' + x for x in MIX]), ('Seven rewritten stories', ['rw-e0407-4'] + ['rw-' + x for x in open('raw/rw-ids.txt').read().split()]), ('The ten before, and the butcher', ['am-' + x for x in open('raw/am-new.txt').read().split()] + ['am-e1567-1']), ('The first eight short ones', ['al-' + x for x in open('raw/al-new.txt').read().split()]), ('Four from the first page, with many instructions', ['ar-e2078-2', 'ar-e0697-2', 'ar-e3964-3', 'ar-n0534-1'])]
sec = lambda a, L: f'<section><h2>{a}</h2>{"".join(map(card, L))}</section>'
body = sec(*S[0]) + sec(*S[1]) + '<details><summary>Earlier pictures</summary>' + ''.join(sec(*x) for x in S[2:]) + '</details>'
open(out + '/index.html', 'w').write(head.replace('</style>', '''article{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr));gap:14px 28px;padding:24px 0;border-top:1px solid var(--line);align-items:start}article h3{margin:0 0 8px}.pr p{font-size:17px;margin:0 0 9px}.fix{color:var(--soft)}summary{cursor:pointer;font-size:20px;padding:20px 0;border-top:1px solid var(--line)}.plan p{white-space:pre-wrap;overflow-wrap:anywhere}
</style>''') + f'''<header><h1>The pictures and their prompts</h1><p>Each prompt is exactly what the image model got. The grey text is the same in every picture. The rest comes from the story and from the AI that plans the pictures.</p></header>{body}
<section class="plan"><h2>What the planning AI is told</h2><p>This is the newest version. The AI hands out the characters itself, by the approved shares.</p><p>{h(A.RULES.replace("The stories:", "").strip())}</p></section></body></html>''')

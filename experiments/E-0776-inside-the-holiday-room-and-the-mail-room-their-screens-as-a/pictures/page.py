"""The designer's page of names and pictures, straight from the rows: python3 pictures/page.py -> raw/play/plan/index.html (its sample pictures s-*.webp lie beside it)"""
import html, os, re; H = os.path.dirname(os.path.abspath(__file__)); O = H+'/../raw/play/plan/'; e = html.escape; T = lambda f: open(f'{H}/{f}').read()
N = {}; b = None
for l in T('names.txt').split('\n'):
    if l.startswith('= '): b = l[2:].split(' >')[0]
    elif re.match(r'\d ', l): t, r = l[0], l[2:].split(' | '); N.setdefault(b, []).append((t, *r))
def rows(f):
    R = {}; b = None
    for l in T(f).split('\n'):
        if l.startswith('= '): b = l[2:]
        elif re.match(r'\d \|', l): c = l.split(' | '); R[b, c[0]] = (c[1], [re.sub(r' \([A-Z]+[ smhw^]*\)$', '', x) for x in c[2].split(' ; ')])
    return R
UP, DN = rows('layouts.txt'), rows('layouts-below.txt'); S = [l.split(' | ') for l in T('small.txt').split('\n') if l and l[0] != '#']; K = lambda k: [r for r in S if r[0] == k]; ROM = ' I II III IV V VI'.split(' ')
def cell(w, r): sp, big = r; return f'<div><h4>{w}</h4><p>{e(sp)}.</p><p><b>{e(big[0])}.</b> {e(big[1])}.</p></div>'
def house(b, about, note):
    t = ''.join(f'<article class="t{i}"><header><i>{ROM[int(i)]}</i><h3>{e(n)}</h3></header><div class="two">{cell("Above ground", UP[b, i])}{cell("Underground", DN[b, i])}</div></article>' for i, n, _ in N[b][:4])
    l = ''.join(f'<li><b>{ROM[int(i)]} {e(n)}.</b> {e(c)}</li>' for i, n, c in N[b][4:])
    return f'<section class="house"><h2>{b}</h2><p class="lead">{about}</p><p class="names">{" · ".join(e(n) for _, n, _ in N[b])}</p>{t}<p class="later">Tiers 5 and 6 come after Early Access, like every building’s; names and looks only:</p><ul>{l}</ul>{note}</section>'
im = lambda n, a, c='': f'<img src="{n}.webp" alt="{a}" class="{c}" loading="lazy">'
def kind(h, why, new, sam, cap): return f'<section class="kind"><div><h3>{h}</h3><p>{why}</p><ul>{new}</ul></div><figure><div class="s">{sam}</div><figcaption>{cap}</figcaption></figure></section>'
li = lambda t, d: f'<li><b>{t}:</b> {e(d)}</li>'; cap1 = lambda s: s[0].lower()+s[1:]
ic = {'mail-room': 'Mail Room’s sign', 'retire': 'Retire', 'rehire': 'Rehire', 'cut-contact': 'Cut contact'}; nm = {'holiday': 'Holiday Room', 'mail': 'Mail Room', 'first-vacation': 'The first vacation', 'old-friends': 'Old friends'}
h = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Two new buildings: names and pictures</title><meta name="claude:search" content="A proposal page for the fantasy fort game Fort Misfits: the names of the Holiday Room and the Mail Room at every tier, what each of their sixteen rooms looks like above and under the ground, and the icons, carved strips, woodcuts, goal drawings and decorations to be drawn for them, beside accepted samples of each style."><meta name="viewport" content="width=device-width,initial-scale=1"><style>
@font-face{{font-family:Spectral;src:url(spectral.woff2)}}:root{{color-scheme:light}}*{{box-sizing:border-box;min-width:0;margin:0}}body{{background:#fbf7ee;color:#2a2119;font:18px/1.5 Spectral,Georgia,serif;overflow-x:clip}}
.top{{background:#1f6f78;color:#fff;padding:36px 16px}}.top>*,main{{max-width:1120px;margin:0 auto}}h1{{font-size:clamp(30px,5vw,46px);line-height:1.1;font-weight:900}}.top p{{max-width:68ch;margin-top:12px}}.top ol{{margin-top:12px;padding-left:24px;max-width:68ch}}main{{padding:0 16px 60px;display:block;max-width:1152px}}
h2{{font-size:32px;line-height:1.15;margin:44px 0 6px}}h3{{font-size:20px;line-height:1.25}}h4{{font-size:14px;color:#6a5a48;font-weight:700}}.lead{{max-width:70ch}}.names{{font-weight:700;margin:10px 0 18px;color:#1f6f78}}
article{{background:#fff;border:1px solid #dccfb8;margin:12px 0;border-radius:4px;overflow:hidden}}article header{{display:flex;gap:12px;align-items:center;padding:8px 16px;color:#fff;background:var(--c)}}article header i{{font-style:normal;font-weight:900;font-size:18px;min-width:26px}}.t1{{--c:#7a5230}}.t2{{--c:#3f7037}}.t3{{--c:#2f5d94}}.t4{{--c:#70418f}}
.two{{display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:14px 16px 16px}}.two p{{margin-top:4px}}.later{{margin-top:16px}}ul{{padding-left:20px;margin:6px 0}}li{{margin:6px 0}}.note{{background:#fdeecb;padding:12px 16px;border-radius:4px;margin-top:14px}}
.kind{{display:grid;grid-template-columns:1fr 1fr;gap:28px;padding:22px 0;border-top:1px solid #dccfb8;align-items:start}}figure .s{{display:flex;flex-wrap:wrap;gap:10px;align-items:center}}figure img{{height:auto;max-width:100%}}img.r{{width:calc(50% - 5px)}}img.q{{width:calc(25% - 8px)}}img.w{{width:calc(50% - 5px)}}img.g{{width:calc(33% - 8px)}}img.i{{width:72px}}img.d{{width:110px}}figcaption{{font-size:14px;color:#6a5a48;margin-top:8px}}
@media(max-width:760px){{.two,.kind{{grid-template-columns:1fr;gap:14px}}}}
</style></head><body><div class="top"><h1>Two new buildings: names and pictures</h1><p>Nothing here is drawn yet. The pictures wait for Codex, from 6 January. Each will be drawn with the same prompt, method and checks as the pictures already in the game.</p><p><b>What I need from you:</b></p><ol><li>The names. Once you agree, folder 2 can write the 12 tier-up events.</li><li>The rooms and small pictures: tell me what to change.</li></ol></div><main>
{house('Holiday Room', 'People without a job rest here. One more place at every tier up to V, so five at most. Tier VI instead makes idle mercs who are not on vacation use 25% less.', '<p class="note"><b>Thralls Welcome,</b> the upgrade of tier 2, is seen in the room as the two low straw beds with blue blankets.</p>')}
{house('Mail Room', 'Retired mercs send their letters here. It keeps 10, 20, 30, then 100 of them.', '<p class="note">Its tiers are its only upgrades. Nobody works in either building, so neither has a gold level.</p>')}
<h2>The other pictures</h2><p class="lead">On the left what will be drawn, on the right finished ones whose style it follows.</p>
{kind('16 rooms', 'The rooms above: four tiers each, above ground and underground.', '<li>The Restful Holiday Room has a terrace, so it also gets a winter picture.</li>', im('s-common-room-t1', 'Common Room', 'r')+im('s-contracts-office-t2', 'Busy Contracts Office', 'r')+im('s-common-room-t3', 'Lively Common Room', 'r')+im('s-inn-t4', 'Inn', 'r')+im('s-library-t2-below', 'Quiet Reading Room, underground', 'r')+im('s-bathhouse-t4-below', 'Bathhouse, underground', 'r'), 'Finished rooms of other buildings')}
{kind('8 pictures for the upgrade screen', 'Each tier as a small open box, its walls in the tier’s color.', '<li>The same rooms as above ground, one sheet a building.</li>', ''.join(im(f's-tier{t}', f'Hostel, tier {t}', 'q') for t in '1234'), 'The Hostel’s four')}
{kind('4 icons', 'The hammock we already have stays the sign of vacation, on people and on the Holiday Room’s sign.', ''.join(li(ic[r[1]], r[3]) for r in K('icon')), ''.join(im('s-ic-'+k, a, 'i') for k, a in (('inn', 'Hostel sign'), ('market', 'Market sign'), ('rest', 'Hammock'), ('idle', 'Idle'), ('dismiss', 'Dismiss'), ('holiday', 'Holiday Room sign'))), 'Finished icons; the last one is the Holiday Room’s sign, already good')}
{kind('2 carved strips', 'Beside the picture on each building’s page, in the colors of all six tiers.', ''.join(li(nm[r[1]], r[3]) for r in K('strip')), im('s-strip', 'Common Room strip'), 'The Common Room’s')}
{kind('4 faint woodcuts', 'Behind the facts on each building’s page, in two corners.', ''.join(li(nm[r[1]], f'{r[3]} {r[4]}') for r in K('wood')), im('s-wood-tl', 'Hostel woodcut, upper left', 'w')+im('s-wood-br', 'Hostel woodcut, lower right', 'w'), 'The Hostel’s, at full strength')}
{kind('2 goal drawings', 'On the goal’s card.', ''.join(li(nm[r[1]], r[3]) for r in K('goal')), ''.join(im('s-goal-'+k, 'Goal drawing', 'g') for k in ('m1', 'c2', 'b1')), 'Three finished ones')}
{kind('2 decorations', 'Won by the two goals; as many copies as you like, in rooms and in front of walls.', ''.join(li(r[4], f'{r[3]} In the game {r[5]}.') for r in K('deco')), im('s-deco-orange-tree', 'Orange Tree', 'd')+im('s-deco-songbird-tree', 'Songbird Tree', 'd'), 'Orange Tree and Songbird Tree')}
</main></body></html>'''
open(O+'index.html', 'w').write(h); print(len(h), len(re.findall('<img', h)), 'pictures', [m for m in re.findall(r'src="([^"]+)"', h) if not os.path.exists(O+m)] or 'all there')

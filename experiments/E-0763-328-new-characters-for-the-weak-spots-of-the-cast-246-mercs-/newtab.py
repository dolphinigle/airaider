"""The tab "New characters" of the page of E-0762 (its page.py calls tab()): the concept table, one card a person."""
import collections, glob, html, json, os, re
ME = os.path.dirname(os.path.abspath(__file__)); esc = html.escape
BODY = {'bara': 'Muscular (bara)', 'musclegut': 'Beefy', 'bear': 'Burly'}
CSS = '''.pick{display:flex;flex-wrap:wrap;gap:12px 20px;margin:18px 0 0}.pick label{font-weight:700}.pick select{display:block;font:16px "Alegreya Sans",system-ui,sans-serif;min-height:44px;min-width:190px;padding:0 10px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink)}
.n{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:0 34px}.n article{padding:16px 0;border-bottom:1px solid var(--line)}.n h3{font-size:20px}.n p{margin:5px 0 0}.n .for{color:var(--hot);font-weight:700}.n .d{color:var(--dim);font-size:15px}.n .d b{color:var(--ink)}
.sw{display:inline-flex;vertical-align:-2px;margin-left:8px}.sw i{width:20px;height:14px;border:1px solid var(--line)}.sum td,.sum th{text-align:right;width:auto!important;padding:6px 10px 6px 0}.sum td:first-child,.sum th:first-child{text-align:left}.scroll{overflow-x:auto}
.f{list-style:none;margin:6px 0 0;padding:0;color:var(--dim);font-size:15px}.f b{color:var(--ink)}
.p{display:grid;gap:44px;margin-top:22px}.p article{max-width:1000px}.p img{width:100%}.p h2{border:0;padding:0;margin:12px 0 0}.p .for{color:var(--hot);font-weight:700;margin:4px 0 0}.p p{margin:4px 0 0;max-width:68ch}.p .d{color:var(--dim)}'''
JS = '''<script>{const q=s=>[...document.querySelectorAll(s)],a=document.getElementById('who'),b=document.getElementById('kind');const go=()=>{let n=0;for(const s of q('#new section[data-t]')){let k=0;for(const c of s.querySelectorAll('article')){c.hidden=!!(b.value&&c.dataset.k!==b.value);k+=!c.hidden}s.hidden=!!(a.value&&s.dataset.t!==a.value)||!k;if(!s.hidden)n+=k}document.getElementById('cnt').textContent=n+' people'};a.onchange=b.onchange=go;go()}</script>'''
def pilot():
    """20 of the finished splashes by chance, none seen before: the pictures stand beside the page as p/ID.webp"""
    import random, shutil; from PIL import Image
    seen = {l.strip().replace('~', '/') for l in open(ME + '/raw/draw-first.txt')} | set(json.load(open(ME + '/pilot/splash.json'))); OUT = glob.glob(ME + '/../E-0762-*')[0] + '/raw/page/p'; shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
    A = {f'{os.path.basename(f)[:-5]}/{i}': x for f in sorted(glob.glob(ME + '/rows/*-*.json')) for i, x in json.load(open(f)).items()}; have = [i for i in A if i not in seen and os.path.exists(f"{ME}/raw/pics/{i.replace('/', '~')}.png")]
    pick = random.Random(4046).sample(have, 20); o = ''; up = lambda s: s[:1].upper() + s[1:]
    for i in pick:
        t, k = i.split('/'); r = A[i]; x, l = (json.load(open(f'{ME}/{d}/{t}.json'))[k] for d in ('concepts', 'tables')); n = i.replace('/', '-'); Image.open(f"{ME}/raw/pics/{i.replace('/', '~')}.png").convert('RGB').save(f'{OUT}/{n}.webp', quality=88)
        o += f'<article><img src="p/{n}.webp" loading="lazy" alt="Splash and four faces of the {esc(r["name"])}" width="1254" height="1254"><h2>{esc(r["name"])}</h2><p class="for">{"Thrall, " if "before" in l else "Merc, "}{esc(l["for"])}; {BODY.get(l["body"], up(l["body"])).lower()} body</p><p>{esc(r["twist"])}</p><p class="d">{esc(re.sub("^Dynamic action shot: ", "", x["pose"]).rstrip("."))}. {esc(x["place"].rstrip("."))}.</p></article>'
    print('by chance:', *pick)
    return f'<div id="pilot" role="tabpanel" aria-labelledby="t-pilot"><p class="lead">All {len(A)} new characters are drawn. These are 20 of them by chance: the splash with its four faces (neutral, happy, angry, shocked). The magenta is cut away in the game.</p><div class="p">{o}</div></div>'
JS2 = JS.replace("'who'", "'iwho'").replace("'kind'", "'ikind'").replace("'cnt'", "'icnt'").replace('#new ', '#ideas ')
def ideas(title, race):
    """the tab "Picture ideas": what each splash and its four faces will show, before anything is drawn"""
    names = {f'{r}-{g}': f'{race[r]} {"men" if g == "man" else "women"}' for g in ('man', 'woman') for r in race}; PI = json.load(open(ME + '/pilot/splash.json')); up = lambda s: s[:1].upper() + s[1:]; o = ''; n = 0
    for t, nm in names.items():
        R, S = (json.load(open(f'{ME}/{d}/{t}.json')) for d in ('rows', 'concepts')); o += f'<section data-t="{t}"><h2>{nm}</h2><div class="n">'
        for i, x in S.items():
            r = R[i]; n += 1; k = r['kind']; F = ''.join(f'<li><b>{a}:</b> {esc(f)}</li>' for a, f in zip(('Neutral', 'Happy', 'Angry', 'Shocked'), x['faces']))
            o += f'<article data-k="{k}"><h3>{esc(r["name"])}</h3><p class="for">{esc(up(r.get("disposition") or r["archetypeFamily"]))}{" · drawn in the pilot" if f"{t}/{i}" in PI else ""}</p><p class="d">{esc(r["twist"])}</p><p><b>Picture:</b> {esc(x["pose"].rstrip("."))}. {esc(x["place"].rstrip("."))}.</p><ul class="f">{F}</ul></article>'
        o += '</div></section>'
    opt = ''.join(f'<option value="{t}">{nm}</option>' for t, nm in names.items())
    return f'<div id="ideas" role="tabpanel" aria-labelledby="t-ideas" hidden><p class="lead">What the splash of each new character will show, and the four faces beside it. In red stands the personality. You accepted these; they are drawn, and 20 of them are in the tab "New splashes".</p><div class="pick"><label>People<select id="iwho"><option value="">All</option>{opt}</select></label><label>Mercs or thralls<select id="ikind"><option value="">Both</option><option value="merc">Mercs</option><option value="thrall">Thralls</option></select></label></div><p class="lead" id="icnt" aria-live="polite"></p>{o}</div>'
STYLE = r'(northern|western|eastern|southern|elven|orcish|orc|catfolk|wolfkin|dragonkin)(?: (?:dress|clothes|style))?'
def plain(look, wear):
    """the short codes at the end of a human's look (body hair, style of dress) in plain words"""
    p = [x.strip() for x in look.split(';')]
    if len(p) > 1 and (m := re.fullmatch(STYLE, p[-1])): p.pop(); wear += f' ({m[1]} style)'
    if len(p) > 1 and p[-1] in ('none', 'light', 'standard'): p[-1] = {'none': 'no', 'light': 'light', 'standard': 'normal'}[p[-1]] + ' body hair'
    return '; '.join(p), wear
def tab(title, race, groups):
    """title(group) and race names from page.py; the grades say how the group stands with the new one"""
    import sys; sys.path.insert(0, ME); import plan
    gr = json.load(open(ME + '/grades.json')); T = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(ME + '/tables/*.json') if 'review' not in f}; P = json.load(open(ME + '/places.json')); base = lambda g: {'thrall-melee-natural-or-beast': 'thrall-natural-weapons'}.get(g, g); PL = {p['group'].split('/')[0] + '/' + base(p['group'].split('/')[1]): p['group'] for p in P}
    names = {f'{r}-{g}': f'{race[r]} {"men" if g == "man" else "women"}' for g in ('man', 'woman') for r in race}; o = ''; N = 0; pc = lambda x: round(100 * x)
    for t, nm in names.items():
        o += f'<section data-t="{t}"><h2>{nm}</h2><div class="n">'
        for i, x in T[t].items():
            N += 1; k = 'thrall' if 'before' in x else 'merc'; g = PL[t + '/' + i.rsplit('-', 1)[0]]; v = gr[f'{t}/{i}']; sw = ''.join(f'<i style="background:{h}"></i>' for h in re.findall(r'#[0-9a-fA-F]{6}', x['colours'])); fam, _, wear = x['clothing'].partition(':'); up = lambda s: s[:1].upper() + s[1:]; look, wear = plain(x['look'], wear.strip())
            o += (f'<article data-k="{k}"><h3>{esc(re.sub("^[^:]*: ", "", title(g)))}{", thrall" if k == "thrall" else ""}</h3><p class="for">{esc(up(x["for"]))}</p><p>{esc(x["who"])}</p><p class="d"><b>{BODY.get(x["body"], up(x["body"]))}.</b> {esc(up(look))}</p><p class="d"><b>Face:</b> {esc(x["face"])}</p><p class="d"><b>Wears:</b> {esc(wear)}<span class="sw" aria-hidden="true">{sw}</span></p><p class="d"><b>{"Fights with" if k == "thrall" else "Carries"}:</b> {esc(x["variant"])}</p>'
                  + (f'<p class="d"><b>Before:</b> {esc(x["before"])}</p><p class="d"><b>Held by:</b> {esc(re.sub("^[a-z ]+: ", "", x["restraint"]) if ":" in x["restraint"] else "nothing" if x["restraint"].startswith("none") else x["restraint"])}</p>' if k == 'thrall' else '') + f'<p class="d"><b>Nobody suits:</b> {pc(v["before"])}% of personalities now, {pc(v["after"])}% with this person</p></article>')
        o += '</div></section>'
    s = ''
    for gen, w in (('man', 'Men'), ('woman', 'Women')):
        B = list(plan.SH[gen]); C = {t: collections.Counter(x['body'] for x in T[t].values()) for t in names if t.endswith('-' + gen)}; tot = sum(C.values(), collections.Counter()); n = sum(tot.values())
        s += f'<div class="scroll"><table class="sum"><thead><tr><th>{w}</th>' + ''.join(f'<th>{BODY.get(b, b.capitalize()).split(" ")[0]}</th>' for b in B) + '</tr></thead><tbody>' + ''.join(f'<tr><td>{names[t][:names[t].rindex(" ")]}</td>' + ''.join(f'<td>{c[b] or "·"}</td>' for b in B) + '</tr>' for t, c in C.items()) + '<tr><td><b>New, in 100</b></td>' + ''.join(f'<td><b>{100 * tot[b] / n:.0f}</b></td>' for b in B) + '</tr><tr><td>Your locked share</td>' + ''.join(f'<td>{plan.SH[gen][b]:g}</td>' for b in B) + '</tr></tbody></table></div>'
    q = lambda f, th: [v['said'][0] == v['for'] for i, v in json.load(open(f'{ME}/{f}.json')).items() if ('/thrall-' in i) == th]; B = [z for p in (('blind-look', True), ('blind-look', False), ('blind-old-look', True)) for z in (sum(q(*p)), len(q(*p)))]
    A = {k: [v for i, v in gr.items() if ('/thrall-' in i) == (k == 'thrall')] for k in ('merc', 'thrall')}; m = lambda k, f: pc(sum(v[f] for v in A[k]) / len(A[k]))
    return (f'<p class="lead">{len(A["merc"])} new mercs and {len(A["thrall"])} new thralls, one for each of the groups where the most personalities have no picture that suits them. In red stands the personality the person is made for. With all of them, the personalities nobody suits go from {m("merc", "before")}% to {m("merc", "after")}% in these merc groups and from {m("thrall", "before")}% to {m("thrall", "after")}% in these thrall groups.</p><p class="lead">Checked: a reader who saw only face and clothes, and no label, named the right personality first for {B[0]} of {B[1]} new thralls and {B[2]} of {B[3]} new mercs. For the thralls already drawn it was {B[4]} of {B[5]}.</p>'
            f'<div class="pick"><label>People<select id="who"><option value="">All</option>' + ''.join(f'<option value="{t}">{nm}</option>' for t, nm in names.items()) + '</select></label><label>Mercs or thralls<select id="kind"><option value="">Both</option><option value="merc">Mercs</option><option value="thrall">Thralls</option></select></label></div><p class="lead" id="cnt" aria-live="polite"></p>' + o + f'<section><h2>Bodies of the new people</h2>{s}</section>')

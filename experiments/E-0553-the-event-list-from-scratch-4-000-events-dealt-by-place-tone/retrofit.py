# E-0553, D-1103 point 3979: python3 retrofit.py [page SEED] -> which passed events change (table/conditions/retrofit.json), the balance before and after, and the page raw/rewards/index.html ("Event reward distribution")
import base64, html, io, json, os, random, re, sys, collections
import swap as S, swap2 as X, swap3 as Y
T, E = X.T, S.E; Z = collections.Counter; h = html.escape; ST = range(1, 6)
SECOND = {'e5901': 'Morale up', 'e6302': 'Morale up', 'e6435': 'Morale up', 'e6525': 'Morale up', 'e6285': 'XP'}; DOWN = ['e6007', 'e6088', 'e6232', 'e6308', 'e6338']  # friends or lovers alone at 3 stars: a second reward, or down to 2 stars
def names(e): return {(T.GOOD if e['side'] == 'good' else T.BAD).get(T.key(d)) for d in e['does']} - {None}
def allot():  # the passed events in a random order; a reward fills up to its target first, then to 1.6 times it, never over the star's limit
    P = Y.passed(); n = {s: list(T.D['n'][s]) for s in T.D['n']}; c = {s: {r[0]: list(r[1]) for r in T.D[s]} for s in T.WANT}; out = {}; L = sorted(P); random.Random(1).shuffle(L); L.sort(key=lambda i: -sum(P[i]['marks']))
    goods = Z(d['is'] for e in T.R for d in e['does'] if d['t'] == 'good')
    for i, w in SECOND.items(): c['good'][w][2] += 1
    for i in DOWN:
        n['good'][2] -= 1; n['good'][1] += 1
        for x in names(E[i]): c['good'][x][2] -= 1; c['good'][x][1] += 1
    for loose in (1, 1.6):
        for i in L:
            if i in out: continue
            e, r = E[i], P[i]; s, k = e['side'], e['star'] - 1; W = T.WANT[s]; C = c[s]; N = n[s][k]; old = names(e); o = r['to']
            src = [x for x in old if x.startswith('Goods')] or [x for x in old if C[x][k] > N * W[x][k] / 100]; G = [d['is'] for d in e['does'] if d['t'] == 'good']
            if not src or not W[o][k] or o in old or C[o][k] >= min(loose * W[o][k], T.CAP[k]) * N / 100 or C[src[0]][k] <= N * W[src[0]][k] / 100 or any(goods[g] <= 3 for g in G): continue
            for x in old: C[x][k] -= 1
            for g in G: goods[g] -= 1
            C[o][k] += 1; x = r.get('second')
            if x in W and x != o and W[x][k]: C[x][k] += 1
            out[i] = r
    return P, out, c, n, goods
def tables():
    P, out, c, n, goods = allot(); D = {}
    for s in T.WANT:
        D[s] = []
        for r in T.D[s]:
            a = c[s][r[0]]; need = [round(max(T.J[f'{s}|{r[0]}'][i][1], T.FLOOR[i], r[4][i] * n[s][i] / 100)) if r[4][i] else 0 for i in range(5)]
            D[s].append([r[0], [round(100 * r[1][i] / T.D['n'][s][i], 1) for i in range(5)], [round(100 * a[i] / n[s][i], 1) for i in range(5)], r[4], a, need])
    return P, out, D, n, goods
def pic(i):
    from PIL import Image
    m = Image.open(f'/mnt/work/airaider-events/pics/{i}.webp').convert('RGB'); m.thumbnail((720, 480)); b = io.BytesIO(); m.save(b, 'JPEG', quality=78); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
SPARE = {1: dict(A='Ulric', B='Corvin'), 2: dict(A='Minka', B='Tigra'), 3: dict(A='Ulric', B='Minka'), 4: dict(A='Minka', B='Ulric')}  # a picture not drawn yet has no names; 1 men, 2 women, 3 a man and a woman, 4 a woman and a man
def named(i, v, *texts):  # the people's names as the painter read them
    c = next(c for c in E[i]['cards'] if c['v'] == v); N = {}
    try:
        t = re.search(r'The event: "(.*?)"\. (.*)', open(f'/mnt/work/airaider-events/prompts/{i}-{v}.txt').read()).group(2); seen = set()
        def g(m): u = m[1]; r = f'(?P={u})' if u in seen else f'(?P<{u}>[^.,]+?)'; seen.add(u); return r
        m = re.match(re.sub(r'\\\{[^AB{}]*?\\\}', '.+?', re.sub(r'\\\{([AB])\\\}', g, re.escape(c['text']))), t); N = m.groupdict() if m else {}
    except (OSError, AttributeError): pass
    return [re.sub(r'\{(.*?)\}', lambda m: N.get(m[1], SPARE[v].get(m[1], m[1])), x) for x in texts]
def card(i, r, rnd):
    e = E[i]; have = [c['v'] for c in e['cards'] if os.path.exists(f"/mnt/work/airaider-events/pics/{i}-{c['v']}.webp")]; v = rnd.choice(have); c = next(c for c in e['cards'] if c['v'] == v); m = next(x for x in r['stories'] if x['v'] == v); a, b, t = named(i, v, c['text'], m['text'], m['title'])
    more = ''.join('<p><b>%s.</b> %s</p>' % tuple(map(h, named(i, x['v'], x['title'], x['text'])[0:2])) for x in Y.st(r) if x['v'] != v)
    return f'<article><img src="{pic(f"{i}-{v}")}" width="720" height="480" loading="lazy" alt="{h(t)}"><div><p class="tag">{e["star"]}★ {e["side"]} · {h(" and ".join(sorted(names(e))))} → <b>{h(r["to"])}{h(" and " + r["second"]) if r.get("second") in T.WANT[e["side"]] else ""}</b></p><h3>{h(t)}</h3><p>{h(b)}</p><p class="old"><b>Before:</b> {h(a)}</p><details><summary>The other three stories</summary>{more}</details></div></article>'
def page(seed):
    P, out, D, n, goods = tables(); rnd = random.Random(seed); L = []
    for s, k, q in [('good', 1, 4), ('good', 2, 5), ('good', 3, 3), ('good', 4, 2), ('good', 5, 1), ('bad', 1, 3), ('bad', 2, 3), ('bad', 3, 3), ('bad', 4, 1), ('bad', 5, 2)]: A = sorted(i for i in out if E[i]['side'] == s and E[i]['star'] == k); L += rnd.sample(A, min(q, len(A)))
    ch = Z((E[i]['side'], E[i]['star']) for i in out); css = re.search(r'<style>(.*?)</style>', T.H, re.S).group(1)
    def tab(s):
        rows = ''
        for name, now, new, want, a, need in D[s]:
            rows += f'<tr><td class="name">{h(name)}</td>' + ''.join((f'<td class="{"over" if new[i] > T.CAP[i] + .5 else ""}"><span class="was">{now[i]:.0f}%</span> <b>{new[i]:.0f}%</b><small>target {want[i]}%</small><small class="{"short" if need[i] > a[i] else ""}">{f"has {a[i]}, needs {need[i]}" if want[i] else f"has {a[i]}"}</small></td>' if now[i] or new[i] or want[i] else '<td class="zero">–</td>') for i in range(5)) + '</tr>'
        foot = lambda t, f: f'<tr><td class="name"><b>{t}</b></td>' + ''.join(f'<td><b>{f(i)}</b></td>' for i in range(5)) + '</tr>'
        return '<div class="scroll"><table><thead><tr><th class="name">Effect</th>' + ''.join(f'<th>{k}★</th>' for k in ST) + '</tr></thead><tbody>' + rows + foot('Events', lambda i: n[s][i]) + foot('Changed', lambda i: ch[s, i+1]) + foot('Still short of the target', lambda i: sum(max(0, r[5][i] - r[4][i]) for r in D[s])) + '</tbody></table></div>'
    short = sum(max(0, r[5][i] - r[4][i]) for s in D for r in D[s] for i in range(5))
    css += '.was{color:var(--dim);font-size:13px;text-decoration:line-through}td.over b{color:var(--hot)}article{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:12px 28px;padding:24px 0;border-top:1px solid var(--line)}article img{width:100%;height:auto;display:block}h3{font:700 22px/1.2 "Red Hat Display",system-ui,sans-serif;margin:0 0 8px}.tag{color:var(--dim)}.tag b{color:var(--ink)}.old{color:var(--dim)}summary{cursor:pointer;font-weight:600}details p{margin-top:8px}@media(max-width:700px){article{grid-template-columns:minmax(0,1fr)}}'
    body = f'<header><h1>The balance after the retrofit</h1><p>{len(out):,} of the 6,103 random events can bring another reward or penalty with the same picture. All four stories of each passed a strict second reader. Nothing is in the event list yet.</p></header><section><p class="note">In each cell: the share <span class="was">now</span>, the share <b>after</b>, the target, and how many events there are. <b class="short">has 1, needs 9</b> is still short. A pink share is over your limit for one effect: 25% at 1★, 20% at 2★, 15% from 3★ up.</p></section><section><h2>Good events</h2>{tab("good")}</section><section><h2>Bad events</h2>{tab("bad")}</section><section><h2>{len(L)} samples</h2><p class="note">Picked by chance from the events that change.</p>' + ''.join(card(i, out[i], rnd) for i in L) + '</section>'
    H = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Event reward distribution</title><meta name="claude:search" content="The share of each reward and penalty among a game\'s random events at 1 to 5 stars, before and after changing texts, against the target; with random samples of changed stories beside their pictures."><link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@700&family=Red+Hat+Text:wght@400;600&display=swap" rel="stylesheet"><style>' + css + '</style></head><body>' + body + '</body></html>'
    open('raw/rewards/index.html', 'w').write(H); print('page', len(H) // 1024, 'KB', len(L), 'samples; still short', short)
if __name__ == '__main__':
    P, out, D, n, goods = tables(); json.dump({i: {k: r.get(k) for k in ('to', 'second', 'what', 'stories', 'marks', 'try')} for i, r in sorted(out.items())}, open('table/conditions/retrofit.json', 'w'), ensure_ascii=False, indent=0)
    print('passed', len(P), 'changed', len(out), sorted(Z((E[i]['side'], E[i]['star']) for i in out).items()), 'fewest goods', goods.most_common()[-6:])
    for s in D:
        for r in D[s]: print(f'{s:4} {r[0][:30]:30}', ' '.join(f'{r[1][i]:3.0f}>{r[2][i]:3.0f} ({r[3][i]:2})' for i in range(5)), '| short', [max(0, r[5][i] - r[4][i]) for i in range(5)])
        print('     short', [sum(max(0, r[5][i] - r[4][i]) for r in D[s]) for i in range(5)])
    if len(sys.argv) > 1: page(int(sys.argv[2]))

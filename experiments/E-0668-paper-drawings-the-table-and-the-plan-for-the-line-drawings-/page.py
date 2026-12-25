"""The page: the table's tab from table/*.json, the styles and the animals as they were (page.html is the last version)"""
import collections, glob, json, os, random, re
import table as Q
P = '/mnt/work/airaider-splash/pages/paper-table/index.html'; s = open('raw/page-before.html').read()
A = {t: Q.J(f'table/{t}.json') for t in Q.TABLES}; G = {t: Q.groups(t) for t in Q.TABLES[:1]}; K = [x['job'] for x in A['wolfkin-man']]
NAME = {k: re.sub(r'\s*\(.*?(fighting style).*', '', Q.job(G['wolfkin-man'][k])).strip() for k in K}
for k in K:
    if NAME[k] == 'Unorthodox': NAME[k] += f' ({k.split("-")[0]})'
    if k == 'spirit-nature': NAME[k] = 'Nature (spirit)'
RACE = dict(wolfkin='Wolfkin', catkin='Catkin', dragonkin='Dragonkin', elf='Elf', orc='Orc', northerner='Northern', easterner='Eastern', southerner='Southern', westerner='Western')
who = lambda t: f'{RACE[t.split("-")[0]]} {"men" if t.endswith("-man") else "women"}'
D = {who(t): [[x['animal'], x['thing'], x['plants'], x['picture']] for x in R] for t, R in A.items()}
n = sum(map(len, A.values())); C = {t: collections.Counter(x['animal'] for x in R) for t, R in A.items()}
share = ''.join(f'<tr><td><b>{who(t)}</b></td><td>' + ', '.join(f'{a} {v}' for a, v in C[t].most_common()) + '</td></tr>' for t in Q.TABLES)
tab = f'''<div id="v-table"><section class="band"><div class="in"><h1>The table: {n} drawings, one plain sentence each</h1>
<p>One drawing for each race, gender and skill or fighting style. Mercs, thralls and captives share it; the strip beside the portrait tells them apart. 18 are drawn, the first tab.</p>
<h2 style="margin-top:28px">Samples</h2><p>Eighteen at random, one from each race and gender.</p><button id="again" class="btn">Show eighteen others</button>
<table class="stack" style="margin-top:14px"><thead><tr><th>Who</th><th>Job</th><th>The picture</th><th>Plants</th></tr></thead><tbody id="smp"></tbody></table></div></section>
<section class="band sec"><div class="in"><h2>One job, or one race</h2><p>Pick a job to see it in all nine races, or a race to see all its jobs.</p><label for="pick">Show</label><br><select id="pick"></select>
<table class="stack" style="margin-top:14px"><thead><tr><th>Who or job</th><th>Animal</th><th>The picture</th></tr></thead><tbody id="all"></tbody></table></div></section>
<section class="band red"><div class="in"><h2>18 drawn, {n} in the end</h2><div class="nums"><div><b>18</b>drawn: one for each race and gender, two-handed heavy</div><div><b>{n - 18}</b>later, when there are tokens, from this same table</div></div></div></section>
<section class="band"><div class="in"><h2>How often each animal comes</h2><table class="stack"><thead><tr><th>Who</th><th>Animals, out of 45</th></tr></thead><tbody>{share}</tbody></table>
<h2 style="margin-top:36px">How variety was checked</h2><ul><li><b>Counts:</b> every animal is used, none comes from outside the list, and no race has the same animal with the same thing twice.</li><li><b>First read,</b> all nine races side by side, men and women apart: 50 pictures too close to another one. All written again.</li><li><b>Second read:</b> NOTE2 more, now looser likenesses. Written again, and there the table stops.</li></ul></div></section></div>'''.replace('NOTE2', str(sum(len(Q.J(f'table/notes/{g}-2.json')) for g in ('man', 'woman'))))
from PIL import Image
X = 'two-handed-heavy'; d = os.path.dirname(P)
def pic(t):
    x = next(x for x in A[t] if x['job'] == X); Image.open(f'raw/pics/pd-{t}--{X}.png').convert('L').resize((1100, 1100), Image.LANCZOS).save(f'{d}/pd-{t}.jpg', quality=80); note = {'orc-woman': 'The hammer looks like a stone pillar.', 'orc-man': 'Horn and axe handle run into each other.', 'northerner-man': "The bear's muzzle runs into the axe handle.", 'easterner-man': 'Horn and hammer look grown together; five legs show.', 'southerner-man': 'The axe reads more like a tall staff.'}.get(t, '')
    return f"<figure class=sty style='display:block;margin:0'><button aria-label='Enlarge: {who(t)}'><img class=dr loading=lazy src='pd-{t}.jpg' alt='Woodcut for {who(t)}: {x['animal']}'></button><figcaption><b>{who(t)}:</b> {x['animal']}, {x['thing']}{f'<br><span class=n>{note}</span>' if note else ''}</figcaption></figure>"
PG = [('dragonkin-man', 'Azkar'), ('catkin-woman', 'Tala Sugar'), ('westerner-woman', 'Odile'), ('southerner-man', 'Arung Medita'), ('easterner-man', 'Pengyong Zong')]
for t, n in PG: Image.open(f'raw/look/page-pd-{t}--{X}.jpg').save(f'{d}/pd-page-{t}.jpg', quality=86)
five = '<div id="v-five"><section class="band"><div class="in"><h1>The first 18 drawings</h1><p>One for each race and gender, all two-handed heavy. In red: what a check by Haiku found weak. Click a picture to enlarge it.</p><div class="g18">' + ''.join(pic(t) for t in Q.TABLES) + '</div></div></section><section class="band sec"><div class="in"><h2>On real pages</h2><p>Five of them behind the facts, at the strength you picked.</p><div class="g18">' + ''.join(f'<div class=sty style="display:block;margin:0"><button aria-label="Enlarge {n}"><img loading=lazy src="pd-page-{t}.jpg" alt="The page of {n} with the drawing faint behind the facts"></button></div>' for t, n in PG) + '</div></div></section></div>'
b = s.index('<nav>'); st = s.index('<div id="v-styles"'); pl = s.index('<div id="v-plan"'); dl = s.index('<dialog id="big">'); sc = s.index('<script>{\nconst R=')
a0 = s.index('<section class="band sec" id="animals">', pl); a1 = s.index('</section>', a0) + 10
styles = re.sub(r'<div id="v-styles"[^>]*>', '<div id="v-styles" hidden>', s[st:pl].rstrip()); styles = styles.replace('<b>I suggest the woodcut.</b>', '<b>You picked the woodcut.</b>')
m = re.search(r'const A=(\[.*?\]);?\n', s[sc:], re.S); assert m
js = '''<script>{const $=i=>document.getElementById(i),D=__D__,K=__K__,W=Object.keys(D);
const A=__A__;
const td=(...c)=>{const r=document.createElement('tr');c.forEach((x,i)=>{const t=document.createElement('td');if(i)t.textContent=x;else{const b=document.createElement('b');b.textContent=x;t.append(b)}r.append(t)});return r};
const smp=()=>{const j=[...K.keys()].sort(()=>Math.random()-.5);$('smp').replaceChildren(...W.map((w,i)=>{const r=D[w][j[i]];return td(w,K[j[i]],r[3],r[2])}))};smp();$('again').onclick=smp;
const p=$('pick'),g=(l,x)=>{const o=document.createElement('optgroup');o.label=l;x.forEach(([v,t])=>o.append(new Option(t,v)));p.append(o)};g('A job in all races',K.map((k,i)=>['j'+i,k]));g('All jobs of',W.map((w,i)=>['w'+i,w]));
const all=()=>{const i=+p.value.slice(1);$('all').replaceChildren(...(p.value[0]=='j'?W.map(w=>td(w,D[w][i][0],D[w][i][3])):K.map((k,n)=>td(k,D[W[i]][n][0],D[W[i]][n][3]))))};p.onchange=all;p.value='j'+K.findIndex(k=>/Cooking/.test(k));all();
__ANIM__
const go=()=>{const h=['#table','#styles','#animals-list'].includes(location.hash)?location.hash:'#five';[['v-five','#five'],['v-table','#table'],['v-styles','#styles'],['v-plan','#animals-list']].forEach(([i,x])=>$(i).hidden=x!==h);document.querySelectorAll('nav a').forEach(a=>a.hash===h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0)};addEventListener('hashchange',go);go();
const B=$('big');document.querySelectorAll('.sty button').forEach(b=>b.onclick=()=>{B.firstChild.src=b.firstChild.src;B.firstChild.alt=b.firstChild.alt;B.showModal()});B.onclick=()=>B.close();
}</script></body></html>'''
an = [l for l in s[sc:].splitlines() if re.search(r"\$\('a'\)", l)]; print('animal lines', len(an), [l[:160] for l in an])
js = js.replace('__D__', json.dumps(D, ensure_ascii=False, separators=(',', ':'))).replace('__K__', json.dumps([NAME[k] for k in K], ensure_ascii=False)).replace('__A__', m[1]).replace('__ANIM__', '\n'.join(an))
head = s[:b]
if '.btn{' not in head: head = head.replace('dialog{border:0', '.g18{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 20px;margin-top:22px}.g18 .dr{max-width:none}.btn{font:700 17px "Alegreya Sans",sans-serif;padding:10px 18px;min-height:44px;color:var(--ink);background:none;border:1px solid var(--line);border-radius:4px;cursor:pointer}.btn:focus-visible{outline:3px solid var(--red)}nav{flex-wrap:wrap}\ndialog{border:0', 1)
head = re.sub(r'(<meta name="claude:search" content=")[^"]*', r'\1The first 18 drawings, one for each race and gender, and the table of the line drawings printed behind the facts on a unit\'s page: one animal picture for each race, gender and skill or fighting style, with random samples, a job or race picker, animal counts and the variety checks. Also the five drawing styles compared and the approved animals of each race.', head)
open(P, 'w').write(head + '<nav><a href="#five">The 18 drawings</a><a href="#table">The table</a><a href="#styles">Drawing styles</a><a href="#animals-list">Animals</a></nav>\n' + five + '\n' + tab + '\n' + styles + '\n<div id="v-plan" hidden>' + s[a0:a1] + '</div>\n<dialog id="big"><img alt=""></dialog>\n' + js); print(n, [NAME[k] for k in K])

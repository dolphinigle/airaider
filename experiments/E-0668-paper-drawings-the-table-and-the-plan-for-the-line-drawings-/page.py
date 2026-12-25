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
<p>One drawing for each race, gender and skill or fighting style. Mercs, thralls and captives share it; the strip beside the portrait tells them apart. The first five are drawn.</p>
<h2 style="margin-top:28px">Samples</h2><p>Eighteen at random, one from each race and gender.</p><button id="again" class="btn">Show eighteen others</button>
<table class="stack" style="margin-top:14px"><thead><tr><th>Who</th><th>Job</th><th>The picture</th><th>Plants</th></tr></thead><tbody id="smp"></tbody></table></div></section>
<section class="band sec"><div class="in"><h2>One job, or one race</h2><p>Pick a job to see it in all nine races, or a race to see all its jobs.</p><label for="pick">Show</label><br><select id="pick"></select>
<table class="stack" style="margin-top:14px"><thead><tr><th>Who or job</th><th>Animal</th><th>The picture</th></tr></thead><tbody id="all"></tbody></table></div></section>
<section class="band red"><div class="in"><h2>18 drawings first, {n} in the end</h2><div class="nums"><div><b>18</b>now: one for each race and gender, about $1.95 on the API</div><div><b>{n - 18}</b>later, when there are tokens, from this same table</div></div></div></section>
<section class="band"><div class="in"><h2>How often each animal comes</h2><table class="stack"><thead><tr><th>Who</th><th>Animals, out of 45</th></tr></thead><tbody>{share}</tbody></table>
<h2 style="margin-top:36px">How variety was checked</h2><ul><li><b>Counts:</b> every animal is used, none comes from outside the list, and no race has the same animal with the same thing twice.</li><li><b>First read,</b> all nine races side by side, men and women apart: 50 pictures too close to another one. All written again.</li><li><b>Second read:</b> NOTE2 more, now looser likenesses. Written again, and there the table stops.</li></ul></div></section></div>'''.replace('NOTE2', str(sum(len(Q.J(f'table/notes/{g}-2.json')) for g in ('man', 'woman'))))
from PIL import Image
PD = [('westerner-woman', 'Odile', 'Western women: hedgehog and war maul', 'Drawn twice. The first time the hammer was missing.'), ('dragonkin-man', 'Azkar', 'Dragonkin men: armoured dragon and greatsword', ''), ('easterner-man', 'Pengyong Zong', 'Eastern men: rhinoceros beetle and war hammer', 'The horn and the hammer look grown together, and only five legs show.'), ('catkin-woman', 'Tala Sugar', 'Catkin women: sabre-toothed tiger and greataxe', ''), ('southerner-man', 'Arung Medita', 'Southern men: elephant and crescent axe', 'The axe reads more like a tall staff.')]
for t, *_ in PD:
    i = f'pd-{t}--two-handed-heavy'; Image.open(f'raw/pics/{i}.png').convert('L').resize((1100, 1100), Image.LANCZOS).save(os.path.dirname(P) + f'/pd-{t}.jpg', quality=80); Image.open(f'raw/look/page-{i}.jpg').save(os.path.dirname(P) + f'/pd-page-{t}.jpg', quality=86)
pics = {t: next(x['picture'] for x in A[t] if x['job'] == 'two-handed-heavy') for t, *_ in PD}
five = '<div id="v-five"><section class="band"><div class="in"><h1>The first five drawings</h1><p>All five are for two-handed heavy. Left is the drawing as it comes back. Right is a real page of somebody of that race, at the strength you picked. Click a picture to enlarge it.</p></div></section>' + ''.join(f'''<section class="band{'' if i % 2 else ' sec'}"><div class="in"><h2>{h}</h2><p>“{pics[t]}”</p>{f'<p><b>To know:</b> {note}</p>' if note else ''}<div class="sty"><button aria-label="Enlarge the drawing"><img class="dr" src="pd-{t}.jpg" alt="Woodcut: {pics[t]}"></button><button aria-label="Enlarge the page"><img src="pd-page-{t}.jpg" alt="{n}'s page with the drawing faint behind the facts"></button></div></div></section>''' for i, (t, n, h, note) in enumerate(PD)) + '</div>'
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
if '.btn{' not in head: head = head.replace('dialog{border:0', '.btn{font:700 17px "Alegreya Sans",sans-serif;padding:10px 18px;min-height:44px;color:var(--ink);background:none;border:1px solid var(--line);border-radius:4px;cursor:pointer}.btn:focus-visible{outline:3px solid var(--red)}nav{flex-wrap:wrap}\ndialog{border:0', 1)
head = re.sub(r'(<meta name="claude:search" content=")[^"]*', r'\1The first five drawings on real pages, and the table of the line drawings printed behind the facts on a unit\'s page: one animal picture for each race, gender and skill or fighting style, with random samples, a job or race picker, animal counts and the variety checks. Also the five drawing styles compared and the approved animals of each race.', head)
open(P, 'w').write(head + '<nav><a href="#five">First five</a><a href="#table">The table</a><a href="#styles">Drawing styles</a><a href="#animals-list">Animals</a></nav>\n' + five + '\n' + tab + '\n' + styles + '\n<div id="v-plan" hidden>' + s[a0:a1] + '</div>\n<dialog id="big"><img alt=""></dialog>\n' + js); print(n, [NAME[k] for k in K])

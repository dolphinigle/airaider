# Builds the page "Making the cloaks" with the table: raw/page.html and scratch copy given as argv[1]
import json, glob, os, sys, re
J = lambda x: json.dumps(x, ensure_ascii=False).replace('</', '<\\/')
PICS = {} # kind: the versions with a picture in <page folder>/img
H = os.path.dirname(os.path.abspath(__file__))
for f in glob.glob(os.path.dirname(os.path.abspath(sys.argv[1])) + '/img/*-*.webp'):
    m = re.match(r'(.+)-(standing|sitting|caged|tied)\.webp$', os.path.basename(f))
    if m: PICS.setdefault(m[1], []).append(m[2])
T = json.load(open(H + '/table.json')); s = open(glob.glob(H + '/../E-0655-*/page.html')[0]).read()
s = s.replace('</style>', '''.kind{display:grid;gap:18px}
.grid .hd,.grid .r{display:grid;grid-template-columns:74px repeat(4,minmax(0,1fr));gap:16px;padding:10px 0;border-top:1px solid var(--line);font-size:17px;line-height:1.35}
.grid .hd{border:0;padding-bottom:4px;font-size:18px}.r strong{font-size:20px}.r .v{display:none}.al{color:var(--soft)}
.shots{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:16px;margin-top:14px}figure{margin:0}figcaption{font-weight:700;margin-bottom:6px}
@media(max-width:760px){.grid .hd{display:none}.grid .r{grid-template-columns:minmax(0,1fr);gap:6px}.r .v{display:block}.r .v::after{content:':'}}
.card{background:var(--panel);border-radius:12px;padding:18px 20px}
.top{display:flex;gap:16px;align-items:center;margin-bottom:8px}.top h3{font-size:26px;margin:0}
.top .pic{background:#39415c;border-radius:8px;padding:8px;flex:none}.top .pic img{height:96px;width:auto}
.top small{font-size:16px;color:var(--soft);display:block}
.card p{margin:0;padding:9px 0;border-top:1px solid var(--line)}
.sw{display:inline-block;width:18px;height:18px;border-radius:4px;border:1px solid #0005;vertical-align:-3px;margin-right:4px}
summary{cursor:pointer;min-height:44px;padding:10px 0;font-weight:700;color:var(--go);border-top:1px solid var(--line)}
.jump{display:flex;gap:10px;flex-wrap:wrap;margin:6px 0 18px}
</style>''', 1)
s = s.replace('<p>Every kind of merc and captive gets two versions: a cloak, and something more creative in the same style. Here are four styles for the creative one, tried on five trades.</p>', '<p>Every cover stays a cloak with some features of its trade. Below is what each of the 31 kinds would wear: a merc standing or sitting, a captive in a cage or cloaked and bound. All of it is drawn: see the Pictures tab.</p>')
s = s.replace('<button role="tab" id="t-looks" aria-selected="true">Looks to choose</button>', '<button role="tab" id="t-table" aria-selected="true">The table</button><button role="tab" id="t-looks" aria-selected="false">Dropped styles</button>')
s = s.replace('<main id="looks">', '''<main id="table"><section>
<h2>What each kind wears</h2>
<p>Tell me which ones you don't like, by name. Each kind has 16 covers: four star levels, each standing, sitting, in a cage, and cloaked and tied. 1 and 2 stars share one.</p>
<h3 style="margin-top:22px">Skills</h3><div class="kind" id="k-skill"></div>
<h3 style="margin-top:34px">Races, and the plain one</h3><div class="kind" id="k-race"></div>
</section></main>
<main id="looks" hidden>''')
i = s.index('<h2>Which style should'); j = s.index('<ul class="styles">', i); s = s[:i] + '<h2>Styles tried and dropped</h2>\n<p>You kept the cloak at the left. These four are out.</p>\n' + s[j:]
s = re.sub(r'<p style="margin-top:20px"><b>My pick.*?</p>', '', s)
s = s.replace("<li><b>A second, creative version</b>Beside the cloak, once you have picked its style.</li>", "<li><b>Always a cloak</b>With some features of the trade. The creative styles are out.</li>")
i = s.index('<section>\n<h2>What I would write for each kind</h2>'); j = s.index('</section>', i) + 10; s = s[:i] + s[j:]
i = s.index('const rows='); j = s.index("const L=[['melee'", i); s = s[:i] + 'const T=' + J(T) + ';\nconst E=' + J({e['id']: {k: v for k, v in e.items() if k in ('cloak', 'back', 'cage', 'cloth', 'bond') and v} for e in json.load(open(H + '/entries.json'))}) + ';\nconst PICS={}' + '' + ''';
const img={Melee:'melee',Athletics:'athletics',Magic:'magic',Cooking:'cooking',Survival:'survival',Doctor:'doctor',Smithing:'smithing',Roguery:'roguery',Wolfkin:'wolfkin',Elf:'elf','Northern human':'northern',Dragonkin:'dragonkin'};
const sw=c=>c.map(x=>`<span class="sw" style="background:${x}"></span>`).join(''),up=t=>t[0].toUpperCase()+t.slice(1);
const thing=b=>b.startsWith('nothing')?'':` On the back: ${b}.`;
const V=['standing','sitting','caged','tied'],N=['Standing','Sitting','In a cage','Cloaked and tied'];
const say=e=>e.cage?up(e.cage)+(e.cloth?`, half covered by ${e.cloth}`:''):up(e.cloak)+(e.bond?`. ${up(e.bond)}`:e.back?`. On the back: ${e.back}`:'');
const card=t=>{const k=t.kind.toLowerCase().replaceAll(' ','-'),a=t.standing,b=t.sitting,c=t.cage,d=t.bound,al=[up(a.hood),`${up(b.pose)}. ${up(b.hood)}. At the hem: ${b.hint}`,`The dark shape ${c.shape}`,'Huge bonds, a different way of being held at each star'];
const cell=(n,x)=>`<div><b class="v">${N[n]}</b>${x}.</div>`;
return `<article class="card"><div class="top">${img[t.kind]?`<span class="pic"><img src="img/f-cloak-${img[t.kind]}.webp" alt=""></span>`:''}<div><h3>${t.kind}</h3><small>${PICS[k]?'New drawings below':'Drawn: see the Pictures tab'}</small></div></div>
<div class="grid"><div class="hd"><i></i>${N.map(x=>`<b>${x}</b>`).join('')}</div>${[2,3,4,5].map(s=>`<div class="r"><strong>${s==2?'1-2':s}★</strong>${V.map((v,n)=>cell(n,say(E[`${k}-${s}-${v}`]))).join('')}</div>`).join('')}<div class="r al"><strong>All stars</strong>${al.map((x,n)=>cell(n,x)).join('')}</div></div>${PICS[k]?`<div class="shots">${V.filter(v=>PICS[k].includes(v)).map(v=>`<figure><figcaption>${N[V.indexOf(v)]}: 1-2, 3, 4 and 5 stars</figcaption><button class="zoom"><img src="img/${k}-${v}.webp" width="1672" height="941" alt="${t.kind}, ${N[V.indexOf(v)]}, four star versions"></button></figure>`).join('')}</div>`:''}</article>`};
$('k-skill').innerHTML=T.filter(t=>t.group=='skill').map(card).join('');$('k-race').innerHTML=T.filter(t=>t.group!='skill').map(card).join('');
''' + s[j:]
s = s.replace("['looks','plan']", "['table','looks','plan']").replace("$('t-looks').onclick", "$('t-table').onclick=()=>show('table');$('t-looks').onclick")
i = s.index('<ol>'); j = s.index('</ol>', i); s = s[:i] + '''<ol>
<li><b>You read the table</b> and name the ones you don't like. I change those.</li>
<li><b>Draw four kinds completely</b> and show them moving in the reveal mock: Ranged, Negotiation, Catfolk, Eastern human. Negotiation has no obvious gear, and an early Eastern human cover looked like a bride's veil.</li>
<li><b>Draw the rest.</b> Haiku checks every sheet, and you pick what to redraw. All of it is my estimate of 250 to 300 sheets, or 1.5 to 2.5 hours, plus redraws. It runs on the Codex subscription.</li>
''' + s[j:]
# the Opening tab: what each cover does when it is opened (opening.py), relics below
O = json.load(open(H + '/opening.json')); from ties import TIES
s = s.replace('<button role="tab" id="t-looks"', '<button role="tab" id="t-open" aria-selected="false">Opening</button><button role="tab" id="t-looks"', 1)
s = s.replace('<main id="looks" hidden>', """<main id="open" hidden><section>
<h2>What happens when each cover is opened</h2>
<p>The cloak flies off with the thing from the back, a seat stays where it is, and a cage or the bonds burst into pieces around the captive. A cloaked and tied captive throws off the same cloak as the standing merc.</p>
<h3 style="margin-top:22px">Relics</h3><div class="kind"><article class="card" id="o-relic"></article></div>
<h3 style="margin-top:34px">Skills</h3><div class="kind" id="o-skill"></div>
<h3 style="margin-top:34px">Races, and the plain one</h3><div class="kind" id="o-race"></div>
</section></main>
<main id="looks" hidden>""", 1)
s = s.replace("$('k-skill').innerHTML", 'const O=' + J(O['open']) + ',R=' + J(O['relic']) + ',TI=' + J(TIES) + """;
const row=(n,xs,h)=>`<div class="r o${xs.length}"><strong>${n}</strong>${xs.map((x,i)=>`<div><b class="v">${h[i]}</b>${x}</div>`).join('')}</div>`,hd=(h)=>`<div class="hd o${h.length}"><i></i>${h.map(x=>`<b>${x}</b>`).join('')}</div>`;
const S4=['1-2\u2605','3\u2605','4\u2605','5\u2605'],dot=x=>up(x)+'.';
const ocard=t=>{const o=O[t.kind],h=['The cloak','Falls off or stays'],g=['Held by','Breaks into'],bk=x=>x.startsWith('nothing')?'Nothing on the back.':`${dot(x)} Tumbles away.`;
return `<article class="card"><div class="top"><div><h3>${t.kind}</h3></div></div><div class="grid">${hd(h)}${row('Standing',[dot(o[0]),bk(t.standing.back)],h)}${row('Sitting',[dot(o[1]),(t.sitting.back.startsWith('nothing')||o[2].includes('planted')?'':bk(t.sitting.back)+' ')+`Stays: ${o[2]}.`],h)}</div><div class="grid" style="margin-top:14px">${hd(['The cage','Breaks into'])}${S4.map((s,i)=>row('Cage '+s,[dot(E[`${t.kind.toLowerCase().replaceAll(' ','-')}-${i+2}-caged`].cage),dot(o[3][i])],['The cage','Breaks into'])).join('')}</div><div class="grid" style="margin-top:14px">${hd(g)}${S4.map((s,i)=>row('Tied '+s,[dot(TI[t.kind][i]),dot(o[4][i])],g)).join('')}</div></article>`};
$('o-relic').innerHTML='<div class="grid">'+(h=>hd(h)+Object.entries(R).map(([v,x])=>x.map((y,i)=>row(v+' '+S4[i],y.map(dot),h)).join('')).join(''))(['The cover','Flies off','Breaks','Stays'])+'</div>';
$('o-skill').innerHTML=T.filter(t=>t.group=='skill').map(ocard).join('');$('o-race').innerHTML=T.filter(t=>t.group!='skill').map(ocard).join('');
$('k-skill').innerHTML""", 1)
s = s.replace("['table','looks','plan']", "['table','open','looks','plan']").replace("$('t-looks').onclick", "$('t-open').onclick=()=>show('open');$('t-looks').onclick", 1)
s = s.replace('</style>', """.grid .o2{grid-template-columns:110px repeat(2,minmax(0,1fr))}.grid .o4{grid-template-columns:110px repeat(4,minmax(0,1fr))}#open .r strong{font-size:17px}
@media(max-width:760px){.grid .r.o2,.grid .r.o4{grid-template-columns:minmax(0,1fr)}}
</style>""", 1)
# the plan tab: how to draw (the proposal)
s = s.replace("$('skills').innerHTML=skills.map(tile).join('');$('races').innerHTML=races.map(tile).join('');", '', 1)
i = s.index('<main id="plan"'); j = s.index('</main>', i)
s = s[:i] + """<main id="plan" hidden><section>
<h2>How I would draw them</h2>
<p><b>Several on one picture, grouped so that things that must match are drawn together.</b> The four star versions of a cover always share a picture. Loose pieces go eight to a picture. I would not draw one per picture: size and style drift, and it takes about 1,400 pictures instead of about 240.</p>
<div class="grid how"><div class="hd"><b>What</b><b>On one picture</b><b>Pictures</b><b>Drawn from</b></div>
""" + ''.join('<div class="r">' + ''.join(f'<div><b class="v">{h}</b>{x}</div>' for h, x in zip(('What', 'On one picture', 'Pictures', 'Drawn from'), r)) + '</div>' for r in (
 ('<b>Covers</b>: standing, sitting, cage', '4: one kind, its four star levels', '81', 'The grey sample figure, which fixes the size'),
 ('<b>Covers</b>: tied', '4: one kind, its four star levels', '27', 'The finished standing picture, so the cloak is the same'),
 ('<b>Flying cloaks</b>', '8: four standing, four sitting', '31', 'Those two finished covers'),
 ('<b>Things from the back</b>', '8: four standing, four sitting', '30', 'Those two finished covers'),
 ('<b>Cage cloths</b>', '8: two kinds, four stars each', '16', 'The finished cages'),
 ('<b>Seats</b>', '8: eight kinds, one seat each', '4', 'The finished sitters. One seat serves all stars'),
 ('<b>Bursting cages</b>', '4: one kind, its four star levels', '31', 'The finished cages'),
 ('<b>Snapping bonds</b>', '4: one kind, its four star levels', '31', 'The finished tied captives'),
 ('<b>Relics</b>: cloths, then broken ties and pillars', '8', '2', 'The eight accepted relic covers'))) + """</div>
<p style="margin-top:14px">That is 253 pictures. About 12 from the test can be kept, so about 240 are left.</p>
</section><section>
<h2>What the test showed</h2>
<p>I drew all five opening pictures for four kinds: 20 pictures, 120 pieces. Every piece was there, and none touched another. Five of the 20 need drawing again.</p>
<div class="shots">
<figure><figcaption>Good: 8 of 8 cloaks match their covers</figcaption><button class="zoom"><img src="img/negotiation-fly.webp" width="1672" height="941" alt="Eight empty merchant cloaks flying"></button></figure>
<figure><figcaption>Good: 8 of 8 things match</figcaption><button class="zoom"><img src="img/ranged-things.webp" width="1672" height="941" alt="Bows and crossbows tumbling"></button></figure>
<figure><figcaption>Good: 4 of 4 cages, middle open for the captive</figcaption><button class="zoom"><img src="img/ranged-burst.webp" width="1672" height="941" alt="Four cages bursting into rings of pieces"></button></figure>
<figure><figcaption>Bad: the upper cloaks are one place off</figcaption><button class="zoom"><img src="img/ranged-fly.webp" width="1672" height="941" alt="Eight archer cloaks flying, the upper row shifted by one"></button></figure>
</div>
<ul class="styles" style="margin-top:16px">
<li><b>Cloaks one place off (2 pictures)</b>The model counted the grey sample figure as the first stranger. I will attach only the finished covers, without the sample.</li>
<li><b>A post or chest left whole in the middle (2 pictures)</b>The captive stands there. The table now breaks every such thing, and the prompt will say nothing is left whole.</li>
<li><b>Pink left in a net's gaps (1 picture)</b>Nets and other things with holes get checked for it.</li>
<li><b>Seats drawn four times</b>They were the same at every star, so one is enough.</li>
</ul>
</section><section>
<h2>Order</h2><ol>
<li><b>Draw the opening again for the four test kinds</b> with these fixes, and put them in the reveal so you see them move.</li>
<li><b>Draw the covers</b> of the other 27 kinds. Melee, Magic, Cooking and Wolfkin follow the pictures you accepted.</li>
<li><b>Check the covers</b>, and draw the bad ones again. Everything after this copies them.</li>
<li><b>Draw the opening pieces</b> from the checked covers, and the relics.</li>
</ol>
<p>The drawing takes about 65 minutes, plus about 20 if a quarter needs a second try, as in the test. It runs on the Codex subscription, so it costs nothing extra.</p>
</section>""" + s[j:]
s = s.replace('id="t-plan" aria-selected="false">The plan<', 'id="t-plan" aria-selected="false">How to draw<').replace('</style>', """.how .hd,.how .r{grid-template-columns:1.4fr 1.4fr 90px 1.8fr}
@media(max-width:760px){.how .r{grid-template-columns:minmax(0,1fr)}}
</style>""", 1)
# the Demo tab: ten covers opened (demo.py), first
d = open(H + '/demo.html').read(); st, rest = d.split('</style>', 1); mk, sc = rest.split('<script>', 1)
s = s.replace('</style>', st.replace('<style>', '') + '</style>', 1).replace('<main id="table">', mk.strip() + '\n<main id="table" hidden>', 1); k = s.rindex('</script>') + 9; s = s[:k] + '\n<script>' + sc + s[k:]
s = s.replace('<button role="tab" id="t-table" aria-selected="true">', '<button role="tab" id="t-demo" aria-selected="true">Demo</button><button role="tab" id="t-table" aria-selected="false">', 1).replace("['table','open',", "['demo','table','open',").replace("$('t-table').onclick", "$('t-demo').onclick=()=>show('demo');$('t-table').onclick", 1)
# the Pictures tab, first: every kind's sheets, covers and then the opening pieces as they are done
F = os.path.dirname(os.path.abspath(sys.argv[1])) + '/img/'; ks = [t['kind'] for t in T]; sl = lambda k: k.lower().replace(' ', '-')
SH = [('covers', 'Covers: standing, sitting, in a cage, tied'), ('opening', 'Opening: cloaks and things flying off, cages and bonds breaking, cage cloths, and the seat that stays')]
HT = {'covers': 1476, 'opening': 1916}
def pic(k, v, n): return f'<figure><figcaption>{n}</figcaption><button class="zoom"><img loading="lazy" src="img/{v}-{sl(k)}.webp" width="2612" height="{HT[v]}" alt="{k}. {n}"></button></figure>' if os.path.exists(f'{F}{v}-{sl(k)}.webp') else ''
s = s.replace('<main id="demo"', '<main id="pics"><section><h2>All covers and their opening</h2><p>Each picture shows one kind. Every row of four goes from 1-2 stars at the left to 5 stars at the right. Click one to see it large. Tell me which to draw again, such as "Lore sitting 4".</p><nav class="jump">' + ''.join(f'<a href="#p-{sl(k)}">{k}</a>' for k in ks) + '<a href="#p-relics">Relics</a></nav>' + ''.join(f'<h3 id="p-{sl(k)}" style="margin-top:30px">{k}</h3><div class="shots">' + ''.join(pic(k, v, n) for v, n in SH) + '</div>' for k in ks) + '<h3 id="p-relics" style="margin-top:30px">Relics</h3><div class="shots">' + ''.join(f'<figure><figcaption>{n}</figcaption><button class="zoom"><img loading="lazy" src="img/{f}.webp" width="1672" height="941" alt="{n}"></button></figure>' for f, n in (('relics-cloth', 'Cloths flying off: wrapped above, veiled below'), ('relics-rest', 'Broken ties above, the pillars that stay below')) if os.path.exists(F + f + '.webp')) + '</div></section></main>\n<main id="demo" hidden', 1)
s = s.replace('<button role="tab" id="t-demo" aria-selected="true">', '<button role="tab" id="t-pics" aria-selected="true">Pictures</button><button role="tab" id="t-demo" aria-selected="false">', 1).replace("['demo','table',", "['pics','demo','table',").replace("$('t-demo').onclick", "$('t-pics').onclick=()=>show('pics');$('t-demo').onclick", 1)
# the plan is done: its tab goes
s = re.sub(r'<button role="tab" id="t-plan".*?</button>', '', s, 1); i = s.index('<main id="plan"'); s = s[:i] + s[s.index('</main>', i) + 7:]; s = s.replace(",'plan']", ']'); s = re.sub(r";?\$\('t-plan'\)\.onclick=\(\)=>show\('plan'\)", '', s)
i = s.index('content="', s.index('claude:search')) + 9; j = s.index('"', i); s = s[:i] + 'A concept table of 31 hooded cloaks that hide recruits and captives before they are revealed in a fantasy game. One card a kind describes the standing cloak, the sitting cloak, the cage and the star versions, with colour swatches and accepted pictures. Other tabs show dropped styles and the plan.' + s[j:]
open(sys.argv[1], 'w').write(s); print(len(s))

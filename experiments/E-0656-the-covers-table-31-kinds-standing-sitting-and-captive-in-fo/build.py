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
s = s.replace('<p>Every kind of merc and captive gets two versions: a cloak, and something more creative in the same style. Here are four styles for the creative one, tried on five trades.</p>', '<p>Every cover stays a cloak with some features of its trade. Below is what each of the 31 kinds would wear: a merc standing or sitting, a captive in a cage or cloaked and bound. Nothing new is drawn yet.</p>')
s = s.replace('<button role="tab" id="t-looks" aria-selected="true">Looks to choose</button>', '<button role="tab" id="t-table" aria-selected="true">The table</button><button role="tab" id="t-looks" aria-selected="false">Dropped styles</button>')
s = s.replace('<main id="looks">', '''<main id="table"><section>
<h2>What each kind wears</h2>
<p>Tell me which ones you don't like, by name. Each kind has 16 covers: four star levels, each standing, sitting, in a cage, and cloaked and tied. 1 and 2 stars share one. A small picture means that standing cloak is already accepted.</p>
<h3 style="margin-top:22px">Skills</h3><div class="kind" id="k-skill"></div>
<h3 style="margin-top:34px">Races, and the plain one</h3><div class="kind" id="k-race"></div>
</section></main>
<main id="looks" hidden>''')
i = s.index('<h2>Which style should'); j = s.index('<ul class="styles">', i); s = s[:i] + '<h2>Styles tried and dropped</h2>\n<p>You kept the cloak at the left. These four are out.</p>\n' + s[j:]
s = re.sub(r'<p style="margin-top:20px"><b>My pick.*?</p>', '', s)
s = s.replace("<li><b>A second, creative version</b>Beside the cloak, once you have picked its style.</li>", "<li><b>Always a cloak</b>With some features of the trade. The creative styles are out.</li>")
i = s.index('<section>\n<h2>What I would write for each kind</h2>'); j = s.index('</section>', i) + 10; s = s[:i] + s[j:]
i = s.index('const rows='); j = s.index("const L=[['melee'", i); s = s[:i] + 'const T=' + J(T) + ';\nconst E=' + J({e['id']: {k: v for k, v in e.items() if k in ('cloak', 'back', 'cage', 'cloth', 'bond') and v} for e in json.load(open(H + '/entries.json'))}) + ';\nconst PICS=' + J(PICS) + ''';
const img={Melee:'melee',Athletics:'athletics',Magic:'magic',Cooking:'cooking',Survival:'survival',Doctor:'doctor',Smithing:'smithing',Roguery:'roguery',Wolfkin:'wolfkin',Elf:'elf','Northern human':'northern',Dragonkin:'dragonkin'};
const sw=c=>c.map(x=>`<span class="sw" style="background:${x}"></span>`).join(''),up=t=>t[0].toUpperCase()+t.slice(1);
const thing=b=>b.startsWith('nothing')?'':` On the back: ${b}.`;
const V=['standing','sitting','caged','tied'],N=['Standing','Sitting','In a cage','Cloaked and tied'];
const say=e=>e.cage?up(e.cage)+(e.cloth?`, half covered by ${e.cloth}`:''):up(e.cloak)+(e.bond?`. ${up(e.bond)}`:e.back?`. On the back: ${e.back}`:'');
const card=t=>{const k=t.kind.toLowerCase().replaceAll(' ','-'),a=t.standing,b=t.sitting,c=t.cage,d=t.bound,al=[up(a.hood),`${up(b.pose)}. ${up(b.hood)}. At the hem: ${b.hint}`,`The dark shape ${c.shape}`,'Huge bonds, a different way of being held at each star'];
const cell=(n,x)=>`<div><b class="v">${N[n]}</b>${x}.</div>`;
return `<article class="card"><div class="top">${img[t.kind]?`<span class="pic"><img src="img/f-cloak-${img[t.kind]}.webp" alt=""></span>`:''}<div><h3>${t.kind}</h3><small>${PICS[k]?'New drawings below':t.drawn?'Accepted pictures: '+(t.drawn.includes('1-5')?'standing in all stars, sitting, captive':'standing'):'Not drawn yet'}</small></div></div>
<div class="grid"><div class="hd"><i></i>${N.map(x=>`<b>${x}</b>`).join('')}</div>${[2,3,4,5].map(s=>`<div class="r"><strong>${s==2?'1-2':s}★</strong>${V.map((v,n)=>cell(n,say(E[`${k}-${s}-${v}`]))).join('')}</div>`).join('')}<div class="r al"><strong>All stars</strong>${al.map((x,n)=>cell(n,x)).join('')}</div></div>${PICS[k]?`<div class="shots">${V.filter(v=>PICS[k].includes(v)).map(v=>`<figure><figcaption>${N[V.indexOf(v)]}: 1-2, 3, 4 and 5 stars</figcaption><button class="zoom"><img src="img/${k}-${v}.webp" width="1672" height="941" alt="${t.kind}, ${N[V.indexOf(v)]}, four star versions"></button></figure>`).join('')}</div>`:''}</article>`};
$('k-skill').innerHTML=T.filter(t=>t.group=='skill').map(card).join('');$('k-race').innerHTML=T.filter(t=>t.group!='skill').map(card).join('');
''' + s[j:]
s = s.replace("['looks','plan']", "['table','looks','plan']").replace("$('t-looks').onclick", "$('t-table').onclick=()=>show('table');$('t-looks').onclick")
i = s.index('<ol>'); j = s.index('</ol>', i); s = s[:i] + '''<ol>
<li><b>You read the table</b> and name the ones you don't like. I change those.</li>
<li><b>Draw four kinds completely</b> and show them moving in the reveal mock: Ranged, Negotiation, Catfolk, Eastern human. Negotiation has no obvious gear, and an early Eastern human cover looked like a bride's veil.</li>
<li><b>Draw the rest.</b> Haiku checks every sheet, and you pick what to redraw. All of it is my estimate of 250 to 300 sheets, or 1.5 to 2.5 hours, plus redraws. It runs on the Codex subscription.</li>
''' + s[j:]
i = s.index('content="', s.index('claude:search')) + 9; j = s.index('"', i); s = s[:i] + 'A concept table of 31 hooded cloaks that hide recruits and captives before they are revealed in a fantasy game. One card a kind describes the standing cloak, the sitting cloak, the cage and the star versions, with colour swatches and accepted pictures. Other tabs show dropped styles and the plan.' + s[j:]
open(sys.argv[1], 'w').write(s); print(len(s))

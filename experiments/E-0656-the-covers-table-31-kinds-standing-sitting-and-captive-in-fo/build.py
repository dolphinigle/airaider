# Builds the page "Making the cloaks" with the table: raw/page.html and scratch copy given as argv[1]
import json, glob, os, sys, re
H = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(H + '/table.json')); s = open(glob.glob(H + '/../E-0655-*/page.html')[0]).read()
s = s.replace('</style>', '''.kind{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:18px;align-items:start}
.card{background:var(--panel);border-radius:12px;padding:18px 20px}
.top{display:flex;gap:16px;align-items:center;margin-bottom:8px}.top h3{font-size:26px;margin:0}
.top .pic{background:#39415c;border-radius:8px;padding:8px;flex:none}.top .pic img{height:96px;width:auto}
.top small{font-size:16px;color:var(--soft);display:block}
.card p{margin:0;padding:9px 0;border-top:1px solid var(--line)}
.sw{display:inline-block;width:18px;height:18px;border-radius:4px;border:1px solid #0005;vertical-align:-3px;margin-right:4px}
summary{cursor:pointer;min-height:44px;padding:10px 0;font-weight:700;color:var(--go);border-top:1px solid var(--line)}
.jump{display:flex;gap:10px;flex-wrap:wrap;margin:6px 0 18px}
</style>''', 1)
s = s.replace('<p>Every kind of merc and captive gets two versions: a cloak, and something more creative in the same style. Here are four styles for the creative one, tried on five trades.</p>', '<p>Every cover stays a cloak with some features of its trade. Below is what each of the 31 kinds would wear, standing and sitting, and how it looks as a captive. Nothing new is drawn yet.</p>')
s = s.replace('<button role="tab" id="t-looks" aria-selected="true">Looks to choose</button>', '<button role="tab" id="t-table" aria-selected="true">The table</button><button role="tab" id="t-looks" aria-selected="false">Dropped styles</button>')
s = s.replace('<main id="looks">', '''<main id="table"><section>
<h2>What each kind wears</h2>
<p>Tell me which ones you don't like, by name. The text is the 3-star version; open "Star versions" for the others. A picture means that standing cloak is already accepted.</p>
<h3 style="margin-top:22px">Skills</h3><div class="kind" id="k-skill"></div>
<h3 style="margin-top:34px">Races, and the plain one</h3><div class="kind" id="k-race"></div>
</section></main>
<main id="looks" hidden>''')
i = s.index('<h2>Which style should'); j = s.index('<ul class="styles">', i); s = s[:i] + '<h2>Styles tried and dropped</h2>\n<p>You kept the cloak at the left. These four are out.</p>\n' + s[j:]
s = re.sub(r'<p style="margin-top:20px"><b>My pick.*?</p>', '', s)
s = s.replace("<li><b>A second, creative version</b>Beside the cloak, once you have picked its style.</li>", "<li><b>Always a cloak</b>With some features of the trade. The creative styles are out.</li>")
i = s.index('<section>\n<h2>What I would write for each kind</h2>'); j = s.index('</section>', i) + 10; s = s[:i] + s[j:]
i = s.index('const rows='); j = s.index("const L=[['melee'", i); s = s[:i] + 'const T=' + json.dumps(T, ensure_ascii=False).replace('</', '<\\/') + ''';
const img={Melee:'melee',Athletics:'athletics',Magic:'magic',Cooking:'cooking',Survival:'survival',Doctor:'doctor',Smithing:'smithing',Roguery:'roguery',Wolfkin:'wolfkin',Elf:'elf','Northern human':'northern',Dragonkin:'dragonkin'};
const sw=c=>c.map(x=>`<span class="sw" style="background:${x}"></span>`).join(''),up=t=>t[0].toUpperCase()+t.slice(1);
const thing=b=>b.startsWith('nothing')?'':` On the back: ${b}.`;
const card=t=>{const a=t.standing,b=t.sitting,c=t.cage;return `<article class="card"><div class="top">${img[t.kind]?`<span class="pic"><img src="img/f-cloak-${img[t.kind]}.webp" alt=""></span>`:''}<div><h3>${t.kind}</h3><small>${t.drawn?'Accepted pictures: '+(t.drawn.includes('1-5')?'standing in all stars, sitting, captive':'standing'):'Not drawn yet'}</small></div></div>
<p><b>Standing</b> ${sw(a.colours)} ${up(a.cloak)}. ${up(a.hood)}.${thing(a.back)}</p>
<p><b>Sitting</b> ${sw(b.colours)} ${up(b.pose)}. ${up(b.cloak)}. ${up(b.hood)}.${thing(b.back)} At the hem: ${b.hint}.</p>
<p><b>Captive</b> Cage: ${c.make}, half covered by ${c.cloth}. Tied up with ${t.bond}.</p>
<details><summary>Star versions</summary><p><b>1-2 stars</b> Standing: ${a.low}. Sitting: ${b.low}. Cage: ${c.low}.</p><p><b>4 stars</b> Standing: ${a.four}. Sitting: ${b.four}. Cage: ${c.four}.</p><p><b>5 stars</b> Standing: ${a.five}. Sitting: ${b.five}. Cage: ${c.five}.</p></details></article>`};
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

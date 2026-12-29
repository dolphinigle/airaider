"""The Exercise Yard and the Training Hall as buildings (E-0678 hall.html): only who learns now, and one big button to the teaching screen -> mock/play/pit.html (#pit, #training; /lesson-1..6). python3 mock/pit/build.py"""
import base64, glob, io, os, shutil; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); E = glob.glob('../E-0678-*')[0] + '/'; O = 'mock/play/'
FILES = 'art.js art-halls.js art-pit.js art-training.js art-warehouse.js costs.js art-mats.js ups.js frame.css glow.js spectral.woff2'.split()
for f in FILES: shutil.copy(E + 'raw/page/' + f, O + 'pit-' + f)
def P(s, *ab):
    for a, b in ab: assert s.count(a) >= 1, a[:90]; s = s.replace(a, b)
    return s
h = open(E + 'mock/play/halls.js').read()
i = h.index("pit:{names"); j = h.index('// v5\'s three controls'); k = h[i:j]
k = P(k, (",who:'holt',runs:[['marek','smithing',.46]],rail:", ",now:[{p:'holt',t:'marek',s:'smithing',up:3,k:.46,w:3},{p:'tarek',t:'grisa',s:'thrall',k:.05,w:1}],rail:"), (",who:'garrow',runs:[['ilen','nature',.62],['oda','athletics',.2]],rail:", ",now:[{p:'garrow',t:'ilen',s:'nature',up:3,k:.62,w:2}],rail:"),
  ("[['place','A second trainer',155,1]]", '[]'), ("'lesson','teach','Lesson'", "'lesson','teach','Lessons'"))
h = P(h[:i] + k + h[j:], ("['boxes','boxes','Lootboxes'],", ''))
open(O + 'pit-halls.js', 'w').write(h)
im = Image.open(glob.glob('../E-0695-*')[0] + '/raw/pics/wheel-2.png').convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.thumbnail((150, 150), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=88)
open(O + 'pit-art-more.js', 'w').write('Object.assign(window.ART??={},{fortune:"data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode() + '"});')
s = open(E + 'mock/play/hall.html').read(); a = s.index('lesson(){const x=UN[S.who]'); b = s.index('\nplan(){', a)
NEW = """lesson(){const e=eff(),free=S.now.length<2;return togs()+sum(`<span class="bx" data-tip="Lessons go this much faster">${im('effect')}<span class="o">+${Math.round((e-1)*100)}%</span></span>`)+[0,1].map(i=>{const r=S.now[i];if(!r)return`<button class="ln free" data-teach="1"><span>Free place</span></button>`;const x=UN[r.p],T=r.s==='thrall'||r.s==='merc',l=x.lv[r.s];return`<button class="ln" data-teach="1" data-tip="Opens this lesson on the teaching screen">${face(r.p,T?0:1)}<span class="ld"><b class="nm">${x.n}</b><span class="wt">${im(T?r.s:'s-'+r.s)}${T?(r.s==='thrall'?'becomes a thrall':'joins as a merc'):`${cap(r.s)} <b>${l} ▸ ${l+r.up}</b>`}</span><span class="by">${face(r.t,0)}taught by ${UN[r.t].n}</span></span><span class="lb2"><span class="bar"><i style="width:${r.k*100}%"></i></span><span class="w">${im('weeks')}${r.w} ${r.w===1?'week':'weeks'} left</span></span></button>`}).join('')+`<button class="go2 bigb" data-teach="1">${im('teach')}${free?'Give a lesson':'All lessons'}</button>`},"""
s = s[:a] + NEW + s[b:]
# the Warehouse: no list of chests of its own, a button to Fortune, where everything unopened waits
A1 = """${stars(n)}</button>`).join('')}</div>`:'')},"""
s = P(s, (A1, A1[:-2] + """+(S.box.length?`<button class="go2 bigb" data-teach="2">${im('fortune')}To Fortune: ${S.box.length} chests</button>`:'')},"""))
s = P(s, ("d=b.dataset;\n", "d=b.dataset;if(d.teach){const t=$('#say')||g.appendChild(Object.assign(document.createElement('div'),{id:'say'}));t.textContent=d.teach==='2'?'Opens Fortune, where all chests, recruits and relics wait':'Opens the teaching screen';t.className='on';clearTimeout(g.tm);g.tm=setTimeout(()=>t.className='',1800);return}\n"),
  ("s.src=f;", "s.src='pit-'+f;"), ("g2.src='glow.js'", "g2.src='pit-glow.js'"), ('<script src="art-mats.js">', '<script src="pit-art-more.js"></script><script src="art-mats.js">'), ('href="frame.css"', 'href="pit-frame.css"'), ("||'warehouse'", "||'pit'"), ('</style></head>', """
/* the lessons now (E-0734) */
.ln{position:relative;display:grid;grid-template-columns:210px 1fr;grid-template-rows:210px 38px;gap:9px 18px;width:100%;margin-top:12px;padding:12px 14px;border:3px solid #6d5231;border-radius:10px;background:#fbf3dfb8;box-shadow:0 2px 5px #0003;text-align:left}.ln:hover{background:#fff8e6}.ln>.fc{width:210px;height:210px}.ln>.fc .l{min-width:40px;height:40px;border-radius:20px;font-size:25px}.ld{display:flex;flex-direction:column;justify-content:space-between;min-width:0}.ld .nm{font-size:40px;line-height:1.05}.wt{display:flex;align-items:center;gap:10px;font-size:30px}.wt img{width:58px;height:58px;object-fit:contain}.wt b{font-size:36px}.by{display:flex;align-items:center;gap:10px;font-size:25px}.by .fc{width:58px;height:58px}.lb2{grid-column:1/3;display:grid;grid-template-columns:1fr 226px;gap:14px;white-space:nowrap;align-items:center}.lb2 .bar{height:30px}.lb2 .w{display:flex;align-items:center;gap:3px;font-size:26px;font-weight:800}.lb2 .w img{width:32px}
.ln.free{height:287px;display:grid;grid-template:1fr/1fr;place-items:center;border-style:dashed;background:#fbf3dfa0;box-shadow:none;font-size:34px;color:#2f2015}.go2.bigb{display:flex;align-items:center;justify-content:center;gap:16px;width:100%;height:104px;margin:16px 0 0;font-size:42px;border-radius:12px}.go2.bigb img{width:78px;height:78px}
.t3.lock .n{font-size:17px!important;letter-spacing:-.6px!important}
#say{position:absolute;left:602px;bottom:40px;transform:translateX(-50%);z-index:9;background:#1b110bee;color:#f7e3b4;border:2px solid #d9b56a;border-radius:10px;padding:12px 26px;font-size:26px;visibility:hidden}#say.on{visibility:visible}
</style></head>"""), *[(f'src="{f}"', f'src="pit-{f}"') for f in ('art.js', 'costs.js', 'art-mats.js', 'ups.js', 'halls.js')])
open(O + 'pit.html', 'w').write(s); c = open(O + 'pit-frame.css').read(); open(O + 'pit-frame.css', 'w').write(c.replace('spectral.woff2', 'pit-spectral.woff2'))

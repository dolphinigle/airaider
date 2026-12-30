"""The whole job table to read: pick a background (all archetypes) or an archetype (all backgrounds): python3 page7.py [--from table|final] -> raw/page7/index.html"""
import json, os, re, sys
from jobs import A, BG, KEYS
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/raw/page7'; os.makedirs(O, exist_ok=True); S = sys.argv[2] if len(sys.argv) > 2 else 'final'
B = [b for b in BG if os.path.exists(f'{H}/raw/jobs/{S}/{b}.json')]; W = []; ix = {}; T = {}
def w(j):
    if j not in ix: ix[j] = len(W); W.append(j)
    return ix[j]
for b in B:
    R = json.load(open(f'{H}/raw/jobs/{S}/{b}.json')); T[b] = [[[w(j) for j in R.get(a, {}).get(k, [])] for k in KEYS] for a in sorted(A)]
D = json.dumps({'a': sorted(A), 'b': B, 'w': W, 't': T}, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
t = open(H + '/raw/page/index.html').read()
opt = lambda x: ''.join(f'<option value="{i}">{v}</option>' for i, v in enumerate(x))
t = re.sub(r'<header>.*</main>', lambda m: f'''<header><h1>Background stories: the job table</h1><p>The two old jobs of every merc and every captive, woman and man. Each job becomes one story.</p>
<div class="pick"><label>Background<select id="b"><option value="">All backgrounds</option>{opt(B)}</select></label><label>Archetype<select id="a"><option value="">All archetypes</option>{opt(sorted(A))}</select></label></div></header>
<main><section><p id="sum" aria-live="polite"></p><div class="scroll"><table class="stack"><thead><tr><th id="h"></th><th>Merc, woman</th><th>Merc, man</th><th>Captive, woman</th><th>Captive, man</th></tr></thead><tbody id="r"></tbody></table></div></section></main>''', t, flags=re.S)
t = re.sub(r'(name="claude:search" content=")[^"]*', r'\1A table to read: for each character archetype and each of 38 backgrounds of the fantasy mercenary game Fort Misfits, the old jobs that its background stories will tell about, for mercenaries and captives, women and men. Two pickers, one for the background and one for the archetype, on brown and cream paper.', t)
t = t.replace('</style>', '''main{display:block}section{background:var(--pap);border-radius:6px;padding:16px 20px}.pick{display:flex;flex-wrap:wrap;gap:16px;margin-top:16px}label{display:grid;gap:4px;font-weight:700}select{font:inherit;font-weight:400;min-height:44px;padding:6px 12px;border:1px solid var(--dim);border-radius:6px;background:var(--pap);color:var(--ink);min-width:min(260px,100%)}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:15px;line-height:1.5}th,td{text-align:left;vertical-align:top;padding:8px 10px;border-top:1px solid color-mix(in srgb,var(--dim) 45%,transparent)}thead th{border:0;color:var(--dim)}.name{font-weight:700}
@media(max-width:680px){.stack thead{display:none}.stack tr{display:block;padding:10px 0;border-top:1px solid var(--dim)}.stack td{display:block;border:0;padding:2px 0}.stack td:nth-child(n+2)::before{display:block;color:var(--dim);font-size:13px}.stack td:nth-child(2)::before{content:"Merc, woman"}.stack td:nth-child(3)::before{content:"Merc, man"}.stack td:nth-child(4)::before{content:"Captive, woman"}.stack td:nth-child(5)::before{content:"Captive, man"}.stack td:empty{display:none}}</style>''')
t = t.replace('</body>', '<script type="application/json" id="d">' + D + '''</script><script>{
const D=JSON.parse(document.getElementById('d').textContent),$=i=>document.getElementById(i),b=$('b'),a=$('a');b.value='0';
const row=(n,c)=>{const r=document.createElement('tr'),t=document.createElement('td');t.className='name';t.textContent=n;r.append(t);for(const x of c){const d=document.createElement('td');x.forEach((j,i)=>{if(i)d.append(document.createElement('br'));d.append(D.w[j])});r.append(d)}return r};
const draw=()=>{const B=b.value===''?D.b.map((_,i)=>i):[+b.value],A=a.value===''?D.a.map((_,i)=>i):[+a.value],out=[],n=new Map;let all=0;
for(const i of B)for(const k of A){const c=D.t[D.b[i]][k];for(const x of c)for(const j of x){n.set(j,(n.get(j)||0)+1);all++}if(out.length<400)out.push(row(B.length>1&&A.length>1?D.b[i]+', '+D.a[k]:B.length>1?D.b[i]:D.a[k],c))}
$('h').textContent=B.length>1?'Background':'Archetype';$('r').replaceChildren(...out);
const top=[...n].sort((x,y)=>y[1]-x[1]).slice(0,8).map(([j,c])=>D.w[j]+' ('+c+')').join(', ');
$('sum').textContent=all.toLocaleString('en')+' jobs, '+n.size.toLocaleString('en')+' of them different.'+(A.length>1?' Used most: '+top+'.':'')+(B.length*A.length>400?' The first 400 rows are shown: pick a background or an archetype.':'')};
b.onchange=a.onchange=draw;draw()}</script></body>''')
open(O + '/index.html', 'w').write(t); print(len(B), 'backgrounds,', len(t) >> 10, 'KB,', sum(len(c) for r in T.values() for x in r for c in x), 'jobs,', len(W), 'different')

"""The tab "All texts" of the voices page: every set, by person or by noise (E-0749 page.py imports it)"""
import write, variety as V
S = write.DONE | write.new(); K = list(V.KINDS)
def who(p): return (lambda s: s[0].upper()+s[1:])(p.replace('thrall: ', ''))+(' (thrall)' if 'thrall' in p else '')
row = lambda w: [[[t, d] if d else [t] for t, d in S[w][k]] for k in K] if w in S else None
G = {}
for p, d in V.voices.DOC.items(): G.setdefault(d['family'], []).append([who(p), d['who'], d['talks'], row((p, 'man')), row((p, 'woman')), *[x or '' for x in V.voices.V[p]]])
TAB = dict(id='texts', name='All texts', kind='texts', lead=f'The words of all {len(S)} sets, 50 clips each. Pick a person to read their whole set, or a noise to see what everybody says for it. The small words beside a line are the direction; most lines have none. A cheap reader who saw the sets without their names picked the right person at the first try for 369 of 379.', noises=K, groups=list(G.items()))
JS = r"""
const TX={w:'',n:'Hello'},tc=L=>L?L.map(x=>`<q>${e(x[0])}${x[1]?`<small>${e(x[1])}</small>`:''}</q>`).join(''):'';
function texts(t){const P=t.groups.flatMap(g=>g[1]),r=P.find(p=>p[0]===TX.w),T=(h,b)=>`<table class="d"><thead><tr><th>${h}</th><th>Him</th><th>Her</th></tr></thead><tbody>${b}</tbody></table>`,R=(a,x,y)=>`<tr><td><b>${e(a)}</b></td><td data-l="Him">${x}</td><td data-l="Her">${y}</td></tr>`;
const body=r?`<h2>${e(r[0])}</h2><p class="lead">${e(r[1])}</p><p class="lead"><b>Talks:</b> ${e(r[2])}</p>`+T('Noise',`<tr><td><b>The voice</b></td><td data-l="Him">${e(r[5])}</td><td data-l="Her">${e(r[6])}</td></tr>`+t.noises.map((n,i)=>R(n,r[3]?tc(r[3][i]):'',r[4]?tc(r[4][i]):'')).join('')):t.groups.map(([g,L])=>`<h2>${e(g)}</h2>`+T('Who',L.map(p=>{const i=t.noises.indexOf(TX.n);return R(p[0],p[3]?tc(p[3][i]):'',p[4]?tc(p[4][i]):'')}).join(''))).join('');
$('out').onclick=null;$('out').innerHTML=`<p class="lead">${e(t.lead)}</p><div class="pick"><label>Who <select id="tw"><option value="">Everybody, one noise</option>${t.groups.map(([g,L])=>`<optgroup label="${e(g)}">${L.map(p=>`<option${p[0]===TX.w?' selected':''}>${e(p[0])}</option>`).join('')}</optgroup>`).join('')}</select></label>${r?'':`<label>Noise <select id="tn">${t.noises.map(n=>`<option${n===TX.n?' selected':''}>${e(n)}</option>`).join('')}</select></label>`}${r?`<button class="nx" data-d="-1">Previous</button><button class="nx" data-d="1">Next</button>`:''}</div>${body}`;
$('tw').onchange=v=>{TX.w=v.target.value;texts(t)};if($('tn'))$('tn').onchange=v=>{TX.n=v.target.value;texts(t)};document.querySelectorAll('.nx').forEach(b=>b.onclick=()=>{const i=P.indexOf(r)+ +b.dataset.d;TX.w=P[(i+P.length)%P.length][0];texts(t)})}
"""
CSS = '.pick{display:flex;flex-wrap:wrap;gap:10px 18px;margin:12px 0;align-items:end}.pick select,.nx{font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:6px;min-height:44px;padding:6px 12px;max-width:100%}.nx{cursor:pointer}\n'

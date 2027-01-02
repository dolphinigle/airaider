"""The tab "Hear everybody": each recorded set as one sound file with the places of its clips.  python3 hear.py -> E-0749 raw/page/v/<who>.json, v/kind-<noise>.json (only what is new; --again: all. 40k a second: at 48k the page is over the 256 MiB that an artifact holds)"""
import json, base64, subprocess, sys, concurrent.futures as cf, bulk, check, variety as V, texts, write
P = V.E9/'raw/page/v'; P.mkdir(parents=True, exist_ok=True); ACROSS = ['Hello', 'Telling', 'Thankful', 'Laughing', 'Angry', 'Attacking', 'Knocked out']; GAP = 24000//10
done = [s for s, x in bulk.ST['sets'].items() if x['state'] == 'done']
_D = list(V.voices.DOC); PACK = {f'p{i//5+1:02d}': [bulk.slug((p, g)) for p in _D[i:i+5] for g in ('man', 'woman') if (p, g) in bulk.S] for i in range(0, len(_D), 5)}
def sprite(L, out):
    """L: (key, wav, share of the set's loudest)"""
    if '--again' not in sys.argv and out.exists() and all(out.stat().st_mtime > f.stat().st_mtime for _, f, _ in L): return
    A = {k: check.trim(*check.pcm(f)) for k, f, _ in L}; top = {}
    for k, _, g in L: top[g] = max(top.get(g, 1), A[k][1])
    a = check.array.array('h'); o = {}
    for k, _, g in L:
        x, m = A[k]; f = 28000/top[g]*(1 if m > .3*top[g] else min(2, .3*top[g]/max(m, 1))); o[k] = [round(len(a)/24000, 3), round(len(x)/24000, 2)]; a.extend(max(-32768, min(32767, int(v*f))) for v in x); a.extend([0]*GAP)
    b = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '40k', '-f', 'mp3', '-'], input=a.tobytes(), capture_output=True, check=True).stdout
    out.write_text(json.dumps(dict(a=base64.b64encode(b).decode(), o=o)))
def one(s): sprite([(c, bulk.O/s/f'{c}.wav', 0) for c in bulk.clips(s) if (bulk.O/s/f'{c}.wav').exists()], P/f'{s}.json'); return s
if __name__ == '__main__':
    with cf.ProcessPoolExecutor(3) as ex: list(ex.map(one, done)); list(ex.map(sprite, [[(s, bulk.O/s/f"{bulk.kid(k, 0)}.wav", s) for s in done if (bulk.O/s/f"{bulk.kid(k, 0)}.wav").exists()] for k in ACROSS], [P/f"kind-{k.lower().replace(' ', '-')}.json" for k in ACROSS]))
    for n, L in PACK.items():   # five people a file, so that the page has some forty files, not 383
        F = [P/f'{s}.json' for s in L if s in done]; q = V.E9/'raw/page/h'/f'{n}.json'; q.parent.mkdir(exist_ok=True)
        if F: q.write_text('{'+','.join(f'"{f.stem}":{f.read_text()}' for f in F)+'}')
    for k in ACROSS: f = P/f"kind-{k.lower().replace(' ', '-')}.json"; (V.E9/'raw/page/h'/f.name).write_text('{"'+f.stem+'":'+f.read_text()+'}')
    print(len(done), 'sets', round(sum(f.stat().st_size for f in P.glob('*.json'))/1e6), 'MB')
G = {}
for p, d in V.voices.DOC.items(): G.setdefault(d['family'], []).append([texts.who(p), d['who'], *[(lambda s: [s, bulk.say((p, g)), [[[t, x] if x else [t] for t, x in write_[k]] for k in V.KINDS]] if s in done else None)(bulk.slug((p, g))) if (write_ := bulk.S.get((p, g))) else None for g in ('man', 'woman')]])
TAB = dict(pack={s: n for n, L in PACK.items() for s in L if s in done}, id='all', name='Hear everybody', kind='hear', lead=f'{len(done)} of the 377 voices, 50 clips each. Pick a person and press a line, or Play all. Without a person: everybody says the same kind of thing, to compare the voices.', noises=list(V.KINDS), across=ACROSS, groups=list(G.items()))
JS = r"""
const HE={w:'',n:'Hello',c:{}};let AC,HS,HT;
const hload=async f=>{if(!HE.c[f]){const u=HE.p[f]||f;HE.r=HE.r||{};if(!HE.r[u]){const r=await fetch('h/'+u+'.json');if(!r.ok)throw 0;HE.r[u]=await r.json()}const j=HE.r[u][f],b=Uint8Array.from(atob(j.a),c=>c.charCodeAt(0));AC=AC||new AudioContext();HE.c[f]={b:await AC.decodeAudioData(b.buffer),o:j.o}}return HE.c[f]};
const hstop=()=>{HT=null;if(HS){HS.onended=null;try{HS.stop()}catch(x){}HS=null}document.querySelectorAll('.hb.on').forEach(b=>b.classList.remove('on'))};
async function hplay(b,next){hstop();const me=HT={};b.classList.add('on');try{const s=await hload(b.dataset.f),o=s.o[b.dataset.k];if(HT!==me)return;if(!o){b.classList.remove('on');return}await AC.resume();HS=AC.createBufferSource();HS.buffer=s.b;HS.connect(AC.destination);HS.onended=()=>{b.classList.remove('on');if(HT===me&&!next)HT=null;if(HT===me&&next)setTimeout(()=>{if(HT===me)next()},250)};HS.start(0,o[0],o[1]+.05)}catch(x){b.classList.remove('on');b.title='Could not load';}}
const hkey=(n,i)=>n.toLowerCase().replaceAll(' ','-')+'-'+(i+1);
function hear(t){HE.p=t.pack;hstop();const P=t.groups.flatMap(g=>g[1]),r=P.find(p=>p[0]===HE.w),B=(f,k,x)=>`<button class="hb" data-f="${f}" data-k="${k}">${e(x[0])}${x[1]?`<small>${e(x[1])}</small>`:''}</button>`,
T=(h,b)=>`<table class="d"><thead><tr><th>${h}</th><th>Him</th><th>Her</th></tr></thead><tbody>${b}</tbody></table>`,R=(a,x,y)=>`<tr><td><b>${e(a)}</b></td><td data-l="Him">${x}</td><td data-l="Her">${y}</td></tr>`,S=(p,i)=>p?p[2][i].map((x,j)=>B(p[0],hkey(t.noises[i],j),x)).join(''):'',ix=t.noises.indexOf(HE.n);
const body=r?`<h2>${e(r[0])}</h2><p class="lead">${e(r[1])}</p>`+T('Noise',`<tr><td><b>The voice</b></td>${[2,3].map(g=>`<td data-l="${g>2?'Her':'Him'}">${r[g]?e(r[g][1])+`<br><button class="nx pa" data-f="${r[g][0]}">Play all</button>`:''}</td>`).join('')}</tr>`+t.noises.map((n,i)=>R(n,S(r[2],i),S(r[3],i))).join('')):t.groups.map(([g,L])=>`<h2>${e(g)}</h2>`+T('Who',L.map(p=>R(p[0],...[2,3].map(q=>p[q]?B('kind-'+HE.n.toLowerCase().replaceAll(' ','-'),p[q][0],p[q][2][ix][0]):''))).join(''))).join('');
$('out').onclick=v=>{const b=v.target.closest('button');if(!b)return;if(b.classList.contains('hb'))b.classList.contains('on')?hstop():hplay(b);if(b.classList.contains('pa')){const L=[...document.querySelectorAll(`.hb[data-f="${b.dataset.f}"]`)];if(HT){hstop();return}const go=i=>{if(L[i]){L[i].scrollIntoView({block:'nearest'});hplay(L[i],()=>go(i+1))}};go(0)}};
$('out').innerHTML=`<p class="lead">${e(t.lead)}</p><div class="pick"><label>Who <select id="hw"><option value="">Everybody, one noise</option>${t.groups.map(([g,L])=>`<optgroup label="${e(g)}">${L.map(p=>`<option${p[0]===HE.w?' selected':''}>${e(p[0])}</option>`).join('')}</optgroup>`).join('')}</select></label>${r?`<button class="nx st" data-d="-1">Previous</button><button class="nx st" data-d="1">Next</button>`:`<label>Noise <select id="hn">${t.across.map(n=>`<option${n===HE.n?' selected':''}>${e(n)}</option>`).join('')}</select></label>`}</div>${body}`;
$('hw').onchange=v=>{HE.w=v.target.value;hear(t)};if($('hn'))$('hn').onchange=v=>{HE.n=v.target.value;hear(t)};document.querySelectorAll('.st').forEach(b=>b.onclick=v=>{v.stopPropagation();const i=P.indexOf(r)+ +b.dataset.d;HE.w=P[(i+P.length)%P.length][0];hear(t)})}
"""
CSS = '.hb{display:block;width:100%;text-align:left;font:inherit;font-weight:700;color:var(--ink);background:var(--say);border:1px solid var(--line);border-radius:6px;min-height:40px;padding:6px 12px;margin:0 0 6px;cursor:pointer}.hb small{display:inline;margin-left:8px;font-weight:400;color:var(--dim)}.hb.on{border-color:var(--hot);outline:2px solid var(--hot)}\n'

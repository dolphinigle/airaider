"""The page: the noises and the voices of E-0749 as the first two tabs, E-0748's clips after them -> raw/page"""
import json, sys, shutil, re, collections, pathlib
H = pathlib.Path(__file__).resolve().parent; E8 = next(H.parent.glob('E-0748*')); O = H/'raw/page'; O.mkdir(parents=True, exist_ok=True)
import noises, voices
old = (E8/'raw/page/index.html').read_text(); m = re.search(r'const D=(\[.*?\]),\$=i=>', old, re.S); D = json.loads(m[1].replace('<\\/', '</'))
for t in D: t['name'] = 'Test: '+t['name'].replace('Tsundere: ', 'tsundere, ')
F = collections.OrderedDict()
for k, (a, b) in voices.V.items(): F.setdefault(voices.DOC[k]['family'], []).append([k.replace('thrall: ', ''), voices.DOC[k]['who'].split('. ')[0].rstrip('.')+'.', a, b])
new = [dict(id='noises', name='The noises', kind='noises', lead=f"{noises.KINDS} kinds, {noises.CLIPS} clips for each personality and disposition, him and her. In a dialogue one clip plays as somebody starts to speak, as in Fire Emblem Awakening.", groups=noises.N),
 dict(id='voices', name='The voices', kind='voices', lead=f'How each of them sounds: {sum(bool(x) for p in voices.V.values() for x in p)} voices. Texture instead of accents (raspy, husky, breathy, nasal); only the outsider and the country soul keep an accent. These are the exact words Gemini gets to make the voice.', groups=list(F.items()))]
import record, check, base64, subprocess
C = {}
for k in record.J:
    if (record.O/f'{k}.wav').exists(): a, r = check.pcm(record.O/f'{k}.wav'); C[k] = (*check.trim(a, r), r)
if C:
    top = max(m for _, m, _ in C.values())
    def mp3(k):
        a, m, r = C[k]; g = 28000/top*(1 if m > .3*top else min(2, .3*top/max(m, 1))); pcm = check.array.array('h', (max(-32768, min(32767, int(v*g))) for v in a)).tobytes()
        return base64.b64encode(subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 's16le', '-ar', str(r), '-ac', '1', '-i', '-', '-b:a', '80k', '-f', 'mp3', '-'], input=pcm, capture_output=True, check=True).stdout).decode()
    (O/'full.json').write_text(json.dumps({k: mp3(k) for k in C}))
    key = lambda n, i: f"{n.lower().replace(' ', '-')}-{i+1}"; secs = lambda k: round(len(C[k][0])/C[k][2], 1) if k in C and C[k][1] > 300 else 0
    new.append(dict(id='full', name='Hear the tsundere', lead='Her noises outside of fights, first takes, nothing picked. The fight noises have their own tab.', cols=[], n=4, rows=[dict(name=g[0], c=[dict(id=key(r[0], i), label=r[0], text=x[0], dir=x[1], s=secs(key(r[0], i))) for r in g[2] for i, x in enumerate(r[5])]) for g in noises.N[:2]]))
    import attack
    was = {'attack-1': 'a short, sharp cry of effort', 'attack-2': 'a quick, fierce cry of effort', 'attack-3': 'a cry of effort with all her strength', 'a-big-blow-1': 'a fierce shout at full strength', 'a-big-blow-2': 'a long battle cry at full strength', 'hurt-1': 'a sharp grunt of pain', 'hurt-3': 'an annoyed hiss of pain'}
    if all((attack.O/f'{k}.wav').exists() for k in attack.J):
        for k in attack.J: a, r = check.pcm(attack.O/f'{k}.wav'); C[f'f{k}'] = (*check.trim(a, r), r)
        top = max(m for _, m, _ in C.values()); W = {}
        for k, (t, d) in attack.J.items(): W.setdefault(t, []).append(dict(id=f'f{k}', text=t, dir=d, s=secs(f'f{k}')))
        kind = lambda t: 'Knocked out: a last line in words' if '...' in t else 'A big blow' if t in ('Take this!', 'HAAAH!') else 'Hurt' if t in ('Ngh!', 'Agh!', 'Gah!', 'Tch!') else 'Attack'
        R = collections.OrderedDict((n, []) for n in ('Attack', 'A big blow', 'Hurt', 'Knocked out: a last line in words'))
        for t, L in W.items():
            o = attack.OLD.get(t); R[kind(t)] += [dict(x, label=n) for x, n in zip(L, ('New, 1', 'New, 2'))]+[dict(id=o, label='Before', text=t, dir=was[o], s=secs(o)) if o else dict(id='', label='Before', text=t, dir='A new noise.', s=0)]
        new.append(dict(id='fight', name='Fight noises again', lead='Now the direction says what is happening: she attacks, she is hit, she falls. Two ways of saying it, beside the clip from before.', cols=[], n=3, rows=[dict(name=n, c=c) for n, c in R.items()]))
        (O/'fight.json').write_text(json.dumps({x['id']: mp3(x['id']) for c in R.values() for x in c if x['id']}))
h = old[:m.start(1)]+json.dumps(new+D, ensure_ascii=False).replace('</', '<\\/')+old[m.end(1):]
h = h.replace('<title>Voices by direction</title>', '<title>The voices of v6</title>').replace('<h1>Voices by direction</h1><p>Under each button is the exact direction the clip was given. First takes, nothing picked.</p>', '<h1>The voices of v6</h1><p>What they say and when, how each of them sounds, and the test clips so far.</p>')
h = h.replace('</style>', '''table{border-collapse:collapse;width:100%}th{text-align:left;font-weight:500;color:var(--dim);font-size:15px}td,th{padding:9px 16px 9px 0;border-bottom:1px solid var(--line);vertical-align:top}td>b{font-size:18px}td small{display:block;color:var(--dim);font-size:15px}.new{font-weight:700;font-size:14px;color:var(--hot);margin-left:7px}td q{display:block;font-weight:700;quotes:none}td q small{font-weight:400;display:inline;margin-left:6px}
.find{font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:6px;min-height:44px;padding:6px 12px;width:min(340px,100%);margin-top:8px}.n td:nth-child(1){width:15%}.n td:nth-child(2){width:27%}.n td:nth-child(3){width:15%}.n td:nth-child(4){width:6%}.v td:nth-child(1){width:34%}.v td{width:33%}
@media(max-width:720px){tbody,tr,td{display:block;width:auto!important}thead{display:none}tr{border-bottom:1px solid var(--line);padding:10px 0}td{border:0;padding:3px 0}td[data-l]:not(:empty)::before{content:attr(data-l)": ";color:var(--dim)}td q{display:block}}
</style>''')
h = h.replace("function tab(){", """const noises=t=>t.groups.map(g=>`<h2>${e(g[0])}</h2><p class="lead" style="margin:0 0 4px">${e(g[1])}</p><table class="n"><thead><tr><th>Noise</th><th>Where it is used</th><th>How often</th><th>Clips</th><th>The tsundere, as an example</th></tr></thead><tbody>${g[2].map(r=>`<tr><td><b>${e(r[0])}</b>${r[1]?`<span class="new">${r[1]>1?'Idea':'New'}</span>`:''}</td><td>${e(r[2])}</td><td data-l="How often">${e(r[3])}</td><td data-l="Clips">${r[4]}</td><td>${r[5].map(x=>`<q>${e(x[0])}<small>${e(x[1])}</small></q>`).join('')}</td></tr>`).join('')}</tbody></table>`).join('');
const voices=(t,f)=>t.groups.map(([n,L])=>[n,L.filter(r=>!f||r.join(' ').toLowerCase().includes(f))]).filter(g=>g[1].length).map(([n,L])=>`<h2>${e(n)}</h2><table class="v"><thead><tr><th>Who</th><th>Him</th><th>Her</th></tr></thead><tbody>${L.map(r=>`<tr><td><b>${e(r[0][0].toUpperCase()+r[0].slice(1))}</b><small>${e(r[1])}</small></td><td data-l="Him">${e(r[2])}</td><td data-l="Her">${e(r[3])}</td></tr>`).join('')}</tbody></table>`).join('')||'<p>Nothing found.</p>';
function tab(){""")
h = h.replace(" $('out').innerHTML=`<p class=\"lead\">${e(t.lead)}</p>${t.n?", " if(t.kind){$('out').onclick=null;$('out').innerHTML=`<p class=\"lead\">${e(t.lead)}</p>`+(t.kind==='noises'?noises(t):`<input class=\"find\" id=\"find\" type=\"search\" placeholder=\"Find a personality, a word, an accent\" aria-label=\"Find\"><div id=\"list\">${voices(t)}</div>`);if($('find'))$('find').oninput=v=>{$('list').innerHTML=voices(t,v.target.value.trim().toLowerCase())};return}\n $('out').innerHTML=`<p class=\"lead\">${e(t.lead)}</p>${t.n?")
assert 'if(t.kind)' in h and 'const noises' in h and 'The voices of v6</h1>' in h
(O/'index.html').write_text(h)
for f in (E8/'raw/page').glob('*.json'): shutil.copy(f, O/f.name)
print(len(h)//1024, 'KB', [t['name'] for t in new+D])

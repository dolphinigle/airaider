"""The page: the noises and the voices of E-0749 as the first two tabs, E-0748's clips after them -> raw/page"""
import json, sys, shutil, re, collections, pathlib
H = pathlib.Path(__file__).resolve().parent; E8 = next(H.parent.glob('E-0748*')); O = H/'raw/page'; O.mkdir(parents=True, exist_ok=True)
import noises, voices
old = (E8/'raw/page/index.html').read_text(); m = re.search(r'const D=(\[.*?\]),\$=i=>', old, re.S); D = json.loads(m[1].replace('<\\/', '</'))
for t in D: t['name'] = 'Test: '+t['name'].replace('Tsundere: ', 'tsundere, ')
F = collections.OrderedDict()
for k, (a, b) in voices.V.items(): F.setdefault(voices.DOC[k]['family'], []).append([k.replace('thrall: ', ''), voices.DOC[k]['who'].split('. ')[0].rstrip('.')+'.', a, b])
sys.path.insert(0, str(next(H.parent.glob('E-0751*')))); import keywords; KR = keywords.read()
KEYS = [[g, [[w, sum(w in x[1] for x in KR.values() if x)] for w in ws.split(', ')]] for g, ws in keywords.KEYWORDS.items()]
new = [dict(id='noises', name='The noises', kind='noises', lead=f"{noises.KINDS} kinds, {noises.CLIPS} clips for each personality and disposition, him and her. In a dialogue one clip plays as somebody starts to speak, as in Fire Emblem Awakening.", groups=noises.N),
 dict(id='voices', name='The voices', kind='voices', lead=f'Written from scratch: for each person an age, two or three keywords from the list below, and the personality. {sum(bool(x) for p in voices.V.values() for x in p)} voices; each sentence is word for word what Gemini gets. Every keyword is one you heard and approved, except robotic. Four voices are already accepted and stay as they were: tsundere her, grump him, Still in charge him, Defiant her. Press a keyword to see who has it.', keys=KEYS, groups=list(F.items()))]
import record, check, base64, subprocess
C = {}
for k in record.J:
    if (record.O/f'{k}.wav').exists(): a, r = check.pcm(record.O/f'{k}.wav'); C[k] = (*check.trim(a, r), r)
if C:
    top = max(m for _, m, _ in C.values())
    def mp3(k):
        a, m, r = C[k]; g = 28000/top*(1 if m > .3*top else min(2, .3*top/max(m, 1))); pcm = check.array.array('h', (max(-32768, min(32767, int(v*g))) for v in a)).tobytes()
        return base64.b64encode(subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 's16le', '-ar', str(r), '-ac', '1', '-i', '-', '-b:a', '80k', '-f', 'mp3', '-'], input=pcm, capture_output=True, check=True).stdout).decode()
    from concurrent.futures import ThreadPoolExecutor
    def mp3s(K):
        with ThreadPoolExecutor(3) as ex: return dict(zip(K, ex.map(mp3, K)))
    (O/'full.json').write_text(json.dumps(mp3s([k for k in C])))
    key = lambda n, i: f"{n.lower().replace(' ', '-')}-{i+1}"; secs = lambda k: round(len(C[k][0])/C[k][2], 1) if k in C and C[k][1] > 300 else 0
    new.append(dict(id='full', name='Hear the tsundere', lead='Her noises outside of fights, first takes, nothing picked. The fight noises have their own tab.', cols=[], n=4, rows=[dict(name=g[0], c=[dict(id=key(r[0], i), label=r[0], text=x[0], dir=x[1], s=secs(key(r[0], i))) for r in g[2] for i, x in enumerate(r[5])]) for g in noises.N[:2]]))
    import fight
    if all((fight.O/f'{k}.wav').exists() for k in fight.J):
        for k in fight.J: a, r = check.pcm(fight.O/f'{k}.wav'); C[k] = (*check.trim(a, r), r)
        top = max(m for _, m, _ in C.values())
        new.append(dict(id='fight', name='Fight noises', lead='Bare directions now: "attacking an enemy", "hit by an enemy". The same words asked for twice, to hear how much two takes differ.', cols=[], n=4, rows=[dict(name=r[0], c=[dict(id=k, label=f'Take {t}', text=x[0], dir=x[1], s=secs(k)) for i, x in enumerate(r[5]) for t in (1, 2) for k in [f"s-{r[0].lower().replace(' ', '-')}-{i+1}-{t}"]]) for r in fight.G[2]]))
        (O/'fight.json').write_text(json.dumps(mp3s([k for k in fight.J])))
import sets
for w, L in sets.S.items():  # a tab for each recorded set
    n = sets.slug(w); K = {k: sets.O/'clips'/f'{k}.wav' for k in sets.J if k.startswith(n+'_')}
    if not all(f.exists() for f in K.values()): continue
    for k, f in K.items(): a, r = check.pcm(f); C[k] = (*check.trim(a, r), r)
    top = max(C[k][1] for k in K)
    (O/f'{n}.json').write_text(json.dumps(mp3s([k for k in K])))
    name = w[0].replace('thrall: ', ''); name = name[0].upper()+name[1:]
    new.append(dict(id=n, name=name, lead=f"{'A thrall' if 'thrall' in w[0] else 'A merc'}, {'him' if w[1] == 'man' else 'her'}. The voice was asked for with: \"{voices.V[w[0]][w[1] == 'woman']}\" First takes, nothing picked.", cols=[], n=4, rows=[dict(name=g[0], c=[dict(id=k, label=r[0], text=x[0], dir=x[1] or 'No direction.', s=secs(k)) for r in g[2] for i, x in enumerate(L[r[0]]) for k in [f"{n}_{r[0].lower().replace(' ', '-')}-{i+1}"]]) for g in noises.N]))
import pool
new.insert(2, dict(id='pool', name='The pool', kind='pool', lead=f'{pool.COUNT} short words and noises to deal from when the table is filled, by kind and by manner of speaking. From the whole script of Fire Emblem Awakening: everyday words people open with, none of its lines. A + is mine, not found there.', groups=[[k, list(m.items())] for k, m in pool.P.items()]))
sys.path.insert(0, str(next(H.parent.glob('E-0751*')))); import tab, qualities, qtab; new.insert(0, tab.TAB)
if (qualities.O/'measure.json').exists():
    K = {k: qualities.O/'clips'/f'{k}.wav' for k in qualities.J}; K = {k: f for k, f in K.items() if f.exists()}
    for k, f in K.items(): a, r = check.pcm(f); C[k] = (*check.trim(a, r), r)
    top = max(C[k][1] for k in K); new_ = lambda k: qualities.V[qualities.J[k][0]][0] in ('Plain', *qualities.MORE); old_ = lambda k: qualities.V[qualities.J[k][0]][0] not in qualities.MORE
    (O/'words.json').write_text(json.dumps(mp3s([k for k in K if old_(k)])))
    new.insert(1, new.pop(next(i for i, t in enumerate(new) if t['id'] == 'voices'))); new.insert(2, dict(id='words', name='Which words work', lead='Gemini makes a voice from a sentence; this tests which words it plays. Every voice is "A man (woman) in his (her) thirties with a ... voice", with only the word changed. Start with Plain. The last six are whole characters with their own lines.', cols=[], n=3, rows=qtab.rows(secs)))
    if 'textured-man_1' in K: (O/'more.json').write_text(json.dumps(mp3s([k for k in K if new_(k)]))); new.insert(2, dict(id='more', name='More words', lead='Twelve of the keywords Google uses for its own voices, not heard before. As in the last test: only the word changes, and Plain is the same person without it.', cols=[], n=3, rows=qtab.rows(secs, True)))
import demo
K = {k: demo.O/'clips'/f'{k}.wav' for k in demo.J}
if all(f.exists() for f in K.values()):  # ten of the new voices to hear
    for k, f in K.items(): a, r = check.pcm(f); C[k] = (*check.trim(a, r), r)
    top = max(C[k][1] for k in K); (O/'demo.json').write_text(json.dumps(mp3s([k for k in K if demo.J[k][0] not in demo.M3])))
    new.insert(0, dict(id='demo', name='Ten voices', lead='Ten of the 383 new voices, four lines each; dumb muscle and sweetheart have a second try, first in the list. Under each name is the sentence Gemini made the voice from. First takes, nothing picked.', cols=[], n=4, rows=demo.rows(secs)))
import changes; new.insert(1, changes.TAB)
if 'demo' in [t['id'] for t in new]:
    (O/'demo3.json').write_text(json.dumps(mp3s([k for k in demo.J if demo.J[k][0] in demo.M3]))); new.insert(0, dict(id='demo3', name='Ten more voices', lead='Ten more, most of them changed by the tropes check, four lines each. Under each name is the sentence Gemini made the voice from. First takes, nothing picked.', cols=[], n=4, rows=demo.rows(secs, True)))
import quips
if all((demo.O/'clips'/f'{k}.wav').exists() for k in quips.J):
    K = {k: demo.O/'clips'/f'{k}.wav' for k in quips.J}
    for k, f in K.items(): a, r = check.pcm(f); C[k] = (*check.trim(a, r), r)
    top = max(C[k][1] for k in K); (O/'quips.json').write_text(json.dumps(mp3s([k for k in K])))
    new.insert(0, dict(id='quips', name='Quips', lead='The nervous, shy, scared, sad and thankful quips, written again so that they fit in front of any text: no meal, no reason, nobody named. Eight voices you know. First takes, nothing picked.', cols=[], n=4, rows=quips.rows(secs)))
import full, oneword
if all((demo.O/'clips'/f'{k}.wav').exists() for k in (*full.J, *oneword.ALL)):
    for n, (i, t) in enumerate(full.tabs(noises, oneword.now, lambda k: (oneword.ALL.get(k+'-word', full.J[k]) if oneword.USE else full.J[k])[2] or 'No direction.')):
        K = {k: demo.O/'clips'/f'{k}.wav' for k in map(oneword.now, full.J) if k.startswith(i+'_')}
        for k, f in K.items(): a, r = check.pcm(f); C[k] = (*check.trim(a, r), r)
        top = max(C[k][1] for k in K); (O/f'{i}.json').write_text(json.dumps(mp3s([k for k in K]))); new.insert(n, t | dict(rows=[r | dict(c=[c | dict(s=secs(c['id'])) for c in r['c']]) for r in t['rows']]))
import full2
if all((demo.O/'clips'/f'{k}.wav').exists() for k in full2.J):
    for n, (i, t) in enumerate(full2.tabs(noises)):
        K = {k: demo.O/'clips'/f'{k}.wav' for k in full2.J if k.startswith(i+'_')}
        for k, f in K.items(): a, r = check.pcm(f); C[k] = (*check.trim(a, r), r)
        top = max(C[k][1] for k in K); (O/f'{i}.json').write_text(json.dumps(mp3s(list(K)))); new.insert(n, t | dict(rows=[r | dict(c=[c | dict(s=secs(c['id'])) for c in r['c']]) for r in t['rows']]))
import texts; new.insert(0, texts.TAB)
import hear; new.insert(0, hear.TAB)
h = old[:m.start(1)]+json.dumps(new+D, ensure_ascii=False).replace('</', '<\\/')+old[m.end(1):]
h = h.replace('<title>Voices by direction</title>', '<title>The voices of v6</title><meta name="claude:search" content="All 377 voices of the game Airaider v6, to listen to: pick a person and press a line, or compare how everybody says the same thing. Tabs hold the texts, the voice table, the noises and the tests before them.">').replace('<h1>Voices by direction</h1><p>Under each button is the exact direction the clip was given. First takes, nothing picked.</p>', '<h1>The voices of v6</h1><p>What they say and when, how each of them sounds, and the test clips so far.</p>')
h = re.sub(r"\n<meta name=\"claude:search\" content=\"A listening page[^>]*>", "", h)
h = h.replace('</style>', texts.CSS+hear.CSS+'</style>').replace('</style>', '''table{border-collapse:collapse;width:100%}th{text-align:left;font-weight:500;color:var(--dim);font-size:15px}td,th{padding:9px 16px 9px 0;border-bottom:1px solid var(--line);vertical-align:top}td>b{font-size:18px}td small{display:block;color:var(--dim);font-size:15px}.new{font-weight:700;font-size:14px;color:var(--hot);margin-left:7px}td q{display:block;font-weight:700;quotes:none}td q small{font-weight:400;display:inline;margin-left:6px}
.find{font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:6px;min-height:44px;padding:6px 12px;width:min(340px,100%);margin-top:8px}.n td:nth-child(1){width:15%}.n td:nth-child(2){width:27%}.n td:nth-child(3){width:15%}.n td:nth-child(4){width:6%}.v td:nth-child(1){width:34%}.v td{width:33%}.p td:first-child{width:17%}.p p{margin:0 0 6px;max-width:none}.p small{display:inline-block!important;width:52px}
.keys{margin:12px 0 4px}.keys p{margin:0 0 4px;max-width:none;display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center}.keys small{width:130px;color:var(--dim);font-size:15px}.keys button{font:inherit;font-size:15px;min-height:34px;padding:3px 10px;border:1px solid var(--line);border-radius:6px;background:var(--say);color:var(--ink);cursor:pointer}.keys i{font-style:normal;color:var(--dim)}
.d td{width:39%}.d td:first-child{width:22%}.s td:last-child{width:28%}.c td{width:auto}.c td:first-child{width:14%}.c td:nth-child(2){width:27%}.c td:last-child{width:14%}summary{cursor:pointer;font-weight:700;font-size:18px;padding:12px 0;min-height:44px}
@media(max-width:720px){tbody,tr,td{display:block;width:auto!important}thead{display:none}tr{border-bottom:1px solid var(--line);padding:10px 0}td{border:0;padding:3px 0}td[data-l]:not(:empty)::before{content:attr(data-l)": ";color:var(--dim)}td q{display:block}}
</style>''')
h = h.replace('<h2>${e(r.name)}</h2><div', '<h2>${e(r.name)}</h2>${r.note?`<p class="lead">${e(r.note)}</p>`:""}<div')
h = h.replace("function tab(){", texts.JS+hear.JS+"""const noises=t=>t.groups.map(g=>`<h2>${e(g[0])}</h2><p class="lead" style="margin:0 0 4px">${e(g[1])}</p><table class="n"><thead><tr><th>Noise</th><th>Where it is used</th><th>How often</th><th>Clips</th><th>The tsundere, as an example</th></tr></thead><tbody>${g[2].map(r=>`<tr><td><b>${e(r[0])}</b>${r[1]?`<span class="new">${r[1]>1?'Idea':'New'}</span>`:''}</td><td>${e(r[2])}</td><td data-l="How often">${e(r[3])}</td><td data-l="Clips">${r[4]}</td><td>${r[5].map(x=>`<q>${e(x[0])}<small>${e(x[1])}</small></q>`).join('')}</td></tr>`).join('')}</tbody></table>`).join('');
const bold=(t,x)=>{const m=x.match(/^(.*? with an? )(.*?(?:voice|sound)(?: and a touch of vocal fry)?)(.*)$/);if(!m)return e(x);const k=t.keys.flatMap(g=>g[1].map(w=>w[0])).sort((a,b)=>b.length-a.length);return e(m[1])+e(m[2]).replace(new RegExp('(?<![\\\\w-])('+k.join('|')+')(?![\\\\w-])','g'),'<b>$1</b>')+e(m[3])};
const voices=(t,f)=>t.groups.map(([n,L])=>[n,L.filter(r=>!f||r.join(' ').toLowerCase().includes(f))]).filter(g=>g[1].length).map(([n,L])=>`<h2>${e(n)}</h2><table class="v"><thead><tr><th>Who</th><th>Him</th><th>Her</th></tr></thead><tbody>${L.map(r=>`<tr><td><b>${e(r[0][0].toUpperCase()+r[0].slice(1))}</b><small>${e(r[1])}</small></td><td data-l="Him">${bold(t,r[2])}</td><td data-l="Her">${bold(t,r[3])}</td></tr>`).join('')}</tbody></table>`).join('')||'<p>Nothing found.</p>';
const pool=t=>`<table class="p"><tbody>${t.groups.map(([k,m])=>`<tr><td><b>${e(k)}</b></td><td>${m.map(([a,w])=>`<p>${a==='any'?'':`<small>${e(a[0].toUpperCase()+a.slice(1))}</small> `}${w.map(e).join(' &nbsp;·&nbsp; ')}</p>`).join('')}</td></tr>`).join('')}</tbody></table>`;
function tab(){""")
h = h.replace(" $('out').innerHTML=`<p class=\"lead\">${e(t.lead)}</p>${t.n?", " if(t.kind==='hear'){hear(t);return}if(t.kind==='texts'){texts(t);return}if(t.kind){$('out').onclick=null;$('out').innerHTML=`<p class=\"lead\">${e(t.lead)}</p>`+(t.kind==='design'?t.html:t.kind==='noises'?noises(t):t.kind==='pool'?pool(t):`<input class=\"find\" id=\"find\" type=\"search\" placeholder=\"Find a personality or a word, such as raspy\" aria-label=\"Find\"><div class=\"keys\">${t.keys.map(([g,k])=>`<p><small>${e(g)}</small> ${k.map(([w,n])=>`<button data-k=\"${e(w)}\">${e(w)} <i>${n}</i></button>`).join('')}</p>`).join('')}</div><div id=\"list\">${voices(t)}</div>`);if($('find'))$('out').onclick=v=>{const b=v.target.closest('[data-k]');if(b){const f=$('find');f.value=f.value===b.dataset.k?'':b.dataset.k;f.oninput({target:f})}};if($('find'))$('find').oninput=v=>{$('list').innerHTML=voices(t,v.target.value.trim().toLowerCase())};return}\n $('out').innerHTML=`<p class=\"lead\">${e(t.lead)}</p>${t.n?")
MAIN = ['all', 'texts', 'voices', 'noises']
h = h.replace("$('nav').innerHTML=D.map(x=>", "hstop();const MN="+json.dumps(MAIN)+",IN=MN.includes(t.id);$('nav').innerHTML=D.filter(x=>MN.includes(x.id)).sort((a,b)=>MN.indexOf(a.id)-MN.indexOf(b.id)).map(x=>").replace("${e(x.name)}</a>`).join('');", "${e(x.name)}</a>`).join('')+`<select aria-label=\"Older tests\" onchange=\"location.hash=this.value\"><option value=\"\">Older tests</option>${D.filter(x=>!MN.includes(x.id)).map(x=>`<option value=\"${x.id}\"${x===t?' selected':''}>${e(x.name)}</option>`).join('')}</select>`;", 1)
h = h.replace('nav{position:sticky;top:0;z-index:2;', 'nav select{font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:6px;min-height:44px;padding:6px 10px;max-width:100%}nav{')
assert 'Older tests' in h
assert 'if(t.kind)' in h and 'const noises' in h and 'The voices of v6</h1>' in h
(O/'index.html').write_text(h)
for f in (E8/'raw/page').glob('*.json'): shutil.copy(f, O/f.name)
print(len(h)//1024, 'KB', [t['name'] for t in new+D])

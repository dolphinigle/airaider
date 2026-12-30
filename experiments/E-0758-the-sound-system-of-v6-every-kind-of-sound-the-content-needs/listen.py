"""The tab "Recordings" of the page "Every sound in the game" (E-0757 page.py asks for it): hear every cut sound, mark the wrong ones, copy the list.  raw/cut/cuts.json -> tab(), files()"""
import base64, html, json, pathlib, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
H = pathlib.Path(__file__).resolve().parent; O = H / 'raw/cut'; J = json.loads((O / 'cuts.json').read_text()); L = json.loads((H / 'list.json').read_text()); e = html.escape
U = {k.split('/', 1)[1] if k.startswith('sounds/') else k: v['n'] for k, v in json.loads((H / 'raw/uses.json').read_text()).items()}; AU = json.loads((H / 'raw/attack-uses.json').read_text())
HEAD = {'start': 'Attacks: how it starts', 'blow': 'Attacks: the blow', 'struck': 'Attacks: what is hit, or what they hit with', 'along': 'Attacks: what rattles along'}
def groups():
    """[(title, note, [(key, name)])], the most used first in each"""
    o = [(HEAD[p], [k for k in J if k.startswith(p + '/') and J[k]]) for p in HEAD]; use = lambda k: AU.get(k, 0) + (AU.get('touch/' + k.split('/')[1], 0) if k.startswith('struck/') else 0) if k.split('/')[0] in HEAD else U.get(k.replace('effect/', ''), 0)
    for pool, n in (('effects', 'effect'), ('ambience', 'ambience')):
        for c in dict.fromkeys(x['category'] for x in L[pool]): o.append((('Effects: ' if n == 'effect' else 'Ambience: ') + c.lower(), [f"{n}/{x['name']}" for x in L[pool] if x['category'] == c and J.get(f"{n}/{x['name']}")]))
    return [(t, sorted(k, key=lambda x: -use(x))) for t, k in o if k]
def mp3(k):
    f = O / 'mp3' / (k.replace('.ogg', '.mp3')); s = O / k
    if not f.exists() or f.stat().st_mtime < s.stat().st_mtime: f.parent.mkdir(parents=True, exist_ok=True); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(s), *(['-t', '20', '-af', 'afade=t=out:st=19:d=1', '-b:a', '64k'] if k.startswith('ambience') else ['-b:a', '80k']), str(f)], check=True)
    return base64.b64encode(f.read_bytes()).decode()
# whole attacks, put together as sound.md "How an attack plays" says: (name, start, blow, what they hit with, rattles along, body)
WHOLE = [('Iron hammer, chain on it', 'heavy swing', 'smash', 'metal', 'loose metal'), ('Wooden staff', 'heavy swing', 'smash', 'wood', ''), ('Sword', 'light swing', 'cut', '', ''), ('Spear, buckles jingling', 'thrust', 'stab', '', 'loose metal'), ('Fist', 'light swing', 'punch', '', ''), ('Charges and rams', 'rush', 'smash', 'wood', '')]
def pcm(k): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(O / k), '-ac', '1', '-ar', '44100', '-f', 'f32le', '-'], capture_output=True).stdout, 'f4').astype(float)
def whole(w, n):
    y = np.zeros(44100 * 2); g = lambda p, x: J.get(f'{p}/{x}') or []; peak = lambda x: int(np.argmax(np.convolve(x**2, np.ones(441), 'same')))
    def put(p, x, at, v):
        T = g(p, x)
        if T: a = pcm(T[n % len(T)]['f']); i = max(0, at - min(peak(a), 3500)); y[i:i + len(a)] += v * a[:len(y) - i]
    s = pcm(g('start', w[1])[n % len(g('start', w[1]))]['f']); land = peak(s) + 3500; y[:len(s)] += .5 * s
    put('blow', w[2], land, 1); put('struck', w[3], land + 300, .7) if w[3] else 0; put('along', w[4], land + 500, .4) if w[4] else 0; y = np.tanh(y * 1.1); y = y[:np.flatnonzero(np.abs(y) > .002)[-1] + 1]
    return base64.b64encode(subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', '44100', '-ac', '1', '-i', '-', '-b:a', '80k', '-f', 'mp3', '-'], input=y.astype('f4').tobytes(), capture_output=True, check=True).stdout).decode()
def write(out):
    """the sounds as data files of the page, one for each group"""
    [f.unlink() for f in out.glob('rec-*.json')]; W = [w for w in WHOLE if J.get('start/' + w[1]) and J.get('blow/' + w[2])]
    with ThreadPoolExecutor(3) as X:
        for i, (_, ks) in enumerate(groups()): fs = [d['f'] for k in ks for d in J[k]]; (out / f'rec-{i}.json').write_text(json.dumps(dict(zip(fs, X.map(mp3, fs)))))
        (out / 'rec-w.json').write_text(json.dumps({f'w{i}-{n}': whole(w, n) for i, w in enumerate(W) for n in range(3)}))
def tab():
    G = groups(); W = [w for w in WHOLE if J.get('start/' + w[1]) and J.get('blow/' + w[2])]; b = lambda fs, g: '<span class="tk">' + ''.join(f'<button data-g="{g}" data-f="{e(f)}">{n}</button>' for n, f in enumerate(fs, 1)) + '</span>'
    row = lambda k, name, fs, g: f'<div class="rr"><b>{e(name)}</b>{b(fs, g)}<label><input type="checkbox" data-k="{e(k)}">wrong</label></div>'
    o = '<p class="lead">Press a number to hear it. Each number is another version of the same sound; the game takes turns with them. Tick what is wrong, then press “Copy the list” and paste it to me.</p>'
    o += '<h2>Whole attacks</h2><p>Put together from the pieces below, as in a fight.</p><div class="rg">' + ''.join(row('whole attack/' + w[0], w[0], [f'w{i}-{n}' for n in range(3)], 'w') for i, w in enumerate(W)) + '</div>'
    for i, (t, ks) in enumerate(G): o += f'<h2>{e(t)}</h2><div class="rg">' + ''.join(row(k, k.split('/')[1], [d['f'] for d in J[k]], i) for k in ks) + '</div>'
    return o + '<div id="rbar"><span id="rn"></span><button id="rc">Copy the list</button></div>'
CSS = '''.rg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,350px),1fr));gap:0 34px}.rr{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:10px;align-items:center;border-top:1px solid var(--line);padding:6px 0;min-height:56px}.rr>b{font:700 19px/1.15 Alegreya,Georgia,serif}.rr:has(:checked)>b{color:var(--missing)}.tk{display:flex;gap:5px}.tk button{background:var(--btn);color:var(--bi);border-radius:6px;width:44px;height:44px;font-weight:700}.tk button.on{outline:3px solid #c98a1b;outline-offset:1px}.rr label{display:flex;gap:5px;align-items:center;min-height:44px;color:var(--mut)}.rr input{width:20px;height:20px;accent-color:var(--missing)}
#rbar{position:sticky;bottom:0;background:var(--bg);border-top:2px solid var(--ink);display:flex;gap:16px;align-items:center;padding:10px 0;margin-top:30px}#rbar[hidden]{display:none}#rc{background:var(--btn);color:var(--bi);border-radius:6px;min-height:44px;padding:8px 18px;font-weight:700}'''
JS = '''{const R=document.getElementById('rec'),D={},A=new Audio();let on=null;const off=()=>{on&&on.classList.remove('on');on=null},bar=R.querySelector('#rbar'),mk=()=>[...R.querySelectorAll('.rr input:checked')].map(i=>i.dataset.k);
const sv=()=>{const m=mk();bar.hidden=!m.length;R.querySelector('#rn').textContent=m.length+' marked wrong';try{localStorage.setItem('wrong-sounds',JSON.stringify(m))}catch{}};
try{const m=JSON.parse(localStorage.getItem('wrong-sounds')||'[]');R.querySelectorAll('.rr input').forEach(i=>i.checked=m.includes(i.dataset.k))}catch{}sv();R.addEventListener('change',sv);
R.addEventListener('click',async v=>{const b=v.target.closest('button');if(!b)return;if(b.id==='rc'){const t='Wrong sounds: '+mk().join('; ');try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch{prompt('Copy this:',t)}setTimeout(()=>b.textContent='Copy the list',1500);return}
const same=on===b;A.pause();off();if(same)return;on=b;b.classList.add('on');try{const j=await(D[b.dataset.g]??=fetch('rec-'+b.dataset.g+'.json').then(r=>r.json()));if(on!==b)return;A.src='data:audio/mpeg;base64,'+j[b.dataset.f];A.onended=off;await A.play()}catch(x){console.error(x);off()}})}'''

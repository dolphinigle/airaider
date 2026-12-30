"""Third pilot (the designer, 2026-12-30): each past is tied to a STYLE of the background, the exact job (Soldier: city guard), and says it. python3 pilot4.py -> raw/pilot4/past.json"""
import json, os, random, subprocess, tempfile, sys
from concurrent.futures import ThreadPoolExecutor
from write import rules, ROOT
from pilot3 import A, BG, D, TEN, SHAPE, fill, opening
H = os.path.dirname(os.path.abspath(__file__)); os.makedirs(H + '/raw/pilot4', exist_ok=True); T = json.load(open(ROOT + '/v5/src/engine/data/pools/trades.json'))
T['Outlaw'] = T['Thug'] + T['Bandit']; T['Traveler'] = T['Wanderer']; T['Beast Handler'] = BG['Beast Handler'][1].split(', ')  # v5's names; Beast Handler has no list yet
S = SHAPE.replace('2. PAST: one thing that happened to them before, picked from the list for their background and archetype.', '2. PAST: the job they had before, and one thing that happened to them in it, picked from the list for their background and archetype. The page shows that job beside the background: "Soldier: city guard".')
def prompt(k):
    L = []
    for i, (pid, arch, _) in list(enumerate(TEN))[k:k + 5]:
        b = D[pid]['bg']; r = random.Random(pid + '4'); L.append(f"{i + 1}. {b} ({BG[b][0]}) x {arch} ({A[arch]['who']})\n" + '\n'.join(f"   {s}: one of: {', '.join(r.sample(T[b], 5))}" for s in 'abc'))
    return S + """Write the PAST. For each pair below write 3, a, b and c.
- **The style** is the exact job, one to four plain words, such as "city guard" or "ship's cook". Take the one of the five offered that gives the best story with this archetype; use plainer words for it if it is hard to picture, or another job of that background if none suits.
- **The past says the job plainly near its start,** as something that is over: "In the past {he} was a city guard at a small harbour", "{He} used to cook for a ship's crew", "For years {he} guarded a town gate". Say it in a different way each time.
- **Then one particular thing that happened in that job, easy to picture, and what came of it.** It could only have happened to somebody with that job, and it went as it did because they are that kind of person. Show it in what they did; never name the archetype or describe the character. A player should be able to retell it and smile.
- Two or three short sentences, 25 to 45 words in all. The 3 are three different lives. Do not tell how they joined the company or were captured.

""" + '\n'.join(L) + '\n\nJSON lines only, one a story: {"n": 1, "s": "a", "style": "city guard", "past": ".."}'
def ask(k):
    f = f'{H}/raw/pilot4/past{k}.json'
    if not os.path.exists(f):
        u = prompt(k); r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'medium', '--system-prompt', 'You write the background stories of a fantasy game. The rules of good writing in it, from its designer:\n\n' + rules(), '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
        d = json.loads(r.stdout); json.dump([json.loads(l) for l in d['result'].splitlines() if l.startswith('{')], open(f, 'w'), indent=1, ensure_ascii=False); open(f[:-5] + '.txt', 'w').write(u); print(k, d['usage']['output_tokens'], 'tokens', f"${d['total_cost_usd']:.2f}", f"{d['duration_ms'] / 1000:.0f} s")
    return json.load(open(f))
def load():
    with ThreadPoolExecutor(2) as ex: return [x for y in ex.map(ask, (0, 5)) for x in y]
if __name__ == '__main__':
    R = load(); W = {k: {x['source']: x['why'] for x in json.load(open(f'{H}/raw/pilot3/{k}.json'))} for k in ('free', 'held')}; rnd = random.Random(5)
    for i, (pid, arch, name) in enumerate(TEN):
        p = D[pid]; k = 'held' if p['held'] else 'free'; print(f"\n[{p['bg']} x {arch}{', thrall' if p['held'] else ''}] {opening(name, p['line'])}")
        for x in R:
            if x['n'] == i + 1: s = rnd.choice(list(W[k])); print(f"   + ({x['style']}) {fill(x['past'], p['man'])} |{s}| {fill(rnd.choice(W[k][s]), p['man'])}")

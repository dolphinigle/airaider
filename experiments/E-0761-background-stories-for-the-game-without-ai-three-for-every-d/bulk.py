"""The full run's writer: pasts for a background x archetypes; the WRITER decides the job (the designer, 2026-12-30). python3 bulk.py RUN Background [--calls 0,1] -> raw/RUN/<Background>-<n>.json, ten archetypes a call"""
import argparse, json, os, random, subprocess, tempfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from write import rules
from pilot3 import A, BG, SHAPE
H = os.path.dirname(os.path.abspath(__file__)); PER = 10
S = SHAPE.replace('2. PAST: one thing that happened to them before, picked from the list for their background and archetype.', '2. PAST: the job they had before, and one thing that happened to them in it, picked from the list for their background and archetype. The page shows that job beside the background: "Soldier: city guard".')
def prompt(b, n):
    N = sorted(A); random.Random(b).shuffle(N); L = N[n * PER:n * PER + PER]
    return S + f"""Write the PAST for one background, **{b}**: {BG[b][0]} It covers: {BG[b][1]}, and jobs like them.

For each archetype below write 3 pasts, a, b and c.
- **First think of the story, then give it the job it needs.** The style is that exact job, one to four plain words a player knows, such as "city guard" for a Soldier or "ship's cook" for a Cook. It is truly a job of this background. All {len(L) * 3} here have different jobs, from the common to the unusual.
- **The past says the job plainly near its start,** as something that is over: "In the past {{he}} was a city guard at a small harbour", "{{He}} used to cook for a ship's crew", "For years {{he}} guarded a town gate". Say it in a different way each time.
- **Then one particular thing that happened in that job, easy to picture, and what came of it.** It could only have happened to somebody with that job, and it went as it did because they are that kind of person. Show it in what they did; never name the archetype or describe the character. A player should be able to retell it and smile.
- Two or three short sentences, 25 to 45 words in all. The 3 are three different lives. Do not tell how they joined the company or were captured.

""" + '\n'.join(f"{i + 1}. {a} ({A[a]['who']}{' Always a ' + {'man': 'man', 'woman': 'woman'}.get(A[a]['gender'], A[a]['gender']) + '.' if A[a]['gender'] != 'any' else ''})" for i, a in enumerate(L)) + '\n\nJSON lines only, one a story: {"n": 1, "s": "a", "style": "city guard", "past": ".."}', L
def ask(run, b, n):
    f = f'{H}/raw/{run}/{b}-{n:02d}.json'
    if not os.path.exists(f):
        os.makedirs(os.path.dirname(f), exist_ok=True); u, L = prompt(b, n)
        r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'medium', '--system-prompt', 'You write the background stories of a fantasy game. The rules of good writing in it, from its designer:\n\n' + rules(), '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
        d = json.loads(r.stdout); R = [json.loads(l) for l in d['result'].splitlines() if l.startswith('{')]
        for x in R: x['archetype'] = L[x['n'] - 1]
        json.dump(R, open(f, 'w'), indent=1, ensure_ascii=False); open(f[:-5] + '.txt', 'w').write(u); print(b, n, len(R), 'stories', d['usage']['output_tokens'], 'tokens', f"${d['total_cost_usd']:.2f}", f"{d['duration_ms'] / 1000:.0f} s")
    return json.load(open(f))
if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('run'); a.add_argument('bg'); a.add_argument('--calls', default='0,1'); a = a.parse_args()
    with ThreadPoolExecutor(4) as ex: R = [x for y in ex.map(lambda n: ask(a.run, a.bg, int(n)), a.calls.split(',')) for x in y]
    print(Counter(x['style'].lower() for x in R).most_common()); [print(f"\n{x['archetype']} ({x['style']}) {x['past']}") for x in R]

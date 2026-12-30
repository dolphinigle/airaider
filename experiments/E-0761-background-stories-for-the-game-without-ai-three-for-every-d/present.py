"""Can the picture's own line stand as the PRESENT sentence of a bio? python3 present.py -> raw/present.json (the 300 of fits.py, Opus low)"""
import json, os, subprocess, tempfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); S = json.load(open(H + '/raw/fits.json'))
Q = """Below are one-line descriptions of characters in a fantasy game, written for the artist. The game wants to reuse each line, unchanged but for its opening ("A weary catkin who has dug coal" becomes "NAME is a weary catkin who has dug coal"), as the middle sentence of a short biography: PAST (what they were before), PRESENT (this line: who they are now), REASON (why they joined the player's mercenary company, or how they were captured). The person has just been met; MERC = free, joining now; HELD = just captured, not yet part of any household.
Judge whether the line works there. use:
"ok" = true and natural as it stands.
"where" = it says something false for somebody just met: life in a household, an arena, a storehouse, a camp, with fellow thralls or comrades, or a fight or job for the company.
"past" = it already tells of their past, so it could repeat or contradict the PAST sentence.
"odd" = reads badly as biography for another reason; say why in "why" in under eight words.
JSON lines only: {"n": 1, "use": "ok"}

"""
def ask(k):
    u = Q + '\n'.join(f"{i + 1}. {'HELD' if p['held'] else 'MERC'}. {p['line']}" for i, p in enumerate(S[k:k + 75]))
    r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'low', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', ''], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
    return [(k, json.loads(l)) for l in json.loads(r.stdout)['result'].splitlines() if l.startswith('{')]
with ThreadPoolExecutor(4) as ex: R = [dict(S[k + x['n'] - 1], use=x['use'], why=x.get('why', '')) for y in ex.map(ask, range(0, 300, 75)) for k, x in y]
json.dump(R, open(H + '/raw/present.json', 'w'), indent=1)
for h in (False, True): print('HELD' if h else 'MERC', Counter(x['use'] for x in R if x['held'] == h))
for u in ('ok', 'where', 'past', 'odd'): print('\n' + u, *[f"{'H' if x['held'] else 'M'} {x['line']} {x['why']}" for x in R if x['use'] == u][:10], sep='\n  ')

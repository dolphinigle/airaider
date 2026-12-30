"""E-0676: does each sheet show its own rows? Haiku's free description (raw/play/check/other.json) against the texts, read by Opus low (point 3925), since `look` said OK to a picture of a terminal. other_match.py -> raw/play/check/match.json"""
import json, os, re, subprocess, tempfile, other
from concurrent.futures import ThreadPoolExecutor as T
import sys
S = other.sheets(); V = json.load(open('raw/play/check/other.json')); I = [i for i in S if i in V and (not sys.argv[1:] or i in sys.argv[1:])]; B = [I[k:k + 31] for k in range(0, len(I), 31)]
HEAD = """Each item is a sheet of game pictures: what it SHOULD show (rows with a left and a right picture) and what somebody who looked at it SAW, not knowing the text. Find the sheets that show something else than they should: another person or thing, a man where a woman should be or the reverse, another kind (elf, orc, wolf ..), a thing missing that the scene is about, a captive who is not bound at all. The viewer is not exact: other colours, clothes, hair, small props, a wrong guess at what is odd, or "fox" for a catfolk are fine. Answer with only JSON: a list of {"id": "...", "row": 1 or 2, "what": "one short sentence"}, only the sheets with such a difference, [] if none."""
def go(b):
    t = HEAD + '\n\n' + '\n\n'.join(f'## {i}\nSHOULD: ' + ' '.join(f"Row {k}: left: {d['before_art']} right: {d['after_art']}" for k, d in enumerate((json.load(open(f"{other.O}/{r['id']}.json")) for r in S[i]), 1)) + '\nSAW: ' + V[i]['free'].replace('\n', ' ') for i in b)
    o = subprocess.run(['claude', '-p', '--model', 'opus', '--effort', 'low', '--tools', '', '--system-prompt', 'You compare texts exactly.'], input=t, capture_output=True, text=True, cwd=tempfile.gettempdir(), timeout=400).stdout
    try: return json.loads(re.search(r'\[.*\]', o, re.S)[0])
    except Exception: return [dict(id=b[0], row=0, what='NO ANSWER for this batch: ' + o[:200])]
if __name__ == '__main__':
    with T(5) as x: R = [r for l in x.map(go, B) for r in l]
    json.dump(R, open('raw/play/check/match.json', 'w'), indent=1, ensure_ascii=False); print(len(I), 'read,', len(R), 'differ'); [print(r['id'], r['row'], r['what'][:220]) for r in R]

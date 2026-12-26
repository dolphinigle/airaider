"""python3 triage.py JOB..   Haiku reads the text of raw/bulk/JOB.txt (what was asked, what was seen) and names the drawings that may have failed; prints those reports only"""
import re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
Q = """Below are reports on drawings: what was asked, and what a viewer saw. A drawing FAILS only if: (a) the animal is a different kind, or its body is clearly wrong (extra or missing leg, head joined wrongly); (b) the main thing asked for (the weapon, tool or object) is missing, reads as something else, or is clearly broken or joined to the wrong place; (c) there are letters, a person, or a large solid black area; (d) the animal itself is cut off at an edge; (e) the main action asked for is not there, so the picture means something else.
These are NOT failures: no person though the file name says man or woman; "line art, not a woodcut"; plants, a tip of a weapon or a tail touching or running off an edge; hidden legs; faint strings; "unclear" or "hard to read" small parts; a weapon lying or leaning unheld. When the viewer is only unsure, do not list it.
Answer with one line for each failure and nothing else: ID | letter | reason in at most 12 words. If none: NONE.

"""
def one(j):
    t = open(f'raw/bulk/{j}.txt').read(); o = subprocess.run(['claude', '-p', '--model', 'haiku'], input=Q + t, capture_output=True, text=True, timeout=110).stdout; return t, [l for l in o.splitlines() if l.startswith('pd-')] , o
with ThreadPoolExecutor(5) as x:
    for j, (t, L, o) in zip(sys.argv[1:], x.map(one, sys.argv[1:])):
        print(f'##### {j}:', len(L) if L else o.strip()[:60])
        for l in L: i = l.split(' ')[0].strip('| '); m = re.search(rf'== {re.escape(i)} .*?(?=\n== |\Z)', t, re.S); print('>>', l, '\n', m[0] if m else '?', '\n')

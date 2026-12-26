"""Which icons read as another thing: python3 misread.py -> raw/icons/misread.txt. Haiku's blind names (look.json) against each type, judged in text by Opus (low); then Haiku's own BADs that are about more than a count"""
import json, os, subprocess, re
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__))); D = json.load(open('raw/icons/look.json')); T = {f'{r[0]}-{r[1]}-{r[2]}': r for r in json.load(open('table.json'))['rows']}
L = [i for i in T if i in D and T[i][2] != 1]; G = [L[n:n + 90] for n in range(0, len(L), 90)]
def ask(g):
    p = '''Icons of a fantasy game. For each: id | what it is meant to be | its look | what a viewer who was not told said it was | a second viewer's note.
Name only the icons that need a new drawing: the viewer took it for a DIFFERENT kind of thing, one a player would find wrong beside the type's name (a grindstone taken for a shield, stocks taken for a chest), or the note tells of a broken, cut off or missing main object, a stray hand or person, or readable letters.
Not these: a near name or a loose one (spellbook for cookbook, cauldron for pot, greatsword for sword, robe for coat), a true but partial description, wrong counts, small details, ornaments that differ, a note that writing is only wavy lines (that is as ordered).
Answer one line for each: id | in a few words what is wrong. If none, answer: none.

''' + '\n'.join(f'{i} | {T[i][3]} | {T[i][6]} | {D[i][0]} | {D[i][1]}' for i in g)
    o = subprocess.run(['/home/irvan/.local/bin/claude', '-p', '--model', 'opus', '--effort', 'low', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--system-prompt', 'You check game art lists. You answer in the exact form asked.'], input=p, capture_output=True, text=True, timeout=300).stdout
    return [l.strip() for l in o.splitlines() if l.split(' | ')[0].strip() in T]
with ThreadPoolExecutor(6) as ex: R = [l for x in ex.map(ask, G) for l in x]
open('raw/icons/misread.txt', 'w').write('\n'.join(R) + '\n'); print(len(L), 'read,', len(R), 'to redraw')
for l in R: i = l.split(' | ')[0]; print(l, '<', T[i][3], '|', D[i][0])

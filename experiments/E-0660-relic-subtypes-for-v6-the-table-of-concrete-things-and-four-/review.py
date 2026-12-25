"""Fresh readers over the finished table. python3 review.py sense|alike -> raw/table/review-<what>.txt, lines: ID | why (ID = effect.star.n)"""
import collections, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__))); import table
def ask(p, sysp, effort='low'): return subprocess.run(['/home/irvan/.local/bin/claude', '-p', '--model', 'opus', '--effort', effort, '--tools', '', '--no-session-persistence', '--setting-sources', '', '--system-prompt', sysp], input=p, capture_output=True, text=True, timeout=500, cwd='/tmp').stdout
R = list(table.rows()); ID = lambda r: f'{r[0]}.{r[1]}.{r[2]}'
def tags():
    i = collections.Counter(); o = {}
    for r in R: o[ID(r)] = open(f'raw/table/{r[0]}.tags').read().split('\n')[i[r[0]]]; i[r[0]] += 1
    return o
def sense(ks):
    p = '''You are a careful player reading the cards of a fantasy game. Each line is a relic: id | what it is | its name | its story | how its picture looks. A heading says what a group of relics makes their holder better at.

Find the ones a player would stumble over. Report a relic only for one of these faults:
- the story does not make sense: a step is missing, somebody does a thing no person would do, the thing is not used for what it is for, or the end does not follow;
- it is hard to see why this thing would make its holder better at this;
- the sentence is unclear: you had to read it twice to know who did what;
- the picture would need words, letters or numbers to be drawn, or does not fit the story;
- it is unfit for a game shown to all: gore, cruelty told as a joke, anything sexual, harm to a child.
Magic, luck and tall tales are fine. Most relics are fine: report the real faults only.

''' + '\n\n'.join(f'## Makes the holder: {table.EFF[k][2]}\n' + '\n'.join(' | '.join([ID(r), *r[3:]]) for r in R if r[0] == k) for k in ks) + '\n\nAnswer with one line for each faulty relic and nothing else: id | the fault in a few words. If there are none, answer NONE.'
    return ask(p, 'You read closely and report only real faults.')
def alike(g):
    p = '''Each line is a relic of one fantasy game: id | what it is | its name | its story. A player meets them all in one game. Two relics may be the same kind of object (many swords, many boots); that is fine. Find the pairs a player would feel are THE SAME RELIC TWICE: the same kind of object with the same trick or magic, or nearly the same story.

''' + '\n'.join(' | '.join([ID(r), r[3], r[4], r[5]]) for r in g) + '\n\nAnswer with one line for each such pair and nothing else: id of the one to keep | id of the one to change | what is the same, in a few words. If there are none, answer NONE.'
    return ask(p, 'You compare closely and report only real doubles.')
if __name__ == '__main__':
    w = sys.argv[1]
    if w == 'sense': K = list(table.EFF); J = [K[i:i + 6] for i in range(0, 66, 6)]; f = sense
    else:
        t = tags(); by = collections.defaultdict(list); [by[t[ID(r)]].append(r) for r in R]
        tool = sorted(by.pop('Tool'), key=lambda r: r[3].split()[-1].lower()); J = [tool[:250], tool[250:]]; cur = []
        for v in sorted(by.values(), key=len, reverse=True):
            if len(cur) + len(v) > 260 and cur: J.append(cur); cur = []
            cur = cur + v
        J.append(cur); f = alike
    with ThreadPoolExecutor(6) as ex: o = '\n'.join(ex.map(f, J))
    L = [l.strip() for l in o.splitlines() if re.match(r'^[a-z-]+\.[2-5]\.[1-8] \|', l.strip())]; open(f'raw/table/review-{w}.txt', 'w').write('\n'.join(L) + '\n'); print(w, len(J), 'calls', len(L), 'found')

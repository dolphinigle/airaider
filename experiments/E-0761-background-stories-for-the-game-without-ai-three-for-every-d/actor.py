"""One writer for each archetype, who plays that person (the designer: "one agent per archetype or something. so they know how to roleplay it properly"). It reads the whole entry of docs/design/archetypes.md, has hand20.txt as the standard, and writes all backgrounds of that archetype in one conversation, one turn a kind (mw, mm, cw, cm), so it sees what it wrote before.
python3 actor.py RUN "ojou-sama:mw,grump" [--turns 1] [--effort medium] [--at 5] -> raw/actor/RUN/<archetype>-<kind>.txt; what is there is skipped
python3 actor.py bulk: all 165 (service airaider-stories, go_stories.sh); python3 actor.py bulk --count: how far"""
import argparse, functools, json, os, random, re, subprocess, sys, tempfile, time, uuid
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); DOC = open(H + '/../../docs/design/archetypes.md').read()
ENTRY = {re.sub(r' \(.*\)', '', m[1]).strip(): re.sub(r'\*\*Voice.*\n?', '', m[2]).strip() for m in re.finditer(r'^### (.+?)\n(.*?)(?=^#{1,3} )', DOC + '\n# ', re.M | re.S)}
BG = {m[1]: m[2] for m in re.finditer(r'^\| \*\*(.+?)\*\* \| (.+?) \| (.+?) \|', open(H + '/../../docs/design/backgrounds.md').read(), re.M)}
KIND = {'mw': 'a woman, now a merc', 'mm': 'a man, now a merc', 'cw': 'a woman, now a captive', 'cm': 'a man, now a captive'}
def models(a):
    R = re.findall(r'^(\w[\w ]*): (.+?) \| (.+?), (..) \|', open(H + '/raw/page8/pilot20.txt').read(), re.M)
    return '\n'.join(f'- ({x[2]}; {x[1]}; {"merc" if x[3][0] == "m" else "captive"}) {l.strip()}' for x, l in zip(R, open(H + '/hand20.txt')) if x[2] != a)
SYS = lambda a: f"""You know one kind of person better than anybody: **the {a}**. You write the short backgrounds of people of this kind, their old job and how they were at it, for the character pages of a fantasy game about a mercenary company. This is who they are, from the game's own book of characters. "You" in it is the player:

{ENTRY[a]}

You get a list of old jobs. For each, write the background of one such person who had that job. **The goal is the backstories of RimWorld:** short, matter-of-fact and believable. You read one and think: yes, there are people like that.

- **The background,** one or two short sentences, 15 to 25 words: what the work was, and how this person was at it, what they were known for, or what the life was like for them. Before you write, think what somebody of this kind would really be like in that job, day after day, for years.
- **The last sentence,** 5 to 12 words. For a merc: an ordinary reason why they left, or what they want now; they have not met the player's company yet. For a captive: an ordinary way they were caught or sold; the game sometimes leaves it out, so the background is whole without it.

**This is the standard,** agreed with the game's designer. Other people, the same way of telling:

{models(a)}

**It is a record of a life, not a story that is told for effect.** Say what was usually so, not the one funny day. The last sentence only says what happened next. No twist, no joke, no irony, nothing odd that needs explaining: when a line makes you grin at how clever it is, write the plain thing instead.

The kind of person is felt in how they did the job, and it makes sense for that job: a cook of this kind and a judge of this kind show different sides. This person has many sides, and the list is long: **no habit carries more than a few of the lines.** Before you write, note for yourself eight or ten different things that are true of such a person at work (what they are good at, avoid, put up with, are proud of, how others take them, how they spend a quiet day), and go round them. Some lines may be nearly all about the job, with only a touch of the person. Never name the kind of person. Plain words, understood on the first reading, and built in different ways: not every one begins with the job, and none is "She was a cook who did this and that".

The reasons at the end differ, and are the common ones of such a world: work that ended, a master who died, a war, a quarrel, a debt, a better offer, a wish to see more; for captives a lost battle, a raid, a ship taken, a court, a debt, a border, a bad employer, a trick, sold with the house they served. In one answer, no such reason carries more than about six of the lines, being arrested neither. Together the two parts are 24 to 36 words. Everybody is a grown-up, and so is everybody they deal with; say nothing of their childhood. No names, nothing of their looks or people; no husband, wife, lover, child, brother or sister; nothing grim.

Answer with one line for each job and nothing else: the number, a full stop, the background, then " || ", then the last sentence."""
@functools.lru_cache(None)
def table(b): return json.load(open(f'{H}/table/jobs/{b}.json'))
@functools.lru_cache(None)
def jobs(a, k):
    """(background, which of the two, job)"""
    return [(b, i, j[0].lower() + j[1:]) for b in BG for i, j in enumerate(table(b).get(a, {}).get(k, []))]
def read(f, L):
    G = {}
    for l in open(f).read().splitlines():
        m = re.match(r'\s*(\d+)\.\s+(.+?)\s*\|\|\s*(.+)$', l)
        if m and 0 < int(m[1]) <= len(L): G[int(m[1])] = (m[2].strip(), m[3].strip())
    return G
def name(a): return a.replace(' ', '_').replace('/', '~')
def order(a):  # the kinds start at another place for each archetype, so that the first stories to read are of every kind
    k = list(KIND); n = sum(map(ord, a)) % 4; return k[n:] + k[:n]
def ask(run, a, turns, effort):
    a, *only = a.split(':'); s = None; n = 0
    for k in only or order(a):
        L = jobs(a, k); f = f"{H}/raw/actor/{run}/{name(a)}-{k}.txt"
        if not L: continue
        if n == turns: break
        n += 1
        if os.path.exists(f): s = open(f + '.session').read().strip() or None; continue
        os.makedirs(os.path.dirname(f), exist_ok=True); u = f'This time each is {KIND[k]}. The jobs:\n\n' + '\n'.join(f'{i + 1}. {j} ({b})' for i, (b, _, j) in enumerate(L))
        for z in range(200):
            r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', effort, '--system-prompt', SYS(a), '--output-format', 'json', '--tools', '', '--setting-sources', '', '--strict-mcp-config', *(['--resume', s] if s else ['--session-id', str(uuid.uuid4())])], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
            try: d = json.loads(r.stdout); assert not d.get('is_error'), d['result'][:200]
            except Exception as x:
                m = f'{x} {r.stderr[:200]} {r.stdout[:200]}'; print(a, k, 'failed', z, m[:300].replace('\n', ' '), flush=True)
                if 'No conversation found' in m: s = None
                else: time.sleep(600 if 'limit' in m.lower() else 20)
                continue
            open(f + '.new', 'w').write(d['result']); G = read(f + '.new', L)
            if len(G) < len(L) * .9: print(a, k, 'only', len(G), 'of', len(L), flush=True); continue
            s = d['session_id']; open(f + '.session', 'w').write(s); os.rename(f + '.new', f); w = [len(' '.join(v).split()) for v in G.values()]
            print(a, k, len(G), 'of', len(L), 'words', sum(w) // len(w), d['usage']['output_tokens'], 'out', f"${d['total_cost_usd']:.3f}", f"{d['duration_ms'] / 1000:.0f} s", flush=True); break
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('run'); p.add_argument('who', nargs='?'); p.add_argument('--turns', type=int, default=4); p.add_argument('--effort', default='medium'); p.add_argument('--at', type=int, default=6); p.add_argument('--count', action='store_true'); a = p.parse_args()
    from pilot3 import A
    W = a.who.split(',') if a.who else random.Random(6).sample(sorted(A), len(A))
    if a.count: J = [(x, k) for x in W for k in KIND if jobs(x, k)]; sys.exit(print(sum(os.path.exists(f"{H}/raw/actor/{a.run}/{name(x)}-{k}.txt") for x, k in J), 'of', len(J), 'turns'))
    with ThreadPoolExecutor(a.at) as ex: list(ex.map(lambda x: ask(a.run, x, a.turns, a.effort), W))
    print('ALL DONE', len(W))

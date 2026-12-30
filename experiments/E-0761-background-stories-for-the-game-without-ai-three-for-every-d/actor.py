"""One writer for each archetype, who plays that person (the designer: "one agent per archetype or something. so they know how to roleplay it properly"). It reads the whole entry of docs/design/archetypes.md, has hand20.txt as the standard, and writes all backgrounds of that archetype in one conversation, one turn a kind (mw, mm, cw, cm), so it sees what it wrote before.
python3 actor.py RUN "ojou-sama:mw,grump" [--turns 1] [--effort medium] [--at 5] -> raw/actor/RUN/<archetype>-<kind>.txt; what is there is skipped"""
import argparse, json, os, re, subprocess, sys, tempfile, uuid
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); DOC = open(H + '/../../docs/design/archetypes.md').read()
ENTRY = {re.sub(r' \(.*\)', '', m[1]).strip(): re.sub(r'\*\*Voice.*\n?', '', m[2]).strip() for m in re.finditer(r'^### (.+?)\n(.*?)(?=^#{1,3} )', DOC + '\n# ', re.M | re.S)}
BG = {m[1]: m[2] for m in re.finditer(r'^\| \*\*(.+?)\*\* \| (.+?) \| (.+?) \|', open(H + '/../../docs/design/backgrounds.md').read(), re.M)}
KIND = {'mw': 'a woman, now a merc', 'mm': 'a man, now a merc', 'cw': 'a woman, now a captive', 'cm': 'a man, now a captive'}
def models(a):
    R = re.findall(r'^(\w[\w ]*): (.+?) \| (.+?), (..) \|', open(H + '/raw/page8/pilot20.txt').read(), re.M)
    return '\n'.join(f'- ({x[2]}; {x[1]}; {"merc" if x[3][0] == "m" else "captive"}) {l.strip()}' for x, l in zip(R, open(H + '/hand20.txt')) if x[2] != a)
SYS = lambda a: f"""You know one kind of person better than anybody: **the {a}**. You write what people of this kind did in their old jobs, for the character pages of a fantasy game about a mercenary company. This is who they are, from the game's own book of characters. "You" in it is the player:

{ENTRY[a]}

Before you write a line, be this person for a while. What do they want when they get up in the morning? What can they not stand? What do they do in a kitchen, on a ship, in a temple, that nobody else there would do, and how do the others there take it? This person has several sides: use them all, and never hang every story on the same habit.

You get a list of old jobs. For each, write a short story of one such person in that job:

- **The story,** two sentences or so: the job, what this person did in it, and what came of that. It could be nobody but this kind of person, and it could only happen in that job.
- **The last sentence.** For a merc: why they left or what they are looking for now; they have not met the player's company yet. For a captive: how they were caught or sold; the game sometimes leaves it out, so the story is whole without it.

Together 30 to 50 words. **This is the standard,** agreed with the game's designer. Other people, but the same plain and easy way of telling:

{models(a)}

What makes these good: full, plain sentences that anybody understands on the first reading. Every sentence follows from the one before. The joke, when there is one, is simply what this person would do. Each is built in its own way, and the job comes up naturally. They do not all begin alike, and never as "She was a cook who did this and that".

Every story in all your answers has its own idea; when you notice that you did something like it before, find another side of the person. The endings differ too: few are sold for debt or taken by slavers or raiders, few just "left". Everybody is a grown-up. Never name the kind of person. No names for them, nothing of their looks or people; no husband, wife, lover, child, brother or sister; nothing grim.

Answer with one line for each job and nothing else: the number, a full stop, the story, then " || ", then the last sentence."""
def jobs(a, k):
    """(background, which of the two, job)"""
    return [(b, i, j[0].lower() + j[1:]) for b in BG for i, j in enumerate(json.load(open(f'{H}/table/jobs/{b}.json')).get(a, {}).get(k, []))]
def read(f, L):
    G = {}
    for l in open(f).read().splitlines():
        m = re.match(r'\s*(\d+)\.\s+(.+?)\s*\|\|\s*(.+)$', l)
        if m and 0 < int(m[1]) <= len(L): G[int(m[1])] = (m[2].strip(), m[3].strip())
    return G
def ask(run, a, turns, effort):
    a, *only = a.split(':'); s = None; n = 0; d0 = tempfile.gettempdir()
    for k in KIND:
        L = jobs(a, k); f = f"{H}/raw/actor/{run}/{a.replace(' ', '_').replace('/', '-')}-{k}.txt"
        if not L or only and k not in only: continue
        if n == turns: break
        n += 1
        if os.path.exists(f): s = open(f + '.session').read(); continue
        os.makedirs(os.path.dirname(f), exist_ok=True); u = f'This time each is {KIND[k]}. The jobs:\n\n' + '\n'.join(f'{i + 1}. {j} ({b})' for i, (b, _, j) in enumerate(L)); new = str(uuid.uuid4())
        r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', effort, '--system-prompt', SYS(a), '--output-format', 'json', '--tools', '', '--setting-sources', '', '--strict-mcp-config', *(['--resume', s] if s else ['--session-id', new])], input=u, capture_output=True, text=True, cwd=d0)
        try: d = json.loads(r.stdout); assert not d.get('is_error'), d['result'][:200]
        except Exception as x: print(a, k, 'failed', str(x)[:200], r.stderr[:200], flush=True); return
        open(f, 'w').write(d['result']); s = d['session_id']; open(f + '.session', 'w').write(s); G = read(f, L); w = [len(' '.join(v).split()) for v in G.values()]
        print(a, k, len(G), 'of', len(L), 'words', sum(w) // max(1, len(w)), d['usage']['output_tokens'], 'out', f"${d['total_cost_usd']:.3f}", f"{d['duration_ms'] / 1000:.0f} s", flush=True)
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('run'); p.add_argument('who'); p.add_argument('--turns', type=int, default=4); p.add_argument('--effort', default='medium'); p.add_argument('--at', type=int, default=5); a = p.parse_args()
    with ThreadPoolExecutor(a.at) as ex: list(ex.map(lambda x: ask(a.run, x, a.turns, a.effort), a.who.split(',')))

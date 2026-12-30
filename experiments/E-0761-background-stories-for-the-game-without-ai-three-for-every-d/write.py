"""The writer: three background stories for every drawn person (point in README). python3 write.py RUN [--theme] [--n 20] -> raw/RUN/*.json
One call = ten people, all their stories, so a writer sees its own set. Local claude CLI, Opus medium."""
import argparse, hashlib, json, os, random, re, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); ROOT = H + '/../..'
CAST = ROOT + '/experiments/E-0710-the-cast-mended-varied-work-pictures-fewer-bells-the-missing/raw/skills.json'
BG = ROOT + '/experiments/E-0710-the-cast-mended-varied-work-pictures-fewer-bells-the-missing/backgrounds/map.json'
POOL = ROOT + '/v5/src/engine/data/pools/'
SKILL = {'dual-wield': 'fighting with a blade in each hand', 'spirit-nature': 'nature spirits', 'spirit-unorthodox': 'spirits', 'fae': 'fae magic', 'faith': 'holy power', 'melee-natural-or-beast': 'fighting with claws or as a beast', 'melee-unorthodox': 'fighting with an odd weapon', 'ranged-unorthodox': 'an odd ranged weapon', 'magic-unorthodox': 'odd magic', 'blood': 'blood magic', 'dark': 'dark magic', 'elemental': 'elemental magic', 'draconic': 'dragon magic', 'roguery': 'thieving and tricks', 'lore': 'knowledge', 'nature': 'plants and the land'}

def people():
    d = json.load(open(CAST)); bg = json.load(open(BG))
    return [dict(id=x[0], who=x[1].replace(' thrall', ''), line=x[2], skill=SKILL.get(s, s.replace('-', ' ')), man='-man/' in x[0], held=k == 'thrall', bg=bg.get(x[0], '')) for s, v in d.items() for k in v for x in v[k]]

def rules():
    L = open(ROOT + '/docs/design/prompts.md').read(); out = []
    for h in ('### The core tenet', '### What good writing is'):
        i = L.index(h); out.append(L[i:L.index('\n### ', i + 5)].strip())
    return '\n\n'.join(out)

SYS = lambda: """You write the background stories of the people in Fort Misfits, a fantasy game about a company of mercenaries and the thralls it owns. A player opens somebody's page and reads two to four short sentences at the foot of it, beside that person's picture. It is finished game text.

The rules of good writing in this game, from its designer (some examples come from the game's events; the rules hold here too):

""" + rules() + """

What a background story is:

- **One particular thing that happened to this person before the player met them,** easy to picture, and what came of it. It is the story you would tell a friend to explain who this person is: after it the reader knows how they came to be what they are. It is not a description of their job, and not just a funny thing that happened to them once. The designer's own example: "A woodcutter who discovered his prodigious talent for greatswords when a bandit raid decimated his village".
- **Told as a game wiki would tell it:** everyday words, only facts, each following from the one before. Two to four short sentences, thirty to sixty words. No fixed structure: begin and end in different ways. **The last sentence says plainly what came of it for this person,** what it changed or what it left them like. It is never a punchline.
- **It grows out of who they are:** the trade, what they are best at, their nature. The trade is named in the story. The nature shows in what they do, and is the reason things go as they do; it is not stated as a label. A habit is told only when the story itself gave it to them.
- **One simple thread.** Two people in it besides them at most, one thing that goes wrong or right. A reader follows it at the first reading.
- It may be warm, funny, proud, unlucky or a little dark. It is never a sad story and never grim: a captive's story too is told with some spirit.
- **It must stay true whatever the game does.** Say nothing about the company, the player, how the two met or what the person does now in the fort; no husband, wife, lover, child, brother or sister; no exact age; no scar, lost limb or other lasting mark, and nothing about how tall, strong, fat or pretty they are; no place names; no ranks of skill. Anybody else goes by a role (a captain, a neighbour), never a name.
- Write {n} for the person's first name, at least once. He or she as given.
- **For somebody marked HELD:** they are a captive or a thrall now. The story is about who they were and how they came to be captured or sold, long before the player: one story, the second growing out of the first. Do not say who holds them now, what they wear, or that they will be free.

You write three stories for each person. They are three different lives, only one of which will be true in a game, so they share nothing but the trade and the nature: another event, another cause, another end. Together they look at the person from different sides, whichever suit them best: how they came to the trade or found their gift, what made their nature what it is, what they once did that people still tell of, why the old life ended."""

def theme(rnd, T): return '; '.join(rnd.choice(T[k]) for k in ('what', 'who', 'end'))
def ask(run, n, P, themed):
    out = f'{H}/raw/{run}/{n:04d}.json'
    if os.path.exists(out): return
    T = json.load(open(POOL + 'themes.json')); pass
    lines = []
    for i, p in enumerate(P):
        rnd = random.Random(p['id']); lines.append(f"{i + 1}. {p['who']}{', a man' if p['man'] else ', a woman'}{' (HELD)' if p['held'] else ''}. {p['line']} Best at: {p['skill']}. Background: {p['bg']}.")
        for s in 'abc':
            t = [f"loosely inspired by one or more of these: {theme(rnd, T)}"] if themed else []
            if t: lines.append(f"   {s}: {'; '.join(t)}")
    u = 'The people:\n\n' + '\n'.join(lines) + '\n\nFor each story first write the gist, the story in one plain line of ten to twenty words, then the story itself.\nAnswer with JSON lines only, one for each story: {"p": 1, "s": "a" (b, c), "trade": "their exact trade, one to three words", "gist": "...", "bio": "..."}'
    t0 = time.time()
    r = subprocess.run(['nice', os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'medium', '--system-prompt', SYS(), '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=u, capture_output=True, text=True, timeout=900, cwd=tempfile.gettempdir())
    d = json.loads(r.stdout)
    if d.get('is_error'): sys.exit(d['result'][:300])
    R = [json.loads(l) for l in d['result'].splitlines() if l.strip().startswith('{')]
    os.makedirs(os.path.dirname(out), exist_ok=True); open(out[:-5] + '.txt', 'w').write(SYS() + '\n\n=====\n\n' + u)
    json.dump(dict(people=P, stories=R, usd=d.get('total_cost_usd'), s=time.time() - t0, out=d['usage']['output_tokens']), open(out, 'w'), ensure_ascii=False, indent=1)
    print(run, n, len(R), 'stories', f"{time.time() - t0:.0f} s", f"${d.get('total_cost_usd'):.3f}", d['usage']['output_tokens'], 'tokens', flush=True)

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('run'); a.add_argument('--theme', action='store_true'); a.add_argument('--n', type=int, default=20); a.add_argument('--per', type=int, default=10); a = a.parse_args()
    A = people(); random.Random(761).shuffle(A); m = [p for p in A if not p['held']][:a.n * 3 // 5]; h = [p for p in A if p['held']][:a.n * 2 // 5]; S = m + h; random.Random(1).shuffle(S)
    with ThreadPoolExecutor(4) as ex: list(ex.map(lambda i: ask(a.run, i // a.per, S[i:i + a.per], a.theme), range(0, len(S), a.per)))

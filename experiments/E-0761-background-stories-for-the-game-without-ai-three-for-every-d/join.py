"""Stories joined from three sentences by chance (the designer's idea, 2026-12-30). python3 join.py -> raw/join/*.json, then prints samples
own: each person has 3 first, 3 middle, 3 last sentences of their own (27 lives). shared: one or two own first sentences, middle and last from lists shared by all mercs / all thralls."""
import json, os, random, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from write import people, rules
H = os.path.dirname(os.path.abspath(__file__)) + '/raw/join'; os.makedirs(H, exist_ok=True)
ids = [p['id'] for n in range(4) for p in json.load(open(f'{H}/../p2/{n:04d}.json'))['people']]; D = {p['id']: p for p in people()}; P = [D[i] for i in ids[:10]]
SYS = """You write the background stories of the people in Fort Misfits, a fantasy game about a company of mercenaries and the thralls it owns. The story is small text at the foot of a person's page, told as a game wiki would: everyday words, only facts.

The rules of good writing in this game, from its designer:

""" + rules() + """

Each story is joined by the game from three sentences, one picked by chance from each list: FIRST, MIDDLE, LAST. **Any first must read well with any middle and any last,** as one short story about one person that makes sense. So a sentence never leans on a detail that only one of the others has. Each is ten to twenty-five words. {n} is the person's first name.
Never: the company, the player, the fort, how they met; a spouse, lover, child, brother or sister; an exact age; scars; names of people or places. Never grim. A person marked HELD is a captive now, and their LAST tells how they were captured or sold."""
who = '\n'.join(f"{i + 1}. {p['who']}, {'a man' if p['man'] else 'a woman'}{' (HELD)' if p['held'] else ''}. {p['line']} Best at: {p['skill']}." for i, p in enumerate(P))
def own(k):
    w = '\n'.join(who.split('\n')[k:k + 5])
    return w + """\n\nFor each person write 3 FIRST (how they came to their trade or what they were like at it), 3 MIDDLE (something that happened to them) and 3 LAST (what came of it). Work out for yourself that all 27 joinings make sense. JSON lines only, one a person: {"p": 1, "first": [..], "middle": [..], "last": [..]}"""
JOBS = {'own0': own(0), 'own1': own(5),
 'first': who + '\n\nFor each person write 2 FIRST: how they came to their trade, or what they were like at it. The middle and last come from lists shared by everybody. JSON lines only: {"p": 1, "first": [..]}',
 'pool': 'Write the shared lists, which must fit ANY person of any trade, man or woman, after a first sentence about how they came to their trade. Begin with {He} or a time or another person; write {he}, {him}, {his} for the pronouns.\nmerc_middle: 20 things that happened to them. merc_last: 20 of what came of it. held_middle: 20 things that happened. held_last: 20 ways they were captured or sold.\nJSON lines only, four: {"list": "merc_middle", "s": [..]}'}
def ask(k):
    f = f'{H}/{k}.json'
    if not os.path.exists(f):
        r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'medium', '--system-prompt', SYS, '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=JOBS[k], capture_output=True, text=True, cwd=tempfile.gettempdir())
        d = json.loads(r.stdout); json.dump([json.loads(l) for l in d['result'].splitlines() if l.startswith('{')], open(f, 'w'), indent=1, ensure_ascii=False); print(k, d['usage']['output_tokens'], f"${d['total_cost_usd']:.2f}")
    return json.load(open(f))
if __name__ == '__main__':
    with ThreadPoolExecutor(3) as ex: R = dict(zip(JOBS, ex.map(ask, JOBS)))
    O = {x['p']: x for x in R['own0'] + R['own1']}; F = {x['p']: x['first'] for x in R['first']}; L = {x['list']: x['s'] for x in R['pool']}
    rnd = random.Random(3)
    def pro(t, m):
        for a, b in (('he', 'she'), ('him', 'her'), ('his', 'her')):
            for u in (str, str.capitalize): t = t.replace('{' + u(a) + '}', u(a if m else b))
        return t
    for i, p in enumerate(P, 1):
        print(f"\n## {p['id']} {'HELD' if p['held'] else ''} | {p['line']}")
        o = O.get(i) or O[i - 5]
        for _ in range(3): print('  own   ', ' '.join(rnd.choice(o[k]) for k in ('first', 'middle', 'last')))
        h = 'held' if p['held'] else 'merc'
        for _ in range(3): print('  shared', pro(' '.join([rnd.choice(F[i]), rnd.choice(L[h + '_middle']), rnd.choice(L[h + '_last'])]), p['man']))

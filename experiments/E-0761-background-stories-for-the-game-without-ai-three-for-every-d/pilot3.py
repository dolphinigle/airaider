"""The designer's settled shape (point 3952 and the next): description (the picture's line, unchanged) + PAST (3 for each background x archetype) + WHY THEY JOINED (100-200 for each join source).
python3 pilot3.py -> raw/pilot3/{past,free,held}.json, then ten people joined by chance"""
import json, os, random, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from write import people, rules, ROOT
H = os.path.dirname(os.path.abspath(__file__)) + '/raw/pilot3'; os.makedirs(H, exist_ok=True)
A = {a['name']: a for a in json.load(open(ROOT + '/docs/design/archetypes-data.json'))['archetypes']}; D = {p['id']: p for p in people()}
BG = {m[1]: (m[2], m[3]) for m in re.finditer(r'^\| \*\*(.+?)\*\* \| (.+?) \| (.+?) \|', open(ROOT + '/docs/design/backgrounds.md').read(), re.M)}
TEN = [l.split(' = ') for l in """dragonkin-woman/fae-3 = ruthless pragmatist = Vesperine
dragonkin-man/bow-1 = laid-back = Orrin
northerner-man/survival-4 = earnest rookie = Jasper
orc-woman/single-weapon-2 = tsundere = Astrid
elf-woman/single-weapon-1 = rival = Liriel
easterner-woman/lore-3 = chuunibyou = Eunji
elf-man/doctor-3 = chatterbox = Corin
wolfkin-woman/thrall-negotiation-2 = smooth talker = Fenna
northerner-man/thrall-dark-2 = obsessive = Halvard
westerner-man/thrall-cooking-5 = grump = Tobias""".splitlines()]
SRC = {'free': {'quest': 'found on a quest at [place]', 'inn': 'met at the Inn', 'faction': 'sent by [faction]', 'prestige': "came because of the company's fame", 'request': "part of the payment for a job the company did for somebody", 'event': 'came to the gate by themselves, out of some small happening'},
       'held': {'quest': 'taken on a quest at [place]', 'market': 'bought at the Captive Market', 'faction': 'handed over by [faction]', 'prestige': "given as a prize for the company's fame", 'request': "part of the payment for a job the company did for somebody", 'event': 'taken at the gate or on the road, out of some small happening'}}
SHAPE = """In a fantasy game about a mercenary company, a person's page ends with a short background story, told as a game wiki would: everyday words, only facts. The game joins it from three parts:
1. DESCRIPTION, already written: "Jasper is an eager Slavic apprentice ranger who studies every track and never complains of the rain."
2. PAST: one thing that happened to them before, picked from the list for their background and archetype.
3. WHY THEY JOINED: picked from the list for where the company got them.
Parts are picked apart from one another, so each must read well beside any other.
Write {he}, {him}, {his}, {himself} for the pronouns, with a capital at the start of a sentence: {He}. Verbs as for he or she. Never the person's name. No husband, wife, lover, child, brother or sister; no ages, no scars; nothing grim.

"""
PAST = lambda: SHAPE + """Write the PAST. For each pair below write 3. Each is **one particular thing that happened, easy to picture, and what came of it,** in one or two sentences, 20 to 35 words. The background says what life they led; the archetype is the kind of person they are, and **the thing went as it did because they are that kind of person.** Show it in what they did; never name the archetype or describe the character. A player should be able to retell it and smile.
The description may name any trade the background covers, so name no exact trade of theirs, and do not tell again how they learned it each time. The 3 are three different lives: another event, another cause, another end. Open in different ways: {He}, a time, another person. Do not tell how they joined the company.

""" + '\n'.join(f"{i + 1}. {D[t[0]]['bg']} ({BG[D[t[0]]['bg']][0]} Covers: {BG[D[t[0]]['bg']][1]}) x {t[1]} ({A[t[1]]['who']})" for i, t in enumerate(TEN)) + '\n\nJSON lines only, one a pair: {"n": 1, "past": ["..", "..", ".."]}'
WHY = lambda k: SHAPE + f"""Write WHY THEY JOINED for a {'free person: why they signed on with the company' if k == 'free' else 'captive: how they came to be captured or sold, and so ended up with the company'}. For each source below write 12, all with a different reason. One sentence, 12 to 25 words, plain and concrete: a small thing that a player can picture, true for a person of any trade, any nature, man or woman. Vary what drives it (money, luck, a mistake, a promise, a meal, pride, weather, somebody else) and how it opens. [place] and [faction] are filled in by the game with names such as "the Old Mill" and "the Dwarven Kingdom": never put "the" before them, and never open a sentence with them. Call the player's side "the company".

""" + '\n'.join(f'{s}: {w}' for s, w in SRC[k].items()) + '\n\nJSON lines only, one a source: {"source": "quest", "why": ["..", ..]}'
def ask(k):
    f = f'{H}/{k}.json'
    if not os.path.exists(f):
        u = PAST() if k == 'past' else WHY(k)
        r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'medium', '--system-prompt', 'You write the background stories of a fantasy game. The rules of good writing in it, from its designer:\n\n' + rules(), '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
        d = json.loads(r.stdout); json.dump([json.loads(l) for l in d['result'].splitlines() if l.startswith('{')], open(f, 'w'), indent=1, ensure_ascii=False); open(f[:-5] + '.txt', 'w').write(u); print(k, d['usage']['output_tokens'], 'tokens', f"${d['total_cost_usd']:.2f}", f"{d['duration_ms'] / 1000:.0f} s")
    return json.load(open(f))
def fill(t, m):
    for a, b in (('he', 'she'), ('him', 'her'), ('his', 'her'), ('himself', 'herself')):
        for u in (str, str.capitalize): t = t.replace('{' + u(a) + '}', u(a if m else b))
    return t.replace('[place]', 'the Old Mill').replace('[faction]', 'the Dwarven Kingdom')
def opening(name, line):  # "A jolly catkin ..." -> "Orrin is a jolly catkin ..."; the few lines that open another way stay as they are
    return f'{name} is {line[0].lower() + line[1:]}' if re.match(r'An? .*?(\bwho\b|\bwhose\b|\bwhom\b|,)', line) and not re.match(r'A cold stare', line) else line
if __name__ == '__main__':
    with ThreadPoolExecutor(3) as ex: past, free, held = ex.map(ask, ('past', 'free', 'held'))
    W = {'free': {x['source']: x['why'] for x in free}, 'held': {x['source']: x['why'] for x in held}}; rnd = random.Random(8)
    for i, (pid, arch, name) in enumerate(TEN):
        p = D[pid]; k = 'held' if p['held'] else 'free'; print(f"\n[{p['bg']} x {arch}{', thrall' if p['held'] else ''}] {opening(name, p['line'])}")
        ss = rnd.sample(list(W[k]), 3)
        for q, s in zip(past[i]['past'], ss): print('   +', fill(q, p['man']), f'|{s}|', fill(rnd.choice(W[k][s]), p['man']))
    if '-w' in sys.argv:
        for k in W:
            for s in W[k]: print('\n', k, s, *W[k][s], sep='\n   ')

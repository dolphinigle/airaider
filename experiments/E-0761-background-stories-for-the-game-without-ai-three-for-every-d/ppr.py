"""The designer's shape (2026-12-30): PAST from the background, PRESENT = the picture's line, REASON from where the ticket came from. python3 ppr.py -> raw/ppr.json + samples"""
import json, os, random, re, subprocess, tempfile
from write import people, rules
H = os.path.dirname(os.path.abspath(__file__)); F = H + '/raw/ppr.json'
R = [x for x in json.load(open(H + '/raw/present.json')) if x['use'] == 'ok']; D = {p['id']: p for p in people()}
rnd = random.Random(12); rnd.shuffle(R); S = [D[x['id']] for x in R if not x['held']][:7] + [D[x['id']] for x in R if x['held']][:5]
bgs = sorted({p['bg'] for p in S})
U = f"""A person's background story in a game is joined from three sentences: PAST (from a shared list for their background), PRESENT (a line already written, such as "NAME is a merry, flushed Nordic who carves tankards and flirts frankly with everyone who drinks from them."), REASON (from a shared list for where the company got them). Write the two shared lists, in the plain words of a game wiki, one sentence each, ten to twenty-two words.

PAST: for each background below, 6 different things that happened early in such a person's life and set them on their way. Any trade the background covers may follow in the PRESENT sentence, so name no exact trade. It must fit any nature, gender and race.
Backgrounds: {', '.join(bgs)}.

REASON: for each source, 6 different reasons. For the free ones, why they joined the mercenary company; for the captives, how they came to be captured or sold. [place] and [faction] are filled in by the game. It must fit any person.
Sources: free_quest (found on a quest at [place]), free_inn (met at the Inn), free_faction (sent by [faction]), held_quest (taken on a quest at [place]), held_market (bought at the Captive Market).

Write {{n}} for the name, {{he}} {{him}} {{his}} for the pronouns (capital: {{He}}). PAST begins with {{n}} or a time or another person; REASON never uses the name. No spouse, lover, child, brother or sister, no ages, nothing grim.
Answer with one JSON object: {{"past": {{"Cook": [..]}}, "reason": {{"free_quest": [..]}}}}"""
if not os.path.exists(F):
    r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'medium', '--system-prompt', rules(), '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=U, capture_output=True, text=True, cwd=tempfile.gettempdir())
    t = json.loads(r.stdout)['result']; json.dump(json.loads(t[t.index('{'):t.rindex('}') + 1]), open(F, 'w'), indent=1, ensure_ascii=False)
J = json.load(open(F))
def pro(t, m, n):
    for a, b in (('he', 'she'), ('him', 'her'), ('his', 'her')):
        for u in (str, str.capitalize): t = t.replace('{' + u(a) + '}', u(a if m else b))
    return t.replace('{n}', n).replace('[place]', 'the Old Mill').replace('[faction]', 'the Dwarven Kingdom')
for p in S:
    n = rnd.choice(['Corin', 'Halvard', 'Orrin', 'Jasper'] if p['man'] else ['Astrid', 'Fenna', 'Tika', 'Sabela'])
    src = rnd.choice(['held_quest', 'held_market'] if p['held'] else ['free_quest', 'free_inn', 'free_faction'])
    print(f"\n[{p['bg']} · {src}] {p['id']}\n ", pro(rnd.choice(J['past'][p['bg']]) + f" {'He' if p['man'] else 'She'} is " + p['line'][0].lower() + p['line'][1:] + ' ' + rnd.choice(J['reason'][src]), p['man'], n))
print('\nmercs, thralls in the table:', sum(not p['held'] for p in D.values()), sum(p['held'] for p in D.values()))

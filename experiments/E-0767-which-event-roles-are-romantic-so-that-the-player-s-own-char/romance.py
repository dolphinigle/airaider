"""Marks the roles of the event list in which somebody is romantic: python3 romance.py [e6741: only events after this one, the rest stays as it was read; the family's have a fixed cast and are left out] -> roles.json: roles {event: "A" | "B" | "AB"}; stories (by hand): epithet events, whose {A} is given, and which of their stories are romantic
A net of words finds what might be; Opus reads those. Events whose condition or effect is a couple are in without reading."""
import glob, json, os, re, subprocess, tempfile, sys
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); L = glob.glob(H + '/../E-0553*/table/final')[0]
NET = re.compile(r"kiss|flirt|\blov(?:e|es|ed|er|ers|ing)\b|fell for|falls? for|sweetheart|\bcourt(?:s|ed|ing)\b|crush|romanc|romantic|blush|marr(?:y|ie|ia)|propos|betroth|engage|fianc|hold\w* hands|seduc|naked|admirer|jealous|wife|husband|widow|obsess|heartbr|broke \w+ heart|affair|embrac|cuddl|wink|charm|bouquet|serenad|handsome|beaut|pretty|lustful|\bbed\b|tryst|smitten|spouse|\bdate\b|danc", re.I)
R = [json.loads(l) for f in ('four.jsonl', 'one.jsonl') for l in open(f'{L}/{f}')]
old = json.load(open(H + '/roles.json')) if os.path.exists(H + '/roles.json') else {'roles': {}, 'stories': {}}
if len(sys.argv) > 1: R = [r for r in R if sys.argv[1] < r['id'] < 'f' and r['cat'] != 'Family']
roles, ask = (dict(old['roles']) if len(sys.argv) > 1 else {}), []
for r in R:
    t = ' '.join([r.get('general', '')] + [c['title'] + ' ' + c['text'] for c in r['cards']])
    who = ''.join(u for u in 'AB' if '{%s}' % u in t)
    if not who: continue
    if any(w.get('t') == 'bond' and re.search('lovers|engaged|married|exes', json.dumps(w)) for w in r.get('when', [])) or 'lovers' in json.dumps(r.get('does', '')): roles[r['id']] = 'AB'
    elif NET.search(t): ask.append(r)
if '--count' in sys.argv: print(len(R), len(roles), len(ask)); raise SystemExit
print(len(R), 'events;', len(roles), 'couples by their condition;', len(ask), 'to read', flush=True)
SYS = """You read events of a fantasy game about a mercenary company. {A} and {B} are members of the company, cast by the game. The player has a character of their own in the company, who must never be shown in a romance the player did not choose. For each event say in which roles that character could NOT be cast, because one of its stories shows or says that this person: loves, wants, flirts with, courts, kisses, sleeps with, is engaged or married to, or has or had a sweetheart, lover or spouse; tries to win somebody; or answers somebody's love.
NOT a reason: being good-looking or admired by others; turning somebody down or wanting no sweetheart; helping with, writing about, or watching the love of others; performing a wedding; acting on a stage; plain friendship, family, or a joke about somebody else.
Answer one line an event, every event, nothing else: the id, a space, then one of: none, A, B, AB"""
def go(p):
    u = '\n\n'.join(r['id'] + ' ' + r.get('general', '') + '\n' + '\n'.join(f"- {c['title']}: {c['text']}" for c in r['cards']) for r in p)
    for _ in range(4):
        x = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'low', '--system-prompt', SYS, '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
        try: d = json.loads(x.stdout); a = dict(re.findall(r'^(\S+) (none|AB|A|B)\s*$', d['result'], re.M)); assert set(a) == {r['id'] for r in p}; return a, d['total_cost_usd']
        except Exception as e: print('again', p[0]['id'], str(e)[:80], flush=True)
    raise SystemExit('failed ' + p[0]['id'])
P = [ask[i:i + 60] for i in range(0, len(ask), 60)]; cost = 0
with ThreadPoolExecutor(6) as ex:
    for a, c in ex.map(go, P): cost += c; roles.update({k: v for k, v in a.items() if v != 'none'})
json.dump({'roles': dict(sorted(roles.items())), 'stories': old['stories']}, open(H + '/roles.json', 'w'), indent=0)
from collections import Counter
print(Counter(roles.values()), len(roles), 'of', len(R), f'${cost:.2f}')

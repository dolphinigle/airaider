"""Opus reads the poses of 16 people and picks every sound.  python3 -B read16.py low|medium -> raw/16-<effort>.json"""
import sys, json, random, re, subprocess, shutil, os, time; EFF = (sys.argv + ['low'])[1]; sys.argv = ['x']
import wish as w, lists as L
from sounds import SOUNDS as S
from concurrent.futures import ThreadPoolExecutor
A = '\n'.join(f'  {g}: ' + ', '.join(v) for g, v in L.AMBIENCE.items()); D = lambda d: '; '.join(f'{k} ({v})' for k, v in d.items())
PIC = ('leisure',)
RULES = f'''You pick the sound effects of a painted 2D fantasy game. Below are people of the player's company, each with the text of their pictures. In the game a picture comes alive and is seen close up: pick what would really be heard.

For each person answer one JSON object:
{{"id": "", "attack": {{"start": "", "blow": "", "touches": "", "along": [], "loud": ""}}, "struck": "", "work": "", "work loud": "", "work beside": "", "leisure": ""}}

WORK: the one main sound of the job, by its exact name from SOUNDS. The two pictures alternate, one stroke of the job: name the sound of that stroke. Work is nearly always heard.
- If nothing on the list is what you would hear, do not settle for a poor match: write "new: " and a short plain name in the style of the list (what is heard, no brand of magic). The list is meant to grow.
- "work beside": one name from AMBIENCE, only when something in the work picture sounds even if the person did nothing (a fire, a pot on the boil, an animal). Mostly "".

LEISURE is background, never an effect: one name from AMBIENCE for what softly goes on sounding in the picture: an instrument being played ("flute or pipes"), running water (a toy water wheel: "trickle or fountain"), a fire, an animal. Mostly "" (quiet): writing, sewing, carving, eating or admiring oneself have none.

Never a noise of a human mouth or throat, not from any list: no talking, laughing, gasping, sighing, growling, shouting, sobbing, snoring, singing, whistling, breathing, eating or drinking. Another system gives people their voices.

LOUDNESS ("loud", "work loud"): how loud it would be if you stood in the same room, one word:
- soft: you must be near to notice it (a brush, a pen, cloth, stirring, a few coins, a fan)
- normal: heard clearly across the room (chopping, digging, sawing, a sword's cut, most blows)
- loud: it turns every head (a hammer on an anvil, a huge maul, a drum, a gun, an explosion)
Judge this person's own size, force and tool: a giant's hammer is loud, a jeweller's hammer is soft. "" when there is no sound.
An attack is compared with other attacks, on the same three words: soft (a fan, a wand, a scarf, a dart, a small knife, a book page), normal (a sword, a spear, a club, a fist), loud (a huge axe or maul, a chest or an anvil swung with the whole body, a gun, an explosion). Use all three.

ATTACK is built of layers; the game itself adds the element and the body of the enemy.
"start": how it leaves, from START. "blow": how it lands, from BLOW. "touches": what the part that touches the enemy is made of, from MATERIAL; "" for pure light or force. "along": 0 to 2 more MATERIALs that rattle or slosh along.
"struck": what a blow to this person's own chest meets, from MATERIAL: the armour or thick clothes if worn, else flesh.

SOUNDS
''' + '\n'.join(f'  heard {k}: {v}' for k, v in S.items()) + f'\nAMBIENCE\n{A}\nSTART: {D(L.START)}\nBLOW: {D(L.BLOW)}\nMATERIAL: {D(L.M)}\n\nAnswer with only a JSON list, compact, one person a line.\n\n'
WEAR = json.load(open(w.H + '/raw/clothes.json'))
def text(k):
    p = w.PEOPLE[k]; q = p['art']; return f"id {k}: {p['name']}. Wears: {WEAR.get(k, '')}. Carries: {p['kit']}.\n work: {q['a']} THEN {q['b']}\n" + '\n'.join(f' {c}: {q[c]}' for c in PIC) + f"\n wind-up: {q['windup']}\n attack: {q['attack']}"
def call(q, eff):
    env = {k: v for k, v in os.environ.items() if k not in ('ANTHROPIC_API_KEY', 'OPENAI_API_KEY') and not k.startswith('CLAUDE')}
    p = subprocess.run(['nice', '-n', '19', shutil.which('claude'), '-p', '--model', 'opus', '--effort', eff, '--system-prompt', 'You answer with only the JSON that is asked for.', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=q, capture_output=True, text=True, timeout=600, env=env, cwd=w.H + '/raw')
    r = json.loads(p.stdout); r = r[-1] if isinstance(r, list) else r; return json.loads(re.search(r'\[[\s\S]*\]', r['result'])[0]), r.get('total_cost_usd') or 0
def pick():
    random.seed(16); K = sorted(w.PEOPLE); o = []
    for sex in ('-man/', '-woman/'):
        for th in (False, True): R = {}; [R.setdefault(k.split('/')[0], k) for k in random.sample([k for k in K if sex in k and ('thrall' in w.PEOPLE[k]['name']) == th], 60)]; o += random.sample(sorted(R.values()), 4)
    return o
if __name__ == '__main__':
    K = pick(); t = time.time(); print(len(RULES.split()), 'words of rules')
    with ThreadPoolExecutor(2) as ex: R = list(ex.map(lambda i: call(RULES + '\n\n'.join(map(text, K[i:i + 8])), EFF), (0, 8)))
    a = {x['id']: x for r, _ in R for x in r}; assert set(a) == set(K); json.dump([dict(a[k], name=w.PEOPLE[k]['name'], art=w.PEOPLE[k]['art']) for k in K], open(w.H + f'/raw/16-{EFF}.json', 'w'), indent=1)
    print(EFF, round(time.time() - t), 's', round(sum(u for _, u in R), 2), 'USD')

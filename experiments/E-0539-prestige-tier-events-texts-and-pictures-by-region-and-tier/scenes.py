# E-0539: one picture scene an event, a Sonnet call (the claude CLI on the subscription) a region and half. python3 scenes.py [REGION ...]
# -> raw-scenes/<region>-<half>.txt, lines "ID | who | scene"; then prompts.py. A written part is skipped.
import json, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); EV = json.load(open(H + '/../../v5/src/engine/data/tier-events.json'))
LAND = {'north-west': 'a cold pine forest in snow or moss, log camps and hide tents; its people are the wolfkin', 'north': 'snow mountains, fjords, timber halls, longships; its people are northerners, pale and sturdy',
 'north-east': 'a forest of gigantic old trees with houses high in the branches; its people are elves', 'west': 'green hills, castles, half-timbered villages, stone bridges; its people are westerners of a knightly kingdom',
 'centre': 'a volcanic mountain of black rock, lava light, forges and vaults; its people are the dragonkin', 'east': 'wide rivers, rice fields, tiled roofs, paper lanterns, old-Japan and old-China buildings; its people are easterners',
 'south-west': 'golden savanna, red rocks, war camps of hide and bone; its people are green-skinned orcs (mostly men)', 'south': 'tropical islands, turquoise sea, palm harbours, tall ships; its people are southerners, dark-skinned',
 'south-east': 'sand dunes, an oasis market of bright awnings, domes and alleys; its people are catfolk'}
SYS = '''You write picture prompts for a fantasy mercenary game. Each event below gets ONE full painted illustration. For each event write one scene of 50 to 85 words of natural prose: the place, the light and weather, then one or two people (three at most) large and clear, each with what they look like in a few words, their expression and what they are doing, then one or two small lively details.

What makes a good one: the strongest moment of the event, caught in motion; faces and body language; a different place, light and time of day in every scene; varied expressions (pride, shock, awe, scorn, relief, exhaustion, suspicion; smiles in about one scene in five); men and women in equal numbers over the set; a rich place but few people. The people are attractive adults in fitting fantasy clothes. Show the event out in the land where it happens, only sometimes at the fort's gate.

Rules:
- Wolfkin and catfolk men are furry anthros with an animal head; their women are human women with animal ears and a tail. Dragonkin men are scaled dragon anthros; their women human women with horns. Elves have pointed ears. Orcs are green with tusks.
- The new fighter or prisoner in an event is never shown clearly: from behind, hooded, masked, in a helmet or as a silhouette, with no people or gender named. An old relic is shown wrapped, half buried, or as a glow, its kind never named. A chest is a chest.
- Nothing written can be read in the picture: no letters, numbers, signs or open pages. No blood, no wounds shown.
- Plain English, every word something a painter can draw. No names, no figures of speech.

Examples of the shape:
A flat rope ferry halfway over a misty river at sunrise: a bandit woman throws off a pilgrim's grey cloak, a leather bodice and two daggers underneath, smirking; her partner, a tall horned woman, already has a rich lady passenger by the pearl necklace, eyebrow raised, the lady gasping in outrage. A basket of ducks breaks open between them, the ferry tilts, and water slops silver across the boards.
Pink dawn mist over a shallow bay with stilt houses: a tall woman with small curved horns and a long dark coat stands in the bow of a flat boat, one arm thrown out, giving the order with cold eyes; a heavy bearded man wades ahead through the knee-deep water. Gulls burst up, baskets float, lanterns still burn on the jetty.

Answer with one line an event and nothing else: ID | who | scene
where who is m (only men), f (only women) or mixed.'''
def ask(job):
    reg, half = job; xs = [e for e in EV if e['region'] == reg]; xs = xs[:19] if half == 0 else xs[19:]
    out = f'{H}/raw-scenes/{reg}-{half}.txt'
    if os.path.exists(out): return f'{out} kept'
    user = f"The land: {LAND[reg]}. The company's own people (\"us\") are mercenaries of any people.\n\n" + '\n'.join(f"{e['id']} | {e['t']}: {e['l'].replace('{tier}', 'company')}" for e in xs)
    env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY'}; env['MAX_THINKING_TOKENS'] = '0'
    r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'sonnet', '--effort', 'low', '--system-prompt', SYS, '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=user, capture_output=True, text=True, env=env, cwd=tempfile.gettempdir())
    j = json.loads(r.stdout)
    if j.get('is_error'): return f'{reg}-{half} FAILED {str(j.get("result"))[:200]}'
    open(out, 'w').write(j['result'].strip() + '\n'); return f"{reg}-{half}: {len(j['result'].strip().splitlines())} lines of {len(xs)}"
if sys.argv[1:2] == ['tier']:  # scenes.py tier N: one call for a rewritten tier -> raw-scenes/tier-N.txt (prompts.py reads it last)
    LAND_ALL = '; '.join(f'{k}: {v}' for k, v in LAND.items()); n = int(sys.argv[2])
    xs = [e for e in EV if e['tier'] == n]; EV = [dict(e, region='tier') for e in xs]; LAND['tier'] = 'each event names its land. ' + LAND_ALL
    for e, x in zip(EV, xs): e['t'] = f"({x['region']}) {x['t']}"
    EV = EV[:19]; print(ask(('tier', 0))); os.replace(H + '/raw-scenes/tier-0.txt', f'{H}/raw-scenes/tier-{n}.txt'); sys.exit()
regs = sys.argv[1:] or list(LAND)
with ThreadPoolExecutor(3) as ex:
    for x in ex.map(ask, [(r, h) for r in regs for h in (0, 1)]): print(x, flush=True)

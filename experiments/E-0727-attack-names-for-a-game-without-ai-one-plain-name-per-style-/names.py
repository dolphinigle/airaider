"""Attack names without AI: python3 names.py "Magic/Frost" ... -> names/<style>.json; one call a style, on the subscription. python3 names.py all"""
import json, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__))); D = '../../v5/src/engine/data/'
F = json.load(open(D + 'foes.json')); OLD = json.load(open(D + 'pools/move-actions.json')); src = open(D + 'content.ts').read()
WORDS = dict(re.findall(r"(\w+): ['\"]([^'\"]+)['\"]", src.split('export const ABILITY_WORDS')[1].split('};')[0]))
FRONT = json.load(open('front-words.json'))
STYLE = {'Magic/Frost': 'a mage of ice, snow and cold', 'Ranged/Bow': 'an archer with a bow', 'Melee/Two-handed heavy': 'a fighter with a greataxe, a maul or a heavy greatsword', 'Spirit/Holy': 'a priest or paladin whose holy light strikes foes and helps allies'}
SY = """You name the attacks in a fantasy company game on Steam. The player reads a name on a card, once, in a second.

A good name:
- is one or two words that any player of fantasy games knows at once: "Frost Nova", "Twin Shot", "Skull Splitter", "Mending Light"
- shows what this fighter does with this weapon or power, and what the attack does: a healing one sounds like healing, a slow heavy one sounds heavy, one that hits everybody sounds wide
- still reads well with a word before it, as in "Venom Twin Shot"

For each kind of attack, give 12 to 20 names, the best first. Stop when the next one would be weaker than the rest. Use each name once in the whole list, under the kind it suits best. You get names written earlier: take the good ones, and write your own where they fall short.

Answer with one JSON object and nothing else: {"<kind>": ["Name", ...], ...}, with the kinds spelled as given."""
def one(st):
    cls = st.split('/')[0]; out = 'names/' + st.replace('/', '-').replace(' ', '-').replace(',', '').lower() + '.json'
    if os.path.exists(out): return f'{st}: written already'
    ab = F['mercPools'][cls]; nm = {a: F['abilities'][a]['name'] for a in ab}
    msg = f"The fighter: {STYLE[st]}.\n\nThe kinds of attack:\n" + '\n'.join(f'- {nm[a]}: {WORDS[a]}' for a in ab) + '\n\nNames written earlier:\n' + '\n'.join(f"{nm[a]}: {', '.join(OLD[f'{st}/{nm[a]}'][:60])}" for a in ab)
    env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY'}
    r = subprocess.run(['claude', '-p', '--model', 'opus', '--effort', 'medium', '--system-prompt', SY, '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=msg, capture_output=True, text=True, env=env, cwd=tempfile.gettempdir(), timeout=900)
    j = json.loads(r.stdout); open('raw/' + os.path.basename(out), 'w').write(r.stdout); t = j['result']; d = json.loads(t[t.index('{'):t.rindex('}') + 1]); seen = set(); bad = []
    assert set(d) == set(nm.values()), (st, set(d) ^ set(nm.values()))
    for k, L in d.items():
        d[k] = [x for x in L if not (x.lower() in seen or seen.add(x.lower()))]; bad += [x for x in d[k] if len(x.split()) > 2 or not re.fullmatch(r"[A-Z][A-Za-z']*(?:[ -][A-Za-z']+)*", x)]
        if len(d[k]) < 12: bad.append(f'{k} only {len(d[k])}')
    json.dump(d, open(out, 'w'), indent=1); old = {k: set(OLD[f'{st}/{k}']) for k in d}
    return f"{st}: {sum(map(len, d.values()))} names, {sum(x in old[k] for k in d for x in d[k])} from the old lists, {j['duration_ms'] // 1000}s, {j['usage']['output_tokens']} tokens, faults {bad}"
if __name__ == '__main__':
    with ThreadPoolExecutor(2) as ex:
        for r in ex.map(one, sys.argv[1:] if sys.argv[1:] != ['all'] else list(STYLE)): print(r, flush=True)

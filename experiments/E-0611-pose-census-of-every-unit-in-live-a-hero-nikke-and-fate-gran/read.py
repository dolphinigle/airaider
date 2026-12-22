"""E-0611 step 3: Haiku reads every picture, one entry a picture (the designer: "ABSOLUTELY all the units, one by one, no exceptions").
  python3 read.py SET [LANES] [LIMIT]   SET: main | rest | again (a second blind read of a random tenth, to measure how far the answers can be trusted)
Eight pictures a call, each numbered; answers go to raw/read-SET.jsonl as they come; what is there is skipped; a picture that got no answer is asked again next run."""
import base64, json, os, random, subprocess, sys, tempfile, threading, collections, shutil
from concurrent.futures import ThreadPoolExecutor as P
BIN = shutil.which('claude')
CH = dict(body=['standing', 'walking', 'running', 'leaping', 'floating', 'sitting', 'kneeling', 'crouching', 'lying', 'cropped'], energy=['still', 'attitude', 'action'], doing=['fighting', 'casting', 'showing weapon', 'using a thing', 'gesture', 'resting', 'nothing'], eyes=['viewer', 'away', 'closed', 'hidden'], scene=['none', 'effects', 'place'], who=['one', 'with companion', 'several people', 'not a person'])
SYS = '''You classify the POSE of character art from mobile games, for a pose census. You see numbered pictures, one character picture each. Judge each picture on its own, by what is drawn. Ignore card frames and blank grey.
For every picture answer one JSON object on its own line, nothing else:
{"n": 1, "body": "", "energy": "", "doing": "", "eyes": "", "scene": "", "who": "", "pose": ""}
body: standing | walking | running (or lunging, charging, spinning on foot) | leaping (jumping, flying, falling, kicking in the air) | floating (hovering calmly) | sitting | kneeling | crouching | lying | cropped (the art stops above the knees, so the legs cannot be judged)
energy: how much the body moves.
  still = a relaxed or neutral stand or sit, nothing special done with the body
  attitude = a held pose with character: a flex, a hand on the hip, a weapon presented or leaned on, a wink and a sign, a proud or teasing posture. It could be held for a minute.
  action = caught in the middle of a movement that could not be held: a swing, a leap, a run, a throw, a thrust, a spin, a spell hurled out.
doing: fighting (striking, shooting, guarding) | casting (magic or a power at work) | showing weapon (held or presented, not used) | using a thing (a tool, food, a book, an instrument, a phone) | gesture (a sign, flex, wave, beckoning, hand on hip or face) | resting | nothing
eyes: viewer (looks at us) | away | closed | hidden (eyes not visible)
scene: none (blank or plain) | effects (light, fire, petals, splashes, no place) | place (a drawn place)
who: one | with companion (an animal, creature or machine beside them) | several people | not a person (a machine, animal or monster alone)
pose: the pose in 6 to 14 plain words, what the body does, no clothes and no looks, e.g. "leans back on a planted spear, one hand on hip"'''
def ask(b):
    c = []
    for i, x in enumerate(b, 1): c += [dict(type='text', text=f'Picture {i}:'), dict(type='image', source=dict(type='base64', media_type='image/jpeg', data=base64.b64encode(open(f'raw/img/{x["id"]}.jpg', 'rb').read()).decode()))]
    c.append(dict(type='text', text=f'Answer {len(b)} lines, n 1 to {len(b)}.'))
    env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    p = subprocess.run([BIN, '-p', '--model', 'haiku', '--effort', 'low', '--system-prompt', SYS, '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'],
                       input=json.dumps(dict(type='user', message=dict(role='user', content=c))) + '\n', capture_output=True, text=True, timeout=300, env=env, cwd=tempfile.gettempdir())
    r = [json.loads(l) for l in p.stdout.splitlines() if l.startswith('{')]; r = [x for x in r if x.get('type') == 'result']
    if not r or r[-1].get('is_error'): return [], (str(r[-1].get('result')) if r else p.stderr)[:160]
    got = {}
    for l in r[-1]['result'].splitlines():
        try: j = json.loads(l.strip().rstrip(','))
        except Exception: continue
        if isinstance(j, dict) and isinstance(j.get('n'), int) and 1 <= j['n'] <= len(b) and all(j.get(k) in v for k, v in CH.items()): got[j.pop('n')] = j
    return [dict(id=b[n - 1]['id'], **j) for n, j in got.items()], ''
def pick(s):
    L = json.load(open('raw/list.json')); same = json.load(open('raw/same.json')) if os.path.exists('raw/same.json') else {}
    main = lambda x: x['game'] != 'Live A Hero' or ('_skin' not in x['art'] and 'ADV' not in x['art']) or x.get('unreleased')
    L = [x for x in L if os.path.exists(f'raw/img/{x["id"]}.jpg') and x['id'] not in same]
    if s == 'main': return [x for x in L if main(x)]
    if s == 'rest': return [x for x in L if not main(x)]
    return random.Random(611).sample([x for x in L if main(x)], 300)
if __name__ == '__main__':
    s = sys.argv[1]; lanes = int(sys.argv[2]) if len(sys.argv) > 2 else 4; F = f'raw/read-{s}.jsonl'
    have = {json.loads(l)['id'] for l in open(F)} if os.path.exists(F) else set(); T = [x for x in pick(s) if x['id'] not in have]; random.Random(1).shuffle(T); n = len(T)
    if len(sys.argv) > 3: T = T[:int(sys.argv[3])]
    lock = threading.Lock(); err = collections.Counter(); done = [0]
    def go(b):
        try: r, e = ask(b)
        except Exception as x: r, e = [], str(x)[:120]
        with lock:
            if e: err[e] += 1
            done[0] += len(r); open(F, 'a').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in r))
    list(P(lanes).map(go, [T[i:i + 8] for i in range(0, len(T), 8)])); print(s, 'to read', n, 'asked', len(T), 'answered', done[0], 'errors', err.most_common(3))

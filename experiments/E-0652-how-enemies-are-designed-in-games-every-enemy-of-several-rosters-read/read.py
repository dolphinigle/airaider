"""E-0652 step 3: Haiku reads every enemy picture. python3 -B read.py main|again [LANES] -> raw/read-SET.jsonl  (again: a second blind read of 200)"""
import collections, glob, json, os, random, sys, threading
from concurrent.futures import ThreadPoolExecutor as P
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
CH = dict(kind=['human', 'beast person', 'monster person', 'monster', 'animal', 'undead', 'thing', 'swarm'], sex=['male', 'female', 'none'], look=['hot', 'cool', 'scary', 'eerie', 'gross', 'cute', 'funny', 'plain'], also=['hot', 'cool', 'scary', 'eerie', 'gross', 'cute', 'funny', 'plain'], pose=['attacking', 'threatening', 'standing', 'other'], eyes=['viewer', 'away', 'none'], build=['slim', 'curvy', 'athletic', 'muscular', 'huge', 'fat', 'gaunt', 'small', 'not a body'], skin=['covered', 'some', 'much', 'no skin'], role=['tank', 'fighter', 'fast', 'shooter', 'caster', 'helper', 'unclear'])
SYS = '''You classify pictures of ENEMIES from video games, for a study of how enemies are designed. You see numbered pictures, one enemy each. Judge each on its own, by what is drawn. Ignore card frames and blank grey.
For every picture answer one JSON object on its own line, nothing else:
{"n": 1, "kind": "", "sex": "", "look": "", "also": "", "pose": "", "eyes": "", "build": "", "skin": "", "role": "", "scariest": "", "words": ""}
kind: human (a person, elves and masked people too) | beast person (a person with a beast's or reptile's head or body) | monster person (person-shaped demon, angel, spirit, plant or slime with a readable face and body) | monster (not person-shaped) | animal (a real animal, maybe big or fierce) | undead (skeleton, zombie, ghost, corpse) | thing (machine, statue, armour, object, plant without a person's shape) | swarm (many small ones)
sex: male | female | none (cannot tell or has none)
look: the first impression it aims for. hot (attractive, sexy) | cool (stylish, impressive, you would want it as a figure) | scary (dangerous, menacing) | eerie (strange, uncanny, sad) | gross (disgusting) | cute | funny | plain (a common soldier or beast, no special impression)
also: the second impression, same list, different from look
pose: attacking (in the middle of a strike, leap, shot or spell) | threatening (ready to fight: weapon or claws up, looming, leaning in, roaring) | standing (upright, no threat in the body) | other (sits, lies, floats calmly, dances)
eyes: viewer (looks at us) | away | none (no eyes seen)
build: slim | curvy | athletic | muscular | huge | fat | gaunt | small | not a body
skin: how much bare skin or bare body a person-shaped one shows: covered | some | much | no skin (not person-shaped, or bones, metal, fur)
role: what it seems to do in a fight, read from the picture alone: tank (big shield, wall of a body) | fighter | fast (light, daggers, claws) | shooter | caster | helper (heals, commands, plays music) | unclear
scariest: the one thing that makes it dangerous or memorable, 2 to 6 plain words
words: the enemy in 5 to 12 plain words'''
import base64, shutil, subprocess, tempfile
src = open(glob.glob('../E-0611-*/read.py')[0]).read(); BIN = shutil.which('claude'); KEY = ('kind', 'look', 'pose'); exec(src[src.index('def ask(b):'):src.index('def pick(s):')].replace("all(j.get(k) in v for k, v in CH.items())", "all(j.get(k) in CH[k] for k in KEY)"))   # an off-list word in a lesser field is left blank, not the whole answer
if __name__ == '__main__':
    s = sys.argv[1]; F = f'raw/read-{s}.jsonl'; L = [x for x in json.load(open('raw/list.json')) if os.path.exists(f'raw/img/{x["id"]}.jpg')]
    if s == 'again': L = random.Random(652).sample(L, 200)
    have = {json.loads(l)['id'] for l in open(F)} if os.path.exists(F) else set(); T = [x for x in L if x['id'] not in have]; random.Random(1).shuffle(T); lock = threading.Lock(); err = collections.Counter(); done = [0]
    if len(sys.argv) > 3: T = T[:int(sys.argv[3])]
    def go(b):
        try: r, e = ask(b)
        except Exception as x: r, e = [], str(x)[:120]
        with lock:
            if e: err[e] += 1
            [x.update({k: ''}) for x in r for k in CH if x.get(k) not in CH[k]]; done[0] += len(r); open(F, 'a').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in r))
    list(P(int(sys.argv[2]) if len(sys.argv) > 2 else 6).map(go, [T[i:i + 8] for i in range(0, len(T), 8)])); print(s, 'asked', len(T), 'answered', done[0], 'errors', err.most_common(3)); print('END')

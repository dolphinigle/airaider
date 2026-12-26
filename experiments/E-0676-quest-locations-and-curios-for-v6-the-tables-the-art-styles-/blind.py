"""E-0676: the blind player (point 2785: "it should be visible why it must be done"). Haiku gets only what the picture of a curio shows, never its name, skills or what it holds, and says why a squad would deal with it.
blind.py [final/x.yaml ..] (none: all) -> raw/play/blind/<place>.json; blind.py list ENEMY ..: the rows that were not understood"""
import json, os, re, sys, glob, random, subprocess, final as F
from concurrent.futures import ThreadPoolExecutor
def ask(t): return subprocess.run(['/home/irvan/.local/bin/claude', '-p', '--model', 'haiku', '--tools', '', '--no-session-persistence', '--setting-sources', ''], input=t, capture_output=True, text=True, timeout=170, cwd='/tmp').stdout.strip()
WHY = dict(A='there is gold in it to take', B='there is a closed box to carry off', C='this person needs something, and would join the squad if helped', D='this person belongs to the enemy or is up to no good, and should be taken prisoner', E='it is a rare, precious stuff to craft from', F='useful goods to take: food, drink, cloth, tools',
 G='a precious object to take', H='it lets the squad rest or heal', I='it helps to win the next fight here: arms, a blessing, or a trick against the enemy', J='it is hurting everybody who comes past, or is just about to', K='it is about to warn, wake or strengthen the enemy', L='it will wound somebody who comes too close', M='it bars the way: nobody gets past', X='I cannot tell; I would simply walk past it')
KEY = dict(zip(['gold', 'loot box', 'recruit', 'captive', 'material', 'goods', 'valuable item', 'heals the squad', 'next fight easier', 'danger: everyone is hurt', 'danger: next fight harder', 'danger: one injury', 'danger: the quest ends'], 'ABCDEFGHIJKLM'))
NEAR = [set('ABEFGH'), set('JL')]   # one prize taken for another, or one hurt for another: the reason to act is understood all the same
def go(f):
    d = F.load(f); Q = d['curios'][:]; random.Random(d['location']).shuffle(Q); loc = d['location']
    t = f"""You play a fantasy game. Your squad of heroes walks through "{loc}", where the enemy is: {d['enemy']}. In each room stands one thing, person or animal. You see only its picture; here is what each picture shows:
""" + '\n'.join(f"{i}. {q['concept']}" for i, q in enumerate(Q, 1)) + "\n\nWhy would you deal with it instead of simply walking past? Choose the ONE reason that the picture itself shows, as an ordinary player would see it in two seconds. Do not work out a clever reason; if none is plain, choose X.\n" + '\n'.join(f'{k}: {v}' for k, v in WHY.items()) + f"""\n\nThen the second question: the squad has plenty of room and simply walks past it on the path, touching nothing. What happens to them? HARM: something bad plainly happens at once, from what the picture shows. MAYBE: only if they were careless, came too near, or something else set it off. NOTHING: they walk on. BLOCKED: they cannot pass.
Answer with only {len(Q)} lines, each: number, letter, one of HARM MAYBE NOTHING BLOCKED, and in at most eight words what you see that tells you. Example: 3 M BLOCKED a wall of rocks fills the path"""
    for _ in range(3):
        o = {int(a): (b, p, c.strip()) for a, b, p, c in re.findall(r'^\W*(\d+)\W+([A-MX])\b\W*(HARM|MAYBE|NOTHING|BLOCKED)\W*(.*)$', ask(t), re.M)}
        if set(o) == set(range(1, len(Q) + 1)): break
    else: return f, None
    out = []
    for i, q in enumerate(Q, 1):
        a, past, why = o[i]; want = {KEY[h] for h in q['holds']}; ok = a in want or any(a in n and want & n for n in NEAR); danger = [h for h in q['holds'] if 'danger' in h]; ok = ok and (not danger or past in (('BLOCKED',) if 'ends' in danger[0] else ('HARM',) if 'fight' not in danger[0] else ('HARM', 'MAYBE'))); out.append(dict(name=q['name'], holds=q['holds'], said=a, past=past, why=why, ok=ok, concept=q['concept']))
    json.dump(out, open(f"raw/play/blind/{os.path.basename(f)[:-5]}.json", 'w'), ensure_ascii=False, indent=1); return f, out
if __name__ == '__main__':
    if sys.argv[1:2] == ['list']:
        for f in sorted(glob.glob('final/*.yaml')):
            d = F.load(f); p = f"raw/play/blind/{os.path.basename(f)[:-5]}.json"
            if d['enemy'] in sys.argv[2:] and os.path.exists(p): print('\n#', d['location'], f); [print(f"- {r['name']} [{', '.join(r['holds'])}] {r['concept']} || the player: {r['said']} ({WHY[r['said']]}); walking on: {r['past']}; {r['why']}") for r in json.load(open(p)) if not r['ok']]
        sys.exit()
    os.makedirs('raw/play/blind', exist_ok=True); fs = sys.argv[1:] or sorted(glob.glob('final/*.yaml'))
    with ThreadPoolExecutor(5) as ex:
        for f, o in ex.map(go, fs):
            if o is None: print('FAILED', f); continue
            if len(fs) < 12:
                for r in o: print('ok ' if r['ok'] else 'BAD', os.path.basename(f)[4:-5], '|', r['name'], r['holds'], '->', r['said'], r['past'], r['why'])

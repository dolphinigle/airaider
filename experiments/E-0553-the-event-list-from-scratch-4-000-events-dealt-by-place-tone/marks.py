"""The mark `new` (no picture yet) leaves every card whose picture is filed: in table/art/drawn.json and in airaider-events/pics. Called last by finalize.py; python3 marks.py by itself is safe."""
import json, os
def put_in():
    D = json.load(open('table/art/drawn.json')); have = {f[:-5] for f in os.listdir('/mnt/work/airaider-events/pics') if f.endswith('.webp')}; off = 0; left = []
    for f in ('four', 'one'):
        p = f'table/final/{f}.jsonl'; L = [json.loads(l) for l in open(p)]
        for e in L:
            for k, c in enumerate(e['cards'] + e.get('avatar_cards', []), 1):   # the player's own character's stories are the game's tellings after the others
                if 'new' in c:
                    i = f"{e['id']}-{k if k > len(e['cards']) else c.get('v') or k}"
                    if i in D and i in have: del c['new']; off += 1
                    else: left.append(i)
        open(p, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L)
    print('marks taken away:', off, '; cards without a picture:', len(left), left[:3], [i for i in left if not 'e8099' <= i[:5] <= 'e8141'])
if __name__ == '__main__': put_in()

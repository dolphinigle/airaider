"""The approved pictures into the final set: /mnt/work/airaider-events/pics/STORY.png, listed in table/art/drawn.json {story: the drawing it came from}. The bulk run draws only events that are not in it.
python3 take_in.py PREFIX-STORY .. ; python3 take_in.py left -> how many are still to draw"""
import json, os, shutil, sys
import art_lean as A
OUT = '/mnt/work/airaider-events/pics/'; os.makedirs(OUT, exist_ok=True); F = A.D + 'drawn.json'; D = json.load(open(F)) if os.path.exists(F) else {}; E = {e['id'] for e in A.everything()}; ev = lambda i: i.rsplit('-', 1)[0]
def left(): return [x for x in json.load(open(A.D + 'draw.json')) if x['id'] not in D]  # draw_list.py: the mixed story of every event
if __name__ == '__main__':
    for n in sys.argv[1:] if sys.argv[1:] != ['left'] else []:
        i = n.split('-', 1)[1]
        if ev(i) not in E: print(n, 'its event was cut'); continue
        old = [k for k in D if ev(k) == ev(i) and k != i]
        if old: print(n, 'the event has', old, 'too')
        shutil.copy2(f'raw/pics/{n}.png', f'{OUT}{i}.png'); D[i] = n
    json.dump(D, open(F, 'w'), indent=1); print(len(D), 'in the final set,', len(left()), 'events still to draw of', len(E))

"""The approved pictures into the final set: /mnt/work/airaider-events/pics/STORY.png, listed in table/art/drawn.json {story: the drawing it came from}. The bulk run draws only events that are not in it.
python3 take_in.py PREFIX-STORY ..   takes pictures in (not while draw_run.py runs: it writes the same list)
python3 take_in.py left              counts only, changes nothing: what this run still has to draw, and the marks against the files
python3 take_in.py rest              for the later fill: every story of the final events without a picture, to table/art/undrawn.json; the drawn ones are never in it"""
import json, os, shutil, sys
import art_lean as A, final_pic as FP
OUT = '/mnt/work/airaider-events/pics/'; os.makedirs(OUT, exist_ok=True); F = A.D + 'drawn.json'; D = json.load(open(F)) if os.path.exists(F) else {}; E = {e['id'] for e in A.everything()}; ev = lambda i: i.rsplit('-', 1)[0]
def left(): return [x for x in json.load(open(A.D + 'draw.json')) if x['id'] not in D]  # draw_list.py: the mixed story of every event
def rest(): return [i for e in A.everything() for k in range(len(e.get('cards') or [e])) if (i := f'{e["id"]}-{k + 1}') not in D and not FP.found(i, OUT)]  # marked, or the file is there: never drawn twice
if __name__ == '__main__':
    a = sys.argv[1:]
    if a in (['left'], ['rest'], []):
        files = FP.drawn(OUT); R = rest()
        print(len(D), 'marked as drawn,', len(left()), 'left in this run,', len(R), 'stories without a picture in all; marked without a file:', sorted(set(D) - files)[:5], 'file without a mark:', sorted(files - set(D))[:5])
        if a == ['rest']: json.dump(R, open(A.D + 'undrawn.json', 'w'), indent=0)
        sys.exit()
    import fcntl; hold = open('/mnt/work/airaider-events/lock', 'a'); fcntl.flock(hold, fcntl.LOCK_EX | fcntl.LOCK_NB)  # stops here while the bulk run draws
    for n in a:
        i = n.split('-', 1)[1]
        if ev(i) not in E: print(n, 'its event was cut'); continue
        old = [k for k in D if ev(k) == ev(i) and k != i]
        if old: print(n, 'the event has', old, 'too')
        shutil.copy2(f'raw/pics/{n}.png', f'{OUT}{i}.png'); D[i] = n
        if os.path.exists(f'{OUT}{i}.webp'): os.remove(f'{OUT}{i}.webp')  # the old picture's; /to-webp makes the new one
    json.dump(D, open(F, 'w'), indent=1); print(len(D), 'in the final set,', len(left()), 'events still to draw of', len(E))

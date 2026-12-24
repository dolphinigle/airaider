"""E-0627: merge every v6 unit splash into one set -> /mnt/work/airaider-splash-v6/{pics,keyed,prompts}/TABLE/ID.*  (python3 -B merge.py)
Copies, never moves: E-0626 (folder 4, /mnt/work/airaider-splash) first, then the 603 large-bulge men (/mnt/work/airaider-bulge),
then the designer's redraws (/mnt/work/airaider-bulge/fixes) over E-0626's. Rerun after any new redraw: it copies only what changed.
Writes merged.json (id -> source) and prints counts, the ids with no picture (refused) and pictures with no cut faces."""
import collections, filecmp, glob, json, os, shutil
O = '/mnt/work/airaider-splash-v6'; SRC = [('E-0626', '/mnt/work/airaider-splash'), ('E-0627', '/mnt/work/airaider-bulge'), ('fix', '/mnt/work/airaider-bulge/fixes')]
KEEP = {'wolfkin-man/two-handed-heavy-5'}   # Brec Heathflank's own picture (D-1103 point 2145): E-0626's stays, never a fix over it
src, ids, copied = {}, set(), collections.Counter()
for name, d in SRC:
    for k, ext in (('prompts', 'txt'), ('pics', 'png'), ('keyed', 'png')):
        for f in glob.glob(f'{d}/{k}/*/*.{ext}'):
            s = f[len(d) + len(k) + 2:-len(ext) - 1]
            if s in KEEP and name == 'fix': continue
            if name != 'fix' and k != 'prompts' and s not in KEEP and os.path.exists(f'{SRC[-1][1]}/{k}/{s}.{ext}'): continue   # a redraw wins: never copy the old one over it first
            if k == 'pics':
                assert name == 'fix' or s not in src, ('drawn twice', s, src.get(s), name)
                src[s] = name
            ids.add(s); o = f'{O}/{k}/{s}.{ext}'; os.makedirs(os.path.dirname(o), exist_ok=True)
            if not os.path.exists(o) or not filecmp.cmp(f, o, shallow=False): shutil.copy2(f, o + '.part'); os.replace(o + '.part', o); copied[k] += 1
pics = {s for s in ids if os.path.exists(f'{O}/pics/{s}.png')}
json.dump(dict(sorted(src.items())), open(O + '/merged.json', 'w'), indent=0)
print(f'{len(ids)} looks, {len(pics)} drawn ({collections.Counter(src.values())}), copied now {dict(copied)}')
print('no picture:', sorted(ids - pics))
print('faces not cut:', sorted(s for s in pics if not os.path.exists(f'{O}/keyed/{s}.png')))
print('picture without prompt:', sorted(s for s in pics if not os.path.exists(f'{O}/prompts/{s}.txt')))

"""E-0627: merge every v6 unit splash into one set -> /mnt/work/airaider-splash-v6/{pics,keyed,prompts}/TABLE/ID.*  (python3 -B merge.py)
Copies, never moves: the designer's redraws (/mnt/work/airaider-bulge/fixes) over the merged set. Rerun after any new redraw: it copies only what changed; then /to-webp on keyed/ (with --again).
The sources of the first merge (E-0626 and the 603 large-bulge men) are in Backblaze since 2026-12-25 (docs/archive.md); merged.json remembers them.
Writes merged.json (id -> source) and prints counts, the ids with no picture (refused) and pictures with no cut faces."""
import collections, filecmp, glob, json, os, shutil
O = '/mnt/work/airaider-splash-v6'; SRC = [('fix', '/mnt/work/airaider-bulge/fixes')]
KEEP = {'wolfkin-man/two-handed-heavy-5'}   # Brec Heathflank's own picture (D-1103 point 2145): E-0626's stays, never a fix over it
src = json.load(open(O + '/merged.json')); ids, copied = set(src), collections.Counter()
for name, d in SRC:
    for k, ext in (('prompts', 'txt'), ('pics', 'png'), ('keyed', 'png')):
        for f in glob.glob(f'{d}/{k}/*/*.{ext}'):
            s = f[len(d) + len(k) + 2:-len(ext) - 1]
            if s in KEEP and name == 'fix': continue
            if k == 'pics': src[s] = name
            ids.add(s); o = f'{O}/{k}/{s}.{ext}'; os.makedirs(os.path.dirname(o), exist_ok=True)
            w = f'{O}/{k}/{s}.webp'  # keyed/ is WebP since 2026-12-26 (D-1103 point 2644), pics/ since 2026-12-31: it has the time of the PNG it was made from
            if not os.path.exists(o) and os.path.exists(w) and os.stat(w).st_mtime_ns == os.stat(f).st_mtime_ns: continue
            if not os.path.exists(o) or not filecmp.cmp(f, o, shallow=False): shutil.copy2(f, o + '.part'); os.replace(o + '.part', o); copied[k] += 1
pics = {s for s in ids if os.path.exists(f'{O}/pics/{s}.png') or os.path.exists(f'{O}/pics/{s}.webp')}
json.dump(dict(sorted(src.items())), open(O + '/merged.json', 'w'), indent=0)
print(f'{len(ids)} looks, {len(pics)} drawn ({collections.Counter(src.values())}), copied now {dict(copied)}')
print('no picture:', sorted(ids - pics))
print('faces not cut:', sorted(s for s in pics if not os.path.exists(f'{O}/keyed/{s}.png') and not os.path.exists(f'{O}/keyed/{s}.webp')))
print('picture without prompt:', sorted(s for s in pics if not os.path.exists(f'{O}/prompts/{s}.txt')))

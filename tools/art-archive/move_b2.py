#!/usr/bin/env python3
"""One time: everything in the Backblaze bucket to Google Drive, unpacked into plain files (D-1103 point 2644).

  move_b2.py          go on where it stopped; removes nothing in Backblaze
  move_b2.py status   what has moved

The cold sets come down bundle by bundle (about 0.5 GB), go up under their real paths, and count when every file's SHA-256 on Drive is
the set's. The unit-art originals (archive.py's manifests) become the sets v5-merc-originals and v5-thrall-originals the same way.
"""
import json, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import cold, drive  # noqa: E402
from b2 import Store  # noqa: E402

DONE = cold.STATE / 'moved.json'; WORK = cold.STATE / 'work'; V1 = 'airaider-art/v1/'
ORIGINALS = {'e52cf34a': ('v5-merc-originals', 'Uncut originals of the first merc production (E-0508, archived by E-0529)'),
             'd3f1c3c5': ('v5-thrall-originals', 'Uncut originals of the first thrall production (E-0530)')}


def again(get, tries=6):
    """One lost download among 150 small ones must not cost the bundle (2026-12-28)."""
    for i in range(tries):
        try: return get()
        except RuntimeError:
            if i == tries - 1: raise
            time.sleep(5 * 2 ** i)


def bundles(d):
    """The set's downloads: [(name, fetch into a folder)], each about half a GB."""
    if d.get('kind') == 'objects':
        store = Store()
        for i in range(0, len(d['files']), 150):
            def fetch(to, some=d['files'][i:i + 150]):
                def one(f): q = cold.inside(to, f[0]); q.parent.mkdir(parents=True, exist_ok=True); again(lambda: store.get(f'{V1}objects/{f[1]}', q))
                with ThreadPoolExecutor(4) as pool: list(pool.map(one, some))
            yield str(i), fetch, d['files'][i:i + 150]
        return
    want = {}
    for p, sha, z, part in d['files']: want.setdefault(part, []).append((p, sha, z))
    for part, files in want.items():
        def fetch(to, part=part, files=files):
            m = {}
            for p, sha, _ in files: m.setdefault(sha, []).append(p)
            cold.from_b2({part: m}, to)
        yield part, fetch, files


def move(d, done):
    name = d['name']; have = set(done.setdefault(name, [])); todo = [b for b in bundles(d) if b[0] not in have]
    print(f"{time.strftime('%d %b %H:%M')} {name}: {len(d['files'])} files, {sum(f[2] for f in d['files']) / 1e9:.1f} GB, {len(todo)} bundles to go", flush=True)

    def down(b):
        t = tempfile.TemporaryDirectory(dir=WORK); b[1](Path(t.name).resolve()); return t
    with ThreadPoolExecutor(1) as pool:  # one bundle comes down while the one before goes up
        ahead = pool.submit(down, todo[0]) if todo else None
        for i, b in enumerate(todo):
            t = ahead.result(); ahead = pool.submit(down, todo[i + 1]) if i + 1 < len(todo) else None
            with t as here: drive.copy([f[0] for f in b[2]], here, f'arch:{drive.BASE}/{name}')
            done[name].append(b[0]); cold.save(DONE, done); print(f"  {time.strftime('%H:%M')} {i + 1} of {len(todo)}", flush=True)
    there = drive.listing(name); bad = [f for f in d['files'] if there.get(f[0]) != (f[1], f[2])]
    if bad:  # their bundles go again on the next run
        again = {b[0] for b in bundles(d) if {f[0] for f in b[2]} & {f[0] for f in bad}}; done[name] = [x for x in done[name] if x not in again]; cold.save(DONE, done)
        raise RuntimeError(f'{name}: {len(bad)} files differ on Drive, e.g. {bad[0][0]}; run again')
    cold.keep_list({**{k: v for k, v in d.items() if k != 'kind'}, 'files': [f[:3] for f in d['files']]}); print(f"{time.strftime('%d %b %H:%M')} {name}: moved and compared", flush=True)


def originals():
    store = Store(); out, covered = [], set()
    with tempfile.TemporaryDirectory(dir=WORK) as t:
        for k in store.keys(V1 + 'manifests/'):
            p = Path(t, k.split('/')[-1]); store.get(k, p); files = [[f['path'], f['sha256'], f['size']] for f in json.loads(p.read_text())['files']]
            out.append((p.stem[:8], files))
    for tag, files in sorted(out, key=lambda x: -len(x[1])):
        if {(f[0], f[1]) for f in files} <= covered: continue  # the trials are part of the two large ones
        name, note = ORIGINALS.get(tag, (f'originals-{tag}', 'Unit art originals'))
        covered |= {(f[0], f[1]) for f in files}; yield {'name': name, 'from': 'archive.py work folder', 'note': note, 'date': '2026-12-15', 'files': files, 'kind': 'objects'}
    if loose := {k.split('/')[-1] for k in store.keys(V1 + 'objects/')} - {s for _, s in covered}: print(f'{len(loose)} objects are in no manifest, e.g. {sorted(loose)[0]}', flush=True)


def main():
    WORK.mkdir(parents=True, exist_ok=True); done = json.loads(DONE.read_text()) if DONE.exists() else {}
    sets = [json.loads(p.read_text()) for p in sorted((cold.STATE / 'sets').glob('*.json'))]
    if sys.argv[1:] == ['status']:
        for d in sets: print(d['name'], 'on Drive' if d.get('on') == 'drive' else f"{len(done.get(d['name'], []))} of {len({f[3] for f in d['files']})} bundles")
        return
    for d in sets:
        if d.get('on') != 'drive': move(d, done)
    for d in originals():
        if not (cold.STATE / 'sets' / f"{d['name']}.json").exists(): move(d, done)
    print('ALL MOVED', flush=True)


if __name__ == '__main__': main()

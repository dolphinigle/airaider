#!/usr/bin/env python3
"""Cold storage: the pictures, sounds and packs of finished work, kept in the private Backblaze bucket.

  cold.py plan <folder>                       what would go: files and size, nothing is sent
  cold.py store <name> <folder> [--note ..]   send them; each part is downloaded again and compared before it counts
  cold.py list                                the sets stored from this machine
  cold.py show <name>                         the files in a set (fetches its list from Backblaze if it is not here)
  cold.py restore <name> --to <new folder> [--only <text in the path>]
  cold.py free <name> [--under dirs.txt] [--if-webp] [--go]   remove the local copies of a stored set; without --go it only counts

Only media (MEDIA below) goes; texts, tables and code stay where they are. Only `free --go` deletes anything local, and only a file
whose bytes are the stored ones, whose part is still in the bucket, and (--if-webp) that has its WebP from to_webp.py beside it.
A list for --under names folders inside the root, one a line; a line that starts with "-" names a folder to leave out.
Files are kept by their SHA-256, so the same picture in ten places is sent once. Parts are plain tar files of about 500 MB,
`airaider-art/v1/cold/parts/<sha256>.tar`; a set's list is `airaider-art/v1/cold/sets/<name>.json` (path, sha256, size, part).
State: ~/airaider-data/art-archive/cold (index.json, sets/). An interrupted `store` carries on where it stopped.
"""
import argparse, fcntl, hashlib, io, json, os, re, sys, tarfile, tempfile, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Lock, Semaphore
sys.path.insert(0, str(Path(__file__).resolve().parent))
from b2 import NOT_FOUND, Store, checked_key  # noqa: E402

BASE = 'airaider-art/v1/cold/'
STATE = Path(os.environ.get('AIRAIDER_DATA') or Path.home() / 'airaider-data') / 'art-archive' / 'cold'
MEDIA = set('.png .jpg .jpeg .webp .gif .mp3 .wav .ogg .oga .flac .m4a .aif .aiff .mp4 .webm .zip .rar .7z'.split())
PART, WORKERS = 500_000_000, 4


def digest(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        while chunk := f.read(1 << 22): h.update(chunk)
    return h.hexdigest()


def media(root, under=None, ext=None):
    """The media files of a folder; under: a text file naming the only folders inside it to take (and "-folder" to leave out)."""
    lines = [l.strip() for l in Path(under).read_text().splitlines() if l.strip()] if under else ['.']
    tops, out = [Path(root, l) for l in lines if l[0] != '-'], {Path(root, l[1:].strip()) for l in lines if l[0] == '-'}
    if missing := [str(t) for t in [*tops, *out] if not t.is_dir()]: sys.exit(f'No such folder: {missing[:3]}')
    kinds, seen = {'.' + e.strip('.').lower() for e in ext.split(',')} if ext else MEDIA, set()
    for here, dirs, files in (w for t in tops for w in os.walk(t)):
        dirs[:] = sorted(d for d in dirs if d != '.git' and Path(here, d) not in out)
        for f in sorted(files):
            p = Path(here, f)
            if p.suffix.lower() in kinds and p not in seen and p.is_file() and not p.is_symlink(): seen.add(p); yield p


def save(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix('.tmp'); tmp.write_text(json.dumps(data)); os.replace(tmp, path)


def upload(store, key, path):
    """Send one object unless it is there, then download it and compare. The caller holds the machine's writer lock."""
    checked_key(key); want = digest(path)
    for attempt in range(6):
        if attempt: time.sleep(20 * attempt)
        try:
            head = store._run('head-object', '--key', key)
            if head.returncode:
                if head.returncode != 254 or head.stderr.strip() not in NOT_FOUND: continue
                if store._run('put-object', '--key', key, '--body', str(path)).returncode: continue
            with tempfile.TemporaryDirectory(dir=path.parent) as d:
                back = Path(d, 'back'); store.get(key, back)
                if digest(back) == want: return
                sys.exit(f'{key}: what came back differs from what was sent. Stopped; nothing was deleted.')
        except RuntimeError as e: print('  retry:', e, flush=True)
    raise RuntimeError(f'{key}: six tries failed')


def cmd_store(a):
    if not re.fullmatch(r'[A-Za-z0-9._-]+', a.name): sys.exit('A set name has letters, digits, . _ - only.')
    root = Path(a.folder).resolve(); store = Store(); STATE.mkdir(parents=True, exist_ok=True)
    lock = open(STATE / 'writer.lock', 'w')
    try: fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError: sys.exit('Another cold.py store is running.')
    store.verify_private()
    index = json.loads((STATE / 'index.json').read_text()) if (STATE / 'index.json').exists() else {}
    files, waiting, guard, room = [], {}, Lock(), Semaphore(WORKERS + 1)  # at most five parts on the disk at once
    work = Path(tempfile.mkdtemp(prefix='cold-', dir=a.work)); t0 = time.time(); sent = [0]

    def ship(path, members):
        try:
            name = digest(path); upload(store, f'{BASE}parts/{name}.tar', path); sent[0] += path.stat().st_size
            with guard: index.update({s: [name, z] for s, z in members.items()}); save(STATE / 'index.json', index)
            print(f'  {sent[0] / 1e9:.1f} GB safe, {sent[0] / 1e6 / (time.time() - t0):.1f} MB/s', flush=True)
        finally: path.unlink(missing_ok=True); room.release()

    with ThreadPoolExecutor(WORKERS) as pool:
        jobs, tar, members, n = [], None, {}, 0

        def close():
            nonlocal tar, members
            if tar: tar.close(); jobs.append(pool.submit(ship, Path(tar.name), members)); tar, members = None, {}
        for p in media(root, a.under, a.ext):
            size = p.stat().st_size
            if size > PART: sha, data = digest(p), None
            else: data = p.read_bytes(); sha, size = hashlib.sha256(data).hexdigest(), len(data)
            files.append([str(p.relative_to(root)), sha, size])
            if sha in index or sha in waiting: continue
            waiting[sha] = 1
            if tar is None: room.acquire(); n += 1; tar = tarfile.open(work / f'{n}.tar', 'w')
            info = tarfile.TarInfo(sha); info.size = size
            if data is None:
                with open(p, 'rb') as f: tar.addfile(info, f)
            else: tar.addfile(info, io.BytesIO(data))
            members[sha] = size
            if tar.fileobj.tell() > PART: close()
            for j in [j for j in jobs if j.done()]: j.result(); jobs.remove(j)
        close()
        for j in jobs: j.result()
    os.rmdir(work)
    out = STATE / 'sets' / f'{a.name}.json'
    save(out, {'name': a.name, 'from': str(root), 'note': a.note, 'date': time.strftime('%Y-%m-%d'), 'files': [[p, s, z, index[s][0]] for p, s, z in files]})
    key = f'{BASE}sets/{a.name}.json'
    if store._run('head-object', '--key', key).returncode == 0: key = f'{BASE}sets/{a.name}.{digest(out)[:12]}.json'
    upload(store, key, out)
    print(f'{a.name}: {len(files)} files, {sum(z for _, _, z in files) / 1e9:.2f} GB, stored and compared; list {key}')


def load(name):
    p = STATE / 'sets' / f'{name}.json'
    if not p.exists(): p.parent.mkdir(parents=True, exist_ok=True); Store().get(f'{BASE}sets/{name}.json', p)
    return json.loads(p.read_text())


def cmd_restore(a):
    want, to = {}, Path(a.to).resolve()
    for p, sha, _, part in load(a.name)['files']:
        if not a.only or a.only in p: want.setdefault(part, {}).setdefault(sha, []).append(p)
    if not want: sys.exit('No file matches.')
    to.mkdir(parents=True); store = Store(); n = 0
    for part, members in want.items():
        with tempfile.TemporaryDirectory(dir=to) as d:
            t = Path(d, 'part'); store.get(f'{BASE}parts/{part}.tar', t)
            if digest(t) != part: sys.exit(f'{part}: damaged download')
            with tarfile.open(t) as tar:
                for sha, paths in members.items():
                    data = tar.extractfile(sha).read()
                    if hashlib.sha256(data).hexdigest() != sha: sys.exit(f'{paths[0]}: damaged')
                    for p in paths:
                        q = (to / p).resolve()
                        if to not in q.parents: sys.exit(f'bad path {p}')
                        q.parent.mkdir(parents=True, exist_ok=True); q.write_bytes(data); n += 1
    print(f'{n} files restored to {to}')


def has_webp(p):
    """to_webp.py gives the WebP the PNG's own time, so an equal time means: made from this very PNG."""
    w = p.with_suffix('.webp')
    return w != p and w.is_file() and w.stat().st_size > 0 and w.stat().st_mtime_ns == p.stat().st_mtime_ns


def cmd_free(a, store=None):
    d = load(a.name); root = Path(d['from']); store = store or Store()
    if not root.is_dir(): sys.exit(f'{root} is not here.')
    there = set(store.keys(BASE + 'parts/'))
    allowed = {str(p.relative_to(root)) for p in media(root, a.under)} if a.under else None
    why, go = {}, []

    def keep(reason, path): why.setdefault(reason, []).append(path)
    for path, sha, size, part in d['files']:
        p = root / path
        if allowed is not None and path not in allowed: continue
        if p.is_symlink() or not p.is_file(): keep('already gone', path)
        elif f'{BASE}parts/{part}.tar' not in there: keep('its part is not in the bucket', path)
        elif a.if_webp and not has_webp(p): keep('no WebP made from it', path)
        elif p.stat().st_size != size or digest(p) != sha: keep('changed since it was stored', path)
        else: go.append((path, p, size, p.stat().st_nlink))
    linked = [g for g in go if g[3] > 1]
    print(f"{d['name']} in {root}: {len(go)} files, {sum(g[2] for g in go) / 1e9:.2f} GB {'removed' if a.go else 'can go (nothing removed; add --go)'}")
    if linked: print(f'  {len(linked)} of them ({sum(g[2] for g in linked) / 1e9:.2f} GB) have a second name elsewhere: their space stays taken until that goes too')
    for reason, l in why.items(): print(f'  kept, {reason}: {len(l)}, e.g. {l[0]}')
    if not a.go: return
    notes = {}
    for path, p, size, _ in go:
        p.unlink(); m = re.match(r'experiments/E-[^/]+', path); n = notes.setdefault(m[0] if m else '.', [0, 0]); n[0] += 1; n[1] += size
    for top, (n, z) in notes.items():
        only = '' if top == '.' else f' --only {top}/'
        with open(root / top / 'ARCHIVED.md', 'a') as f:
            f.write(f"# Pictures and sounds of this folder are in Backblaze ({time.strftime('%Y-%m-%d')}, set `{d['name']}`)\n\n{n} files, {z / 1e9:.2f} GB. {'Their WebP copies are' if a.if_webp else 'The texts, tables and scripts are'} still here. In any working folder:\n\n"
                    f"    python3 tools/art-archive/cold.py restore {d['name']} --to <new folder>{only}\n\nWhat is archived: `docs/archive.md`.\n\n")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); sub = ap.add_subparsers(dest='cmd', required=True)
    p = sub.add_parser('plan'); p.add_argument('folder'); p.add_argument('--under'); p.add_argument('--ext', help='only these kinds, e.g. png')
    p = sub.add_parser('store'); p.add_argument('name'); p.add_argument('folder'); p.add_argument('--note', default=''); p.add_argument('--work', default=None); p.add_argument('--under', help='a text file: the only folders inside it to take, one a line'); p.add_argument('--ext', help='only these kinds, e.g. png')
    sub.add_parser('list'); p = sub.add_parser('show'); p.add_argument('name')
    p = sub.add_parser('restore'); p.add_argument('name'); p.add_argument('--to', required=True); p.add_argument('--only')
    p = sub.add_parser('free'); p.add_argument('name'); p.add_argument('--under'); p.add_argument('--if-webp', action='store_true'); p.add_argument('--go', action='store_true')
    a = ap.parse_args()
    if a.cmd == 'plan': z = [p.stat().st_size for p in media(Path(a.folder).resolve(), a.under, a.ext)]; print(f'{len(z)} files, {sum(z) / 1e9:.2f} GB')
    if a.cmd == 'store': cmd_store(a)
    if a.cmd == 'list':
        for p in sorted((STATE / 'sets').glob('*.json')): d = json.loads(p.read_text()); print(d['name'], d['date'], len(d['files']), 'files', f"{sum(f[2] for f in d['files']) / 1e9:.2f} GB", d['note'])
    if a.cmd == 'show':
        for f in load(a.name)['files']: print(f[2], f[0])
    if a.cmd == 'restore': cmd_restore(a)
    if a.cmd == 'free': cmd_free(a)


if __name__ == '__main__': main()

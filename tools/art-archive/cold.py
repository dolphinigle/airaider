#!/usr/bin/env python3
"""The archive: pictures, sounds and packs of finished work, kept as plain files in Google Drive, Archives/airaider/<set>/<path>.

  cold.py plan <folder>                       what would go: files and size, nothing is sent
  cold.py store <set> <folder> [--note ..]    send them, then compare every file with the SHA-256 Google gives for what it holds
  cold.py list                                the sets, and where each one is
  cold.py show <set>                          the files in a set
  cold.py restore <set> --to <new folder> [--only <text in the path>]
  cold.py free <set> [--under dirs.txt] [--if-webp] [--go]   remove the local copies of a stored set; without --go it only counts

Only media (MEDIA below) goes; texts, tables and code stay where they are. Only `free --go` deletes anything local, and only a file
whose bytes are the ones on Drive at that moment, and (--if-webp) that has its WebP from to_webp.py beside it.
A list for --under names folders or single files inside the root, one a line; a line that starts with "-" names a folder to leave out.
A set's list (path, sha256, size) is in ~/airaider-data/art-archive/cold/sets and in Archives/airaider/_lists. An interrupted `store`
carries on when run again. Sets that have not moved from Backblaze yet (move_b2.py) are restored from there.
"""
import argparse, fcntl, hashlib, json, os, re, sys, tarfile, tempfile, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import drive  # noqa: E402

B2 = 'airaider-art/v1/cold/'
STATE = Path(os.environ.get('AIRAIDER_DATA') or Path.home() / 'airaider-data') / 'art-archive' / 'cold'
MEDIA = set('.png .jpg .jpeg .webp .gif .mp3 .wav .ogg .oga .flac .m4a .aif .aiff .mp4 .webm .zip .rar .7z'.split())


def digest(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        while chunk := f.read(1 << 22): h.update(chunk)
    return h.hexdigest()


def media(root, under=None, ext=None):
    """The media files of a folder; under: a text file naming the only folders and files inside it to take (and "-folder" to leave out)."""
    lines = [l.strip() for l in Path(under).read_text().splitlines() if l.strip()] if under else ['.']
    tops, out = [Path(root, l) for l in lines if l[0] != '-'], {Path(root, l[1:].strip()) for l in lines if l[0] == '-'}
    if missing := [str(t) for t in [*tops, *out] if not t.exists()]: sys.exit(f'Not there: {missing[:3]}')
    kinds, seen = {'.' + e.strip('.').lower() for e in ext.split(',')} if ext else MEDIA, set()
    single = ((t.parent, [], [t.name]) for t in tops if t.is_file())
    for here, dirs, files in (*single, *(w for t in tops for w in os.walk(t))):
        dirs[:] = sorted(d for d in dirs if d != '.git' and Path(here, d) not in out)
        for f in sorted(files):
            p = Path(here, f)
            if p.suffix.lower() in kinds and p not in seen and p.is_file() and not p.is_symlink(): seen.add(p); yield p


def save(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix('.tmp'); tmp.write_text(json.dumps(data)); os.replace(tmp, path)


def keep_list(d):
    """A finished set's list, here and on Drive."""
    d['on'] = 'drive'; out = STATE / 'sets' / f"{d['name']}.json"; save(out, d)
    drive.copy([out.name], out.parent, f'arch:{drive.BASE}/_lists')


def cmd_store(a):
    if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9._-]*', a.name): sys.exit('A set name has letters, digits, . _ - only.')
    if (STATE / 'sets' / f'{a.name}.json').exists(): sys.exit(f'{a.name} is stored already; take a new name.')
    root = Path(a.folder).resolve(); STATE.mkdir(parents=True, exist_ok=True); lock = open(STATE / f'{a.name}.lock', 'w')
    try: fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError: sys.exit(f'{a.name} is being stored already.')
    t0 = time.time(); files = [(str(p.relative_to(root)), digest(p), p.stat().st_size) for p in media(root, a.under, a.ext)]
    if not files: sys.exit('Nothing to store.')
    size = sum(f[2] for f in files); print(f'{a.name}: sending {len(files)} files, {size / 1e9:.2f} GB', flush=True)
    drive.send(files, root, a.name)
    keep_list({'name': a.name, 'from': str(root), 'note': a.note, 'date': time.strftime('%Y-%m-%d'), 'files': files})
    print(f'{a.name}: {len(files)} files, {size / 1e9:.2f} GB, stored and compared in {(time.time() - t0) / 60:.0f} min')


def load(name):
    p = STATE / 'sets' / f'{name}.json'
    if not p.exists(): p.parent.mkdir(parents=True, exist_ok=True); drive.copy([p.name], f'arch:{drive.BASE}/_lists', p.parent)
    if not p.exists(): sys.exit(f'No set {name}; see `cold.py list`.')
    return json.loads(p.read_text())


def from_b2(want, to):
    """Backblaze's bundles, for a set that has not moved: want = {part: {sha: [paths]}}. Writes the files under `to`."""
    from b2 import Store
    store = Store()
    for part, members in want.items():
        with tempfile.TemporaryDirectory(dir=to) as d:
            t = Path(d, 'part'); store.get(f'{B2}parts/{part}.tar', t)
            if digest(t) != part: sys.exit(f'{part}: damaged download')
            with tarfile.open(t) as tar:
                for sha, paths in members.items():
                    data = tar.extractfile(sha).read()
                    if hashlib.sha256(data).hexdigest() != sha: sys.exit(f'{paths[0]}: damaged')
                    for p in paths: q = inside(to, p); q.parent.mkdir(parents=True, exist_ok=True); q.write_bytes(data)


def inside(to, path):
    q = (to / path).resolve()
    if to not in q.parents: sys.exit(f'bad path {path}')
    return q


def cmd_restore(a):
    d, to = load(a.name), Path(a.to).resolve(); files = [f for f in d['files'] if not a.only or a.only in f[0]]
    if not files: sys.exit('No file matches.')
    for f in files: inside(to, f[0])
    to.mkdir(parents=True)
    if d.get('on') == 'drive': drive.copy([f[0] for f in files], f"arch:{drive.BASE}/{d['name']}", to)
    else:
        want = {}
        for p, sha, _, part in files: want.setdefault(part, {}).setdefault(sha, []).append(p)
        from_b2(want, to)
    if bad := [f[0] for f in files if not (to / f[0]).is_file() or digest(to / f[0]) != f[1]]: sys.exit(f'{len(bad)} files missing or damaged, e.g. {bad[0]}')
    print(f'{len(files)} files restored to {to}')


def has_webp(p):
    """to_webp.py gives the WebP the PNG's own time, so an equal time means: made from this very PNG."""
    w = p.with_suffix('.webp')
    return w != p and w.is_file() and w.stat().st_size > 0 and w.stat().st_mtime_ns == p.stat().st_mtime_ns


def cmd_free(a):
    d = load(a.name); root = Path(d['from'])
    if d.get('on') != 'drive': sys.exit(f'{a.name} is not on Drive yet.')
    if not root.is_dir(): sys.exit(f'{root} is not here.')
    there = drive.listing(a.name); allowed = {str(p.relative_to(root)) for p in media(root, a.under)} if a.under else None
    why, go = {}, []

    def keep(reason, path): why.setdefault(reason, []).append(path)
    for path, sha, size, *_ in d['files']:
        p = root / path
        if allowed is not None and path not in allowed: continue
        if p.is_symlink() or not p.is_file(): keep('already gone', path)
        elif there.get(path) != (sha, size): keep('not on Drive as stored', path)
        elif a.if_webp and not has_webp(p): keep('no WebP made from it', path)
        elif p.stat().st_size != size or digest(p) != sha: keep('changed since it was stored', path)
        else: go.append((path, p, size, p.stat().st_nlink))
    linked = [g for g in go if g[3] > 1]
    print(f"{d['name']} in {root}: {len(go)} files, {sum(g[2] for g in go) / 1e9:.2f} GB {'removed' if a.go else 'can go (nothing removed; add --go)'}")
    if linked: print(f'  {len(linked)} of them have a second name (hard link); that space returns when every name is gone')
    for reason, l in why.items(): print(f'  kept, {reason}: {len(l)}, e.g. {l[0]}')
    if not a.go: return
    notes = {}
    for path, p, size, _ in go:
        p.unlink(); m = re.match(r'experiments/E-[^/]+', path); n = notes.setdefault(m[0] if m else '.', [0, 0]); n[0] += 1; n[1] += size
    for top, (n, z) in notes.items():
        only = '' if top == '.' else f' --only {top}/'
        with open(root / top / 'ARCHIVED.md', 'a') as f:
            f.write(f"# Pictures and sounds of this folder are in Google Drive ({time.strftime('%Y-%m-%d')}, set `{d['name']}`)\n\n{n} files, {z / 1e9:.2f} GB, in `Archives/airaider/{d['name']}/`. {'Their WebP copies are' if a.if_webp else 'The texts, tables and scripts are'} still here. In any working folder:\n\n"
                    f"    python3 tools/art-archive/cold.py restore {d['name']} --to <new folder>{only}\n\nWhat is archived: `docs/archive.md`.\n\n")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); sub = ap.add_subparsers(dest='cmd', required=True)
    for c in ('plan', 'store'):
        p = sub.add_parser(c)
        if c == 'store': p.add_argument('name')
        p.add_argument('folder'); p.add_argument('--under', help='a text file: the only folders inside it to take, one a line'); p.add_argument('--ext', help='only these kinds, e.g. png')
        if c == 'store': p.add_argument('--note', default='')
    sub.add_parser('list'); p = sub.add_parser('show'); p.add_argument('name')
    p = sub.add_parser('restore'); p.add_argument('name'); p.add_argument('--to', required=True); p.add_argument('--only')
    p = sub.add_parser('free'); p.add_argument('name'); p.add_argument('--under'); p.add_argument('--if-webp', action='store_true'); p.add_argument('--go', action='store_true')
    a = ap.parse_args()
    if a.cmd == 'plan': z = [p.stat().st_size for p in media(Path(a.folder).resolve(), a.under, a.ext)]; print(f'{len(z)} files, {sum(z) / 1e9:.2f} GB')
    if a.cmd == 'store': cmd_store(a)
    if a.cmd == 'list':
        for p in sorted((STATE / 'sets').glob('*.json')): d = json.loads(p.read_text()); print(d['name'], d['date'], 'Drive' if d.get('on') == 'drive' else 'Backblaze, not moved yet', len(d['files']), 'files', f"{sum(f[2] for f in d['files']) / 1e9:.2f} GB", d['note'])
    if a.cmd == 'show':
        for f in load(a.name)['files']: print(f[2], f[0])
    if a.cmd == 'restore': cmd_restore(a)
    if a.cmd == 'free': cmd_free(a)


if __name__ == '__main__': main()

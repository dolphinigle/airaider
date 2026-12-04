"""Link cold single-link cache or archive images to matching immutable project art."""
import argparse
from collections import defaultdict
import hashlib
import importlib.util
import os
from pathlib import Path
import stat
from tempfile import TemporaryDirectory
import time

legacy = importlib.util.spec_from_file_location('link_identical', Path(__file__).with_name('link-identical.py'))
link = importlib.util.module_from_spec(legacy)
legacy.loader.exec_module(link)
SUFFIXES = {'.png', '.webp', '.jpg', '.jpeg'}


def candidates(root, cutoff, minimum):
    for directory, folders, names in os.walk(root, followlinks=False):
        folders[:] = [folder for folder in folders if folder not in {'.git', '__pycache__'}]
        for name in names:
            if Path(name).suffix.lower() not in SUFFIXES:
                continue
            path = Path(directory, name)
            try:
                s = path.lstat()
            except FileNotFoundError:
                continue
            if stat.S_ISREG(s.st_mode) and s.st_size >= minimum and s.st_mtime < cutoff:
                yield path, s


def group(s):
    return s.st_dev, s.st_size, s.st_uid, s.st_gid, stat.S_IMODE(s.st_mode)


def sample(path):
    with path.open('rb') as file:
        first = file.read(32768)
        file.seek(max(0, file.seek(0, os.SEEK_END) - 32768))
        return hashlib.sha256(first + file.read(32768)).digest()


def replace(source, original, target, duplicate):
    """Byte-verify immediately before replacing only the inactive cache path."""
    with TemporaryDirectory(dir=target.parent, prefix='.dedup-') as folder:
        staged = Path(folder, 'image')
        os.link(source, staged, follow_symlinks=False)
        current = target.lstat()
        if (link.identity(staged.stat()) != link.identity(original)
            or link.identity(current) != link.identity(duplicate) or current.st_nlink != 1
            or link.group_key(current, target) != link.group_key(staged.stat(), staged)
            or not link.identical(staged, target)
            or link.identity(target.lstat()) != link.identity(duplicate)):
            return False
        staged.replace(target)
        if not source.samefile(target) or link.identity(target.stat()) != link.identity(original):
            raise RuntimeError(f'Inode verification failed for {target}')
        return True


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache', type=Path)
    parser.add_argument('donors', nargs='+', type=Path)
    parser.add_argument('--minimum-mib', type=float, default=1)
    parser.add_argument('--age-minutes', type=float, default=30)
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args()
    if args.minimum_mib <= 0 or args.age_minutes < 0:
        parser.error('minimum size must be positive and minimum age must be nonnegative')
    cutoff = time.time() - 60 * args.age_minutes
    minimum = args.minimum_mib * 1024 ** 2
    targets = defaultdict(list)
    sources = defaultdict(list)
    for path, s in candidates(args.cache, cutoff, minimum):
        if s.st_nlink == 1:
            targets[group(s)].append((path, s))
    # Matching names are not required. Only inspect possible partners of
    # single-link cache images and leave production source inodes in place.
    target_keys = set(targets)
    print(f'{sum(map(len, targets.values()))} cold single-link image targets', flush=True)
    for root in args.donors:
        if root.is_dir() and not root.is_symlink():
            for path, s in candidates(root, cutoff, minimum):
                key = group(s)
                if key in target_keys:
                    sources[key].append((path, s))
    saved = count = 0
    for key in sorted(target_keys, key=lambda k: k[1] * len(targets[k]), reverse=True):
        pending = targets[key]
        if not sources[key] and len(pending) < 2:
            continue
        by_sample = defaultdict(list)
        seen = set()
        for path, s in [*sources[key], *pending]:
            inode = s.st_dev, s.st_ino
            if inode in seen:
                continue
            seen.add(inode)
            try:
                by_sample[sample(path)].append((path, s))
            except FileNotFoundError:
                continue
        for group_items in by_sample.values():
            if len(group_items) < 2:
                continue
            matches = {}
            cache_targets = {path for path, _ in pending}
            for path, s in group_items:
                try:
                    checksum = link.digest(path)
                    source, source_stat = matches.setdefault(checksum, (path, s))
                    if path == source or path not in cache_targets:
                        continue
                    valid = replace(source, source_stat, path, s) if args.apply else (
                        link.group_key(s, path) == link.group_key(source_stat, source) and link.identical(source, path))
                    if valid:
                        saved += s.st_blocks * 512
                        count += 1
                        print(f'{s.st_blocks * 512}\t{checksum.hex()}\t{source}\t{path}', flush=True)
                except FileNotFoundError:
                    continue
    print(f'{count} files, {saved} allocated bytes, {saved / 1024 ** 3:.3f} GiB', flush=True)


if __name__ == '__main__':
    main()

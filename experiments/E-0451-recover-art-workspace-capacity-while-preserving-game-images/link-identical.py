"""Report or deduplicate identical immutable art. Pass only completed output folders."""
import argparse
from collections import defaultdict
import hashlib
import os
from pathlib import Path
import stat
from tempfile import TemporaryDirectory
import time


def identity(info):
    return info.st_dev, info.st_ino, info.st_mtime_ns, info.st_size


def group_key(info, path):
    return (
        info.st_dev, info.st_uid, info.st_gid, stat.S_IMODE(info.st_mode), info.st_size,
        tuple((name, os.getxattr(path, name)) for name in sorted(os.listxattr(path))),
    )


def scan(roots, cutoff, same_name=False):
    files = defaultdict(list)
    seen_paths = set()
    for root in roots:
        for directory, _, names in os.walk(root):
            for name in sorted(names):
                path = Path(directory, name)
                if path.suffix.lower() not in {'.png', '.webp', '.jpg', '.jpeg'} or path in seen_paths:
                    continue
                seen_paths.add(path)
                info = path.lstat()
                if stat.S_ISREG(info.st_mode) and info.st_size >= 65536 and info.st_mtime < cutoff:
                    key = group_key(info, path)
                    files[(key, path.name if same_name else None)].append((path, info))
    return files


def digest(path):
    checksum = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            checksum.update(chunk)
    return checksum.digest()


def identical(left, right):
    with left.open('rb') as first, right.open('rb') as second:
        while True:
            chunk = first.read(1024 * 1024)
            if chunk != second.read(1024 * 1024):
                return False
            if not chunk:
                return True


def deduplicate(files, apply):
    count = saved = 0
    for candidates in files.values():
        indexed = defaultdict(list)
        seen_inodes = set()
        for path, info in sorted(candidates, key=lambda item: -item[1].st_nlink):
            inode = info.st_dev, info.st_ino
            if inode in seen_inodes:
                continue
            seen_inodes.add(inode)
            indexed[digest(path)].append((path, info))
        for matches in indexed.values():
            source, source_info = matches[0]
            for target, target_info in matches[1:]:
                if target_info.st_nlink != 1 or (not apply and not identical(source, target)):
                    continue
                if apply:
                    with TemporaryDirectory(dir=target.parent) as folder:
                        staged = Path(folder, 'image')
                        os.link(source, staged, follow_symlinks=False)
                        if identity(staged.stat()) != identity(source_info):
                            continue
                        current = target.lstat()
                        if identity(current) != identity(target_info) or current.st_nlink != 1:
                            continue
                        if group_key(current, target) != group_key(staged.stat(), staged):
                            continue
                        if not identical(staged, target):
                            continue
                        staged.replace(target)
                        if not source.samefile(target):
                            raise RuntimeError(f'Unexpected inode after replacement at {target}')
                print(f'{target_info.st_blocks * 512}\t{source}\t{target}', flush=True)
                count += 1
                saved += target_info.st_blocks * 512
    print(f'{count} files, {saved} allocated bytes', flush=True)


def from_plan(plan):
    for line in plan.read_text().splitlines():
        if line.count('\t') != 2:
            continue
        _, source_name, target_name = line.split('\t')
        source, target = Path(source_name), Path(target_name)
        source_info, target_info = source.lstat(), target.lstat()
        if (
            stat.S_ISREG(source_info.st_mode)
            and stat.S_ISREG(target_info.st_mode)
            and group_key(source_info, source) == group_key(target_info, target)
        ):
            yield [(source, source_info), (target, target_info)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--apply', action='store_true')
    parser.add_argument('--minimum-age-hours', type=float, default=8)
    parser.add_argument('--from-plan', type=Path)
    parser.add_argument('--same-name', action='store_true')
    parser.add_argument('roots', nargs='*', type=Path)
    args = parser.parse_args()
    if args.from_plan:
        files = dict(enumerate(from_plan(args.from_plan)))
    elif args.roots:
        roots = [root.resolve(strict=True) for root in args.roots]
        files = scan(roots, time.time() - 3600 * args.minimum_age_hours, args.same_name)
    else:
        parser.error('pass completed output folders or --from-plan')
    deduplicate({key: values for key, values in files.items() if len(values) > 1}, args.apply)


if __name__ == '__main__':
    main()

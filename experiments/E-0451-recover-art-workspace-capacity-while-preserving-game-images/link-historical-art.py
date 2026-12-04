"""Apply byte-verified links to indexed copies in completed native-art experiments."""
import argparse
from collections import defaultdict
import importlib.util
import json
from pathlib import Path
import stat
import time

LINKER_SPEC = importlib.util.spec_from_file_location('linker', Path(__file__).with_name('link-identical.py'))
LINKER = importlib.util.module_from_spec(LINKER_SPEC)
LINKER_SPEC.loader.exec_module(LINKER)

ARCHIVES = {'E-0041', 'E-0206', 'E-0211', 'E-0213', 'E-0354', 'E-0358', 'E-0359'}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('index', type=Path)
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args()
    root = Path.home() / 'airaider-data/experiments'
    files = defaultdict(list)
    cutoff = time.time() - 8 * 3600
    for group in json.loads(args.index.read_text()):
        for name, _, _, _ in group:
            path = Path(name)
            if not path.is_relative_to(root):
                continue
            relative = path.relative_to(root)
            if relative.parts[0][:6] not in ARCHIVES or relative.parts[1] != 'raw':
                continue
            try:
                info = path.lstat()
            except FileNotFoundError:
                continue
            if stat.S_ISREG(info.st_mode) and info.st_mtime < cutoff:
                files[LINKER.group_key(info, path)].append((path, info))
    candidates = {
        key: values for key, values in files.items()
        if len({info.st_ino for _, info in values}) > 1 and any(info.st_nlink == 1 for _, info in values)
    }
    LINKER.deduplicate(candidates, args.apply)


if __name__ == '__main__':
    main()

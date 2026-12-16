"""Preserve exactly the E-0547 painted panels as references before retiring them from the game."""
import csv
import hashlib
import json
import shutil
import subprocess
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
RAW = (HERE / 'raw').resolve()
MEDIA = Path.home() / 'airaider/assets'
ORIGINALS = RAW / 'originals'
ROSTER = next(HERE.parent.glob('E-0547-*/affected.csv'))
BASE = '6524abaf05cb1bd92b3afc7884906e43605b9519'


def git(*args):
    return subprocess.check_output(['git', *args], cwd=MEDIA, text=True).strip()


def preserve():
    rows = list(csv.DictReader(ROSTER.open()))
    assert len(rows) == len({r['look'] for r in rows}) == 405
    registry = json.loads((ROOT / 'v6/tools/merc-looks/installed.json').read_text())
    files = {}
    tree = {line.split('\t')[1]:line.split()[2] for line in
            git('ls-tree','-r',BASE,'--','v6/merc-looks').splitlines()}
    for row in rows:
        name = row['look'] + '-splash.webp'
        path = 'v6/merc-looks/' + name
        assert registry[row['look']]['base'] == 'img/units/shared/' + row['look']
        src = MEDIA / path
        dest = ORIGINALS / name
        assert src.resolve() == src
        data = src.read_bytes()
        assert hashlib.sha1(b'blob ' + str(len(data)).encode() + b'\0' + data).hexdigest() == tree[path], name
        with Image.open(src) as im:
            assert im.size == (int(row['width']),int(row['height'])) and im.mode == 'RGB'
        dest.parent.mkdir(parents=True, exist_ok=True)
        if not dest.exists():
            shutil.copyfile(src, dest)
        assert dest.read_bytes() == data
        files[path] = {'blob':tree[path],'sha256':hashlib.sha256(data).hexdigest(),'bytes':len(data)}
    record = {'roster_sha256':hashlib.sha256(ROSTER.read_bytes()).hexdigest(),
              'base':git('rev-parse',BASE),'files':files}
    (RAW / 'withdrawal.json').write_text(json.dumps(record,sort_keys=True,indent=2)+'\n')
    print(len(files),sum(v['bytes'] for v in files.values()),'bytes verified')


if __name__=='__main__':
    preserve()

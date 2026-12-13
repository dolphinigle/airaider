"""Verify the selected exact copy and additive catalog change against its recorded baseline."""
import hashlib
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
BASELINE = 'd391283a1'
LOOK = 'dragonkin-man/thrall-ranged-6'
SOURCE = Path.home() / 'airaider-assets/gen/c1110-mxm11iy1'
TARGET = Path.home() / 'airaider/assets/v6/merc-looks' / LOOK
read = lambda path: json.loads(path.read_text())
def before(path):
    return json.loads(subprocess.check_output(['git', 'show', BASELINE + ':' + path], cwd=ROOT))

for name, wanted in read(HERE / 'raw/promotion.json')['files'].items():
    target = TARGET.parent / name
    assert hashlib.sha256(target.read_bytes()).hexdigest() == wanted
    source = SOURCE / ('u' + name[len(TARGET.name):])
    assert target.read_bytes() == source.read_bytes()
sp = read(SOURCE / 'look.json')['look']['spec']
assert read(Path(str(TARGET) + '.spec.json')) == sp
path = 'v6/tools/thrall-looks/looks.json'
b, a = before(path), read(ROOT / path)
assert set(a) - set(b) == {LOOK}
assert all(a[k] == v for k, v in b.items())
assert a[LOOK]['spec'] == sp
assert read(HERE / 'raw/rebuilt-looks.json')[LOOK] == a[LOOK]
path = 'v6/tools/thrall-looks/mapping.json'
b, a = before(path), read(ROOT / path)
key = 'dragonkin-man/thrall-ranged'
b['groups'][key]['looks'].append(LOOK)
b['groups'][key]['dispositions']['Unruffled'] = LOOK
assert a == b
path = 'v5/src/unitart/data/pools.json'
b, a = before(path), read(ROOT / path)
row = a['dragonkin-man'].pop(0)
assert row['name'] == sp['name'] and row['key'] == 'throwing'
assert row['body_text'] == sp['body'] and row['clothing'] == sp['clothes']
assert a == b
print('Exact exports/spec, retained concept, inspiration row and additive-only catalog/mapping checks pass.')

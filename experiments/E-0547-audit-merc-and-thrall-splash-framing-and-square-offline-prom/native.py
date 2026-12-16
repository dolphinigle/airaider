"""Annotate solid panel records with PNG sizes from original production folders."""
import csv
import struct
import sys
from pathlib import Path

def original(row):
    origin = row['source']
    key = row['look']
    kind = row['kind']
    if key == 'westerner-man/intimidation-1':
        folder = next(Path('experiments').glob('E-0540-*/raw/runs/wmi-mxq07ukn'))
        if (folder / 'u-splash.webp').read_bytes() != Path(row['path']).read_bytes():
            raise ValueError('Redesigned stock source mismatch')
        return folder / 'splash.png'
    if origin in ('E-0544', 'E-0545'):
        run={'E-0544':'m1-mxqb1ctq','E-0545':'m53-mxqbhsr6'}[origin]
        folder=Path('v5/public/img/gen')/run
        if (folder/'u-splash.webp').read_bytes()!=Path(row['path']).read_bytes():
            raise ValueError('Promoted playtest source mismatch')
        return folder/'splash.png'
    if origin == 'E-0536':
        return recovery / kind / key / 'splash.png'
    if origin == 'E-0506':
        return thralls / key / 'splash.png'
    if origin == 'E-0450':
        return mercs / key / 'splash.png'

def size(path):
    with path.open('rb', buffering=0) as f:
        b=f.read(24)
    if b[:8] != b'\x89PNG\r\n\x1a\n' or b[12:16]!=b'IHDR':
        raise ValueError(path)
    return struct.unpack('>II', b[16:24])

def read_headers(file):
    with file.open() as f:
        yield from csv.DictReader(f)

exp = Path('experiments')
recovery = next(exp.glob('E-0536-*/raw/recovery-v1/work'))
thralls = next(exp.glob('E-0508-*/raw/fresh-thrall-production-v4/work/thrall'))
mercs = next(exp.glob('E-0508-*/raw/fresh-production-v5/work/merc'))
headers, output = map(Path,sys.argv[1:3])
seen = set()
if output.exists():
    seen.update(row['path'] for row in read_headers(output))
with output.open('a') as f:
    out = csv.writer(f)
    if not f.tell():
        out.writerow(['path','native_width','native_height'])
    for row in read_headers(headers):
        if not row.get('axis') or row['alpha_flag']!='0' or row['path'] in seen:
            continue
        p=original(row)
        if not p or not p.is_file():
            continue
        out.writerow([row['path'],*size(p)])
        f.flush()

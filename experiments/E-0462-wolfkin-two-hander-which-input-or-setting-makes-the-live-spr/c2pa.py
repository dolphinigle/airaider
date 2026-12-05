"""E-0462 follow-up (models2): the C2PA content credentials' generator (claim_generator_info name and version) in a PNG's caBX chunk,
read from the CBOR text strings after 'name' and 'version' (no c2pa library).
  python3 c2pa.py <png> [...]   -> one JSON line per file"""
import json, re, sys


def cbor_text(b, i):
    """the CBOR text string at b[i] (major type 3): (text, next index)"""
    h = b[i]; ai = h & 0x1f
    if h >> 5 != 3: return None, i
    if ai < 24: n, j = ai, i + 1
    elif ai == 24: n, j = b[i + 1], i + 2
    else: n, j = int.from_bytes(b[i + 1:i + 3], 'big'), i + 3
    return b[j:j + n].decode('utf8', 'replace'), j + n


def gen(path):
    b = open(path, 'rb').read(); i = 8; found = []
    while i < len(b):
        n = int.from_bytes(b[i:i + 4], 'big'); t = b[i + 4:i + 8]
        if t == b'caBX':
            d = b[i + 8:i + 8 + n]
            for m in re.finditer(rb'dname', d):
                name, j = cbor_text(d, m.end())
                if name and d[j:j + 8] == b'gversion':
                    ver, _ = cbor_text(d, j + 8); found.append({'name': name, 'version': ver})
        i += 12 + n
    return {'file': path, 'generator': found[0] if found else None}


if __name__ == '__main__':
    for p in sys.argv[1:]: print(json.dumps(gen(p)))

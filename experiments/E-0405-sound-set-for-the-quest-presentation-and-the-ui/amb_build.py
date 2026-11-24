# E-0405 round 3 (D-1103 point 295): builds the ambience loops of amb_picks.py.
# For each bed: fetch only the first ~90 s of the member out of its Sonniss zip (range requests; a deflated member is inflated
# as a stream and the download stops once enough is out), cut a seamless 40 s loop (equal-power 2 s crossfade at the seam),
# normalize to -24 LUFS (the round-1 limiter), encode Vorbis q5 stereo 44.1 kHz, delete the raw cut.
# Each bed is encoded once, to picked/amb/beds/<bed>.ogg, and hard-linked to picked/amb/<location-dir>/<n>.ogg; weather goes to
# picked/amb/<kind>/<n>.ogg. Writes ambience.json. Resumable: beds already encoded are skipped.
# Run: nice -n 10 python3 amb_build.py <sonniss-cd.tsv>   (one ffmpeg at a time)
import json, os, shutil, struct, sys, time, urllib.request, zlib
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import amb_picks as P  # noqa: E402
from build import decode, loudness, make_loop, encode, SR, XF, FF  # noqa: E402

ROOT = '/home/irvan/airaider-assets/sound/'
DISK = ROOT + 'sonniss-gdc2026/'
OUT = ROOT + 'picked/amb/'
RAW = '/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/ambraw/'
UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'}
FETCH_S = 90      # seconds of audio fetched per member
LOOP_S = 40       # loop length
DEFAULT_START = 5
STATS = {'bytes': 0}

def get(url, a, b):
    for k in range(4):
        try:
            r = urllib.request.Request(url, headers={**UA, 'Range': f'bytes={a}-{b}'})
            with urllib.request.urlopen(r, timeout=120) as f:
                cr = f.headers.get('Content-Range', '')
                if f.status != 206 or not cr.startswith(f'bytes {a}-'):  # never read a whole-zip 200 reply
                    raise IOError(f'not a range reply: {f.status} {cr}')
                d = f.read(b - a + 1)
            STATS['bytes'] += len(d)
            # a short or misplaced body would corrupt the inflate stream: retry it
            if f.status != 206 or not cr.startswith(f'bytes {a}-') or len(d) != b - a + 1:
                raise IOError(f'bad range reply {f.status} {cr} {len(d)} of {b - a + 1}')
            return d
        except Exception as e:  # noqa: BLE001
            if k == 3: raise
            time.sleep(5 * (k + 1))

def wav_need(head):
    """(bytes needed for FETCH_S seconds incl. header, byte rate) from the start of a RIFF/WAVE file, or None if not yet parsable"""
    if head[:4] not in (b'RIFF', b'RF64') or head[8:12] != b'WAVE':
        raise ValueError('not a wav')
    p, rate = 12, None
    while p + 8 <= len(head):
        cid, size = head[p:p + 4], struct.unpack('<I', head[p + 4:p + 8])[0]
        if cid == b'fmt ':
            rate = struct.unpack('<I', head[p + 16:p + 20])[0]
        if cid == b'data':
            if rate is None: raise ValueError('data before fmt')
            return p + 8 + FETCH_S * rate, rate
        p += 8 + size + (size & 1)
    return None

def fetch_member(row, dest):
    year, url, method, csize, usize, off, path = row
    method, csize, usize, off = int(method), int(csize), int(usize), int(off)
    h = get(url, off, off + 29)
    assert h[:4] == b'PK\x03\x04', 'no local header'
    ln, le = struct.unpack('<HH', h[26:30])
    start = off + 30 + ln + le
    out = bytearray()
    need = None
    pos = 0
    dec = zlib.decompressobj(-15) if method == 8 else None
    step = 2 * 1024 * 1024
    while pos < csize:
        chunk = get(url, start + pos, start + min(csize, pos + step) - 1)
        pos += len(chunk)
        out += dec.decompress(chunk) if dec else chunk
        if need is None:
            r = wav_need(bytes(out[:1 << 20]))
            if r: need = min(r[0], usize)
        if need is not None and len(out) >= need:
            break
        step = min(8 * 1024 * 1024, step * 2)
    with open(dest, 'wb') as f:
        f.write(out[:need] if need else out)
    return usize

def src_info(piece):
    if piece.startswith('disk:'):
        hits = [os.path.join(dp, f) for dp, _, fn in os.walk(DISK) for f in fn if piece[5:] in os.path.join(dp, f)]
        assert len(hits) == 1, piece
        rel = hits[0][len(DISK):]
        pack, _, name = rel.partition('/')
        return {'year': 2026, 'pack': pack, 'file': name, 'disk': hits[0]}
    hits = [r for r in CD if piece in r[6]]
    assert len(hits) == 1, (piece, len(hits))
    parts = hits[0][6].split('/')
    if parts[0].startswith('Sonniss.com'): parts = parts[1:]
    return {'year': int(hits[0][0]), 'pack': parts[0], 'file': parts[-1], 'row': hits[0]}

def build_bed(key, piece, start, dest):
    info = src_info(piece)
    if os.path.exists(dest):
        return info, json.load(open(dest + '.json'))
    os.makedirs(RAW, exist_ok=True)
    b0 = STATS['bytes']
    if 'disk' in info:
        raw = info['disk']
    else:
        raw = RAW + key + '.wav'
        for k in range(3):
            try:
                fetch_member(info['row'], raw); break
            except (zlib.error, IOError) as e:
                print('  retry', key, e, flush=True)
                if k == 2: raise
    x = decode(raw, 2)
    total = len(x) / SR
    s = start if start is not None else DEFAULT_START
    ln = LOOP_S
    if total < s + ln + XF:
        s = max(0.0, min(s, total - 30 - XF))
        ln = int(total - s - XF)
    if ln < 15:  # a short designed loop: tile it
        reps = int(np.ceil((30 + XF) / total)) + 1
        x = np.vstack([x] * reps); s = 0; ln = 30
    seg = x[int(s * SR):int((s + ln + XF) * SR)]
    loop = make_loop(seg, int(ln * SR))
    li = loudness(loop)
    peak = 20 * np.log10(np.abs(loop).max() + 1e-9)
    gain = -24.0 - li
    held = peak + gain > 1.0
    if held: gain = 1.0 - peak
    encode(loop * (10 ** (gain / 20)), dest)
    meta = {'seconds': round(len(loop) / SR, 2), 'start': round(float(s), 1), 'fetched_s': round(total, 1),
            'lufs_in': round(float(li), 1), 'gain_db': round(float(gain), 1), 'fetched_mb': round((STATS['bytes'] - b0) / 1e6, 1),
            **({'held_by_peak': True} if held else {})}
    json.dump(meta, open(dest + '.json', 'w'))
    if 'disk' not in info: os.remove(raw)
    return info, meta

def link(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if os.path.exists(dst): os.remove(dst)
    os.link(src, dst)

def clean(info):
    return {k: info[k] for k in ('year', 'pack', 'file')}

def main(cd):
    global CD
    CD = []
    for l in open(cd):
        r = l.rstrip('\n').split('\t', 6)
        if len(r) == 7 and '__MACOSX' not in r[6] and int(r[4]) > 0: CD.append(r)
    os.makedirs(OUT + 'beds', exist_ok=True)
    beds = {}
    used = sorted({b for t in P.LOC.values() for b in t})
    for i, b in enumerate(used, 1):
        t0 = time.time()
        info, meta = build_bed(b, P.BEDS[b], P.START.get(b), OUT + 'beds/' + b + '.ogg')
        beds[b] = {'source': clean(info), **meta}
        print(f'[{i}/{len(used)}] {b:24s} {meta["seconds"]:5.1f}s  fetched {STATS["bytes"] / 1e9:6.2f} GB  {time.time() - t0:5.1f}s', flush=True)
    weather = {}
    for kind, takes in P.WEATHER.items():
        weather[kind] = []
        for n, piece in enumerate(takes, 1):
            dst = OUT + f'{kind}/{n}.ogg'
            if piece.startswith('keep:'):
                src = ROOT + 'picked/' + piece[5:]
                link(src, dst)
                x = decode(src, 2)
                rows = json.load(open(os.path.join(HERE, 'sounds.json')))
                r = [r for r in rows if r['file'] == piece[5:]][0]
                s = r['source'].replace(DISK, '')
                pack, _, name = s.partition('/')
                weather[kind].append({'n': n, 'file': f'amb/{kind}/{n}.ogg', 'kept': piece[5:],
                                      'source': {'year': 2026, 'pack': pack, 'file': name}, 'seconds': round(len(x) / SR, 2)})
            else:
                key = f'wx_{kind}_{n}'
                info, meta = build_bed(key, piece, None, OUT + 'beds/' + key + '.ogg')
                link(OUT + 'beds/' + key + '.ogg', dst)
                weather[kind].append({'n': n, 'file': f'amb/{kind}/{n}.ogg', 'source': clean(info), **meta})
            print('weather', kind, n, flush=True)
    locs = {}
    for d, (a, b) in P.LOC.items():
        locs[d] = []
        for n, bed in enumerate((a, b), 1):
            link(OUT + 'beds/' + bed + '.ogg', OUT + f'{d}/{n}.ogg')
            locs[d].append({'n': n, 'file': f'amb/{d}/{n}.ogg', 'bed': bed, **beds[bed]})
    shared = {}
    for d, (a, b) in P.LOC.items():
        for bed in (a, b): shared.setdefault(bed, []).append(d)
    out = {
        'about': 'E-0405 round 3 (D-1103 point 295): two ambience loops per LOCATION (keyed by dir, as in locations.json) and two per '
                 'weather kind (clear has none). Files under /home/irvan/airaider-assets/sound/picked/. Each LOCATION file is a hard '
                 'link to amb/beds/<bed>.ogg. Loops are seamless (2 s equal-power crossfade), -24 LUFS, Vorbis q5 stereo 44.1 kHz.',
        'license': 'Sonniss #GameAudioGDC bundles (year per source): royalty-free, commercial use, no attribution; no resale as sounds, no AI training.',
        'locations': locs,
        'weather': weather,
        'shared': {bed: ds for bed, ds in sorted(shared.items()) if len(ds) > 1},
        'fetched_gb': round(sum(v.get('fetched_mb', 0) for v in beds.values()) / 1e3
                            + sum(t.get('fetched_mb', 0) for v in weather.values() for t in v) / 1e3, 2),
    }
    json.dump(out, open(os.path.join(HERE, 'ambience.json'), 'w'), indent=1)
    print('done', len(locs), 'locations', sum(len(v) for v in weather.values()), 'weather takes', len(beds), 'beds',
          round(STATS['bytes'] / 1e9, 2), 'GB fetched this run')

if __name__ == '__main__':
    main(sys.argv[1])

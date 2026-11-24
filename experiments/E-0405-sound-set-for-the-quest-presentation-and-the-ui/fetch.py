# E-0405 round 2: fetches single members of the Sonniss GDC bundle zips (2015-2024) by HTTP range requests, without the whole zip.
# Input: the index sonniss-all.tsv (year, zip URL, size, path inside the zip), built from each zip's central directory.
# Output: /home/irvan/airaider-assets/sound/sonniss-extra/<year>/<pack>/<file>
# Run: python3 fetch.py <sonniss-all.tsv>
import os, struct, sys, urllib.parse, urllib.request, zlib

UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'}
OUT = '/home/irvan/airaider-assets/sound/sonniss-extra/'

# the round-2 candidates: a unique piece of each member's path
WANT = [
    'Gamemaster Audio -  Explosion Sound Pack/explosion_large_no_tail_03',
    'Magic_Explosion_Short19',
    'Olivier Girardot - Guns & Explosions/Explosion 8',
    'thunder_strike_03',
    'Thunder_Crack_Fienup_016',
    'Thunder_Very-Close_Rain_08',
    'Failure_01-10_Ensemble-Small_DRY',
    'Failure_05-01_Piano-A_DRY',
    'WOODImpt_Impact Wood 23',
    'Drop Couple of Gold Coins on Coins 03',
    'marimba_tone_007',
    'collect_item_14',
    'Xylophone Toy Stick Gliss Up',
    'Bell Guitar Gliss Up 01',
    'Success 2a',
    'Ascending Harp Glissando',
    'Harp_Glissando_10b',
    'Ice_Spell_Buff_Positive_02',
    'Discovery_01-03_Organ-A_WET',
    'Chime,Resonant Hit,Chime Accent',
    'Xylophone Gliss Up Down Flourish Slow 01',
    'Male Warrior 2 Scream',
    'voice_male_b_battle_shout_short_09',
    'David, Man, Anger Fight Grunt Special Power 03',
    'Female Warrior 3 Scream',
    'voice_female_a_attack_02',
    'Ashley, Woman, Anger Fight Grunt Big 02',
]

def get(url, a, b):
    r = urllib.request.Request(url, headers={**UA, 'Range': f'bytes={a}-{b}'})
    return urllib.request.urlopen(r, timeout=120).read()

def size(url):
    r = urllib.request.Request(url, headers={**UA, 'Range': 'bytes=0-0'})
    with urllib.request.urlopen(r, timeout=60) as f:
        return int(f.headers['Content-Range'].split('/')[1])

def central(url):
    """[(name, method, csize, usize, local header offset)] from the zip's central directory (zip64 aware)"""
    n = size(url)
    base = max(0, n - 70000)
    tail = get(url, base, n - 1)
    i = tail.rfind(b'PK\x05\x06')
    cd_size, cd_off = struct.unpack('<II', tail[i + 12:i + 20])
    if cd_off == 0xFFFFFFFF or cd_size == 0xFFFFFFFF:
        j = tail.rfind(b'PK\x06\x07')
        z64 = struct.unpack('<Q', tail[j + 8:j + 16])[0]
        rec = get(url, z64, z64 + 56)
        cd_size, cd_off = struct.unpack('<QQ', rec[40:56])
    cd = get(url, cd_off, cd_off + cd_size - 1)
    out, p = [], 0
    while p + 46 <= len(cd) and cd[p:p + 4] == b'PK\x01\x02':
        method = struct.unpack('<H', cd[p + 10:p + 12])[0]
        csize, usize = struct.unpack('<II', cd[p + 20:p + 28])
        ln, le, lc = struct.unpack('<HHH', cd[p + 28:p + 34])
        off = struct.unpack('<I', cd[p + 42:p + 46])[0]
        name = cd[p + 46:p + 46 + ln].decode('utf8', 'replace')
        extra = cd[p + 46 + ln:p + 46 + ln + le]
        q = 0
        while q + 4 <= len(extra):
            hid, hl = struct.unpack('<HH', extra[q:q + 4])
            if hid == 1:  # zip64: the fields that were 0xFFFFFFFF, in order
                vals, k = extra[q + 4:q + 4 + hl], 0
                if usize == 0xFFFFFFFF: usize = struct.unpack('<Q', vals[k:k + 8])[0]; k += 8
                if csize == 0xFFFFFFFF: csize = struct.unpack('<Q', vals[k:k + 8])[0]; k += 8
                if off == 0xFFFFFFFF: off = struct.unpack('<Q', vals[k:k + 8])[0]; k += 8
            q += 4 + hl
        out.append((name, method, csize, usize, off))
        p += 46 + ln + le + lc
    return out

def fetch(url, entry):
    name, method, csize, usize, off = entry
    h = get(url, off, off + 29)
    assert h[:4] == b'PK\x03\x04', 'no local header'
    ln, le = struct.unpack('<HH', h[26:30])
    start = off + 30 + ln + le
    data = get(url, start, start + csize - 1)
    if method == 8:
        data = zlib.decompress(data, -15)
    elif method != 0:
        raise ValueError(f'method {method}')
    assert len(data) == usize, f'size {len(data)} != {usize}'
    return data

def main(index):
    rows = [l.rstrip('\n').split('\t') for l in open(index)]
    rows = [r for r in rows if '__MACOSX' not in r[3] and int(r[2]) > 0]
    jobs = {}
    for w in WANT:
        hit = [r for r in rows if w in r[3]]
        if not hit:
            print('MISSING', w); continue
        y, url, _, path = hit[0]
        jobs.setdefault(url, []).append((y, path))
    for url, items in jobs.items():
        cd = {e[0]: e for e in central(url)}
        for y, path in items:
            parts = path.split('/')
            # drop a "Sonniss.com - GDC 20xx - ... Part NofM" top folder, keep <pack>/<file>
            if parts[0].startswith('Sonniss.com'): parts = parts[1:]
            dest = os.path.join(OUT, y, parts[0], parts[-1])
            if os.path.exists(dest):
                print('have', dest); continue
            data = fetch(url, cd[path])
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            with open(dest, 'wb') as f:
                f.write(data)
            print(f'{len(data) / 1e6:6.2f} MB  {dest}', flush=True)

if __name__ == '__main__':
    main(sys.argv[1])

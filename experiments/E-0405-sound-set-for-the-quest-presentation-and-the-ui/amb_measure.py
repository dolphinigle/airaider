# E-0405 round 5 (D-1103 point 302): how steady is each ambience bed? Measured on the encoded loop (one ffmpeg decode each).
#   st_range_db  short-term loudness range: 95th minus 10th percentile of 3 s RMS (dB), hop 0.5 s (an even bed is small)
#   crest_db     peak minus RMS of the whole loop (dB) (knocks and creaks make it large)
#   onsets_min   onsets per minute: 50 ms frames at least 10 dB above the median of the second before them
#   fg_db        foreground prominence: the loudest 400 ms minus the median 400 ms (dB) (a single event in front makes it large)
# Writes amb_steady.json. Run: nice -n 10 python3 amb_measure.py [dir-of-oggs]
import glob, json, os, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
FF = '/home/irvan/.local/bin/ffmpeg'
SR = 22050

def db(v): return 20 * np.log10(np.asarray(v) + 1e-9)

def steady(path):
    r = subprocess.run([FF, '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    x = np.frombuffer(r.stdout, dtype=np.float32)
    def frames(n, hop):
        k = max(1, (len(x) - n) // hop + 1)
        return np.array([np.sqrt(np.mean(x[i * hop:i * hop + n] ** 2)) for i in range(k)])
    st = db(frames(3 * SR, SR // 2))
    mo = db(frames(int(0.4 * SR), int(0.1 * SR)))
    f50 = db(frames(int(0.05 * SR), int(0.05 * SR)))
    on = 0
    last = -99
    for i in range(20, len(f50)):
        if f50[i] - np.median(f50[i - 20:i]) >= 10 and i - last > 4:
            on += 1; last = i
    rms = np.sqrt(np.mean(x ** 2))
    return {'st_range_db': round(float(np.percentile(st, 95) - np.percentile(st, 10)), 1),
            'crest_db': round(float(db(np.abs(x).max()) - db(rms)), 1),
            'onsets_min': round(on / (len(x) / SR / 60), 1),
            'fg_db': round(float(mo.max() - np.median(mo)), 1),
            'loud_db': round(float(db(rms)), 1)}

if __name__ == '__main__':
    d = sys.argv[1] if len(sys.argv) > 1 else '/home/irvan/airaider-assets/sound/picked/amb/beds/'
    out = {}
    for f in sorted(glob.glob(d + '*.ogg')):
        out[os.path.basename(f)[:-4]] = steady(f)
    dest = os.path.join(HERE, 'amb_steady.json')
    old = json.load(open(dest)) if os.path.exists(dest) else {}
    old.update(out)
    json.dump(old, open(dest, 'w'), indent=1)
    print(len(out), 'measured')

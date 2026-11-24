# E-0405 round 4 (D-1103 point 296): measure the audio of every name-shortlisted one-shot for the re-picked events.
# Sources: the one-shot library (sonniss-lib/<year>/<pack>/<file>, INDEX.tsv), the 2026 bundle and the Kenney packs.
# Per file (one ffmpeg decode, mono 44.1 kHz): trimmed length, attack (onset to peak), loudness (max 400 ms RMS, dBFS),
# spectral flatness (0 = tonal, 1 = noise), centroid (Hz), low share (energy under 200 Hz), tail share (energy after 0.3 s),
# centroid trend (second half / first half: > 1 rises), pitch trend (dominant frequency, second half / first half).
# Writes r4_metrics.json. Run: nice -n 10 python3 r4_analyze.py
import json, os, re, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SOUND = '/home/irvan/airaider-assets/sound/'
LIB = SOUND + 'sonniss-lib/'
FF = '/home/irvan/.local/bin/ffmpeg'
SR = 44100

# event: (name regex, exclude regex, max index seconds)
CATS = {
    'bomb': (r'explo|blast|bomb|grenade|boom|detonat|mortar|howitzer', r'gun|blaster|laser|sci-?fi|space|plasma|8.?bit|retro|whoosh|tractor|garage|nuclear|drone|sonic', 20),
    'cast-storm': (r'thunder|lightning|electric.*(strike|crack|bolt|blast|impact|zap)|zap|shock|spark.*(crack|hit)', r'drone|loop|ambien|rain_?(light|medium)|buzz|hum', 25),
    'fail': (r'fail|negative|wrong|lose|loss|defeat|sad|denied|thud|clunk|wood.*(hit|impact|knock|thump)|dull|low.*(hit|thud|thump)|drop', r'drone|loop|ambien|rain|water|car |vehicle|glass', 6),
    'loot': (r'chime|bell|harp|gliss|success|win|level|bonus|sparkle|shimmer|twinkle|fanfare|positive|achiev|unlock|reward|treasure|collect|coin|discover|marimba|xylo|celest|kalimba|music ?box|pluck|arp|magic', r'drone|loop|ambien|church|cow|door|bicycle|wind|sci-?fi|laser|8.?bit|retro|alarm|phone|glitch', 8),
    'cry': (r'scream|shout|yell|grunt|attack|battle|war|cry|effort|charge|vox|voice', r'crowd|group|walla|child|kid|monster|creature|zombie|robot|radio|announcer|narrator|anime|laugh|crying|weep|police|alien|orc|troll|dog|bird|pig|camel|horse', 6),
    'hit-big': (r'punch|impact|body|smack|thump|kick|fight|gore|flesh|bone|tackle|thud|slam|hit', r'drone|loop|metal|glass|wood|door|car |water|whoosh|trailer|cinematic|ui|interface|bell|cymbal|gong|sci', 4),
}

def candidates():
    rows = []
    for l in list(open(LIB + 'INDEX.tsv'))[1:]:
        y, pack, f, b, sec = l.rstrip('\n').split('\t')[:5]
        rows.append((f'{LIB}{y}/{pack}/{f}', f'{y} {pack} / {f}', float(sec) if sec else None))
    for dp, _, fn in os.walk(SOUND + 'sonniss-extra'):  # round 2's fetched candidates
        for f in fn:
            if f.lower().endswith('.wav'):
                rel = os.path.relpath(os.path.join(dp, f), SOUND + 'sonniss-extra')
                if not any(r[0].endswith(rel.split('/', 1)[1]) for r in rows):
                    rows.append((os.path.join(dp, f), rel.replace('/', ' ', 1), None))
    for dp, _, fn in os.walk(SOUND + 'sonniss-gdc2026'):
        for f in fn:
            if f.lower().endswith('.wav'):
                rows.append((os.path.join(dp, f), '2026 ' + os.path.relpath(os.path.join(dp, f), SOUND + 'sonniss-gdc2026'), None))
    for dp, _, fn in os.walk(SOUND):
        if '/kenney-' not in dp + '/': continue
        for f in fn:
            if f.endswith('.ogg') and 'Preview' not in f:
                rows.append((os.path.join(dp, f), 'Kenney ' + os.path.relpath(os.path.join(dp, f), SOUND), None))
    out = {}
    for cat, (inc, exc, maxs) in CATS.items():
        sel = [r for r in rows if re.search(inc, r[1], re.I) and not re.search(exc, r[1], re.I)
               and '__MACOSX' not in r[0] and (r[2] is None or r[2] <= maxs)]
        if cat == 'fail':  # Kenney dull impacts as well
            sel += [r for r in rows if r[1].startswith('Kenney') and re.search(r'impact(Wood|Plank|Soft)_heavy|impactPunch_heavy|error', r[1])]
        if cat == 'hit-big':
            sel += [r for r in rows if r[1].startswith('Kenney') and re.search(r'impactPunch_heavy|impactSoft_heavy', r[1])]
        out[cat] = sel
    return out

def measure(path):
    r = subprocess.run([FF, '-v', 'error', '-t', '30', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    x = np.frombuffer(r.stdout, dtype=np.float32)
    if len(x) < SR * 0.05: return None
    win = int(0.005 * SR)
    env = np.convolve(np.abs(x), np.ones(win) / win, mode='same')
    db = 20 * np.log10(env + 1e-9)
    pk = db.max()
    if pk < -70: return None
    on = np.where(db > pk - 45)[0][0]
    end = np.where(db > pk - 50)[0][-1]
    y = x[on:end + 1]
    if len(y) < SR * 0.03: return None
    ipk = int(np.argmax(env[on:end + 1]))
    n = int(0.4 * SR)
    rms = [np.sqrt(np.mean(y[i:i + n] ** 2)) for i in range(0, max(1, len(y) - n + 1), int(0.05 * SR))] or [np.sqrt(np.mean(y ** 2))]
    loud = 20 * np.log10(max(rms) + 1e-9)
    # spectra in 2048-sample frames
    F = 2048
    fr = [y[i:i + F] * np.hanning(F) for i in range(0, max(1, len(y) - F), F // 2)] if len(y) >= F else [np.pad(y, (0, F - len(y))) * np.hanning(F)]
    P = np.abs(np.fft.rfft(np.array(fr), axis=1)) ** 2 + 1e-12
    freqs = np.fft.rfftfreq(F, 1 / SR)
    e = P.sum(1)
    w = e / e.sum()
    band = (freqs > 50) & (freqs < 16000)
    flat = np.exp(np.mean(np.log(P[:, band]), 1)) / np.mean(P[:, band], 1)
    cen = (P * freqs).sum(1) / P.sum(1)
    half = len(fr) // 2
    def wmean(v, s): return float((v[s] * w[s]).sum() / w[s].sum()) if w[s].sum() > 0 else float('nan')
    first, second = slice(0, max(1, half)), slice(max(1, half), len(fr))
    dom = freqs[np.argmax(P[:, (freqs > 80) & (freqs < 5000)], 1) + np.argmax((freqs > 80))]
    tot = float((y ** 2).sum())
    return {
        'seconds': round(len(y) / SR, 3),
        'attack_ms': round(ipk / SR * 1000, 1),
        'loud_db': round(float(loud), 1),
        'flatness': round(float((flat * w).sum()), 3),
        'centroid_hz': int((cen * w).sum()),
        'low_share': round(float(P[:, freqs < 200].sum() / P.sum()), 3),
        'tail_share': round(float((y[int(0.3 * SR):] ** 2).sum() / tot) if tot > 0 else 0, 3),
        'centroid_trend': round(wmean(cen, second) / max(1, wmean(cen, first)), 2) if len(fr) > 2 else 1.0,
        'pitch_trend': round(float(np.median(dom[second]) / max(1, np.median(dom[first]))), 2) if len(fr) > 2 else 1.0,
    }

def main():
    cands = candidates()
    res = {}
    for cat, sel in cands.items():
        res[cat] = []
        for path, label, _ in sel:
            m = measure(path)
            if m: res[cat].append({'label': label, 'path': path, **m})
        print(cat, len(sel), 'shortlisted,', len(res[cat]), 'measured', flush=True)
    ref = SOUND + 'picked/hit-medium-1.ogg'
    res['reference'] = [{'label': 'current hit-medium-1 (also crit)', 'path': ref, **measure(ref)}]
    json.dump(res, open(os.path.join(HERE, 'r4_metrics.json'), 'w'), indent=1)

if __name__ == '__main__':
    main()

# E-0291: cut one joint clip into its lines on silence.   python3 cut.py  ->  raw/<route>/cut/<id>-<n>.wav, cut.json
# 20 ms frames; a frame is quiet below 3% of the clip's loudest frame; a gap is a run of quiet frames >= 200 ms; the N-1 longest gaps
# split the clip into N lines (N = the merc's line count); each piece keeps 60 ms of air on both ends. Reports every gap so a missing or
# merged line shows (fewer clear gaps than N-1).
import json, os, wave
import numpy as np
here = os.path.dirname(os.path.abspath(__file__))
M = {m['id']: m for m in json.load(open(os.path.join(here, 'mercs.json')))}
FR, AIR = 480, 1440  # 20 ms and 60 ms at 24 kHz
report = {}
for route in ['tts', 'audio', 'rt']:
    for id, m in M.items():
        src = os.path.join(here, 'raw', route, id + '.wav')
        if not os.path.exists(src): continue
        w = wave.open(src); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32); w.close()
        n = len(x) // FR; rms = np.sqrt((x[:n * FR].reshape(n, FR) ** 2).mean(1)); quiet = rms < 0.03 * rms.max()
        gaps, i = [], 0
        while i < n:
            if quiet[i]:
                j = i
                while j < n and quiet[j]: j += 1
                if i > 0 and j < n and (j - i) >= 10: gaps.append((i, j))
                i = j
            else: i += 1
        want = len(m['lines']) - 1
        cuts = sorted(sorted(gaps, key=lambda g: g[1] - g[0], reverse=True)[:want])
        voiced = np.where(~quiet)[0]; start, end = voiced[0], voiced[-1] + 1
        bounds = [start] + [b for g in cuts for b in g] + [end]
        os.makedirs(os.path.join(here, 'raw', route, 'cut'), exist_ok=True)
        pieces = []
        for k in range(0, len(bounds), 2):
            a, b = max(0, bounds[k] * FR - AIR), min(len(x), bounds[k + 1] * FR + AIR)
            out = wave.open(os.path.join(here, 'raw', route, 'cut', f'{id}-{k // 2 + 1}.wav'), 'wb')
            out.setnchannels(1); out.setsampwidth(2); out.setframerate(24000); out.writeframes(x[a:b].astype(np.int16).tobytes()); out.close()
            pieces.append(round((b - a) / 24000, 2))
        report[f'{route}/{id}'] = {'gaps_ms': [(g[1] - g[0]) * 20 for g in gaps], 'want': want, 'pieces_s': pieces,
                                    'clean': len(gaps) == want}
        print(f'{route:5} {id:10} gaps {[(g[1] - g[0]) * 20 for g in gaps]} (want {want})  pieces {pieces}')
json.dump(report, open(os.path.join(here, 'cut.json'), 'w'), indent=1)

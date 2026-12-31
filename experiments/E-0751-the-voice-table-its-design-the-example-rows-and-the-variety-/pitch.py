"""Are the voices the sex they should be?  python3 pitch.py [set ...]  -> the middle pitch of five clips a set; prints men over 185 Hz and women under 150 Hz with what Gemini Flash heard (state.json, speaker).
A set is wrong when both agree (2026-12-31: 4 of 234; high men heard as men are the excitable ones). Then: bulk.py redo SET."""
import json, sys, wave, numpy as np; from multiprocessing import Pool
S = json.load(open('raw/voices/state.json'))['sets']
def f0(p):
    w = wave.open(p); r = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float)[::3]; r //= 3; n = int(.04*r); o = []
    for i in range(0, len(x)-2*n, n):
        a = x[i:i+n]
        if np.sqrt((a*a).mean()) < 600: continue
        c = np.array([(a*x[i+k:i+k+n]).sum()/np.sqrt((a*a).sum()*(x[i+k:i+k+n]**2).sum()+1) for k in range(r//400, r//65)]); k = c.argmax()
        if c[k] > .75: o.append(r/(k+r//400))
    return o
def med(s):
    o = []
    for c in ('telling-1', 'telling-2', 'telling-3', 'agreeing-1', 'thankful-1'):
        try: o += f0(f'raw/voices/{s}/{c}.wav')
        except FileNotFoundError: pass
    return s, float(np.median(o)) if o else 0
if __name__ == '__main__':
    with Pool(2) as p: M = p.map(med, sys.argv[1:] or [s for s, x in S.items() if x['state'] == 'done'], chunksize=8)
    for s, v in sorted(M, key=lambda q: q[1]):
        man = s.endswith('him')
        if sys.argv[1:] or man and v > 185 or not man and v < 150: print(s, round(v), 'heard as', S[s].get('speaker'), '<-- WRONG' if S[s].get('speaker') and (S[s]['speaker'] == 'man') != man else '')

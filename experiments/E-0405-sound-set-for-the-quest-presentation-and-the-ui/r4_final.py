# E-0405 round 4: the numbers of each candidate as built (the file the player hears), for the README.
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from r4_analyze import measure
from r4_peak import cut_measure
P = '/home/irvan/airaider-assets/sound/picked/'
rows = json.load(open(os.path.join(HERE, 'sounds.json')))
out = []
for r in rows:
    if r.get('new_in', '').startswith('round 4') or r['file'] in ('hit-medium-1.ogg',):
        m = measure(P + r['file'])
        if r['event'] in ('bomb', 'cast-storm'): m.update({k: v for k, v in cut_measure(P + r['file'], pre=0, length=1.8).items() if k in ('buzz', 'body_low', 'crack_centroid')})
        out.append({'event': r['event'], 'cand': r.get('candidate', '-'), 'file': r['file'], 'source': r['source'].split('/sound/')[1], **m})
json.dump(out, open(os.path.join(HERE, 'r4_final.json'), 'w'), indent=1)
for o in out:
    extra = f" buzz{o.get('buzz','')} bodylow{o.get('body_low','')}" if 'buzz' in o else ''
    print(f"{o['event']:15s} {o['cand']} {o['seconds']:5.2f}s atk{o['attack_ms']:5.0f}ms L{o['loud_db']:6.1f} fl{o['flatness']:.3f} c{o['centroid_hz']:5d} low{o['low_share']:.2f} tail{o['tail_share']:.2f} ct{o['centroid_trend']:.2f} pt{o['pitch_trend']:.2f}{extra} | {o['source'].split('/')[-1][:60]}")

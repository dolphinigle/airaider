# E-0354 / D-0835: give the other five races' men a `bulge` size and strip the old bulge words from `clothing`.
# Run once (2026-11-16): after it, six rows were hand-edited to clear the front (their `change` says "D-0835: front cleared") and catkin intimidation got a hip-length jacket; rerunning would reselect rows.
# Picks, per table, the quota's xlarge and large rows among bara, musclegut and bear men (and large_hunk hunks) whose lower garment
# can show it (trousers, breeches, pants, loincloth ...; nothing loose or hanging over the front). Deterministic: revealing, skimpy and
# skintight outfits first, then the rest, in table order. Run: python3 bulge-assign.py
import json, re
q = json.load(open('quotas-v4.json'))
OLD = [(re.compile(r'\s*,?\s*with a subtle bulge at the crotch', re.I), ''), (re.compile(r'\s*,\s*a subtle bulge at the crotch', re.I), ''),
       (re.compile(r'\s+a subtle bulge at the crotch', re.I), ''), (re.compile(r'\s*,?\s*full at the front', re.I), '')]
SHOWS = re.compile(r'\b(trousers|pants|breeches|loincloth|breechclout|fundoshi|shorts|leggings|trunks|hose|chaps)\b', re.I)
HIDES = re.compile(r'\b(knee-length|surcoat|greatcoat|duster|cassock|frock coat|sporran|robe|robes|kilt|skirt|tabard|apron|waist wrap|wrap|sarong|hakama|kimono|tunic|loin flap|sash end|faulds|tassets|coat skirts?|long coat)\b', re.I)
FAM = {'revealing': 0, 'skimpy': 0, 'skintight': 1, 'non-revealing, body-hugging': 2}
for t in ['elf-man', 'orc-man', 'catkin-man', 'wolfkin-man', 'dragonkin-man']:
    rows = json.load(open(f'table/{t}.json')); b = q['tables'][t]['bulge']
    for r in rows:
        for pat, rep in OLD: r['clothing'] = pat.sub(rep, r['clothing'])
        r['bulge'] = 'none'
    ok = lambda r: SHOWS.search(r['clothing']) and not HIDES.search(r['clothing'])
    order = sorted(range(len(rows)), key=lambda i: (FAM.get(rows[i]['clothing_family'], 3), i))
    heavy = [i for i in order if rows[i]['body'] in ('bara', 'musclegut', 'bear') and ok(rows[i])]
    hunks = [i for i in order if rows[i]['body'] == 'hunk' and ok(rows[i])]
    for i in heavy[:b['xlarge']]: rows[i]['bulge'] = 'xlarge'
    for i in heavy[b['xlarge']:b['xlarge'] + b['large']]: rows[i]['bulge'] = 'large'
    for i in hunks[:b['large_hunk']]: rows[i]['bulge'] = 'large'
    short = (b['xlarge'] + b['large'] - len(heavy), b['large_hunk'] - len(hunks))
    print(t, 'eligible heavy', len(heavy), 'hunks', len(hunks), 'short' if max(short) > 0 else '', short if max(short) > 0 else '')
    json.dump(rows, open(f'table/{t}.json', 'w'), indent=1, ensure_ascii=False)

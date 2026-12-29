"""sets.txt: python3 sets.py (checks) | voices | send | get.  Clips -> raw/sets/<who>/, voice ids -> raw/sets/voices.json"""
import re, sys, json, base64, pathlib, noises, voices
H = pathlib.Path(__file__).resolve().parent; O = H/'raw/sets'; O.mkdir(parents=True, exist_ok=True); VF = O/'voices.json'
ORDER = [(r[0], r[4]) for g in noises.N for r in g[2]]; S = {}
for l in (H/'sets.txt').read_text().splitlines():
    if l.startswith('## '): cur = tuple(l[3:].split(' | ')); S[cur] = {}
    elif l and l[0] != '#': k, r = l.split(' | ', 1); S[cur][k] = [(m[1], m[2] or '') for m in (re.fullmatch(r'(.+?)(?: \[(.+)\])?', x.strip()) for x in r.split(' / '))]
slug = lambda who: re.sub(r'[^a-z]+', '-', ' '.join(who).lower()).strip('-')
J = {f"{slug(w)}_{k.lower().replace(' ', '-')}-{i+1}": x for w, m in S.items() for k, L in m.items() for i, x in enumerate(L)}
if __name__ == '__main__':
    for w, m in S.items():
        bad = [(k, len(m.get(k, [])), n) for k, n in ORDER if len(m.get(k, [])) != n]+[k for k in m if k not in dict(ORDER)]; T = [x[0] for L in m.values() for x in L]
        print(slug(w), len(T), 'clips', bad or 'all kinds there', 'twice:', {t for t in T if T.count(t) > 1} or 'none', '|', voices.V[w[0]][w[1] == 'woman'])
    import gbatch, gem; c = sys.argv[1:]; D = json.loads(VF.read_text()) if VF.exists() else {}
    if c == ['voices']:
        for w in S:
            n = slug(w)
            if n in D: continue
            d = gem.design(n[:40], {'man': 'male', 'woman': 'female'}[w[1]], voices.V[w[0]][w[1] == 'woman']); D[n] = next(v for v in (d.get('id'), d.get('voice_id'), (d.get('voice') or {}).get('id'), d.get('name')) if v); (O/f'voice__{n}.wav').write_bytes(base64.b64decode(d['sample_audio']['data'])); VF.write_text(json.dumps(D, indent=1)); print(n, D[n], d.get('usage'))
    if c == ['send']:
        for w in S: n = slug(w); gbatch.send(D[n], {k: x for k, x in J.items() if k.startswith(n+'_')}, O/'clips', O/f'batch-{n}.json')
    if c == ['get']:
        for w in S: gbatch.get(O/f'batch-{slug(w)}.json', O/'clips')

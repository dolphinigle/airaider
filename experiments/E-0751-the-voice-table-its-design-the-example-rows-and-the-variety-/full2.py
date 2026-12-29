"""Four more whole sets to hear, from the finished texts: merc and thrall, him and her.  python3 full2.py voices | send | get | check"""
import sys, json, base64, demo, full, write, variety as V; O = demo.O; vid = full.vid; say = full.say
W = [('himbo', 'man'), ('yandere', 'woman'), ('thrall: Menacing', 'man'), ('thrall: Broken will', 'woman')]; S = write.new()
J = {f"full-{vid(w)}_{k.lower().replace(' ', '-')}-{i+1}": (w, t, d or full.ACT.get(k, '')) for w in W for k in V.KINDS for i, (t, d) in enumerate(S[w][k])}
def tabs(noises):
    for w in W: yield f'full-{vid(w)}', dict(id=f'full-{vid(w)}', name=w[0].replace('thrall: ', '').capitalize()+(', him' if w[1] == 'man' else ', her'), lead=f"{'A thrall' if 'thrall' in w[0] else 'A merc'}, the whole set of 50, after the check of all rules. The voice: \"{say(w)}\" First takes, nothing picked.", cols=[], n=4, rows=[dict(name=g[0], c=[dict(id=k, label=r[0], text=J[k][1], dir=J[k][2] or 'No direction.', s=0) for r in g[2] for i in range(r[4]) for k in [f"full-{vid(w)}_{r[0].lower().replace(' ', '-')}-{i+1}"]]) for g in noises.N])
if __name__ == '__main__':
    import gem, gbatch, check, concurrent.futures as cf; c = sys.argv[1:]; D = json.loads(demo.VF.read_text()); F = lambda w: O/f'full-batch-{vid(w)}.json'; print(len(J), 'clips', {vid(w): D.get(vid(w)) for w in W})
    if c == ['voices']:
        for w in W:
            if vid(w) not in D: d = gem.design('demo-'+vid(w), 'male' if w[1] == 'man' else 'female', say(w)); (O/f'voice__{vid(w)}.wav').write_bytes(base64.b64decode(d['sample_audio']['data'])); D[vid(w)] = d.get('id') or d.get('voice_id') or d['name']; demo.VF.write_text(json.dumps(D, indent=1)); print(vid(w), D[vid(w)])
    if c == ['send']:
        for w in W: gbatch.send(D[vid(w)], {k: x[1:] for k, x in J.items() if x[0] == w}, O/'clips', F(w))
    if c == ['get']:
        with cf.ThreadPoolExecutor(4) as ex: list(ex.map(lambda w: gbatch.get(F(w), O/'clips'), W))
        print('have', sum((O/'clips'/f'{k}.wav').exists() for k in J), 'of', len(J))
    if c == ['check']:
        for k, (w, t, d) in J.items():
            a, r = check.pcm(O/'clips'/f'{k}.wav'); x, m = check.trim(a, r); s = len(x)/r; lim = 2 if w and k.split('_')[1].split('-')[0] in ('attack', 'hurt') else 2.2+.55*len(t.split())
            if m < 300 or s < .2 or s > lim: print('SILENT' if m < 300 else f'{s:.1f} s', k, t, d)

"""Four whole sets to hear: merc and thrall, him and her.  python3 full.py voices | send | get.  Clips and voice ids -> raw/demo/"""
import sys, json, base64, demo, variety as V, keywords; O = demo.O; D = json.loads(demo.VF.read_text())
W = [('paper tiger', 'man'), ('smug tease', 'woman'), ('thrall: Cheerful survivor', 'man'), ('thrall: Fearful', 'woman')]
S = V.read(V.H/'full.txt') | {W[2]: V.read(V.H/'table.txt')[W[2]]}; VO = keywords.V.voices.V
ACT = {'Attack': 'attacking an enemy', 'Attacking': 'attacking an enemy', 'Hurt': 'hit by an enemy', 'Knocked out': 'struck down by an enemy'}
vid = lambda w: demo.sl(w[0], 'm' if w[1] == 'man' else 'w'); say = lambda w: VO[w[0]][w[1] == 'woman']
J = {f"full-{vid(w)}_{k.lower().replace(' ', '-')}-{i+1}": (w, t, d or ACT.get(k, '')) for w in W for k in V.KINDS for i, (t, d) in enumerate(S[w][k])}
def tabs(noises, now, D2):
    # now: which clip plays; D2: its direction
    for w in W: yield f'full-{vid(w)}', dict(id=f'full-{vid(w)}', name=w[0].replace('thrall: ', '').capitalize()+(', him' if w[1] == 'man' else ', her'), lead=f"{'A thrall' if 'thrall' in w[0] else 'A merc'}, the whole set of 50. In a dialogue the clip plays while other words stand on the screen, so it fits any text. Every clip is told what it is. The voice: \"{say(w)}\" First takes, nothing picked.", cols=[], n=4, rows=[dict(name=g[0], c=[dict(id=now(k), label=r[0], text=J[k][1], dir=D2(k), s=0) for r in g[2] for i in range(r[4]) for k in [f"full-{vid(w)}_{r[0].lower().replace(' ', '-')}-{i+1}"]]) for g in noises.N])
if __name__ == '__main__':
    import gem, gbatch, concurrent.futures as cf; c = sys.argv[1:]
    print(len(J), 'clips', [(vid(w), sum(x[0] == w for x in J.values()), D.get(vid(w))) for w in W])
    if c == ['voices']:
        for w in W:
            if vid(w) not in D: d = gem.design('demo-'+vid(w), 'male' if w[1] == 'man' else 'female', say(w)); (O/f'voice__{vid(w)}.wav').write_bytes(base64.b64decode(d['sample_audio']['data'])); D[vid(w)] = d.get('id') or d.get('voice_id') or d['name']; demo.VF.write_text(json.dumps(D, indent=1)); print(vid(w), D[vid(w)])
    F = lambda w: O/f'full-batch-{vid(w)}.json'
    if c == ['send']:
        for w in W: gbatch.send(D[vid(w)], {k: x[1:] for k, x in J.items() if x[0] == w}, O/'clips', F(w))
    if c == ['get']:
        with cf.ThreadPoolExecutor(4) as ex: list(ex.map(lambda w: gbatch.get(F(w), O/'clips'), W))
        print('have', sum((O/'clips'/f'{k}.wav').exists() for k in J), 'of', len(J))

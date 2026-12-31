"""python3 envoys_record.py : the 18 envoys recorded as the mercs are (E-0751 bulk.py's own checks and listener). Waits patiently at Google's day limit; goes on after a stop. raw/envoys/<faction>-<him|her>/<kind>-<n>.wav, state.json"""
import sys, os, json, time, glob, pathlib, base64, threading, concurrent.futures as cf
H = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(H)); import envoys
E = glob.glob(str(H.parent/'E-0751-*'))[0]; os.chdir(E); sys.path.insert(0, E); sys.argv = ['bulk.py', 'none']; import bulk, gem, pilot
R = envoys.read(); O = H/'raw/envoys'; O.mkdir(exist_ok=True); SF = O/'state.json'; ST = json.loads(SF.read_text()) if SF.exists() else {}; usd = [0.0]; LK = threading.Lock()
name = lambda k: f"{k[0]}-{'him' if k[1] == 'man' else 'her'}"; W = {name(k): r for k, r in R.items()}; log = bulk.log
def pay(x):
    with LK: usd[0] += x; assert usd[0] < 2, 'spending cap'
def save():
    with LK: SF.write_text(json.dumps(ST, indent=1, ensure_ascii=False))
bulk.O = O; bulk.pay = pay; bulk.clips = lambda s: {f"{n.lower().replace(' ', '-')}-{i}": (n, t, d) for (n, i), (t, d) in W[s]['clips'].items()}
def record(s):
    C = bulk.clips(s); x = ST[s]; part = lambda t, d: dict(text=t, **(dict(speechMetadata=dict(style=d)) if d else {})); F = x.get('faults') if x.get('round') else {c: '' for c in C}
    while F and x.get('round', 0) < 4:
        rq = [dict(request=dict(contents=[dict(role='user', parts=[part(*C[c][1:])])], generationConfig=dict(responseModalities=['AUDIO'], speechConfig=dict(voiceConfig=dict(prebuiltVoiceConfig=dict(voiceName=x['voice']))))), metadata=dict(key=c)) for c in F]
        b = gem.call(f'models/{gem.MODEL}:batchGenerateContent', dict(batch=dict(displayName='v6-envoys', inputConfig=dict(requests=dict(requests=rq)))), tries=8)['name']
        while True:
            time.sleep(20); r = gem.call(b, tries=8)
            if r['metadata']['state'] not in ('BATCH_STATE_PENDING', 'BATCH_STATE_RUNNING'): break
        for y in (r.get('response') or {}).get('inlinedResponses', {}).get('inlinedResponses', []):
            try: a = b''.join(base64.b64decode(p['inlineData']['data']) for p in y['response']['candidates'][0]['content']['parts'] if 'inlineData' in p); assert a
            except Exception: continue
            (O/s/f"{y['metadata']['key']}.wav").write_bytes(a if a[:4] == b'RIFF' else pilot.pcm_wav(a)); pay(.0002)
        G, sp = bulk.listen(s, set(F)); x['speaker'] = x.get('speaker') or sp; new = {}
        for c in F:
            k, t, d = C[c]; q = O/s/f'{c}.wav'; b_ = bulk.bad(q, k, t) if q.exists() else 'did not come'; h, m = G.get(c, ('', None))
            if not b_ and m is not None and m < (.5 if len(bulk.lett(t)) < 9 else .62): b_ = f'heard: {h[:60]} ({m})'
            if m is not None: x.setdefault('heard', {})[c] = [h, m]
            if b_: new[c] = b_
        F = x['faults'] = new; x['round'] = x.get('round', 0) + 1; save(); log(s, 'round', x['round'], 'speaker', x['speaker'], 'at fault', {c: (C[c][1], v) for c, v in F.items()})
    x['done'] = True; save()
with cf.ThreadPoolExecutor(6) as ex:
    J = [ex.submit(record, s) for s in W if ST.get(s, {}).get('voice') and not ST[s].get('done')]; left = [s for s in W if s not in ST]; no = 0
    while left:
        s = left[0]; (O/s).mkdir(exist_ok=True)
        try: d = gem.design('v6-envoy-'+s, 'male' if s.endswith('him') else 'female', W[s]['voice'], tries=1)
        except RuntimeError as e:
            no += 1
            if '429' not in str(e)[:5] or no % 20 == 1: log(s, str(e)[:120].replace('\n', ' '))
            time.sleep(40); continue
        (O/s/'voice.wav').write_bytes(base64.b64decode(d['sample_audio']['data'])); ST[s] = dict(voice=d['id'], say=W[s]['voice']); save(); pay(.015); left.pop(0); log('voice', s, 'after', no, 'refusals'); no = 0; J.append(ex.submit(record, s))
    for j in J: j.result()
log('all done, about $', round(usd[0], 3), 'still at fault', {s: x['faults'] for s, x in ST.items() if x.get('faults')})

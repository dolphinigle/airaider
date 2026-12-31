"""python3 record.py curios | samples : makes the voices, sends the clips through Batch, waits, checks. Clips: raw/<curios|enemies>/<who>/<kind>-<n>.wav. What is there is not asked for again."""
import sys, json, time, glob, pathlib, base64, re, wave, audioop
H = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, glob.glob(str(H.parent/'E-0747-*'))[0]); sys.path.insert(0, str(H))
import gem, etable
SAMPLES = [('orc-horde', 'man'), ('greenskins', 'man'), ('demons', 'woman'), ('vampires', 'woman')]   # the four `Kept` voices
STYLE = {'cry': 'a battle cry', 'threat': 'threatening an enemy'}; OWN = {'ghosts': {'cry': 'wailing'}, 'zombies': {'cry': 'moaning, hungry', 'threat': 'moaning'}, 'ensorcelled-thralls': {'cry': '', 'threat': ''}}
log = lambda *a: print(time.strftime('%H:%M:%S'), *a, flush=True)
def curios():
    J = {}
    for l in (H/'curios.txt').read_text().splitlines():
        if l[0] == '#': continue
        m, g, v, *K = [x.strip() for x in l.split(' | ')]
        for k, x in zip(('glad', 'calmed', 'grumble'), K):
            for i, c in enumerate(x.split(' / '), 1): t, d = re.match(r'(.+?) \[(.+)\]$', c).groups(); J[f'curios/{m}-{g}/{k}-{i}'] = (v, t, d)
    return J
def enemies(who):
    R = etable.read(); J = {}
    for t, g in who:
        for k in ('cry', 'threat'):
            for i, x in enumerate(R[t, g][k], 1): J[f'enemies/{t}-{g}/{k}-{i}'] = (R[t, g]['kept'] or f'enemy-{t}-{g}', x, OWN.get(t, {}).get(k, STYLE[k]))
    return J
def ids(): L = [x for x in gem.call('voices?page_size=200')['voices'] if x.get('type') == 'prompted']; return {**{x['display_name']: x['id'] for x in L}, **{x['id']: x['id'] for x in L}}
def make(who):
    R = etable.read(); have = ids(); todo = [w for w in who if not R[w]['kept'] and f'enemy-{w[0]}-{w[1]}' not in have]; end = time.time() + 3 * 3600
    while todo and time.time() < end:
        t, g = todo[0]
        try: gem.design(f'enemy-{t}-{g}', {'man': 'male', 'woman': 'female'}[g], R[t, g]['voice'], tries=1); log('voice', t, g); todo.pop(0)
        except RuntimeError as e: log(str(e)[:90].replace('\n', ' ')); time.sleep(45)
    return not todo
def secs(p): w = wave.open(str(p)); return w.getnframes() / w.getframerate()
def bad(p): w = wave.open(str(p)); return audioop.rms(w.readframes(w.getnframes()), 2) < 60 or not .15 < secs(p) < (3.5 if 'curios' in str(p) else 6)
def clips(J):
    V = ids(); miss = {v for v, _, _ in J.values()} - set(V); assert not miss, miss
    part = lambda t, s: dict(text=t, **(dict(speechMetadata=dict(style=s)) if s else {}))
    for turn in range(3):
        K = [k for k in J if not (H/f'raw/{k}.wav').exists() or bad(H/f'raw/{k}.wav')]
        if not K: break
        r = gem.call(f'models/{gem.MODEL}:batchGenerateContent', dict(batch=dict(displayName='E-0770', inputConfig=dict(requests=dict(requests=[dict(request=dict(contents=[dict(role='user', parts=[part(*J[k][1:])])], generationConfig=dict(responseModalities=['AUDIO'], speechConfig=dict(voiceConfig=dict(prebuiltVoiceConfig=dict(voiceName=V[J[k][0]]))))), metadata=dict(key=k)) for k in K]))))); log('sent', len(K))
        while True:
            time.sleep(20); b = gem.call(r['name'])
            if b['metadata']['state'] not in ('BATCH_STATE_PENDING', 'BATCH_STATE_RUNNING'): break
        for y in (b.get('response') or {}).get('inlinedResponses', {}).get('inlinedResponses', []):
            k = y['metadata']['key']; p = H/f'raw/{k}.wav'; p.parent.mkdir(parents=True, exist_ok=True)
            try: a = b''.join(base64.b64decode(q['inlineData']['data']) for q in y['response']['candidates'][0]['content']['parts'] if 'inlineData' in q)
            except Exception: log('no sound', k, str(y)[:160]); continue
            if a[:4] == b'RIFF': p.write_bytes(a)
            else:
                with wave.open(str(p), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(a)
        log(b['metadata']['state'])
    K = [k for k in J if not (H/f'raw/{k}.wav').exists() or bad(H/f'raw/{k}.wav')]; log(len(J) - len(K), 'of', len(J), 'good; left:', [(k, round(secs(H/f'raw/{k}.wav'), 1) if (H/f'raw/{k}.wav').exists() else None) for k in K])
    log('lengths', {k.split('/', 1)[1]: round(secs(H/f'raw/{k}.wav'), 1) for k in J if (H/f'raw/{k}.wav').exists()})
if sys.argv[1] == 'curios': clips(curios())
else:
    if make(SAMPLES): clips(enemies(SAMPLES))

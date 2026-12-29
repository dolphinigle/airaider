"""The same clips through Google's Batch (own limits, half the price): python3 batch.py send | get"""
import base64, json, sys, trial, gem
O, F = trial.O, trial.O.parent/'batch.json'; vid = json.load(open(trial.pilot.O/'voices.json'))[trial.WHO]; B = json.loads(F.read_text()) if F.exists() else []
def req(k):
    t, s = trial.J[k]; p = dict(text=t)
    if s: p['speechMetadata'] = dict(style=s)
    return dict(request=dict(contents=[dict(role='user', parts=[p])], generationConfig=dict(responseModalities=['AUDIO'], speechConfig=dict(voiceConfig=dict(prebuiltVoiceConfig=dict(voiceName=vid))))), metadata=dict(key=k))
if sys.argv[1] == 'send':
    K = [k for k in trial.J if not (O/f'{k}.wav').exists()]
    r = gem.call(f'models/{gem.MODEL}:batchGenerateContent', dict(batch=dict(displayName='lines', inputConfig=dict(requests=dict(requests=[req(k) for k in K])))), tries=1)
    B.append(r['name']); F.write_text(json.dumps(B)); print(r['name'], len(K))
else:
    n = tok = 0
    for b in B:
        r = gem.call(b); m = r.get('metadata', {}); print(b, m.get('state'), m.get('batchStats'), 'done' if r.get('done') else '')
        x = (r.get('response') or {}).get('inlinedResponses', {}).get('inlinedResponses', [])
        for y in x:
            k = y.get('metadata', {}).get('key'); 
            try:
                c = y['response']['candidates'][0]; d = [p['inlineData'] for p in c['content']['parts'] if 'inlineData' in p]; raw = b''.join(base64.b64decode(q['data']) for q in d)
                (O/f'{k}.wav').write_bytes(raw if raw[:4] == b'RIFF' else trial.pilot.pcm_wav(raw)); n += 1; tok += y['response'].get('usageMetadata', {}).get('candidatesTokenCount', 0)
            except Exception as e: print('FAILED', k, trial.J.get(k), str(y)[:250])
        if r.get('error'): print(r['error'])
    print('clips', n, 'audio $', round(tok*4.5/1e6, 4))

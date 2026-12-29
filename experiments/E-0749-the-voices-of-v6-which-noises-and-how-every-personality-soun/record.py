"""One personality's whole set, through Batch: python3 record.py send | get.  The tsundere woman, with the voice of E-0747."""
import base64, json, sys, pathlib
H = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(next(H.parent.glob('E-0747*')))); sys.path.insert(1, str(next(H.parent.glob('E-0748*'))))
import gem, pilot, noises
O = H/'raw/clips'; O.mkdir(parents=True, exist_ok=True); WHO = 'tsundere--woman'
J = {f"{r[0].lower().replace(' ', '-')}-{i+1}": x for g in noises.N for r in g[2] for i, x in enumerate(r[5])}
if __name__ == '__main__':
    F = H/'raw/batch.json'
    if sys.argv[1] == 'send':
        v = json.load(open(pilot.O/'voices.json'))[WHO]; K = [k for k in J if not (O/f'{k}.wav').exists()]
        req = lambda k: dict(request=dict(contents=[dict(role='user', parts=[dict(text=J[k][0], speechMetadata=dict(style=J[k][1]))])], generationConfig=dict(responseModalities=['AUDIO'], speechConfig=dict(voiceConfig=dict(prebuiltVoiceConfig=dict(voiceName=v))))), metadata=dict(key=k))
        r = gem.call(f'models/{gem.MODEL}:batchGenerateContent', dict(batch=dict(displayName=WHO, inputConfig=dict(requests=dict(requests=[req(k) for k in K])))), tries=1); F.write_text(json.dumps(r['name'])); print(r['name'], len(K))
    else:
        r = gem.call(json.loads(F.read_text())); print(r['metadata']['state'], r['metadata'].get('batchStats')); tin = tout = 0
        for y in (r.get('response') or {}).get('inlinedResponses', {}).get('inlinedResponses', []):
            k = y['metadata']['key']
            try:
                raw = b''.join(base64.b64decode(p['inlineData']['data']) for p in y['response']['candidates'][0]['content']['parts'] if 'inlineData' in p); (O/f'{k}.wav').write_bytes(raw if raw[:4] == b'RIFF' else pilot.pcm_wav(raw)); u = y['response'].get('usageMetadata', {}); tin += u.get('promptTokenCount', 0); tout += u.get('candidatesTokenCount', 0)
            except Exception: print('FAILED', k, J[k], str(y)[:250])
        print('tokens', tin, tout, '$', round((tin*.25+tout*4.5)/1e6, 4))

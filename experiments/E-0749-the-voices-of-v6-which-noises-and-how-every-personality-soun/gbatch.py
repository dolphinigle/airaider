"""Clips through Gemini's batch: send(voice id, {key: (text, direction)}, folder, name file), get(name file, folder)."""
import base64, json, record, gem, pilot
def send(v, J, O, F):
    O.mkdir(parents=True, exist_ok=True); K = [k for k in J if not (O/f'{k}.wav').exists()]
    part = lambda t, s: dict(text=t, **(dict(speechMetadata=dict(style=s)) if s else {}))
    req = lambda k: dict(request=dict(contents=[dict(role='user', parts=[part(*J[k])])], generationConfig=dict(responseModalities=['AUDIO'], speechConfig=dict(voiceConfig=dict(prebuiltVoiceConfig=dict(voiceName=v))))), metadata=dict(key=k))
    r = gem.call(f'models/{gem.MODEL}:batchGenerateContent', dict(batch=dict(displayName=F.stem, inputConfig=dict(requests=dict(requests=[req(k) for k in K])))), tries=1); F.write_text(json.dumps(r['name'])); print(r['name'], len(K))
def get(F, O):
    r = gem.call(json.loads(F.read_text())); print(r['metadata']['state']); tin = tout = 0
    for y in (r.get('response') or {}).get('inlinedResponses', {}).get('inlinedResponses', []):
        k = y['metadata']['key']
        try: b = b''.join(base64.b64decode(p['inlineData']['data']) for p in y['response']['candidates'][0]['content']['parts'] if 'inlineData' in p); (O/f'{k}.wav').write_bytes(b if b[:4] == b'RIFF' else pilot.pcm_wav(b)); u = y['response'].get('usageMetadata', {}); tin += u.get('promptTokenCount', 0); tout += u.get('candidatesTokenCount', 0)
        except Exception: print('FAILED', k, str(y)[:250])
    print('$', round((tin*.25+tout*4.5)/1e6, 4))

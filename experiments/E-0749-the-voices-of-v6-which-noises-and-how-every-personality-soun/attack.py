"""The fight noises again, with what is happening in the direction (the designer: "the grunts bad ... probably because you did not give context"). One call a clip."""
import json, sys, concurrent.futures as cf, record, gem, pilot, check
O = record.H/'raw/attack'; O.mkdir(exist_ok=True)
T = ['Hah!', 'Yah!', 'Haaah!', 'Hyah!', 'HAAAH!']
OLD = {'Hah!': 'attack-1', 'Yah!': 'attack-2', 'Haaah!': 'attack-3', 'HAAAH!': 'a-big-blow-2'}
S = ['attacking an enemy with her sword, a short, fierce battle shout', 'a fighter in battle, striking hard, shouting with the blow']
BIG = ['attacking an enemy with all her strength, a long, fierce battle cry', 'a fighter in battle, her strongest blow, roaring as she strikes']
J = {f'{i}-{k}': (t, (BIG if t == 'HAAAH!' else S)[k]) for i, t in enumerate(T) for k in (0, 1)}
HURT = ['hit by an enemy\'s sword in a battle, a short, sharp grunt of pain', 'a fighter in battle taking a hard blow, the breath knocked out of her']
DOWN = ['a fighter struck down in battle, weak, forcing out her last words as she falls', 'badly wounded in battle, collapsing, proud to the end, her voice failing']
M = [('Take this!', BIG), ('Ngh!', HURT), ('Agh!', HURT), ('Gah!', HURT), ('Tch!', HURT), ('This isn\'t... over...', DOWN), ('Not... like this...', DOWN), ('I just... slipped...', DOWN)]  # out: "Ow!" ("extremely bad"), "Uhh..." ("should be a words or sentences")
J.update({f'{i+5}-{k}': (t, d[k]) for i, (t, d) in enumerate(M) for k in (0, 1)})
OLD.update({'Take this!': 'a-big-blow-1', 'Ngh!': 'hurt-1', 'Tch!': 'hurt-3'})
if __name__ == '__main__':  # send | get, through Batch
    import base64
    F = record.H/'raw/attack.json'
    if sys.argv[1] == 'send':
        v = json.load(open(pilot.O/'voices.json'))['tsundere--woman']; K = [k for k in J if not (O/f'{k}.wav').exists()]
        req = lambda k: dict(request=dict(contents=[dict(role='user', parts=[dict(text=J[k][0], speechMetadata=dict(style=J[k][1]))])], generationConfig=dict(responseModalities=['AUDIO'], speechConfig=dict(voiceConfig=dict(prebuiltVoiceConfig=dict(voiceName=v))))), metadata=dict(key=k))
        r = gem.call(f'models/{gem.MODEL}:batchGenerateContent', dict(batch=dict(displayName='fight', inputConfig=dict(requests=dict(requests=[req(k) for k in K])))), tries=1); F.write_text(json.dumps(r['name'])); print(r['name'], len(K))
    else:
        r = gem.call(json.loads(F.read_text())); print(r['metadata']['state'])
        for y in (r.get('response') or {}).get('inlinedResponses', {}).get('inlinedResponses', []):
            k = y['metadata']['key']
            try: b = b''.join(base64.b64decode(p['inlineData']['data']) for p in y['response']['candidates'][0]['content']['parts'] if 'inlineData' in p); (O/f'{k}.wav').write_bytes(b if b[:4] == b'RIFF' else pilot.pcm_wav(b))
            except Exception: print('FAILED', k, J[k], str(y)[:250])

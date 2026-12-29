"""Ten of the 383 voices to hear, four lines each, words by voices.md 6 and 7.  python3 demo.py voices | send | get"""
import sys, json, base64, time, pathlib, concurrent.futures as cf
H = pathlib.Path(__file__).resolve().parent
for e in ('E-0747', 'E-0749'): sys.path.insert(0, str(next(H.parent.glob(e+'*'))))
import keywords; T = keywords.V.voices.V
O = H/'raw/demo'; (O/'clips').mkdir(parents=True, exist_ok=True); VF = O/'voices.json'
A = 'attacking an enemy'
L1 = [('I lift. You point.', ''), ('Want it broken?', ''), ('Hmm...', 'thinking hard'), ('Hrah!', A)]; L2 = [('Oh, your hands are cold.', ''), ('Did you eat today?', ''), ('Thank you. Really.', ''), ("I'm sorry!", A)]
W2 = {('dumb muscle', 'm'): L1, ('dumb muscle', 'w'): L1, ('sweetheart', 'w'): L2}   # the second try of two voices
W = {('hot-blooded', 'w'): [("Leave it to me!", ''), ("I'll never give up!", ''), ("Yes! That's the spirit!", ''), ('Take this!', A)],
 ('dumb muscle', 'm'): [('I lift. You point.', ''), ('Want it broken?', ''), ('Hmm...', 'thinking hard'), ('Hrah!', A)],
 ('ice queen/king', 'w'): [('I see.', ''), ('Are you finished?', ''), ('Do not touch me.', ''), ('Begone!', A)],
 ('mad scientist', 'm'): [('Mwahaha!', 'cackling'), ('Fascinating!', ''), ('Hold still. This may sting.', ''), ('For science!', A)],
 ('sweetheart', 'w'): [('Oh, your hands are cold.', ''), ('Did you eat today?', ''), ('Thank you. Really.', ''), ("I'm sorry!", A)],
 ('mysterious', 'm'): [('Who knows?', ''), ("That's a secret.", ''), ('Heh heh.', 'a quiet laugh'), ('Too slow.', A)],
 ('jaded', 'w'): [('Again?', ''), ('Of course there is.', ''), ('Haah...', 'a weary sigh'), ('Just fall over.', A)],
 ('bully', 'm'): [('Hey, shrimp!', ''), ('Or what?', ''), ('Move it!', ''), ('Eat this!', A)],
 ('thrall: Brainwashed', 'w'): [('Happy to serve.', ''), ('Yes. Yes.', ''), ('I am... hap-py.', ''), ('Must... obey.', '')],
 ('thrall: Cheerful survivor', 'm'): [('Morning! Still alive!', ''), ('Could be worse. Could be raining.', ''), ('Haha!', 'laughing'), ('Need a hand?', '')]}
sl = lambda k, g: k.replace('thrall: ', '').split('/')[0].lower().replace(' ', '-')+'-'+g
V = {sl(k, g): (k, g, T[k][g == 'w'], L) for (k, g), L in W.items()}
OLD = {'dumb-muscle-m': 'A man in his thirties with a deep, full-voiced sound, simple, proud and good-natured.', 'sweetheart-w': 'A woman in her twenties with a soft-spoken, breathy voice, tender and kind, quick to worry about others.'}  # as first heard
for i, t in OLD.items(): V[i] = (*V[i][:2], t, V[i][3])
for (k, g), L in W2.items(): V[sl(k, g)+'-2'] = (k, g, T[k][g == 'w'], L)
J = {f'{i}_{n+1}': (i, *x) for i, v in V.items() for n, x in enumerate(v[3])}
def rows(secs): return [dict(name=v[0].replace('thrall: ', 'Thrall, ').capitalize()+(', him' if v[1] == 'm' else ', her')+(', new' if i.endswith('-2') else ', first try' if i in OLD else ''), note=v[2], c=[dict(id=f'{i}_{n+1}', label=str(n+1), text=t, dir=d or 'No direction.', s=secs(f'{i}_{n+1}')) for n, (t, d) in enumerate(v[3])]) for i, v in sorted(V.items(), key=lambda x: not x[0].endswith('-2'))]
if __name__ == '__main__':
    import gem, gbatch; D = json.loads(VF.read_text()) if VF.exists() else {}; c = sys.argv[1:]
    if c == ['voices']:
        def one(i):
            d = gem.design('demo-'+i[:34], 'male' if V[i][1] == 'm' else 'female', V[i][2]); (O/f'voice__{i}.wav').write_bytes(base64.b64decode(d['sample_audio']['data'])); return i, d.get('id') or d.get('voice_id') or d['name']
        with cf.ThreadPoolExecutor(4) as ex:
            for f in cf.as_completed([ex.submit(one, i) for i in V if i not in D]):
                try: i, v = f.result(); D[i] = v; VF.write_text(json.dumps(D, indent=1)); print(i, flush=True)
                except Exception as e: print('ERR', str(e)[:300], flush=True)
        print(len(D), 'of', len(V), 'voices')
    if c == ['send']:
        K = [k for k in J if J[k][0] in D and not (O/'clips'/f'{k}.wav').exists()]
        part = lambda t, s: dict(text=t, **(dict(speechMetadata=dict(style=s)) if s else {}))
        req = lambda k: dict(request=dict(contents=[dict(role='user', parts=[part(*J[k][1:])])], generationConfig=dict(responseModalities=['AUDIO'], speechConfig=dict(voiceConfig=dict(prebuiltVoiceConfig=dict(voiceName=D[J[k][0]]))))), metadata=dict(key=k))
        r = gem.call(f'models/{gem.MODEL}:batchGenerateContent', dict(batch=dict(displayName='demo', inputConfig=dict(requests=dict(requests=[req(k) for k in K])))), tries=1); (O/'batch.json').write_text(json.dumps(r['name'])); print(r['name'], len(K))
    if c == ['get']: gbatch.get(O/'batch.json', O/'clips')

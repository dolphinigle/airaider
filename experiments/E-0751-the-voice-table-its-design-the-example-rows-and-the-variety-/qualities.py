"""Which words for a voice does Gemini really play? One voice a word, three lines each.  python3 qualities.py [voices | send | get | measure]"""
import sys, json, base64, time, pathlib, concurrent.futures as cf
H = pathlib.Path(__file__).resolve().parent
for e in ('E-0747', 'E-0749'): sys.path.insert(0, str(next(H.parent.glob(e+'*'))))
O = H/'raw/qualities'; (O/'clips').mkdir(parents=True, exist_ok=True); VF = O/'voices.json'
AN = lambda w: 'an' if w[0] in 'aeiou' else 'a'
P = {'man': ('A man in his thirties', 'male'), 'woman': ('A woman in her thirties', 'female')}
LINES = [('Leave it to me.', ''), ('Oh, there you are. I was looking for you.', ''), ('Take this!', 'attacking an enemy')]
TEX = ['raspy', 'husky', 'hoarse', 'gravelly', 'breathy', 'nasal', 'silky', 'velvety', 'throaty', 'smoky', 'airy', 'crisp']
ONE = [('deep', 'man'), ('thin', 'man'), ('booming', 'man'), ('high', 'woman'), ('whispery', 'woman'), ('sing-song', 'woman'), ('flat, monotone', 'woman'), ('mumbling', 'man'), ('lazy, drawling', 'man'), ('fast-paced', 'woman'), ('unhurried', 'woman'), ('slow', 'man')]
CH = [('Ara ara', 'woman', 'A woman in her late twenties with a velvety, mellow voice, amused and gently teasing.', [('Ara, ara...', ''), ('Fufu.', 'a soft, amused laugh'), ("Oh my. You're blushing, sweetie.", '')]),
 ('Noble lady', 'woman', 'A woman in her twenties with a clear, ringing voice, grand, proper and proud.', [('Ohohoho!', 'a haughty laugh'), ('How vulgar.', ''), ('You may carry my bags.', '')]),
 ('Sleepy', 'woman', 'A woman in her twenties with a soft, drowsy voice, always half asleep.', [('Mm... five more minutes...', ''), ("I'm awake... I'm awake.", ''), ('Do I have to?', 'yawning')]),
 ('Tipsy', 'man', 'A man in his forties with a merry, slurred voice, always a little drunk.', [('To your health! Hic!', ''), ("I'm not drunk. You're drunk.", ''), ('Whoa... who moved the floor?', '')]),
 ('Old and crackly', 'man', 'A man in his seventies with a thin, crackly voice, crotchety and warm underneath.', [('In my day, we walked.', ''), ('Speak up!', ''), ('Bah! Youngsters.', '')]),
 ('Gagged', 'woman', 'A woman in her twenties with a strong, stubborn voice.', [('Mmph! Mm-mmph!', 'muffled, mouth covered'), ('Mm-mm!', 'muffled, refusing'), ('Mmmph?!', 'muffled, shocked')])]
V = {}   # id -> (word, who, description, lines)
for g in P: V[f'plain-{g}'] = ('Plain', g, P[g][0]+'.', LINES)
for w in TEX:
    for g in P: V[f'{w}-{g}'] = (w.capitalize(), g, f'{P[g][0]} with {AN(w)} {w} voice.', LINES)
for w, g in ONE: V[f"{w.replace(', ', '-')}-{g}"] = (w.capitalize(), g, f'{P[g][0]} with {AN(w)} {w} voice.', LINES)
MORE = {'Textured': '{p} with a textured voice.', 'Resonant': '{p} with a resonant voice.', 'Rich': '{p} with a rich voice.', 'Full-voiced': '{p} with a clear, full-voiced sound.', 'Vocal fry': '{p} with a voice that has a touch of vocal fry at the ends of phrases.',
 'Commanding': '{p} with a commanding voice.', 'Hard-hitting': '{p} with a hard-hitting voice.', 'Firm': '{p} with a firm voice.', 'Excitable': '{p} with an excitable voice.', 'Animated': '{p} with an animated voice.', 'Soft-spoken': '{p} with a soft-spoken voice.', 'Intimate': '{p} with an intimate voice.'}  # Google's own keywords
for w, t in MORE.items():
    for g in P: V[f"{w.lower().replace(' ', '-')}-{g}"] = (w, g, t.format(p=P[g][0]), LINES)
for n, g, d, L in CH: V[f"{n.lower().replace(' ', '-')}-{g}"] = (n, g, d, L)
J = {f'{k}_{i+1}': (k, *x) for k, v in V.items() for i, x in enumerate(v[3])}
if __name__ == '__main__':
    import gem, gbatch, pilot; D = json.loads(VF.read_text()) if VF.exists() else {}; c = sys.argv[1:]
    if c == ['voices']:
        t0 = time.time(); todo = [k for k in V if k not in D]
        def one(k):
            d = gem.design(k[:40], P[V[k][1]][1], V[k][2]); (O/f'voice__{k}.wav').write_bytes(base64.b64decode(d['sample_audio']['data'])); return k, d.get('id') or d.get('voice_id') or d['name']
        with cf.ThreadPoolExecutor(4) as ex:
            for f in cf.as_completed([ex.submit(one, k) for k in todo]):
                try: k, v = f.result(); D[k] = v; VF.write_text(json.dumps(D, indent=1)); print(round(time.time()-t0), k, flush=True)
                except Exception as e: print('ERR', str(e)[:300], flush=True)
        print(len(D), 'of', len(V), 'voices')
    if c == ['send']:   # one batch, a voice for each request
        K = [k for k in J if J[k][0] in D and not (O/'clips'/f'{k}.wav').exists()]
        part = lambda t, s: dict(text=t, **(dict(speechMetadata=dict(style=s)) if s else {}))
        req = lambda k: dict(request=dict(contents=[dict(role='user', parts=[part(*J[k][1:])])], generationConfig=dict(responseModalities=['AUDIO'], speechConfig=dict(voiceConfig=dict(prebuiltVoiceConfig=dict(voiceName=D[J[k][0]]))))), metadata=dict(key=k))
        r = gem.call(f'models/{gem.MODEL}:batchGenerateContent', dict(batch=dict(displayName='qualities', inputConfig=dict(requests=dict(requests=[req(k) for k in K])))), tries=1); (O/'batch.json').write_text(json.dumps(r['name'])); print(r['name'], len(K))
    if c == ['get']: gbatch.get(O/'batch.json', O/'clips')
    if not c: print(len(V), 'voices', len(J), 'clips'); [print(k, '|', v[2]) for k, v in V.items()]

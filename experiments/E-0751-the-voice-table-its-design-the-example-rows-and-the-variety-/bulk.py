"""All 383 sets recorded.  python3 bulk.py plan | run [N sets] | report.  Goes on after a stop.  Clips: raw/voices/<who>/<kind>-<n>.wav; state: raw/voices/state.json
A voice is made (single call), its 50 clips come by Batch (5 sets a batch), code and a listener check them, a bad clip is asked for again (at most twice).
Google stores 200 voices a project: a finished set's voice is deleted when room is needed; its description and Google's sample stay (voice.wav)."""
import sys, re, json, time, base64, shutil, subprocess, threading, difflib, array, io, wave, collections, concurrent.futures as cf
import write, demo, full, variety as V, gem, check
S = write.DONE | write.new(); VO = write.VO; O = V.H/'raw/voices'; O.mkdir(exist_ok=True); SF = O/'state.json'; CAP = 13.0; KEEP = 194
slug = lambda w: re.sub(r'[^a-z]+', '-', w[0].lower().replace('/', '-')).strip('-')+('-him' if w[1] == 'man' else '-her'); W = {slug(w): w for w in S}; assert len(W) == len(S)
say = lambda w: VO[w[0]][w[1] == 'woman']; kid = lambda k, i: f"{k.lower().replace(' ', '-')}-{i+1}"
def clips(s): return {kid(k, i): (k, t, d or full.ACT.get(k, '')) for k in V.KINDS for i, (t, d) in enumerate(S[W[s]][k])}
LK = threading.RLock(); ST = json.loads(SF.read_text()) if SF.exists() else dict(sets={}, usd=0.0, batches={})
def save():
    with LK: t = SF.with_suffix('.tmp'); t.write_text(json.dumps(ST, indent=1, ensure_ascii=False)); t.replace(SF)
def pay(x):
    with LK: ST['usd'] = round(ST['usd']+x, 5)
    if ST['usd'] > CAP: print('SPENDING CAP', ST['usd']); save(); import os; os._exit(3)
log = lambda *a: print(time.strftime('%H:%M:%S'), *a, flush=True)
def stored():
    r = gem.call('voices?page_size=200'); return [x for x in r['voices'] if x.get('type') == 'prompted']
# --- what was heard and accepted is kept
def old_takes():
    """(text, direction) -> the take the designer heard, for a set whose voice is kept"""
    T = {}
    git = lambda f: subprocess.run(['git', 'show', f'HEAD:./{f}'], cwd=V.H, capture_output=True, text=True).stdout
    def rd(txt): p = O/'tmp.txt'; p.write_text(txt); return V.read(p)
    E9 = rd(git('../'+V.E9.name+'/sets.txt')); F = rd(git('full.txt')); TB = rd(git('table.txt')); SL = lambda w: re.sub(r'[^a-z]+', '-', ' '.join(w).lower()).strip('-')
    src = [(w, m, V.E9/'raw/sets/clips', SL(w)) for w, m in E9.items()]+[(w, (F | TB)[w], demo.O/'clips', 'full-'+full.vid(w)) for w in full.W]
    import full2; src += [(w, S[w], demo.O/'clips', 'full-'+full.vid(w)) for w in full2.W]
    for w, m, d, pre in src:
        for k in V.KINDS:
            for i, (t, x) in enumerate(m[k]):
                p = d/f'{pre}_{kid(k, i)}.wav'
                if p.exists(): T[slug(w), kid(k, i), t, x or full.ACT.get(k, '')] = p
    return T
def init():
    by = {x['prompted']['input']: x['id'] for x in reversed(stored()) if not x['display_name'].startswith('v6-')}; tsu = json.loads((V.E9/'raw/sets/voices.json').read_text())['tsundere-woman']
    for s, w in W.items():
        if s in ST['sets']: continue
        v = tsu if w == ('tsundere', 'woman') else by.get(say(w)); ST['sets'][s] = dict(voice=v, say=say(w), heard=bool(v), state='voice' if v else 'new')
    T = old_takes(); n = 0
    for s in W:
        (O/s).mkdir(exist_ok=True)
        for c, (k, t, d) in clips(s).items():
            p = T.get((s, c, t, d)); q = O/s/f'{c}.wav'
            if p and ST['sets'][s]['heard'] and not q.exists() and not bad(p, k, t): shutil.copy(p, q); n += 1
    save(); return n
# --- checks
FT = {'Attack', 'Hurt'}; NS = {'Laughing', 'Sighing', 'Thinking'}
def bad(p, k, t):
    try: a, r = check.pcm(p); x, m = check.trim(a, r); s = len(x)/r
    except Exception as e: return f'unreadable {e}'[:60]
    n = len(re.findall(r"[A-Za-z']+", t)); lim = 1.6 if k in FT else 3.0+.3*n if k in NS else 2.4+.55*n
    if '...' in t or k == 'Knocked out': lim += .8
    return 'silent' if m < 300 else f'too short {s:.2f}' if s < (.12 if k in FT else .16) else f'too long {s:.1f}' if s > lim else ''
SND = re.compile(r"(h+m+|m+h*n?|(ha+h*)+|(he+h*)+|(ho+h*)+|huh|eh|oh+|a+h+|ooh|aha|tsk|pah|bah|hmph|pfft|phew|whew|eep|eek|ugh|aww?|gr+|tee|gah|raah|um+|uh+|er+|kuku\w*|fufu\w*|mhm|tch|ack|laugh\w*|giggl\w*|chuckl\w*|sigh\w*|gasp\w*|snif\w*|sob\w*|cry\w*|groan\w*|grunt\w*)")
core = lambda s: ' '.join(x for x in re.findall(r"[a-z']+", re.sub(r'\b([a-z]{1,2})-(?=\1)', '', re.sub(r'\[.*?\]|\(.*?\)|<.*?>', ' ', s.lower()))) if not SND.fullmatch(x))
lett = lambda s: re.sub(r'[^a-z]', '', core(s)) or re.sub(r'[^a-z]', '', re.sub(r'\b([a-z]{1,2})-(?=\1)', '', re.sub(r'\[.*?\]|\(.*?\)|<.*?>', ' ', s.lower())))
sounds = lambda t: all(re.fullmatch(r"(h+m+|m+h*n?|ha+h*|he+h*|ho+|huh|eh|oh+|a+h+|ooh|aha|tsk|pah|bah|hmph|pfft|phew|whew|haah|eep|eek|whoa|ugh|aww?|geez|gr+|tee|mwa|gah|raah|ara|um|uh|er|kuku\w*|fufu\w*|mhm|whoo|wow|yay|oho\w*|boo|tch|ack|oy)", x) for x in re.findall(r'[a-z]+', t.lower()))
def small(p):
    a, r = check.pcm(p); x, _ = check.trim(a, r); b = io.BytesIO(); f = wave.open(b, 'wb'); f.setnchannels(1); f.setsampwidth(2); f.setframerate(r); f.writeframes(x.tobytes()); f.close(); return base64.b64encode(b.getvalue()).decode()
def listen(s, only=None, second=False):
    """one call for the set's spoken clips: what is heard, and who speaks"""
    C = clips(s); K = [c for c, (k, t, d) in C.items() if k not in FT and core(t) and not sounds(t) and 'gagged' not in s and (only is None or c in only) and (O/s/f'{c}.wav').exists()]
    if not K: return {}, ''
    parts = []
    for i, c in enumerate(K, 1): parts += [dict(text=f'Clip {i}:'), dict(inlineData=dict(mimeType='audio/wav', data=small(O/s/f'{c}.wav')))]
    q = f'These are {len(K)} separate short clips. Write down exactly what is spoken in each, word for word. Then say whether the speaker sounds like a man or a woman. Answer in JSON only: {{"1": "words of clip 1", "2": "words of clip 2", and so on to "{len(K)}", "speaker": "man" or "woman"}}'
    for n in range(3):
        r = gem.call('models/gemini-3.8-flash:generateContent', dict(contents=[dict(parts=parts+[dict(text=q)])], generationConfig=dict(responseMimeType='application/json', thinkingConfig=dict(thinkingLevel='low')))); u = r['usageMetadata']; pay((u.get('promptTokenCount', 0)*.5+(u.get('candidatesTokenCount', 0)+u.get('thoughtsTokenCount', 0))*3)/1e6)
        try:
            j = json.loads(''.join(x.get('text', '') for x in r['candidates'][0]['content']['parts'])); H = [str(j[str(i)]) for i in range(1, len(K)+1)]
            out = {c: (h, round(difflib.SequenceMatcher(None, lett(C[c][1]), lett(h)).ratio(), 2)) for c, h in zip(K, H)}; low = [c for c in K if out[c][1] < .62]
            if low and not second:   # heard once more, by themselves, before a clip is blamed
                for i in range(0, len(low), 8):
                    for c, v in listen(s, low[i:i+8], True)[0].items():
                        if v[1] > out[c][1]: out[c] = v
            return out, j.get('speaker', '')
        except Exception as e: err = str(e)[:80]
    log('listener failed', s, err); return {}, ''
# --- the work
def make(s):
    x = ST['sets'][s]; w = W[s]
    d = gem.design('v6-'+s[:36], 'male' if w[1] == 'man' else 'female', x['say'], tries=1); (O/s/'voice.wav').write_bytes(base64.b64decode(d['sample_audio']['data'])); pay(.015)
    with LK: x.update(voice=d['id'], state='voice')
    save()
def send(J):
    """J: [(set, clip)] of any voices -> a batch"""
    part = lambda t, d: dict(text=t, **(dict(speechMetadata=dict(style=d)) if d else {})); R = []
    for s, c in J:
        k, t, d = clips(s)[c]; R.append(dict(request=dict(contents=[dict(role='user', parts=[part(t, d)])], generationConfig=dict(responseModalities=['AUDIO'], speechConfig=dict(voiceConfig=dict(prebuiltVoiceConfig=dict(voiceName=ST['sets'][s]['voice']))))), metadata=dict(key=f'{s}/{c}')))
    return gem.call(f'models/{gem.MODEL}:batchGenerateContent', dict(batch=dict(displayName='v6-voices', inputConfig=dict(requests=dict(requests=R)))), tries=8)['name']
def fetch(name):
    """None while it runs; else the keys that came, written as <clip>.take.wav"""
    r = gem.call(name); st = r['metadata']['state']
    if st in ('BATCH_STATE_PENDING', 'BATCH_STATE_RUNNING'): return None
    got = []; tin = tout = 0
    for y in (r.get('response') or {}).get('inlinedResponses', {}).get('inlinedResponses', []):
        k = y['metadata']['key']
        try: b = b''.join(base64.b64decode(p['inlineData']['data']) for p in y['response']['candidates'][0]['content']['parts'] if 'inlineData' in p); assert b; import pilot; (O/f'{k}.take.wav').write_bytes(b if b[:4] == b'RIFF' else pilot.pcm_wav(b)); u = y['response'].get('usageMetadata', {}); tin += u.get('promptTokenCount', 0); tout += u.get('candidatesTokenCount', 0); got.append(k)
        except Exception: pass
    pay((tin*.25+tout*4.5)/1e6)
    if st != 'BATCH_STATE_SUCCEEDED': log('batch ended', st, name)
    return got
def take(s, L):
    """the new takes of a set against the ones there are; the better one stays. -> clips still at fault"""
    x = ST['sets'][s]; C = clips(s); F = x.setdefault('faults', {}); old = {}
    for c in L:
        q = O/s/f'{c}.wav'; n = O/s/f'{c}.take.wav'
        if not n.exists(): F[c] = 'did not come'; continue
        if q.exists(): old[c] = q.read_bytes()
        n.replace(q)
    R, sp = listen(s, set(L) if x.get('round') else None); H = x.setdefault('heard_as', {}); wrong = []
    if sp and not x.get('round'): x['speaker'] = sp
    for c in L if x.get('round') else C:
        k, t, d = C[c]; q = O/s/f'{c}.wav'
        if not q.exists(): F[c] = 'did not come'; wrong.append(c); continue
        b = bad(q, k, t); h, r = R.get(c, ('', None)); lim = .5 if len(lett(t)) < 9 else .62
        if not b and r is not None and r < lim: b = f'heard: {h[:60]} ({r})'
        if b and c in old:   # both takes at fault: the later one only if the first was no better
            o = H.get(c, ['', 0])[1] or 0
            if (r or 0) < o: q.write_bytes(old[c]); h, r = H[c]
        if r is not None: H[c] = [h, r]
        if b: F[c] = b; wrong.append(c)
        else: F.pop(c, None)
    x['round'] = x.get('round', 0)+1; save(); return wrong
def run(limit=None):
    log('kept from what was heard:', init()); order = [s for s in W if ST['sets'][s]['state'] != 'done']; order.sort(key=lambda s: (bool(ST['sets'][s].get('last')), not ST['sets'][s].get('first'), not ST['sets'][s]['heard'])); order = order[:limit]
    if not order: return log('nothing left')
    ready = []; live = dict(ST['batches']); left = [s for s in order if ST['sets'][s]['state'] == 'new']; inlive = {k.split('/')[0] for J in live.values() for k in J}
    for s in order:
        if ST['sets'][s]['state'] == 'voice' and s not in inlive: ready.append(s)
    again = [(s, c) for s in ready if ST['sets'][s].get('round') for c in ST['sets'][s].get('faults', {})]; ready = [s for s in ready if not ST['sets'][s].get('round')]   # a stop between two rounds
    for s in order:
        if ST['sets'][s].get('round') and s not in inlive and not ST['sets'][s].get('faults'): ST['sets'][s]['state'] = 'done'
    stop = threading.Event(); hold = threading.Event(); fail = [0]; wait = [0]
    def maker():
        while left and not stop.is_set():
            if hold.is_set(): time.sleep(3); continue
            s = left[0]; t = time.time()
            try: make(s); left.pop(0); fail[0] = wait[0] = 0; ready.append(s)
            except Exception as e:
                m = str(e)
                if m.startswith('429') and 'quota' in m and 'maximum' not in m:
                    wait[0] += 1
                    if wait[0] >= 15: log("the day's limit: no new voice for 10 minutes; what is begun is finished, then the run ends"); return
                    time.sleep(min(600, 7*max(1, wait[0]-3))); continue
                log('voice', s, m[:260])
                if 'maximum number' in m or '(200)' in m: hold.set(); continue
                fail[0] += 1
                if fail[0] > 8: log('voices stop here'); return
                time.sleep(min(300, 20*fail[0]))
            time.sleep(max(0, 6.1-(time.time()-t)))
    def cleaner():
        n = len(stored()); hold.clear()
        if n < KEEP-8: return
        fin = [s for s, x in ST['sets'].items() if x['state'] == 'done' and x.get('voice') and not x.get('gone') and not x['heard']]; fin.sort(key=lambda s: ST['sets'][s].get('t', 0))
        for s in fin[:max(0, n-KEEP+40)]:
            try: gem.call('voices/'+ST['sets'][s]['voice'], method='DELETE'); ST['sets'][s]['gone'] = True
            except Exception as e: log('delete', s, str(e)[:120])
        save(); log('voices stored', n, 'removed', min(len(fin), max(0, n-KEEP+40)))
    th = threading.Thread(target=maker, daemon=True); th.start(); last = 0; ex = cf.ThreadPoolExecutor(3)
    while left and th.is_alive() or ready or live or again:
        while len(live) < 8 and (len(ready) >= 5 or ready and not (left and th.is_alive()) or len(again) > 60 or again and not ready and not live and not (left and th.is_alive())):
            J = [again.pop() for _ in range(min(len(again), 120))]
            for _ in range(min(5, len(ready))):
                s = ready.pop(0); J += [(s, c) for c in clips(s) if not (O/s/f'{c}.wav').exists()] or [(s, 'telling-1')]
            if not J: break
            try: n = send(J)
            except Exception as e: log('send', str(e)[:200]); again += [x for x in J if x[1]]; time.sleep(60); break
            live[n] = [f'{s}/{c}' for s, c in J]; ST['batches'] = live; save(); log('sent', len(J), n)
        for n in list(live):
            try: got = fetch(n)
            except Exception as e: log('fetch', str(e)[:160]); continue
            if got is None: continue
            by = collections.defaultdict(list); [by[k.split('/')[0]].append(k.split('/')[1]) for k in live[n]]
            for s, wrong in zip(by, ex.map(lambda s: take(s, by[s]), by)):
                x = ST['sets'][s]
                if wrong and x['round'] < 3: again += [(s, c) for c in wrong]
                else: x['state'] = 'done'; x['t'] = time.time()
            del live[n]; ST['batches'] = live; save(); log('back', len(got), 'done', sum(x['state'] == 'done' for x in ST['sets'].values()), 'again', len(again), '$', ST['usd'])
        if time.time()-last > 90: last = time.time(); cleaner()
        time.sleep(5)
    stop.set(); save(); report()
def report():
    X = ST['sets']; print({k: sum(x['state'] == k for x in X.values()) for k in ('new', 'voice', 'done')}, '$', ST['usd'], 'clips', sum(1 for _ in O.glob('*/*.wav') if _.name != 'voice.wav' and 'take' not in _.name))
    F = [(s, c, f, clips(s)[c][1]) for s, x in X.items() if x['state'] == 'done' for c, f in x.get('faults', {}).items()]; print(len(F), 'still at fault'); [print(' ', *f, sep=' | ') for f in F[:60]]
    print('other sex:', [s for s, x in X.items() if x.get('speaker') and x['speaker'] != W[s][1]])
if __name__ == '__main__':
    c = sys.argv[1:]
    if c[0] == 'plan': print('kept', init()); print(collections.Counter(x['state'] for x in ST['sets'].values()), sum(1 for s in W for c in clips(s) if not (O/s/f'{c}.wav').exists()), 'clips to record')
    if c[0] == 'run': run(int(c[1]) if c[1:] else None)
    if c[0] == 'report': report()
    if c[0] == 'redo':   # bulk.py redo SET ...: the voice is wrong (other sex): old takes aside, out of the game's folder, first in the next run
        import shutil; from pathlib import Path; A = Path('/mnt/work/airaider/assets/v6/voices'); I = json.loads((A/'index.json').read_text()); w = O.parent/'voices-wrong-sex'; w.mkdir(exist_ok=True)
        for s in c[1:]: (O/s).rename(w/f'{s}-{int(time.time())}'); (O/s).mkdir(); ST['sets'][s] = dict(say=ST['sets'][s]['say'], heard=False, state='new', first=True); I.pop(s, None); shutil.rmtree(A/s, ignore_errors=True)
        (A/'index.json').write_text(json.dumps(I, ensure_ascii=False, indent=1)+'\n'); save(); print('again:', c[1:])

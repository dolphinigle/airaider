"""Every clip: length after trimming, silence, and the words heard (Gemini Flash writes down what it hears). -> raw/pilot/check.json"""
import array, base64, json, re, struct, time, concurrent.futures as cf, pilot, gem
def pcm(p):  # the data chunk alone: what trails a wav plays as noise
    b = p.read_bytes(); i = 12; ch = 1; rate = 24000
    while i+8 <= len(b):
        k, n = b[i:i+4], struct.unpack('<I', b[i+4:i+8])[0]
        if k == b'fmt ': ch, rate = struct.unpack('<HI', b[i+10:i+16])
        if k == b'data': d = b[i+8:i+8+n]; return array.array('h', d[:len(d)//2*2]), rate
        i += 8+n+(n & 1)
    raise ValueError(p)
def trim(a, rate):
    n = rate//50; r = [max(map(abs, a[k:k+n])) for k in range(0, len(a), n)]; m = max(r, default=0)
    if m < 300: return a[:0], m
    on = [k for k, x in enumerate(r) if x > max(.02*m, 60)]
    return a[max(0, on[0]*n-rate//25):on[-1]*n+n+rate//8], m
def hear(p):
    q = 'Write down exactly what is spoken in this clip, word for word. Write sounds that are not words in brackets, like [laugh]. Nothing else.'
    r = gem.call('models/gemini-3.8-flash:generateContent', dict(contents=[dict(parts=[dict(inlineData=dict(mimeType='audio/wav', data=base64.b64encode(p.read_bytes()).decode())), dict(text=q)])], generationConfig=dict(thinkingConfig=dict(thinkingLevel='low'))))
    return ''.join(x.get('text', '') for x in r['candidates'][0].get('content', {}).get('parts', [])).strip(), r['usageMetadata']
if __name__ == '__main__':
    F = pilot.O/'check.json'; C = json.loads(F.read_text()) if F.exists() else {}; t0 = time.time()
    def one(j):
        p = pilot.path(j); a, rate = pcm(p); t, m = trim(a, rate); d = dict(secs=round(len(t)/rate, 2), raw=round(len(a)/rate, 2), peak=m, text=j[5])
        if j[0] in ('carry', 'sentences', 'stretch', 'same') or (j[0] == 'sets' and pilot.KEYS.index(j[2]) < 6): d['heard'], u = hear(p); d['tok'] = u.get('totalTokenCount')
        return p.stem, d
    L = [j for j in pilot.J if pilot.path(j).exists() and pilot.path(j).stem not in C]
    with cf.ThreadPoolExecutor(8) as ex:
        for f in cf.as_completed([ex.submit(one, j) for j in L]):
            try: k, d = f.result(); C[k] = d
            except Exception as e: print('ERR', str(e)[:200])
    F.write_text(json.dumps(C, indent=1, ensure_ascii=False))
    norm = lambda s: re.sub(r'[^a-z ]', '', re.sub(r'<[^>]*>|\[[^\]]*\]|\([^)]*\)', ' ', s).lower()).split()
    for k, d in sorted(C.items()):
        w = []
        if d['peak'] < 300: w.append('SILENT')
        n = max(1, len(norm(d['text']))); lim = 2.2+.55*n
        if d['secs'] > lim: w.append(f"long {d['secs']}")
        if 'heard' in d:
            a, b = norm(d['text']), norm(d['heard']); miss = [x for x in a if x not in b and len(x) > 2]; extra = [x for x in b if x not in a and len(x) > 2]
            if miss or extra: w.append(f"heard: {d['heard'][:90]!r} for {d['text'][:80]!r}")
        if w: print(k, '|', ' | '.join(w))
    print(len(C), 'checked', round(time.time()-t0), 's')

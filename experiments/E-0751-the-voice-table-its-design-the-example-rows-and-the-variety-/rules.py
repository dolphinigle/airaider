"""Every written rule that code can test, over all 383 sets (voices.md sections 4 to 7; archetypes.md; thrall rulings 1384, 1387).  rules.py | rules.py kinds: raw/rules/<kind>.txt for the readers"""
import re, sys, collections, write, variety as V
S = write.DONE | write.new(); out = collections.defaultdict(list); FI = {'Attack', 'Attacking', 'Hurt', 'Knocked out'}
ATT = {'hah', 'yah', 'hyah', 'hya', 'hrah', 'raah', 'graah', 'hraah', 'ha', 'ho', 'hmph', 'mmh', 'hmm'}; HUR = {'ngh', 'agh', 'argh', 'gah', 'oof', 'ack', 'urk', 'guh', 'urgh', 'hngh'}
KINDWORD = {'Telling': 'telling', 'Asking': 'asking|question', 'Agreeing': 'agree', 'Refusing': 'refus', 'Pleased': 'pleased|happy|glad', 'Thankful': 'thank|grateful', 'Annoyed': 'annoyed', 'Worried': 'worried', 'Surprised': 'surprised', 'Calling out': 'calling'}
NOISE = re.compile(r"^(?:[\W]*(?:h+m+|m+h*|mhm|hm|ha+h?|he+h?|ho+|huh|eh|oh+|ah+|ooh|aha|tsk|pah|bah|hmph|pfft|phew|whew|haah|eep|eek|whoa|ugh|aww?|geez|grr|fufufu|kukuku|mwa|bwa|har|tee|hee|oof|ara|um|uh|er|mn+h?)[\W]*)+$", re.I)
R = {'thrall: asks to be free, or of pay': r"\b(free me|let me go|set me free|freedom|unchain|release me|run away|escape|pay|paid|wages?|coins?|gold|price)\b",
 'thrall: names what holds them': r"\b(chains?|collars?|cells?|cage|shackles?|cuffs?|leash|rope|prison|bars|locked?)\b",
 'a number or a game word': r"\b(level|quest|stats?|xp|turns?|squad|tier|relics?|merc|mercs|thralls?|player|\d+)\b",
 'swearing': r"\b(hell|bastard|bitch|shit|fuck\w*|crap|arse|ass|piss\w*|bloody)\b",
 'could be heard as sexual': r"\b(naked|undress\w*|strip|sexy|moan\w*|bed|naughty|spank\w*|breasts?|lick\w*|kiss\w*|lips|harder|punish\w*|tie me|on your knees|please me|pleasure me)\b",
 'child-like': r"\b(mommy|daddy|mama|papa|child|kid|kiddo|little girl|little boy|baby)\b",
 'a man or woman cliche': r"\b(man's job|like a girl|like a man|man up|womanly|manly|real men|ladies first)\b",
 'a named person or place': r"(?<![.!?…] )(?<!^)\b(?!I\b|I'|God|Gods|Chief|Heaven|Light|Mother|Master|O\b)[A-Z][a-z]{2,}"}
TWO = re.compile(r'\bthen\b|\bat first\b|\bsuddenly\b|stopped|\bto a\b')
for w, m in S.items():
    th = 'thrall' in w[0]; n = lambda k, t, d='': f"{w[0]} {w[1]} | {k} | {t}{f' [{d}]' if d else ''}"
    for k, L in m.items():
        if k == 'Voice': continue
        for t, d in L:
            if k == 'Attack' and 'Gagged' not in w[0] and V.norm(t) not in ATT: out['attack noise not heard yet'].append(n(k, t))
            if k == 'Hurt' and 'Gagged' not in w[0] and V.norm(t) not in HUR: out['hurt noise not heard yet'].append(n(k, t))
            for r, p in R.items():
                if r.startswith('thrall') and not th: continue
                if re.search(p, t, 0 if 'named' in r else re.I): out[r].append(n(k, t, d))
            if w in write.DONE and k in FI: continue
            if NOISE.match(t) and not d and k not in FI: out['a bare noise without a direction'].append(n(k, t))
            if d and TWO.search(d): out['a direction with two ways of speaking'].append(n(k, t, d))
            if d and k in KINDWORD and re.search(r'\b('+KINDWORD[k]+')', d) and not NOISE.match(t) and w not in write.DONE: out['the direction repeats the kind on a line with words'].append(n(k, t, d))
            if len(d.split()) > 4 and 'enemy' not in d: out['direction over four words'].append(n(k, t, d))
            if '...' in t and re.search(r'[a-z]\.\.\.[a-z]', t): out['a pause without a space (read as one word)'].append(n(k, t, d))
            if re.search(r"\b([A-Za-z]+)-\1", t) is None and re.search(r'\b[A-Za-z]{2,}-[a-z]', t) and not re.search(r'Yoo-hoo|Uh-oh|Ta-dah|Mm-|Mmh-|Uh-huh|Boo-hoo|Nuh-uh|Bye-bye|Ha-ha|double-check|[Tt]ut-tut', t): out['a hyphen inside a word'].append(n(k, t, d))
if __name__ == '__main__':
    if sys.argv[1:] == ['kinds']:
        O = V.H/'raw/rules'; O.mkdir(exist_ok=True)
        for k in V.KINDS:
            t = ''; f0 = None
            for p in write.DOC:
                f = write.DOC[p]['family']
                for g in ('man', 'woman'):
                    if (p, g) in S and 'Gagged' not in p:
                        if f != f0: t += f'\n[{f}]\n'; f0 = f
                        t += f"{p} | {g} | {' / '.join(a+(f' [{d}]' if d and 'enemy' not in d else '') for a, d in S[p, g][k])}\n"
            (O/f"{k.replace(' ', '-')}.txt").write_text(t.lstrip())
        t = ''
        for (p, g), m in S.items():
            if 'thrall' in p: d = write.DOC[p]; t += f"\n=== {p} | {g} ===\nWho: {d['who']}\nTalks: {d['talks']}\n"+''.join(f"{k} | {' / '.join(a+(f' [{b}]' if b and 'enemy' not in b else '') for a, b in m[k])}\n" for k in V.KINDS)
        (O/'thralls.txt').write_text(t.lstrip()); sys.exit()
    print(len(S), 'sets'); 
    for r, L in out.items(): print(f'\n## {r}: {len(L)}', *L[:45], sep='\n')

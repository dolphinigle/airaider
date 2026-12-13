# E-0516 step 3: checks a derive file (BRIEF-DERIVE.md) against its chunk and takes.
# python3 check_derive.py derive/c01.jsonl
import json, os, re, sys, collections
here = os.path.dirname(os.path.abspath(__file__))
path = sys.argv[1]
chunk = os.path.basename(path)[:-6]
C = [json.loads(l)['concept'] for l in open(os.path.join(here, 'chunks', chunk + '.jsonl'), encoding='utf-8')]
T = {e['id']: e['takes'] for e in (json.loads(l) for l in open(os.path.join(here, 'takes', chunk + '.jsonl'), encoding='utf-8'))}
D = [json.loads(l) for l in open(path, encoding='utf-8') if l.strip()]
SMALL = {'a', 'an', 'the', 'of', 'in', 'on', 'at', 'to', 'for', 'and', 'or', 'but', 'by', 'with', 'from', 'up', 'off', 'out', 'as', 'into', 'over', 'is', 'it'}
PEOPLES = r'\b(elf|elves|elven|orcs?|orcish|wolfkin|catfolk|cat-folk|dragonkin|northern(er)?s?|southern(er)?s?|eastern(er)?s?|western(er)?s?|anthro)\b'
WATCH = r'\b(bites?|bit|stings?|howl(s|ed)?|ablaze|danc(ed|ing) (light|shadow)|swallow(ed)? by|little did|as if|like a)\b'
SHE = r'\b(she|her|hers|herself)\b'; HE = r'\b(he|him|his|himself)\b'
problems, notes = [], []
words = lambda s: re.findall(r"[A-Za-z'][A-Za-z'-]*", s)
def p(i, m): problems.append(f'{i}: {m}')
ids = [d.get('id') for d in D]
if ids != [c['id'] for c in C][:len(ids)]: p('file', 'ids not in the chunk order')
if len(D) < len(C): p('file', f'{len(D)} of {len(C)} events written')
cmap = {c['id']: c for c in C}
lens, firsts = [], collections.Counter()
for d in D:
    i = d.get('id'); c = cmap.get(i)
    if not c: p(i, 'not in the chunk'); continue
    slots = set(re.findall(r'\{[A-Z]\}', c['cast']))
    known = (c['title'] + ' ' + ' '.join(c['triggers']) + ' ' + c['cast'] + ' ' + c['moment']).lower()
    ai = d.get('ai', '')
    if not 5 <= len(words(ai)) <= 16: p(i, f'ai {len(words(ai))} words')
    for s in re.findall(r'\{[^}]*\}', ai):
        if s not in slots: p(i, f'ai slot {s} not in the cast')
    if re.search(r'\d', ai): p(i, 'ai has a digit')
    tx = d.get('texts', [])
    if [t.get('take') for t in tx] != [1, 2, 3, 4]: p(i, 'texts are not takes 1-4'); continue
    if len({t['title'].lower() for t in tx}) < 4: p(i, 'two titles alike')
    if len({' '.join(words(t['line'].lower())[:3]) for t in tx}) < 4: p(i, 'two lines open alike')
    for t, tk in zip(tx, T[i]):
        n = f"{i} t{t['take']}"
        ti, li = t['title'], t['line']
        tw = words(ti)
        if not 1 <= len(tw) <= 4: p(n, f'title {len(tw)} words')
        if any(w[0].islower() and (k == 0 or w.lower() not in SMALL) for k, w in enumerate(tw)): p(n, f'title not Title Case: {ti}')
        lw = len(words(li)); lens.append(lw)
        if not 12 <= lw <= 35: p(n, f'line {lw} words')
        if len(re.findall(r'[.!?](\s|$)', li.replace('."', '". ').replace('?"', '"? ').replace('!"', '"! '))) > 3: p(n, 'line over two sentences')
        for s in re.findall(r'\{[^}]*\}', ti + li):
            if s not in slots: p(n, f'slot {s} not in the cast')
        if slots and not re.search(r'\{[A-Z]\}', li): p(n, 'line names no cast slot')
        if re.search(r'\d', ti + li): p(n, 'digit')
        for m in re.finditer(PEOPLES, li.lower()):
            if m.group(0) not in known: p(n, f'names a people: {m.group(0)}')
        g = tk.get('genders', '').lower()
        if g.startswith('men only') and re.search(SHE, li.lower()) and 'woman' not in li.lower(): p(n, 'she/her in a men-only take')
        if g.startswith('women only') and re.search(HE, li.lower()) and ' man' not in li.lower(): p(n, 'he/his in a women-only take')
        for m in re.finditer(WATCH, li.lower()): notes.append(f'{n}: watch "{m.group(0)}": {li}')
        firsts[words(li)[0] if words(li) else ''] += 1
for x in problems: print('PROBLEM', x)
for x in notes: print('note', x)
tot = sum(firsts.values()) or 1
top = ', '.join(f'{w} {100*k//tot}%' for w, k in firsts.most_common(5))
print(f'{len(D)} events; {len(problems)} problems; {len(notes)} notes; line words mean {sum(lens)/max(1,len(lens)):.0f}; first words: {top}')

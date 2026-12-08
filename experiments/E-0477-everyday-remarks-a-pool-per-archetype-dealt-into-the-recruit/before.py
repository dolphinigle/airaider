# E-0477: the before numbers from the designer's own AI log (v5/saves/ai-calls.jsonl in the play folder): each recruit card's second speech
# example against the one Remark its prompt was dealt (D-0624's eight), by lab.mts's own measures. Run: python3 before.py <ai-calls.jsonl>
import json, re, sys, collections
STOP = set("the a an and or but to of in on at for with my your our his her its their this that these those is are was were be been it's i'm you're don't can't won't just again still all some any too very so not no yes oh hm ugh well okay what who how why when where there here then than have has had get got gets one ones like about from into out over today tonight morning later more less much good bad little long whole always never ever really thing things someone somebody anyone everyone nobody".split())
words = lambda x: [w for w in re.sub(r"[^a-z' ]", " ", x.lower()).split() if w]
content = lambda x: [w for w in (re.sub(r"s$", "", re.sub(r"'s$", "", w)) for w in words(x)) if len(w) > 3 and w not in STOP]
FIG = re.compile(r"\b(bites?|biting|bit me|stings?|howls?|whispers?|screams?|groans?)\b", re.I)
n = motif = copy = fig = 0; by = collections.Counter(); byn = collections.Counter(); samples = collections.defaultdict(list)
for line in open(sys.argv[1]):
    r = json.loads(line)
    if r['kind'] != 'recruit': continue
    m = re.search(r"\nRemark: ([^\n]*)", r['prompt']['user'] if isinstance(r['prompt'], dict) else '')
    try: ex = json.loads(r['raw'])['speechExamples']
    except Exception: continue
    if not m or len(ex) < 2: continue
    dealt, second = m.group(1), ex[1]; n += 1; byn[dealt] += 1
    d = set(content(dealt)); w = words(second); dw = set(words(dealt))
    if any(x in d for x in content(second)): motif += 1; by[dealt] += 1; samples[dealt].append(second)
    if w and sum(x in dw for x in w) / len(w) >= 0.7: copy += 1
    if any(FIG.search(x) for x in ex): fig += 1
print(f"recruit cards with a Remark and two examples: {n}\nmotif carried: {motif} ({motif/n:.0%})\n70%+ copy: {copy}\nfigurative word: {fig}")
for k, v in by.most_common(): print(f"  {v}/{byn[k]} {k}  e.g. " + ' | '.join(samples[k][:4]))

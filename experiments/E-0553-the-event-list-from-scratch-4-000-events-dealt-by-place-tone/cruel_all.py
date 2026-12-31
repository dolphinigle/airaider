"""The full list, by the designer's final rules (D-1103 points 4048 to 4055): Sonnet reads EVERY story with a thrall or captive again, twice; the ones the designer threw out or kept are mixed in as a test.
RUN=1 python3 cruel_all.py read 1|2 -> raw/cruel/all1.jsonl, all2.jsonl (goes on after a stop) ; python3 cruel_all.py join -> table/cruel/all.json"""
import collections, concurrent.futures as cf, json, os, random, re, sys, threading
import cruel
from llm import ask, lines
S = cruel.stories()
for l in open('table/cruel/removed.jsonl'):
    e = json.loads(l)
    for c in e['cards']: S.setdefault(f"{e['id']}-{c['v']}", (e, c))
X = json.load(open('table/cruel/out.json')); OUT, KEEP = set(X['out']), set(X['keep']); ev = lambda i: i.rsplit('-', 1)[0]
wh = lambda e, t: {w['u']: w.get('is') for w in e.get('when') or [] if w.get('t') == t and w.get('u')}
Q = '''Each story is from a fantasy game about a company of mercenaries that has thralls (slaves) and captives. Given: what the event needs (who {A} and {B} are), who is a man or a woman, the title and the text.

Look at what is done to a THRALL or CAPTIVE in the story, also when it is only told in passing or happened before. Fill in:
"how": what they suffer from somebody's act, order, selfishness or neglect
  "none": nobody makes them suffer (ordinary work, being guarded, sold or trained without suffering, a kindness, an accident, a friendly joke, a fair fight)
  "light": a tease, a scolding, a small fair punishment such as extra sweeping, thralls who are simply said to be more afraid or to obey
  "mild": humiliated, threatened, scared on purpose, locked up as a punishment, made to do somebody else's work, overworked, cheated, punished unfairly, made to kneel or beg
  "harsh": whipped, beaten, burned, wounded, starved, left without water, sleep or warmth, tortured, tormented for fun, their mind or will broken, or worked until they drop
"by": who does it: "merc" ({A} or {B} who is a merc), "guard" (a nameless guard, overseer, captain, "we"), "thrall" (another thrall), "other" (a stranger, buyer, former owner), "nobody"
"who": who suffers: "woman", "man", "group" (several, or not said), "nobody"
"helpless": true only if the story shows them weak, sick, frail, old, frightened, docile, begging or unable to do anything against it
"brand": "done" if a thrall or captive is branded, inked or tattooed, is about to be, or is threatened with it; "named" if a brand, an ink mark or the irons are only mentioned; "no"
"eww": true if a normal player would find it nasty and feel bad for the victim, not amused
Answer with one JSON line for EVERY story, in the order given, nothing else: {"id":"e0006-2","how":"mild","by":"merc","who":"man","helpless":false,"brand":"no","eww":false}

'''
def good(x, b): return x.get('id') in b and x.get('how') in ('none', 'light', 'mild', 'harsh') and x.get('by') in ('merc', 'guard', 'thrall', 'other', 'nobody') and x.get('brand') in ('done', 'named', 'no')
def read(k):
    out = f'raw/cruel/all{k}.jsonl'; lock = threading.Lock()
    def one(b):
        R = {x['id']: x for x in lines(ask('You sort short stories. Answer only with JSON lines.', Q + '\n'.join(f"{i} | needs: {S[i][0].get('needs') or S[i][0]['row'] + ', ' + str(S[i][0]['thing'])} | {S[i][1].get('who')} | {S[i][1]['title']}: {S[i][1]['text']}" for i in b), 'low', model='sonnet', writes=False)[0]) if good(x, b)}
        with lock: open(out, 'a').writelines(json.dumps(x, ensure_ascii=False) + '\n' for x in R.values()); print(len(R), 'of', len(b), flush=True)
    for turn in range(4):
        done = {json.loads(l)['id'] for l in open(out)} if os.path.exists(out) else set(); L = sorted(i for i in S if i not in done); random.Random(int(k) * 10 + turn).shuffle(L); B = [L[j:j + 100] for j in range(0, len(L), 100)]; print(len(L), 'stories', len(B), 'batches', flush=True)
        if not L: break
        with cf.ThreadPoolExecutor(5) as p: list(p.map(one, B))
PLACE = re.compile(r'torture|whipping|discipline', re.I)  # point 4059
def why(i, x):  # the designer's rules, one read
    e = S[i][0]; k = wh(e, 'kind'); cr = {w['u'] for w in e.get('when') or [] if w.get('is') == 'cruel' and w.get('u')}; f = []
    if x['how'] in ('mild', 'harsh') and x['by'] == 'merc' and not any(k.get(u) != 'thrall' for u in cr): f.append('merc')
    if x['how'] == 'harsh' and (x['who'] == 'woman' or x['helpless']): f.append('woman or helpless')
    if x['brand'] == 'done': f.append('brand')
    if x['eww'] and x['how'] in ('mild', 'harsh'): f.append('eww')
    if x['how'] in ('mild', 'harsh') and x['by'] in ('merc', 'guard') and not cr and not PLACE.search(f"{e['thing']} {e.get('needs')} {e['row']}"): f.append('no reason')
    return f
def join():
    A, B = ({x['id']: x for x in map(json.loads, open(f'raw/cruel/all{k}.jsonl'))} for k in '12'); C = collections.Counter; R = {}
    for i in S:
        a, b = why(i, A[i]), why(i, B[i])
        if a or b: R[i] = {'both': sorted(set(a) & set(b)), 'one': sorted(set(a) ^ set(b)), 'how': A[i]['how'], 'by': A[i]['by'], 'who': A[i]['who']}
    json.dump(R, open('table/cruel/all.json', 'w'), indent=0); two = {i for i in R if R[i]['both']}; any_ = set(R)
    print('read', len(S), '| a rule broken in both reads', len(two), 'in one', len(any_ - two)); print('TEST thrown out by the designer:', len(OUT & set(S)), 'both', len(OUT & two), 'either', len(OUT & any_)); print('kept by the designer:', len(KEEP), 'both', len(KEEP & two), 'either', len(KEEP & any_))
    m = {i for i, x in json.load(open('table/cruel/merc.json')).items() if x['both']} - OUT - KEEP; new = two - OUT - KEEP
    print('the 191 of before:', len(m), 'again in both', len(m & two), 'either', len(m & any_)); print('to rewrite, not seen by the designer: both', len(new), 'of them new', len(new - m), C(r for i in new for r in R[i]['both']), '| only one read', len(any_ - two - OUT - KEEP - m))
if __name__ == '__main__': globals()[sys.argv[1]](*sys.argv[2:])

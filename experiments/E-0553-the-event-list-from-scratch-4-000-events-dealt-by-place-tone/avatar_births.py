"""37 births of the avatar's child said who bore the baby; a same-sex couple gets these events too (D-1103 points 4285, 4290). -> k0..k4.jsonl, table/final/four|one.jsonl. Run once."""
import glob, json, re
W = [f'kw{x}' for x in '01 07 08 09 10 11 13 31 32 33 37 42 44 54 55 61 64 70 71 76 80 81'.split()]; H = [f'kh{x}' for x in '01 03 07 08 12 17 21 22 31 50 53 56 62 71 72'.split()]
BY = {'kw80': ('had your baby today, a little dragonkin. She looked', 'held your newborn baby today, a little dragonkin. She looked'), 'kw33': ('had your baby today, a little catfolk. She wrapped', 'welcomed your baby today, a little catfolk. She wrapped'),
 'kw01': ('Your wife {B} had your baby today, a little northerner. She', 'Your baby arrived today, a little northerner. Your wife {B}'), 'kw07': ('had your baby today, a little elf. She', 'held your newborn baby today, a little elf. She'),
 'kw09': ('Today she had your baby, a little orc, and put', 'Today your baby arrived, a little orc, and she put'), 'kw11': ('Your wife {B} had your baby today, a little westerner like her. She', 'Your baby arrived today, a little westerner like your wife {B}. She'),
 'kw13': ('Your wife {B}, a westerner with fine manners, had your baby today, a little southerner. The little one screamed for milk. She said', 'Your baby arrived today, a little southerner, and screamed for milk. Your wife {B}, a westerner with fine manners, said'),
 'kw31': ('Your wife {B} had your baby today, a little southerner like her, and you', 'Your baby arrived today, a little southerner like your wife {B}, and you'), 'kw42': ('had your baby today, a little catfolk, and she was hungry', 'welcomed your baby today, a little catfolk, and then she was hungry'),
 'kw44': ('Your wife {B}, a wolfkin, had your baby today, a little dragonkin. Tonight she', 'Your baby arrived today, a little dragonkin. Tonight your wife {B}, a wolfkin,'), 'kw55': ('had your baby today, a little northerner. She', 'held your newborn baby today, a little northerner. She'),
 'kw61': ('Your wife {B} had your baby today, a little elf like her. It', 'Your baby arrived today, a little elf like your wife {B}. It'), 'kw70': ('Today she had your baby, a little elf.', 'Today your baby arrived, a little elf.'),
 'kw76': ('Your wife {B}, a tough orc, had your baby this morning, a little southerner. By noon she', 'Your baby arrived this morning, a little southerner. By noon your wife {B}, a tough orc,'), 'kw81': ('Your wife {B} had your baby today, a little orc like her.', 'Your baby arrived today, a little orc like your wife {B}.'),
 'kw08': ('Today she had your baby, a little', 'Today your baby arrived, a little'), 'kw10': ('But today she had your baby, a little northerner, and did', 'But today your baby arrived, a little northerner, and she did'), 'kw32': ('Today she had your baby, a little', 'Today your baby arrived, a little'),
 'kw37': ('Your wife {B}, a wolfkin, had your baby today, a little northerner. Tonight she', 'Your baby arrived today, a little northerner. Tonight your wife {B}, a wolfkin,'), 'kw54': ('Your wife {B}, a catfolk, had your baby today, a very loud little orc. At midnight she', 'Your baby arrived today, a very loud little orc. At midnight your wife {B}, a catfolk,'),
 'kw64': ('had your baby today, a little northerner. She', 'held your newborn baby today, a little northerner. She'), 'kw71': ('Your wife {B} had your baby today, a little dragonkin like her. She', 'Your baby arrived today, a little dragonkin like your wife {B}. She')}
def mend(i, t):
    if i in BY: a, b = BY[i]; assert t.count(a) == 1, (i, t); t = t.replace(a, b)
    else: t = re.sub(r'\b([Yy])ou had your baby\b', lambda m: m[1] + 'our baby arrived', t)
    assert 'had your baby' not in t and 'baby arrived' in t or i in BY, (i, t); return t
NEW = {}
for f in sorted(glob.glob('table/family/k[0-4].jsonl')):
    R = [json.loads(l) for l in open(f)]
    for r in R:
        if r['id'] in W + H: r['text'] = NEW[r['id']] = mend(r['id'], r['text'])
    open(f, 'w').write(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in R))
n = 0
for f in ('table/final/four.jsonl', 'table/final/one.jsonl'):
    R = open(f).read().split('\n')
    for k, l in enumerate(R):
        if '"family/k' in l:
            e = json.loads(l); i = e['src'].split('/')[1]
            if i in NEW: e['cards'][0]['text'] = NEW[i]; n += 1; m = json.dumps(e, ensure_ascii=False); assert json.dumps(json.loads(l), ensure_ascii=False) == l; R[k] = m
    open(f, 'w').write('\n'.join(R))
print(len(NEW), 'mended,', n, 'in the list'); [print(i, t) for i, t in NEW.items()]

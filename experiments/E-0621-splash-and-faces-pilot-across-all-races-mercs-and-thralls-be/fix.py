"""E-0621: small word fixes over the 16 new tables after the counts: youth words on people, "slave", leather on thralls (unit-art.md section 5: hide), indoor tiles that draw as modern (section 6), colours named after bruises and patterns (E-0622: "honeycomb" was drawn as a pattern). python3 fix.py [write]"""
import collections, glob, json, re, sys
import cross as c
ROOM = r"(?:bathhouse|palace kitchen|manor kitchen|butcher's kitchen|kitchen|infirmary room|infirmary|salon|bathing salon|attic workshop|alchemy workshop|workshop|wash-house|captain's office|indoor pool)"
S = [(r'\bsmall tiled (infirmary)', r'small whitewashed \1'), (r'white-tiled (palace kitchen)', r'whitewashed \1'), (r'\btiled stone\b', 'stone'), (r"\btiled (?=" + ROOM + ')', 'stone '), (r'\b(steamy|sunlit) tiled\b', r'\1 stone'),
     (r'\bJapanese young man\b', 'Japanese man'), (r'\byoung adult (?=[A-Z])', ''), (r'\ba young adult face\b', 'an adult face'), (r'\ba young adult\b', 'an adult'), (r'\byoung adult\b', ''), (r'\ba young (recruit|gladiator|fighter|thrall|warrior|guard|man|woman|soldier|captive|apprentice)\b', r'a \1'), (r'\byoung (recruit|gladiator|fighter|thrall|warrior|guard|men|women|soldier|captive|apprentice)', r'\1'),
     (r'crowded close like schoolboys', 'crowded close and spellbound'), (r'an old cadet school', 'an old officers\' hall'), (r'\bkitchen boys\b', 'kitchen hands'), (r'\bclumsy young woodcutter', 'clumsy woodcutter'), (r'\btiled brewing room', 'stone brewing room'), (r"officers' schoolroom", "officers' study"), (r'\bcadet jacket\b', "officer's jacket"), (r'\bslave pen\b', 'thrall pen'), (r'\bslave (wagon|cart)\b', r'prison \1'), (r'\bpats it invitingly\b', 'pats it briskly'), (r'\bone side invitingly\b', 'one side in welcome'),
     (r'\bbruise-(violet|purple|blue)', r'dark \1'), (r'\bbruised-(blue|violet|purple)', r'dark \1'), (r'\bbruised-rose\b', 'dusky-rose'), (r'\bhoneycomb(?= (?:collar|cuffs|breeches|trousers|sash|belt|trim|edging|linen|cotton|wool|silk|cloth))', 'honey-gold')]
n = collections.Counter(); left = []
for g in ('man', 'woman'):
    for r in c.RACES:
        t = f'{r}-{g}'
        if t in c.DONE: continue
        for k in ('merc', 'thrall'):
            for f in glob.glob(c.where(t, k) + '/batches/*.json'):
                B = json.load(open(f))
                for x in B:
                    for q in ('out', 'kit', 'look', 'pose', 'place', 'plan', 'res'):
                        s = o = x.get(q) or ''
                        for a, b in S + ([(r'\bleather\b', 'hide')] if k == 'thrall' and q in ('out', 'res') else []):
                            m = re.sub(a, b, s)
                            if m != s: n[a[:40]] += 1; s = m
                        s = re.sub(r'  +', ' ', s).strip(); s = s[:1].upper() + s[1:] if q in ('pose', 'place') else s
                        if s != o: x[q] = s; print(t, x['id'], q, '|', s[:150])
                        for m in re.findall(r'\b(?:young|youth\w*|teen\w*|boys?|girl\w*|lad|lads|lass|school\w*|cadet|student|slave|honeycomb|bruise\w*|petite|childlike|childish|kid|tiled)\b', s): left.append((t, x['id'], q, m, s[max(0, s.find(m) - 40):s.find(m) + 40]))
                if len(sys.argv) > 1: json.dump(B, open(f, 'w'), indent=1, ensure_ascii=False)
print(n); print('LEFT'); [print(*l, sep=' | ') for l in left]

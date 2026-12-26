"""How far the pile of a man's or a woman's lines leans on stock subjects: python3 stock.py TAG...  (share of lines, by gender)"""
import re, sys, collections, rules as Q, lines as L
from show import rows
SETS = {'housework': r'\b(washing|laundry|knit\w*|sew\w*|darn\w*|sheets|socks?|mend(?:ing|ed)?|sweep\w*|dust(?:ing|ed)|iron(?:ing|ed)|scrub\w*|apron|needle|embroid\w*|curtains?)\b', 'dress and looks': r'\b(dress(?:es)?|earrings?|stockings?|ribbons?|skirts?|hair|comb\w*|brush\w*|braids?|plaits?|perfume|mirror|pretty|petticoat|hat|nails|shawl|bonnet|wrinkles?)\b', 'drink and fists': r'\b(beer|ale|drinks?|pint|arm.?wrestl\w*|wrestl\w*|shav\w*|beard|razor|muscles?|brawl\w*|punch\w*)\b', 'tears and kisses': r'\b(cry|crying|cried|weep\w*|kiss\w*|hug\w*|blush\w*|sweethearts?|darling)\b', 'kin': r'\b(mother|father|mum|dad|sisters?|brothers?|gran\w*|aunt|uncle|wife|husband)\b'}
for T in sys.argv[1:]:
    c = collections.Counter(); n = collections.Counter(); st = collections.defaultdict(set); tok = collections.Counter()
    for v, r in rows(T).items():
        if len(L.genders(v)) == 1: continue
        for x in r:
            s = L.sex(x['k']); n[s] += 1; st[v] |= Q.stems(x['t']); tok[v] += len(Q.stems(x['t']))
            for k, rx in SETS.items(): c[s, k] += bool(re.search(rx, x['t'], re.I))
    print(T, dict(n), ' | '.join(f"{k}: man {100 * c['man', k] / n['man']:.1f}% woman {100 * c['woman', k] / n['woman']:.1f}%" for k in SETS), '| different words a hundred:', {v[:12]: round(100 * len(st[v]) / tok[v]) for v in st})

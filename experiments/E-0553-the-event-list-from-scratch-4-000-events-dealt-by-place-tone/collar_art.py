"""The eight pictures that showed a collar or chains on somebody who may be a merc, and e1562-2 whose skirt had slipped up (D-1103 point 4343): RUN=1 python3 collar_art.py plan | prompts ; drawn by gentle_draw.sh collar ID.. ; nobody in the eight is called a merc or a thrall."""
import re, sys
import gentle_art as G
IDS = 'e2356-1 e2356-2 e2652-2 e3190-1 e3190-2 e4450-2 e6142-1 e6142-3 e1562-2'.split(); old = G.rows
def rows(ids):
    R = old(ids)
    for r in R:
        if r['id'] != 'e1562-2':
            r['why'] = re.sub(r'^[^{]*\bthrall[^{]*', 'Our own people. ', r['why'])
            for k in ('why', 'who'): r[k] = re.sub(r', and is a merc or a thrall|(,| is| anybody,) a merc or a thrall', lambda m: ' anybody' if 'anybody' in m[0] else '', r[k]); r[k] = re.sub(r'\ba ((?:\w+ )?)merc\b', lambda m: 'one of our people' + (', ' + m[1].strip() if m[1] else ''), r[k])
            assert 'thrall' not in r['why'] + r['who'], r
    return R
G.rows = rows
G.NOTE += {'plan': '\nNobody in these pictures wears a collar, cuffs, chains or a rope, but for the thrall of e1562-2. In e1562-2 {B} wears a long thick skirt down to her ankles, which covers her hips and legs, and stands beside her bed with the basket; she does not sit or lie.\n'}.get(sys.argv[1], '')
if __name__ == '__main__': G.plan('collar', *IDS) if sys.argv[1] == 'plan' else G.prompts('collar', 4343, '8 and 3 just do')

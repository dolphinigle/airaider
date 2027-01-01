"""The crowds of e8202 and e8203 are of the sex the story says, and they gawk (D-1103 point 4313). Mends the eight prompts once."""
import re
P = 'raw/gentle/prompts/'; MEN = ('1', '4')
DO = {'e8202': ' They are the admirers of the story: some stare with open mouths, some blush and fan themselves, one holds out a small coin pouch; all stay behind, a few steps away from the two in front, and nobody touches them.', 'e8203': ' They are the admirers of the story: wide-eyed, blushing, unable to look away; all stay behind, well away from the two in front, and nobody touches them.'}
for e in DO:
    for v in '1234':
        f = f'{P}{e}-{v}.txt'; t = open(f).read()
        if 'admirers of the story' in t or 'petticoat' in t: continue
        a = re.search(r'Around them, further back|Behind them, small and', t).start(); b = t.index('Draw only adults', a); s = t[a:b].rstrip(); G, B = ('men', 'women') if v in MEN else ('women', 'men')
        parts = re.sub(r'^(Around|Behind) them, [^:]*: ', '', s).rstrip('.').split('; '); out = []
        for p in parts:
            if p.startswith('furry anthro'):
                m, _, w = p.partition(' and grown women'); out.append(m if G == 'men' or not w else 'grown women' + w)
            else: q = [x for x in re.split(r' and (?=\S.*\b(?:men|women)$)', p) if re.search(rf'\b{G}\b', x)]; out.append(q[0] if q else p)
        who = f"a crowd of {G} only" if v != '2' or e == 'e8202' else f"far below in the yard a few {G}, walking away from the fort with a white petticoat sticking out of a bag"
        do = '' if e == 'e8203' and v == '2' else DO[e]
        n = f"Around them, further back, {who}: " + '; '.join(out) + '.' + do + f" Nobody in the crowd is a {'woman' if G == 'men' else 'man'}. Both people in front have exactly two arms and two legs. "
        t = t[:a] + n + t[b:]
        if (e, v) == ('e8203', '4'): t = t.replace('The view: full figures, from the front.', 'The view: full figures, from the top of the steps, looking past the two mercs to the fence across the yard, where the crowd leans.')
        open(f, 'w').write(t); print(e, v, n[:420], '\n')

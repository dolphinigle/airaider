"""jobs.txt and homes.txt as data, for every script here."""
import os
X = os.path.dirname(os.path.abspath(__file__))
ZONE = dict(J='Northern Jarldom', T='Wolfkin Tribes', K='Western Kingdom', W='Elven Woods', D='Dragon Throne', E='Eastern Empire', H='Orc Horde', I='Southern Isles', B='Catfolk Bazaar')
SKILLS = ['Melee', 'Ranged', 'Magic', 'Spirit', 'Leadership', 'Negotiation', 'Intimidation', 'Roguery', 'Lore', 'Doctor', 'Alchemy', 'Athletics', 'Survival', 'Nature', 'Animal Handling', 'Cooking', 'Mining', 'Smithing', 'Crafting', 'Tailoring', 'Artistry']
def read(f, n):
    out, g = [], None
    for l in open(f'{X}/{f}'):
        l = l.strip()
        if not l or l[0] == '#': continue
        if l[0] == '=': g = l[2:]; continue
        p = [x.strip() for x in l.split('|')]; assert len(p) == n, l; out.append([g] + p)
    return out
JOBS = [dict(group=g, job=j, homes=h.split(', '), skills=s.split(', '), level=l) for g, j, h, s, l in read('jobs.txt', 4)]
HOMES = [dict(group=g, home=h, look=k, zones=''.join(ZONE) if z == '*' else z) for g, h, k, z in read('homes.txt', 3)]
CELL = {(s, b): [x for x in JOBS if s in x['skills'] and x['level'] in (b, 'both')] for s in SKILLS for b in ('low', 'high')}
IDLE = [x for x in JOBS if 'any' in x['skills']]

"""The Fae, the 36th faction, in Unknown's place (D-1103 points 2697, 2701, 2703): the same steps, briefs and model as the other 35.
  python3 -B fae.py sparks    one Opus reader tags which of the 726 ideas from other games (E-0652) suit the Fae -> fae-sparks.json (the others got their tags when the ideas were written; the Fae did not exist then)
  RUN=1 python3 -B faction.py all 1 fae       draft, reader, rows, reader
  python3 -B fae.py across    faction.py's reading across all factions, only the Fae change; then the last reading within the faction
Then splashes.py, sprites.py, arts.py as for the others (`fae.py across2|across3` keep the other factions as they are)."""
import collections, concurrent.futures as cf, glob, json, os, re, sys, faction as F
HERE, P, J = F.HERE, F.P, F.J
def sparks():
    Z = F.Z; d = F.D['fae']
    s = 'You sort enemy ideas from other games for airaider, a turn-based medieval-fantasy mercenary-company management game (a medieval-to-musket world).'
    u = f"OUR FACTION: FAE. {d['about']}\n\nTHE IDEAS:\n" + '\n'.join(f"{n}. {x['idea']}" for n, x in enumerate(Z)) + '\n\nWhich of these ideas would suit the Fae, as they stand or with the kind of creature changed: tricks, bargains, dances, music, masks, mirrors, dreams, gifts, stolen things, wings, moonlight, beauty with teeth, spiteful little folk, great lumbering ones? Name the 48 that suit them best, all different from each other. Reply with one line only: a JSON list of their numbers.'
    def go():
        r = json.loads(re.findall(r'\[[\d,\s]+\]', P.ask(s, u, effort='low', writes=False)[0])[-1]); r = [k for k in dict.fromkeys(r) if 0 <= k < len(Z)]; assert 36 <= len(r) <= 60, len(r); return r
    r = [Z[k]['idea'] for k in P.tries(go, 'fae sparks')]; F.save(r, 'fae-sparks.json'); print(len(r)); [print('-', x) for x in r]
ONLY = 'fae/'; _save = F.save
def save(o, f): _save(o, f.replace('notes/', 'notes/fae-', 1) if f.startswith('notes/') and 'across' in f else f)
def turn(r):
    """of a pair with one of the Fae in it, the Fae change; every other pair was judged before and stays"""
    o = []
    for z in r:
        if not str(z.get('id', '')).startswith(ONLY) and str(z.get('like', '')).startswith(ONLY): z = {**z, 'id': z['like'], 'like': z['id'], **({'instead': ''} if 'instead' in z else {})}
        if str(z.get('id', '')).startswith(ONLY): o.append(z)
    return o
def across(N='6'):
    F.save = save; F.across(N); A = turn(J(f'{HERE}/notes/fae-across.json')); G = {f'{i}/{x["id"]}': x['who'] for i in F.D for x in J(f'{HERE}/table/{i}.json')}; print(len(A), 'of the Fae', [(z['id'], z['like'], z['wrong']) for z in A])
    q = [{'id': z['id'].split('/')[1], 'wrong': f"too like an enemy of another faction ({z['like']}: {G.get(z['like'], '')}): {z['wrong']}", 'instead': z.get('instead', '')} for z in A]
    _save(F.mend('fae', J(f'{HERE}/table/fae.json'), q, F.KF, True, 'fae across-mend'), 'table/fae.json')
def again():
    """the last reading within the faction"""
    os.path.exists(f'{HERE}/notes/fae.done') and os.remove(f'{HERE}/notes/fae.done'); F.readrows('fae')
PIX = 'the locked description has the pixies among the main folk and the satyrs only beside them; too few pixies stand here'
def share():
    """five satyrs become pixies (16 pixies to 17 satyrs before), and two details"""
    q = [{'id': k, 'wrong': PIX, 'instead': 'a pixie of the same sex who fits this fighting role, unlike the other pixies'} for k in ('rogue-elite-b', 'thrower-elite-b', 'shooter-elite-a', 'animal-master-elite-b', 'balanced-fighter-elite-a')]
    q += [{'id': 'shooter-elite-b', 'wrong': 'goggles look modern; keep all the rest', 'instead': 'the same pixie with a small ball mask'}, {'id': 'animal-master-boss-b', 'wrong': 'no blood on the horn; keep all the rest', 'instead': 'the same lady, the unicorn with a long, sharp, shining horn'}]
    _save(F.mend('fae', J(f'{HERE}/table/fae.json'), q, F.KF, True, 'fae share-mend'), 'table/fae.json')
def across2(N='6'):
    import splashes as L; r0, m0 = L.readit, L.mend; F.save = save; L.readit = lambda *a: turn(r0(*a)); L.mend = lambda i, q, name: m0(i, q, name) if i == 'fae' else 0; L.across(int(N))
def rules2():
    import splashes as L; L.ALL = ['fae']; L.rules(1)
def across3(N='6'):
    import sprites as Z; r0, m0 = Z.reader, Z.mend; F.save = save; Z.LAST = ONLY; Z.reader = lambda *a: turn(r0(*a)); Z.mend = lambda i, q, name: m0(i, q, name) if i == 'fae' else 0; Z.across(int(N))
if __name__ == '__main__': globals()[sys.argv[1]](*sys.argv[2:])

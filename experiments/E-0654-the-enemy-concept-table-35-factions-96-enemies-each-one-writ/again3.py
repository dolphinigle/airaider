"""slimes, constructs, demons and devils written again (D-1103 point 2315): "yes fix slimes, slime people should be few not the majority. yes fix constructs to be obvious machines. some muscular clockwork men also good. yes demons should be cooler. muscular demon monsters good too. devils: sure. go ahead"; "do the usual variety checks etc tooa fter that. again if you need inspiration do check our research reuslt" (E-0652 ideas/)
  python3 -B again3.py write|read|across FACTION...   Rows already drawn stay."""
import collections, concurrent.futures as cf, glob, json, os, random, sys, faction as F, remake as K
if 'member' not in K.KEYS: K.KEYS = K.KEYS + ['member']
DRAWN = set(F.J(f'{F.HERE}/drawn.json')); E52 = glob.glob(F.HERE + '/../E-0652-*')[0]
def ideas(i):
    """what the survey of 1,694 enemies of seven games gave for this kind, in our own words"""
    o = [x['idea'] for x in F.J(f'{E52}/ideas/type-{i}.json') if isinstance(x, dict) and x.get('idea')]
    for f in sorted(glob.glob(E52 + '/ideas/spark-*.json')): o += [x['idea'] for x in F.J(f) if i in json.dumps(x).split('"from"')[0] + json.dumps({k: v for k, v in x.items() if k not in ('idea', 'from')})]
    o = list(dict.fromkeys(o)); random.Random(i).shuffle(o); return o
KIND = {
'slimes': '''SLIMES are slime. Nearly the whole faction is slimes and oozes ("member" "slimes and oozes", "sex" "monster"): living jelly, mud, tar, honey, quicksilver, glowing brine, in every size and bearing: blobs, towers, pools with a mouth, slimes in the outline of a beast, swarms joined into one, slimes that carry what they swallowed (weapons, bones, a door, a treasure) and fight with it. Often cute, often eerie, some of the great ones majestic; each an outline and a trick of its own. A good handful are "slime-ridden hosts": something hollow or fallen that a slime now wears and moves: armour, a carcass, a statue, a wagon.
SLIME PEOPLE ("slime-bodied people", "man" or "woman", "people" "slime") are few, about one in eight, hot and playful, and are slime all through: clear, dripping, the light shining through them, bubbles, a core and swallowed things floating inside, hair and feet running into the puddle; "look" says so first and never says skin.''',
'constructs': '''CONSTRUCTS are MACHINES, seen as machines at the first glance. "Clockwork machines" in every shape a mad artificer would build in a medieval-to-musket world: beasts, insects, walking cannons and siege engines, towers, wheels, spinning blades, birds, crabs, many-armed things, tall thin things, squat things, with plates, rivets, pistons, springs, gears, chains, bellows, furnaces, lenses and lamp eyes; cool and cold, now and then cute; most have no human shape ("monster"). "Animated armours and golems" are empty plate that walks and iron or stone built into a fighter.
Some are built like a person ("automaton"), and even these are plainly machines: the body of plates with black seams, ball joints, gears turning at the open waist or chest, a mask or a lamp in place of a face; "look" starts with that and never says skin, hair or handsome. Among them are great muscular clockwork men, their muscles beaten out of bronze and iron with pistons for tendons, and a few beautiful clockwork women. The few living artificers stay people.''',
'demons': '''DEMONS are the COOLEST monsters in the game: powerful, savage, terrible, each with an outline one remembers. More than half are true monsters ("sex" "monster"): great MUSCULAR DEMON BRUTES, towering horned and tusked, with the head of a beast or a skull, hooves, claws, too many arms or eyes, slabs of muscle, hide like cooled lava, fire in the chest; winged terrors; four-legged hell beasts; gaunt horrors of smoke, bone and flame; spiteful little fiends; and a few where one still sees the sinner, the priest or the horse that hell remade. Say the muscle and the size where it fits.
The rest are demon people: succubi and incubi, hot and nearly bare, noble demons, regal and proud, some of the brutes, half man and half beast, bare-chested and huge. These too have more than horns and a skin colour: wings, tail, hooves, claws, burning cracks, a crown of horns, eyes without whites. The few warlocks stay people.''',
'devils': '''DEVILS bargain. There are only about a dozen ARCHDEVILS, all bosses or nearly so, each a famous lord or lady of hell, charming, sinister, superbly dressed. Everyone else serves: PIT DEVILS, the largest part, plainly scary: gaolers, soldiers, torturers of hell, huge and muscular, barbed, chained, horned, many of them real monsters ("sex" "monster") with beast heads, wings, extra limbs, hide of iron or thorn; IMPS, small winged and long-tailed clerks, messengers and thieves, spiteful, now and then cute, plainly grown; hell's own beasts and living engines (count them as pit devils); and THE BOUND, a good many more than now: mortals of any people who signed and now must fight, with the contract visible on them: burning script crawling over the skin, a brand like a seal, chains of glowing ink, the parchment nailed to the armour or grown into the flesh, a clause closing on the throat. They are still themselves: a duellist, a widow, a general, a singer who wanted something.
"member" is "archdevils", "pit devils", "imps" or "the bound"; the bound have their own "people" (Western human, elf, orc, ...).'''}
def rest(i, R): return [x for x in R if f"{i}-{x['id']}" not in DRAWN]
def write(i):
    R = F.J(f'{F.HERE}/table/{i}.json'); b = f'notes/before2-{i}.json'
    if not os.path.exists(f'{F.HERE}/{b}'): F.save(R, b)
    G = rest(i, R); I = ideas(i); N = {}; print(i, len(G), 'rows,', len(I), 'ideas', flush=True)
    def part(p):
        return KIND[i] + '\nIDEAS from our survey of other games, to set you off; take what suits, change it, or leave it:\n' + '\n'.join('- ' + x for x in I[p::4][:22]) + '\nThe rest of the faction is written by others at the same time from this same brief, so go for the less obvious thing each time, and spread what you write over all the kinds named above in their proportions.'
    with cf.ThreadPoolExecutor(4) as e:
        for r in e.map(lambda p: half(i, R, p, G[p::4], part(p)), range(4)): N.update({x['id']: x for x in r})
    F.save([N.get(x['id'], x) for x in R], f'table/{i}.json'); print(i, 'saved', collections.Counter(x['member'] for x in N.values()), flush=True)
def half(i, R, p, h, kind):
    """remake.py's half with a brief of its own for each part"""
    import types; g = dict(K.half.__globals__); g['KIND'] = {i: kind}; return types.FunctionType(K.half.__code__, g)(i, R, f'part {p}', h)
def read(i):
    R = F.J(f'{F.HERE}/table/{i}.json'); keep = {x['id']: x for x in R if f"{i}-{x['id']}" in DRAWN}
    n = [q for q in F.reading(i, '\n'.join(map(F.full, R)), i + ' again-read') + F.smiles(i, R) if q.get('id') not in keep]; print(i, len(n), 'named', flush=True)
    O = {x['id']: x for x in F.mend(i, R, n, F.KF, True, i + ' again-mend')}; F.save([keep.get(x['id'], {**O[x['id']], 'member': O[x['id']].get('member', x['member'])}) for x in R], f'table/{i}.json')
def across(W):
    F.across('5'); A = [q for q in F.J(f'{F.HERE}/notes/across.json') if '/' in q['id'] and q['id'].split('/')[0] in W and q['id'].replace('/', '-') not in DRAWN]; print(len(A), 'of ours'); F.save(A, 'notes/across-again3.json')
    T = {f"{i}/{x['id']}": x['who'] for i in F.D for x in F.J(f'{F.HERE}/table/{i}.json')}
    def go(i):
        R = F.J(f'{F.HERE}/table/{i}.json'); n = [{'id': q['id'].split('/')[1], 'wrong': f"too like an enemy of another faction ({T.get(q['like'], '')}): {q['wrong']}", 'instead': q['instead']} for q in A if q['id'].startswith(i + '/')]
        if n: F.save(F.mend(i, R, n, F.KF, True, i + ' again-across'), f'table/{i}.json')
    with cf.ThreadPoolExecutor(4) as e: list(e.map(go, W))
if __name__ == '__main__':
    W = sys.argv[2:]
    if sys.argv[1] == 'across': across(W)
    else:
        with cf.ThreadPoolExecutor(2 if sys.argv[1] == 'write' else 4) as e: list(e.map({'write': write, 'read': read}[sys.argv[1]], W))

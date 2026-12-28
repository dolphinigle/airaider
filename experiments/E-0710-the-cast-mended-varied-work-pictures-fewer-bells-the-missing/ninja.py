"""The sleeveless ninja written again after the pilot (the designer: "the sleeveless ninja should be bara stoic guy like the classic gaiden"). Puts him into every file that holds him."""
import glob, json, os, re
ME = os.path.dirname(os.path.abspath(__file__)); os.chdir(ME); I = 'easterner-man/ranged-unorthodox-3'; S = I.split('/')[1]
exec(next(l for l in open('apply.py') if l.startswith('def dump')))
ROW = dict(archetypeFamily='stoic warrior', twist='A huge, silent Japanese ninja in a sleeveless black suit whose chain sickle ends a fight before anybody hears him.', personality='silent, disciplined, patient, unshakable', expression='a cold, level stare over the mask',
 face='a Japanese face with fair skin, a strong square jaw under the mask, a straight nose, heavy straight black brows and narrow steel-grey eyes; short spiky black hair swept back above an iron forehead guard, clean-shaven', body='bara',
 bodyText='a massive bara build, fair skin, very broad bare shoulders, thick veined arms, a huge chest and sculpted abs under the tight suit, powerful thighs', heightCm=184,
 clothes='a tight sleeveless night-black ninja suit of matt cotton, crossed at the chest and close over his huge chest and abs, his shoulders and upper arms bare, a black cloth mask drawn up over his nose and mouth, a plain iron forehead guard on a black band with two long tails, a dark crimson waist sash, long black bracers with steel plates to the elbow, fitted black trousers wrapped at the shins and split-toed boots',
 palette=[['night black', '#1c1e24'], ['dark crimson', '#8c1f2b'], ['blade steel', '#9aa5ae']])
SPL = dict(plan='Landing on a castle roof, chain whirling overhead', shape='kneel or crouch', pose='He lands in a deep crouch on the roof ridge, one huge bare arm whirling the chain overhead, the sickle held low in his other hand, calm and silent, his cold eyes on the viewer.', place='On a misty moonlit night, above the tiled roofs of an old Japanese castle.',
 out='a tight sleeveless black ninja suit, a black mask over his nose and mouth, a plain iron forehead guard with long black tails, a dark crimson waist sash, black steel-plated bracers, wrapped black trousers and split-toed boots', look='Japanese, fair skin, short spiky black hair swept back, heavy straight brows, narrow steel-grey eyes',
 faces=['a cold, level stare', 'brows eased, eyes quietly warm', 'brows drawn hard, eyes like blades', 'eyes wide, brows high'])
A = dict(who='Japanese man, huge bara build, short spiky black hair, iron forehead guard, black mask over nose and mouth, sleeveless black ninja suit, crimson sash, long chain sickle.',
 idle='He stands dead still, the chain wound round one fist, the sickle held low, staring at the viewer.', sad='He kneels on one knee, head bowed, the sickle laid on the ground before him.', leisure='He sets one more pebble on a tall balanced stack with two fingers, perfectly calm.', rest='He hangs upside down by his feet from a short wooden beam, arms folded, eyes closed.',
 talk='He holds two fingers upright before his mask, head tilted slightly, speaking low.', angry='He snaps the chain taut between both fists, brows drawn hard.', surprised='He staggers back, one forearm raised, his suit bursting open, eyes wide above the mask.', torn='the suit burst open from collar to navel, baring his huge chest, one trouser leg ripped along the thigh', celebrate='He raises the sickle straight up in one fist, chin high, eyes calm and proud.',
 a="He whirls the chain's iron weight overhead, sickle held low, facing a straw dummy in a red demon mask, cold-eyed.", b='He lunges and whips the chain straight out, the weight knocking the red mask off the dummy, unmoved.', other='', windup='He coils low to the left, whirling the chain weight high behind him, eyes narrowed.', attack='He hurls the chain weight far to the right, body stretched out behind his throwing arm.')
C = dict(idle='dead still, chain wound round his fist', sad='kneels, head bowed, sickle laid down', leisure='balances one more pebble on a tall stack', rest='hangs upside down from a beam, arms folded', talk='two fingers raised before his mask, speaking low', angry='snaps the chain taut between his fists', surprised='staggers back, suit burst open across his chest', celebrate='raises the sickle straight up, silent')
B = dict(a=A['a'], b=A['b'])
def put(f, new, sub=None):
    raw = open(f).read(); d = json.loads(raw); n = 0
    for k, x in (d.items() if isinstance(d, dict) else [(x.get('id'), x) for x in d]):
        if k not in ((I, S) if 'easterner-man' in f else (I,)): continue
        n += 1
        if sub: x['concept'].update({k: v for k, v in C.items() if k in x['concept']}); x['art'].update(A)
        elif isinstance(x, dict): x.update({k: v for k, v in new.items() if k in x or k == 'plan'})
    if n: assert n == 1, (f, n); dump(d, f, raw); print(f[-70:])
for f in glob.glob('rows/*.json') + glob.glob('../E-0564-*/tables/easterner-man/rows/*.json'): put(f, ROW)
for f in glob.glob('splash/*.json') + glob.glob('../E-0620-*/easterner-man-merc/batches/*.json'): put(f, SPL)
for f in glob.glob('lines/*.json'): put(f, {k: v for k, v in A.items() if k not in 'ab'})
for f in glob.glob('concept/*.json'): put(f, C)
for f in glob.glob('bigwork/work/*.json') : put(f, B)
for f in glob.glob('poses/*.json'): put(f, {'rest': A['rest']})
put('../' + os.path.basename(glob.glob('../E-0646-*')[0]) + '/table/easterner-man.json', None, True)
f = glob.glob('../E-0646-*/mended.json')[0]; raw = open(f).read(); d = json.loads(raw); d['art'][I].update(A); d['concept'][I].update({k: v for k, v in C.items() if k in d['concept'][I]}); dump(d, f, raw); print('mended')

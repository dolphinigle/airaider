"""The lists of the sound system, version 2 (after two reviews): every word, what it covers, and what it needs recorded.  python3 lists.py -> the count"""
import lists1 as O
M = O.MATERIAL
HARD = 'metal,hollow metal,loose metal,coins,wood,stone,clay,glass,ice,bone,shell'.split(',')          # breaks or crashes down
LOOSE = 'loose metal,coins,wood,leaves,earth,glass,bone,leather,cloth,rope,paper,liquid,slime,fire,spirit'.split(',')   # rattles, rustles, sloshes
START = {k: v for k, v in O.START.items() if k != 'instrument'} | {'strings': 'a lute, harp or fiddle is played at them', 'horn': 'a horn or trumpet', 'drum': 'a drum', 'bell': 'a bell or gong'}
BLOW = {k: v for k, v in O.BLOW.items()} | {'punch': 'a bare or gloved fist, palm, elbow, knee or foot', 'thump': 'something soft and heavy hits: a sack, a shoulder, a whole body', 'swarm': 'many small things hit: shards, thorns, needles, cards', 'insects': 'bees, wasps, flies, beetles all over them', 'smash': 'something hard hits: hammer, club, staff, stone, pot, ram, horned head'}
VOICED = 'smash slap thump lash wrap burst swarm'.split()      # only these let the weapon's own material be heard; an edge or a point has it in the blow
SHAPE = {  # the five hits every element has, and the blows that share each (point 3920)
'quick': 'cut chop claw bite slap punch ring', 'piercing': 'stab swarm insects', 'big': 'smash thump burst erupt', 'snapping': 'lash wrap', 'long': 'sear wave splash touch'}
AIR = ['whistle', 'whirr', 'tumble', 'flutter', 'fizz', 'rush']      # in the air; 'element' = the element's own hold; '' = nothing
FLIES = {  # every flying thing of particles.md: how it starts (as a rule), in the air, the blow it lands with
'arrow': ('bow', 'whistle', 'stab'), 'bolt': ('crossbow', 'whistle', 'stab'), 'bullet': ('gun', '', 'stab'), 'knife': ('throw', 'whirr', 'stab'), 'star': ('throw', 'whirr', 'stab'), 'axe': ('throw', 'whirr', 'chop'), 'spear': ('throw', 'whistle', 'stab'), 'disc': ('throw', 'whirr', 'cut'), 'stone': ('throw', 'tumble', 'smash'), 'card': ('throw', 'flutter', 'cut'),
'bottle': ('throw', 'tumble', 'burst'), 'bomb': ('throw', 'fizz', 'burst'), 'net': ('throw', 'flutter', 'wrap'), 'thing': ('throw', 'tumble', 'smash'),
'ball': ('gather', 'element', 'burst'), 'shards': ('gather', 'rush', 'swarm'), 'beam': ('gather', '', 'sear'), 'stream': ('spray', '', 'sear'), 'lightning': ('gather', '', 'burst'), 'wave': ('gather', 'rush', 'wave'), 'ring': ('shout', 'rush', 'ring'), 'splash': ('throw', '', 'splash'), 'cloud': ('gather', 'element', 'wave'), 'whip': ('gather', '', 'lash'), 'hand': ('gather', '', 'wrap'),
'creature': ('rush', '', 'bite'), 'pillar': ('gather', '', 'erupt'), 'spikes': ('stamp', '', 'erupt'), 'mark': ('gather', '', 'touch')}
ELEMENT = {e: ['cast', 'hold', 'linger', *SHAPE] for e in 'fire frost lightning dark spirit'.split()} | {'plain magic': ['cast', 'hold', 'quick', 'big', 'long'], 'bleeding': ['linger'], 'poison': ['hit', 'linger']}
GAIT = {'plain feet': 'shoes, boots, bare feet, paws: the ground alone', 'metal feet': 'plate boots, iron legs', 'hooves': 'hooves', 'claws': 'claws, bone feet, many hard legs ticking', 'stomps': 'huge or very heavy', 'drags': 'slithers, a dragged leg, tail or chain', 'squelches': 'wet, slimy', 'wheels': 'wheels, a rolling thing', 'wings': 'flies', 'floats': 'no sound at all'}
CRY = 'brute imp undead ghost demon beast dog cat horse small-animal bird reptile dragon insect frog sea-creature plant slime bones stone machine'.split()   # and man, woman: the recorded voices
A = lambda how, hint, **v: dict(how=how, hint=hint, variants=v)      # variants: name = the materials that take it; the first also takes every other
ACT = {
'hammer': A('stroke', 'strike with a hammer, nail', metal='metal,hollow metal,loose metal,coins', wood='*', stone='stone,clay,ice,bone'),
'chop': A('stroke', 'axe, cleaver', wood='*', meat='flesh,food,slime', brittle='bone,ice,stone,shell'),
'chisel': A('stroke', 'pickaxe, chisel, chipping', stone='*', ice='ice,glass', earth='earth', wood='wood'),
'saw': A('back and forth', 'saw, file', wood='*', metal='metal,hollow metal,loose metal', bone='bone,stone,ice'),
'slice': A('stroke', 'cut with a knife', soft='*', hard='wood,bone,wax,leather', cloth='cloth,paper,rope,leaves'),
'carve': A('stroke', 'shave, whittle, plane', wood='*'),
'snip': A('stroke', 'scissors, shears, clippers', cloth='*', leaves='leaves'),
'scrape': A('back and forth', 'scrape, scratch, sharpen a blade', stone='*', metal='metal,hollow metal,loose metal', soft='wood,leather,shell,flesh,paper'),
'scrub': A('back and forth', 'scrub, brush, sweep, wipe, polish', wet='*', dry='earth,leaves,wood,cloth,flesh,paper'),
'grind': A('while it lasts', 'mill, mortar, millstone', stone='*'),
'crank': A('while it lasts', 'crank, winch, ratchet, gears', metal='*', wood='wood,rope'),
'dig': A('stroke', 'spade, shovel, claws in soil', earth='*', gravel='stone,coins,ice'),
'pour': A('while it lasts', 'pour a liquid, sand, grain', water='*', grain='earth,leaves,food', thick='slime,flesh', coins='coins,loose metal,glass'),
'stir': A('back and forth', 'stir, whisk, mix', liquid='*', dry='earth,leaves,coins'),
'splash': A('stroke', 'splash, wash, dip, wade, fall into water', water='*'),
'squeeze': A('back and forth', 'press, knead, wring, squelch', wet='*', dry='leather,cloth,wood,paper'),
'tap': A('stroke', 'knock or tap lightly', wood='*', metal='metal,hollow metal,loose metal,coins', glass='glass,clay,ice', soft='flesh,leather,cloth,paper,shell'),
'thump': A('stroke', 'put or throw something heavy down, stamp, pound', wood='*', metal='metal,hollow metal,loose metal', stone='stone,clay,ice', soft='earth,cloth,flesh,leather,slime,food'),
'slam': A('once', 'a door, lid, fist on a table', wood='*', metal='metal,hollow metal'),
'drag': A('while it lasts', 'drag, push, slide, roll', wood='*', stone='stone,ice,clay', metal='metal,hollow metal,loose metal', soft='cloth,leather,leaves,earth,rope,flesh'),
'strain': A('once', 'creak and groan under a load, pull hard', wood='*', metal='metal,hollow metal,loose metal', rope='rope,leather,cloth'),
'rattle': A('stroke', 'shake, jingle, clink together', metal='*', glass='glass,clay', wood='wood,bone,shell,stone', coins='coins'),
'tear': A('once', 'rip, pull off, pluck, unpick', cloth='*', plant='leaves,rope,wood', wet='flesh,slime,food'),
'break': A('once', 'crack, shatter, splinter', wood='*', glass='glass,clay,ice', stone='stone,earth', metal='metal,hollow metal,loose metal', bone='bone,shell'),
'topple': A('once', 'it falls over, a heap collapses', wood='*', stone='stone,earth,clay,ice', metal='metal,hollow metal,loose metal,coins'),
'drop': A('once', 'something falls to the floor and clatters', wood='*', metal='metal,hollow metal,loose metal,coins', soft='cloth,leather,paper,flesh,food,rope'),
'open': A('once', 'a lid, hinge, gate, drawer', wood='*', metal='metal,hollow metal', stone='stone'),
'click': A('once', 'a lock, lockpick, latch, clasp, small mechanism', metal='*'),
'tie': A('once', 'a rope or knot pulled tight, bandage, wrap', rope='*', cloth='cloth,paper,leaves'),
'rustle': A('back and forth', 'fold, shake out, dress, turn pages, cards', cloth='*', paper='paper', leaves='leaves', leather='leather'),
'sew': A('back and forth', 'needle and thread, weave, spin', thread='*'),
'write': A('back and forth', 'pen, chalk, brush', pen='*', chalk='stone,earth,wood'),
'press a seal': A('once', 'seal, stamp, print', seal='*'),
'cook': A('while it lasts', 'sizzle, fry, roast', pan='*'), 'fizz': A('once', 'something dissolves, fizzes up, acid eats into it', acid='*'),
'light': A('once', 'light a fire, a flame leaps up', flame='*'), 'blow out': A('once', 'a puff, bellows, a hiss of steam, air rushes', air='*'), 'quench': A('once', 'hot meets wet', hiss='*'),
'eat': A('while it lasts', 'bite, chew, crunch', soft='*', crunch='bone,leaves,shell,wood,earth'), 'drink': A('while it lasts', 'sip, gulp, slurp', gulp='*'),
'snore': A('while it lasts', 'snore, breathe asleep', man='*', woman='', beast=''), 'yawn': A('once', 'yawn, stretch', man='*', woman=''), 'sing': A('while it lasts', 'sing, hum, chant, pray aloud', man='*', woman=''), 'sob': A('while it lasts', 'cry, sniffle', man='*', woman=''),
'whistle': A('once', 'lips or a whistle', lips='*'), 'clap': A('stroke', 'clap, slap hands, snap fingers', hands='*'), 'kiss': A('once', 'kiss, lick, nuzzle, stroke fur', soft='*'),
'strings': A('while it lasts', 'lute, harp, fiddle', plucked='*', bowed=''), 'pipe': A('while it lasts', 'flute, pipes', flute='*'), 'horn': A('once', 'horn, trumpet, conch', horn='*'), 'drum': A('stroke', 'drum, tambourine', drum='*', tambourine='loose metal,coins'), 'bell': A('stroke', 'bell, gong, chime', small='*', great='metal,hollow metal'),
'swing': A('stroke', 'a weapon or tool swished through the air', swish='*'), 'spar': A('stroke', 'weapons clash', metal='*', wood='wood,bone'), 'shoot': A('stroke', 'bow, crossbow', bow='*'), 'bang': A('once', 'gun, cannon, firework, explosion', shot='*', great='stone,fire,earth'), 'whip': A('stroke', 'whip, rope crack', crack='*'),
'throw': A('stroke', 'throw, catch, juggle', catch='*'), 'jump': A('once', 'jump, land, dance, stumble', land='*'), 'work magic': A('while it lasts', 'a spell, charm, glowing thing', spell='*'), 'bless': A('once', 'holy light, healing', light='*'),
'animal': A('once', 'an animal answers; name it as the material, from the Animals', ambience=''),
**{k: A('once', v, voice='') for k, v in {'laugh': 'laugh, giggle', 'growl': 'angry noise, shout, threat', 'cheer': 'whoop, cheer, roar in triumph', 'gasp': 'gasp, yelp, groan, sigh', 'talk': 'talk, murmur, whisper'}.items()}}      # the person's own recorded voice: nothing to record here
VOICE = 'laugh growl cheer gasp talk'.split(); BYPERSON = 'snore yawn sing sob strings'.split()   # the variant comes from who does it, or from the word
AMBIENCE = {g: [x for x in v if x not in ('candle or lamp hiss',)] for g, v in O.AMBIENCE.items()}; AMBIENCE['Air'] = AMBIENCE['Air'] + ['deep rumble']; AMBIENCE['Animals'] = [x for x in AMBIENCE['Animals'] if x != 'butterflies or moths']
GROUND = O.GROUND
HAND = {'weather, with rain dripping from a roof, snow sliding off, puddles': 15, 'what a hit does: critical, blocked, missed, resisted, weak, thrown back, boss falls, shield breaks': 10, 'abilities, enemy traits and battle items (61, most share)': 30, 'conditions of a quest: blood moon, dread fog, good and bad omens': 5, 'under the fort and outside its walls': 8, 'falling bodies: light, normal, heavy': 3}
def variant(act, mat):
    v = ACT[act]['variants']; return next((k for k, m in v.items() if mat and mat in m.split(',')), next(iter(v)))
def count():
    n = {'starts': len(START), 'in the air': len(AIR), 'blows': len(BLOW), 'materials struck': len(M), 'materials breaking': len(HARD), 'materials stirring': len(LOOSE), 'elements': sum(map(len, ELEMENT.values())), 'steps: grounds and gaits': len(GROUND) + len(GAIT) - 2, 'cries (each: shout, hurt)': len(CRY) * 2,
     'acts': sum(len(v['variants']) for k, v in ACT.items() if k not in VOICE + ['animal']), 'ambience': sum(map(len, AMBIENCE.values())), 'by hand': sum(HAND.values())}; return n, sum(n.values())
if __name__ == '__main__':
    n, t = count(); print(n, t); print({'M': len(M), 'START': len(START), 'BLOW': len(BLOW), 'ACT': len(ACT), 'AMB': n['ambience'], 'CRY': len(CRY)})
    B = [b for v in SHAPE.values() for b in v.split()]; assert sorted(B) == sorted(BLOW), set(B) ^ set(BLOW)
    for s, a, b in FLIES.values(): assert s in START and b in BLOW and a in AIR + ['', 'element'], (s, a, b)
    for k, v in ACT.items():
        for m in ','.join(v['variants'].values()).split(','): assert m in ('*', '', 'wax') or m in M, (k, m)

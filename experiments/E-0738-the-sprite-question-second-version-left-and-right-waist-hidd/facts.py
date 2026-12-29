"""What the pose table already says, read by code alone (no AI): facts(id) -> the things a person holds with their shape, how the attack is done, and for each picture which thing shows, who else is there, shut eyes.
python3 -B facts.py   holds it against what Haiku saw in the pictures (30 people read twice, 19 fighters)"""
import json, re, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); P = json.load(open(HERE + '/raw/people.json'))
SHAPES = [ # first match in the text wins; longer names before their parts
 ('launcher', r'crossbows?|longbows?|\bbows?\b|muskets?|pistols?|rifles?|\bguns?|blunderbuss|cannon|mortar|arquebus|slings?hot|\bsling\b|blowpipe|flintlock'),
 ('shield', r'shields?|buckler|discus|sun disc|light discs?'),
 ('thrown', r'throwing (stars?|kni\w+|spears?|axes?|hatchets?|clubs?|rings?|harpoons?)|darts?|javelins?|bombs?|shuriken|harpoons?|dice|cards?|snowballs?|hailstones'),
 ('flexible', r'whips?|chains?|flails?|lasso|\bnet\b|ropes?|ribbons?|\bcords?\b|straps?|silks?|belt\b|strands?'),
 ('point', r'spears?|lances?|pikes?|tridents?|(war|hay|pitch) ?forks?|rapiers?|needles?|quills?|awl|glaive tip|corkscrew'),
 ('blade', r'swords?|sabres?|sabers?|kni(fe|ves)|daggers?|machetes?|cleavers?|scythes?|sickles?|greatblade|flamberge|scissors|shears|\bsaws?\b|\bblades?\b|razor'),
 ('haft', r'\baxes?|hatchets?|hammers?|maces?|clubs?|mauls?|\bpicks?\b|pickaxe|mallets?|halberds?|glaives?|poleaxe|bardiche|broom|shovel|spade|\bhoe\b|rake|paddle|\boar\b|rudder|\bbat\b|baton|gavel|wrench|cudgel|\bpoles?\b|staff|crook|cane|brush|beaters?|drumsticks?|\bpan\b|rolling pin|ruler'),
 ('focus', r'wands?|\borbs?|sceptre|censer|crystals?|holy symbol|relic|talisman|\bbell\b|\bball\b|sphere|bones'),
 ('vessel', r'bottles?|jugs?|\bpots?\b|teapot|cups?|ladles?|lanterns?|horns?\b|flutes?|kettles?|bowls?|flasks?|buckets?|goblets?|chalice|\bjars?\b|mugs?|gourds?|tureen|watering can|basin|censer|pipe\b'),
 ('flat', r'books?|ledger|trays?|baskets?|boards?|cloths?|tongs|scrolls?|maps?|\bfans?\b|lutes?|drums?|scales?|purse|mirror|mask|hymnal|letters?|bandages?|spoons?|sack|parchment|cushion|quilt|tray'),
 ('natural', r'claws?|jaws|fangs|\bpaws?\b|breath|spit'), ('unarmed', r'bare (hands?|fists?|open)|no weapon|fists?|kicks?|gauntlets?|palms?|feet')]
HOW = [('shoot', r'\bshoots?|fires (the|her|his|a)|loosed?|looses|bolts flying|squeezes the trigger'), ('breathe', r'spit(s|ting)|breath(es|ing)|roaring (ice|fire|flame)|blowing'), ('throw', r'hurl(s|ing) (the|a|her|his|both|four|three|two|spears?)(?! (whole|entire|body))|flings? (?!(him|her)self|both arms|his arm|her arm)|flinging|pitches|slings?|slinging|leaving (her|his) (fingers|hand|mitten)|tosses|lobs|bowls the|just (thrown|leaving)'),
 ('lash', r'whips?\b|whipping|crack(s|ing) (the|her|his|out)|lash(es|ing)|snap(s|ping) .* (out|taut)|yanks'), ('claw', r'claws?|rak(es|ing)'), ('bite', r'jaws|bit(es|ing)'), ('push', r'(rams?|ramming|shov\w+|bash\w*|slams?) .{0,30}(shield|discs?)|shield .{0,20}(forward|bash)'), ('thrust', r'thrust\w*|stab\w*|jabs?|jabbing|lunges? .{0,30}(point|tip) first|driv(es|ing) the (spear|sword|point)|prods?|pokes?'),
 ('strike', r'punch\w*|kicks?|uppercut|headbutt|knee|elbow|palms?|fists?|hips?|shoulder|belly|heel|stomp\w*|horns|slaps'), ('slam', r'slams?|smash\w*|crash\w*|hammers|chops?|brings .{0,40}down|pounds'), ('swing', r'sw(ings?|inging|ung)|sweep\w*|slash\w*|slic\w*|carves?|cleaves?|swats?|cut\b|wallop\w*|scythes|flicks?|heaves?|whirls?|slashes')]
FIRST = lambda rows, t: min(((m.start(), k, m.group(0)) for k, r in rows if (m := re.search(r, t, re.I))), default=(0, None, ''))
def shapes(t):
    out, at = [], []
    for k, r in SHAPES:
        for m in re.finditer(r, t, re.I):
            if not any(a <= m.start() < b for a, b in at): at.append((m.start(), m.end())); out.append((m.start(), k, m.group(0)))
    return [(k, w) for _, k, w in sorted(out)]
def facts(i):
    p = P[i]; a = p['art']; kit = shapes(p['kit']); T = {k: a.get({'work': 'a', 'work-b': 'b'}.get(k, k)) or '' for k in ('idle', 'sad', 'leisure', 'rest', 'surprised', 'angry', 'talk', 'celebrate', 'work', 'work-b', 'windup', 'attack')}
    return {'kit': kit, 'how': FIRST(HOW, T['attack'])[1], 'things': {k: shapes(t) for k, t in T.items()}, 'shut': [k for k, t in T.items() if re.search(r'eyes (\w+ )?(shut|closed|squeezed)|asleep|dozing|sleep', t, re.I)], 'pours': [k for k, t in T.items() if re.search(r'\bpour|\btip(s|ping) .{0,30}(out|over)|dripping|streaming', t, re.I)], 'text': T}
if __name__ == '__main__':
    from read import *; from weapons import W as WHO; hit = {}
    def tally(k, ok, note=''): h = hit.setdefault(k, [0, 0, []]); h[0] += ok; h[1] += 1; ok or h[2].append(note)
    for u, tag in [(x, '-w') for x in WHO.values()] + [(x, '') for x in PILOT]:
        F_ = facts(u.replace('--', '/', 1))
        for n in ('windup', 'attack', 'idle', 'work', 'work-b'):
            k = 0 if n == 'idle' else 1 if n[:4] == 'work' else 2; f = f'{RAW}/{u}-{k}{tag}.json'
            if not os.path.exists(f): continue
            c = next((c for c in json.load(open(f))['answer']['cells'] if c['cell'] == n), None) or {}; I = [i for i in c.get('items') or [] if i.get('shape')]
            if tag and n == 'attack': tally('how', c.get('attack') == F_['how'], f"{u}: table {F_['how']}, picture {c.get('attack')} | {F_['text']['attack'][:80]}")
            if I: S_ = {s for s, _ in F_['things'].get(n, []) + F_['kit']}; tally('main shape ' + ('fight' if n in ('windup', 'attack') else 'calm'), I[0]['shape'] in S_, f"{u} {n}: picture {I[0]['shape']}, table {F_['things'].get(n)} kit {F_['kit']}")
            if n in ('idle', 'work', 'work-b'): e = c.get('eyes') or []; shut = bool(e) and all(len(z) == 3 for z in e); e and tally('shut eyes', shut == (n in F_['shut']), f'{u} {n}: picture {"shut" if shut else "open"} | {F_["text"][n][:90]}')
            if n[:4] == 'work': tally('pours', bool(c.get('stream')) == (n in F_['pours']), f'{u} {n}: picture {c.get("stream") and c["stream"].get("what")} | {F_["text"][n][:90]}'); tally('others', bool(c.get('others')) == bool(P[u.replace('--', '/', 1)]['art'].get('other')), f'{u} {n}: {[o.get("what") for o in c.get("others") or []]} | {F_["text"][n][:110]}')
    for k, (a, b, L) in hit.items(): print(f'== {k}: {a} of {b}'); [print('    ', x[:250]) for x in L[:9]]

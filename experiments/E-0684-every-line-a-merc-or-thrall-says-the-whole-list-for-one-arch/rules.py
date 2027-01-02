"""What code can see wrong in one spoken line, and lines too like each other. bad(line, key, voice) -> why, or None. Used by write.py as the lines come in and by checks.py on all of them."""
import re, collections, threading
import lines as L
W = lambda t: re.findall(r"[a-z{}]+(?:'[a-z]+)?", t.lower().replace('’', "'"))
words = lambda t: len(re.sub(r"\.\.\.", ' ', re.sub(r"\b(?![iIaA]\b)([a-zA-Z])\.\.\.(?=\1)", '', t)).split())  # "I...climb" is two words, "m...maybe" one
ENTRY = {v: ' '.join([e['who'], e['talks'], *e['lines'].values()]).lower() for v, e in L.VOICES.items()}
LOW = {v: min(3, min(words(x) for x in e['lines'].values())) for v, e in L.VOICES.items()}  # a voice whose own samples are shorter may be shorter
GAME = re.compile(r"\b(quests?|mercs?|morale|prestige|tiers?|levels?|levelled|leveled|xp|hp|stats?|npcs?|buffs?|debuffs?|cooldown|respawn|the player|curios?|loot ?box|bonus|recruits? card|the game)\b", re.I)
SPELL = re.compile(r"\b(\w*(?:colou?r(?<!colour)|honor(?!ar)|armor|harbor|neighbor|favor|humor|rumor|labor(?!at|er|io)|behavior|flavor)\w*|gray|center|theater|mom(?:my|s)?|realiz\w*|recogniz\w*|apologiz\w*|organiz\w*|traveling|traveled|jewelry|pajamas|plow|gotten|mustache|defense|offense|cozy|ax|y'all|gonna|wanna|okay\?ok|fall comes)\b", re.I)
PRON = re.compile(r"\b(he|him|his|himself|she|her|hers|herself|he's|she's|he'd|she'd|he'll|she'll)\b", re.I)
ANTE = re.compile(r"\b(mother|father|mum|dad|grandmother|grandfather|gran|granny|grandma|grandpa|aunt|uncle|sister|brother|son|daughter|wife|husband|king|queen|lord|lady|prince|princess|duke|duchess|baker|miller|innkeeper|man|woman|boy|girl|neighbour|goddess|god|cat|dog|mare|horse|goat|cow|hen|bull|jarl|empress|farmer|trader|widow|baron|nan|nana|papa|mama|teacher|sergeant|captain|pedlar|priest|nurse|cousin|tortoise|a friend)\b", re.I)
SEXED = re.compile(r"\b(husband|wife|bride|groom|bridegroom|boyfriend|girlfriend|sister|brother|bro|sis|son|daughter|mother|father|aunt|uncle|niece|nephew|lad|lass|boy|girl|man|woman|gentleman|gentlewoman|sir|madam|mister|missus|king|queen|prince|princess|lord|lady|handsome fellow)\b", re.I)
CROWD = re.compile(r"(?:^|[,.!?] ?|\b(?:you|my|our|right|come on|on|well done|all) )(boys|girls|lads|lasses|ladies|gentlemen|gents|guys|fellas|men|sisters|brothers|brethren)(?=[,.!?]|$)|\b(?:our|these|the) (boys|girls|lads|lasses|men)\b", re.I)  # the squad spoken to; "girls at the market" are somebody else
SELF = re.compile(r"\b(i'm|i am|i was|as|like) an? (?:\w+ ){0,2}(man|woman|girl|boy|lady|gentleman|lad|lass|wife|husband|mother|father)\b|\b(this|a) (old )?(girl|lady|gentleman) (needs|has|likes|knows|can)\b", re.I)
FIG = re.compile(r"\b(rope|cold|wind|frost|silence|night|snow|winter|air|hunger|steel|sword|blade|arrow)s? (that )?(bites?|howls?|whispers?|sings?|screams?|stings?|groans?)\b|\bkicked the bucket\b|\bcalling my name\b", re.I)
TITLES = r"(my lord|my lady|milord|milady|ma'am|madam|captain|commander|boss|sir|chief|guv|mistress)"
ADDRESS = re.compile(rf"(?:^|[,.!?] ?){TITLES}(?=[,.!?]|$)|\b(?:the boss|called me (?:sir|madam))\b", re.I)  # said TO the leader; "my old captain" is somebody else
GEAR = re.compile(r"\b(chains?|chained|unchain\w*|untie|collars?|leash\w*|shackles?|shackled|manacles?|cuffs?|cuffed|irons|fetters|gag|gagged|hobble\w*)\b", re.I)
FREE = re.compile(r"\b(let me (?:go|out)(?: home| free)?(?=[.!?,]|$)|set me free|free me|release me|buy my freedom|my (?:pay|wages?)|a raise|pay me|i(?:'m| am) paid|run away with me|earn my freedom|when i'm free)\b", re.I)
BODY = re.compile(r"\bmy (?:left |right |poor |good |bad )?(arm|leg|knee|shoulder|ribs?|hand|foot|head|back|ankle|wrist|thumb|toes?|fingers?|nose|jaw|eye|hip|elbow|ear|chest|side|tooth|teeth|tail)\b", re.I)
HURT = {'year/I am Most Hurt | They were wounded the most', 'orders/Put to bed hurt | A bed in the Infirmary', 'after/I got hurt', "home/I'm hurt", 'home/Torv is hurt', 'week/Came home hurt', 'week/Healed', "after/An enemy's perfect hit", 'week/A week in bed'}
TWO = {f'{g}/{t}' for g in L.M for t in L.M[g][1] if '{n}' in L.M[g][1][t]}  # the moments about {n}
OTHERS = re.compile(r'recruit|captive|joined|left us|sent somebody|was sold|escaped|became a thrall|My family|taught|stranger|Somebody|Two |wedding', re.I)
KIDS = re.compile(r"\b(little ones|(?:my|you|such|good|these|all|well done|careful|dear|come on|hush|now|along),? (?:\w+ )?(?:children|kids|child)|(?:my|our) (?:babies|baby)|(?:the|poor) child|the (?:new )?(?:lad|lass|girl|boy)|laddie|lassie)\b", re.I)
KIN = re.compile(r"\b(?:my|your|our|many|old|big|great-) ?(?:\w+ )?(?:mother|father|sister|brother|aunt|uncle|son|daughter|niece|nephew)s?\b|\bhusband,? (?:and|or|-and-|wife).{0,6}|\bwife,? husband\b", re.I)  # the speaker's own, or anybody's: nobody present is given a sex
WRONGSEX = dict(man=r'\b(woman|girl|lady|lass|wife|mother)\b', woman=r'\b(man|boy|gentleman|lad|husband|father)\b')
WAIL = re.compile(r"\b(u?wa+h+|boo ?hoo+|huhu+|sob(?:s|bed|bing)?|weep\w*|wept|bawl\w*|blub\w*|sniff\w*|sniv\w*|hank(?:y|ies)|tears|teary|tearful|cry|crying|crybaby|cries|cried|wail\w*)\b", re.I)
FRIGHT = re.compile(r"^(foes|boss|after)/|^orders/Put to bed|^out/(A nightmare|Somebody will|The fort is attacked|The enemies are very tough|A strange time)|^lands/(Caves|Ruins|A holy|Another|A strong)|^home/(A good quest|We won, but|It failed|We turned|The boss|I'm hurt|I nearly|Torv nearly|Torv is hurt)|^week/(Came home hurt|A week in bed)")  # where the crybaby may cry, or own up to it (point 3888)
ROAD = re.compile(r"\b(?:the|this|that|your|a|an|these|those) (?:\w+ )?(chest|lock|box|door|gate|bridge|cage|trap|treasure|altar|tree|rock|stone|statue|dog|cat|horse|bear|bird|teeth|claws|paws?|beast|creature|animal|critter|sword|knife|axe|weapon|rope|wound|bandit|robber|thief|prisoner|ghost|guard)s?\b|\b(?:unlock|locked|caged)\b", re.I)  # what stands in the road is never named
CHECKED = re.compile(r"\b(?:this|that|these|those|the) (?:\w+ )?(chest|lock|box|door|gate|bridge|cage|treasure|altar|tree|statue|dog|cat|horse|bear|bird|beast|creature|animal|critter|bandit|robber|thief|prisoner|ghost|guard|trader)s?\b", re.I)  # at a curio by skill: one check for hundreds of them
YEAR = re.compile(r"\b(?:my|our|your|the) (?:very )?(?:first|second|third) year\b|\bfirst year\b|\b(?:sixteen|twelve|fifty) weeks\b", re.I)
WHICH = re.compile(r"\b(friends?|friendship|family|kin|cousins?|brothers?|sisters?|siblings?|husband|wife|spouse|married|marry|wedding|sweetheart|lovers?|in love|my own blood|(?:my|the) love of)\b", re.I)  # best friend, family or love: a line that says which is wrong for the others
GUESS = re.compile(r"\b(farm\w*|baker\w*|cottage|by the sea|seaside|fishing|vineyard|orchard|tavern|shepherd|sheep|innkeep\w*)\b", re.I)  # the paper tells it, another one each time
def bad(t, k, v):
    g = k.split('/', 1)[0]; me = L.sex(k); k = L.base(k); n = words(t); e = ENTRY[v]; th = L.thrall(v); own = g == 'own'
    if n > 14 or len(t) > 92 or n < LOW[v]: return 'length'
    if re.search(r'[\d<>*_`\\[\]|#"“”()]', re.sub(r'\*(sniff|hic|yawn|cough|sob)s?\*', '', t)): return 'marks or digits'
    if re.search(r'\{(?!n\})|(?<!\{)n\}', t) or 'Torv' in t: return 'slot'
    if ('{n}' in t) != (k in TWO): return 'no {n}' if k in TWO else 'stray {n}'
    if (x := GAME.search(t)) and x[0].lower() not in e: return 'game word'
    if SPELL.search(t): return 'spelling'
    if (x := PRON.search(t)) and not ANTE.search(t) and (g in ('foes', 'boss', 'envoy', 'road', 'check') or k in TWO or OTHERS.search(k) or not re.search(r"\b(?:an?|my|our|one)(?: [a-z']+){1,3}", t[:x.start()], re.I)): return 'he or she'  # "my old master... he" is the speaker's own past
    if k in TWO and (PRON.search(t) and not re.search(r'\bmy (mother|father|sister|brother|gran\w*|mum|dad|aunt|uncle)\b', t) or SEXED.search(KIN.sub('', t))): return '{n} given a sex'
    if g == 'boss' and SEXED.search(re.sub(r'\b(kings?|queens?|jarls?)\b', '', KIN.sub('', t))): return 'leader given a sex'
    if g == 'road' and (x := ROAD.search(t)) and not re.search(r'\b(?:no|like|than) (?:\w+ )?$', t[:x.start()]): return 'names what is there'
    if g == 'check' and (x := CHECKED.search(t)): return 'names what is there'
    if g in ('envoy', 'road', 'check') and (x := next((m for m in SEXED.finditer(SELF.sub('', KIN.sub('', t))) if m[0].lower() in ('sir', 'madam', 'lord', 'mister', 'missus') or m[0].lower() not in e), None)): return f'{g} given a sex'
    if not own and (x := CROWD.search(KIN.sub('', t))) and (x[1] or x[2]).lower() not in e: return 'crowd given a sex'
    if (x := SELF.search(t)) and re.search(WRONGSEX[me], x[0], re.I): return 'speaker given the other sex'
    if re.search(rf"\b(?:your|a) (?:big|older|little|old) {'sister' if me == 'man' else 'brother'}(?:'s)? (?:is|has|will|loves|wants|needs|says|here)\b|\bas an? (?:{WRONGSEX[me][3:-3]})\b", t, re.I): return 'speaker given the other sex'
    if re.search(r",? children(?=[.!?,])|(?:^|, )child(?=[.!?,])", t, re.I) or (x := KIDS.search(t)) and x[0].lower() not in e and not (g in ('foes', 'boss') and x[0].lower() == 'little ones'): return 'a grown person as a child, or given a sex'
    if FIG.search(t): return 'figure of speech'
    if re.search(r"\b(?:two|three|four|five|six|seven|eight|nine|ten) (?:\w+ )?(?:brothers|sisters|aunts|uncles)\b|\bonly child\b", t, re.I): return 'counts the family'
    if re.search(r"\bmy (?:freckles|beard|tail|wings|horns)\b|got freckles", t, re.I): return 'looks not known'
    if re.search(r"\bmy (?:\w+ )?(?:wife|husband|sons?|daughters?|children|kids|twins|babies)\b|\bi bore\b|\bmy \w+ (?:marriage|wedding)\b", t, re.I) and '{n}' not in t and not any(x in e for x in ('my wife', 'my husband', 'my son', 'my daughter')): return 'own family not known'
    if (x := ADDRESS.search(t)) and x[0].lower().strip(' ,.!?') not in e and g != 'boss': return 'address'
    if th and GEAR.search(t): return 'gear on a thrall'
    if th and FREE.search(t): return 'thrall asks'
    if k in HURT and BODY.search(re.sub(r'(?:hold|held|holding|squeeze|take) my hand', '', t, flags=re.I)): return 'names the wound'
    if k.startswith('after/Somebody is down') and re.search(r"\byour (?:left |right |poor )?(arm|leg|knee|shoulder|ribs?|head|back|chest|side|belly)\b", t, re.I): return 'names the wound'
    if v == 'crybaby' and WAIL.search(t) and not FRIGHT.search(k): return 'cries at nothing frightening'
    if k.startswith('retire/') and 'closest to me' in k and WHICH.search(t): return 'which tie is not known'
    if k.startswith('retire/') and GUESS.search(t): return 'guesses the new home or job'
    if g == 'year' and YEAR.search(t): return 'the first year, or not'
    if t in L.SAMPLES or t in L.VOICES[v]['lines'].values(): return 'a sample'
FILL = set("ara fufu sweetie master hmph um uh oh ah well hehe haha ha the a an and is it's its it that's that i i'm to of so but".split())
def grams(t, n=3): w = [x for x in W(t) if x not in ('ara', 'fufu', 'sweetie', 'master', 'hmph', 'um', 'oh', 'ah', 'well')]; return {tuple(w[i:i + n]) for i in range(len(w) - n + 1)} or {tuple(w)}
EMPTY = set("that this with have your from what they them their will just been were more some about like when then than here there very much only good never always would could should come came back know want into over must need make made take said look that's it's don't can't i'll i'm i've you're we're they're think going again still being where which even also down does doesn't didn't isn't won't well got get see one now too not who how why did was are you for all out had has".split())
stems = lambda t: {w[:5] for w in W(t) if len(w) > 3 and w not in EMPTY and w != '{n}'}
class Near:  # every line kept so far; add() refuses one too like another
    def __init__(s): s.at = collections.defaultdict(list); s.all = []; s.full = collections.defaultdict(set); s.here = collections.defaultdict(list); s.lock = threading.Lock()
    def like(s, t, k, v):
        g = grams(t); f = ' '.join(W(t)); short = len(W(t)) < 4; k = L.base(k); mine = stems(t)
        for tt, st in s.here[v, k]:  # the same moment in the same voice, the other gender's set too: no thought twice
            if f == ' '.join(W(tt)) or not short and len(mine & st) >= max(2, .5 * min(len(mine), len(st))): return (v, k, tt)
        if short: return next((x for x in s.full.get(f, ()) if x[0] == v and (x[1] == k or LOW[v] == 3) or x[1] == k), None)  # a very short line may come back in a voice of few words, at another moment
        if f in s.full: return next(iter(s.full[f]))
        c = collections.Counter(j for x in g for j in s.at.get(x, ()))
        for j, m in c.most_common(3):
            h, vv, kk, tt = s.all[j]
            if m >= max(2, (.5 if vv == v else .6) * min(len(g), h) ) and m >= .4 * max(len(g), h): return (vv, kk, tt)
    def add(s, t, k, v, force=False):
        with s.lock:
            if not force and (x := s.like(t, k, v)): return x
            g = grams(t); i = len(s.all); s.all.append((len(g), v, k, t)); s.full[' '.join(W(t))].add((v, L.base(k), t)); s.here[v, L.base(k)].append((t, stems(t)))
            for x in g: s.at[x].append(i)

STOP = set("the a an and or but of to in on at for with from by is are was were be been am do does did have has had i i'm i've i'll i'd you you're your we we're we've we'll us our my me it it's its he she they them their this that that's these those not no don't didn't can't won't if so as all just now then there here what who when how why up out one get got go going still even more most like than will would could can should into about over some any every ever never too very much many only again back know think say said see let's let make made new come came oh ah well anyone anything something".split())
def st(w): w = re.sub(r"'s$|'$", '', w); return re.sub(r'(?<=\w{3})(ing|ed|es|s)$', '', w)
STOP |= {st(w) for w in STOP}
TRADE = dict(alchemy="mix mixed mixture drop drops powder bottle flask smell smells bubble bubbles fizz fizzing bang boil pour stir cork recipe explode", **{'animal-handling': "animal animals feed calm gentle slow slowly soft softly voice whistle bite bites nose hay treat kick pat stroke"}, artistry="sing song songs tune dance play note notes verse paint brush audience applause clap bow stage act perform", athletics="lift push pull heave climb jump run strong strength muscle muscles sweat breath back arms legs heavy", cooking="cook salt pepper taste smell stir pot pan spoon burn burnt burned boil recipe kitchen soup eat hungry flavour heat", crafting="nail nails hammer wood saw plank rope knot glue measure build built mend fix joint screw peg", doctor="bandage bandages stitch stitches pulse fever medicine heal healed wound hurt hurts patient breathe blood bone", intimidation="stare look glare growl scare scared frighten frightened fear shout step face blink voice boo", leadership="order orders listen lead leader follow voice calm command obey stand together", lore="book books read page pages wrote written word words chapter letters old remember history legend library scroll", magic="spell spells magic word words cast sparks spark glow fingers wand tingle", melee="hit hits hitting blow punch swing swung strike fist fists fight strong hard harder knock", mining="dig digging pick rock stone dust crack cracks tap earth shovel tunnel prop hammer", nature="root roots leaf leaves soil seed seeds grow grows growing water plant plants rain spring thorn green prune", negotiation="price prices deal bargain offer pay cost coin coins gold agree handshake haggle talk", ranged="aim shot shoot throw far distance wind eye eyes still target miss missed hit", roguery="lock locks fingers pick quick quiet sneak lie lied trick cheat look click pocket charm nobody", smithing="hammer hot iron metal bend bent file heat strike anvil steel rivet hinge", spirit="pray prayer prayers spirit spirits bless blessing holy listen answer gods god candle", survival="track tracks snare fire knot rope wind trail wild wood smoke rain hunt", tailoring="needle thread stitch stitches sew sewn cloth cut scissors knot seam button pin tear mend")
MARCH = "march move moving off come along hurry quick quickly keep up everybody everyone all lot forward follow lively step stay close near together boots feet walk walking legs start started going ready"
COUNTRY = dict(desert="desert sand sands dune dunes sun hot heat water waterskin waterskins dry thirst thirsty", forest="forest wood woods tree trees shade root roots leaf leaves moss bird birds pine oak branch branches", hills="hill hills slope slopes up down climb top sheep", jungle="jungle hot wet leaf leaves creeper creepers vine vines insect insects bug bugs monkey monkeys green", marsh="marsh bog swamp mud muddy reed reeds wet frog frogs midge midges sink", mountains="mountain mountains peak peaks climb steep rock rocks cliff top high air down drop", plains="plain plains grass flat wind sky hide", riverlands="river rivers riverlands water stream streams bridge bridges ford fords bank banks wet swim boat cross", savanna="savanna grass tall dry hot heat sun lion lions herd herds", taiga="taiga pine pines snow cold wolf wolves tree trees", tundra="tundra snow ice icy cold frozen freeze frost wind", volcanic="volcanic lava ash ashes smoke hot ground fire rock burn", wasteland="wasteland waste dead grey nothing grow grows growing battlefield wall walls ruins dust", waterside="shore beach water wave waves sea sand gull gulls boat boats salt wet")
class Jokes:
    """the same idea in many voices at one moment: two uncommon words together, or the same first four words, by how many voices; full() at CAP voices, worn() is told to the writer from TELL voices"""
    CAP, TELL = 8, 4
    WORD, WTELL = 24, 7  # at an envoy one uncommon word alone counts too (wrestling with every orc, flowers for every elf): 990 lines answer the same nine people
    PLAIN = {st(w) for w in "you'll you'd look off down yes help job tell keep back need want mean little good better first last way thing people please thank thanks people's work today tonight tomorrow while once until before after sure right leave stay stand find bring call ask promise word listen hear speak talk talking friend friends nobody everybody somebody nice kind really always own old long big small time day name".split()}
    LAND = {st(w) for w in "elf elves tree trees northerner north jarl trader cat sell buy bargain pay gold scholar book books read teacher castle court wolf wolves hunt hunter howl sea sail sailor captain orc shout roar hit strong quiet watch".split()} | {st(w) for w in "letter letters write wrote miss missed gone fort home gate goodbye bye welcome luck retire retired retirement".split()} | {st(w) for w in "year years spring winter autumn summer paper picture frame number title read best next work fight fought hit hurt learn learned learnt new lend lent hire hired bandage bandages stuck".split()}; LCAP = 60  # a land's own words are its colour, not an idea: up to 45 voices
    cap = lambda s, b, p: (50 if b.startswith('road/A thing') else 40) if p[0] == 'word' and b.startswith('road') else s.LCAP if p[0] == 'word' and p[1] in s.LAND else max(s.WORD, 999 if b.startswith('leave/at') else 80 if b.startswith(('leave', 'building')) else 12 * L.need(*b.split('/', 1)) if b.startswith('check') else 0) if p[0] == 'word' else 5 if b.startswith('envoy') and s.CAP < 9 else s.CAP * 2 if b.split('/')[0] in L.M and b.split('/')[0] != 'own' and L.need(*b.split('/', 1)) > 9 else s.CAP
    def __init__(s): s.by = collections.defaultdict(lambda: collections.defaultdict(dict)); s.own = {}; s.lock = threading.Lock()
    def pairs(s, t, k):
        b = L.base(k)
        if b not in s.own: s.own[b] = {st(w) for w in W(b + ' ' + L.M[b.split('/')[0]][1].get(b.split('/', 1)[1], '') if b.split('/')[0] in L.M else b)}
        if b.startswith('year'): s.own[b] |= {st(w) for w in 'lend lent hire hired pay paid stranger strangers bandage bandages hit hits hitting fall fell fight fighting through stuck door lock teach taught harder bad poor poorer richer next time doing finish give away'.split()}  # the year's own matter, not an idea
        if b.startswith('check/'): s.own[b] |= {st(w) for w in W(L.M['check'][1][b.split('/', 1)[1].rsplit('/', 1)[0] + '/likely']) + TRADE[b.split('/')[1]].split() + 'try tried trying work worked works wrong went chance easy hard done'.split()}  # the skill's own words
        if b.startswith('leave/'): s.own[b] |= {st(w) for w in (COUNTRY[b[11:]] if b.startswith('leave/land/') else '').split()} | {st(w) for w in MARCH.split()}  # the land's own words and the order to go: in every line, so no idea
        if b.startswith('road'): s.own[b] |= {st(w) for w in 'hello good day morning evening wait watch whatever walk walked'.split()}  # how anybody greets or steps up: no idea of its own
        ws = sorted({st(w) for w in W(t)} - STOP - s.own[b] - {'', '{n}'}); w = [x.split("'")[0] for x in W(t)][:4]
        return b, [(x, y) for i, x in enumerate(ws) for y in ws[i + 1:]] + ([('opens', ' '.join(w))] if len(w) == 4 else []) + ([('word', x) for x in ws if x not in s.PLAIN] if b.startswith(('envoy', 'retire', 'year', 'road', 'check', 'leave', 'building')) else [])
    def add(s, t, k, v):
        b, ps = s.pairs(t, k)
        with s.lock:
            for p in ps: s.by[b][p].setdefault(v, t)
    def full(s, t, k, v):
        b, ps = s.pairs(t, k)
        with s.lock: return next((p for p in ps if len(s.by[b][p]) >= s.cap(b, p) and v not in s.by[b][p]), None)
    def worn(s, k, v, n=5):
        out, had = [], set(); envoy = k.startswith(('envoy', 'retire', 'year', 'road', 'check', 'leave', 'building')); n = (14 if k.startswith(('envoy', 'road')) else 8) if envoy else n
        with s.lock:
            for p, vs in sorted(s.by[L.base(k)].items(), key=lambda x: -len(x[1])):
                if len(vs) < (3 if envoy else s.TELL) or len(out) == n: break
                if had & set(p) or p[0] == 'word' and len(vs) < s.WTELL: continue
                had |= set(p) - {'opens', 'word'}; out.append(min(vs.values(), key=len))
        return out

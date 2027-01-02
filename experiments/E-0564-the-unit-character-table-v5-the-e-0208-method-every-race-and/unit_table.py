"""E-0564 Stage 3: one full race and gender table, text only (D-1103 pts 1749, 1757, 1758). The AI makes it; code only counts. TABLE = e.g. wolfkin-man.
  python3 unit_table.py draft TABLE        -> tables/TABLE/draft-merc.txt, draft-thrall.txt  (one Opus medium call each: a line a look, the whole table planned side by side; then one fix call on the code's report)
  python3 unit_table.py review TABLE       -> the side by side read of the draft by Opus -> tune.json, then tune
  python3 unit_table.py finish TABLE       -> write-out, outfits read (mend.json, mend), recolour, check; every step skips what is done
  python3 unit_table.py tune TABLE         -> tune.json {id: what to change}: chosen draft lines made new, before the write-out
  python3 unit_table.py write TABLE [KEY.. | all] [LANES] -> tables/TABLE/rows/<group>.json  (one Opus medium call a group, from its draft lines, seeing the whole draft; skips what is written)
  python3 unit_table.py audit TABLE        -> audit.json: the same guy or outfit again (Opus low reads, Opus medium rewrites the lesser one)
  python3 unit_table.py redo TABLE ID..    -> chosen looks made new as other people, beside the finished rows (draft, code report, one fix, write-out)
  python3 unit_table.py mend TABLE         -> mend.json {id: what it repeats}: new outfits for the same people
  python3 unit_table.py marks TABLE        -> bold scars and marks on a finished table (pt 1772)
  python3 unit_table.py recolour TABLE     -> fixes schemes under 35 apart (one Opus medium call)
  python3 unit_table.py pics TABLE ID..    -> tables/TABLE/pics/  (pose, place, faces and the prompts for a few chosen rows)
  python3 unit_table.py plain TABLE ID..   -> the descriptions made plain (pt 1761)
  python3 unit_table.py lean TABLE FOLDER ID.. -> tables/TABLE/FOLDER/prompts/  (the lean picture prompts, pts 1764-1768)
  python3 unit_table.py hair TABLE         -> a women's table: who is cropped, shaved or has a mohawk (check runs it too)
  python3 unit_table.py check TABLE        -> counts against the guide
DRY=FILE before any command writes the next prompt to FILE and stops, with no call made. Women: every prompt goes through fem() (unit-art section 3, "Women").
The slots are E-0563 build.py jobs() (a plain list, no dealing), a fighting style at 4 looks (pt 1758)."""
import csv, glob, importlib.util, json, os, re, sys, time, concurrent.futures as cf
from collections import Counter, defaultdict
for m in ('pilot', 'pilot2'): sys.modules.pop(m, None)
H0 = os.path.dirname(os.path.abspath(__file__)); _p = list(sys.path); sys.path[:] = [p for p in sys.path if os.path.abspath(p or '.') != H0]  # E-0563 imports E-0562's own pilot.py
_s = importlib.util.spec_from_file_location('b563', glob.glob(H0 + '/../E-0563-*')[0] + '/build.py'); B = importlib.util.module_from_spec(_s); _s.loader.exec_module(B)
for m in ('pilot', 'pilot2'): sys.modules.pop(m, None)
sys.path[:] = [H0] + _p
import pilot as P
from pilot import HERE, ROOT, X, WORLD, MIX, Q, WHAT, counts, dist, say, section, tries
RAW = lambda t: f'\x01{t}\x02'  # text fem() leaves as it is: the rules page, the men's tables
FEM = {'he': 'she', 'him': 'her', 'his': 'her', 'himself': 'herself', 'man': 'woman', 'men': 'women', 'guy': 'woman'}
def fem(t):
    """a prompt written for men, for a women's table"""
    if GEN == 'woman':
        for a, b in ((', bulge, ', ', '), ('bulge, ', ''), (' "lowerGarment" only with a large bulge: the lower garment\'s words exactly as they stand in "clothes".', ''), ('one is a stoic warrior, one a golden himbo, one a bad boy', 'one is a stoic warrior, one an ojou-sama, one a delinquent')): t = t.replace(a, b)
        t = re.sub(r'(\x01.*?\x02)|\b(he|him|his|himself|man|men|guy)\b', lambda m: m.group(1) or (FEM[m.group(2).lower()].capitalize() if m.group(2)[0].isupper() else FEM[m.group(2)]), t, flags=re.S | re.I)
    return re.sub('[\x01\x02]', '', t)
class Dry(BaseException): pass
def ask(sysm, msg, effort):
    sysm, msg = fem(sysm), fem(msg)
    if os.environ.get('DRY'): open(os.environ['DRY'], 'w').write('SYSTEM\n' + sysm + '\n\nUSER\n' + msg); raise Dry
    return P.ask(sysm, msg, effort=effort, writes=False)  # characters, never events: the event guide guard of E-0553 llm.py does not apply
KEEP = {('wolfkin-man', 'melee-natural-or-beast'): 'the designer likes him, keep this very person, outfit and colours: ' + json.dumps(next(x for x in json.load(open(HERE + '/pilot/table.json')) if x['id'] == 'wolfkin-man-natural-weapons'), ensure_ascii=False),
        ('wolfkin-man', 'thrall-mining'): 'the designer: "wolfkin fallen tollmaster coal hauler is great". Keep this person, his look, clothes and restraints (the collar sits snug, not hanging low), as a heavy quiet grudge (Resentful): ' + json.dumps({k: v for k, v in next(x for x in json.load(open(glob.glob(X + 'E-0562-*/rows2/wolfkin-man-thrall-mining.json')[0]))['rows'] if 'tollmaster' in x['name']).items() if k in ('name', 'twist', 'personality', 'face', 'bodyText', 'heightCm', 'clothes', 'kit', 'palette', 'before', 'keepsake', 'restraint')}, ensure_ascii=False)}
ADDED = {('westerner-man', 'blood'): 2, ('catkin-man', 'blood'): 1, ('dragonkin-man', 'blood'): 1, ('wolfkin-man', 'two-handed-heavy'): 2, ('elf-man', 'throwing'): 1, ('dragonkin-man', 'two-handed-heavy'): 1, ('dragonkin-man', 'survival'): 1, ('dragonkin-man', 'thrall-melee'): 1, ('dragonkin-man', 'unarmed'): 2, ('dragonkin-man', 'intimidation'): 1, ('dragonkin-man', 'firearm'): 1, ('dragonkin-man', 'crossbow'): 1, ('dragonkin-man', 'single-weapon'): 1, ('dragonkin-man', 'dual-wield'): 1, ('dragonkin-man', 'polearm'): 1, ('dragonkin-man', 'weapon-and-shield'): 2, ('dragonkin-man', 'dark'): 1, ('dragonkin-man', 'negotiation'): 1, ('dragonkin-man', 'thrall-leadership'): 1, ('dragonkin-man', 'thrall-intimidation'): 1, ('dragonkin-man', 'thrall-magic'): 1, ('dragonkin-man', 'thrall-mining'): 1, ('dragonkin-man', 'thrall-survival'): 1, ('dragonkin-man', 'smithing'): 1, ('wolfkin-man', 'athletics'): 1, ('westerner-man', 'leadership'): 2, ('southerner-man', 'survival'): 1, ('easterner-man', 'alchemy'): 1, ('elf-woman', 'magic-unorthodox'): 1, ('dragonkin-woman', 'holy'): 1, ('northerner-woman', 'blood'): 1, ('southerner-woman', 'doctor'): 2, ('westerner-woman', 'firearm'): 1, ('catkin-man', 'thrall-cooking'): -1, ('catkin-man', 'thrall-melee'): -1, ('catkin-woman', 'thrall-athletics'): -1, ('catkin-woman', 'thrall-magic'): -1, ('dragonkin-man', 'thrall-animal-handling'): -1, ('dragonkin-man', 'thrall-cooking'): -1, ('dragonkin-woman', 'thrall-ranged'): -1, ('easterner-man', 'thrall-athletics'): -1, ('easterner-man', 'thrall-magic'): -1, ('easterner-woman', 'thrall-nature'): -1, ('easterner-woman', 'thrall-spirit'): -1, ('elf-man', 'thrall-artistry'): -1, ('elf-man', 'thrall-lore'): -1, ('elf-woman', 'thrall-spirit'): -1, ('elf-woman', 'thrall-tailoring'): -1, ('northerner-man', 'thrall-magic'): -1, ('northerner-man', 'thrall-tailoring'): -1, ('northerner-woman', 'thrall-magic'): -1, ('northerner-woman', 'thrall-mining'): -1, ('orc-man', 'thrall-animal-handling'): -1, ('orc-man', 'thrall-spirit'): -1, ('orc-woman', 'thrall-animal-handling'): -1, ('orc-woman', 'thrall-cooking'): -1, ('southerner-man', 'thrall-leadership'): -1, ('southerner-man', 'thrall-ranged'): -1, ('southerner-woman', 'thrall-crafting'): -1, ('southerner-woman', 'thrall-survival'): -1, ('westerner-man', 'thrall-intimidation'): -1, ('westerner-man', 'thrall-mining'): -1, ('westerner-woman', 'thrall-athletics'): -1, ('wolfkin-man', 'thrall-artistry'): -1, ('wolfkin-man', 'thrall-crafting'): -1, ('wolfkin-woman', 'thrall-intimidation'): -1, ('wolfkin-woman', 'thrall-survival'): -1, ('catkin-man', 'animal-companion'): 1, ('catkin-man', 'athletics'): 1, ('catkin-man', 'dark'): 1, ('catkin-man', 'doctor'): 1, ('catkin-man', 'fae'): 1, ('catkin-man', 'fire'): 1, ('catkin-man', 'leadership'): 1, ('catkin-man', 'magic-unorthodox'): 1, ('catkin-man', 'melee-natural-or-beast'): 1, ('catkin-man', 'spirit-nature'): 1, ('catkin-man', 'throwing'): 1, ('catkin-man', 'two-handed-graceful'): 1, ('catkin-man', 'weapon-and-shield'): 1, ('catkin-woman', 'animal-companion'): 1, ('catkin-woman', 'blood'): 1, ('catkin-woman', 'crossbow'): 1, ('catkin-woman', 'doctor'): 1, ('catkin-woman', 'faith'): 1, ('catkin-woman', 'fire'): 1, ('catkin-woman', 'holy'): 1, ('catkin-woman', 'leadership'): 1, ('dragonkin-man', 'draconic'): 1, ('dragonkin-man', 'elemental'): 1, ('dragonkin-man', 'holy'): 1, ('dragonkin-man', 'leadership'): 1, ('dragonkin-man', 'lightning'): 1, ('dragonkin-man', 'mining'): 1, ('dragonkin-man', 'nature'): 1, ('dragonkin-man', 'spirit-unorthodox'): 1, ('dragonkin-man', 'throwing'): 1, ('dragonkin-man', 'two-handed-graceful'): 1, ('dragonkin-woman', 'animal-companion'): 1, ('dragonkin-woman', 'faith'): 1, ('dragonkin-woman', 'nature'): 1, ('dragonkin-woman', 'spirit-nature'): 1, ('dragonkin-woman', 'weapon-and-shield'): 1, ('easterner-man', 'animal-handling'): 1, ('easterner-man', 'blood'): 1, ('easterner-man', 'draconic'): 1, ('easterner-man', 'holy'): 1, ('easterner-man', 'leadership'): 1, ('easterner-man', 'lightning'): 1, ('easterner-man', 'magic-unorthodox'): 1, ('easterner-man', 'nature'): 1, ('easterner-man', 'polearm'): 1, ('easterner-man', 'ranged-unorthodox'): 1, ('easterner-man', 'roguery'): 1, ('easterner-man', 'single-weapon'): 1, ('easterner-man', 'spirit-nature'): 1, ('easterner-man', 'unarmed'): 1, ('easterner-man', 'weapon-and-shield'): 1, ('easterner-woman', 'animal-handling'): 1, ('easterner-woman', 'athletics'): 1, ('easterner-woman', 'elemental'): 1, ('easterner-woman', 'fae'): 1, ('easterner-woman', 'faith'): 1, ('easterner-woman', 'holy'): 1, ('easterner-woman', 'leadership'): 1, ('easterner-woman', 'lightning'): 1, ('easterner-woman', 'melee-natural-or-beast'): 1, ('easterner-woman', 'ranged-unorthodox'): 1, ('easterner-woman', 'roguery'): 1, ('easterner-woman', 'smithing'): 1, ('easterner-woman', 'spirit-nature'): 1, ('easterner-woman', 'spirit-unorthodox'): 1, ('elf-man', 'animal-handling'): 1, ('elf-man', 'athletics'): 1, ('elf-man', 'blood'): 1, ('elf-man', 'crossbow'): 1, ('elf-man', 'doctor'): 1, ('elf-man', 'dual-wield'): 1, ('elf-man', 'elemental'): 1, ('elf-man', 'faith'): 1, ('elf-man', 'holy'): 1, ('elf-man', 'leadership'): 1, ('elf-man', 'lightning'): 1, ('elf-man', 'ranged-unorthodox'): 1, ('elf-man', 'smithing'): 1, ('elf-man', 'spirit-nature'): 1, ('elf-man', 'survival'): 1, ('elf-man', 'tailoring'): 1, ('elf-man', 'two-handed-graceful'): 1, ('elf-man', 'unarmed'): 1, ('elf-woman', 'artistry'): 1, ('elf-woman', 'athletics'): 1, ('elf-woman', 'bow'): 2, ('elf-woman', 'doctor'): 1, ('elf-woman', 'elemental'): 1, ('elf-woman', 'fae'): 1, ('elf-woman', 'faith'): 1, ('elf-woman', 'fire'): 1, ('elf-woman', 'frost'): 1, ('elf-woman', 'survival'): 1, ('elf-woman', 'throwing'): 1, ('northerner-man', 'animal-companion'): 1, ('northerner-man', 'animal-handling'): 1, ('northerner-man', 'crossbow'): 1, ('northerner-man', 'dark'): 1, ('northerner-man', 'doctor'): 1, ('northerner-man', 'elemental'): 1, ('northerner-man', 'faith'): 1, ('northerner-man', 'holy'): 1, ('northerner-man', 'leadership'): 1, ('northerner-man', 'lightning'): 1, ('northerner-man', 'magic-unorthodox'): 1, ('northerner-man', 'roguery'): 1, ('northerner-man', 'single-weapon'): 1, ('northerner-man', 'weapon-and-shield'): 1, ('northerner-woman', 'elemental'): 1, ('northerner-woman', 'faith'): 1, ('northerner-woman', 'holy'): 1, ('northerner-woman', 'lightning'): 1, ('northerner-woman', 'roguery'): 1, ('northerner-woman', 'weapon-and-shield'): 1, ('orc-man', 'blood'): 1, ('orc-man', 'dark'): 1, ('orc-man', 'fire'): 1, ('orc-man', 'leadership'): 1, ('orc-man', 'lightning'): 1, ('orc-man', 'nature'): 1, ('orc-man', 'negotiation'): 1, ('orc-man', 'polearm'): 1, ('orc-man', 'roguery'): 1, ('orc-man', 'single-weapon'): 1, ('orc-man', 'survival'): 1, ('orc-man', 'throwing'): 1, ('orc-man', 'two-handed-graceful'): 1, ('orc-man', 'unarmed'): 1, ('orc-woman', 'athletics'): 1, ('orc-woman', 'blood'): 1, ('orc-woman', 'cooking'): 1, ('orc-woman', 'elemental'): 1, ('orc-woman', 'faith'): 1, ('orc-woman', 'fire'): 1, ('orc-woman', 'holy'): 1, ('orc-woman', 'lightning'): 1, ('orc-woman', 'lore'): 1, ('orc-woman', 'magic-unorthodox'): 1, ('orc-woman', 'polearm'): 1, ('orc-woman', 'ranged-unorthodox'): 1, ('orc-woman', 'spirit-nature'): 1, ('orc-woman', 'throwing'): 1, ('orc-woman', 'unarmed'): 1, ('southerner-man', 'cooking'): 1, ('southerner-man', 'crafting'): 1, ('southerner-man', 'crossbow'): 1, ('southerner-man', 'dark'): 1, ('southerner-man', 'doctor'): 1, ('southerner-man', 'draconic'): 1, ('southerner-man', 'dual-wield'): 1, ('southerner-man', 'elemental'): 1, ('southerner-man', 'faith'): 1, ('southerner-man', 'fire'): 1, ('southerner-man', 'holy'): 1, ('southerner-man', 'lightning'): 1, ('southerner-man', 'lore'): 1, ('southerner-man', 'magic-unorthodox'): 1, ('southerner-man', 'melee-natural-or-beast'): 1, ('southerner-man', 'melee-unorthodox'): 1, ('southerner-man', 'nature'): 1, ('southerner-man', 'polearm'): 1, ('southerner-man', 'ranged-unorthodox'): 1, ('southerner-man', 'spirit-nature'): 1, ('southerner-man', 'two-handed-heavy'): 2, ('southerner-woman', 'artistry'): 2, ('southerner-woman', 'faith'): 1, ('southerner-woman', 'holy'): 1, ('southerner-woman', 'magic-unorthodox'): 1, ('southerner-woman', 'melee-natural-or-beast'): 1, ('southerner-woman', 'nature'): 1, ('southerner-woman', 'ranged-unorthodox'): 1, ('southerner-woman', 'roguery'): 2, ('southerner-woman', 'throwing'): 1, ('southerner-woman', 'unarmed'): 1, ('southerner-woman', 'weapon-and-shield'): 1, ('westerner-man', 'animal-companion'): 1, ('westerner-man', 'athletics'): 1, ('westerner-man', 'crossbow'): 1, ('westerner-man', 'draconic'): 1, ('westerner-man', 'elemental'): 1, ('westerner-man', 'fae'): 1, ('westerner-man', 'frost'): 1, ('westerner-man', 'holy'): 1, ('westerner-man', 'magic-unorthodox'): 1, ('westerner-man', 'nature'): 1, ('westerner-man', 'polearm'): 1, ('westerner-man', 'ranged-unorthodox'): 1, ('westerner-man', 'spirit-nature'): 1, ('westerner-man', 'spirit-unorthodox'): 1, ('westerner-man', 'throwing'): 1, ('westerner-man', 'two-handed-graceful'): 1, ('westerner-man', 'unarmed'): 1, ('westerner-woman', 'animal-companion'): 1, ('westerner-woman', 'animal-handling'): 1, ('westerner-woman', 'crossbow'): 1, ('westerner-woman', 'dark'): 1, ('westerner-woman', 'doctor'): 1, ('westerner-woman', 'draconic'): 1, ('westerner-woman', 'elemental'): 1, ('westerner-woman', 'frost'): 1, ('westerner-woman', 'leadership'): 1, ('westerner-woman', 'lightning'): 1, ('westerner-woman', 'magic-unorthodox'): 1, ('westerner-woman', 'melee-natural-or-beast'): 1, ('westerner-woman', 'polearm'): 1, ('westerner-woman', 'single-weapon'): 1, ('westerner-woman', 'spirit-nature'): 1, ('westerner-woman', 'survival'): 1, ('westerner-woman', 'two-handed-heavy'): 1, ('westerner-woman', 'unarmed'): 1, ('westerner-woman', 'weapon-and-shield'): 1, ('wolfkin-man', 'blood'): 1, ('wolfkin-man', 'bow'): 1, ('wolfkin-man', 'doctor'): 1, ('wolfkin-man', 'draconic'): 1, ('wolfkin-man', 'elemental'): 1, ('wolfkin-man', 'faith'): 1, ('wolfkin-man', 'firearm'): 1, ('wolfkin-man', 'holy'): 1, ('wolfkin-man', 'leadership'): 1, ('wolfkin-man', 'lore'): 1, ('wolfkin-man', 'magic-unorthodox'): 1, ('wolfkin-man', 'melee-unorthodox'): 1, ('wolfkin-man', 'nature'): 1, ('wolfkin-man', 'negotiation'): 1, ('wolfkin-man', 'polearm'): 1, ('wolfkin-man', 'ranged-unorthodox'): 1, ('wolfkin-man', 'roguery'): 1, ('wolfkin-woman', 'athletics'): 1, ('wolfkin-woman', 'bow'): 1, ('wolfkin-woman', 'crafting'): 1, ('wolfkin-woman', 'elemental'): 1, ('wolfkin-woman', 'fae'): 1, ('wolfkin-woman', 'faith'): 1, ('wolfkin-woman', 'fire'): 1, ('wolfkin-woman', 'frost'): 1, ('wolfkin-woman', 'melee-unorthodox'): 1, ('wolfkin-woman', 'roguery'): 1, ('wolfkin-woman', 'smithing'): 1, ('wolfkin-woman', 'spirit-unorthodox'): 1, ('wolfkin-woman', 'two-handed-graceful'): 1, ('southerner-man', 'animal-handling'): 1, ('southerner-man', 'artistry'): 1, ('southerner-man', 'leadership'): 1, ('southerner-man', 'single-weapon'): 1, ('southerner-woman', 'dual-wield'): 1, ('southerner-woman', 'fire'): 1, ('southerner-woman', 'firearm'): 1, ('southerner-woman', 'intimidation'): 1, ('westerner-man', 'single-weapon'): 1, ('wolfkin-man', 'single-weapon'): 1, ('orc-man', 'athletics'): 1}  # looks added from play over the count (pt 1951: the greatsword smith; pt 2862: the praying dart thrower; pts 2367, 2371: the 18 crocodiles; 29 December 2026: nine heavy men took the place of faulty ones, E-0710 late_add.py, late_out.py, late_out2.py; 30 December 2026: ten new mercs, E-0758 new10.py, point 3949)
NOTE = {('wolfkin-man', 'two-handed-heavy'): ' [a fifth look already exists: a steady charcoal-black greatsword medic, hunk, gold-edged harness; do not repeat him]', ('catkin-man', 'frost-magic'): ' [a fifth look already exists: a drowsy-browed orange tiger frost sentinel, bara; do not repeat him]'}
KINW = {'wolfkin': 'a furry anthro wolf', 'catkin': 'a furry anthro cat', 'dragonkin': 'a fully scaled anthro dragon'}
RN = {'northerner': 'Northern human', 'westerner': 'Western human', 'easterner': 'Eastern human', 'southerner': 'Southern human'}
COL = {'merc': ['id', 'who', 'family', 'body', 'bulge', 'clothing', 'colours', 'variant', 'fur', 'trade', 'mark'],
       'thrall': ['id', 'who', 'family', 'disposition', 'body', 'bulge', 'clothing', 'colours', 'restraint', 'keepsake', 'fur', 'jobPiece', 'mark']}
if len(sys.argv) > 2: T = sys.argv[2]; RACE, GEN = T.split('-'); RW = RN.get(RACE, RACE); HUM = RACE in B.HUMAN; D = f'{HERE}/tables/{T}'; os.makedirs(D + '/rows', exist_ok=True)
MARK = {'eye': ('a damaged eye: scarred shut, half-closed, clouded or under a patch', 6), 'face scar': ('a big scar over the face: claw marks, a long slash, a burn', 5), 'body scar': ('a big scar on skin or fur his clothes leave bare', 4), 'tattoo': ('tattoos or tribal markings, seen on the face or bare body', 4), 'fang or ear': ('a broken or gold fang, or half an ear gone', 1)}  # looks per table of 305 (pt 1772)
WMARK = {'merc': ('eye', 'body scar', 'tattoo'), 'thrall': ('face scar', 'fang or ear')}  # women: one of each kind in a whole table, split between the two drafts (pt 1774)
def marks_guide(n, kind=None):
    if GEN == 'woman': return 'Bold marks, seen at a glance: ' + ', '.join(f'{k} 1 ({MARK[k][0].replace("his ", "her ")})' for k in (WMARK[kind] if kind else MARK)) + ', each on another woman, and no more. Every other woman has a clean face, with no thin scars and no nicked ears. Earrings are fine.'
    return 'Bold marks, seen at a glance, at most one a person: ' + ', '.join(f'{k} {max(round(v * n / 305), 1)} ({w})' for k, (w, v) in MARK.items()) + f'. Every other look has a clean face or one small detail, rarely a thin scar. Nicked and pierced ears together: about {round(50 * n / 305)}, not more.'
YOUNG = r'child|\bkid|student|class president|kouhai|sukeban|magical girl|cheer captain|cheerleader|gremlin|hikikomori|bunny|pure idol|innocent|transfer|girlfriend|pervy|\bcop\b|CEO|tokusatsu|holiday'  # source ideas that read young or modern; the core doc says who these women are
def others():
    """the drafted tables a player meets beside this one: every race of the same gender, and this race's other gender; {table: {job: [draft lines]}}"""
    out = {}
    for d in sorted(glob.glob(HERE + '/tables/*-*/')):
        d = d.rstrip('/')
        t = os.path.basename(d); rc, gn = t.split('-')
        if t == T or not (gn == GEN or rc == RACE) or not (os.path.exists(d + '/tune.done') or t in ('wolfkin-man', 'elf-woman')): continue
        g = defaultdict(list)
        for k in ('merc', 'thrall'):
            for l in open(f'{d}/draft-{k}.txt'):
                c = [x.strip() for x in l.strip().split('|')]; c += ['-'] * (len(COL[k]) - len(c)); x = dict(zip(COL[k], c)); g[x['id'].rsplit('-', 1)[0]].append(x)
        out[t] = g
    return out
def twins(key, full=False):
    return '\n'.join(f'- {key + ", " if not full else ""}{RN.get(t.split("-")[0], t.split("-")[0])} {t.split("-")[1]}: {x["family"]}; {x["who"]} {x["clothing"]}' + (f'; {x["variant"]}; {x["colours"]}' if full and 'variant' in x else '') for t, g in others().items() for x in g.get(key, []))
def groups(kind=None):
    return [(k, key, what, 4 if lean == 'style' else n, lean) for k, key, what, n, lean in B.jobs(RACE, GEN) if kind in (None, k)]
def ids(g): return [f'{g[1]}-{i + 1}' for i in range(g[3])]
def shares(n, kind):
    q = Q[T]; out = [f'Bodies: {say(counts(q["body"], n))}.' + (lambda z: f' {", ".join(z).capitalize()}: one or two in the table each.' if z else '')([b for b in B.BODY_TYPES[GEN] if not q['body'].get(b) and b != 'mature']) + (' Never mature.' if T in ('wolfkin-man', 'catkin-man') else f' Mature: {"three looks" if kind == "merc" else "one look"}, no more.' if T == 'dragonkin-man' else '')]
    nc = n if kind == 'merc' else round(n / 2); out.append(f'Clothing families{" of the worn-out half" if kind == "thrall" else ""}: {say(counts({k: v for k, v in q["clothing"].items() if v}, nc))}.')
    if GEN == 'man': out.append(f'Bulge large: about {round(n * q["bulge"]["large"] / 45)} of the bara, musclegut, bear and chubby, and {round(n * q["bulge"].get("large_hunk", 0) / 45)} hunks; the rest none.')
    if GEN == 'woman': k = 2.2 * n / 100; out.append(f'Lusty women: about {round(k)}, always flushed' + (', one of them a lusty sadist.' if kind == 'merc' else '.'))
    if GEN == 'woman': out.append('Hair: nearly every woman has plenty of it. Bald or cropped to the scalp: ' + ('at most one in this table.' if kind == 'merc' else 'none here.') + f' Mohawks and shaved sides: about {round(2 * n / 100)}.')
    if HUM:
        h = B.HERITAGE[RACE]; out.append(f'Heritage: {say(counts(h, n))}.')
        if RACE == 'southerner': k = counts(h, n)['Mediterranean']; out.append(f'Skin: the Mediterranean looks olive; the others {say(counts({"brown": 40, "tanned": 29, "fair": 11}, n - k))}; never black.')
        if kind == 'merc': own = round(.55 * n); out.append(f'Dress culture: {B.OWN[RACE]} on about {own}; the other {n - own} spread over {", ".join(c for c in B.CULTURES if c != B.OWN[RACE])}, about {round((n - own) / 8)} each, as a traveller, an exile or a fashion, the face still of her own people.'.replace('her own', 'her own' if GEN == 'woman' else 'his own'))
        if T == 'northerner-man': out.append(f'Body hair: {say(counts({"standard": 25, "light": 25, "none": 50}, n))}. About half bearded.')
        out.append("Personalities lean the way section 3's table says for this race, as a lean only.")
    if RACE in B.HAIR and GEN == 'man': out.append(f'Head hair in its own style and colour: about {round(n * B.HAIR[RACE])}; the rest only short fur over the crown. Every one a furry anthro.' if RACE != 'dragonkin' else f'Head hair: about {round(n * B.HAIR[RACE])}.')
    if T == 'dragonkin-man': out.append('Heads: most are horned dragons; of 100 men about 6 are true crocodiles (a long, broad, heavy crocodile snout, bony ridges, no horns, no ears, no hair, a heavy ridged tail; cool and dangerous men: sellswords, hunters, pit champions) and 2 are T-rex men (no horns).')  # D-1103 point 2367
    tw = {x['family']: x['twists'] for x in csv.DictReader(open(glob.glob(X + 'E-0048-*/samples/ideal-archetypes.csv')[0])) if x['gender'] == GEN}; tw = {k: ' · '.join(y for y in v.split(' · ') if not re.search(YOUNG, y)) for k, v in tw.items()}; fam = sorted(MIX['archetypes'][GEN]['families'], key=lambda x: -x['proposed'])
    if kind == 'thrall':
        t = MIX['thralls'][GEN]; w = {'none': 20, 'very light': 18, 'light': 22, 'middle': 24, 'heavy': 20 if GEN == 'man' else 12}
        out += [f'Clothes: half rags, half worn-out. Rags by cut: {say(counts(t["rags"], n - nc))}.', f'Restraint weights: {say(counts(w, n))}.', 'A keepsake on about a third.',
                'Dispositions (with the archetype families that usually live them): ' + '; '.join(f'{d["name"]} {round(d["share"] * n / 100) or 1}' + (f' ({", ".join(d["from"])})' if d['from'] else '') for d in t['dispositions']) + '.']
    out.append(marks_guide(n, kind))
    out.append('Archetype families, the pool, with about how many looks, and each one\'s meaning or twist ideas:\n' + '\n'.join(f'- {x["family"]} {max(round(x["proposed"] * n / 100, 1), .5):g}: {tw.get(x["family"]) or WHAT.get(x["family"], "")}' for x in fam))
    return '\n'.join(out)
def system(kind):
    ua = open(ROOT + '/docs/design/unit-art.md').read()
    return (f'You write the unit character table for {WORLD}. Each row is one character: who they are, their body, outfit and colours. Players collect these characters and should LIKE them at first sight. '
            'You make the table: you choose each character\'s archetype, body, clothing and the rest yourself, to the distribution you are given. The distribution is a guide: come close to it, not necessarily exact; the right person for the slot comes first. The rules follow; they are the designer\'s.\n\n'
            + RAW(section(ua, '### One row', '### Who runs each step') + section(ua, '## 3. Who is drawn', '## 5. Thralls' if kind == 'merc' else '## 6. The splash') + section(ua, '## 9. Variety: the core rule', '### Who checks')))
def parse(txt, kind, want):
    out = {}
    for l in txt.splitlines():
        c = [x.strip() for x in l.strip().strip('|').split('|')]
        if len(c) == len(COL[kind]) - 1: c.append('-')  # drafts made before the marks (pt 1772)
        if len(c) == len(COL[kind]) and c[0] in want: out[c[0]] = dict(zip(COL[kind], c))
    return out
def pal(s): return [[m.group(1).strip(' ,;'), m.group(2)] for m in re.finditer(r'([^#]+?)\s*(#[0-9a-fA-F]{6})', s)]
def near(d, lim=35):
    k = [(i, pal(x['colours'])) for i, x in d.items()]; return sorted((round(dist(a[1], b[1])), a[0], b[0]) for n, a in enumerate(k) for b in k[:n] if len(a[1]) == len(b[1]) == 3 and dist(a[1], b[1]) < lim)
def famof(s): return re.split(r'[:,(]', s)[0].strip()
def mercfam():
    """the families of the merc options of each group, from the rows where written, else the draft"""
    d = defaultdict(dict); dr = drafts('merc') if os.path.exists(f'{D}/draft-merc.txt') else {}
    for i, x in dr.items(): d[i.rsplit('-', 1)[0]][i] = x['family']
    for x in rows('merc'): d[x['group']][x['id']] = x['archetypeFamily']
    return d
def clash(d):
    """a thrall never shares a family with a merc option of the same skill (pt 1769)"""
    M = mercfam(); return [f'{i}: "{x["family"]}" is already the archetype of the merc {m} of the same skill; a thrall of a skill is another kind of person than all its mercs' for i, x in d.items() for m, v in M.get(i.rsplit('-', 1)[0].removeprefix('thrall-'), {}).items() if v == x['family']]
RULE = ('A thrall of a work skill also differs from every mercenary of that same skill: another archetype family than all of them, so the skill\'s mercs and thralls are ten different kinds of people, in another kind of outfit and with another manner. Two rags of the same cut are still two different garments, never the same one in other colours. ')
def report(d, kind):
    """what code sees in a draft; empty = nothing to fix"""
    G = groups(kind); bad = []; pool = {x['family'] for x in MIX['archetypes'][GEN]['families']}; n = len(d)
    for g in G:
        r = [d[i] for i in ids(g)]
        for f, what in (('family', 'the same archetype family twice'),) + ((('disposition', 'the same disposition twice'),) if kind == 'thrall' else (('variant', 'the same variant twice'),)):
            for v, c in Counter(x[f].lower() for x in r).items():
                if c > 1: bad.append(f'{g[1]}: {what} ({v})')
        for v, c in Counter(x['body'] for x in r).items():
            if c > 3: bad.append(f'{g[1]}: {c} x {v}')
        for v, c in Counter(famof(x['clothing']) if kind == 'merc' else x['clothing'].split(':')[0].lower() for x in r).items():
            if c > 2: bad.append(f'{g[1]}: {c} looks in {v} clothing')
        if kind == 'thrall' and len({famof(x['restraint']) for x in r}) < 3: bad.append(f'{g[1]}: fewer than three restraint weights')
    if kind == 'thrall': bad += clash(d)
    for x in d.values():
        if x['family'] not in pool: bad.append(f'{x["id"]}: "{x["family"]}" is not a family of the pool (name one exactly)')
        if x['body'] not in B.BODY_TYPES[GEN] or x['body'] == 'mature' and T in ('wolfkin-man', 'catkin-man'): bad.append(f'{x["id"]}: body "{x["body"]}"')
        if len(pal(x['colours'])) != 3: bad.append(f'{x["id"]}: needs three colours with hex')
    if kind == 'merc':
        O = {t: g for t, g in others().items() if t.endswith('-' + GEN)}
        for x in d.values():
            j = [y for g in O.values() for y in g.get(x['id'].rsplit('-', 1)[0], [])]; c = len({t for t, g in O.items() if any(y['family'] == x['family'] for y in g.get(x['id'].rsplit('-', 1)[0], []))})
            if c >= 3: bad.append(f'{x["id"]}: {c} other races already have a {x["family"]} in this job, three is the most')
            bad += [f'{x["id"]}: colours too near the same job in another race ({y["who"]} {y["colours"]})' for y in j if len(pal(x['colours'])) == len(pal(y['colours'])) == 3 and dist(pal(x['colours']), pal(y['colours'])) < 30]
    if kind == 'merc': bad += [f'colour schemes too near ({a}, floor 35): {b} and {c}' for a, b, c in near(d)]
    for f in ('family',) + (('trade',) if kind == 'merc' else ()):
        for v, c in Counter(x[f] for x in d.values() if f != 'trade' or not any(x['id'].startswith(g[1] + '-') for g in G if g[4] == 'work')).items():
            lim = .13 * n if f == 'family' else .13 * sum(g[3] for g in G if g[4] == 'style')
            if c > lim: bad.append(f'{f} {v}: {c} looks, over the cap of {int(lim)}')
    return bad
COLS = {'merc': 'id | who: one simple, warm sentence of 9 to 18 words: his main trait, race, what he does or fights with, his manner ("A cheerful wolfkin who fights with a greatsword as big as himself with a smile."); no incident, quirk, odd detail, pet name or joke | archetype family, exactly as in the pool | body | bulge: none or large | clothing family: the outfit idea in 5 to 12 words | three colours, each "name #rrggbb" | weapon, tool or magic variant, a few words | fur colours; hairstyle or "no hair" | camp trade (one of the 17 work skills; a worker\'s is his own) | bold mark, "<kind>: a few words", or -',
        'thrall': 'id | who he is: one simple, warm sentence of 9 to 18 words: his main trait, race, his work or old job, his manner ("A brave wolfkin miner who always stands up for his fellow workers."); no incident, quirk, odd detail, pet name or joke | archetype family, exactly as in the pool | disposition, exactly as listed | body | bulge: none or large | "rags, <cut>: idea" or "worn-out, <clothing family>: idea", 5 to 14 words | the three colours, each "name #rrggbb" | restraint weight: the pieces in a few words (weight alone for none) | keepsake or - | fur colours; hairstyle or "no hair" | job piece in hand | bold mark, "<kind>: a few words", or -'}
def cols(kind):
    c = COLS[kind]
    if GEN == 'woman': c = c.replace('bulge: none or large', '-')
    look = {'catkin-man': 'kind of cat and fur colours; hairstyle or "no hair"; eyes', 'dragonkin-man': 'scale colours and horns (or crocodile or T-rex, no horns); head hair or "no hair"; eyes', 'wolfkin-man': None, 'northerner-man': 'heritage; skin; hair colour and style, beard or clean-shaven; eyes; body hair: standard, light or none',
            'catkin-woman': 'skin; hair colour, cut and style; cat ears and tail; eyes', 'wolfkin-woman': 'skin; hair colour, cut and style; wolf ears and tail; eyes', 'dragonkin-woman': 'skin; hair colour, cut and style; horns and scaled tail; eyes'}.get(T, 'heritage; skin; hair colour, cut and style; eyes' if HUM else 'skin; hair colour, cut and style; eyes')
    if HUM and kind == 'merc': look += '; dress culture'
    if look: c = c.replace('fur colours; hairstyle or "no hair"', look)
    if HUM: c = c.replace('his main trait, race,', f'his main trait, heritage ({", ".join(B.HERITAGE[RACE])}; never "{RW.split()[0]}"),')
    for w in ('wolfkin who', 'wolfkin miner'): c = c.replace(w, w.replace('wolfkin', {'northerner': 'Nordic', 'westerner': 'European', 'easterner': 'Korean', 'southerner': 'Indian'}.get(RACE, RACE)))
    return c
def draft():
    for kind in ('merc', 'thrall'):
        f = f'{D}/draft-{kind}.txt'
        if os.path.exists(f): continue
        G = groups(kind); want = [i for g in G for i in ids(g)]; n = len(want)
        slots = '\n'.join(f'- {g[1]} ({g[2]}): {g[3]} looks, ids {g[1]}-1 to {g[1]}-{g[3]}' + NOTE.get((T, g[1]), '') + (f'\n  {g[1]}-1 is taken: {KEEP[(T, g[1])]}' if (T, g[1]) in KEEP else '') for g in G)
        msg = (f'THE TABLE TO DRAFT: {RW} {"men" if GEN == "man" else "women"}, {"mercenaries" if kind == "merc" else "thralls"}, {n} looks in {len(G)} jobs.\n\n{slots}\n\nTHE DISTRIBUTION, a guide for these {n}: come close, not exact\n\n{shares(n, kind)}\n\n'
               + (('THE MERCENARIES ALREADY DRAFTED for this race and gender; the thralls are other people:\n' + '\n'.join(f'- {x["who"]} ({x["family"]}, {x["clothing"]})' for x in parse(open(f'{D}/draft-merc.txt').read(), 'merc', {i for g in groups('merc') for i in ids(g)}).values()) + '\n\n') if kind == 'thrall' else '')
               + ('THE FINISHED TABLES of others, job by job, whom players meet beside these. Nobody here is their twin: where an archetype comes back in the same job, the idea, the weapon or tool and the outfit are others.\n' + RAW('\n'.join(twins(g[1]) for g in G)) + '\n\n' if others() else '')
               + (RULE + '\n\n' if kind == 'thrall' else '') + 'This is the draft of the whole table: one short line per look. Think of the person first, then what that person would really wear and carry for this job. '
               f'Inside one job every look is a DIFFERENT archetype family: that is what makes the options of a job worth having. For {RW} men with a greatsword one is a stoic warrior, one a golden himbo, one a bad boy, and so on; four or five different people, with different bodies, outfits and weapons. '
               'Across the table nobody is the same guy again: within one archetype family every man has another job, build, face, outfit and manner. Use the whole range of colours and hairstyles. Plan it, read the lines against each other and against the counts, fix what is off, then write the final table and nothing after it.\n\n'
               f'One line per look, in the order of the slots, {len(COL[kind])} fields split by " | ", no header, no table rules, no bold:\n{cols(kind)}')
        def go():
            txt, tok = ask(system(kind), msg, effort='medium'); open(f + '.raw', 'w').write(txt); d = parse(txt, kind, set(want)); miss = [i for i in want if i not in d]
            print(kind, len(d), 'of', n, tok, 'tokens out', flush=True)
            if miss: raise ValueError(f'missing {len(miss)}: {miss[:8]}')
            return d
        d = tries(go, 'draft ' + kind); bad = report(d, kind); print(len(bad), 'to fix:', *bad[:60], sep='\n  ', flush=True)
        show = lambda: '\n'.join(' | '.join(d[i][c] for c in COL[kind]) for i in want)
        if bad:
            fix = (msg + '\n\nTHE DRAFT YOU WROTE:\n' + show() + '\n\nTHE COUNT CHECK FOUND:\n' + '\n'.join('- ' + b for b in bad) + '\n\nFix these, changing as few looks as you can and keeping every person a real person, never a swapped label: a new family means a new person. '
                   'For two schemes too near, change one of them to a clearly different scheme that still suits him. Reply with only the changed lines, whole, in the same form.')
            def again():
                txt, tok = ask(system(kind), fix, effort='medium'); c = parse(txt, kind, set(want)); assert c, 'nothing parsed'; return c
            c = tries(again, 'fix ' + kind); keep = {k + '-1' for t, k in KEEP if t == T}; d.update({k: v for k, v in c.items() if k not in keep}); b2 = report(d, kind); print(len(c), 'lines changed;', len(b2), 'left:', *b2, sep='\n  ', flush=True)
        open(f, 'w').write(show() + '\n')
def tune():
    """tables/TABLE/tune.json {id: what to change} -> those draft lines made new before the write-out (one Opus medium call a kind, one fix); their written groups are removed so `write` makes them again"""
    N = json.load(open(D + '/tune.json'))
    def one(kind):
        d = drafts(kind); ii = [i for i in d if i in N]; show = lambda k: '\n'.join(' | '.join(d[i][c] for c in COL[kind]) for i in k)
        if not ii: return
        msg = (f'THE DRAFT of a table ({RW} {"men" if GEN == "man" else "women"}, {"mercenaries" if kind == "merc" else "thralls"}), one line a look:\n{show(d)}\n\nRead side by side, these looks repeat others. Write their lines new, as each note asks:\n' + '\n'.join(f'- {i}: {N[i]}' for i in ii)
               + '\n\nUnless a note says so, keep the person, archetype family, body, clothing family or rags cut, colours, hair and mark. A new outfit has another main garment, cut and silhouette than everyone in the table, and suits the person and the job; read the new ones against each other too. A new person keeps the archetype family, with another idea, job history and outfit. '
               f'Reply with only these {len(ii)} lines, whole, {len(COL[kind])} fields split by " | ", no header, no bold:\n{cols(kind)}')
        def go():
            txt, tok = ask(system(kind), msg, effort='medium'); c = parse(txt, kind, set(ii)); assert set(c) == set(ii), set(ii) - set(c); return c
        c = tries(go, f'tune {len(ii)} {kind}'); [print(i, '|', d[i]['who'], '|', d[i]['clothing'], '\n   ->', c[i]['who'], '|', c[i]['clothing']) for i in ii]; d.update(c); print(kind, 'left:', *report(d, kind), sep='\n  ', flush=True)
        open(f'{D}/draft-{kind}.txt', 'w').write(show(d) + '\n')
        for i in ii:
            p = f'{D}/rows/{i.rsplit("-", 1)[0]}.json'
            if os.path.exists(p): os.remove(p); print('  to write again', i.rsplit('-', 1)[0])
    with cf.ThreadPoolExecutor(2) as ex: list(ex.map(one, ('merc', 'thrall')))
SAME = ('Look for what counting cannot see. Read by archetype, then by job, then by garment:\n'
        '- PERSON: two people a player would call the same one again: the same archetype with the same role, build and manner (two cold physicians, four gang bosses, two goggled tinkerers, three kind gods, two hunters of runaways), or one role worn out over the table (five maids, four river boatmen). Give the weaker one another role, job history and manner.\n'
        '- OUTFIT: the same main garment in the same cut, however coloured (a laced bodice with leggings twelve times, a chest band with shorts, an open sleeveless vest over bare abs, a belted tunic with narrow trousers). At most four or five looks of the table share one garment idea; name another garment, cut and silhouette for the rest.\n'
        '- FACE AND HAIR: two in one job with the same hair or fur and build.\n'
        '- WORDS: an invented incident, quirky habit, odd detail or joke in the sentence, anything modern, anyone who reads younger than a grown adult, a mark beyond the bold ones allowed.\n')
def review():
    """the side by side read of a fresh draft (pts 1771, 1779): one Opus medium call writes tune.json, then tune makes those lines new"""
    if not os.path.exists(D + '/tune.json'):
        DR = {k: drafts(k) for k in ('merc', 'thrall')}; ok = set(DR['merc']) | set(DR['thrall'])
        msg = (f'THE DRAFT of a whole table, {RW} {"men" if GEN == "man" else "women"}, one line a look.\n\nMERCENARIES\n' + '\n\nTHRALLS\n'.join('\n'.join(' | '.join(x[c] for c in COL[k] if c != 'colours') for x in DR[k].values()) for k in DR)
               + '\n\nYou are the last reader before every line is written out in full; a repeat costs one line now and a whole character later. ' + SAME + '\nChange the fewest looks that make the table free of repeats, usually 20 to 45; a shared theme is no repeat, and popular archetypes come often on purpose. '
               'Reply with one JSON object per look to change, each on ONE line: {"id", "note": what it repeats (the other ids) and what it becomes instead, in 10 to 40 words, concrete; say "same person" when only the outfit changes}.')
        def go(): txt, tok = ask(system('merc'), msg, effort='medium'); x = {y['id']: y['note'] for y in P_lines(txt) if y.get('id') in ok and y.get('note')}; assert x, 'no notes'; return x
        N = tries(go, 'review'); [N.pop(k + '-1', None) for t, k in KEEP if t == T]; json.dump(N, open(D + '/tune.json', 'w'), indent=1, ensure_ascii=False); print(len(N), 'notes'); [print(' ', i, '|', n) for i, n in N.items()]
    if not os.path.exists(D + '/tune.done'): tune(); open(D + '/tune.done', 'w').write('')
def outfits():
    """the side by side read of the written outfits: one Opus medium call writes mend.json, then mend gives new ones"""
    if not os.path.exists(D + '/mend.json'):
        R = rows(); ok = {x['id'] for x in R}
        msg = (f'EVERY OUTFIT of a finished table, {RW} {"men" if GEN == "man" else "women"}:\n' + '\n'.join(f'{x["id"]} | {x["body"]} | {x["clothingFamily"] or "rags, " + x["ragsCut"]} | {x["clothes"]}' for x in sorted(R, key=lambda x: (x['kind'], x['clothingFamily'] or x['ragsCut'], x['id'])))
               + '\n\nFind the outfits that draw as the same main garment in the same cut as others, however coloured, and pick the fewest to change, at most 24, so that no garment idea is on more than about five looks and no two of one job dress alike. Shared accessories and themes are no repeat.\n'
               'Reply with one JSON object per outfit to change, each on ONE line: {"id", "note": which ids it repeats, the garment they share, and another garment that would suit, in 10 to 35 words}.')
        def go(): return {y['id']: y['note'] for y in P_lines(ask(system('merc'), msg, effort='medium')[0]) if y.get('id') in ok and y.get('note')}
        N = tries(go, 'outfits'); keep = {k + '-1' for t, k in KEEP if t == T}; json.dump({i: n for i, n in N.items() if i not in keep}, open(D + '/mend.json', 'w'), indent=1, ensure_ascii=False); print(len(N), 'outfits to change')
    if not os.path.exists(D + '/mend.done'):
        if json.load(open(D + '/mend.json')): mend()
        open(D + '/mend.done', 'w').write('')
def finish(lanes=int(os.environ.get('LANES', 3))):
    """a drafted and tuned table to the end: write-out, outfits, recolour, check"""
    for _ in range(3):
        if len(rows()) < sum(g[3] for g in groups()): write([], lanes)
    assert len(rows()) == sum(g[3] for g in groups()), 'groups missing'
    outfits()
    for _ in range(3):
        if tooNear(rows('merc')): recolour()
    tidy(); check(); open(D + '/finish.done', 'w').write('')
def drafts(kind): return parse(open(f'{D}/draft-{kind}.txt').read(), kind, {i for g in groups(kind) for i in ids(g)})
def write(only, lanes):
    DR = {k: drafts(k) for k in ('merc', 'thrall') if os.path.exists(f'{D}/draft-{k}.txt')}
    todo = [g for g in groups() if g[0] in DR and (not only or g[1] in only) and not os.path.exists(f'{D}/rows/{g[1]}.json')]; SYS = {k: system(k) for k in DR}
    def one(g):
        kind, key, what, n, lean = g; d = DR[kind]; me = ids(g)
        msg = (f'THE WHOLE DRAFT of this table ({RW} {"men" if GEN == "man" else "women"}, {"mercenaries" if kind == "merc" else "thralls"}), so you see who stands beside your looks:\n' + '\n'.join(' | '.join(x[c] for c in COL[kind]) for x in d.values())
               + f'\n\nYOUR JOB: write out these {n} looks of "{what}" in full:\n' + '\n'.join(' | '.join(d[i][c] for c in COL[kind]) for i in me)
               + (f'\n\n{key}-1: {KEEP[(T, key)]}' if (T, key) in KEEP else '')
               + ('\n\nTHE SAME JOB IN THE FINISHED TABLES of others (be nobody\'s twin):\n' + RAW(twins(key, True)) if others() else '')
               + '\n\nKeep each person, archetype family, body, bulge, clothing family and scheme of the draft' + (', the disposition, clothes kind and restraint weight too' if kind == 'thrall' else '') + '. Make each one a real, attractive person a player would want. First sketch each look in a few words and read them against each other: '
               f'{n} clearly different people, faces, silhouettes and outfits, none close to another look of the draft. Then write one JSON object per look, each on ONE line:\n'
               '{"id", "name", "archetypeFamily", "twist": the draft\'s plain sentence, "personality": three to five plain traits, "expression": a few words, "face": the face as drawn, "body": the body type, "bodyText", "mark": the draft\'s bold mark, or "" (a mark also stands in "face" or "bodyText"), "heightCm", '
               + ('"bulge": "none" or "large", ' if GEN == 'man' else '') + '"clothingFamily": "" for rags, "clothingSubtype", "clothes": one line, concrete garments with their colours, fit and what shows, "palette": [["name", "#rrggbb"], x3], "kit": one line, what is carried, "variant": two or three words, "work": the skill and its job'
               + (', "heritage", "skin", "dress"' + (', "bodyHair": "standard", "light" or "none"' if T == 'northerner-man' else '') if HUM else '') + (', "transform"' if key == 'melee-natural-or-beast' and RACE not in B.KIN else '')
               + (', "disposition", "before", "clothesKind": "rags" or "worn-out", "ragsCut", "restraintWeight", "restraint": one sentence or "none", "jobPiece", "keepsake": or ""' if kind == 'thrall' else '')
               + (' [, a large bulge: "lowerGarment": the lower garment\'s words exactly as they stand in "clothes"]' if GEN == 'man' else '') + '}. No pose, no place, no scenery.')
        def go():
            txt, tok = ask(SYS[kind], msg, effort='medium'); rows = P.lastjson(txt, n); [x.update(id=x['id'].split('/')[-1]) for x in rows]; assert [x['id'] for x in rows] == me, [x['id'] for x in rows]
            for x in rows: x['clothingFamily'] = x['clothingFamily'].replace('armoured', 'armored'); assert len(x['palette']) == 3 and x['name'] and x['clothes'] and ':' in x['work'], x['id']
            return rows
        try: rows = tries(go, key)
        except SystemExit as e: print(e, flush=True); return
        json.dump([norm({'kind': kind, 'group': key, 'job': what} | x) for x in rows], open(f'{D}/rows/{key}.json', 'w'), indent=1, ensure_ascii=False)
    print(len(todo), 'groups to write', flush=True); t = time.time()
    with cf.ThreadPoolExecutor(lanes) as ex: list(ex.map(one, todo))
    print('done', round(time.time() - t), 's;', len(glob.glob(D + '/rows/*.json')), 'of', len(groups()), 'written')
def tidy():
    """one spelling for the labels of a finished table"""
    R = rows(); n = 0
    for x in R:
        o = json.dumps(x); m = x.get('mark') or ''
        if m.split(':')[0] in ('fang', 'ear'): x['mark'] = 'fang or ear:' + m.split(':', 1)[1]
        if x.get('heritage'): x['heritage'] = x['heritage'].split(': ')[-1].lower()
        if x.get('dress'): x['dress'] = x['dress'].lower().replace('catkin', 'catfolk')
        n += o != json.dumps(x)
    save(R); print(n, 'labels tidied')
def rows(kind=None): return [x for g in groups(kind) if os.path.exists(f'{D}/rows/{g[1]}.json') for x in json.load(open(f'{D}/rows/{g[1]}.json'))]
def save(R):
    by = defaultdict(list); [by[x['group']].append(x) for x in R]
    for k, v in by.items(): json.dump(v, open(f'{D}/rows/{k}.json', 'w'), indent=1, ensure_ascii=False)
def tooNear(R, lim=35): return sorted((round(dist(a['palette'], b['palette'])), a['id'], b['id']) for i, a in enumerate(R) for b in R[:i] if dist(a['palette'], b['palette']) < lim)
def recolour():
    R = rows('merc'); by = {x['id']: x for x in R}; N = tooNear(R); print(len(N), 'pairs under 35')
    if not N: return
    hit = Counter(i for _, a, b in N for i in (a, b)); keep = {k + '-1' for t, k in KEEP if t == T}; fix = []; left = [(a, b) for _, a, b in N]
    while left:  # the look in the most near pairs is the one recoloured
        c = Counter(i for p in left for i in p if i not in keep); i = c.most_common(1)[0][0]; fix.append(i); left = [p for p in left if i not in p]
    msg = ('These looks have a colour scheme too close to another look\'s in the same table (mean RGB distance after the best matching, floor 35). Give each a clearly different scheme that still suits the person, his colouring and his outfit, and reuse no other scheme of the table. Change only colour words in "clothes" (and in "lowerGarment" and "kit" where they name a colour); keep every garment.\n\nALL SCHEMES OF THE TABLE:\n'
           + '\n'.join(f'{x["id"]}: ' + ', '.join(f'{a} {b}' for a, b in x['palette']) for x in R) + '\n\nRECOLOUR THESE:\n' + '\n'.join(json.dumps({k: by[i][k] for k in ('id', 'name', 'face', 'clothes', 'lowerGarment', 'kit', 'palette') if k in by[i]} | {'tooNear': [b if a == i else a for _, a, b in N if i in (a, b)]}, ensure_ascii=False) for i in fix)
           + '\n\nReply with one JSON object per look, each on ONE line: {"id", "clothes", "kit", "palette", and "lowerGarment" where it was given}.')
    for x in tries(lambda: P.lastjson(ask(system('merc'), msg, effort='medium')[0], len(fix)), f'recolour {len(fix)}'): by[x['id']].update({k: v for k, v in x.items() if k in ('clothes', 'kit', 'palette', 'lowerGarment')})
    save(R); print('left:', tooNear(R))
HAIR = (('cropped, shaved or mohawk', r'mohawk|shaved|undercut|ridge|very short|close-cropped|cropped close|bald'), ('twin tails, braids or buns', r'\btwin|\b(two|many|double)\b[^,;]{0,30}(tails|braids|buns|plaits|loops)|side tails'), ('bun or updo', r'\bbuns?\b|updo|chignon|\bknot\b|twist\b|coil|pinned|topknot|crown braid'), ('braid', r'braid|plait|tight rows|locks tied'), ('ponytail', r'\btail\b|ponytail|tied'),
        ('bob', r'\bbob\b|chin-length|jaw|shoulder'), ('short', r'short|crop|hacked'), ('long curls or waves', r'curl|ringlet|wav|cascade'), ('long and loose', r'.'))
TONE = (('black', r'black|raven|ebony|\bjet\b|charcoal|ink'), ('white or silver', r'white|silver|platinum|grey|ash-?white|pearl|snow|frost|cream'), ('blonde', r'blond|gold|honey|wheat|sand|lemon|yellow|amber|caramel|flax'), ('brown', r'brown|chestnut|mahogany|walnut|chocolate|caramel|toffee|tawny|hazel'), ('red or orange', r'red|copper|auburn|ginger|orange|scarlet|crimson|flame|rust|tangerine|wine|burgundy|cherry|maroon|fox'),
        ('pink', r'pink|rose|magenta|raspberry|peach|fuchsia'), ('purple', r'purple|violet|lilac|lavender|plum|amethyst|indigo'), ('blue', r'blue|navy|azure|aqua|turquoise|teal|cyan'), ('green', r'green|mint|emerald|lime|moss'))
def hair(x):
    """(cut, colour) of a draft line's "skin; hair; eyes" """
    f = x['fur'].lower().split(';') + ['', '']; h = next((y for y in f if re.search(r'\bhair|\blocks\b|curls|braids|\bbob\b|ringlets', y)), f[1]); t = re.split(r'\bhair\b', h)[0] if 'hair' in h else h
    return next(k for k, p in HAIR if re.search(p, h)), min(((m.start(), k) for k, p in TONE if (m := re.search(p, t))), default=(0, 'other'))[1], h.strip()
def hairs():
    """a women's table: who is cropped to the scalp, shaved at the sides or has a mohawk (pts 1776, 1778: the one hair rule)"""
    d = {i: x for k in ('merc', 'thrall') for i, x in drafts(k).items()}; H = {i: hair(x) for i, x in d.items()}; c = [i for i, h in H.items() if h[0] == HAIR[0][0]]
    print(f'cropped, shaved or mohawk: {len(c)} of {len(H)} (about {round(3 * len(H) / 100)} at most):', *c); print('hair cuts, for information:', ', '.join(f'{k} {v}' for k, v in Counter(h[0] for h in H.values()).most_common()))
def guide(kind, n):
    """the clothing guide for n looks; after the armour pass (pt 1928) armour is raised by the race's factor, two thirds heavy, and the rest shrink in proportion"""
    w = {k: v for k, v in Q[T]['clothing'].items() if v}
    if not os.path.exists(f'{D}/armour-{kind}.json'): return counts(w, n)
    f = {('man', 'merc'): 1.54, ('woman', 'merc'): 1.41, ('man', 'thrall'): 1.55, ('woman', 'thrall'): 1.52}[GEN, kind]; a = round(counts(w, n).get('armored', 0) * f); h = round(a * 2 / 3)
    return {'armored, heavy': h, 'armored, light': a - h} | counts({k: v for k, v in w.items() if k != 'armored'}, n - a)
def check():
    out = {}
    for kind in ('merc', 'thrall'):
        R = rows(kind); n = len(R); d = drafts(kind); q = Q[T]; tab = lambda f, want: print(f'{kind} {f}:', ', '.join(f'{k} {c[k]} ({want.get(k, 0)})' for k in dict.fromkeys(list(want) + list(c))))
        if not R: continue
        c = Counter(x['body'] for x in R); tab('body', counts(q['body'], n)); c = Counter(x['clothingFamily'] or 'rags' for x in R); tab('clothing', guide(kind, sum(1 for x in R if x['clothingFamily'])))
        c = Counter(x['archetypeFamily'] for x in R); tab('family', {x['family']: round(x['proposed'] * n / 100) for x in MIX['archetypes'][GEN]['families']}); print(kind, 'marks', dict(Counter(x['mark'].split(':')[0] for x in R if x.get('mark')))); print(kind, 'bulge', dict(Counter(x.get('bulge') for x in R)))
        if kind == 'thrall':
            c = Counter(x['disposition'] for x in R); tab('disposition', {x['name']: round(x['share'] * n / 100) for x in MIX['thralls'][GEN]['dispositions']}); print('weights', dict(Counter(x['restraintWeight'] for x in R)), '| clothes', dict(Counter(x['clothesKind'] for x in R)), '| cuts', dict(Counter(x['ragsCut'] for x in R if x['clothesKind'] == 'rags')), '| keepsakes', sum(bool(x.get('keepsake')) for x in R))
        by = defaultdict(list); [by[x['group']].append(x) for x in R]
        for k, v in by.items():
            if len({x['archetypeFamily'] for x in v}) < len(v): print('  SAME FAMILY TWICE', k, [x['archetypeFamily'] for x in v])
            if len(v) != dict((g[1], g[3]) for g in groups())[k] + ADDED.get((T, k), 0): print('  COUNT', k, len(v))
        if kind == 'thrall': [print('  CLASH', b) for b in clash({x['id']: {'family': x['archetypeFamily']} for x in R})]
        for x in R:
            for f, df in (('archetypeFamily', 'family'), ('body', 'body')):
                if x['id'] in d and x[f] != d[x['id']][df]:  # a look added from play has no draft line
                    print('  moved from the draft', x['id'], f, d[x['id']][df], '->', x[f])
            t = json.dumps(x, ensure_ascii=False); bad = re.findall(r'\b(petite|child\w*|teen\w*|kid|kids|boyish|slave|latex|denim|zipper\w*|tank top' + (r'|girl\w*|lass|school\w*|student|doll\w*|tiny|little one' if GEN == 'woman' else '') + r')\b', ' '.join(str(x.get(k, '')) for k in ('name', 'face', 'bodyText', 'clothes', 'kit', 'expression', 'twist')), re.I)
            if bad: print('  word', x['id'], bad)
            if GEN == 'woman' and not x.get('mark') and re.search(r'\b(scar(?:s|red)?|nick\w*|notch\w*|tattoo\w*)\b', x['face'] + x['bodyText']): print('  a mark not counted', x['id'], x['face'], '|', x['bodyText'])
            if RACE == 'elf' and not re.search(r'\bears?\b|eared', x['face']): print('  no ears', x['id'])
            if GEN == 'man' and x.get('bulge') == 'large' and (x.get('lowerGarment') or '#') not in x['clothes']: print('  lowerGarment not in clothes', x['id'])
            if x.get('bulge') == 'large' and x['body'] in ('lean', 'slender', 'mature'): print('  bulge on', x['body'], x['id'])
        for f in ('name', 'twist'):
            for v, k in Counter(x[f] for x in R).items():
                if k > 1: print('  twice', f, v)
    R = rows(); lo, hi = {'elf-man': (165, 195), 'elf-woman': (160, 185), 'orc-man': (170, 200), 'orc-woman': (165, 190), 'catkin-man': (165, 195), 'catkin-woman': (155, 180), 'wolfkin-man': (170, 198), 'wolfkin-woman': (155, 180), 'dragonkin-man': (170, 200), 'dragonkin-woman': (165, 185)}.get(T, (165, 190) if GEN == 'man' else (155, 180))
    print('heights outside', lo, hi, ':', [(x['id'], x['heightCm']) for x in R if not lo <= x['heightCm'] <= hi])
    for f in ('heritage', 'skin', 'bodyHair') if HUM else (): print(f, dict(Counter(str(x.get(f)).lower() for x in R).most_common(12)))
    if HUM:
        print('dress', dict(Counter(str(x.get('dress')).lower() for x in R if x['kind'] == 'merc').most_common())); hw = '|'.join(list(B.HERITAGE[RACE]) + ['Island', 'Polynesian', 'Beach'])
        for x in R:
            if not re.match(hw, x['name']) or re.search(r'\b(Western|Latin|Northern|Southern|Eastern)\b', x['name']): print('  name', x['id'], x['name'])
            if not re.match(r'(an? )?[^;.]{0,70}\b(' + hw + r'|Bedouin|Persian|Arab\w*|Greek|desert|islander|tribal)\b', x['face'], re.I): print('  face without its people', x['id'], x['face'][:90])
            if re.search(r'\b(black|ebony|jet)[- ]skin|prayer bead|hijab|crucifix|turban of', x['face'] + x['bodyText'] + x['clothes'], re.I): print('  word', x['id'])
    if RACE in B.KIN and GEN == 'woman':
        for x in R:
            if not re.search('horn' if RACE == 'dragonkin' else r'\bears?\b', x['face']) or 'tail' not in x['face'] + x['bodyText']: print('  ears, horns or tail missing', x['id'])
            if re.search(r'\bmuzzle|\bfurry|fur all over|snout', x['face'] + x['bodyText']): print('  furry woman', x['id'])
    print('schemes under 35:', tooNear(rows('merc')))
    if GEN == 'woman': hairs(); print('bald or cropped to the scalp (at most 1):', [x['id'] for x in rows() if re.search(r'\bbald\b|shaven head|buzz|cropped very short|close-cropped', x['face'])])
def asdraft(x):
    """a finished row as a draft line, its real clothes in full"""
    th = x['kind'] == 'thrall'; r = x.get('restraint') or ''
    return {'id': x['id'], 'who': x['twist'], 'family': x['archetypeFamily'], 'disposition': x.get('disposition', ''), 'body': x['body'], 'bulge': x.get('bulge', '-'), 'colours': ', '.join(f'{a} {b}' for a, b in x['palette']),
            'clothing': ((f'rags, {x["ragsCut"]}: ' if x['clothesKind'] == 'rags' else f'worn-out, {x["clothingFamily"]}: ') if th else x['clothingFamily'].replace(', ', ' ') + ': ') + x['clothes'], 'variant': x['variant'], 'restraint': x['restraintWeight'] + (': ' + r if r and r != 'none' else '') if th else '',
            'keepsake': x.get('keepsake') or '-', 'fur': x['face'], 'jobPiece': x.get('jobPiece', ''), 'trade': x['work'].split(':')[0], 'mark': x.get('mark') or '-'}
def redo(want):
    """chosen looks made new, as other people, beside the finished rows (mercs first, so the thralls see them): one Opus medium draft call a kind and one fix call on the code's report, then one Opus medium call a group writes them out"""
    why = json.load(open(D + '/redo-notes.json')) if os.path.exists(D + '/redo-notes.json') else {}
    for kind in ('merc', 'thrall'):
        R = rows(); by = {x['id']: x for x in R}; new = [i for i in want if by[i]['kind'] == kind]
        if not new: continue
        f = f'{D}/redo-{kind}.txt'; kept = {x['id']: asdraft(x) for x in R if x['kind'] == kind and x['id'] not in new}; n = len(kept) + len(new); G = {g[1]: g for g in groups(kind)}; gk = list(dict.fromkeys(by[i]['group'] for i in new)); M = mercfam()
        L = lambda x, c: ' | '.join(x[k] for k in c); c1 = {'merc': ['id', 'who', 'family', 'body', 'clothing', 'variant', 'colours'], 'thrall': ['id', 'who', 'family', 'disposition', 'body', 'clothing', 'restraint', 'jobPiece', 'colours']}[kind]
        slots = []
        for k in gk:
            st = [kept[i] for i in ids(G[k]) if i in kept]; slots.append(f'- {k} ({G[k][2]}): write {", ".join(i for i in new if by[i]["group"] == k)}.' + (' Staying in this job: ' + '; '.join(f'{x["family"]}{", " + x["disposition"] if kind == "thrall" else ""}, {x["body"]}, {x["clothing"].split(":")[0]}{", " + famof(x["restraint"]) if kind == "thrall" else ""}' for x in st) + '.' if st else '')
                         + (f' Taken by the mercenaries of this skill: {", ".join(M[k[7:]].values())}.' if kind == 'thrall' and k[7:] in M else '') + (f' Taken by the thralls of this skill: {", ".join(x["archetypeFamily"] for x in R if x["group"] == "thrall-" + k)}.' if kind == 'merc' and G[k][4] == 'work' else ''))
        have = lambda fn: ', '.join(f'{a} {b}' for a, b in Counter(fn(x) for x in kept.values()).most_common())
        left = (f'The {len(kept)} looks that stay already hold: families: {have(lambda x: x["family"])}. Bodies: {have(lambda x: x["body"])}. ' + (f'Large bulges: {sum(x["bulge"] == "large" for x in kept.values())}. ' if GEN == 'man' else '') + f'Clothing: {have(lambda x: x["clothing"].split(":")[0])}.' + (f' Dispositions: {have(lambda x: x["disposition"])}. Restraint weights: {have(lambda x: famof(x["restraint"]))}. Keepsakes: {sum(x["keepsake"] != "-" for x in kept.values())}.' if kind == 'thrall' else ''))
        msg = (f'A FINISHED TABLE WITH GAPS: {RW} {"men" if GEN == "man" else "women"}, {"mercenaries" if kind == "merc" else "thralls"}. {len(new)} of its {n} looks were taken out because they repeated somebody. You fill the gaps with NEW people.\n\nTHE MERCENARIES{", who stay" if kind == "thrall" else " that stay"}:\n'
               + '\n'.join(L(asdraft(x), ['id', 'who', 'family', 'body', 'clothing'] if kind == 'thrall' else c1) for x in R if x['kind'] == 'merc' and x['id'] not in new) + '\n\nTHE THRALLS THAT STAY:\n' + '\n'.join(L(asdraft(x), c1 if kind == 'thrall' else ['id', 'who', 'family', 'body', 'clothing']) for x in R if x['kind'] == 'thrall' and x['id'] not in want)
               + '\n\nTAKEN OUT, not to be written again in other words:\n' + '\n'.join(f'{i}: {by[i]["twist"]} ({by[i]["archetypeFamily"]})' + (f' Why: {why[i]}.' if i in why else '') for i in new) + f'\n\nTHE GAPS:\n' + '\n'.join(slots) + f'\n\nTHE DISTRIBUTION, a guide for the whole {n}: come close, not exact\n\n{shares(n, kind)}\n\n{left}\n\nPick the new looks so the whole table ends near the guide.\n\n'
               + (RULE if kind == 'thrall' else '') + 'Inside one job every look is a DIFFERENT archetype family' + (' and disposition, with at least three restraint weights' if kind == 'thrall' else '') + '. Think of the person first: who would plausibly end up doing this work here, with which old job behind him, and what would he really wear and carry? Then give each a build, face, hair, outfit and manner that nobody else in the table has: read every new line against the same job, against the same family anywhere in the table, and against the outfits of both lists. '
               'Attractive men a player would like at first sight, their outfits each with its own main garment, cut and accent. Plan it, fix what is off, then write the final lines and nothing after them.\n\n'
               f'One line per new look, in the order of the gaps, {len(COL[kind])} fields split by " | ", no header, no table rules, no bold:\n{cols(kind)}')
        def go(m, need):
            txt, tok = ask(system(kind), m, effort='medium'); open(f + '.raw', 'w').write(txt); d = parse(txt, kind, set(new)); miss = [i for i in need if i not in d]; print(kind, len(d), tok, 'tokens out', flush=True); assert d and not miss, miss; return d
        order = [i for g in groups(kind) for i in ids(g)]; whole = lambda d: {i: (d | kept)[i] for i in order}
        if os.path.exists(f): d = parse(open(f).read(), kind, set(new))
        else:
            d = tries(lambda: go(msg, new), 'redo ' + kind); bad = report(whole(d), kind); print(len(bad), 'to fix:', *bad, sep='\n  ', flush=True); show = lambda: '\n'.join(L(d[i], COL[kind]) for i in new)
            if bad: d.update(tries(lambda: go(msg + '\n\nTHE LINES YOU WROTE:\n' + show() + '\n\nTHE COUNT CHECK FOUND (only your new lines can change):\n' + '\n'.join('- ' + b for b in bad) + '\n\nFix these, changing as few lines as you can: a new family means a new person. Reply with only the changed lines, whole, in the same form.', []), 'fix ' + kind)); print('left:', *report(whole(d), kind), sep='\n  ', flush=True)
            open(f, 'w').write(show() + '\n')
        fill(kind, gk, new, d, kept)
EAR = r"\b(nick\w*|notch\w*|torn|ragged|clipped|missing)\b[^,;.]{0,30}\bears?\b|\bears?\b[^,;.]{0,40}\b(nick\w*|notch\w*|torn|ragged\w*|missing|clipped|rings?|studs?|cuff|hoops?|piercing)\b|\b(rings?|studs?|cuff|hoops?)\b[^,;.]{0,25}\bears?\b|earring"
def marks():
    """bold scars and marks for a finished table (pts 1772, 1773): the writer picks who carries one, clears about half of the thin scars and the surplus nicked and pierced ears, by swapping exact phrases; drawn and kept looks stay (one Opus medium call)"""
    R = rows(); by = {x['id']: x for x in R}; stay = sorted({os.path.basename(f)[:-4] for f in glob.glob(D + '/*/prompts/*.txt')} | {k + '-1' for t, k in KEEP if t == T}); n = len(R); F = ('face', 'bodyText', 'clothes')
    ear = [x['id'] for x in R if re.search(EAR, x['face'] + '; ' + x['clothes'])]; thin = [x['id'] for x in R if re.search(r'\bscar(s|red)?\b', x['face'])]; print(len(ear), 'ears,', len(thin), 'face scars before')
    msg = ('THE FINISHED TABLE:\n' + '\n'.join(' | '.join(str(x.get(k) or '-') for k in ('id', 'archetypeFamily', 'disposition', 'twist', 'body') + F + ('restraintWeight',)) for x in R)
           + f'\n\nThe designer loves the table but misses real scars ("someone with a closed half eye is classic right?"), and finds nicked and pierced ears far too common. Do four things.\n1. BOLD MARKS, a guide: {marks_guide(n)} An existing scar may grow into the bold one, and who already has a bold one counts. '
           'The mark comes from who he is and what he lived through. Mostly veterans, berserkers, bad boys, barbarians, sellswords, scary softies, with one or two surprises; the beauties and the sweet ones stay clean. Both mercenaries and thralls, no two marks alike, never two of one kind in the same job. He stays as attractive as before: a healed, striking mark, never a fresh wound, never a lost limb. A body mark sits where his clothes leave him bare.\n'
           f'2. EARS: code finds {len(ear)} looks with a nicked or pierced ear: {", ".join(ear)}. Bring it to about {round(50 * n / 305)}: keep it where it suits the person best (pirates, performers, fighters) and make the others\' ears whole and plain.\n'
           f'3. THIN SCARS: of the face scars ({", ".join(thin)}) take about half of the thin ones away.\n4. RESTRAINT MARKS: about six thralls with middle or heavy restraints, the defiant or the long-held, show old healed lash marks or rope-worn fur on bare back, shoulders or wrists, kind "restraint". They have no bold mark.\n'
           f'These looks are already drawn or kept and do not change: {", ".join(stay)}.\nWork by swapping phrases: copy the old phrase exactly from "face", "bodyText" or "clothes" and give the new one, so the sentence still reads well; to add a mark, swap a short phrase for itself plus the mark. Touch nothing else.\n\n'
           'Reply with one JSON object per changed look, each on ONE line: {"id", "mark": "<kind>: a few words" or "", "swaps": [["face", "old phrase", "new phrase"], ...]}. For an unchanged look that already carries a bold mark: {"id", "mark", "swaps": []}.')
    def go():
        txt, tok = ask(system('merc'), msg, effort='medium'); r = [x for x in P_lines(txt) if x.get('id') in by]; print(len(r), 'lines', tok, 'tokens'); open(D + '/marks.jsonl', 'w').write('\n'.join(json.dumps(x, ensure_ascii=False) for x in r) + '\n'); assert len(r) > 40, len(r); return r
    L = [json.loads(l) for l in open(D + '/marks.jsonl')] if os.path.exists(D + '/marks.jsonl') else tries(go, 'marks'); [x.setdefault('mark', '') for x in R]
    for x in L:
        o = by[x['id']]; o['mark'] = x['mark']
        for k, a, b in x['swaps'] if x['id'] not in stay else []:
            if k not in F or o[k].count(a) != 1: print('  NOT SWAPPED', x['id'], k, '|', a, '->', b); continue
            o[k] = o[k].replace(a, b); print(x['id'], f'[{o["archetypeFamily"]}]', x['mark'] or '-', '|', a, '->', b)
    for kind in ('merc', 'thrall'):  # the drafts carry the marks too
        d = drafts(kind); [d[i].update(mark=by[i]['mark'] or '-') for i in d]; open(f'{D}/draft-{kind}.txt', 'w').write('\n'.join(' | '.join(x[c] for c in COL[kind]) for x in d.values()) + '\n')
    save(R); print(sum(bool(re.search(EAR, x['face'] + '; ' + x['clothes'])) for x in R), 'ears,', sum(bool(re.search(r'\bscar(s|red)?\b', x['face'])) for x in R), 'face scars after;', dict(Counter(x['mark'].split(':')[0] for x in R if x['mark'])))
def norm(x):
    """one spelling for the fixed words of a row"""
    x['clothingFamily'] = re.sub(r'^(non-revealing|uniform) (?=body|plain)', r'\1, ', x['clothingFamily'].replace('armoured', 'armored')); a, b = x['work'].split(':', 1); g = x['group'].removeprefix('thrall-')
    if x['kind'] == 'thrall': a = {'animal-handling': 'Animal Handling'}.get(g, g.capitalize())
    if isinstance(x['personality'], list): x['personality'] = ', '.join(x['personality'])
    x['work'] = a.replace('Animal handling', 'Animal Handling') + ':' + b; return x
def mend():
    """tables/TABLE/mend.json {id: what its outfit repeats} -> a new outfit for the same person (one Opus medium call)"""
    N = json.load(open(D + '/mend.json')); R = rows(); by = {x['id']: x for x in R}; kind = by[next(iter(N))]['kind']; F = ('clothes', 'clothingSubtype', 'lowerGarment', 'palette', 'restraint', 'keepsake')
    msg = ('EVERY OUTFIT OF THE TABLE:\n' + '\n'.join(f'{x["id"]} | {x["body"]} | {x.get("ragsCut") or x["clothingFamily"]} | {x["clothes"]}' for x in R) + '\n\nTHESE OUTFITS REPEAT ANOTHER. Give each person a new one that suits who he is: another main garment in another cut, a silhouette and accent nobody else in the table has. '
           'Keep the person, body, bulge, clothes kind, rags cut or clothing family, and the colour scheme. Change "restraint" only where its words no longer fit the clothes, and "keepsake" only where the note says so; nothing hangs over the lower garment of a large bulge.\n' + '\n'.join(json.dumps(by[i], ensure_ascii=False) + '\n  repeats: ' + w for i, w in N.items())
           + '\n\nRead the new outfits against each other and the table, then reply with one JSON object per person, each on ONE line: {"id", "clothes", "palette", and "clothingSubtype", "lowerGarment", "restraint", "keepsake" where the person has them}.')
    def go(): r = P.lastjson(ask(system(kind), msg, effort='medium')[0], len(N)); assert {x['id'] for x in r} == set(N); return r
    for x in tries(go, f'mend {len(N)}'): by[x['id']].update({k: x[k] for k in F if k in x and k in by[x['id']]}); print(x['id'], '|', x['clothes'], '|', by[x['id']].get('keepsake'))
    save(R)
def fill(kind, gk, new, d, kept):
    G = {g[1]: g for g in groups(kind)}; SYS = system(kind); R = rows(); wr = {}; old = {x['id']: x for x in R}
    def one(k):
        me = [i for i in ids(G[k]) if i in new]; sk = k.removeprefix('thrall-')
        near_ = [x for x in R if x['id'] not in new and (x['group'] in (k, sk) or x['archetypeFamily'] in {d[i]['family'] for i in me})]
        eg = next(x for x in R if x['kind'] == kind and x['id'] not in new and (x.get('bulge') == 'large' if GEN == 'man' else kind == 'merc' or x['clothesKind'] == 'worn-out' and x.get('keepsake'))); ks = [a for a in eg if a not in ('kind', 'group', 'job')]
        msg = ('THE NEW LOOKS OF THE TABLE, as drafted:\n' + '\n'.join(' | '.join(d[i][c] for c in COL[kind]) for i in new) + '\n\nTHE LOOKS THAT STAY and stand nearest to yours (the same job, or the same archetype family):\n' + '\n'.join(f'{x["id"]} | {x["archetypeFamily"]} | {x["twist"]} | {x["body"]} | {x["face"]} | {x["clothes"]} | {x["kit"]}' for x in near_)
               + f'\n\nYOUR JOB: write out these {len(me)} looks of "{G[k][2]}" in full:\n' + '\n'.join(' | '.join(d[i][c] for c in COL[kind]) for i in me)
               + '\n\nKeep each person, archetype family, body, bulge, clothing family and scheme of the draft' + (', the disposition, clothes kind and restraint weight too' if kind == 'thrall' else '') + '. Make each one a real, attractive person a player would want, clearly different in face, silhouette and outfit from the looks above. '
               'Write one JSON object per look, each on ONE line, with exactly these fields, in the manner of this finished row of the table (its form, never its content):\n' + json.dumps({a: eg[a] for a in ks}, ensure_ascii=False)
               + '\n"twist" is the draft\'s plain sentence. "personality": three to five plain traits. "name": the race, then what he is or was, in two or three plain words' + (', then "thrall"' if kind == 'thrall' else '') + '. "clothes": one line, concrete garments with their colours, fit and what shows. "work": the skill, a colon, the job in plain words. '
               + ('"before": his old job in 4 to 10 plain words. "clothesKind" is "rags" (then "ragsCut", and clothingFamily and clothingSubtype "") or "worn-out" (then both clothing fields, ragsCut ""). "restraint": one sentence or "none". "keepsake" may be "". ' if kind == 'thrall' else '') + '"lowerGarment" only with a large bulge: the lower garment\'s words exactly as they stand in "clothes". No pose, no place, no scenery.')
        def go():
            r = P.lastjson(ask(SYS, msg, effort='medium')[0], len(me)); assert [x['id'] for x in r] == me, [x['id'] for x in r]
            for x in r:
                x['clothingFamily'] = x['clothingFamily'].replace('armoured', 'armored'); assert len(x['palette']) == 3 and x['name'] and x['clothes'] and x['archetypeFamily'] == d[x['id']]['family'] and x['body'] == d[x['id']]['body'], x['id']; assert not set(ks) - {'lowerGarment'} - set(x), set(ks) - set(x)
            return r
        for x in tries(go, k): wr[x['id']] = {a: old[x['id']][a] for a in ('kind', 'group', 'job')} | x
        print(k, 'written', flush=True)
    t = time.time()
    with cf.ThreadPoolExecutor(6) as ex: list(ex.map(one, gk))
    assert set(wr) == set(new); save([norm(wr.get(x['id'], x)) for x in R]); f = f'{D}/draft-{kind}.txt'; dr = drafts(kind); by = {x['id']: x for x in rows(kind)}
    for i in dr: dr[i] = (d[i] if i in wr else dr[i]) | {'who': by[i]['twist']}
    open(f, 'w').write('\n'.join(' | '.join(x[c] for c in COL[kind]) for x in dr.values()) + '\n'); print(len(wr), kind, 'rows new', round(time.time() - t), 's', flush=True)
def audit():
    """the audit reader (Opus low, unit-art section 9) lists looks that read as the same man or the same outfit; one Opus medium call rewrites the lesser of each pair"""
    R = rows(); by = {x['id']: x for x in R}; keep = {k + '-1' for t, k in KEEP if t == T} | {os.path.basename(f)[:-4] for f in glob.glob(D + '/*/prompts/*.txt')}  # liked or already drawn looks stay
    sysm = ('You audit the unit character table of a fantasy mercenary game: one race and gender, every look a collectible character. The designer wants no two characters alike.\n'
            '- PERSONA: two looks are the same when a player who met both would say "that\'s the same guy again": the same archetype in the same kind of job with the same build and look. The sentences are plain on purpose, so similar wording alone is no repeat. Compare every pair inside each archetype family first, then across families.\n'
            '- OUTFIT: two outfits are the same when they draw as the same main garments in the same cut, recoloured (two open sleeveless vests over bare abs with tight breeches). Compare every pair of the same job first, then inside each clothing family. Shared garment types are fine; the silhouette, main garment, cut and accents must differ.\nReport only real repeats, the ones a player would notice, never a shared theme.')
    msg = '\n'.join(f'{x["id"]} | {x["name"]} | {x["archetypeFamily"]} | {x["twist"]} | {x["body"]} | {x["clothingFamily"] or "rags"}: {x["clothes"]}' for x in R) + '\n\nReply with one JSON object per repeat, each on ONE line, the look to change first: {"change": id, "like": id, "what": "persona" or "outfit", "why": up to 20 words}. Then one last line: END'
    txt, tok = ask(sysm, msg, effort='low'); F = [x for x in P_lines(txt) if x.get('change') in by and x.get('like') in by]
    for x in F:
        if x['change'] in keep: x['change'], x['like'] = x['like'], x['change']
    F = [x for x in F if x['change'] not in keep]
    json.dump(F, open(D + '/audit.json', 'w'), indent=1, ensure_ascii=False); print(len(F), 'repeats', tok, 'tokens'); [print(' ', x['what'], x['change'], '~', x['like'], '|', x['why']) for x in F]
    ch = defaultdict(list); [ch[x['change']].append(x) for x in F]
    def fix(kind):
        ii = [i for i in ch if by[i]['kind'] == kind]
        if not ii: return
        m = ('THE TABLE:\n' + '\n'.join(f'{x["id"]} | {x["name"]} | {x["archetypeFamily"]} | {x["twist"]} | {x["clothes"]}' for x in R if x['kind'] == kind) + '\n\nTHESE LOOKS READ AS A REPEAT OF ANOTHER. Rewrite each so it is clearly its own: a persona repeat becomes another kind of person (the plain sentence, personality, expression, and the name, kit and work where they follow), an outfit repeat a new outfit (another main garment or cut in the same clothing family). Keep id, archetype family, body, bulge, clothing family, face, fur and the colour scheme'
             + ('; for a thrall also the disposition, clothes kind and restraint weight' if kind == 'thrall' else '') + '. The new person or outfit must repeat nobody else in the table.\n' + '\n'.join(json.dumps(by[i], ensure_ascii=False) + '\n  repeats: ' + '; '.join(f'{x["what"]} of {x["like"]} ({x["why"]})' for x in ch[i]) for i in ii)
             + '\n\nReply with one JSON object per look, whole, the same fields, each on ONE line.')
        for x in tries(lambda: P.lastjson(ask(system(kind), m, effort='medium')[0], len(ii)), f'fix {len(ii)} {kind}'):
            o = by[x['id']]; assert x['archetypeFamily'] == o['archetypeFamily'] and x['body'] == o['body'], x['id']; o.update({k: v for k, v in x.items() if k not in ('kind', 'group', 'job', 'id', 'face')})
    with cf.ThreadPoolExecutor(2) as ex: list(ex.map(fix, ('merc', 'thrall')))
    save(R)
def P_lines(t):
    out = []
    for l in t.splitlines():
        try: out.append(json.loads(l.strip().rstrip(',')))
        except Exception: pass
    return [x for x in out if isinstance(x, dict)]
PLAIN = ('One simple, warm sentence that gives the picture of the person: his main trait, his race, what he does or fights with, and the manner he does it in. The designer\'s own example: "A cheerful wolfkin who fights with a greatsword as big as himself with a smile." '
         'More in that manner: "A cold wolfkin executioner who does any job as long as he is paid." / "A fatherly wolfkin cook who makes sure everyone has eaten." Ordinary words, the kind of thing anyone would say about him at a glance. '
         'No invented incident, no quirky habit, no odd detail or number, no pet name, no joke or punchline, no clever contrast.')
def plain(want=None):
    """the descriptions made plain and generic (the designer: "the descriptions are cheesy", "can you just make them more generic"); the look (face, body, clothes, colours) is not touched"""
    R = [x for x in rows() if not want or x['id'] in want]; F = ('twist', 'personality', 'before', 'work', 'kit')
    sysm = (f'You edit the short descriptions in the unit character table for {WORLD}. The designer finds them cheesy and wants them more generic.\n' + PLAIN
            + '\nFields: "twist": the one sentence, 9 to 18 words, opening in the way that suits him (not always "A <trait> <race> who"). "personality": three to five plain traits, comma separated ("calm, patient, protective"). "before" (thralls only): his old job, plainly, 4 to 10 words ("A coal miner who led a strike"). "work": the skill, a colon, then the job in 4 to 10 plain words. "kit": the same objects with their materials and colours, word for word where you can; drop only pet names and jokes.'
            ' Keep the archetype, the disposition, the job and the basic idea of each person. Two people may sound alike; that is fine.')
    def one(b):
        msg = '\n'.join(json.dumps({k: x[k] for k in ('id', 'name', 'archetypeFamily', 'disposition') + F if x.get(k)}, ensure_ascii=False) for x in b) + '\n\nReply with one JSON object per character, each on ONE line: {"id", "twist", "personality", "work", "kit", and "before" where it was given}.'
        def go():
            r = P.lastjson(ask(sysm, msg, effort='medium')[0], len(b)); assert [y['id'] for y in r] == [x['id'] for x in b]; return r
        for x, y in zip(b, tries(go, f'plain {b[0]["id"]}..')): x.update({k: y[k] for k in F if x.get(k) and y.get(k)})
    bs = [R[i:i + 44] for i in range(0, len(R), 44)]
    with cf.ThreadPoolExecutor(4) as ex: list(ex.map(one, bs))
    return R
def pics(want):
    """pose, place and faces for chosen rows (Opus low, the designer 2026-12-18: "for poses / sprites can just use opus low correct?"), then prompts; draw with P=tables/T/pics/prompts O=T ./pilot-draw.sh ID"""
    R = {x['id']: x for x in rows()}; P.OUT = D + '/pics'; os.makedirs(P.OUT + '/prompts', exist_ok=True); pick = [R[i] for i in want]
    json.dump(pick, open(P.OUT + '/table.json', 'w'), indent=1, ensure_ascii=False); P.UNITS[:] = [(T, x['kind'], x['job']) for x in pick]
    P.ask = lambda s, u, effort: ask(s, u, effort='low'); P.stage(); P.render()
BODY = {'bara': 'a towering bara build: massive pecs, sculpted abs, very broad shoulders, thick arms and thighs', 'hunk': 'an athletic hunk build: hard muscle, sculpted abs, strong shoulders, a narrow waist',
        'musclegut': 'a heavy musclegut build: big muscles with a big round belly, heavy shoulders, thick forearms', 'bear': 'a huge bear build: a broad barrel chest, thick arms, a heavy soft middle',
        'chubby': 'a chubby build: a big soft belly, full cheeks, little visible muscle', 'lean': 'a lean build: wiry muscle, long limbs', 'slender': "a slender build: long legs, a narrow waist, a dancer's light muscle", 'mature': 'a mature build: an older, solid, strong body'}  # mature: v5 unitart/write.ts  # never trimmed (pt 1767)
BODY |= {'slender': 'a tall, willowy build: long legs, a narrow waist, light muscle', 'curvy': 'a curvy hourglass build: a full bust, a clear waist, round hips', 'voluptuous': 'a voluptuous build: a very full bust, wide hips, soft strong thighs', 'athletic': 'an athletic build: toned, sporty muscle, firm shoulders, strong thighs', 'thick': 'a heavy-set, soft build: a round belly, broad hips and thighs'} if len(sys.argv) > 2 and GEN == 'woman' else {}  # unit-art section 3, "Women"
COVERED = ('non-revealing, plain', 'uniform, plain', 'military')  # clothes that hide the body: naming the abs drew a robed shrine keeper bare-chested (E-0614)
LOOKS = {'elf': 'pointed ears', 'orc': 'with tusks', 'catkin': 'human-skinned, with cat ears and a cat tail', 'wolfkin': 'human-skinned, with wolf ears and a wolf tail',
         'dragonkin': 'human-skinned, with dragon horns, a few scales and a thick scaled tail'}  # what the race shows on anyone who is no furry (unit-art section 3 table); humans show their people's name
BACK = 'Background: The painted scene fills the whole left panel right up to the top, bottom and left edges of the image and to the cyan line, with no margin or frame. In the right column, one flat solid magenta (#FF00FF) fills everything around each head and shoulders, with a clean dark outline round each portrait and no magenta light on the character.'  # the last line (D-1103 pts 1809, 1988, 1997; E-0619: real transparency left a haze behind the faces on 2 of 10, so they go on magenta, keyed by E-0619 facekey.py)
STYLE = lambda: '\n'.join(json.load(open(ROOT + '/v5/src/unitart/illustration-style.json')).values())  # Clean Cel B, the shared illustration block (art.md, pts 1793, 1794, 1801)
def lean(folder, want):
    """the picture prompts for chosen rows, lean (pts 1762, 1764, 1766-1768): one Opus low call writes the short lines from the full rows, code builds the prompt; draw with P=tables/T/FOLDER/prompts O=T-FOLDER ./pilot-draw.sh ID."""
    R = {x['id']: x for x in rows() + (json.load(open(D + '/extra.json')) if os.path.exists(D + '/extra.json') else [])}; pick = [R[i] for i in want]; O = f'{D}/{folder}'; os.makedirs(O + '/prompts', exist_ok=True)  # extra.json: looks written on request, not in the table yet
    sysm = (f'You write the short lines of splash-art prompts for finished characters of {WORLD}. An image model draws each from your words alone. Short, plain words draw best: say only what makes this person recognisable and let the model compose the rest.\n'
            '- "out": the outfit in about 20 words, read after "He wears": the main garments with their colours. A bare chest is said as "nothing over his bare chest but ...", or "... over his bare chest". Armour is said as closed armour: name the pieces that cover chest, belly, arms and legs, and never write "open" or "bare chest" for it. Light armour says it is shut and covers chest and belly down to the hips. If the bulge is large, the lower garment is a plain fitted one and nothing hangs over it.\n'
            '- "lower": only for a large bulge, the lower garment\'s words exactly as they stand in "out"; else "".\n- "res": the restraints in under 20 words, every piece named, or "".\n- "kit": the weapon, tool or companion in under 10 words, read after "He has".\n'
            '- "look": fur colours (with the chest and belly fur when they are bare), eyes, hair and his bold mark if he has one, under 25 words, read after "a furry anthro wolf:". No build: the code adds it.\n'
            '- "pose": ONE sentence, 12 to 22 words. The set leans dynamic: most open with "Dynamic action shot:" and name one big movement and what flies with it, for fighters, workers and thralls alike ("Dynamic action shot: he spins low, the great axe sweeping around him in a wide circle, his cloak and hair flying, eyes cold." / a cook tossing a pan of flames / a smith mid-blow, sparks flying). A quiet person may have a calm moment, with no "Dynamic action shot:". The movement comes from who he is and what he does, uses the kit he has, and no two in the batch move alike. A restrained man can only do what his restraints allow.\n'
            '- "place": the hour, the weather if outdoors, and a PLAIN place in common words, 6 to 14 words ("At dusk, in rain, in a war camp in the woods."). Never its specific look. It fits the moment; no place twice.\n'
            '- "faces": four, each 2 to 5 words: neutral, happy, angry, shocked, in this person\'s own way ("a cold, bored look", "a thin, sure smirk").\nEveryone is a grown adult. No text or numbers in the picture.')
    anthro = RACE in KINW and GEN == 'man'; kind = KINW[RACE] if anthro else LOOKS.get(RACE, '')
    if anthro: sysm = sysm.replace('a furry anthro wolf', kind).replace('fur colours', 'scale colours' if RACE == 'dragonkin' else 'fur colours')
    if not anthro: sysm = sysm.replace('fur colours (with the chest and belly fur when they are bare), eyes, hair', 'skin, hair, eyes').replace('read after "a furry anthro wolf:"', f'read after "{kind};"' if kind else 'read after the race').replace(' A bare chest is said as "nothing over his bare chest but ...", or "... over his bare chest".' if GEN == 'woman' else '\0', ' Every garment that covers her is named.')
    if GEN == 'woman': sysm = re.sub(r'- "lower":.*?else ""\.\n', '- "lower": always "".\n', sysm, flags=re.S).replace(' If the bulge is large, the lower garment is a plain fitted one and nothing hangs over it.', '')
    msg = '\n'.join(json.dumps({k: x[k] for k in ('id', 'name', 'twist', 'personality', 'job', 'disposition', 'face', 'clothingFamily', 'clothes', 'bulge', 'kit', 'restraint', 'keepsake', 'body', 'mark') if x.get(k)}, ensure_ascii=False) for x in pick) + '\n\nRead the poses and places against each other, then reply with one JSON object per character, each on ONE line: {"id", "out", "lower", "res", "kit", "look", "pose", "place", "faces"}.'
    def go():
        r = P.lastjson(ask(sysm, msg, effort='low')[0], len(want)); assert [x['id'] for x in r] == want
        for x in r: assert len(x['faces']) == 4 and (by(x).get('bulge') != 'large' or x['out'].count(x['lower']) == 1 and x['lower']), x['id']
        return r
    by = lambda x: R[x['id']]; L = tries(go, 'lean'); json.dump(L, open(O + '/lean.json', 'w'), indent=1, ensure_ascii=False)
    dot = lambda s: s.strip().rstrip('.') + '.'
    for x in L:
        r = by(x); out = x['out'].strip().rstrip('.')
        if r['kind'] == 'merc' and x['res']: out, x['res'] = out + ', ' + x['res'].strip().rstrip('.'), ''  # a merc wears no restraints: a collar in his clothes stays clothing
        if r.get('bulge') == 'large': out = out.replace(x['lower'], x['lower'] + P.BULGE); out = re.sub(re.escape(P.BULGE) + r'(?= )', lambda m: m.group(0) + ',', out)
        solo = os.environ.get('SPLASH') == '1'  # the splash alone, tall, no face column (the designer 2026-12-20: "just splash arts")
        p = ((f'A tall 2:3 anime game splash{", kemono" if anthro else ""}: a full painted scene to every edge, with his whole figure from head to feet. ' if solo else f'A square 1024 × 1024 PNG game asset sheet: an anime game splash{", kemono" if anthro else ""}. A thin vertical cyan (#00FFFF) line at 75% of the width splits it in two.\n'
             'Left: a full painted scene to every edge, with his whole figure from head to feet. ') + f'An attractive {r["name"]}, {"an" if RW[0] in "aeiouAEIOU" else "a"} {RW} man{", " + kind if kind else ""}{":" if anthro else ";"} {x["look"].strip().rstrip(".")}; {BODY[r["body"]].replace("sculpted abs, ", "") + (", all under the closed armour" if "heavy" in r["clothingFamily"] else "") if r["clothingFamily"].startswith("armored") else BODY[r["body"]].replace("sculpted abs, ", "") + ", all covered by his clothes" if r["clothingFamily"] in COVERED and not re.search("bare (?:furry )?(?:chest|abs|belly|stomach)", x["out"]) else BODY[r["body"]]}.{P.SCALES if RACE == "dragonkin" and anthro else ""} He is a grown adult with a mature adult face and adult proportions. He wears {out}.'
             + (f' Restraints: {dot(x["res"])}' if x['res'] else '') + f' He has {dot(x["kit"])} {dot(x["pose"])} {dot(x["place"])}\n'
             'In the right column: four isolated cutout portraits of the same man, stacked top to bottom, each tightly framed in its square. Close-ups of the head and shoulders. In all four portraits, keep the head level and turned 15° toward the left edge of the image, both eyes visible. A thin horizontal cyan line separates each square from the next. Top to bottom: '
             + '; '.join(f'{n} {f.strip().rstrip(".")}' for n, f in zip(('1 neutral:', '2 happy:', '3 serious and angry:', '4 shocked:'), x['faces'])) + '.\n'); p = fem(p.split('In the right column:')[0] if solo else p) + STYLE() + '\n' + ('' if solo else BACK + '\n')  # faces turned 15 degrees and numbered as in E-0589 01T (pt 1806); cutout wording and the background said last (pt 1809, E-0591 B, E-0614)
        open(f'{O}/prompts/{x["id"]}.txt', 'w').write(p); bad = re.findall(r'\b(petite|child\w*|teen\w*|slave|latex|denim)\b', p, re.I); print(x['id'], len(p.split()), 'words', bad or '', '\n  ', x['pose'], '\n  ', x['place'], '|', x['faces'])
def xrecolour():
    """tables/TABLE/xnear.json {id: [[who, palette]..]}: looks whose scheme is under 30 from the same job in another race (written by gender_fix.py --colours) get a new one, also 35 from every scheme of their own table (one Opus medium call)"""
    N = json.load(open(D + '/xnear.json')); R = rows('merc'); by = {x['id']: x for x in R}
    msg = ('EVERY SCHEME OF THIS TABLE:\n' + '\n'.join(f'{x["id"]}: ' + ', '.join(f'{a} {b}' for a, b in x['palette']) for x in R)
           + '\n\nThese looks have a colour scheme too close to the look of the same job in another race (mean RGB distance after the best matching; it must be at least 30 from those and at least 35 from every scheme of this table). Give each a clearly different scheme that still suits the person, the colouring of the face and the outfit. Change only colour words in "clothes" and "kit" and the palette.\n'
           + '\n'.join(json.dumps({k: by[i][k] for k in ('id', 'name', 'face', 'clothes', 'lowerGarment', 'kit', 'palette') if k in by[i]} | {'tooNear': o}, ensure_ascii=False) for i, o in N.items())
           + '\n\nReply with one JSON object per look, each on ONE line: {"id", "clothes", "kit", "palette", and "lowerGarment" where it was given}.')
    for x in tries(lambda: P.lastjson(ask(system('merc'), msg, effort='medium')[0], len(N)), f'xrecolour {len(N)}'): by[x['id']].update({k: v for k, v in x.items() if k in ('clothes', 'kit', 'palette', 'lowerGarment')})
    save(R); print('left in the table:', tooNear(R)); print('left across:', [(i, o[0], round(dist(by[i]['palette'], o[1]))) for i, oo in N.items() for o in oo if dist(by[i]['palette'], o[1]) < 30])
def rebalance(kind='merc'):
    """a finished table that drifted from the guide (southerner-woman, 2026-12-20): one Opus medium call reads the whole table against the guide and picks the fewest looks to change in body, clothing family or dress culture; then one Opus medium call a batch writes those looks again, the same person"""
    R = rows(); M = [x for x in R if x['kind'] == kind]; n = len(M); q = Q[T]; by = {x['id']: x for x in R}
    want = {'body': counts(q['body'], n), 'clothingFamily': counts({k: v for k, v in q['clothing'].items() if v}, sum(1 for x in M if x['clothingFamily']))}
    if HUM and kind == 'merc': own = round(.55 * n); want['dress'] = {B.OWN[RACE]: own} | {c: round((n - own) / 8) for c in B.CULTURES if c != B.OWN[RACE]}
    now = {f: dict(Counter(x.get(f) or 'rags' for x in M)) for f in want}
    gap = '\n'.join(f'{f}: ' + ', '.join(f'{k} {now[f].get(k, 0)} (guide {v})' for k, v in w.items()) for f, w in want.items())
    msg = ('THE TABLE:\n' + '\n'.join(f'{x["id"]} | {x["archetypeFamily"]} | {x["twist"]} | {x["body"]} | {x["clothingFamily"] or "rags"} | ' + (f'{x.get("dress")} dress | ' if 'dress' in want else '') + x['clothes'][:150] for x in M)
           + f'\n\nTHE COUNTS NOW, AND THE GUIDE:\n{gap}\n\nThis table drifted from the guide. Pick the fewest looks to change so that every count comes within about 2 of its guide. Change a look only where the new body, clothing family' + (' or dress culture (a traveller, an exile or a fashion; the face stays of her own people)' if 'dress' in want else '') + ' suits the person; keep each job varied. '
           'Reply with one JSON object per look to change, each on ONE line: {"id", and only the fields that change of "body", "clothingFamily"' + (', "dress"' if 'dress' in want else '') + '}. Then one last line: END')
    def plan():
        txt, tok = ask(system(kind), msg, effort='medium'); assert 'END' in txt[-200:], 'no END'; r = [x for x in P_lines(txt) if x.get('id') in by and by[x['id']]['kind'] == kind]; assert r; return r
    C = tries(plan, f'rebalance plan {kind}'); json.dump(C, open(f'{D}/rebalance-{kind}.json', 'w'), indent=1, ensure_ascii=False); print(len(C), 'looks to change', flush=True)
    after = {f: Counter(x.get(f) or 'rags' for x in M) for f in want}
    for c in C:
        for f in want:
            if f in c: after[f][by[c['id']].get(f) or 'rags'] -= 1; after[f][c[f]] += 1
    print('after the plan:', {f: dict(v) for f, v in after.items()}, flush=True)
    F = ('body', 'bodyText', 'clothingFamily', 'clothingSubtype', 'clothes', 'lowerGarment', 'palette', 'dress', 'restraint', 'keepsake')
    def batch(b):
        m = ('EVERY OUTFIT OF THE TABLE:\n' + '\n'.join(f'{x["id"]} | {x["body"]} | {x["clothingFamily"] or "rags"} | {x["clothes"]}' for x in R if x['kind'] == kind)
             + '\n\nTHESE LOOKS CHANGE ONLY WHERE SAID: the same person, name, archetype, face, kit and colour scheme. A new body means a new "bodyText" for it; a new clothing family or dress culture means new "clothes" and "clothingSubtype" in it, a main garment and silhouette nobody else in the table has; keep the scheme\'s colours (rename them if you like).\n'
             + '\n'.join(json.dumps(by[c['id']], ensure_ascii=False) + '\n  change to: ' + json.dumps({k: v for k, v in c.items() if k != 'id'}, ensure_ascii=False) for c in b)
             + '\n\nReply with one JSON object per look, each on ONE line: {"id", "body", "bodyText", "clothingFamily", "clothingSubtype", "clothes", "palette"' + (', "dress"' if 'dress' in want else '') + (', "lowerGarment" (its words exactly as in "clothes")' if GEN == 'man' else '') + '}.')
        def go(): r = P.lastjson(ask(system(kind), m, effort='medium')[0], len(b)); assert {x['id'] for x in r} == {c['id'] for c in b}; return r
        return tries(go, f'rebalance {len(b)}')
    B_ = [C[i:i + 15] for i in range(0, len(C), 15)]
    with cf.ThreadPoolExecutor(5) as ex: out = [x for r in ex.map(batch, B_) for x in r]
    for x in out:
        c = next(c for c in C if c['id'] == x['id']); x.update({k: v for k, v in c.items() if k != 'id'}); by[x['id']].update({k: x[k] for k in F if k in x and (k in by[x['id']] or k in c)}); print(x['id'], '|', x.get('body'), '|', x.get('dress'), '|', x['clothes'][:120])
    save(R)
if __name__ == '__main__':
    a = sys.argv[3:]; c = sys.argv[1]; sys.excepthook = lambda t, e, b: print('dry run, prompt in', os.environ['DRY']) if t is Dry else sys.__excepthook__(t, e, b)
    if c == 'write': lanes = int(a[-1]) if a and a[-1].isdigit() else 3; write([x for x in a if not x.isdigit() and x != 'all'], lanes)
    elif c == 'pics': pics(a)
    elif c == 'redo': redo(a)
    elif c == 'lean': lean(a[0], a[1:])
    elif c == 'rebalance': rebalance(*a)
    elif c == 'plain': new = {x['id']: x for x in plain(set(a))}; save([new.get(x['id'], x) for x in rows()])
    else: {'draft': draft, 'review': review, 'outfits': outfits, 'finish': finish, 'tidy': tidy, 'hair': hairs, 'tune': tune, 'audit': audit, 'recolour': recolour, 'mend': mend, 'marks': marks, 'check': check, 'rebalance': rebalance, 'xrecolour': xrecolour}[c]()

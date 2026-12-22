"""E-0564: the last read of a finished table (2026-12-22): one Opus low call a half table, for rows that contradict themselves (left by the redo, recolour, mend and armour passes) or break a rule. python3 final_read.py TABLE -> tables/TABLE/final-notes.json"""
import json, sys, concurrent.futures as cf
T = sys.argv[1]; sys.argv = ['unit_table.py', '', T]; import unit_table as U
R = U.rows(); W = [R[i:i + 77] for i in range(0, len(R), 77)]; ID = {x['id'] for x in R}
SYS = ('You are the last reader of a character table for a fantasy mercenary game, before it is final. Each row is one adult, attractive character: who they are, body, outfit, colours, what they carry. Report only real mistakes that would make an artist draw something wrong or that a player would find absurd:\n'
       '- "contradiction": two fields of the row cannot both be true (the kit names a garment, belt or sheath of an outfit they no longer wear; the face or body text and the outfit give the same thing two colours; the name, sentence or old life is another person or trade than the outfit and kit; the restraints name clothes that are not there).\n'
       '- "colour": the clothes do not hold the main colours of the palette.\n- "armour": an outfit in a family "armored" whose chest or belly is bare or open.\n- "rule": modern things, a childlike look or word, a missing hand or leg, ball gags or fetish gear (cloth and bit gags, muzzles and rope or strap harnesses on captives are fine), words to be written in the picture, a pose, place or moment in the outfit or kit.\n'
       'A thing at the hip needs no belt. "bodyText" is the body alone; it is wrong only where it calls a covered part bare. A small bare opening, a costume that is an odd choice, a blend of archetypes, a race in another race\'s dress and plain sentences are all fine. A trade a thrall does now may differ from the old life. When in doubt, leave it out.')
F = ('id', 'name', 'twist', 'personality', 'expression', 'face', 'body', 'bodyText', 'mark', 'bulge', 'clothingFamily', 'clothingSubtype', 'clothes', 'palette', 'kit', 'work', 'transform', 'disposition', 'before', 'restraint', 'jobPiece', 'keepsake')
def read(a):
    n, b = a; msg = '\n'.join(json.dumps({k: x[k] for k in F if x.get(k)}, ensure_ascii=False) for x in b) + '\n\nReply with one JSON object per mistake, each on ONE line: {"id", "what", "fields": [the field or fields to change], "why": up to 25 words}. Then one last line: END'
    def go():
        t, _ = U.ask(SYS, msg, effort='low'); assert 'END' in t[-200:], 'no END'; return [x for x in U.P_lines(t) if x.get('id') in ID]
    return U.tries(go, f'{T} {n}')
with cf.ThreadPoolExecutor(2) as ex: N = [x for r in ex.map(read, enumerate(W)) for x in r]
json.dump(N, open(U.D + '/final-notes.json', 'w'), indent=1, ensure_ascii=False)
for x in N: print(T, x['id'], '|', x['what'], x['fields'], '|', x['why'])

"""The third casting (the designer: "for each job that has both genders ensure at least 1 merc female and 1 merc male has it"): the classic RPG jobs the cast had before, that miss a merc of one sex. ROUND=mercs2 -> mercs2/cast.json
Left alone: vampire and golem maker (the designer: one is enough), king/queen, prince/princess, monk/nun, priestess, maid, barmaid (each its own sex), archaeologist and tomb raider (the treasure hunters cover them), plain trades."""
import os; os.environ['ROUND'] = 'mercs2'
from cast import *
PL = [l.split('|') for l in """highwayman|woman|a half mask or scarf over the face, a wide hat, a long riding coat, a pistol or two|dashing, cheeky or bitter
pickpocket|woman|nimble fingers, a hood, stolen purses, a small hooked blade|quick, sly, cheerful
star mage|woman|a night-blue robe with stars, constellations hanging in the air, a brass star globe|dreamy, wise or proud
apprentice mage|woman|a hat or robe too big for her, a plain staff, a spell going a little wrong; a grown woman|eager, clumsy or ambitious
war skald|woman|a horn or a harp beside an axe, furs, a song of deeds|loud, proud, northern in spirit
trap maker|woman|toothed traps, springs, wire and a tool roll|patient, sly, precise
grave robber|man|a spade, a shuttered lantern, looted rings and a mummy's gold mask|greedy, jumpy or jolly
grave robber|woman|a spade, a shuttered lantern, looted rings and an old crown|dry, greedy or daring
black-market fence|man|a coat lined with stolen goods, a weighing scale, a sly wink of gold|oily, friendly, careful
black-market fence|woman|rings on every finger, a locked casket, a loupe|smooth, charming, hard to cheat
guild master|man|a big fur-collared coat, a guild medal, a ring of keys, quest scrolls|gruff, fatherly or shrewd
guild master|woman|a tailored coat, a guild medal, a quest ledger|commanding, elegant or motherly
emperor|man|a tall crown, a heavy golden mantle, a sceptre|proud, fallen or far too calm""".split('\n')]
FIRST = J(ROOT + '/cast.json') + J(ROOT + '/mercs/cast.json'); taken = {i for f in glob.glob(ROOT + '/rows/*.json') + glob.glob(ROOT + '/mercs/rows/*.json') for i in J(f)}
sh = {tuple(k) for o in O if o['occ'] in ('shapeshifter', 'dragon rider') for k in o['ids']}; hold = {tuple(k) for q in F.values() if q['classic'] >= 2 and q['n'] <= 14 for k in q['ids']}; jobs = {'lore', 'leadership', 'negotiation', 'roguery', 'intimidation', 'survival', 'crafting', 'artistry'}
L = [k for k in A if kind(k) == 'merc' and not drawn(k) and k[1] not in taken and k not in sh and k not in hold and (trade(k) in BUILD or trade(k) in jobs)]; random.Random(33).shuffle(L); L = [k for k in L if trade(k) in ('roguery', 'leadership', 'negotiation')] + [k for k in L if trade(k) not in ('roguery', 'leadership', 'negotiation')][:560]
if __name__ == '__main__':
    print(len(PL), 'places', len(L), 'read', flush=True); had = {q['job']: [k for k in map(tuple, q['ids'])] for q in F.values()}
    SY = 'You cast a medieval-fantasy mercenary-company game: hundreds of finished mercenaries, each with a body, a face, a temper and a skill that stay as they are. You find the people who ought to have been a classic role-playing-game job all along.'
    msg = 'THE PLACES: job | man or woman | how a player knows it | the kind of person it usually is\n' + '\n'.join(map(' | '.join, PL)) + '\n\nWHO HAS THESE JOBS ALREADY; the new ones differ clearly from them:\n' + '\n'.join(f"{j} | {k[1]} | {R[k]['twist']}" for j in {p[0] for p in PL} | {'fence'} for k in had.get(j, [])[:8] if k in R) + '\n\nOTHERS WHO JUST CHANGED, their looks are taken:\n' + '\n'.join(f"{x['job']} | {x['becomes']}" for x in FIRST if '/thrall-' not in x['id']) + '\n\nTHE MERCS: id | name | temper family | body | who they are | what they carry\n' + '\n'.join(f"{k[1]} | {R[k]['name']} | {R[k]['archetypeFamily']} | {R[k]['body']} | {R[k]['twist'][:120]} | {R[k]['kit'][:70]}" for k in L) + '''\n\nCast a mercenary for each place. Choose the one person who would make the player say "of course": their temper, body, people and fighting style or work skill already lean that way, so that only their trade, clothes and gear have to be told anew. The id shows race, gender and style or skill, and that stays. Fill every place; all are grown adults.
- Spread the races. The people of one job differ in race and temper. Muscular men, curvy women and handsome or pretty faces are what players love, where the job allows it.
- Prefer people whose present trade is the most ordinary or the most repeated; leave a person who is already special as they are.
Reply with one JSON object on ONE line for each place, in order: {"job": "...", "sex": "man|woman", "id": "...", "why": "in 5 to 15 words, why this person", "becomes": "the new person in one plain sentence, 12 to 25 words, the way the 'who they are' lines are written"}.'''
    ids = {k[1] for k in L}
    def go():
        q = [json.loads(l) for l in P.ask(SY, msg, effort='medium', writes=False)[0].split('\n') if l.strip().startswith('{')]; assert [(x['job'], x['sex']) for x in q] == [(p[0], p[1]) for p in PL], 'places'; assert all(x['id'] in ids and x['sex'] == x['id'].split('/')[0].split('-')[1] for x in q), 'id'; assert len({x['id'] for x in q}) == len(q); return q
    q = P.tries(go, 'cast mercs2'); [x.update(note=next(p[2] for p in PL if (p[0], p[1]) == (x['job'], x['sex']))) for x in q]; json.dump(q, open(ME + '/cast.json', 'w'), indent=0, ensure_ascii=False); [json.dump([], open(f'{ME}/{f}.json', 'w')) for f in ('trades', 'bells')]
    for x in q: print(f"{x['job']} | {x['id']} | {x['becomes']} | {x['why']}")

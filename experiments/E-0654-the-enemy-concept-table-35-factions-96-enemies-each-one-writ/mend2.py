"""the repeats of again.py's eldritch replaced by other ideas: python3 -B mend2.py"""
import faction as F, remake as K, again as A
i = 'eldritch'; R = F.J(f'{F.HERE}/table/{i}.json')
IDS = ['area-damage-wizard-elite-a', 'support-mage-boss-b', 'single-target-wizard-boss-a', 'shooter-normal-b', 'support-mage-elite-b', 'area-damage-wizard-elite-b', 'artillerist-normal-b', 'balanced-fighter-elite-a', 'thrower-elite-a']
K.KIND[i] = A.KIND[i] + '\nTHE ROWS YOU GET repeat an idea another row already has (a bishop with a flower head, a lighthouse, a stag, a bell, a whale, a burst knight, a fused crew). Give each a wholly different thing that was taken and remade, one that nobody in the list has, and that still fights in its role.'
G = [x for x in R if x['id'] in IDS]; N = {x['id']: x for x in K.half(i, R, 'repeats', G)}
F.save([N.get(x['id'], x) for x in R], f'table/{i}.json'); [print(x['id'], '|', x['member'], '|', x['who'], '|', x['look']) for x in N.values()]

"""one row written again by its faction's writer: python3 -B fixone.py FACTION ID "what is wrong" "instead" """
import sys, faction as F
i, k, w, s = sys.argv[1:]; f = f'table/{i}.json'; F.save(F.mend(i, F.J(f'{F.HERE}/{f}'), [{'id': k, 'wrong': w, 'instead': s}], F.KF, True, i + ' fix'), f); print([x for x in F.J(f'{F.HERE}/{f}') if x['id'] == k][0])

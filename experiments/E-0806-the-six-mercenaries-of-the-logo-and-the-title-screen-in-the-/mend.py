"""What the fresh reader (raw/read.txt) and Claude changed by hand in the rows and the picture lines; runs once, before `draw_new.py prompts`"""
import json; R, S = json.load(open('pilot/rows.json')), json.load(open('pilot/splash.json'))
def sw(d, k, a, b): assert a in d[k], (k, a); d[k] = d[k].replace(a, b)
w, e, g = 'wolfkin-man/single-weapon-7', 'elf-woman/bow-7', 'wolfkin-man/two-handed-heavy-9'
R[w]['name'] = 'Wolfkin white-maned swordsman'; R[e]['name'] = 'Elf rooftop archer'
S[w].update(plan='Charging up the snowy rubble, sword swept back', shape='walk or stride', pose='He charges low up a snowy slope of rubble, his sword swept back behind him, with a wild open-mouthed battle grin, his face turned to the viewer, eyes on the viewer.')
sw(S[e], 'place', 'church roof', 'rooftop'); sw(S[g], 'kit', 'a broad plain greatsword', 'a broad plain greatsword, an empty back scabbard')
json.dump(R, open('pilot/rows.json', 'w'), indent=1, ensure_ascii=False); json.dump(S, open('pilot/splash.json', 'w'), indent=1, ensure_ascii=False)

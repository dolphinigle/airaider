"""What the drawn splashes show and the rows did not say yet; runs once, after the pictures (then `draw_new.py prompts` again, so that prompt and picture agree)"""
import json; R, S = json.load(open('pilot/rows.json')), json.load(open('pilot/splash.json'))
def sw(d, k, a, b): assert a in d[k], (k, a); d[k] = d[k].replace(a, b)
e, h = 'elf-woman/bow-7', 'westerner-man/single-weapon-7'
sw(R[e], 'clothes', 'fitted dark brown trousers', 'a long moss-green cloak with a yellow pattern along its edge, fitted dark brown trousers'); sw(S[e], 'out', 'fitted dark brown trousers', 'a long moss-green cloak patterned in yellow, fitted dark brown trousers')
sw(R[h], 'face', 'tousled medium-length light brown hair', 'short, tousled light brown hair'); sw(S[h], 'look', 'tousled medium-length light brown hair', 'short, tousled light brown hair')
json.dump(R, open('pilot/rows.json', 'w'), indent=1, ensure_ascii=False); json.dump(S, open('pilot/splash.json', 'w'), indent=1, ensure_ascii=False)

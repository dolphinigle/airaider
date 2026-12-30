"""Titles that named the wrong sex: a men-only story with "She", a women-only one with "He" (found by the readers of the men-only and mixed pictures, 2026-12-29). Called by finalize.py."""
import json
T = {'e2644-2': 'Eight Under the Cover', 'e6493-1': 'Six Glass Rubies Before His', 'e3526-1': 'He Hisses at Him', 'e3832-2': 'She Pulled Them All Out', 'e3903-1': 'He Smoked Them Out', 'e4285-1': 'He Talked Softly to Him', 'e5059-1': 'The Root He Showed Him', 'e3196-3': 'She Stumbled Against the Window', 'e3913-4': 'She Stayed Behind Alone', 'e2515-2': 'She Always Got Up', 'e2713-2': 'She Threw a Boot', 'e3335-2': 'She Kept Us Out Too', 'e3495-2': 'She Bandaged the Left Leg', 'e3958-2': 'She Waited There All Night', 'e4183-2': 'One Shouted, One Wrote', 'e4209-2': 'How Much Can She Carry?', 'e4273-2': 'She Took It by the Rope', 'e4395-2': "She Didn't Say How Much", 'e5100-2': 'She Scrubbed Until Midnight'}
def put_in(p='table/final/four.jsonl'):
    L = [json.loads(l) for l in open(p)]; n = 0
    for e in L:
        for c in e['cards']:
            if t := T.get(f"{e['id']}-{c['v']}"): n += c['title'] != t; c['title'] = t
    open(p, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L)); print(n, 'titles put right')
if __name__ == '__main__': put_in()

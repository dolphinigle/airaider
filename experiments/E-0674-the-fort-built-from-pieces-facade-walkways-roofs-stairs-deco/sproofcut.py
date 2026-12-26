"""Cut every sprite-style roof into the kit.  python3 sproofcut.py 1|2 (a tier); prints the ones whose width or foot is off"""
import json, os, io, contextlib, re, subprocess, sys
if __name__ == '__main__':
    import pieces3 as Q, cut2 as C; f = 'raw/kit/kit3.json'; T = [i for i in json.load(open('raw/kit/crowns.json')) if i[-1] not in 'wp']; one = [i for i in T if i[:3] != 't2-'] if sys.argv[1] == '1' else []; two = [i for i in T if i[:3] == 't2-'] if sys.argv[1] == '2' else []
    K = Q.crowns(one) if one else C.roofs(two); J = json.load(open(f)); old = json.load(open('raw/kit/kit3-before-jag.json'))
    for k, v in sorted(K.items()):
        o = old.get(k)
        if o and (abs(o[0]-v[0]) > 130 or abs(o[2]-v[2]) > 90): print('CHECK', k, o, v)
    J.update(K); [J.pop(k) for k in list(J) if k.endswith('crown-5s')]; json.dump(J, open(f, 'w')); print(len(K), 'roof pieces')

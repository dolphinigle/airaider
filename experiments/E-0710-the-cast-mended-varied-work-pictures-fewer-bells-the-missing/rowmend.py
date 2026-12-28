"""The reader's finds, mended by hand (rows-read.json). python3 -B rowmend.py"""
import json, glob, re
M = [('orc-woman/thrall-dark-2', 'bodyText', "lightly muscled gardener's arms", 'lightly muscled arms'), ('orc-woman/thrall-dark-2', 'name', 'Orc night-nurse thrall', 'Orc fever-ward nurse thrall'),
 ('orc-woman/thrall-dark-1', 'bodyText', 'firm forearms from kneading dough', 'firm forearms'), ('orc-woman/smithing-4', 'face', ', each with one small bronze bell earring', ', each with one small plain gold stud'),
 ('southerner-man/dual-wield-1', 'face', 'deep-set still dark brown eyes under straight heavy brows', 'his eyes always hidden behind a dark blindfold that glows faintly green, straight heavy brows above it'),
 ('catkin-man/thrall-melee-unorthodox-1', 'restraint', r'.*', 'A heavy iron cuff on each wrist, the two joined by a long, slack iron chain that lets his arms swing wide, with a rough rawhide cord collar round his neck.'),
 ('northerner-man/thrall-blood-2', 'restraint', 'the two joined by a rough iron chain', 'each trailing a few broken links of chain, his arms free to draw'),
 ('southerner-man/thrall-athletics-3', 'restraint', 'Rough cord binds his thick wrists together, biting into the heavy forearms that hold the bucket ropes', 'Rough cord is knotted round each thick wrist, the two joined by an arm\'s length of slack rope'),
 ('wolfkin-woman/thrall-spirit-2', 'work', 'plucks a harp', 'plucks her crane-necked lute'), ('westerner-man/thrall-lightning-1', 'kit', 'hanging at his belt, crackling', 'upright on the end of his neck plank beside one fist, crackling'),
 ('catkin-man/spirit-unorthodox-3', 'face', 'small brass bells tied into thin braids', 'thin braids tied with magenta thread'), ('easterner-man/faith-4', 'twist', 'never shows his face', 'never shows his eyes'),
 ('southerner-woman/thrall-artistry-4', 'kit', 'a pair of brass finger cymbals', 'a sheer cream dance veil edged in old gold, trailing from both hands'),
 ('easterner-man/ranged-unorthodox-3', 'face', 'a Chinese face', 'a Japanese face'), ('easterner-woman/thrall-holy-2', 'face', 'a Chinese face', 'a Japanese face'), ('easterner-man/thrall-two-handed-heavy-2', 'face', 'a Korean face', 'a Japanese face'), ('southerner-man/thrall-weapon-and-shield-2', 'face', 'a Desert face', 'a Mediterranean face'),
 ('catkin-man/thrall-animal-handling-4', 'name', 'Catkin ox-driver thrall', 'Catkin gentle ox-team thrall'), ('catkin-man/thrall-animal-handling-2', 'name', 'Catkin goatherd thrall', 'Catkin scowling goatherd thrall'), ('catkin-man/thrall-fae-2', 'name', 'Catkin goatherd thrall', 'Catkin fairy-goatherd thrall'), ('dragonkin-man/thrall-two-handed-graceful-2', 'name', 'Dragonkin temple-guard thrall', 'Dragonkin temple-gate sentinel thrall'), ('elf-woman/thrall-spirit-unorthodox-2', 'name', 'Elf butcher thrall', 'Elf bone-hand butcher thrall')]
n = 0; NAT = 'Chinese|Japanese|Korean|Mediterranean|Desert|Island|Indian|Tribal|Nordic|Slavic|European|Roman'
for f in glob.glob('rows/*.json'):
    D = json.load(open(f))
    for i, k, a, b in M:
        if i in D:
            if a == '.*': D[i][k] = b
            elif b not in D[i][k]: assert a in D[i][k], (i, k, a); D[i][k] = D[i][k].replace(a, b)
            n += 1
    for i, x in D.items():
        t = set(re.findall(NAT, x['twist'])); u = set(re.findall(NAT, x['face'])); g = re.search(r"\w*\s?\bbells?\b(?!-)", ' '.join(str(v) for v in x.values()))
        if t and u and not t & u: print('nation', i, t, u)
        if g: print('bell', i, g.group(0))
    json.dump(D, open(f, 'w'), indent=0, ensure_ascii=False)
print(n, 'mended of', len(M))

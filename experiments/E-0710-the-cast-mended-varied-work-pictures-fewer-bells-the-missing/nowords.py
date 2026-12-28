"""Young animals, ridden animals and chapels out of the sprite lines still to draw (D-1103: "mentions of children even in animal bad"). python3 nowords.py"""
import json,glob,re,os
H=os.path.dirname(os.path.abspath(__file__)); EX=os.path.dirname(H); T=glob.glob(EX+'/E-0646-*/table')[0]
S=[l.split(' | ') for l in '''elf-man/melee-natural-or-beast-1 celebrate | overhead in both hands like a cub, | high overhead in both hands,
elf-man/thrall-animal-handling-1 a | sitting young lion | sitting lion
elf-man/thrall-animal-handling-1 b | sitting young lion | sitting lion
elf-man/thrall-intimidation-5 leisure | fluffy owlet | small fluffy owl
southerner-man/animal-handling-1 idle | a small elephant calf's trunk | a small elephant's trunk
southerner-man/faith-1 leisure | small kid goat | small goat
southerner-man/spirit-nature-1 celebrate | bleating kid goat | small bleating goat
southerner-man/thrall-animal-handling-3 idle | A young hawk | A hawk
westerner-man/animal-companion-3 who | big fawn mastiff pup | big fawn mastiff
westerner-man/animal-companion-3 idle | big mastiff pup | big mastiff
westerner-man/animal-companion-3 sad | mastiff pup | mastiff
westerner-man/animal-companion-3 leisure | tiny gosling | small grey goose
westerner-man/animal-companion-3 a | mastiff pup | mastiff
westerner-man/animal-companion-3 b | mastiff pup | mastiff
westerner-man/ranged-unorthodox-2 leisure | small young falcon | small falcon
westerner-man/survival-2 a | young hare | small hare
westerner-man/survival-2 b | young hare | small hare
westerner-man/thrall-ranged-3 sad | lamb's wool | sheep's wool
westerner-man/thrall-ranged-3 celebrate | skips high like a spring lamb, arms flung wide, lambswool tuft | skips high, arms flung wide, the wool tuft
orc-man/draconic-2 sad | his young dragon's neck | his small dragon's neck
easterner-man/melee-natural-or-beast-2 idle | a small white lamb riding across his shoulders | a small white sheep lying across his shoulders
easterner-man/melee-natural-or-beast-2 sad | a tiny lamb bell in his palm | a tuft of white wool in his palm
easterner-man/melee-natural-or-beast-2 leisure | the lamb | the small white sheep
easterner-man/melee-natural-or-beast-2 surprised | the lamb | the small white sheep
easterner-man/melee-natural-or-beast-2 celebrate | the lamb | the small white sheep
easterner-man/melee-natural-or-beast-2 carry | Small white lamb | Small white sheep
orc-woman/crafting-3 idle | on her hip like a child | on her hip
orc-woman/thrall-animal-handling-5 leisure | fluffy owlet | small fluffy owl
catkin-man/smithing-3 who | open baby-green shirt | open pale-green shirt
catkin-man/thrall-animal-handling-2 celebrate | like a young goat | like a goat
catkin-man/unarmed-2 who | a young lion-like wrestler | a lion-like wrestler
easterner-woman/thrall-animal-handling-1 leisure | tiny kid goat | small goat
easterner-woman/thrall-animal-handling-3 leisure | a small calf's forehead | a cow's forehead
easterner-woman/thrall-animal-handling-5 a | small colt | small pony
easterner-woman/thrall-animal-handling-5 b | small colt | small pony
northerner-man/animal-handling-2 idle | kid goat | small goat
northerner-man/animal-handling-2 celebrate | happy kid goat | small happy goat
northerner-man/animal-handling-5 idle | begging seal pup | begging seal
northerner-man/draconic-4 b | the young dragon | the small dragon
northerner-man/thrall-animal-handling-1 leisure | tiny howling wolf pup | howling wolf
northerner-man/thrall-animal-handling-5 a | small colt | small pony
northerner-man/thrall-animal-handling-5 b | small colt | small pony
northerner-woman/melee-natural-or-beast-4 leisure | fluffy owlet | small fluffy owl
dragonkin-man/nature-1 sad | a tuft of calf's wool | a tuft of cow's hair
wolfkin-woman/animal-handling-3 celebrate | like a colt | like a pony
wolfkin-woman/animal-handling-3 a | small colt's | small pony's
wolfkin-woman/animal-handling-3 b | small colt's | small pony's
southerner-woman/animal-handling-4 rest | tiny sleeping elephant calf | small sleeping elephant
southerner-woman/animal-handling-4 carry | calf's trunk | elephant's trunk
elf-man/thrall-spirit-5 leisure | tiny chapel | tiny castle
elf-woman/holy-3 who | chapel-blue | soft-blue
elf-woman/thrall-spirit-2 who | chapel-brown | dark-brown
catkin-man/thrall-crafting-2 leisure | small wooden cross-shaped puzzle | small round wooden puzzle
northerner-man/faith-2 rest | small church chair | small wooden chair
westerner-woman/blood-2 leisure | shaped like a chapel window | shaped like a flower
westerner-woman/holy-1 who | chapel nurse | temple nurse
catkin-woman/thrall-animal-handling-3 celebrate | She rides a small trotting lion, one fist punched high into the air, cheering. | She skips beside a small trotting lion, one fist punched high into the air, cheering.
westerner-man/draconic-2 celebrate | He rides standing on his leaping dragon's back, arms loose and wide, grinning. | He leaps high beside his leaping dragon, arms loose and wide, grinning.'''.split('\n')]
F={}; n=0
for a,old,new in S:
    i,f=a.rsplit(' ',1); t,k=i.split('/'); p=f'{T}/{t}.json'; F.setdefault(p,json.load(open(p))); x=next(y for y in F[p] if y['id']==k)['art']
    if old in x[f]: x[f]=x[f].replace(old,new); n+=1
    elif new not in x[f]: print('NOT FOUND',i,f,x[f])
for p,q in F.items(): json.dump(q,open(p,'w'),indent=1,ensure_ascii=False)
print(n,'of',len(S))

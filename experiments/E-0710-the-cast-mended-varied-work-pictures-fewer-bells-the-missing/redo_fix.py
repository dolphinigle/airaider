"""The redrawn men's prompts: young animals grown, no chapel (standing rules): python3 -B redo_fix.py"""
import re,json,os
E={'southerner-man/thrall-spirit-5':[('calf-sized','knee-high')],'southerner-man/thrall-spirit-4':[('calf-sized','knee-high')],
'southerner-man/melee-natural-or-beast-2':[('a buffalo calf','a small grown buffalo cow')],
'easterner-man/animal-handling-1':[('a piglet','a small grown pig'),('a sleepy piglet','a sleepy small grown pig')],
'southerner-man/draconic-4':[('a young teal','a small teal')],
'easterner-man/thrall-tailoring-1':[('a small kitten','a small grown cat'),('a kitten','a small grown cat')],
'wolfkin-man/intimidation-3':[('a tiny grey kitten','a small grown grey cat'),('the kitten','the cat')],
'wolfkin-man/thrall-negotiation-1':[('a small lamb','a small grown sheep')],
'wolfkin-man/smithing-3':[('like a baby','like a treasure')],'dragonkin-man/animal-companion-2':[('like a baby','like a treasure')],'westerner-man/draconic-3':[('like a huge baby','like a huge sack')],
'dragonkin-man/weapon-and-shield-2':[('two baby goats','two small grown goats')],
'northerner-man/animal-handling-1':[('lamb-rearing ',''),('a tiny lamb','a small grown sheep')],
'northerner-man/thrall-ranged-4':[('a kitten','a grown cat')],'elf-man/thrall-mining-4':[('two little clay boys','two little clay men')],
'westerner-man/survival-2':[('a young hare','a grown hare')],
'orc-man/thrall-animal-handling-2':[('piglet-farmer','pig-farmer'),('a small pink piglet','a small grown pink pig'),('soapy piglet','soapy small grown pig'),('piglet-like','pig-like')],
'catkin-man/holy-4':[("his saint's shrine",'a lion-headed bronze statue'),("a stone chapel before a candlelit saint's statue",'a round stone hall before the candlelit statue')],
'southerner-man/faith-3':[('a small plastered chapel','a small plastered prayer room')]}
BAD=r'\b(buffalo calf|calf-sized|kittens?|lambs?|lamb-\w+|piglets?|baby(?!-)|clay boys|young|chapel|saint\'s)\b'
if __name__=='__main__':
    ME=os.path.dirname(os.path.abspath(__file__))
    for i,L in E.items():
        f=f"{ME}/prompts/redo-{i.replace('/','~')}.txt"; t=open(f).read()
        for a,b in L: t=t.replace(a,b)
        open(f,'w').write(t); m=re.findall(BAD,t); m and print('LEFT',i,m)
# the clothes are only clothes: the old line that pointed the painter at a man's crotch is taken out
CLOTHES=re.compile(r"[ ,]*(?:whose|the|its|their|with (?:a|the))? ?crotch area bulges,? hiding a large genital inside (?:it|them),? smooth and rounded,? never outlining its shape",re.I)
if __name__=='__main__':
    import glob; n=0; left=[]
    for f in glob.glob(ME+'/prompts/redo-*.txt'):
        t=open(f).read(); w=CLOTHES.sub('',t)
        if w!=t: open(f,'w').write(w); n+=1
        m=re.search(r'.{0,60}(?:genital|crotch|bulg).{0,80}',w)
        if m: left.append((os.path.basename(f),m[0]))
    print('clothes line out of',n,'left',len(left)); print(*left[:15],sep='\n')

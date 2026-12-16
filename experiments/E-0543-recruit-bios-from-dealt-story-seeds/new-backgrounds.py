import re,collections
src=open('/home/irvan/airaider/4/v5/src/engine/data/content.ts').read()
blk=src[src.index('export const BACKGROUNDS:'):]; blk=blk[:blk.index('};')]
old={a or b:re.findall(r"'([^']+)'",c) for a,b,c in re.findall(r"(?:'([^']+)'|(\b[A-Z]\w+)): \[([^\]]+)\]",blk)}
new={'Miner':['Mining','Athletics'],'Mason':['Mining','Crafting'],'Carpenter':['Crafting','Athletics'],'Tailor':['Tailoring','Negotiation'],'Weaver':['Tailoring','Artistry'],'Servant':['Cooking','Tailoring'],'Tinker':['Crafting','Smithing','Tailoring'],'Jeweler':['Smithing','Crafting','Negotiation'],'Armorer':['Smithing','Melee'],'Engineer':['Smithing','Mining','Alchemy'],'Innkeeper':['Cooking','Negotiation'],'Butcher':['Cooking','Animal Handling','Melee'],'Brewer':['Alchemy','Cooking'],'Shepherd':['Animal Handling','Nature'],'Stablehand':['Animal Handling','Athletics'],'Beast Tamer':['Animal Handling','Intimidation'],'Fisherman':['Survival','Athletics'],'Explorer':['Survival','Lore'],'Scout':['Survival','Ranged'],'Herbalist':['Nature','Doctor','Alchemy'],'Medic':['Doctor','Survival'],'Gardener':['Nature','Artistry'],'Dancer':['Artistry','Athletics'],'Painter':['Artistry','Crafting'],'Fortune Teller':['Spirit','Negotiation'],'Exorcist':['Spirit','Magic'],'Cultist':['Magic','Spirit'],'Pirate':['Melee','Roguery','Athletics'],'Smuggler':['Roguery','Survival'],'Gladiator':['Melee','Athletics'],'Jailer':['Intimidation','Leadership'],'Teacher':['Lore','Leadership'],'Village Chief':['Leadership','Negotiation']}
c=collections.defaultdict(list)
for k,v in {**old,**new}.items():
    for s in v:c[s].append(k)
print(len(old),len(new)); print({k:(sum(s in old for s in v),len(v)) for k,v in sorted(c.items(),key=lambda x:len(x[1]))})

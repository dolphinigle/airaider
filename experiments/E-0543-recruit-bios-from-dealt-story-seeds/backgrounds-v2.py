"""E-0543: the background list after the designer's picks (2026-12-16): Nomad, Fighter, Attendant (Steward, maid), Physician -> Healer, Artisan -> Craftsman. Counts each skill's backgrounds."""
import collections
BG={'Soldier':'Melee, Ranged','Officer':'Leadership, Melee','Knight':'Melee, Leadership, Animal Handling','Mercenary':'Melee, Ranged, Intimidation','Fighter':'Melee, Athletics, Ranged','Thug':'Intimidation, Melee','Bandit':'Intimidation, Ranged, Survival','Jailer':'Intimidation, Leadership','Assassin':'Roguery, Alchemy, Ranged','Thief':'Roguery, Athletics',
'Farmer':'Nature, Animal Handling, Cooking','Hunter':'Ranged, Survival, Animal Handling','Nomad':'Animal Handling, Survival, Nature','Wanderer':'Survival, Athletics, Lore','Sailor':'Athletics, Survival','Laborer':'Athletics, Mining','Freed Thrall':'Athletics, Mining, Cooking',
'Smith':'Smithing, Mining','Craftsman':'Crafting, Smithing, Tailoring','Engineer':'Crafting, Smithing, Mining','Tailor':'Tailoring, Negotiation, Artistry','Cook':'Cooking, Alchemy','Attendant':'Cooking, Tailoring, Negotiation','Merchant':'Negotiation, Roguery',
'Scholar':'Lore, Alchemy','Scientist':'Alchemy, Lore, Doctor','Healer':'Doctor, Alchemy, Nature','Apprentice':'Magic, Lore','Wizard':'Magic, Lore','Witch':'Magic, Alchemy, Spirit','Priest':'Spirit, Doctor, Lore','Monk':'Spirit, Lore, Melee','Shaman':'Spirit, Nature, Doctor',
'Noble':'Leadership, Negotiation, Melee','Official':'Leadership, Negotiation, Lore','Courtier':'Negotiation, Roguery, Artistry','Entertainer':'Artistry, Athletics, Animal Handling','Artist':'Artistry, Crafting'}
c=collections.defaultdict(list)
for k,v in BG.items():
    for s in v.split(', '): c[s].append(k)
if __name__=='__main__':
    print(len(BG)); [print(len(v),k,v) for k,v in sorted(c.items(),key=lambda x:len(x[1]))]

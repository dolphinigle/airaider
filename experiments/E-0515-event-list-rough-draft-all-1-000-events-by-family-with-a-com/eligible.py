# E-0515: which events a kind of company can ever see (rough): each event's hard requirements read from its trigger text (the fort's
# biome, thralls, captives, a building that must stand, factions, a Prestige standing, Nightmare), checked against a play-style profile.
import re, json
BIOMES = ['forest','hills','mountains','waterside','desert','riverlands','plains','volcanic','tundra','taiga','marsh','savanna','jungle']
BUILDINGS = ["Library","Colosseum","Salon","Tournament Grounds","Museum","Garden","Zoo","Guild Hall","Armory","Port","Farm","Pasture","Hunter's Lodge","Work Yard","Mine","Workshop","Tailor","Smithy","Alchemy Lab","Apothecary","Kitchen","Brewery","Shrine","Mage Tower","Scriptorium","Atelier","Mess Hall","Tavern","Bathhouse","Laundry","Infirmary","Common Room","Dormitory","Prison","Torture Chamber","Thrall Mess","Discipline Yard","Captive Yard","Captive Market","Broker's Hall","War Room","Arsenal","Inn","Reliquary","Training Ground","Training Pit","Market","Contracts Office","Warehouse","Embassy"]
FACTION_WORDS = ['favour','Kingdom','Jarldom','Horde','Dragon Throne','Isles','Tribes','Elven Woods','faction','emissary','envoy','alliance','war between','Trade war','Cold war']
EARLY = {"Library","Garden","War Room","Arsenal","Contracts Office","Warehouse","Mess Hall","Dormitory","Farm","Work Yard","Hunter's Lodge","Pasture","Kitchen","Market","Inn","Tavern","Training Ground","Workshop","Tailor","Laundry","Infirmary","Shrine","Apothecary"}
CAPTIVE_B = {"Prison","Torture Chamber","Thrall Mess","Discipline Yard","Captive Yard","Captive Market","Broker's Hall","Training Pit"}
ALL = set(BUILDINGS)
PROFILES = [
  ('Early merc company, forest fort (T1-T2, no thralls, no Embassy yet)', dict(biome='forest', thralls=False, captives=False, factions=False, prestige=False, nightmare=False, built=EARLY)),
  ('Forest thrall company, mid game (Prison, Torture Chamber, Training Pit, thralls and captives)', dict(biome='forest', thralls=True, captives=True, factions=True, prestige=True, nightmare=False, built=EARLY | CAPTIVE_B | {"Embassy","Brewery","Smithy","Mine","Common Room","Bathhouse"})),
  ('Waterside merc company, late game, no thralls or captives', dict(biome='waterside', thralls=False, captives=False, factions=True, prestige=True, nightmare=True, built=ALL - CAPTIVE_B)),
  ('Desert captive trader, mid game (Captive Market, Broker\'s Hall)', dict(biome='desert', thralls=True, captives=True, factions=True, prestige=True, nightmare=False, built=EARLY | CAPTIVE_B | {"Embassy","Mine","Smithy"})),
  ('Tundra fort, everything built, late game', dict(biome='tundra', thralls=True, captives=True, factions=True, prestige=True, nightmare=True, built=ALL)),
]
def needs(e):
    t = ' · '.join(e.get('triggers', []))
    tl = t.lower()
    biomes = set()
    for m in re.finditer(r"biome[^·]*", tl):
        biomes |= {b for b in BIOMES if b in m.group(0)}
    thr = bool(re.search(r"\bthralls?\b", tl.replace('freed thrall', ''))) or 'thrall mess' in tl
    cap = 'captive' in tl and 'captive market' not in tl or 'captive held' in tl
    built = {b for b in BUILDINGS if b.lower() in tl}
    fac = any(w.lower() in tl for w in FACTION_WORDS)
    pre = 'prestige standing' in tl or 'standing:' in tl
    nm = 'nightmare' in tl
    return dict(biomes=biomes, thralls=thr, captives=cap, built=built, factions=fac, prestige=pre, nightmare=nm)
def fits(n, p):
    if n['biomes'] and p['biome'] not in n['biomes']: return False
    if n['thralls'] and not p['thralls']: return False
    if n['captives'] and not p['captives']: return False
    if n['factions'] and not p['factions']: return False
    if n['prestige'] and not p['prestige']: return False
    if n['nightmare'] and not p['nightmare']: return False
    return n['built'] <= p['built']
def table(ev):
    rows = []
    for name, p in PROFILES:
        c = {s: 0 for s in range(1, 6)}
        for e in ev:
            if fits(needs(e), p): c[e['star']] += 1
        rows.append((name, c, sum(c.values())))
    gen = {k: sum(1 for e in ev if needs(e)[k]) for k in ['thralls', 'captives', 'factions', 'prestige']}
    gen['biome'] = sum(1 for e in ev if needs(e)['biomes'])
    gen['building'] = sum(1 for e in ev if needs(e)['built'])
    gen['none'] = sum(1 for e in ev if not any(needs(e)[k] for k in ['thralls','captives','factions','prestige','nightmare','biomes','built']))
    return rows, gen

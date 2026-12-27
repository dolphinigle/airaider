"""Two events for the region of each faction, slice of life, one of 1★ and one of 2★ (the designer, 2026-12-28; D-1103 points 2908, 3191). The trigger: our fort stands in that faction's region of the world map.
The same writer and checks as lands.py, with its own table l02.    EVD=table/run/ RUN=1 python3 regions.py deal | plan | show | read"""
import collections, json, sys
import lands as L
rd = L.rd; L.NAME = 'l02'; L.D = 'table/run/'
WHO = dict(jarldom='the Northern Jarldom', kingdom='the Western Kingdom', empire='the Eastern Empire', isles='the Southern Isles', tribes='the Wolfkin Tribes', bazaar='the Catfolk Bazaar', woods='the Elven Woods', throne='the Dragon Throne', horde='the Orc Horde')
L.NEW = {k: (2, []) for k in WHO}; L.NEEDS = {k: f'our fort stands in the region of {n}' for k, n in WHO.items()}
# v5 factions.ts, mercs.md "Their looks" and E-0704 areas.py in short: the ordinary people of a region and their ways. One region holds several kinds of land, so none is named
L.LOOK = dict(
 jarldom='northerners, Nordic and Slavic in their ways: sailors, fishers, smiths and fighters under a Jarl. They settle a quarrel with steel, keep their word, sing of deeds, drink mead, sweat in bath houses and jump into cold water after.',
 kingdom='westerners of a medieval kingdom with a King: knights, squires, farmers, millers, abbeys without any faith named, noble houses. Good manners, fine clothes, tournaments, long talks, everything under seal, tolls and old laws.',
 empire='easterners, Chinese, Japanese and Korean in their ways, under an Empress: scholars, physicians, tea masters, potters, mages, clerks. A letter and a stamp for everything, great care, lanterns, kites, painted screens, politeness that never says no.',
 isles='southerners, Persian and Polynesian in their ways, under a Prince of the Isles: sailors, traders, potters, dancers, fishers. Sun, music, feasts that go on for days, a guest is always fed, boats with painted eyes, haggling with a laugh.',
 tribes='wolfkin who follow the hunt and move camp with the seasons, under a Chieftain: hunters, tanners, drummers. They howl together at night, share the kill, wrestle for fun, know people by their smell, trust whoever has bled beside them.',
 bazaar='catfolk traders of a huge oasis market under a Bazaar Master: rug sellers, tea sellers, fences, caravan drivers, fortune tellers, acrobats. Everything has a price and every price is a game; naps at noon, business after dark, a secret for a secret.',
 woods='elves under an Elder: archers, sages, singers, gardeners, weavers, woodcarvers. They live very long, are never in a hurry, ask a tree before they cut it, keep old songs and old lists of who did what, and find others loud.',
 throne='dragonkin houses under a Hoardlord: smiths, gem cutters, appraisers, brewers, guards. Proud, and everybody has a hoard, however small; they weigh and write down the price of everything, love heat, polish what they own, and never forget a debt or a gift.',
 horde='orc warbands on the move under a Warchief: raiders, beast riders, butchers, slavers, drummers. Loud, blunt, hungry; they respect whoever fights or eats well, settle who leads by winning, bet on everything, sell what they take, people too.')
def old():
    X = [e for e in rd('table/final/four.jsonl') if any(n.split(' ', 1)[1] in e['needs'] for n in WHO.values()) and not e['src'].startswith('l0')]
    return X
def before(name):
    A, B = [], []
    for e in old(): (B if any(w['t'] in ('relation', 'brewing') for w in e['when']) else A).append(e)
    return ('\n\nThe game has these events about the factions already, about how much they like us, their envoys and our debts. Yours are other ones: none of these moments comes again. A loose likeness is no fault, and a plain natural story is worth more than an unusual one.\n' + '\n'.join(f"- [{e['needs']}] [{e['star']}★ {e['side']}, {e['effect']}] " + ' / '.join(f"{c['title']}: {c['text']}" for c in e['cards']) for e in A)
        + '\n\nAnd these about their wars, trade and spying, a line each:\n' + '\n'.join(f"- {e['needs']}: {e['general']} [{e['effect']}]" for e in B))
def deal():
    K = list(WHO); S = [dict(kind='drawn', cat='The factions', row='Our fort stands in the region of a faction', star=s, side='good', cast='nobody named', seed=f'Our fort stands in the region of {WHO[k]}, among {L.LOOK[k].split(",")[0].split(" ")[0]}: a small thing out of the daily life of its ordinary people.', pick='', own='', thing=k, season='') for s in (1, 2) for k in K]
    S = [{**S[i], 'n': n} for n, i in enumerate(sorted(range(18), key=lambda i: (i * 7) % 19), 1)]
    json.dump(S, open('table/run/l02-deal.json', 'w'), indent=0, ensure_ascii=False); print(len(S), [(s['n'], s['thing'], s['star']) for s in S])
def lore(S): return ('\n\nEvery event of this table comes up because of whose region our fort stands in. They are slices of life: what it is like to have these people for neighbours. An ordinary day, ordinary people of the region (a fisher, two millers, a tea seller), one of their customs, habits, feasts, games, laws or worries, and how our mercs are drawn into it. It is plain in the words that it happens because we live among them, and in another faction\'s region the story could not happen. The people and their ways:\n' + '\n'.join(f'- {WHO[k]}: {x}' for k, x in L.LOOK.items())
    + '\n\nThe trigger is only that our fort stands in the region. So a story holds whether the faction likes us or hates us, in peace and in war: no ruler, no envoy, no favour, no war, no trade treaty. A region holds several kinds of land, and any week can be the one: name no landscape, no weather, no snow, no harvest and no season. Neighbours may be named by their people once ("the northerners next door"), then by what they do; our own mercs never by their people.'
    + '\n\nThe mix, as a guide: about 13 of the 18 are good. Each faction has one event of 1★ and one of 2★, and the two are about different sides of its life; one of a faction\'s two may be bad. A 1★ is a small moment, a 2★ is something that week is remembered for. At most five of the 18 bring nothing but Morale; the others bring or cost goods, gold, work, XP, a need, the quest\'s pay, a recruit, a captive, a relic. A good comes out of these people and this story, and no good comes twice in the table. The peoples are never a joke or a stupid cliche: they are neighbours, with good reasons for what they do.'
    + '\nNo young animals, no children, and nobody and nothing we could be fond of dies.')
L.before, L.LORE, L.old = before, lore, old
if __name__ == '__main__': dict(deal=deal, plan=L.make_plan, show=L.show, read=L.read, reread=L.reread, refill=lambda: L.refill(' '.join(sys.argv[2:])))[sys.argv[1]]()

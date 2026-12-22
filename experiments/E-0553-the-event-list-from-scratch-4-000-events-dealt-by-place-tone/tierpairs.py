"""Prestige tier-ups, two a region: one from the region's faction, one not about the faction (the designer, 2026-12-22: "have two per region sounds fun.
one from the faction, one not about the faction"). Each results from us being that famous (D-1103 point 1965). python3 tierpairs.py -> table/ideas/tierpairs-raw.jsonl"""
import json, os
from llm import ask, lines
import guide
POT, REC, CAP, REL = 'a healing potion', 'a recruit: somebody who comes to join us', 'a captive: a prisoner who ends up in our hands', 'a relic'
R = [(2, 'Obscure', 'people know that somebody lives in the fort, and nobody knows who', POT, 'the Northern Jarldom (northerners, a Jarl, a snow city)', 'snowy mountains'),
 (3, 'Noticed', 'people have noticed that there is a new company', REC, 'the Elven Woods (elves, a city in great trees)', 'a vast green forest'),
 (5, 'Familiar', 'the people around here know our faces', REC, 'the Southern Isles (southerners, a Prince, a harbour city)', 'tropical coast and islands'),
 (8, 'Reputable', 'everyone knows that we keep our word', CAP, 'the Orc Horde (orcs, a Warchief, a war camp always on the move)', 'wide dry plains'),
 (10, 'Popular', 'ordinary people love us', CAP, 'the Western Kingdom (westerners, a King, towns and farms)', 'green farmland and rivers'),
 (12, 'Prominent', 'we count among the important and powerful', REL, 'the Eastern Empire (easterners, an Empress, a palace)', 'misty hills and rice fields'),
 (14, 'Famous', 'strangers everywhere know our name and our faces', REL, 'the Catfolk Bazaar (catfolk, a Bazaar Master, a desert market)', 'a hot desert'),
 (17, 'Illustrious', 'we are spoken of with the great heroes of history', REL, 'the Wolfkin Tribes (wolfkin, a Chieftain, hunting camps)', 'a deep, cold forest'),
 (20, 'Legendary', 'we are a living legend, the highest a company can climb', REL, 'the Dragon Throne (dragonkin, a ruler, golden vaults in a mountain)', 'high red mountains')]
DONE = [(3, 'faction', 'Talk of the New Company', 'The elves of the Elven Woods have noticed that there is a new company in the old fort, and they are all talking about it. Somebody looking for work heard them, and came to our gate to ask for a place.'),
 (10, 'faction', 'They Brought the Thief to Us', "We are more popular in the Western Kingdom than the King's own guards. When a village caught a thief this week, nobody called the guards. They tied the thief up and brought the prisoner to us instead."),
 (14, 'faction', 'Dolls of Our Mercs', 'We are so famous that a stall at the Catfolk Bazaar has started selling little dolls of our mercs. They were sold out by noon. The stallholder has never earned so much, and gave us a relic as our share.'),
 (20, 'faction', 'Carved Beside the Legends', 'The Dragon Throne carves its greatest legends into the walls of its great hall. This week the carvers finished a new one, and it is about us. The ruler invited us to see it, and gave us a relic to take home.')]
SYS = 'You write events for a fantasy RPG in which the player runs a mercenary company in a fort. The mercs are its fighters and workers; the thralls are captives it owns and puts to work. Each week one event comes up as a card: a picture, a title and a short text.\n\n' + guide.text()
have = {(t, k) for t, k, *_ in DONE}
Q = ('Fame is the climb of the whole game. When the company reaches a new step, its name says how famous we are now (Noticed, Popular, Famous, Legendary), and one event shows what comes of it: something that happens because we are now that famous. The whole question is: what would really happen to a company like that?\n\nEvery land has two events for a step. The faction one comes from the faction that rules the land: its people, its leader, its ways; it is named once. The other one has nothing to do with the faction: it happens in the same land, and it comes from anybody else who has heard of us or not heard of us (a singer, a rival company, robbers, a pilgrim, a hermit, a monster hunter, a painter, an innkeeper and so on).\n\nThese four are agreed with the designer and are the level to match, never told again:\n'
 + '\n'.join(f'- tier {t}, {k}: {a}: {b}' for t, k, a, b in DONE) + '\n\nWrite these fourteen:\n'
 + '\n'.join(f'- tier {t}, {n} ({w}). Kind: {k}. ' + (f'The faction: {f}.' if k == 'faction' else f'The land: {l}; leave out {f.split(" (")[0]}.') + f' What we get: {g}.' for t, n, w, g, f, l in R for k in ('faction', 'other') if (t, k) not in have)
 + '\n\nIt could only happen at exactly that step: not to a company less known, and it would be too small for one better known. How famous we are is plain in the words, and the wording differs each time; the word prestige is never used. What we get comes out of the story, never a present for no reason. A relic is an ancient treasure whose kind we do not know yet: call it a relic. A recruit or a prisoner is not described by race, sex or skill. No {A}: the story is about the whole company, "we". No quoted speech. Everyone is an adult.\n\nPlan all fourteen side by side first, so that no two share a moment, a kind of giver or a wording.'
 + '\n\nOne JSON line an event and nothing else:\n{"tier":2,"fame":"Obscure","kind":"faction or other","title":"two to five words, what happened","text":"25 to 40 words, two or three sentences, the last one says what we got","mood":"one word"}')
if __name__ == '__main__':
    assert not os.path.exists('table/ideas/tierpairs-raw.jsonl'); t, n = ask(SYS, Q, 'medium'); E = lines(t)
    open('table/ideas/tierpairs-raw.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E)); print(len(E), n)
    for e in E: print(f'{e["tier"]} {e["fame"]} {e["kind"]} | {e["title"]} | {e["text"]} ({len(e["text"].split())}) | {e["mood"]}')

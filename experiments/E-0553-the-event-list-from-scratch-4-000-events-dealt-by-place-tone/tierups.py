"""The Prestige tier-up events, a sample: nine tiers up the ladder, each in another region (the designer, 2026-12-22: "you are missing the prestige tier up event").
python3 tierups.py -> table/ideas/tierups-raw.jsonl. How well we are known at each tier: D-1103 point 1611; the gifts: E-0539 README."""
import json, os
from llm import ask, lines
import guide
F = [(2, 'Obscure', 'the Elven Woods (elves; a city in great trees)', 'people have seen that somebody lives in the fort, and nobody knows who we are', 'a healing potion'),
 (4, 'Mentioned', 'the Northern Jarldom (northerners; a snow city in the mountains, a Jarl)', 'our name comes up now and then', 'a relic'),
 (5, 'Familiar', 'the Southern Isles (southerners; a tropical harbour city, a Prince)', 'the people around here know our faces', 'a recruit: somebody who comes to join us'),
 (8, 'Reputable', 'the Orc Horde (orcs; a war camp always on the move, a Warchief)', 'our word is trusted', 'a captive: a prisoner given into our hands'),
 (10, 'Popular', 'the Western Kingdom (westerners; towns, farms and a royal castle, a King)', 'crowds cheer when we ride in', 'a captive: a prisoner given into our hands'),
 (12, 'Prominent', 'the Eastern Empire (easterners; an imperial palace, an Empress)', 'we sit among the great houses', 'a relic'),
 (14, 'Famous', 'the Catfolk Bazaar (catfolk; a market at a desert oasis, a Bazaar Master)', 'people travel a long way just to look at us', 'a relic'),
 (17, 'Illustrious', 'the Wolfkin Tribes (wolfkin; hunting camps in the deep forest, a Chieftain)', 'we are given an honour only the great names of the past had', 'a relic'),
 (20, 'Legendary', 'the Dragon Throne (dragonkin; golden vaults inside a mountain, a dragonkin ruler)', 'we are a living legend, the highest a company can climb', 'a relic')]
SYS = 'You write events for a fantasy RPG in which the player runs a mercenary company in a fort. The mercs are its fighters and workers; the thralls are captives it owns and puts to work. Each week one event comes up as a card: a picture, a title and a short text.\n\n' + guide.text()
Q = ('Fame is the climb of the whole game: a company starts Unknown and can end Legendary. Each time the company becomes more famous, one event marks it. It shows how people treat us now, and the people of the land our fort stands in bring us a gift because of it. The player has worked weeks for this moment, so it is a proud one, and it grows: small and plain at the bottom, splendid at the top.\n\nWrite one event for each of these nine steps:\n'
 + '\n'.join(f'- tier {t}, {n}. Where we are: {p}. How well we are known: {k}. The gift: {g}.' for t, n, p, k, g in F)
 + '\n\nWhat happens comes from that people and their ways, and it could only happen to a company exactly this well known. The gift has its reason in the story, and the last sentence gives it. A relic is an ancient treasure whose kind we do not know yet: call it a relic. A recruit or a prisoner is not described by race, sex or trade. The people and their land are named once. No {A} here: the story is about the whole company, "we". No quoted speech.'
 + '\n\nPlan all nine side by side first, so that no two share a moment, a gesture or a wording; read in order they are one climb. The agreed events in the guide are the level to match and are never told again. Everyone is an adult.'
 + '\n\nOne JSON line an event and nothing else:\n{"tier":2,"fame":"Obscure","title":"two to five words, what happened","text":"25 to 40 words, two or three sentences, the last one says what we were given","mood":"one word"}')
if __name__ == '__main__':
    assert not os.path.exists('table/ideas/tierups-raw.jsonl'); t, n = ask(SYS, Q, 'medium'); E = lines(t)
    open('table/ideas/tierups-raw.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E)); print(len(E), n)
    for e in E: print(f'{e["tier"]} {e["fame"]} | {e["title"]} | {e["text"]} ({len(e["text"].split())}) | {e["mood"]}')

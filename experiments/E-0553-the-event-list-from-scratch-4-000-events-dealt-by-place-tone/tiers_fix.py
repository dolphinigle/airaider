"""My rewrites after the read of all 342 (table/tiers/full.jsonl), one pass: repeats inside a land, close twins, unclear lines."""
import json, os
F, O = 'faction', 'other'; f = 'table/tiers/full.jsonl'
N = {
(2,'SW',O): ('The Herders Made a Bet', 'Herders on the plains saw smoke from our fort, and nobody could say who lives there. They made a bet on it and came to ask. The one who had guessed fighters won, and gave us a healing potion from the prize.'),
(4,'SE',O): ('Buried by the Sandstorm', 'A sandstorm buried half a caravan. One camel driver remembered hearing our name once, and ran to our fort for help. We dug all day and saved the goods, and they paid us with a relic from one of the bales.'),
(4,'CE',O): (None, 'A mountain began to spit fire above a village that had too few carts. Somebody remembered hearing of our company and its wagons, and sent for us. We brought everyone down safely, and they gave us the relic from their shrine.'),
(5,'SW',F): (None, 'Somebody in the Orc Horde cheered loudly for the challenger who fought the Warchief, and the challenger lost. It was time to leave fast, and ours were the only familiar faces outside the camp. We have a new recruit.'),
(6,'WE',F): ('Our Banner on the Hill', 'Raiders had surrounded a castle in the Western Kingdom. We came over the hill, and they recognized the mark on our banner and ran before we could draw a sword. The lord of the castle thanked us with a relic.'),
(6,'SE',F): ('Behind the Curtain', 'The best things at the Catfolk Bazaar are sold behind a curtain, and the guards let in only people they recognize. This week they knew our mark at once, and lifted the curtain. We came home with a relic.'),
(7,'NW',O): ('He Said He Was One of Us', 'Robbers stopped a pedlar in the forest, and he told them that he works for us. Everyone here knows who we are, so they let him go. He came to confess the lie, and thanked us with a relic.'),
(7,'SW',F): (None, 'Every orc knows who lives here, so the bravest dare in the Orc Horde is to knock on our gate at night and run. We caught one proud warrior at it, who gave us a relic so that nobody would hear of it.'),
(9,'CE',O): (None, 'Another company had been hired to clear fire lizards out of a mine. When we rode up, they stepped aside out of respect, and left us both the job and the pay. We drove the lizards out, and earned the promised relic.'),
(13,'CE',O): (None, 'Even abroad, people tell how our fort has never fallen. A foreign king wanted to know how we do it, and sent a spy to dig a tunnel under our walls. We heard the digging, and took a prisoner.'),
(13,'SW',F): ('The Buyer in the Cage', 'Abroad they talk so much about our battles that a foreign slaver wanted to own one of our mercs. The slaver came to the Orc Horde to order one. The Warchief respects good fighters, and gave us the slaver instead, as a prisoner.'),
(14,'NW',F): (None, 'A far-off town locked up a warrior of the Wolfkin Tribes as a raider. But we are so famous that our picture hangs there, and he stands beside us in it. They freed him, and his tribe gave us a relic.'),
(14,'NW',O): ('Asleep by the Road', 'One of our mercs fell asleep beside the forest road. Strangers passing by knew that famous face at once, and left gifts on tiptoe. The merc woke up next to a whole pile, and there was a relic in it.'),
(14,'CE',O): ('He Said He Knew Us', 'At a mountain inn, a traveller was telling everyone how he once fought beside us, and showed a relic that we gave him. But everybody there knew our famous faces, and we were standing behind him. He turned red, and gave us the relic.'),
(15,'NO',F): ('One Guest Would Not Drink', 'The Jarl of the Northern Jarldom held a feast for our victories, and everyone lifted a cup to us. One guest would not drink, and we saw why: the barrel was poisoned. We stopped the others, and the Jarl gave us the prisoner.'),
(15,'EA',O): (None, 'A teahouse storyteller tells of our greatest battle, one part a night, and the whole town comes to listen. A rich listener could not wait, and kidnapped him to hear the end. We freed him, and took the kidnapper prisoner.'),
(15,'SE',O): ('The Camel with Our Name', 'People love us so much that there are songs, sweets and even a racing camel with our name. Before the great race somebody put a sleeping potion in its water. The furious crowd found the culprit, and brought us the prisoner.'),
(16,'NE',F): ("Past the Elven Archers", "The archers of the Elven Woods say that only the best fighters alive could sneak past them, so they asked us to try. That night we knocked on the Elder's door. The Elder laughed, and gave us a relic for it."),
(17,'EA',F): (None, 'Scholars of the Eastern Empire say that nobody becomes this great by chance. They searched their oldest books, and decided that we descend from the great heroes of history. As the heirs, we were given a relic one of them left.'),
(17,'SO',O): ('The Grave on the Island', 'For five hundred years, one family has guarded the grave of a great hero on a small island, waiting for somebody as great. Now they say the wait is over. They rowed to our fort, and gave us his relic.'),
(18,'NW',O): ('No Reflection', 'A vampire can enter a house only if it is invited. We are known in every land and invited everywhere, so it tried to join us in disguise. Then we saw that it had no reflection, and now it is our prisoner.'),
(18,'EA',O): (None, 'Every land in the world has a spy watching us, all in the same teahouse. One of them planned to poison us. But the other rulers all hope to hire us one day, so their spies brought us the poisoner as a prisoner.'),
(18,'SE',F): ('News About Us', 'Merchants from every land meet at the Catfolk Bazaar, and all of them want to hear news about us. A pickpocket told them some, and emptied their purses while they listened. The Bazaar Master handed us the thief as a prisoner.'),
(18,'SE',O): (None, "People in every land know our name, and somebody wanted to be known like that too. So the fool climbed the desert's greatest statue with a hammer, to be remembered for breaking it. We got there in time, and took a prisoner."),
(18,'WE',F): ('Letters from Every Land', 'Rulers from every land write to the Western Kingdom, asking the King how to hire us. Somebody at court kept the letters and the gold that came with them. The King found out, and gave us the thief as a prisoner.'),
(19,'CE',F): ('Cheap, for a Fairy Tale', 'Far away, people think we are only a fairy tale. At a market there, an appraiser of the Dragon Throne saw a relic said to be ours. Nobody believed it, so it was cheap. He bought it, and sold it to us.'),
(20,'NE',F): ('The Oldest Tree Flowered', 'The oldest tree of the Elven Woods had not flowered since the world was young. When we walked under it today, it did, and the elves say that it knew living legends. In the first flower lay a relic, and the Elder gave it to us.'),
(20,'SW',F): (None, 'The Warchief asked us for one honour: that the whole Orc Horde may ride behind living legends once. A hundred thousand orcs followed us to the grave of the first Warchief. There we were given the relic that no orc may touch.')}
E = [json.loads(l) for l in open(f)]
for e in E:
    k = (e['tier'], e['land'], e['kind'])
    if k in N: t, x = N.pop(k); e['text'] = x; e['title'] = t or e['title']
assert not N, N
open(f + '.new', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E)); os.replace(f + '.new', f)

"""My rewrites after the read of all 342 (table/tiers/full.jsonl), the second and last pass (the first: tiers_fix.py): unclear lines, long texts."""
import json, os
F, O = 'faction', 'other'; f = 'table/tiers/full.jsonl'
N = {
(2,'SW',O): (None, 'Herders on the plains saw smoke from our fort, and nobody could say who lives there. They made a bet and came to ask. The one who had guessed fighters won, and shared the prize with us, a healing potion.'),
(2,'SW',F): (None, 'Raiders of the Orc Horde heard that somebody lives in our fort, but not who. They crept up at night to look, saw armed mercs on the wall, and ran so fast that they dropped a healing potion.'),
(4,'CE',F): (None, 'A proud lord of the Dragon Throne was ashamed of the giant rats in his vault. He had heard our name only once, so he hired us, hoping nobody would find out. We killed them all, and he paid with a relic.'),
(5,'NO',O): ('The Same Rope Bridge', 'Every week we cross the same rope bridge in the mountains, and so does somebody else. By now we know each other by sight. First we nodded, then we talked, and this week we came home with a new recruit.'),
(7,'NE',F): (None, 'Everyone in the Elven Woods knows of us, even the oldest elves, who have not climbed down from the great trees in centuries. They wanted to see a merc once. The Elder asked us up for a visit, and paid us with a relic.'),
(7,'SE',F): ('The Fence Brought Them Back', None),
(7,'SW',F): (None, 'Every orc knows who lives here, so the bravest dare in the Orc Horde is to knock on our gate at night and run. We caught one proud warrior, who gave us a relic so that nobody would hear of it.'),
(9,'CE',O): (None, 'Another company had been hired to clear fire lizards out of a mine. When we rode up, they stepped aside out of respect, and left us both the job and the pay. We drove the lizards out, and earned a relic.'),
(11,'WE',F): (None, 'Everyone at court in the Western Kingdom wants to look like our mercs now. One noble boasts of his battles, but his face is so perfect that nobody believes him. He paid us a relic for a practice duel and one real scar.'),
(13,'SW',F): (None, 'Abroad they talk so much about our battles that a foreign slaver wanted to own one of our mercs, and came to the Orc Horde to order one. The Warchief respects good fighters, and gave us the slaver instead, as a prisoner.'),
(14,'CE',O): (None, 'At a mountain inn, a traveller boasted that he had fought beside us, and showed a relic as proof. But everybody there knew our famous faces, and we were standing right behind him. He turned red, and gave us the relic.'),
(14,'NW',F): (None, 'A far-off town locked up a warrior of the Wolfkin Tribes as a raider. But we are so famous that a painting of our battles hangs there, and he fights beside us in it. They freed him, and his tribe gave us a relic.'),
(14,'SO',F): (None, "Pirates had been flying the flag of the Southern Isles, so foreign ports turned the Prince's ships away. Then we stood at the bow, and every port knew our famous faces and let them in. Our share of the profit was a relic."),
(15,'NO',F): (None, 'The Jarl of the Northern Jarldom held a feast for our victories. Everyone lifted a cup to us but one guest, who turned pale when we offered ours. The barrel was poisoned, and the Jarl gave us the poisoner as a prisoner.'),
(15,'WE',F): (None, "The King of the Western Kingdom had his knights act out our most celebrated battle in the castle yard. The noble playing our beaten enemy refused to lose, and wounded three of them. The King gave us the prisoner."),
(18,'EA',O): (None, 'Every land in the world has a spy watching us, all in the same teahouse. One of them planned to poison us. But the other rulers hope to hire us one day, so their spies brought us the poisoner as a prisoner.'),
(18,'NW',O): (None, 'A vampire can enter a house only if it is invited. We are known in every land and invited everywhere, so it tried to join us in disguise. We saw that it had no reflection, and now it is our prisoner.'),
(18,'SE',O): (None, "People in every land know our name, and somebody was jealous. To be known everywhere too, the fool climbed the desert's greatest statue with a hammer, to break it. We got there in time, and took a prisoner."),
(19,'CE',F): (None, 'Far away, people think we are only a fairy tale. An appraiser of the Dragon Throne saw a relic from our tale at a market there, very cheap, as nobody believed in it. He bought it, and sold it to us for the same price.'),
(19,'SO',F): (None, 'On a far island we are heroes from an old tale, and every year the people throw a relic into the sea for us. This time a trade captain of the Southern Isles offered to deliver it, and brought us the relic.'),
(20,'NE',F): (None, 'The oldest tree of the Elven Woods had not flowered since the world was young. Today we walked under it, and it did, because it knew living legends. In the first flower lay a relic, and the Elder gave it to us.'),
(20,'SW',F): (None, 'The Warchief asked us for one honour: that the whole Orc Horde may ride behind living legends once. A hundred thousand orcs followed us to the grave of the first Warchief, and there we were given the relic no orc may touch.')}
E = [json.loads(l) for l in open(f)]
for e in E:
    k = (e['tier'], e['land'], e['kind'])
    if k in N: t, x = N.pop(k); e['text'] = x or e['text']; e['title'] = t or e['title']
assert not N, N
open(f + '.new', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E)); os.replace(f + '.new', f)

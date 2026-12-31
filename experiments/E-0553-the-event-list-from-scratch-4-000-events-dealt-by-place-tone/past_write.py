"""Thirty events for the two backgrounds that had few (D-1103 point 4225): 20 for Mercenary, 10 for Shaman -> table/past/past.json. No goods, no Morale: only effects the reward table has too few of.
python3 past_write.py ; mends of the readers in table/past/mend.json. past_in.put_in() (finalize.py): e8142 to e8171."""
import collections, json, os, re
X = {'M': ('mercenary', 'merc', '{A} is a merc who was in another mercenary company'), 'T': ('mercenary', 'thrall', '{A} is a thrall who was in a mercenary company'), 'S': ('shaman', 'merc', '{A} is a merc who was a shaman'), 'U': ('shaman', None, '{A} is a merc or a thrall who was a shaman')}
W = {'t': 'quest', 'is': 'this week'}; out = lambda b, y: ({'t': 'output', 'is': b, 'by': y}, {'t': 'building', 'is': b}); wk = lambda w, y: {'t': 'work', 'who': w, 'by': y}; drink = {'t': 'need', 'who': 'mercs', 'need': 'drink', 'is': 'faster'}
R = []
def ev(who, star, side, effect, does, general, *C, when=(), b=False):
    p, k, needs = X[who]; w = ([{'t': 'kind', 'u': 'A', 'is': k}] if k else []) + [{'t': 'past', 'u': 'A', 'is': p}] + list(when)
    needs += ('; {B} is any other merc or thrall' if b else '') + ''.join('; our squad went on a quest this week' if x == W else f"; we have the {{{x['is']}}}" for x in when)
    S = lambda s: dict(zip('AB', s.split())); V = ['{A} a man', '{A} a woman', '{A} a man', '{A} a woman']; Z = [', {B} a man', ', {B} a woman', ', {B} a woman', ', {B} a man']
    R.append(dict(id=f'p{len(R) + 1:02d}', thing=p, star=star, side=side, needs=needs, when=w, general=general, effect=effect, does=does, cards=[dict(v=v, who=V[v - 1] + (Z[v - 1] if b else ''), title=t, text=x, sprites=S(s)) for v, (t, x, s) in enumerate(C, 1)]))
# ---- Mercenary, 1★
ev('M', 1, 'good', '{A} works more this week', [wk('A', 'up')], 'A merc from another mercenary company still has its habits, and gets more done.',
 ('Paid by the Day', "In {A}'s old mercenary company, nobody was paid for a day without work. We do it differently, but he still starts before breakfast. He gets more done than usual this week.", 'work'),
 ('Up Before the Cook', "{A}'s old mercenary company always broke camp in the dark. She woke before everybody else again today, and had finished her work by noon. She gets more done than usual this week.", 'work'),
 ('The Bed Was Too Soft', "In his old mercenary company, {A} slept on the ground for years. He told a woman here that our beds are too soft to stay in, and went to work. He gets more done than usual this week.", 'talk'),
 ('Everything Within Reach', "{A}'s old mercenary company could pack up its whole camp in minutes. She put her tools in order the same way, and a man beside her asked her how. She gets more done than usual this week.", 'work'))
ev('M', 1, 'good', '+ a little gold', [{'t': 'gold', 'by': 'up'}], 'Something from the days in another mercenary company brings us a little gold.',
 ('Somebody Wanted the Coat', "{A} still had the coat of his old mercenary company, with holes in both sleeves. A collector at the market had looked for that very coat for years. We have a little more gold.", 'talk'),
 ('A Guard for One Day', "A merchant was afraid to cross the woods alone. {A} had guarded many carts with her old mercenary company, so she rode along for a day. We have a little more gold.", 'walk'),
 ('She Had Kept the Change', "{A}'s old mercenary company once paid an innkeeper with a gold coin, and left before she could give them the change. She had kept it for them ever since. We have a little more gold.", 'surprised'),
 ('One Night at the Barn', "A farmer asked {A} what it would cost to guard his barn for one night. She knew a fair price from her old mercenary company, and he paid it gladly. We have a little more gold.", 'talk'))
ev('M', 1, 'good', '{B} gains XP', [{'t': 'xp', 'who': 'B'}], 'A merc shows somebody a thing that was learned in another mercenary company.',
 ('Awake at the Smallest Sound', "{A} learned in his old mercenary company to wake at the smallest sound. He wanted to teach {B}, so he crept up on him every night until {B} woke in time. {B} learned a lot from it.", 'walk surprised'),
 ('The Knot That Never Slips', "{A} watched {B} tie up a heavy pack, and showed her the knot of her old mercenary company. {B} practised it until she could do it with her eyes closed. She learned something useful.", 'talk work'),
 ('Three Riders and a Lame Horse', "{A} often followed tracks with his old mercenary company. On the road he showed {B} some: three riders, and one of the horses was lame. She found the next ones herself, and learned a lot.", 'talk idle'),
 ('Where to Stand', "{B} asked {A} how she had come through so many fights with her old mercenary company. She took him out to the yard and showed him where to stand, and where never to. He learned a lot.", 'talk idle'), b=True)
ev('M', 1, 'good', "this week's quest pays a little more", [{'t': 'quest_pay', 'by': 'up'}], 'A merc from another mercenary company knows clients and contracts.',
 ('He Read It Twice', "{A} learned in his old mercenary company to read every contract twice. In this week's he found a mistake: the client had left out a whole day. This week's quest pays a little more.", 'idle'),
 ('And the Horses?', "{A} knew from her old mercenary company what clients always forget. When this week's contract was ready, she asked who would pay for the horses. The client had to agree, and the quest pays a little more.", 'talk'),
 ('She Had Called It Easy', "This week's client said that the quest was easy. {A} knew that word from his old mercenary company, and asked her some more questions. She blushed, and now it pays a little more.", 'talk'),
 ('He Remembered Her', "This week's client had once hired {A}'s old mercenary company, and remembered how well she had looked after him. He was glad to see her again. This week's quest pays a little more.", 'celebrate'), when=[W])
d, w = out('smithy', 'up')
ev('M', 1, 'good', 'our {smithy} makes more this week', [d], 'What a merc learned in another mercenary company helps our {smithy}.',
 ('All the Small Repairs', "In his old mercenary company, {A} mended everybody's gear by the campfire. This week he does all the small repairs for our {smithy}, so it has time for the big things. It makes more this week.", 'work'),
 ('Buckles Break First', "{A} told our {smithy} what always broke first in her old mercenary company: the buckles. Now the women there make a whole box of them at once, and save a lot of time. Our {smithy} makes more this week.", 'talk'),
 ('A Smithy on a Wagon', "{A}'s old mercenary company had its smithy on a wagon, with every tool in reach. He hung up the tools in our {smithy} the same way, and the smith thanked him. She makes more this week.", 'work'),
 ('She Works the Bellows', "In her old mercenary company, {A} liked to sit by the smith's fire. This week she works the bellows in our {smithy} every evening, and the smith is glad of her help. He makes more this week.", 'work'), when=[w])
ev('T', 1, 'good', '{A} works more this week', [wk('A', 'up')], 'A thrall who was in a mercenary company once is used to a busy camp.',
 ('A Tidy Camp', "Our thrall {A} was in a mercenary company once, and never liked an untidy camp. He swept the thralls' room, hung up every cup, and slept better than ever. He works more this week.", 'work'),
 ('A Song for the Road', "Our thrall {A} was in a mercenary company once, and still knows all its marching songs. She sings them while she carries the wood, and the others sing along. She works more this week.", 'celebrate'),
 ('The Guard Knew Him', "One of our guards was once in the same mercenary company as our thrall {A}. She brings him a cup of beer every evening now, and they talk about the old days. He works more this week.", 'talk'),
 ('She Asked for the Hard Work', "Our thrall {A} marched with a mercenary company once, and sitting still makes her restless. She asked the guard for harder work, and he was glad to find her some. She works more this week.", 'talk'))
ev('M', 1, 'bad', '{A} works less this week', [wk('A', 'down')], 'The days in another mercenary company leave a merc tired or sore this week.',
 ('Until the Last Candle', "Two men from {A}'s old mercenary company stayed at our fort for a night. They talked until the last candle was out, and then went on in the dark. He is very tired, and works less this week.", 'rest'),
 ('The Old Wound', "{A} brought an old wound with her from another mercenary company. Most of the time she forgets it, but this week it aches again. She cannot lift anything heavy, and works less.", 'rest'),
 ('Twelve Pages Already', "A woman from {A}'s old mercenary company wrote to him about everybody he used to know. He is writing her an answer, and it already has twelve pages. He works less this week.", 'leisure'),
 ('She Ran to Wave', "{A} saw her old mercenary company march past on the other side of the river. She ran along the bank until a man waved back, and twisted her ankle. She works less this week.", 'walk'))
ev('M', 1, 'bad', "the mercs' drink is used up faster this week", [drink], 'A merc keeps up the customs and the friends of another mercenary company, and we drink more.',
 ('Nine Thirsty Friends', "Nine men from {A}'s old mercenary company asked if they could sleep in our stable. He invited them to supper as well, and they were very thirsty. Our drink is used up faster this week.", 'celebrate'),
 ('A Cup for Each Name', "Once a year, {A} drinks to everybody who was in her old mercenary company with her. It is a long list, and the other women helped her with it. Our drink is used up faster this week.", 'leisure'),
 ('Hot, with Honey', "{A} showed the mercs how his old mercenary company drank its beer: hot, with honey. One woman asked for a second cup, and then they all did. Our drink is used up faster this week.", 'talk'),
 ('Who Saved Whom?', "Two men from {A}'s old mercenary company visited her, and argued about who had saved whom in a battle. She filled their cups, and they began again every evening. Our drink is used up faster this week.", 'work'))
ev('M', 1, 'bad', '- a little gold', [{'t': 'gold', 'by': 'down'}], 'Something from the days in another mercenary company costs us a little gold.',
 ('The Innkeeper\'s Best Table', "{A}'s old mercenary company once broke an innkeeper's best table, and never paid for it. Today he recognised {A}, who was ashamed and asked us for the money. We have a little less gold.", 'sad'),
 ('She Still Owed Her a Mule', "{A}'s old mercenary company once borrowed a farmer's mule, and lost it. {A} had promised her a new one, and today they met at the market. We bought the mule, and have a little less gold.", 'talk'),
 ('New Boots for an Old Captain', "The captain of {A}'s old mercenary company came to our gate with holes in her boots. She was always good to him, so he asked us to buy her new ones. We have a little less gold.", 'talk'),
 ('She Trusted the Rope Maker', "{A} bought all the rope for her old mercenary company from the same man, so she did not look at it closely today. It was rotten, and we had to buy more. We have a little less gold.", 'surprised'))
d, w = out('cookhouse', 'down')
ev('T', 1, 'bad', 'our {cookhouse} makes less this week', [d], 'A thrall who was in a mercenary company once keeps the people in our {cookhouse} from their work.',
 ('Dice on a Flour Sack', "Our thrall {A} was in a mercenary company once, and knows a good dice game. He taught it to the men in our {cookhouse}, and now they play it on a flour sack. Our {cookhouse} makes less this week.", 'leisure'),
 ('Stories over the Dough', "Our thrall {A} was in a mercenary company once, and the women in our {cookhouse} love her stories. They stop kneading whenever a story gets exciting. Our {cookhouse} makes less this week.", 'talk'),
 ('Bread on Hot Stones', "Our thrall {A} baked bread on hot stones when he was in a mercenary company. The cook asked him to show her, and a stone burst in her oven. Our {cookhouse} makes less this week.", 'surprised'),
 ('He Dreams of the Road', "Our thrall {A} told the cook about her years in a mercenary company. Now he stands at the window with a spoon in his hand, and dreams of the road. Our {cookhouse} makes less this week.", 'talk'), when=[w])
# ---- Mercenary, 2★
ev('M', 2, 'good', 'a recruit', [{'t': 'recruit'}], 'Somebody whom a merc knows from another mercenary company joins us.',
 ('The Drummer Walked Nine Days', "{A}'s old mercenary company broke up, and its drummer had nowhere to go. The drummer heard that {A} was with us, and walked for nine days to find him. We have a new recruit.", 'celebrate'),
 ('Back with Tent and Horse', "A friend from {A}'s old mercenary company came to visit her for one evening. The friend saw how we live here, left, and came back the next day with a tent and a horse. We have a new recruit.", 'celebrate'),
 ('The Hand from the River', "A stranger once pulled {A} out of a river, when he was in another mercenary company. Today that stranger asked for work at our gate. {A} told our captain, and she did not ask any more questions. We have a new recruit.", 'talk'),
 ('The Best on the Other Side', "{A} knew the stranger at our gate. Her old mercenary company had fought against this one, the best on the other side. She told our captain, and he made an offer at once. We have a new recruit.", 'talk'))
ev('M', 2, 'good', 'a captive', [{'t': 'captive'}], 'A merc finds a criminal whom another mercenary company was looking for.',
 ('The Stolen Pay', "Years ago, a thief ran away with all the pay of {A}'s old mercenary company. Today {A} saw the thief selling socks at the market, and held on until our guards came. We have a new captive.", 'angry'),
 ('She Knew That Laugh', "A traitor once sold {A}'s old mercenary company to the enemy, and was never found. In a crowded inn, {A} heard that laugh again. She and our women blocked every door. We have a new captive.", 'surprised'),
 ('The Robber Asked the Way', "{A}'s old mercenary company hunted one robber for a whole summer. Today that robber did not recognise him, and asked him for the way. He and a woman of ours led the robber straight to our gate. We have a new captive.", 'walk'),
 ('Under the Bridge', "A cart lay on a bridge with a broken wheel, and nobody was near it. {A} knew that trap from her old mercenary company. She took two of our men and looked under the bridge. We have a new captive.", 'walk'))
ev('M', 2, 'good', '+ gold', [{'t': 'gold', 'by': 'up'}], 'What a merc knows from another mercenary company is worth gold to somebody.',
 ('Two Brothers and a Mill', "Two brothers fought over a mill, and each wanted to hire {A} against the other. He had seen how such a war ends in his old mercenary company, and made them share it. Both of them paid us.", 'talk'),
 ('Every Weak Spot', "A rich lady was afraid that her castle would be attacked. {A} had stormed castles with another mercenary company, so she walked around it with her and showed her every weak spot. The lady paid us well.", 'talk'),
 ('Sold as a Blanket', "{A}'s old mercenary company lost its flag in a battle. This week he found it at a market, where a woman sold it as a blanket. He bought it for a coin, and his old captain paid us gold for it.", 'surprised'),
 ('Lessons for the Night Watch', "The town's night watch had never caught anybody. {A} taught the men how sentries kept watch in her old mercenary company, and they caught three burglars in one night. The mayor paid us well.", 'talk'))
ev('M', 2, 'good', 'a book that teaches Melee', [{'t': 'skill_item', 'skill': 'Melee'}], 'Through another mercenary company we get a book about fighting.',
 ('The Sergeant\'s Notebook', "The sergeant of {A}'s old mercenary company wrote down everything he knew about swords. He is too old to fight now, so he sent the notebook to {A}. We have a book that teaches Melee.", 'celebrate'),
 ('A Coat for a Book', "{A} met a friend from her old mercenary company who was poor and cold, and owned only a book about swords. {A} gave her a warm coat, and got the book in return. We have a book that teaches Melee.", 'talk'),
 ('Under the Tower Floor', "{A} once spent a winter in a ruined tower with his old mercenary company. He rode past it with a woman of ours, and the book he had hidden was still under the floor. We have a book that teaches Melee.", 'surprised'),
 ('The Fencing Master Lost', "A fencing master did not think much of {A}, because she had learned to fight in a mercenary company. He bet his own book that he would win against her. Now we have a book that teaches Melee.", 'attack'))
ev('M', 2, 'good', 'an extra quest on our board that brings gold', [{'t': 'extra_quest', 'reward': 'gold'}], 'Somebody who knows a merc from another mercenary company brings us a job.',
 ('He Asked for the Same Man', "A baron once hired {A}'s old mercenary company, and never forgot how well {A} fought. He needs help again, and wants him and nobody else. There is an extra quest on our board, for good gold.", 'celebrate'),
 ('Too Hard for Them', "{A}'s old mercenary company was offered a job that was too hard for it. Its captain thought of {A}, and sent the client to her. There is an extra quest on our board, for good gold.", 'talk'),
 ('The Village He Had to Leave', "Years ago, {A}'s old mercenary company left a village before the job was done, and he was always sorry about it. This week a woman from there asked again. There is an extra quest on our board, for good gold.", 'talk'),
 ('Her Name in His Pocket', "{A} once brought a merchant safely over the mountains with her old mercenary company. He wrote down her name, and now he is in trouble again. There is an extra quest on our board, for good gold.", 'talk'))
ev('M', 2, 'bad', "this week's quest pays less", [{'t': 'quest_pay', 'by': 'down'}], "Another mercenary company from a merc's past makes this week's client pay less.",
 ('The Man on His Wall', "This week's client knew {A}'s face. {A} had once climbed over his wall in a war, with another mercenary company. He needs us too much to send us away, but this week's quest pays less.", 'surprised'),
 ('They Asked for Less', "This week's client also asked {A}'s old mercenary company, and it wanted less gold than we did. {A} warned her how badly they work, but she only saw the price. This week's quest pays less.", 'angry'),
 ('Only Two People', "{A} told this week's client that his old mercenary company had once done such a job with only two people. She liked that very much, and wants to pay for two. This week's quest pays less.", 'talk'),
 ('A Promise in Writing', "Years ago, {A}'s old mercenary company promised this week's client a lower price for his next job. He still had the paper, with {A}'s name on it, and she keeps her word. This week's quest pays less.", 'sad'), when=[W])
ev('M', 2, 'bad', "this week's quest has stronger foes and pays more", [{'t': 'quest_harder'}, {'t': 'quest_pay', 'by': 'up'}], "A merc's old mercenary company has already failed at this week's quest, and the enemy is ready now.",
 ('They Had Tried It First', "{A} heard that his old mercenary company had tried this week's quest a month ago, and failed. The enemy has been on guard ever since. The foes are stronger, and the client pays more.", 'surprised'),
 ('Beaten and Going Home', "On the way to this week's quest, {A} met her old mercenary company. The women were tired and bandaged, and on their way home from the same enemy. The foes are stronger than we thought, and the quest pays more.", 'surprised'),
 ('She Went Pale', "This week's client asked {A} which company he had been in before us. When she heard the name, she went pale, because that company had failed at this very quest. The foes are stronger, and she pays more.", 'talk'),
 ('He Rode All Night', "A man from {A}'s old mercenary company rode all night to warn her. They had tried this week's quest and lost, and he told her everything he had seen. The foes are stronger, and the client pays more.", 'idle'), when=[W])
# ---- Mercenary, 3★
ev('M', 3, 'good', 'an unknown relic', [{'t': 'relic'}], 'A merc finishes something that another mercenary company once had to give up.',
 ('Three Days in the Swamp', "Years ago, {A}'s old mercenary company lost a wagon full of temple treasure in a swamp. He went back with ropes and six of our men, and they pulled for three days. They brought home an unknown relic.", 'work'),
 ('The Door in the Mountain', "{A}'s old mercenary company once found a stone door in a mountain, and nobody could open it. She never forgot it, and went back with our women. They dug around it for a week, and found an unknown relic behind it.", 'work'),
 ('Seven Pieces of a Map', "When {A}'s old mercenary company broke up, seven friends shared its treasure map, a piece for each. He visited them all, and a woman of ours put the pieces together. The map led them to an unknown relic.", 'walk'),
 ('Guarding the General\'s Grave', "Grave robbers had found the secret grave of the general of {A}'s old mercenary company. She rode there with our men, and drove them off after a long fight. The general's family gave her an unknown relic.", 'attack'))
ev('M', 3, 'good', 'all mercs gain a lot of XP', [{'t': 'xp', 'who': 'mercs'}], "A merc's old mercenary company trains with ours.",
 ('Two Hundred Guests', "{A}'s old mercenary company camped beside our fort for a week, two hundred men. He talked both captains into a mock battle every day. We lost the first ones and won the last, and all our mercs learned a great deal.", 'celebrate'),
 ('The Famous General Came', "The general of {A}'s old mercenary company is famous, and never teaches strangers. For {A} she came to our fort, and trained us from morning to night for a week. All our mercs learned a great deal.", 'idle'),
 ('Over the Wall at Midnight', "{A} did not think that our fort was safe at night. Our captain let him try, and thirty fighters from his old mercenary company climbed over the wall before she woke up. They trained us for a week, and all our mercs learned a great deal.", 'walk'),
 ('Nobody Fought for the Bridge', "Two towns wanted the same bridge. One hired us, and the other hired {A}'s old mercenary company. She and its captain made the towns talk, and he trained with us for a week. All our mercs learned a great deal.", 'talk'))
ev('M', 3, 'bad', 'one faction likes us much less', [{'t': 'favour', 'f': 'any', 'by': 'down'}], 'A faction finds out that a merc of ours once fought against it with another mercenary company.',
 ('The Envoy Knew the Scar', "In an old war, {A}'s mercenary company burned a faction's whole harbor. This week its envoy saw the scar on {A}'s face, and knew who he was. We did not send {A} away, and that faction likes us much less.", 'surprised'),
 ('Her Face in the Painting', "An ambassador showed us a painting of the worst battle that her people ever lost. In the middle, among the mercenaries on the other side, stood {A}. That faction likes us much less now.", 'surprised'),
 ('He Had Opened the Gate', "A city was once lost because {A}'s old mercenary company opened its gate at night. This week a countess from there was our guest, and somebody said his name. She left at once, and her faction likes us much less.", 'sad'),
 ('Forty Riders for a Banner', "{A} once took a prince's banner in battle, with another mercenary company. This week he sent forty riders to get it back, but she had sold it long ago. His faction likes us much less now.", 'talk'))
# ---- Shaman, 1★
d, w = out('farm', 'up')
ev('S', 1, 'good', 'our {farm} makes more this week', [d], 'A merc who was a shaman gets on well with the spirits at our {farm}.',
 ('He Asked the Field', "{A}, once a shaman, sat down in our {farm} and asked the spirit of the field what it wanted. It only wanted one corner for wild flowers. It got one, and our {farm} makes more this week.", 'rest'),
 ('Milk for the Field Spirit', "{A}, who used to be a shaman, leaves a bowl of milk at our {farm} every evening. The women there did not believe in it, but every morning the bowl is empty. Our {farm} makes more this week.", 'walk'),
 ('A Guest in the Scarecrow', "{A} was a shaman once, and asked a friendly spirit to live in the scarecrow at our {farm}. The farmer says good morning to it now, and no crow dares to come near her field. Our {farm} makes more this week.", 'talk'),
 ('Singing to the Beans', "{A}, once a shaman, sings to the spirits of the plants at our {farm}. The man who works there has learned the song, and now they sing it together. Our {farm} makes more this week.", 'celebrate'), when=[w])
ev('U', 1, 'good', '{B} works more this week', [wk('B', 'up')], 'Somebody who was a shaman helps another with a small worry, and that one gets more done.',
 ('The Dream about the Stairs', "{B} dreamed every night that he fell down the stairs. {A}, once a shaman, sang to the dream until it left him alone. {B} sleeps well again, and works more this week.", 'talk celebrate'),
 ('A Stone for Her Pocket', "{B} had made one mistake after another. {A}, who used to be a shaman, whispered to a smooth stone and put it into her pocket. {B} is sure that it helps her, and she works more this week.", 'talk work'),
 ('What the Smoke Said', "{B} had too much to do, and did not know where to start. {A}, who was a shaman once, watched the smoke of the kitchen fire, and told her what to do first. She works more this week.", 'idle work'),
 ('He Thanked His Tools', "{A}, once a shaman, told {B} that old tools have spirits, and like to be thanked. So he cleans his tools every evening now, and thanks them. They work better, and he works more this week.", 'talk work'), b=True)
ev('S', 1, 'good', '+ a little gold', [{'t': 'gold', 'by': 'up'}], 'Somebody needs a shaman for a small thing, and pays us a little.',
 ('The Mill Had Seen It', "A miller had lost his keys. {A}, who used to be a shaman, asked the spirit of the mill, and it had seen them fall behind the flour. The miller was glad, and we have a little more gold.", 'talk'),
 ('A Name for the Calf', "A farmer wanted a blessing for her first calf. {A}, once a shaman, blessed it and gave it a name as well, and it licked her hand. We have a little more gold.", 'celebrate'),
 ('A Table at the Fair', "{A} was a shaman once, and can see a little of what is coming. He sat at the fair for a day, and many women came to ask him about their future. We have a little more gold.", 'rest'),
 ('The Ghost Took the Attic', "Nobody wanted to sleep in an innkeeper's best room, because of a ghost. {A}, who used to be a shaman, asked it to move to the attic, and it liked it there. He paid her, and we have a little more gold.", 'talk'))
ev('U', 1, 'bad', '{A} works less this week', [wk('A', 'down')], 'Somebody who was a shaman still hears the spirits, and gets no rest.',
 ('A Lonely Old Ghost', "{A} used to be a shaman, and an old ghost found out that he can hear him. Now the ghost comes every night to tell him about his life. {A} hardly sleeps, and works less this week.", 'rest'),
 ('The Owl Had a Lot to Say', "{A}, once a shaman, still understands what owls say. One of them sat at her window and talked for three nights. She is very tired, and works less this week.", 'rest'),
 ('Too Long among the Spirits', "{A} was a shaman once, and visited the spirits in a dream. He stayed too long, and a woman had to wake him with cold water. He is still dizzy, and works less this week.", 'surprised'),
 ('Soup on the Fourth Day', "{A} used to be a shaman, and once a year she eats nothing for three days, to hear the spirits better. A man brought her soup on the fourth day. She is still weak, and works less this week.", 'rest'))
ev('S', 1, 'bad', "the mercs' drink is used up faster this week", [drink], 'A merc who was a shaman gives the spirits something to drink, and the others join in.',
 ('A Cup for the House Spirit', "{A}, once a shaman, pours a cup of beer for the spirit of the house every evening. The other men like the custom, and each of them pours one too. Our drink is used up faster this week.", 'work'),
 ('Their Grandmothers Can Hear It', "{A}, who used to be a shaman, told the women that their grandmothers can hear a toast. So they drank to every grandmother they could think of. Our drink is used up faster this week.", 'talk'),
 ('Brandy on the Fire', "{A} was a shaman once. He poured a little brandy on the fire, and told a woman her future from the flames. Then all her friends wanted to know theirs. Our drink is used up faster this week.", 'talk'),
 ('The Ghost Wants Beer', "A ghost knocked in our cellar all night. {A}, who used to be a shaman, found out that it only wanted beer, so a man brings it a jug every evening. Our drink is used up faster this week.", 'talk'))
# ---- Shaman, 2★
ev('S', 2, 'good', 'a recruit', [{'t': 'recruit'}], 'The spirits, or what a former shaman can do, bring somebody to us.',
 ('The Crow Knew the Way', "A lost traveler followed a crow for two days, and it flew straight to {A}, who used to be a shaman. He fed them both. The traveler believes that it was a sign, and we have a new recruit.", 'walk'),
 ('One Long Night of Singing', "A traveler had not slept well for a year, because of a curse. {A}, once a shaman, sang until morning, and the curse was gone. The traveler did not want to leave her again. We have a new recruit.", 'talk'),
 ('Expected at Midnight', "{A}, once a shaman, saw a stranger with a red scarf in the fire, and told our captain. She kept the gate open. The stranger came at midnight, and supper was ready. We have a new recruit.", 'idle'),
 ('A Message from a Ghost', "The ghost of an old soldier asked {A}, who used to be a shaman, to take a message to his family. Only one of them was left, poor and alone. {A} did not come home by herself. We have a new recruit.", 'talk'))
ev('S', 2, 'good', 'a book that teaches Spirit', [{'t': 'skill_item', 'skill': 'Spirit'}], 'A book about the spirits finds its way to a former shaman.',
 ('For the Best Pupil', "The old man who once taught {A} to be a shaman cannot see well any more, and can no longer read his own book. He sent it to {A}, the best pupil he ever had. We have a book that teaches Spirit.", 'celebrate'),
 ('The Tree Had Grown Around It', "When {A} was a shaman, she hid her book in a hollow tree, and the tree grew around it. This week she sat there and asked for it all night, and it opened. We have a book that teaches Spirit.", 'rest'),
 ('The Whispering Book', "A bookseller had a book that whispered at night, and she was afraid of it. {A}, once a shaman, listened to it, and said that it only wanted to be read. She gave it to him. We have a book that teaches Spirit.", 'idle'),
 ('He Could Not Hold the Pen', "A ghost had never finished his book, because ghosts cannot hold a pen. {A}, who used to be a shaman, wrote down the rest for him, night after night. We have a book that teaches Spirit.", 'work'))
d, w = out('woodshop', 'down')
ev('S', 2, 'bad', 'our {woodshop} makes less this week', [d], 'A former shaman finds spirits in our {woodshop}, and the work has to wait.',
 ('Somebody Lived in the Oak', "Our {woodshop} had bought a huge old oak. {A}, once a shaman, laid his hand on it, and felt that a spirit still lived inside. The men carried it back to the forest. Our {woodshop} makes less this week.", 'idle'),
 ('The Saws Would Not Cut', "All the saws in our {woodshop} got stuck. {A}, who used to be a shaman, found out that the spirits of the wood were angry, and it took her four days to calm them. Our {woodshop} makes less this week.", 'talk'),
 ('A Cold Little Wind', "{A}, once a shaman, let a cold little wind spirit live in our {woodshop}. It blows the sawdust into everybody's eyes, and the woman in charge had to stop the saws. Our {woodshop} makes less this week.", 'talk'),
 ('Too Much Smoke', "{A}, who used to be a shaman, burned herbs in our {woodshop} to drive out a bad spirit. It left, but so did all the men, and the smoke stayed for days. Our {woodshop} makes less this week.", 'surprised'), when=[w])
# ---- Shaman, 3★
ev('S', 3, 'good', 'an unknown relic', [{'t': 'relic'}], 'A former shaman helps a great spirit, and is given something from the old times.',
 ('The King Wanted His Ring', "A dead king had walked over the hills every night for three hundred years. {A}, once a shaman, asked him why, and brought his lost ring back to his grave. The king rests now, and gave us an unknown relic.", 'talk'),
 ('The Lake Called Her', "{A} was a shaman once, and the spirit of a great lake called her in a dream. It was sick from old nets and wrecks. Our women cleaned it for two weeks, and it gave {A} an unknown relic.", 'work'),
 ('The White Wolf', "A huge white wolf led {A}, who used to be a shaman, and a woman of ours into the mountains. It was a spirit, and had guarded a ruined temple for a thousand years. It let them take home an unknown relic.", 'walk'),
 ('Seven Nights with the Ghosts', "Nobody had ever stayed in the haunted castle until morning. {A}, once a shaman, stayed for seven nights, and made peace with every ghost. The lord can live there again, and gave her an unknown relic.", 'talk'))
ev('S', 3, 'good', '+ a lot of gold', [{'t': 'gold', 'by': 'up'}], 'A former shaman saves a whole place from an angry or unhappy spirit, and we are paid a lot of gold.',
 ('The River Was Homesick', "A city had dug a new bed for its river, and since then it flooded the streets every week. {A}, once a shaman, talked with the river, and it only wanted its old bed back. The city paid us a lot of gold.", 'talk'),
 ('The Bells Would Not Ring', "The bells of a great temple had stopped ringing, and thousands of pilgrims stayed away. {A}, who used to be a shaman, climbed the tower and made peace with the spirit of the bells. The high priestess paid us a lot of gold.", 'talk'),
 ('The Screaming Mine', "A silver mine had screamed for a month, and all the miners had run away. {A}, once a shaman, went down alone, and led a frightened spirit out into the light. The woman who owns the mine paid us a lot of gold.", 'walk'),
 ('The Duke\'s Loud Ancestors', "The ghosts of a duke's ancestors had fought in his palace for a year, and nobody could live there. {A}, who used to be a shaman, made them sit down and talk. The duke paid us a lot of gold.", 'talk'))
if __name__ == '__main__':
    p = 'table/past/mend.json'; M = json.load(open(p)) if os.path.exists(p) else {}
    for e in R:
        for c in e['cards']:
            m = M.get(f"{e['id']}-{c['v']}")
            if m: c['title'], c['text'] = m[:2]; c['sprites'] = m[2] if len(m) > 2 else c['sprites']
    T = {c['title'].lower(): e['id'] for f in ('four', 'one') for e in map(json.loads, open(f'table/final/{f}.jsonl')) if not str(e.get('src', '')).startswith('past/') for c in e['cards']}; seen = collections.Counter(c['title'].lower() for e in R for c in e['cards'])
    for e in R:
        for c in e['cards']:
            n = len(c['text'].split()); x = c['text']; f = [f'{n} words'] * (not 20 <= n <= 40) + [f"title of {T.get(c['title'].lower())}"] * (c['title'].lower() in T) + ['title twice'] * (seen[c['title'].lower()] > 1) + ['title long'] * (not 2 <= len(c['title'].split()) <= 5) + ['figure'] * bool(re.search(r'\d', x)) + ['pose'] * (set(re.findall(r'\{([AB])\}', x)) != set(c['sprites'])) + ['he in 2'] * (c['v'] == 2 and bool(re.search(r'\b(he|him|his)\b', x, re.I))) + ['she in 1'] * (c['v'] == 1 and bool(re.search(r'\b(she|her)\b', x, re.I)))
            if f: print(e['id'], c['v'], c['title'], f)
    json.dump(R, open('table/past/past.json', 'w'), ensure_ascii=False, indent=1); print(len(R), 'events', collections.Counter(e['star'] for e in R), collections.Counter(e['side'] for e in R))

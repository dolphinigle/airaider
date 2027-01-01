# The first five of the 30 picked classic RPG events (D-1103 point 4317): writes written.jsonl. Ids come once accepted.
import json
W=['men; everybody in it is a man','women; everybody in it is a woman','men and women; the lead is a man','women and men; the lead is a woman']
def ev(pick,star,side,needs,when,general,effect,does,cards):
    return dict(src='rpg',pick=pick,star=star,side=side,needs=needs,when=when,general=general,effect=effect,does=does,slot='random',
        cards=[dict(v=i+1,who=W[i],title=t,text=x,sprites=s) for i,(t,x,s) in enumerate(cards)])
M=lambda u:{'t':'kind','u':u,'is':'merc'}
riv={'t':'bond','is':'rivals'}
E=[
ev('The Fake Couple',1,'good','{A} and {B} are mercs and rivals',[M('A'),M('B'),riv],
 'Two mercs who are rivals have to play a married couple for a job, and it pays.','+ gold',[{'t':'gold','by':'up'}],[
 ('Newlyweds for Three Days',"A thief was robbing the guests at an inn for newlyweds. {A} and {B}, who can't stand each other, had to play a married couple to catch him. They held hands for three days, and got him. The innkeeper paid us a little gold.",{'A':'angry','B':'angry'}),
 ('Smile at Your Wife',"Somebody was stealing the rings at an inn for newlyweds. {A} and {B}, who can't stand each other, played a married couple to catch the thief. They had to hold hands and smile at every meal, but they caught her. The innkeeper paid us a little gold.",{'A':'angry','B':'angry'}),
 ('The Honeymoon Room',"An inn for newlyweds had a thief. {A} and {B} are rivals, but they took the honeymoon room together and played a married couple. {A} fed her cake at every supper until the thief came for their purse. The innkeeper paid us a little gold.",{'A':'angry','B':'angry'}),
 ('Arm in Arm With a Rival',"To catch a thief at an inn for newlyweds, we needed a married couple. We only had {A} and {B}, who can't stand each other. She walked arm in arm with him for three days, and they caught the thief. The innkeeper paid us a little gold.",{'A':'angry','B':'angry'})]),
ev('Every Button Flew Off',1,'good','{A} is a weak merc',[M('A'),{'t':'body','u':'A','is':'weak'}],
 'A weak merc drinks a potion of strength, and outgrows every shirt.','{A} works more this week',[{'t':'work','who':'A','by':'up'}],[
 ('Every Button Flew Off',"{A} was tired of being weak, so he drank a potion of strength. His muscles grew until every button flew off his shirt. No shirt in the fort fits him this week, so he works bare-chested, and carries twice as much as before.",{'A':'work'}),
 ('Too Strong for Her Blouse',"{A} was tired of being weak, so she drank a potion of strength. Her arms and shoulders grew until her blouse burst at the seams. Nothing in the fort fits her this week, so she works in her underclothes, and carries twice as much as before.",{'A':'work'}),
 ('The Shirt Gave Up First',"{A}, the weakest of our men, drank a potion of strength at breakfast. His chest grew and grew, and his shirt burst in front of all the women at the table. He works without one this week, and carries twice as much as before.",{'A':'work'}),
 ('Stronger Than the Men',"{A}, the weakest of our women, drank a potion of strength at breakfast. Her muscles grew, and the buttons of her blouse flew into the men's porridge. Nothing fits her this week, but she carries twice as much as before.",{'A':'work'})]),
ev('One Bedroll in the Snow',1,'good','{A} and {B} are mercs and rivals; it is winter',[M('A'),M('B'),riv,{'t':'season','is':'winter'}],
 'Two rivals have to share one dry bedroll in a snowstorm, and come home as friends.','{A} and {B} become friends',[{'t':'bond','is':'friends'}],[
 ('One Dry Bedroll',"A snowstorm caught {A} and {B}, who are rivals, far from home. Only one bedroll was still dry, so they took off their wet clothes and lay close together in it. In the morning neither of them wanted to get up. They are friends now.",{'A':'rest','B':'rest'}),
 ('Warm Until Morning',"{A} and {B} are rivals, and a snowstorm caught them on the road with one dry bedroll. They lay down in it back to back. By midnight it was so cold that they held each other tight, and they slept well. They are friends now.",{'A':'rest','B':'rest'}),
 ('He Let His Rival In',"A snowstorm caught {A} and his rival {B} with only one dry bedroll. He let her in, and she warmed her freezing feet on his legs. They talked half the night, and in the morning neither wanted to get up. They are friends now.",{'A':'rest','B':'rest'}),
 ('Room for One More',"In a snowstorm, {A} had the only dry bedroll, and her rival {B} sat shivering in his wet shirt. She told him to take it off and get in. He was as warm as a stove, and in the morning neither wanted to get up. They are friends now.",{'A':'rest','B':'rest'})]),
ev('Who Pulled the Lever?',2,'bad','{A} is reckless (a merc or a thrall)',[{'t':'personality','u':'A','is':'reckless'}],
 'Somebody reckless pulls a lever that a sign says not to pull, and is injured.','{A} is injured',[{'t':'injury','who':'A'}],[
 ('Do Not Pull',"In an old tomb, our men found a lever in the wall, and a sign that said not to pull it. {A}, reckless as ever, pulled it before the others had read to the end. The floor opened under him. We got him out, but he is injured.",{'A':'rest'}),
 ('She Only Wanted to See',"There was a lever in the wall of an old tomb, and a sign that said not to pull it. {A} is reckless, and wanted to see what would happen. A stone block swung down from the ceiling and hit her. She is injured.",{'A':'rest'}),
 ('The Sign Was Right',"A sign in an old tomb said not to pull the lever. The women wanted to walk on, but {A}, reckless as ever, had his hand on it already. The floor tipped up like a slide, and he went all the way down. He is injured.",{'A':'rest'}),
 ('What Does This One Do?',"In an old tomb there was a lever, and a sign that said not to pull it. The men were still talking about it when {A}, the reckless one, pulled it. The wall spun around and threw her down a shaft. We got her out, but she is injured.",{'A':'rest'})]),
ev('A Kiss to Break the Curse',3,'good','',[],
 'Our squad wakes somebody of the royal family from a curse with a kiss, and the Western Kingdom is grateful.','favour up with the Western Kingdom',[{'t':'favour','f':'western kingdom','by':'up'}],[
 ('Asleep for a Hundred Years',"In a castle full of thorns, our men found a handsome prince of the Western Kingdom. A curse had kept him asleep for a hundred years, and only a kiss could wake him. Every one of them volunteered. He woke up smiling, and his kingdom likes us better now.",{'all':'celebrate'}),
 ('Who Kisses the Princess?',"Our women cut their way through a castle full of thorns. In the tower lay a princess of the Western Kingdom, asleep for a hundred years until somebody kissed her. They drew straws, and the winner woke her. Her kingdom has her back, and likes us better now.",{'all':'celebrate'}),
 ('The Third Kiss Worked',"In a castle full of thorns, our men found a beautiful princess of the Western Kingdom. A curse had kept her asleep for a hundred years, and only the right man's kiss could wake her. Every one of them volunteered. The third kiss worked. She woke up smiling, and her kingdom likes us better now.",{'all':'celebrate'}),
 ('The Prince Under Glass',"Our women found a prince of the Western Kingdom under glass. He had been asleep for a hundred years, and was still handsome. Only a kiss could break the curse, and they nearly fought over who would do it. He woke up, and his kingdom, glad to have him back, likes us better now.",{'all':'celebrate'})]),
]
open('table/rpg/written.jsonl','w').write(''.join(json.dumps(e,ensure_ascii=False)+'\n' for e in E))
for e in E:
    for c in e['cards']: print(len(c['text'].split()),c['title'])

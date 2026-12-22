# E-0553: five pictures from the event table's pilot 2 (the designer, 2026-12-18: "pick a few and generate images for me to read, like 5").
# Phase 2's art row written here by hand (plain place, people by the version, mood, hour, view); the prompt is way D (points 1759, 1762).
#   python3 table_pics.py [tp|tq] -> prompts/tp-*.txt or tq-*.txt ; then ./draw.sh tp-1 ...
import json, os, sys
ARGS = sys.argv[1:]; sys.argv = ['x', 'none']; import art_pilot as AP
here = os.path.dirname(os.path.abspath(__file__))
THRALL = 'torn rags and an iron collar'
NEVER = 'A thrall is a captive worker and is never shown in a sexual way. '  # pending since point 1759's pilot: C drew a thrall in a revealing tunic
CARDS = {  # id: (event, variation, names, place, people [(role, race, gender, build, extra)], mood, hour, view)
    'tp-1': ('people-1', 3, {'A': 'Varek'}, "a fort's smithy", [('Varek', 'dragonkin', 'man', 'burly', 'a smith'), ('a smith', 'westerner', 'woman', 'athletic', ''), ('a smith', 'orc', 'man', 'muscular', '')],
             'funny', 'afternoon, the smithy lit by the forge glow', 'full figures, the place around them'),
    'tp-2': ('pair-2', 3, {'A': 'Lorin', 'B': 'Mei'}, "a fort's barracks yard below an upstairs window", [('Lorin', 'elf', 'man', 'lean', ''), ('Mei', 'easterner', 'woman', 'curvy', '')],
             'funny', 'night, lantern light, a clear starry sky', 'from the side, the window above and him below'),
    'tp-3': ('thrall-3', 1, {'A': 'Dumo'}, 'a mine tunnel', [('Dumo', 'southerner', 'man', 'muscular', 'a thrall in ' + THRALL)],
             'tense', 'night, one lantern on the tunnel floor', 'full figure, close'),
    'tp-4': ('rare-2', 3, {'A': 'Kael'}, 'a dusty country road', [('Kael', 'wolfkin', 'man', 'athletic', 'a mercenary'), ('the bandit chief', 'westerner', 'man', 'beefy', "in a monk's plain robe, the hood thrown back"), ('a squadmate', 'catfolk', 'woman', 'slender', 'a mercenary')],
             'fierce', 'midday, bright sun, dust in the air', 'low angle, close on the struggle'),
    'tp-5': ('rare-3', 4, {}, 'a broken fort gate in deep snow', [('a guard', 'northerner', 'woman', 'thick', ''), ('a guard', 'orc', 'man', 'hunk', ''), ('a guard', 'elf', 'woman', 'slender', '')],
             'menacing', 'night, snow falling, torchlight', 'from behind the guards, looking out through the gap at the wolves'),
}
# Six from the full run's first 106 (the designer, 2026-12-18: "do the 100 first to see the final qualities. pick like 5-6 random ones generate image put in artifact"); picked at random, one a category.
CARDS.update({
    'tq-1': ('job-1', 2, {'A': 'Asha'}, 'a misty pine forest', [('Asha', 'southerner', 'woman', 'athletic', 'a hunter with a bow, kneeling by the great dead bull elk she tracked')],
             'quiet, proud', 'dawn, mist between the trees', 'full figure, the elk beside her'),
    'tq-2': ('none-1', 3, {'A': 'Bram', 'B': 'Yuki'}, "a fort's mess hall", [('Bram', 'orc', 'man', 'burly', 'telling a story with his hands'), ('Yuki', 'easterner', 'woman', 'slender', 'smiling at him, relieved'),
             ('a laughing merc', 'catfolk', 'woman', 'curvy', ''), ('a laughing merc', 'northerner', 'man', 'chubby', '')], 'warm, funny', 'evening, lamplight', 'across the long table, the four of them'),
    'tq-3': ('pair-5', 4, {'A': 'Lirael', 'B': 'Tomas'}, "a fort's dormitory", [('Lirael', 'elf', 'woman', 'thick', 'asleep in a bunk under a blanket'), ('Tomas', 'westerner', 'man', 'muscular', 'carrying two buckets out quietly')],
             'gentle, quiet', 'morning, sunlight through a small window', 'from the doorway, her asleep and him going out'),
    'tq-4': ('rare-2', 4, {'A': 'Kesh'}, 'a rotten wooden bridge over a fast river', [('Kesh', 'dragonkin', 'woman', 'athletic', 'a mercenary leaping clear'), ('a squadmate', 'wolfkin', 'man', 'hunk', 'shouting from the bank'),
             ('a squadmate', 'westerner', 'woman', 'thick', 'on the bank, hands to her head')], 'chaotic', 'afternoon, grey sky', 'wide, the loot wagon falling through the bridge'),
    'tq-5': ('factions-3', 4, {}, "a fort's courtyard with long tables", [('a village cook', 'southerner', 'woman', 'plump', 'carrying a steaming pot'), ('a village cook', 'westerner', 'man', 'beefy', 'at a cooking fire'),
             ('a merc', 'catfolk', 'man', 'lean', 'eating'), ('a merc', 'northerner', 'woman', 'athletic', 'eating')], 'warm, festive', 'evening, cooking fires', 'wide, the tables and the fires'),
    'tq-6': ('mercthrall-3', 4, {'A': 'Rhea', 'B': 'Okoro'}, 'a stone quarry', [('Rhea', 'northerner', 'woman', 'muscular', 'a mercenary hauling a big stone'), ('Okoro', 'southerner', 'man', 'beefy', 'a thrall in ' + THRALL + ', hauling a stone beside her'),
             ('an onlooker', 'elf', 'man', 'lean', 'a guard watching')], 'tense, stubborn', 'dusk, red light', 'from the side, the two of them straining'),
})
# The light ones (the designer, 2026-12-18: "some very light ones, e.g., the old one is 'northern green watch'"; then "can you generate the images too"): the twelve cards on the page.
# A people string stands for the whole people line (no people, an animal alone).
CARDS.update({
    'tr-1': ('none-85', 2, {}, "a fort's wall above a muddy road", [('a cheering merc', 'catfolk', 'woman', 'curvy', 'on the wall'), ('a cheering merc', 'orc', 'woman', 'muscular', 'on the wall'), ('a cheering merc', 'northerner', 'woman', 'chubby', 'on the wall'),
             ('a farmhand', 'southerner', 'woman', 'athletic', 'on the road below, diving after a runaway pig'), ('a farmhand', 'westerner', 'woman', 'plump', 'on the road below, chasing the pig')], 'funny, cheerful', 'late afternoon, sunny', 'from behind the women on the wall, the chase on the road below'),
    'tr-2': ('none-85', 4, {}, "a fort's wall above a long road through the plains", [('a merc', 'elf', 'woman', 'slender', 'saluting from the wall'), ('a merc', 'wolfkin', 'man', 'burly', 'saluting from the wall'), ('a merc', 'easterner', 'man', 'lean', 'saluting from the wall'),
             ('a merc', 'dragonkin', 'woman', 'athletic', 'saluting from the wall'), ('the marching soldiers far below', 'westerner', 'man', 'muscular', 'hundreds of them in long ranks under banners, small in the distance')], 'proud, stirring', 'sunset, golden light', 'from the wall, the army on the road below'),
    'tr-3': ('quest-174', 1, {}, 'a spring meadow at night', [('a squadmate', 'wolfkin', 'man', 'hunk', 'lying on a bedroll'), ('a squadmate', 'southerner', 'man', 'burly', 'lying on a bedroll'), ('a squadmate', 'elf', 'man', 'lean', 'lying on a bedroll'),
             ('a squadmate', 'northerner', 'man', 'chubby', 'lying on a bedroll')], 'peaceful', 'night, warm, a clear starry sky', 'wide, the men lying in the grass under the sky'),
    'tr-4': ('quest-174', 4, {}, 'a grassy roadside bank in a spring wood', [('a squadmate', 'catfolk', 'woman', 'slender', 'eating wild strawberries'), ('a squadmate', 'orc', 'man', 'burly', 'eating wild strawberries'), ('a squadmate', 'easterner', 'woman', 'curvy', 'eating wild strawberries'),
             ('a squadmate', 'dragonkin', 'man', 'athletic', 'eating wild strawberries')], 'happy', 'morning, fresh sunlight', 'close on the group sitting in the grass'),
    'tr-5': ('none-32', 1, {}, "a fort's dormitory", 'No people in the picture: only a stray cat lying with her newborn kittens in the middle of a bed. ', 'cosy', 'afternoon, soft light through a window', 'close on the bed'),
    'tr-6': ('none-32', 4, {}, "a fort's courtyard with doors all round", 'No people in the picture: only an old grey donkey waiting at a door. ', 'gentle', 'early morning', 'the donkey at a door, the courtyard around it'),
    'tr-7': ('none-5', 2, {}, "a fort's kitchen, at the wash tubs", [('a worker', 'westerner', 'woman', 'thick', 'humming as she washes a pot'), ('a merc', 'catfolk', 'woman', 'curvy', 'singing'), ('a merc', 'orc', 'woman', 'muscular', 'singing'),
             ('a merc', 'easterner', 'woman', 'athletic', 'singing')], 'warm', 'evening, lamplight', 'the group at the tubs, singing'),
    'tr-8': ('none-5', 4, {}, "a fort's yard", [('the teacher', 'dragonkin', 'woman', 'curvy', 'showing a country dance step'), ('a learner', 'northerner', 'man', 'beefy', 'stumbling over his feet'), ('a learner', 'southerner', 'woman', 'athletic', 'dancing'),
             ('a learner', 'elf', 'man', 'lean', 'dancing')], 'merry', 'dusk, torches lit', 'wide, the dancers in the yard'),
    'tr-9': ('quest-41', 1, {}, 'a slow clear river in green riverlands', [('a squadmate', 'orc', 'man', 'hunk', 'swimming, shirtless'), ('a squadmate', 'westerner', 'man', 'burly', 'jumping in, shirtless'), ('a squadmate', 'catfolk', 'man', 'lean', 'swimming'),
             ('a squadmate', 'northerner', 'man', 'muscular', 'wading in, his armour piled on the bank')], 'joyful', 'afternoon, hot and sunny', 'from the bank'),
    'tr-10': ('quest-41', 2, {}, 'a grain barge on a wide river', [('a squadmate', 'easterner', 'woman', 'slender', 'lying on the grain sacks'), ('a squadmate', 'dragonkin', 'woman', 'thick', 'lying on the grain sacks'), ('a squadmate', 'southerner', 'woman', 'curvy', 'lying on the grain sacks'),
             ('the barge woman', 'westerner', 'woman', 'athletic', 'poling the barge')], 'lazy, content', 'midday, sun on the water', 'wide, along the barge'),
    'tr-11': ('none-372', 2, {}, "a fort's hall", [('a merc', 'orc', 'woman', 'chubby', 'sewing'), ('a merc', 'elf', 'woman', 'curvy', 'sewing'), ('a merc', 'northerner', 'woman', 'athletic', 'sewing'), ('a merc', 'catfolk', 'woman', 'slender', 'sewing')],
              'warm, proud', 'evening, firelight', 'over the long table and the great banner spread across it'),
    'tr-12': ('none-372', 3, {}, "a fort's yard", [('a merc', 'wolfkin', 'man', 'burly', 'carrying a log bench'), ('a merc', 'easterner', 'woman', 'athletic', 'hammering a bench'), ('a merc', 'southerner', 'man', 'lean', 'sitting on a finished bench'),
              ('a merc', 'dragonkin', 'woman', 'curvy', 'laughing')], 'cheerful', 'evening, the fire lit', 'wide, the ring of benches round the fire'),
})
# Two-person slices of life (the designer, 2026-12-18: "sample a few slice of life with only 2 mercs?"; "sample in the artifact too with image. like 6 images").
CARDS.update({
    'ts-1': ('pair-7', 1, {'A': 'Grosh', 'B': 'Aerin'}, "a fort's barracks room", [('Grosh', 'orc', 'man', 'burly', 'sitting by the bed with a bowl of soup'), ('Aerin', 'elf', 'man', 'lean', 'feverish in bed under a blanket')],
             'tender, quiet', 'night, one candle', 'beside the bed'),
    'ts-2': ('trait-23', 3, {'A': 'Halvard', 'B': 'Mira'}, "a fort's mess hall", [('Halvard', 'northerner', 'man', 'beefy', 'calmly setting the story straight'), ('Mira', 'catfolk', 'woman', 'curvy', 'caught mid-boast, arms raised, embarrassed'),
             ('a laughing merc', 'southerner', 'man', 'chubby', ''), ('a laughing merc', 'easterner', 'woman', 'slender', '')], 'funny', 'evening, lamplight', 'across the table'),
    'ts-3': ('none-370', 4, {'A': 'Brenna', 'B': 'Tarvos'}, "a fort's dormitory", [('Brenna', 'westerner', 'woman', 'thick', 'reading a book aloud on her bunk'), ('Tarvos', 'dragonkin', 'man', 'burly', 'listening rapt on the next bunk')],
             'cosy', 'evening, lamplight', 'the two of them on their bunks'),
    'ts-4': ('none-190', 1, {'A': 'Fenn', 'B': 'Jun'}, "a fort's dormitory", [('Fenn', 'wolfkin', 'man', 'hunk', 'just woken, propped on an elbow in his bunk'), ('Jun', 'easterner', 'man', 'lean', 'sitting by a small lamp, sewing a torn shirt')],
             'quiet, touching', 'night, one small lamp', 'from the side, both of them'),
    'ts-5': ('need-12', 3, {'A': 'Kofi', 'B': 'Sylwen'}, "a fort's tavern", [('Kofi', 'southerner', 'man', 'muscular', 'listening, pushing a beer across to her'), ('Sylwen', 'elf', 'woman', 'athletic', 'tired, talking, her head on her hand')],
             'warm', 'late evening, firelight', 'at their table'),
    'ts-6': ('none-130', 1, {'A': 'Draxos', 'B': 'Olaf'}, 'a country crossroads among hills', [('Draxos', 'dragonkin', 'man', 'athletic', 'pointing one way, laughing'), ('Olaf', 'northerner', 'man', 'chubby', 'pointing the other way, laughing')],
             'funny', 'dusk', 'full figures at the crossroads'),
})
# The light slice of life, first draft (the designer, 2026-12-18: "pls draft some first like 5-6 then create images then artifact"): table/six.
CARDS.update({
    'tu-1': ('job-1', 4, {'A': 'Nadia'}, "a fort's bathhouse", [('Nadia', 'westerner', 'woman', 'curvy', 'a bath attendant in a simple linen dress, sitting on the edge of the warm pool with her feet in the water, chatting'),
             ('a bather', 'orc', 'man', 'burly', 'in the pool up to his chest'), ('a bather', 'elf', 'woman', 'slender', 'in a bathrobe, coming in with a towel')], 'relaxed, warm', 'evening, lamplight and steam', 'wide, the pool and the three of them'),
    'tu-2': ('need-1', 2, {'A': 'Ilse'}, "a fort's common room on reading night", [('Ilse', 'northerner', 'woman', 'thick', 'curled in a chair in the corner by the fire, boots off, a thick book on her knees'),
             ('a reader', 'catfolk', 'woman', 'slender', 'reading at a table behind'), ('a listener', 'southerner', 'woman', 'curvy', 'at a table behind')], 'cosy', 'evening, firelight', 'the corner by the fire, the room behind her'),
    'tu-3': ('none-1', 3, {'A': 'Corwin', 'B': 'Mei'}, "a fort's common room", [('Corwin', 'wolfkin', 'man', 'burly', 'frowning at his cards'), ('Mei', 'easterner', 'woman', 'slender', 'grinning, laying down a winning hand')],
             'funny', 'evening, candlelight', 'across the table, both of them'),
    'tu-4': ('pair-1', 4, {'A': 'Freya', 'B': 'Bjorn'}, "a fort's kitchen", [('Freya', 'northerner', 'woman', 'athletic', 'standing back to back with her brother, chin up'), ('Bjorn', 'northerner', 'man', 'lean', 'standing back to back with his sister, on his toes'),
             ('the cook', 'orc', 'woman', 'plump', 'holding a wooden spoon flat across the tops of their heads to judge')], 'funny', 'midday', 'full figures'),
    'tu-5': ('people-1', 1, {'A': 'Vharun'}, "a fort's bathhouse", [('Vharun', 'dragonkin', 'man', 'burly', 'sitting happily in a steaming hot tub'), ('a merc', 'southerner', 'man', 'lean', 'pulling his toes back from the hot water, wincing'),
             ('a merc', 'westerner', 'man', 'beefy', 'shaking his scalded hand')], 'funny', 'evening, thick steam', 'full figures, the tub in the middle'),
    'tu-6': ('trait-1', 3, {'A': 'Pell'}, "the front step of a building in a fort's yard", [('Pell', 'southerner', 'man', 'muscular', 'an old sailor carving a small wooden ship'), ('a merc', 'elf', 'woman', 'curvy', 'sitting with a mug, watching'),
             ('a merc', 'catfolk', 'man', 'lean', 'sitting, watching'), ('a merc', 'easterner', 'woman', 'athletic', 'leaning on the doorpost, watching')], 'peaceful', 'evening sun', 'the step and the group around him'),
})
# The 1-star pilot (point 1782): table/slice, six cards.
CARDS.update({
    'tv-1': ('none-2', 2, {'A': 'Ragna', 'B': 'Lian'}, "the top of a fort's wall above open hills", [('Ragna', 'orc', 'woman', 'muscular', 'sitting on the edge of the wall, legs hanging over, holding out a bag of nuts'), ('Lian', 'easterner', 'woman', 'curvy', 'sitting beside her, legs hanging over, taking a nut')],
             'peaceful', 'sunset, golden light', 'from the side, both of them and the hills beyond'),
    'tv-2': ('thrall-4', 1, {}, "a plain timber sleeping room with an iron stove", [('a thrall', 'northerner', 'man', 'burly', 'fast asleep on his back in bed under a thick blanket, snoring, mouth open'), ('a thrall', 'catfolk', 'man', 'lean', 'awake in the next bed in a wool shirt, pillow pressed over his ears'),
             ('a thrall', 'dragonkin', 'man', 'chubby', 'asleep under a blanket')], 'cosy, funny', 'deep winter night, glow from the stove', 'over the ring of beds round the stove'),
    'tv-3': ('company-3', 1, {}, "the shady side of a fort's smithy", [('a smith', 'orc', 'man', 'burly', 'snoring on the grass, hammer beside him'), ('a smith', 'westerner', 'man', 'beefy', 'asleep against the wall in his apron'), ('a smith', 'wolfkin', 'man', 'hunk', 'asleep on his back, arms spread')],
             'lazy, funny', 'afternoon, blazing summer sun beyond the shade', 'full figures in the shade'),
    'tv-4': ('people-3', 1, {'A': 'Varg'}, "a fort's workshop", [('Varg', 'wolfkin', 'man', 'hunk', 'sitting on a stool, brushing out his big fluffy tail, loose fur drifting everywhere'), ('a merc', 'easterner', 'man', 'lean', 'picking fur off his work, annoyed')],
             'funny', 'midday, hot summer light', 'full figures'),
    'tv-5': ('captives-4', 3, {'A': 'Tobin'}, "the stone front steps of a hall in a fort's yard", [('Tobin', 'westerner', 'man', 'athletic', 'sitting on the steps playing a fiddle'), ('a merc', 'elf', 'woman', 'thick', 'sitting on the grass, boots off, listening'),
             ('a captive', 'southerner', 'woman', 'slender', 'in a plain tunic, listening at the window behind')], 'peaceful', 'dusk, warm light in the window', 'wide, the steps and the grass'),
    'tv-6': ('need-4', 4, {}, 'the timbered entrance of a mine in a hillside', [('a miner', 'catfolk', 'woman', 'athletic', 'sitting on an upturned bucket, dusty, sipping from a cup'), ('a miner', 'northerner', 'man', 'chubby', 'sitting on an upturned bucket, dusty, laughing'), ('a miner', 'orc', 'woman', 'curvy', 'sitting on an upturned bucket, dusty, face turned to the sun')],
             'content', 'midday sun', 'the group in front of the entrance'),
})
# Ten personality events (the designer, 2026-12-22: "demo like 5 single unit event, 5 two unit event. vary merc/thralls"; "the classic rpgey feeling"): table/person.
T = 'a thrall in worn rags and an iron collar, '
CARDS.update({
    'tw-1': ('person-1', 3, {'A': 'Miro'}, "a fort's main gate", [('Miro', 'catfolk', 'man', 'athletic', 'leading the way in, singing with a mug raised, an arm round a new friend'), ('a new friend', 'orc', 'man', 'burly', 'singing at the top of his voice'), ('a new friend', 'westerner', 'woman', 'curvy', 'laughing, a fiddle under her chin')],
             'rowdy', 'midnight, torches and a full moon', 'from inside the gate, the three coming in'),
    'tw-2': ('person-2', 1, {'A': 'Drogan'}, 'a big castle kitchen', [('Drogan', 'dragonkin', 'man', 'chubby', T + 'fast asleep curled inside a huge iron cauldron, one arm and his tail hanging over the rim, a scrubbing brush in his hand'), ('the cook', 'northerner', 'man', 'burly', 'standing over the cauldron with a ladle, astonished')],
             'funny', 'late afternoon, glow of the hearth', 'full figures, the cauldron in the middle'),
    'tw-3': ('person-3', 1, {'A': 'Kofi'}, "a fort's training yard", [('Kofi', 'southerner', 'man', 'muscular', 'shirtless, sweating, his practice sword crossed with the other, a slow grin'), ('the swordmaster', 'easterner', 'man', 'hunk', 'shirt open, breathing hard, his face close to the other man, holding his gaze')],
             'charged, flirtatious', 'golden evening sun, dust in the air', 'close, waist up, the two of them over crossed practice swords'),
    'tw-4': ('person-4', 4, {'A': 'Astrid'}, 'a narrow stone bridge over a deep gorge', [('Astrid', 'northerner', 'woman', 'muscular', 'in battered plate and fur, planted alone in the middle of the bridge, swinging a greatsword'), ('an enemy raider', 'orc', 'man', 'burly', 'knocked back off his feet by her blow'), ('an enemy raider', 'wolfkin', 'man', 'muscular', 'charging at her with an axe')],
             'epic, heroic', 'stormy dusk, wind and rain', 'low from the bridge behind the raiders, her facing us'),
    'tw-5': ('person-5', 4, {'A': 'Mogra'}, "a fort's stone smithy with a newly built forge", [('Mogra', 'orc', 'woman', 'muscular', T + 'dusty with mortar, taking a hammer in both hands, proud and moved'), ('the smith', 'dragonkin', 'man', 'burly', 'in a leather apron, holding the hammer out to her with a nod')],
             'proud, warm', 'night, the first fire roaring in the forge', 'the two of them before the forge'),
    'tw-6': ('person-6', 4, {'A': 'Sylra', 'B': 'Rolf'}, "a fort's yard deep in snow", [('Rolf', 'wolfkin', 'man', 'lean', T + 'standing in the snow, shivering, holding out the pieces of a broken plate in both hands, eyes down'), ('Sylra', 'elf', 'woman', 'slender', 'in a rich fur cloak, leaning in a warm doorway with a cup of hot wine, watching him with a cold little smile')],
             'grim, cold', 'winter dusk, snow falling', 'him in front, her in the lit doorway behind'),
    'tw-7': ('person-7', 3, {'A': 'Edmund', 'B': 'Tika'}, 'a town horse market', [('Tika', 'catfolk', 'woman', 'curvy', 'one hand on the neck of a tired old horse with a bandaged leg, her sales smile freezing'), ('Edmund', 'westerner', 'man', 'beefy', 'shaking his head, plain-faced and honest'), ('the merchant', 'southerner', 'man', 'chubby', 'in fine robes, closing his purse, eyebrows raised')],
             'funny', 'bright morning', 'full figures round the horse'),
    'tw-8': ('person-8', 2, {'A': 'Amara', 'B': 'Vexa'}, "a fort's armoury", [('Vexa', 'dragonkin', 'woman', 'athletic', 'sitting on a bench in dented armour, tears running down her face, her stained hands held out'), ('Amara', 'southerner', 'woman', 'thick', 'kneeling before her, gently washing her hands in a bowl of water with a cloth')],
             'tender', 'night, one candle', 'close on the two of them'),
    'tw-9': ('person-9', 3, {'A': 'Jiro', 'B': 'Liora'}, "the snowy roof of a fort's great hall, pine forest beyond", [('Jiro', 'easterner', 'man', 'lean', T + 'a blanket round his shoulders, sitting on the roof ridge with a shovel across his knees, looking up'), ('Liora', 'elf', 'woman', 'athletic', T + 'a blanket round her shoulders, sitting beside him, looking up in wonder')],
             'beautiful, still', 'the last of the night, green northern lights across the whole sky', 'wide, the two small under the huge sky'),
    'tw-10': ('person-10', 1, {'A': 'Borgu', 'B': 'Eirik'}, "a fort's plain thralls' quarters", [('Eirik', 'northerner', 'man', 'muscular', T + 'sitting on a straw bed, holding a steaming bowl of soup, his hard face softening'), ('Borgu', 'orc', 'man', 'burly', 'a merc in leather armour, sitting on the floor beside him, elbows on his knees, listening')],
             'tender', 'evening, lantern light', 'close, the two of them at one height'),
})
# Nine of the personality pairs (the designer, 2026-12-22: "pls demo like 5-10 events on an artifact with images again"): table/ideas/pairs.jsonl, by title.
CARDS.update({
    'tx-1': ('The Black Stallion', 0, {'A': 'Kaelen'}, "the horse paddock outside a fort's wall", [('Kaelen', 'southerner', 'man', 'muscular', 'thrown off the back of a rearing black stallion toward the wooden fence, shocked'), ('the trader', 'westerner', 'man', 'chubby', 'behind the fence, both hands on his head')],
             'wild, exciting', 'bright morning, dust in the air', 'from the side, the rearing horse and the man in the air'),
    'tx-2': ('The Stuck Door', 0, {'A': 'Brokk'}, "a fort's storeroom corridor", [('Brokk', 'orc', 'man', 'burly', 'roaring, his boot smashing through a thick plank door, splinters flying'), ('a merc', 'elf', 'woman', 'curvy', 'behind him with an empty basket, eyebrows raised')],
             'fierce, a little funny', 'midday, light from a small window', 'from the side, the door and the kick'),
    'tx-3': ('Somebody to Listen', 0, {'A': 'Ren'}, "a fort's common room", [('a merc', 'northerner', 'woman', 'athletic', 'talking, homesick, tears in her eyes, a cup held in both hands'), ('Ren', 'easterner', 'man', 'lean', 'sitting close beside her, silent, his whole attention on her')],
             'tender, quiet', 'late evening, firelight', 'close on the two of them on one bench by the fire'),
    'tx-4': ('Only Colored Water', 0, {'A': 'Sable'}, "a fort's front gate", [('Sable', 'wolfkin', 'woman', 'curvy', 'holding up an open red potion bottle, licking a drop from her lip, one eyebrow raised, unimpressed'), ('the peddler', 'westerner', 'man', 'lean', 'sweating beside his crate of red potion bottles, holding out a coin purse')],
             'cool, sly', 'late afternoon, long golden light', 'waist up, her in front and him caught beside her'),
    'tx-5': ('The Stump Came Out', 0, {'A': 'Grusha'}, 'a bean field below a fort', [('Grusha', 'orc', 'woman', 'muscular', T + 'covered in earth, heaving a huge tree stump up out of its hole with a long wooden lever, teeth gritted')],
             'proud, triumphant', 'sunset, golden light', 'low, her and the stump against the sky'),
    'tx-6': ('Fire in the Pan', 0, {'A': 'Nima'}, "a fort's big stone kitchen", [('Nima', 'southerner', 'woman', 'slender', T + 'calmly lowering an iron lid onto a pan with tall flames, her face perfectly at ease'), ('a cook', 'northerner', 'man', 'burly', 'behind her, shouting, arms thrown up'), ('a cook', 'catfolk', 'man', 'chubby', 'behind her, backing away in fright')],
             'tense', 'evening, the kitchen lit orange by the flames', 'her and the burning pan in front, the cooks behind'),
    'tx-7': ('Back and Forth with the Stones', 0, {'A': 'Vharun'}, "a fort's bare walled yard", [('a thrall', 'westerner', 'man', 'athletic', T + 'bent under a heavy stone in his arms, exhausted, sweating'), ('Vharun', 'dragonkin', 'man', 'muscular', 'in dark leather, lounging on a pile of stones, watching him with a small cruel smile')],
             'grim', 'dusk, a heavy grey sky, one torch', 'the thrall in front, the merc behind him on the pile'),
    'tx-8': ('Flirting at the Mill', 0, {'A': 'Lorin'}, 'the doorway of a country watermill', [('Lorin', 'elf', 'man', 'athletic', 'leaning on the doorpost with a charming smile, an open-necked shirt'), ('the miller', 'northerner', 'woman', 'thick', 'a cheerful widow in a floury apron, laughing and blushing, pushing a full sack of grain into his arms')],
             'flirtatious, warm', 'sunny late morning', 'close, waist up, the two of them in the doorway'),
    'tx-9': ('Too Fast Downhill', 0, {'A': 'Tika'}, 'a steep country road', [('Tika', 'catfolk', 'woman', 'athletic', 'on the driving seat of a two-horse cart tipping over as a wheel flies off, cabbages spilling behind her, her eyes wide')],
             'wild, comic', 'windy noon, big white clouds', 'from the side, the tipping cart across the slope'),
})
# Sixteen across the whole spectrum (the designer, 2026-12-22: "pilot 2-3 events from clashing pairs, and a bunch of random events ... spread over the spectrum"): table/ideas/mixed.jsonl, by title.
CARDS.update({
    'ty-1': ('Raiders by the Trees', 0, {'A': 'Hilde', 'B': 'Miro'}, "just outside a fort's open gate at night, dark trees beyond", [('Hilde', 'northerner', 'woman', 'muscular', 'charging forward with sword raised and a fierce grin, a torch in her other hand'), ('Miro', 'catfolk', 'man', 'slender', 'a merc peeping out from behind the gate post, terrified, clutching a lantern'), ('a raider', 'westerner', 'man', 'beefy', 'stumbling back in shock, caught by the torchlight')],
             'fierce', 'deep night, torchlight', 'from the side, her in the middle, him behind her, the raider in front of her'),
    'ty-2': ("The Patrol That Wasn't", 0, {'A': 'Dario', 'B': 'Yuna'}, "a captain's plain office in a fort", [('Dario', 'westerner', 'man', 'lean', 'a merc, his smooth smile frozen, glaring sideways at Yuna'), ('Yuna', 'easterner', 'woman', 'athletic', 'a merc standing straight, speaking up plainly, an honest open face'), ('the captain', 'orc', 'man', 'burly', 'behind the desk, arms crossed, looking at Dario with a raised eyebrow')],
             'awkward, a little funny', 'morning, light from a window', 'waist up, the two mercs side by side before the desk'),
    'ty-3': ('Bread After Dark', 0, {'A': 'Corvin', 'B': 'Tamsa'}, "a fort's thrall quarters, a row of iron cages", [('Tamsa', 'southerner', 'woman', 'curvy', 'a merc kneeling at a cage, passing a loaf through the bars, a finger to her lips, a kind smile'), ('a thrall', 'northerner', 'man', 'muscular', T + 'inside the cage, taking the bread with both hands, hardly believing it'), ('Corvin', 'elf', 'man', 'lean', 'in dark leather, asleep in a chair in the background, a ring of keys on his belt')],
             'tender, hushed', 'night, one small lantern', 'close on the two at the bars, the sleeper far behind'),
    'ty-4': ('The Last One Chopping', 0, {'A': 'Ragna', 'B': 'Fenn'}, "a woodyard inside a fort, split logs piled high all around", [('Ragna', 'orc', 'woman', 'athletic', 'swinging an axe down onto a log, sweating, glaring across at Fenn'), ('Fenn', 'wolfkin', 'man', 'muscular', 'his axe raised high, sweating, teeth gritted, glaring back at her')],
             'spirited, stubborn', 'after sunset, torchlight, a deep blue sky', 'the two facing each other across two chopping blocks'),
    'ty-5': ('One Cloak for Two', 0, {'A': 'Aldric', 'B': 'Sera'}, "the top of a fort's wall, misty hills beyond", [('Sera', 'dragonkin', 'woman', 'curvy', 'leaning her head on his shoulder, a spear resting beside her, smiling'), ('Aldric', 'northerner', 'man', 'burly', 'holding one big fur cloak round both of them, looking at her instead of the sunrise')],
             'romantic', 'sunrise, pink and gold light, cold misty air', 'close, the two sitting together on the wall'),
    'ty-6': ('Visitors for the Handsome One', 0, {'A': 'Lucan'}, "a fort's sunny courtyard", [('Lucan', 'westerner', 'man', 'athletic', 'very handsome, an open-necked shirt, holding an idle broom, smiling helplessly'), ('a village woman', 'southerner', 'woman', 'thick', 'holding out a fresh pie to him, blushing'), ('a village woman', 'easterner', 'woman', 'slender', 'winding a long knitted scarf round his neck, delighted')],
             'playful, flirtatious', 'sunny late morning', 'waist up, him in the middle'),
    'ty-7': ('Hot Water After Drill', 0, {}, "a fort's steaming stone bathhouse with one big sunken bath", [('a merc', 'orc', 'man', 'muscular', 'in the water up to his chest, head back, eyes closed in bliss'), ('a merc', 'elf', 'man', 'lean', 'in the water up to his chest, laughing, wringing out his long hair'), ('a merc', 'northerner', 'man', 'burly', 'climbing in, a towel firmly round his waist, mud still on his arms')],
             'cosy', 'rainy evening, warm lantern light and thick steam', 'the bath across the middle, rain on the dark window behind'),
    'ty-8': ('Chained to the Mill', 0, {'A': 'Joren'}, 'the dim inside of an old stone mill', [('Joren', 'westerner', 'man', 'muscular', T + 'chained by the wrists to the beam of a great millstone, straining to push it round, sweating, exhausted'), ('a guard', 'dragonkin', 'man', 'beefy', 'in leather armour, behind him, pointing and shouting')],
             'grim', 'hot afternoon, dusty light through one small window', 'from the front, him pushing toward us, the guard behind'),
    'ty-9': ('Lost in the Fog', 0, {'A': 'Vesna'}, 'a bare hillside of rocks and heather in thick fog', [('Vesna', 'wolfkin', 'woman', 'athletic', 'a seasoned merc in her thirties with a mature face, holding up a lantern, reaching out her hand, relieved'), ('the old shepherd', 'northerner', 'man', 'lean', 'old, white-bearded, sitting tired against a rock, looking up in hope')],
             'eerie turning hopeful', 'dusk, thick grey fog, one warm lantern', 'wide, the two in the middle, fog all around'),
    'ty-10': ('Stew for a Secret', 0, {}, "a fort's stone prison corridor", [('the captive', 'catfolk', 'man', 'lean', 'a bandit behind the bars of his cell, gripping them, staring at the stew, starving'), ('a guard', 'southerner', 'woman', 'thick', 'sitting at ease on a stool outside the bars, a bowl of steaming stew in one hand, lifting a spoon, a sly smile')],
             'cunning', 'night, one torch', 'from the side, the bars between the two of them'),
    'ty-11': ('An Old Comrade', 0, {'A': 'Bram'}, "the yard in front of a fort's storehouse", [('Bram', 'westerner', 'man', 'burly', 'a merc, unarmed, one open hand held out, calm, recognising him'), ('the leader of the deserters', 'southerner', 'man', 'muscular', "in a worn, torn soldier's coat, thin and hungry, his sword sinking, his eyes wet")],
             'dramatic', 'night, moonlight and one torch', 'close, the two face to face, the lowered sword between them'),
    'ty-12': ('The Camp Was Drunk', 0, {}, "a bandit camp in a forest clearing, tents and a low campfire", [('a merc', 'elf', 'woman', 'athletic', 'walking out of the dark trees with a drawn sword, cool, a small smile'), ('a merc', 'dragonkin', 'man', 'muscular', 'walking beside her, a great axe on his shoulder, unhurried'), ('a bandit', 'westerner', 'man', 'chubby', 'sitting drunk by the fire, a mug slipping from his hand, only now seeing them')],
             'cool', 'night, firelight against dark blue woods', 'low, from behind the drunk bandit, the two mercs walking toward us'),
    'ty-13': ('The Dead Woke Up', 0, {}, 'a vast old underground tomb of stone coffins, where many skeleton warriors in rusted armour climb out of their graves, blue light in their eye sockets', [('a merc', 'easterner', 'woman', 'curvy', 'just woken, back to back with her comrade, a torch thrust at the skeletons, frightened but fighting'), ('a merc', 'wolfkin', 'man', 'burly', 'swinging a sword through a skeleton, dry bones and dust flying, snarling')],
             'eerie', 'midnight, one torch and cold blue light', 'the two in the middle, the dead closing in on every side'),
    'ty-14': ('The Queen at Our Gate', 0, {}, "a fort's front gate with its doors wide open", [('the queen', 'southerner', 'woman', 'curvy', 'on a tall white horse, a gold crown and a rich blue cloak, smiling, looking about her with delight'), ('a knight', 'northerner', 'man', 'muscular', 'in shining plate armour, on foot, holding her horse by the bridle'), ('a merc', 'orc', 'woman', 'burly', 'in worn leather, bowing low before the queen, awed and proud')],
             'grand', 'bright clear morning, golden light', 'low, the queen on her horse high in the middle'),
    'ty-15': ('The Dragon Took the Gold', 0, {}, "the top of a fort's stone tower, where an enormous red dragon has torn the roof off the vault and scoops up a pile of gold coins in its claws, its wings spread across the sky", [('a merc', 'catfolk', 'woman', 'athletic', 'small on the wall in front, drawing her bow, desperate'), ('a merc', 'westerner', 'man', 'burly', 'small beside her, shielding his face from the wind of its wings')],
             'terrifying, awesome', 'dusk, a burning red sky', 'wide and low, the dragon filling the sky, the two small below it'),
    'ty-16': ('The Wizard and the Demon', 0, {}, "a fort's yard before its smashed gate, where a towering horned black demon wreathed in fire forces its way in", [('the wizard', 'easterner', 'woman', 'slender', 'old, long white hair and a long dark robe, throwing a great bolt of lightning from her raised staff'), ('a merc', 'northerner', 'man', 'muscular', 'beside her, shield up, sword drawn, roaring'), ('a merc', 'elf', 'woman', 'athletic', 'on her other side, loosing an arrow')],
             'epic', 'stormy night, lightning and firelight', 'from the side, the lightning striking the demon in the middle'),
})
# One of every event family the mixed pilot missed (the designer, 2026-12-22: "please add sample for: Raiders at the gate ... and other types of events you might have missed"): table/ideas/families.jsonl.
CARDS.update({
    'tz-1': ('The Farmer Gave Our Name', 0, {}, 'the yard of a small farm in a green valley, the barn doors torn open and a cart piled with loot', [('a bandit leader', 'westerner', 'woman', 'athletic', 'crouching before the farmer with a dagger resting on her knee, smiling dangerously'), ('the farmer', 'southerner', 'man', 'chubby', 'sitting on the ground, sweating, pointing down the road with a shaking hand'), ('a bandit', 'orc', 'man', 'burly', 'behind them, a squawking hen under each arm, grinning')],
             'menacing', 'late afternoon, long shadows', 'low, the leader and the farmer face to face in front'),
    'tz-2': ('Wolves Took the Flock', 0, {}, 'a hill pasture at the edge of a dark forest, a pack of giant grey wolves driving a flock of panicking sheep downhill, the largest wolf in front', [('the shepherd', 'northerner', 'man', 'lean', 'about fifty, with a thick grey beard, high up in a bare tree, hugging the trunk, terrified')],
             'frightening', 'night, a full moon', 'low, the largest wolf running toward us, the tree and the shepherd behind'),
    'tz-3': ("The Tax Collector's Knights", 0, {}, "a fort's plain yard", [('the tax collector', 'westerner', 'man', 'lean', 'in fine dark velvet and a feathered hat, reading from a very long scroll, his nose in the air'), ('a knight', 'westerner', 'woman', 'muscular', 'behind him in full plate armour, one hand on her sword, stern'), ('a merc', 'dragonkin', 'man', 'burly', 'facing them with crossed arms, jaw set, angry')],
             'tense', 'grey cold morning', 'from the side, the two sides facing each other'),
    'tz-4': ('The Captive Played Sick', 0, {}, "a fort's stone prison corridor, one cell door wide open", [('the captive', 'catfolk', 'woman', 'athletic', "in plain torn prison clothes, pulling the guard's big dark cloak round her shoulders as she runs toward us, looking back, eyes bright"), ('the guard', 'northerner', 'man', 'beefy', 'sitting dazed on the wet floor by the cell door, an upturned bucket beside him, holding his head')],
             'daring', 'deep night, one torch', 'her in front, the guard and the open cell behind'),
    'tz-5': ('Wrestling the Orc', 0, {}, "a fort's muddy training yard in the rain", [('the orc warrior', 'orc', 'man', 'burly', 'huge, flat on his back in the mud, roaring with laughter'), ('our fighter', 'southerner', 'woman', 'muscular', 'covered in mud, kneeling on his chest, both fists raised in triumph, laughing')],
             'rowdy', 'rainy afternoon', 'close and low, mud splashing'),
    'tz-6': ('The Archer in the Trees', 0, {}, 'the edge of a forest of enormous old trees', [('the elven archer', 'elf', 'woman', 'slender', 'in green and silver, one hand still on the branch she climbed down from, a longbow on her back, calm, studying the guard'), ('a guard', 'easterner', 'man', 'athletic', 'startled, his spear half raised, mouth open')],
             'mysterious', 'dawn, shafts of light through the mist', 'the archer in front, the guard facing her'),
    'tz-7': ('The Harbour Is Burning', 0, {}, 'a stone harbour town in flames, dragon-headed longships with striped sails in the water', [('a Northern raider', 'northerner', 'man', 'muscular', 'in furs, standing on the prow of a longship, axe raised, shouting'), ('a Western knight', 'westerner', 'woman', 'athletic', 'on the quay in plate armour and a blue cloak, sword drawn, furious, ready to meet him')],
             'epic', 'night, the sky red with fire', 'wide, the ship and the quay about to meet, the burning town behind'),
    'tz-8': ('No Wagons Cross the Bridge', 0, {}, 'a long stone bridge over a deep gorge, loaded wagons standing in a line, a rope tied across the road', [('a border guard', 'dragonkin', 'man', 'muscular', 'in red and gold armour, his halberd barring the way, haughty'), ('a border guard', 'elf', 'woman', 'athletic', 'in green and silver on the other side of the rope, bow in hand, glaring back at him'), ('a wagon driver', 'catfolk', 'man', 'chubby', 'slumped on the seat of the first wagon between them, chin in his hand, bored')],
             'uneasy', 'hot noon, haze over the gorge', 'the two guards facing each other across the rope, the wagon behind'),
    'tz-9': ('Sorry, Over Mulled Wine', 0, {'A': 'Torvald', 'B': 'Ishan'}, "a fort's snug tavern", [('Torvald', 'northerner', 'man', 'burly', 'flushed, teary-eyed, one hand on Ishan\'s shoulder, a steaming cup of dark red mulled wine in the other'), ('Ishan', 'southerner', 'man', 'athletic', 'surprised and touched, starting to smile, holding his own steaming cup')],
             'cosy', 'snowy night outside the window, candlelight', 'close, the two side by side at one table'),
    'tz-10': ('The Deer Smelled Her', 0, {'A': 'Delphine'}, 'a flowery forest meadow, a herd of deer leaping away into the trees', [('Delphine', 'elf', 'woman', 'curvy', 'her hair beautifully done, sniffing her own wrist, embarrassed, a bow in her other hand'), ('a hunter', 'wolfkin', 'man', 'lean', 'pinching his snout shut, giving her a long tired look')],
             'funny', 'fresh early morning', 'the two in front in the grass, the deer fleeing far behind'),
    'tz-11': ('The Thralls Sat Down', 0, {}, 'a muddy work field below a fort', [('a thrall', 'dragonkin', 'man', 'muscular', T + 'sitting in the mud, hungry and exhausted, looking up with fear and anger'), ('a thrall', 'westerner', 'woman', 'athletic', T + 'sitting in the mud beside him, head down'), ('a guard', 'orc', 'woman', 'muscular', 'in leather armour, standing over them, tapping a wooden cudgel in her palm')],
             'grim', 'cold drizzle, a heavy grey sky', 'from behind the guard, the two looking up'),
    'tz-12': ('Behind the Rock Wall', 0, {}, 'a mine tunnel, a rock wall exploding outward in fire, dust and flying stones, thick shining veins of ore showing behind it', [('a miner', 'orc', 'man', 'beefy', 'throwing himself down behind an ore cart, hands over his ears, laughing'), ('a miner', 'easterner', 'woman', 'athletic', 'ducking beside him, a lit fuse stick still in her hand, thrilled')],
             'thrilling', 'underground, the flash of the explosion', 'the two miners in front, the blast behind them'),
    'tz-13': ('Opening Night at the Inn', 0, {}, 'the common room of a brand-new inn, fresh garlands on the beams, full mugs and roast on the tables', [('a wandering fighter', 'wolfkin', 'woman', 'muscular', 'a big sword on her back, leaning over the table with interest'), ('a wandering fighter', 'southerner', 'man', 'lean', 'a travel cloak, a mouthful of roast, listening'), ('a merc', 'northerner', 'man', 'burly', 'telling them a story with wide arms, a mug in one hand')],
             'lively', 'night, warm lantern and hearth light', 'close round one table'),
    'tz-14': ('Ice on the Well', 0, {}, "a fort's yard under the first deep snow, a stone well rimmed with icicles, bare fields beyond the open gate", [('a merc', 'catfolk', 'woman', 'curvy', 'wrapped in a thick cloak and scarf, breaking the ice in the well with a long pole, shivering, her breath steaming')],
             'bleak, beautiful', 'pale early morning, light snow falling', 'wide, her and the well in the middle of the white yard'),
    'tz-15': ('Honey from a Stranger', 0, {}, "a fort's front gate, a country road behind", [('the old beekeeper', 'westerner', 'woman', 'chubby', 'old, white-haired, dusty from the road, beaming, holding out a big clay pot of golden honey'), ('a guard', 'dragonkin', 'man', 'muscular', 'taking it with both hands, surprised and moved')],
             'heartwarming', 'golden late afternoon', 'waist up, the pot between them'),
    'tz-16': ('Under the Raised Swords', 0, {'A': 'Kazuo', 'B': 'Brenna'}, "a fort's yard hung with lanterns and flowers, an arch of raised swords overhead held from both edges of the picture", [('Kazuo', 'easterner', 'man', 'muscular', "in his best dark clothes, carrying Brenna in his arms, laughing"), ('Brenna', 'northerner', 'woman', 'curvy', 'in a simple white dress with flowers in her braids, her arms round his neck, laughing')],
             'joyful, romantic', 'warm dusk, petals in the air', 'from the front, the couple coming toward us under the swords'),
    'tz-17': ('He Would Not Kneel', 0, {}, 'a plain stone training hall for captives', [('the captive', 'orc', 'man', 'muscular', T + 'standing upright, wrists chained to a post, exhausted, sweating, staring straight ahead with a stubborn jaw'), ('a trainer', 'easterner', 'woman', 'slender', 'in dark leather, sitting on a stool in front of him, yawning, worn out')],
             'defiant', 'first light through a high window, a burnt-out torch', 'from the side, him tall, her slumped'),
    'tz-18': ('The Warlord Came Back', 0, {}, "a fort's open gate", [('the warlord', 'dragonkin', 'man', 'burly', 'in scarred black armour, on one knee, laying a huge axe on the ground, his head up, proud'), ('a merc', 'northerner', 'woman', 'athletic', 'in front of him, her hand still on her sword, staring in disbelief')],
             'awe', 'stormy sunset, wind in the cloaks', 'low, the axe on the ground in front, the warlord behind it'),
})
# The Prestige tier-up events, nine tiers up the ladder, a region each (the designer, 2026-12-22: "you are missing the prestige tier up event"): table/ideas/tierups.jsonl.
CARDS.update({
    'tk-1': ('Smoke Above the Fort', 0, {}, 'outside the shut gate of a small plain wooden fort among enormous old trees, a thin line of smoke rising behind the wall', [('the elven scout', 'elf', 'woman', 'slender', 'in a green hooded cloak, crouching to set a small red potion bottle on the doorstep, glancing up at the wall, curious')],
             'curious, quiet', 'misty early morning', 'from the side, her and the bottle in front of the gate'),
    'tk-2': ('A Story About Us', 0, {}, "the long wooden hall of a northern Jarl, a great fire in the middle, snow outside the door", [('the storyteller', 'northerner', 'woman', 'curvy', 'standing on a table, swinging an imaginary sword, in the middle of a fight story'), ('the Jarl', 'northerner', 'man', 'burly', 'on a carved chair, a fur cloak and a silver circlet, leaning forward, delighted, slapping his knee')],
             'cosy, lively', 'snowy night, firelight', 'the storyteller in the middle, the Jarl beside her'),
    'tk-3': ('Waved Over to Eat', 0, {}, 'the quay of a tropical harbour city, a long table under palm-leaf shade with grilled fish and fruit', [('a harbour woman', 'southerner', 'woman', 'thick', 'laughing, waving toward us with one arm, a big plate of grilled fish in the other hand'), ('a merc', 'northerner', 'man', 'muscular', 'already sitting down at the table, mouth full, happy'), ('a fisherman', 'southerner', 'man', 'athletic', 'pushing along the bench to make room, grinning')],
             'friendly', 'sunny noon, bright blue water', 'from the front, as if we are being waved over'),
    'tk-4': ('Guarding the River Crossing', 0, {}, 'a shallow river crossing on a wide plain, heavy orc wagons rolling through the water behind', [('a merc', 'westerner', 'woman', 'athletic', 'standing guard in the shallow water, sword drawn, calm, watching the far bank'), ('the Warchief', 'orc', 'man', 'burly', 'huge, in furs and iron, riding past on a great war boar, giving her a nod of respect')],
             'steadfast', 'dusty golden evening', 'low, the guard in front, the Warchief beside her'),
    'tk-5': ('Cheered to the Castle', 0, {}, 'a road between green fields leading up to a royal castle, flower petals in the air, small flags along the fence', [('a merc captain', 'dragonkin', 'man', 'muscular', 'riding at the front on a black horse, one hand raised, proud and a little shy'), ('a farmer', 'westerner', 'woman', 'curvy', 'reaching up to give him flowers, cheering'), ('a townsman', 'westerner', 'man', 'chubby', 'waving his hat in the air, shouting with joy')],
             'jubilant', 'bright spring midday', 'from the front, the horse coming toward us between the cheering people'),
    'tk-6': ('Seated by the Empress', 0, {}, 'a vast red and gold palace hall, a low banquet table set with lacquer and porcelain', [('the Empress', 'easterner', 'woman', 'slender', 'on a raised seat in splendid gold and red robes and many hairpins, holding her open hand out to the seat beside her'), ('a merc captain', 'orc', 'woman', 'athletic', 'in polished but worn armour, bowing, honoured and nervous'), ('a great lord', 'easterner', 'man', 'lean', 'in rich silk at the table, staring at the orc woman in astonishment')],
             'stately', 'evening, hundreds of lanterns', 'wide, the Empress high in the middle'),
    'tk-7': ('Across the Desert to See Us', 0, {}, 'a market of coloured awnings at a desert oasis, a camel resting behind', [('a merc', 'elf', 'man', 'athletic', 'trying to eat at a small table, a spoon halfway to his mouth, embarrassed'), ('a traveller', 'southerner', 'woman', 'voluptuous', 'dusty from the desert, leaning in to look at him, hands on her cheeks, starstruck'), ('the Bazaar Master', 'catfolk', 'woman', 'curvy', 'in silk and gold jewelry, standing behind them, counting coins with a very pleased smile')],
             'bustling, funny', 'hot late afternoon, warm light through the awnings', 'close round the small table'),
    'tk-8': ('Leading the Great Hunt', 0, {}, 'a deep snowy forest of giant dark pines, huge grey wolves running alongside', [('a merc captain', 'southerner', 'woman', 'muscular', 'riding at the very front, spear raised, a wolf-fur cloak flying behind her, fierce and proud'), ('the Chieftain', 'wolfkin', 'man', 'burly', 'riding just behind her, old scars, a bone necklace, howling')],
             'solemn, wild', 'blue winter dusk, torchlight', 'low, the riders and wolves charging toward us'),
    'tk-9': ('The Ruler Stood Up', 0, {}, 'a colossal golden throne hall inside a mountain, hills of treasure on both sides, light falling from an opening far above', [('the ruler', 'dragonkin', 'woman', 'voluptuous', 'in splendid red and gold robes and a crown, risen from her enormous throne, one hand on her heart, deeply respectful'), ('a merc captain', 'northerner', 'man', 'muscular', 'in worn armour and a travel cloak, standing before the steps, seen from behind, head high')],
             'triumphant, awe', 'a single great beam of golden light', 'wide and low, the ruler standing high in the middle'),
})
def card(k):
    ev, n, names, place, ppl, mood, hour, view = CARDS[k]; 
    if k.startswith(('tx', 'ty', 'tz', 'tk')):
        v = next(e for e in map(json.loads, open(here + '/table/ideas/' + {'x': 'pairs', 'y': 'mixed', 'z': 'families', 'k': 'tierups'}[k[1]] + '.jsonl')) if e['title'] == ev)
        return dict(title=v['title'], text=v['text'], names=names, roles={}, people=ppl, mood=mood, hour=hour, view=view, place=place, ev=v)
    run = 'person' if k.startswith('tw') else 'slice' if k.startswith('tv') else 'six' if k.startswith('tu') else 'full' if k.startswith(('tq', 'tr', 'ts')) else 'pilot2'
    e = next(json.loads(l) for l in open(f'{here}/table/{run}/{ev.split("-")[0]}.jsonl') if json.loads(l)['id'] == ev); v = e['variations'][n - 1]
    return dict(title=v['title'], text=v['text'], names=names, roles={}, people=ppl, mood=mood, hour=hour, view=view, place=place, ev=e)
# Aligned with art.md (the designer, 2026-12-22: "do realign the arsttyle with the core art document"): the approved E-0585 event frame;
# beastfolk in each person's own words, never the "real wolf's head" paragraph (pt 1696); at most three people. The style block already loads the shared file.
AP.FRAME = "A wide landscape event illustration, 1536 × 1024 pixels (3:2, wider than tall), for a fantasy mercenary-company management game, shown on the event's card: one clear moment, read at a glance, the main action in the middle third."
AP.BEASTS = ''
for sex, words in {'man': {'wolfkin': 'a furry wolfman with a muzzle, fur all over his face and body', 'catfolk': 'a furry catman with a muzzle, fur all over his face and body', 'dragonkin': 'a scaled dragonman with a snout, scales all over his face and body'}, 'woman': {'wolfkin': 'a woman with wolf ears and a tail', 'catfolk': 'a woman with cat ears and a tail', 'dragonkin': 'a woman with small horns'}}.items(): AP.BEAST[sex].update(words)
if __name__ == '__main__':
    for k in [k for k in CARDS if k.startswith(ARGS[0] if ARGS else 'tp')]:
        c = card(k)
        open(f'{here}/prompts/{k}.txt', 'w').write('\n\n'.join([AP.FRAME, AP.text(c), f"The place: {c['place']}.", (c['people'] if isinstance(c['people'], str) else AP.people(c) + (NEVER if any('thrall' in (p[4] if len(p) > 4 else '') for p in c['people']) else '')) + AP.look(c), AP.STYLE]) + '\n')
    print(open(f'{here}/prompts/{k}.txt').read())

# E-0494: four merc voice sets with none yet, written to E-0365's writer-brief.md and appended to its sets-men.json / sets-women.json
# (as the 13 archetypes of D-1103 point 1145 were): brainwashed (archetype 152, point 1386; in the halting, mind-controlled style the designer
# asked for the thrall disposition: "brainwashed should have smaller sentences, like unnaturally, kinda like mind controlled dialogues. eg.., Go...ing.")
# and scary softie (it never had one). A merc's thanks fits a relic and a Patient bed (D-0784). Re-running replaces these four.
import json, os, glob
E = os.path.dirname(os.path.abspath(__file__)); E365 = glob.glob(os.path.normpath(E + '/../E-0365-*'))[0]
S = lambda **k: k
NEW = {'men': [
 S(id='brainwashed--man', voice='echo', style=['deadpan'],
   direction='a brainwashed adult man: conditioned to serve, an even, empty, flat tone, every reply halting and broken by unnatural pauses, like a puppet reciting what it was taught',
   job=['Task... accepted.', 'Yes. Work...ing.'], quest=['Go...ing.', 'Order... received.'], thanks=['Thank... you.', 'Good. ...Good.'],
   sounds=dict(base='Mm.', happy='Heh... heh.', angry='Hm.', surprised='Ah.', hurt='Nn.', attack='Hup.'),
   cues=['flat and mechanical, a dead pause after "Task"', 'even and empty, the last word split by a blank pause',
         'the word broken in two by an unnatural pause, flat', 'stiff and toneless, a pause after "Order"',
         'flat, a blank pause in the middle, no warmth', 'the same "Good" twice, evenly, a dead pause between',
         'a short, toneless hum with the lips closed, level', 'two hollow, evenly spaced breaths of a laugh, no joy',
         'one short, flat hum with the lips closed, no anger in it', 'one small, flat open breath, barely surprised',
         'a dull grunt through closed lips, no flinch', 'an even push of breath from the chest, mechanical']),
 S(id='scary-softie--man', voice='ash', style=['raspy'],
   direction='a scary softie adult man: a raspy, gruff growl, short and glaring like a brute, then going soft, awkward and flustered the moment anyone is kind to him, and denying it',
   job=['Hmph. Fine.', 'Yeah, yeah.'], quest=['Tch. Sure.', 'Fine. Going.'], thanks=['...Thanks.', "D-don't look."],
   sounds=dict(base='Hrm.', happy='Heh...', angry='Grr!', surprised='Hah?!', hurt='Ngh!', attack='Raah!'),
   cues=['a gruff grumble, "Fine" growled low', 'rough and dismissive, rolling his eyes',
         'a click of the tongue, then a gruff "Sure"', 'grumbling and short, already turning away',
         'suddenly soft and awkward, said shyly but clearly', 'flustered and gruff, stumbling on the "D-d"',
         'a low, rough hum in the throat, lips closed, glaring', 'a soft, embarrassed chuckle he tries to swallow',
         'a deep growl through bared teeth', 'a sharp, rough open "Hah?!", caught off guard',
         'a harsh grunt through clenched teeth', 'a big rough roar of effort, mouth wide open']),
], 'women': [
 S(id='brainwashed--woman', voice='marin', style=['deadpan'],
   direction='a brainwashed adult woman: conditioned to serve, an even, empty, flat tone, every reply halting and broken by unnatural pauses, like a doll reciting what it was taught',
   job=['Yes. ...Working.', 'Un...derstood.'], quest=['Ready. ...Yes.', 'Go...ing.'], thanks=['Thank... you.', 'Hap...py.'],
   sounds=dict(base='Mm?', happy='Ha... ha.', angry='Hm.', surprised='Oh.', hurt='Ah.', attack='Hup.'),
   cues=['even and empty, a stiff pause before "Working"', 'the word split in the middle by a blank pause, doll-like',
         'flat, a dead pause before the second word', 'the word broken in two by an unnatural pause, empty',
         'flat, a blank pause in the middle, no warmth', 'the word split by a blank pause, a smile with nothing behind it',
         'a short, toneless hum rising a little, lips closed', 'two hollow, evenly spaced laughs, no joy in them',
         'one short, flat hum with the lips closed, no anger in it', 'a small, flat open "Oh", barely surprised',
         'a short open gasp, cut off, then nothing', 'a light, even push of breath, mechanical']),
 S(id='scary-softie--woman', voice='coral', style=['raspy'],
   direction='a scary softie adult woman: a raspy voice, gruff, short and glaring like a brawler, then going soft, awkward and flustered the moment anyone is kind to her, and denying it',
   job=['Tch. Fine.', 'Yeah, whatever.'], quest=['Hmph. Sure.', 'Fine. Going.'], thanks=['...Th-thanks.', "Don't say anything."],
   sounds=dict(base='Hmph.', happy='Hehe...', angry='Tch!', surprised='Huh?!', hurt='Kh!', attack='Hah!'),
   cues=['a click of the tongue, then a gruff "Fine"', 'rough and dismissive, a scowl in the voice',
         'a hard huff through the nose, then a curt "Sure"', 'gruff and impatient, already turning away',
         'suddenly soft and flustered, stumbling on the "Th-th"', 'embarrassed and gruff, warning you off',
         'a short huff through the nose, lips closed, glaring', 'a soft, embarrassed giggle she tries to hide',
         'a sharp click of the tongue, angry', 'a rough open "Huh?!", jumping up, caught off guard',
         'a quick breath hissed through clenched teeth, cut off', 'a sharp shout of effort from the gut']),
]}
for g, L in NEW.items():
    f = os.path.join(E365, f'sets-{g}.json'); sets = json.load(open(f))
    ids = {s['id'] for s in L}
    sets = [s for s in sets if s['id'] not in ids] + L
    json.dump(sets, open(f, 'w'), indent=1, ensure_ascii=False)
    print(g, len(sets))

# E-0494: the pass over all 60 thrall sets (the designer, 2026-12-11: "you can redo the existing sets dialogues ... making sure the dialogues
# are fine and not too specific. rmb these should serve mostly as grunts and stuffs"; and "the dialgoues should be such that the thralls
# knows theyre thralls"). Merges this folder's 20 captivity sets into E-0365's thralls-men.json / thralls-women.json (the recording pipeline's
# input: run.mjs, v5/scripts/port-voices.mjs) and rewrites the lines below. Run once; the recorded 40 as they were are kept in
# recorded-2026-11-17-*.json. A line that plays for "thanks" must fit a relic given AND a Patient bed (D-0784); a quest line any quest or loan.
import json, os, glob, shutil
E = os.path.dirname(os.path.abspath(__file__)); E365 = glob.glob(os.path.normpath(E + '/../E-0365-*'))[0]
ALL = ['job-1', 'job-2', 'quest-1', 'quest-2', 'thanks-1', 'thanks-2', 'base', 'happy', 'angry', 'surprised', 'hurt', 'attack']
# (set, item) -> (new line, its cue); why in the comment. Pushing back stays (the designer: "make me is fine"): Defiant's "Make me." and "Your mistake." are kept.
CHANGES = {
 ('thrall-devoted--man', 'thanks-2'): ("You're too kind!", "glowing, the voice catching on 'kind'"),        # "I'll treasure it." an object, not a bed
 ('thrall-devoted--woman', 'quest-1'): ('Right away!', 'eager and warm, jumping to it'),                   # "With you!" assumes the leader goes
 ('thrall-docile--man', 'job-2'): ('Yes, master.', "gentle and eager to please, warm on 'master'"),       # "master" where it suits (the designer)
 ('thrall-docile--woman', 'job-2'): ('Yes, master.', "soft and eager to please, warm on 'master'"),
 ('thrall-schemer--man', 'job-1'): ('Anything you like.', "agreeable and sly, a smirk on 'like'"),         # "Course, guv." a hired hand's talk
 ('thrall-schemer--woman', 'job-1'): ('Course I will.', "sly and agreeable, a smirk on 'will'"),          # "Course, Chief."
 ('thrall-schemer--woman', 'thanks-2'): ('How generous~', "sly and pleased, the ending drawn up sweetly"),  # "Owe you." a bargain
 ('thrall-earnest-worker--man', 'thanks-2'): ('How splendid!', "delighted and sincere, warm on 'splendid'"),  # "Splendid tool!" an object
 ('thrall-dramatic--man', 'quest-1'): ('Outside! At last!', "theatrical joy, flinging out 'Outside!'"),    # "Freedom! At last!"
 ('thrall-dramatic--man', 'thanks-1'): ('For me?! Truly?!', "a theatrical gasp, the voice leaping on 'Truly'"),  # "A gift! For me?!" not a bed
 ('thrall-cold--man', 'quest-2'): ('Going.', 'flat and blank, one word, no feeling'),                     # "Lead." orders the leader
 ('thrall-masochistic--man', 'thanks-1'): ('Ooh, for me?', "thrilled, a gasp on 'Ooh'"),                  # "Ooh, it bites?" figurative, an object
 ('thrall-masochistic--man', 'thanks-2'): ('Heh. Thanks!', 'a delighted chuckle, then a cheery thanks'),   # "Rough? Good!" an object
 ('thrall-masochistic--woman', 'thanks-2'): ('Ooh, nice!', 'cheerful and eager, a delighted gasp on Ooh'),  # "Heavy? Good!" an object
 ('thrall-cheerful-survivor--woman', 'thanks-1'): ('Ooh, for me?!', 'delighted and giggly, rising on me'), # "Ooh, pretty!" an object
 ('thrall-resigned--woman', 'thanks-2'): ('Huh. Nice.', 'tired and flat, a faint smile on Nice'),         # "Pretty." an object
 ('thrall-serene--woman', 'quest-2'): ("I'll come.", 'calm and gentle, a soft smile in it'),              # "Peacefully." an odd reply
 # the new 20
 ('thrall-blind-loyalty--man', 'thanks-2'): ('Thank you!!', 'overwhelmed and proud, almost shouted'),     # "I'll guard it!" an object, not a bed
 ('thrall-content-in-slavery--man', 'quest-2'): ('Off we go.', 'cheerful and easy, a homely grin'),       # "Back by supper?" a situation
 # the zero-context Opus review (2026-12-11): a quest line must fit a loan, where the leader stays home; a thanks line a sick bed
 ('thrall-cheerful-survivor--man', 'job-1'): ('Okay! Hehe.', 'sunny, a giggle after'),                     # "Sure thing!" a hired hand's
 ('thrall-unruffled--man', 'job-2'): ('Heh. Fine.', "lazy, a half-smile on 'Fine'"),                        # "No worries." workmates' banter
 ('thrall-schemer--man', 'quest-2'): ('Oh, gladly.', 'smooth, a smirk under it'),                           # "Right you are." a hired hand's
 ('thrall-obsessive--man', 'quest-1'): ('Me? Yes~', 'sweet and too eager, rising'),                         # "With you?" not on a loan
 ('thrall-obsessive--man', 'quest-2'): ('You chose me?', "rapturous, rising on 'me'"),                      # "Just us?"
 ('thrall-obsessive--woman', 'quest-1'): ('Me~? Yes!', 'rapturous and eager, rising at the end'),                                # "Together~"
 ('thrall-obsessive--woman', 'quest-2'): ('You picked me~', 'sweet and too intense'),                       # "Just us?"
 ('thrall-obsessive--woman', 'thanks-2'): ('Just for me~', "sweet, going flat on 'me'"),                    # "Mine now." an object
 ('thrall-devoted--man', 'quest-1'): ('Of course!', 'eager, a happy lift'),                                 # "With you?"
 ('thrall-blind-loyalty--man', 'quest-2'): ('Always ready!', "loud and proud, hitting 'Always'"),             # "Right behind you."
 ('thrall-captured-noble--man', 'thanks-2'): ('I suppose.', 'a lofty sniff, then cool and grudging'),       # "Finally, taste." an object
 ('thrall-longing--man', 'thanks-2'): ("That's... nice.", 'wistful, a soft catch in the voice'),            # "Like home." an object
 ('thrall-longing--woman', 'thanks-2'): ("That's... nice.", 'wistful, a soft catch in the voice'),
 ('thrall-violent--woman', 'thanks-1'): ('Tch. Thanks.', 'grudging and rough, bitten off short'),                           # "Huh. Mine?" an object
 ('thrall-violent--woman', 'job-1'): ('Tch. Whatever.', 'snapped out, bitten off'),                         # "Tch. What?" not a reply to work
 ('thrall-masochistic--man', 'job-2'): ('Tough? Good!', "a hopeful grin, warm on 'Good'"),                # "Heavier, please!" not every Job
 ('thrall-masochistic--woman', 'job-2'): ('Ooh, tiring?', 'delighted, rising at the end'),                  # "Heavier one?"
 ('thrall-masochistic--man', 'hurt'): ('Ngh! Heh.', 'a grunt through the teeth, then a grinning chuckle'), # "Haah!" could play as a moan
 ('thrall-masochistic--woman', 'hurt'): ('Ow! Hehe.', 'a yelp, then a grinning giggle'),                    # "Ahh~!"
 ('thrall-masochistic--man', 'quest-2'): (None, 'eager, a cheery grin'),                                    # cue "almost panting with delight"
 ('thrall-masochistic--woman', 'quest-2'): (None, "eager, a cheery lift on 'please'"),                      # cue "almost begging"
 # the second fresh Opus review (2026-12-11)
 ('thrall-menacing--man', 'quest-2'): ('Out? Fine.', 'calm, a cold smile in it'),                           # "Lead on." no one leads on a loan
 ('thrall-willing--man', 'quest-1'): ('Sure. Going.', 'easy and agreeable, no hesitation'),                 # "Sure. Lead on."
 ('thrall-content-in-slavery--man', 'quest-2'): ('Off I go.', 'cheerful and easy, a homely grin'),          # "Off we go." the leader may not come
 ('thrall-charmer--woman', 'quest-1'): ('Ooh, an outing~?', 'playful and sultry, rising at the end'),       # "A date?" with the leader
 ('thrall-unruffled--woman', 'thanks-1'): ('Oh, sweet.', 'amused and warm, a knowing smile'),              # "Oh, cute." an object
 ('thrall-obsessive--man', 'thanks-2'): ('You do care~', 'sweet, a fixed, too-intense smile'),             # "Forever." a vow, not a reply
 ('thrall-masochistic--man', 'job-1'): ('More? Great!', "cheery and eager, a grin on 'Great'"),            # "Ah... more work?" a breathy delight reads as a moan
 ('thrall-masochistic--woman', 'job-1'): ('More? Great!', "cheery and eager, a grin on 'Great'"),
 ('thrall-charmer--woman', 'base'): ('Hm?', 'a playful, curious hum, rising; a sly smile'),                 # "Mm~?" a sultry swoop
 ('thrall-gagged-obedient--man', 'thanks-1'): ('Hmm!', 'lips shut: one short, warm hum, a grateful nod'),   # long, warm, fading hums read as moans
 ('thrall-gagged-obedient--man', 'thanks-2'): ('Mhm, mhm.', 'lips shut: two quick, eager nods of a hum'),
 ('thrall-gagged-obedient--woman', 'thanks-1'): ('Mm!', 'lips shut: one short, warm hum, a grateful nod'),
 ('thrall-gagged-obedient--woman', 'thanks-2'): ('Mhm, mhm.', 'lips shut: two quick, eager nods of a hum'),
 # cues that ask for fast or quiet delivery, or say "soft" (heard as quiet); the line is unchanged, so its recorded clip stays
 ('thrall-fearful--man', 'job-2'): (None, 'shaky, desperate to please'),
 ('thrall-fearful--woman', 'job-1'): (None, "frightened, stuttering 'Y-', eager to obey"),
 ('thrall-longing--woman', 'thanks-1'): (None, 'touched and sad, a catch in the voice'),
 ('thrall-longing--woman', 'job-2'): (None, 'sad and gentle, wistful'),
 ('thrall-longing--man', 'job-1'): (None, 'wistful, his mind elsewhere'),
 ('thrall-resigned--woman', 'quest-2'): (None, 'a tired sigh in one word, falling'),
 ('thrall-shy--woman', 'thanks-2'): (None, 'sincere and shy, blushing'),
 ('thrall-shy--woman', 'job-1'): (None, "shy, stuttering the 'O-', gentle and warm"),
 ('thrall-docile--woman', 'job-1'): (None, 'warm and easy, a happy nod in it'),
 ('thrall-menacing--woman', 'job-2'): (None, "warm and smiling, a threat on 'NOW'"),
 ('thrall-menacing--woman', 'thanks-2'): (None, "warm and smiling, chilling on 'REMEMBER'"),
}
# the third fresh Opus review (2026-12-11; no line breaks, cues only): words in a cue that pull a masochist toward a moan, and "soft",
# "quietly" or "barely there" for a sound (heard as quiet). (set, item, old words, new words)
CUE_SUB = [
 ('thrall-masochistic--woman', 'thanks-1', None, "cheery, a quick grin on 'Ooh', then a cheery thanks"),
 ('thrall-masochistic--man', 'thanks-1', None, "thrilled, the pitch hopping up on 'me'"),
 ('thrall-masochistic--man', 'attack', None, 'a hard, eager grunt of effort, teeth clenched'),
 ('thrall-masochistic--woman', 'attack', None, 'a hard, eager grunt of effort, teeth clenched'),
 ('thrall-shy--woman', 'hurt', 'soft open', 'small open'), ('thrall-docile--woman', 'job-2', 'soft and eager', 'gentle and eager'),
 ('thrall-docile--woman', 'base', 'soft hum', 'gentle hum'), ('thrall-docile--woman', 'happy', 'soft, simple', 'simple'),
 ('thrall-docile--woman', 'surprised', 'soft open', 'blinking open'), ('thrall-serene--woman', 'happy', 'soft giggles', 'warm giggles'),
 ('thrall-serene--woman', 'surprised', 'soft open', 'calm open'), ('thrall-menacing--woman', 'happy', 'soft hums', 'cold hums'),
 ('thrall-menacing--woman', 'angry', 'soft click', 'cold click'), ('thrall-unruffled--woman', 'happy', 'soft puffs', 'lazy puffs'),
 ('thrall-longing--man', 'quest-1', 'softly glad', 'gently glad'), ('thrall-longing--man', 'thanks-2', 'a soft catch', 'a catch'),
 ('thrall-longing--woman', 'quest-2', 'a soft, real gladness', 'a real gladness'), ('thrall-longing--woman', 'thanks-2', 'a soft catch', 'a catch'),
 ('thrall-resigned--woman', 'hurt', 'falling softly', 'falling, tired'), ('thrall-cold--man', 'happy', 'barely there', 'a small lift'),
]
# direction edits (the same review): "harsh treatment" leans the wrong way; "soft" is heard as quiet. Only re-voiced items hear them.
DIRECTION = {
 'thrall-masochistic--man': ('gasping with delight at hard work and harsh treatment', 'gasping with delight at hard work'),
 'thrall-menacing--woman': ('every word a soft threat', 'every word a gentle threat'),
 'thrall-shy--woman': ('a soft sweet voice', 'a warm, sweet voice'),
}
# whole-set rewrites (the designer, 2026-12-11, verbatim: "brainwashed should have smaller sentences, like unnaturally, kinda like mind
# controlled dialogues. eg.., Go...ing."): halting, flat, broken words with unnatural pauses; a stray "master" is fine
REPLACE = {
 # the designer, 2026-12-11, verbatim: "broken will is incorrect. they should be like few words, words are hard. E.g., Y-yes... \"W-work...\"":
 # one or two words, the first sound stuttered, trailing off; frightened, every word a struggle (Brainwashed stays flat, calm, split mid-word)
 'thrall-broken-will--man': dict(voice='cedar', style=['nervous'],
   direction='a broken will thrall adult man: broken, nervous and frightened, every word hard to get out, stuttering on the first sound and trailing off, at normal volume, as if speaking costs him everything',
   job=['Y-yes...', 'W-work...'], quest=['O-okay...', 'G-go...'], thanks=['Th-thanks...', 'F-for me...?'],
   sounds=dict(base='Mm...', happy='Ah...', angry='Hh.', surprised='Ah!', hurt='Nn!', attack='Hn.'),
   cues=["frightened, stuttering the 'Y-', the word trailing off", "stuttering the 'W-', a struggle to get it out, trailing off",
         "a shaky stutter on 'O-', then trailing away", "stuttering the 'G-', the word hard to finish, trailing off",
         "stuttering the 'Th-', startled by kindness, trailing off", "a shaky stutter on 'F-', rising unsure at the end",
         'a small, shaky hum with the lips closed, trailing off', 'a small, unsure breath of relief through an open mouth',
         'a short, tired breath out, no anger left in it', 'a small startled gasp, open mouth, frightened',
         'a short, frightened grunt through closed lips', 'a weak, shaky push of breath from the chest']),
 'thrall-broken-will--woman': dict(voice='marin', style=['nervous'],
   direction='a broken will thrall adult woman: broken, nervous and frightened, every word hard to get out, stuttering on the first sound and trailing off, at normal volume, as if each word costs her everything',
   job=['Y-yes...', 'O-okay...'], quest=['G-going...', 'M-me...?'], thanks=['Th-thanks...', 'F-for me...?'],
   sounds=dict(base='Mm...', happy='Ah...', angry='Hh.', surprised='Ah!', hurt='Nn!', attack='Hn.'),
   cues=["frightened, stuttering the 'Y-', the word trailing off", "a shaky stutter on 'O-', a struggle to get it out",
         "stuttering the 'G-', the word hard to finish, trailing off", "a frightened stutter on 'M-', rising unsure",
         "stuttering the 'Th-', startled by kindness, trailing off", "a shaky stutter on 'F-', rising unsure at the end",
         'a small, shaky hum with the lips closed, trailing off', 'a small, unsure breath of relief through an open mouth',
         'a short, tired breath out, no anger left in it', 'a small startled gasp, open mouth, frightened',
         'a short, frightened grunt through closed lips', 'a weak, shaky push of breath from the chest']),
 'thrall-brainwashed--man': dict(voice='cedar', style=['deadpan'],
   direction='a brainwashed thrall adult man: mind-controlled, an even, empty, flat tone, the words coming out halting and broken by unnatural pauses, like a puppet repeating what it was taught',
   job=['Yes. ...Yes.', 'Ser...ving.'], quest=['Go...ing.', 'As... ordered.'], thanks=['Thank... you.', 'Master... kind.'],
   sounds=dict(base='Mm.', happy='Heh... heh.', angry='Hm.', surprised='Ah.', hurt='Nn.', attack='Hup.'),
   cues=['flat and empty, the same "Yes" twice, a dead pause between', 'the word split in the middle by a blank pause, no feeling',
         'the word broken in two by an unnatural pause, even and empty', 'a stiff pause after "As", then flat and mechanical',
         'flat, a blank pause in the middle, no warmth at all', 'even and hollow, a dead pause after "Master"',
         'a short, toneless hum with the lips closed, the pitch level', 'two hollow, evenly spaced breaths of a laugh, no joy in them',
         'one short, flat hum with the lips closed, no anger in it', 'one small, flat open breath, barely surprised',
         'a dull grunt through closed lips, no flinch', 'an even push of breath from the chest, mechanical']),
 'thrall-brainwashed--woman': dict(voice='sage', style=['very-light'],
   direction='a brainwashed thrall adult woman: a VERY light voice, as high as it comfortably goes while staying adult, mind-controlled, every word even and empty, halting and broken by unnatural pauses, like a doll',
   job=['Yes... master.', 'Obey...ing.'], quest=['I... go.', 'As... told.'], thanks=['Thank... you.', 'Grate...ful.'],
   sounds=dict(base='Mm?', happy='Ha... ha.', angry='Hm.', surprised='Oh.', hurt='Ah.', attack='Hup.'),
   cues=['even and empty, a stiff pause before "master"', 'the word split in the middle by a blank pause, doll-like',
         'two flat words, a dead pause between them', 'a stiff pause after "As", then flat and mechanical',
         'flat, a blank pause in the middle, no warmth', 'the word broken in two by an unnatural pause, empty',
         'a short, toneless hum rising a little, lips closed', 'two hollow, evenly spaced laughs, no joy in them',
         'one short, flat hum with the lips closed, no anger in it', 'a small, flat open "Oh", barely surprised',
         'a short open gasp, cut off, then nothing', 'a light, even push of breath, mechanical']),
}
def load(f): return json.load(open(os.path.join(E365, f)))
for g in ('men', 'women'):
    snap = os.path.join(E, f'recorded-2026-11-17-{g}.json')
    if not os.path.exists(snap): shutil.copy(os.path.join(E365, f'thralls-{g}.json'), snap)
    sets = json.load(open(snap))
    capf = os.path.join(E, f'thralls-captivity-{g}.json')
    sets += json.load(open(capf)) if os.path.exists(capf) else [s for s in load(f'thralls-{g}.json') if s['id'] not in {x['id'] for x in sets}]
    for s in sets:
        s.update(REPLACE.get(s['id'], {}))
        if s['id'] in DIRECTION: s['direction'] = s['direction'].replace(*DIRECTION[s['id']])
        for (sid, k), (line, cue) in CHANGES.items():
            if sid == s['id']:
                i = ALL.index(k)
                if line is not None:
                    if i < 6: s[k.split('-')[0]][i % 2] = line
                    else: s['sounds'][k] = line
                s['cues'][i] = cue
        for sid, k, old, new in CUE_SUB:  # after CHANGES; a rerun finds the new 20 already substituted
            if sid == s['id']:
                i = ALL.index(k)
                if old is None: s['cues'][i] = new
                elif old in s['cues'][i]: s['cues'][i] = s['cues'][i].replace(old, new)
                else: assert new in s['cues'][i], (sid, k, s['cues'][i])
    json.dump(sets, open(os.path.join(E365, f'thralls-{g}.json'), 'w'), indent=1, ensure_ascii=False)
    print(g, len(sets))

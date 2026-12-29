"""The pilot, written from the research (README): Gemini 3.8 with voices made from a description, Gemini 3.1 with its stock voices, OpenAI's clips beside them.
The voice says who (two short sentences, nothing that passes); the style says how, in a few words; the sound is a tag with its spelling.
  python3 pilot.py [parts]     makes what is missing (raw/pilot), prints the price and what failed"""
import json, glob, pathlib, sys, threading, time, base64, struct, concurrent.futures as cf, gem
H = gem.H; R = H.parents[1]; O = H/'raw/pilot'; O.mkdir(parents=True, exist_ok=True)
V = {  # name: (gender, description, 3.1's stock voice, who for 3.1)
 'tsundere--woman': ('female', 'A woman in her mid-twenties with a bright, sharp-edged voice. Clipped, haughty and quick to take offence.', 'Zephyr', 'a proud, prickly woman who hides that she cares'),
 'genki--woman': ('female', 'A woman in her mid-twenties with a sunny, ringing, energetic voice. Bouncy, quick and full of joy.', 'Laomedeia', 'a woman bursting with sunny energy'),
 'ojou-sama--woman': ('female', 'A noblewoman in her thirties with a cut-glass upper-class British accent. Rich, musical, haughty and used to being obeyed.', 'Gacrux', 'a haughty British noblewoman'),
 'gentle-giant--man': ('male', 'A huge man in his forties with a very deep, soft, rumbling bass voice and a light Southern American accent. Slow, careful and kind.', 'Algenib', 'a huge, very gentle man with a deep soft voice'),
 'kuudere--man': ('male', 'A man in his thirties with a cool, low, smooth voice and a light Russian accent. Even monotone, precise diction, very few words.', 'Charon', 'an ice-cold, emotionless swordsman'),
 'chuunibyou-villain--man': ('male', 'A man in his late twenties with a dark, rolling, theatrical baritone. A hammy stage villain who enjoys every word.', 'Fenrir', 'a hammy self-styled dark lord'),
 'crybaby--woman': ('female', 'A woman in her late twenties with a light, breathy voice and a natural tremble. Warm, hesitant and easily moved.', 'Achernar', 'a grown woman who cries at everything, mostly from joy'),
 'hothead--man': ('male', 'A man in his twenties with a rough, forward tenor voice. Loud, fast, punchy and always indignant.', 'Puck', 'a man with a very short fuse'),
 'empty-one--man': ('male', 'A man in his thirties with a pleasant, perfectly even, slightly hollow voice. Flat monotone, polite, unsettling.', 'Iapetus', 'a polite man who feels nothing at all'),
 'orc--man': ('male', 'A deep, booming, gravelly male voice of a massive orc warlord in his middle years.', '', ''),
 'granny--woman': ('female', 'A woman in her eighties with a thin, cracked, warm old voice. Dry and amused.', '', ''),
 'chatter--woman': ('female', 'A woman in her thirties with a light, friendly voice. Talks extremely fast and never pauses.', '', ''),
 'bard--man': ('male', 'A man in his late twenties with a light, warm, musical tenor voice and an Irish accent. A travelling singer.', '', ''),
 'goblin--man': ('male', 'A scratchy, high, nasty voice of an old goblin thief. Greedy and gleeful.', '', ''),
 'demon--woman': ('female', 'A deep, smoky, menacing female voice of an ancient demon queen. Slow and amused.', '', ''),
}
ACC = {'New York': 'male', 'French': 'female', 'Italian': 'male', 'German': 'male', 'Scottish': 'female'}
for a, g in ACC.items(): V[a] = (g, f'A cheerful {"man" if g == "male" else "woman"} in {"his" if g == "male" else "her"} forties with a strong {a} accent. A market baker.', '', '')
KEYS = ['job-1', 'job-2', 'quest-1', 'quest-2', 'thanks-1', 'thanks-2', 'base', 'happy', 'angry', 'surprised', 'hurt', 'attack']
S = {  # the same words as OpenAI's clips (the sounds with a tag before them), and a short direction each
 'tsundere--woman': [('Hmph. Fine.', 'offended huff, grudging'), ('Not for you!', 'defensive, too loud'), ('Must I?', 'haughty, secretly pleased'), ('W-whatever!', 'flustered, stammering'), ("I-it's nothing!", 'flustered, voice cracking'), ('...Thanks.', 'embarrassed, grudging'), ('Hm.', 'unimpressed'), ('<snort> Heh.', 'small and smug'), ('<tsk> Tch!', 'annoyed'), ('<gasp> Eh?!', 'flustered'), ('<grunt> Ngh!', 'in pain, too proud to cry'), ('<shout> Hah!', 'fierce sword strike')],
 'genki--woman': [('Yes! Yes!', 'thrilled, bouncing'), ('Me! Me!', 'thrilled, begging to be picked'), ("Let's GO!", 'shouting with joy'), ('Really?!', 'overjoyed'), ('Yay! Thanks!', 'squealing with joy'), ('I LOVE it!', 'shouting with joy'), ('Hm?!', 'curious, bright'), ('<laugh> Ahaha!', 'loud and sunny'), ('Mmh!', 'pouting'), ('<gasp> Wah?!', 'delighted surprise'), ('Ow ow!', 'hopping in pain'), ('<shout> Yaah!', 'joyful battle cry')],
 'ojou-sama--woman': [('Very well.', 'condescending'), ('I shall allow it.', 'regal'), ('Naturally!', 'haughty, pleased'), ('<laugh> Ohohoho!', 'loud, haughty noblewoman\'s laugh'), ('Excellent taste!', 'approving, grand'), ('How thoughtful.', 'gracious, superior'), ('Hm?', 'looking down her nose'), ('<laugh> Ohoho!', 'haughty laugh'), ('Hmph!', 'insulted'), ('<gasp> Oh?!', 'affronted'), ('<shriek> Kyah!', 'scandalised'), ('<shout> Hah!', 'elegant strike')],
 'gentle-giant--man': [('Mm. Okay.', 'warm, careful'), ('Sure thing.', 'warm, steady'), ('Me? Okay.', 'shy, surprised'), ("I'll come.", 'gentle, steady'), ('Oh... thanks.', 'deeply touched'), ('For me?', 'shy, amazed'), ('Mm.', 'thoughtful'), ('<chuckle> Ha ha.', 'low and warm'), ('<growl> Hrrm.', 'reluctant, holding back'), ('<gasp> Oh.', 'mildly startled'), ('<grunt> Oof.', 'winded'), ('<shout> Hrrah!', 'lifting a boulder, huge effort')],
 'kuudere--man': [('Fine.', ''), ('Understood.', ''), ("Let's go.", ''), ('Me. Fine.', ''), ('Thanks.', ''), ('Hm. Useful.', ''), ('Hm.', ''), ('Mm.', 'barely pleased'), ('<tsk> Tch.', 'cold'), ('Oh.', ''), ('<grunt> Kh.', 'suppressed pain'), ('<exhales> Hn!', 'sharp effort')],
 'chuunibyou-villain--man': [('<chuckle> Kukuku... fine.', 'sinister'), ('The Dark Lord accepts.', 'grand, sinister'), ('Tremble, mortals!', 'booming, evil'), ('Oh! Okay.', 'suddenly ordinary, friendly'), ('A cursed treasure!', 'evil delight'), ('Th-thank you!', 'touched, the act forgotten'), ('<chuckle> Kukuku.', 'sinister'), ('<cackle> Kuhaha!', 'huge villain laugh'), ('Hmph!', 'offended'), ('<gasp> Hwah?!', 'startled out of the act'), ('<argh> Gah!', 'overacted pain'), ('<shout> Kuh-HAH!', 'grand evil strike')],
 'crybaby--woman': [('<sob> Waaah! Okay!', 'crying, then brave'), ("<sob> I-I'll try!", 'crying, determined'), ('Not goodbye!', 'about to cry'), ('Chosen! <sob> Uwaaah!', 'proud, then crying with joy'), ('For me?! <cry> Waaah!', 'crying with joy'), ('<sob> Happy tears!', 'laughing and crying'), ('<whimper> Hng... hm?', 'sniffling'), ('<giggle> Hehe... hic!', 'through tears'), ('<whimper> Mmmuu!', 'sulking, tearful'), ('<gasp> Wah-ah?!', 'about to cry'), ('Ow! <cry> Waaah!', 'wailing'), ('<shout> Eiyaaah!', 'tearful battle cry')],
 'hothead--man': [('I HEARD you!', 'indignant shouting'), ('GOING! Sheesh!', 'shouting, then grumbling'), ('WHAT?! Oh, sure.', 'outraged, then perfectly calm'), ('FINALLY! ...Hi.', 'shouting, then friendly'), ("What's THIS?!", 'outraged'), ('THANKS! Okay?!', 'shouting, embarrassed'), ('<grunt> Hrm?!', 'ready to be offended'), ('<laugh> Hah! Heh.', 'triumphant'), ('<growl> GRAAH!', 'furious'), ('HAAH?!', 'outraged'), ('<argh> ARGH!', 'angry pain'), ('<shout> DRAAH!', 'furious strike at full volume')],
 'empty-one--man': [('Yes. Smiling.', ''), ('Never tired.', ''), ('Excited. See?', ''), ('I feel nothing.', ''), ('Ha. Thanks.', ''), ('Is this gratitude?', 'mildly curious'), ('Hm.', ''), ('Ha. Ha.', ''), ('Grr.', ''), ('Oh.', ''), ('Ow.', ''), ('Hah.', '')],
}
FEEL = {'no direction': '', 'furious': 'furious, shouting', 'crying': 'sobbing with relief', 'laughing': 'laughing with joy while speaking', 'whispering': 'whispering, afraid to be heard', 'terrified': 'terrified, trembling voice', 'smug': 'smug, teasing', 'dying': 'badly hurt, gasping for breath', 'ice cold': 'quiet and deadly calm', 'drunk': 'very drunk, slurring'}
CARRY = {'furious': "You left us there! Do you hear me?! You LEFT us!", 'crying': "<sob> You came back... I waited, I waited every day...", 'laughing': "<laugh> You fell in the well! Again! <laugh> Oh, stop, I can't breathe!", 'whispering': "<whispers> Don't move. It's right behind you.", 'terrified': "No, no, no. <whimper> Please. There's something in here.", 'smug': "Oh, you missed me. <giggle> Go on. Say it.",
 'dying': "<heavy breath> I'm fine. <groan> Just... don't look at it.", 'ice cold': "Touch her again, and I will take the hand.", 'drunk': "I'm not drunk! <snort> You're drunk. Both of you."}
DOC = json.load(open(R/'tools/pools/archetypes.json'))
X = [('Very fast', 'chatter--woman', "Hello! Lovely day! Well, not lovely, it's raining, but still! Where was I? Oh, my aunt keeps geese, anyway, are you hungry?", 'as fast as possible'),
 ('An orc threatens', 'orc--man', 'You will not pass this gate. Turn around, little man.', 'low, threatening'), ('An orc war cry', 'orc--man', '<shout> For the clan! RAAAAAH!', 'screaming war cry at max volume'),
 ('An old woman', 'granny--woman', 'I knew your grandfather. Or his grandfather. You have his nose.', ''), ('A goblin', 'goblin--man', '<cackle> Shiny! Mine now! Hee hee hee!', 'gleeful'), ('A demon queen', 'demon--woman', 'Kneel. You have already lost.', 'amused'),
 ('Singing', 'bard--man', "Oh, there were six of them by the riverside, and in my song it's sixty!", 'singing a cheerful tavern song'), ('Humming', 'bard--man', 'Hmm hm hmm, la la la, hm hm hmm.', 'humming a soft melody'),
 ('Gagged', 'tsundere--woman', 'Mmph! Mm-mm! Mmmph!', 'muffled, furious'), ('Half asleep', 'gentle-giant--man', "<yawn> Five more minutes. The bread isn't done yet.", 'mumbling in his sleep'), ('Freezing', 'genki--woman', "It's s-s-so c-cold! M-my teeth won't s-stop!", 'shivering, teeth chattering'),
 ('Two moods in one line', 'hothead--man', 'WHO ATE MY BREAD?! <short pause> Oh. It was me. Sorry.', 'roaring, then small and embarrassed'), ('Crying and laughing', 'crybaby--woman', "We're all alive! <sob> Waaah! <laugh> Come here, everybody!", 'overwhelmed with joy')] + [(f'{a} accent', a, 'Good morning! Fresh bread, two coins. For you, my friend, only three.', 'friendly') for a in ACC]
J = []  # (part, group, key, model, voice, text, style)
for i, L in S.items():
    for k, (t, s) in zip(KEYS, L):
        J.append(('sets', i, k, '38', i, t, s)); J.append(('sets', i, k, '31', i, t, s))
for g in ('tsundere--woman', 'gentle-giant--man'):
    for k, s in FEEL.items(): J.append(('same', g, k, '38', g, 'You came back. I thought you were dead.', s))
    for k, t in CARRY.items():
        for m in ('38', '31'): J.append(('carry', g, k, m, g, t, FEEL[k]))
for i, n, s in (('tsundere--woman', 'tsundere', ''), ('gentle-giant--man', 'gentle giant', ''), ('crybaby--woman', 'crybaby', 'crying while talking'), ('hothead--man', 'hothead', 'indignant shouting'), ('empty-one--man', 'empty one', ''), ('ojou-sama--woman', 'ojou-sama', '')):
    for k in ('Meeting you', 'Hurt', 'At the fort'):
        for m in ('38', '31'): J.append(('sentences', i, k, m, i, DOC[n]['lines'][k].replace('*sniff*', '<sob>'), s))
for n, v, t, s in X: J.append(('stretch', 'all', n, '38', v, t, s))
WAY = {'hurt': ('<groan>', 'Ngh!', 'in pain'), 'angry': ('<growl>', 'Grrr!', 'furious'), 'surprised': ('<gasp>', 'Hah?!', 'shocked'), 'happy': ('<laugh>', 'Ahaha!', 'delighted'), 'attack': ('<shout>', 'Haaah!', 'sword strike, full force')}
for g in ('tsundere--woman', 'hothead--man'):
    for k, (tag, sp, s) in WAY.items():
        for w, t in (('spelled', sp), ('tag', tag), ('both', f'{tag} {sp}')): J.append(('ways', g, f'{k} {w}', '38', g, t, s))
for g in ('genki--woman', 'hothead--man'):
    for t in ('chuckle', 'cackle', 'sob', 'whimper', 'scream', 'pant', 'sigh', 'yawn', 'cough', 'sneeze', 'cheer', 'hiss'): J.append(('sounds', g, t, '38', g, f'<{t}>', ''))
slug = lambda s: ''.join(c if c.isalnum() else '-' for c in s.lower()).strip('-')
path = lambda j: O/f'{j[0]}__{slug(j[1])}__{slug(j[2])}__{j[3]}.wav'
def pcm_wav(b, rate=24000): return b'RIFF'+struct.pack('<I', 36+len(b))+b'WAVEfmt '+struct.pack('<IHHIIHH', 16, 1, 1, rate, rate*2, 2, 16)+b'data'+struct.pack('<I', len(b))+b
def say31(v, text, style):  # 3.1: no made voices, the direction stands before the line, tags in square brackets
    t = text.replace('<', '[').replace('>', ']')
    r = gem.call('models/gemini-3.1-flash-tts-preview:generateContent', dict(contents=[dict(parts=[dict(text=f'Say this as {V[v][3]}{", " + style if style else ""}: {t}')])], generationConfig=dict(responseModalities=['AUDIO'], speechConfig=dict(voiceConfig=dict(prebuiltVoiceConfig=dict(voiceName=V[v][2]))))))
    c = r['candidates'][0]
    if 'content' not in c or 'parts' not in c['content']: raise RuntimeError('empty '+str(c.get('finishReason')))
    return pcm_wav(b''.join(base64.b64decode(p['inlineData']['data']) for p in c['content']['parts'] if 'inlineData' in p)), r['usageMetadata']
if __name__ == '__main__':
    SLOW = '--slow' in sys.argv; nxt = {'38': 0, '31': 0}; done = set(); T0 = time.time(); lock = threading.Lock(); VF = O/'voices.json'; ids = json.loads(VF.read_text()) if VF.exists() else {}
    def log(**k):
        with lock, open(O/'cost.jsonl', 'a') as f: f.write(json.dumps(k)+'\n')
    def mk(n):
        d = gem.design(n, *V[n][:2]); u = d['usage']; (O/f'voice__{slug(n)}.wav').write_bytes(base64.b64decode(d['sample_audio']['data']))
        with lock: ids[n] = d['id']; VF.write_text(json.dumps(ids, indent=1))
        log(k='voice', n=n, usd=(u['total_input_tokens']*.5+(u['total_output_tokens']+u['total_thought_tokens'])*9)/1e6)
    def one(j):
        p = path(j)
        if p.exists() or time.time()-T0 > (7200 if SLOW else 240) or j[3] in done: return
        if SLOW:
            with lock: at = nxt[j[3]] = max(time.time(), nxt[j[3]]+6.4)
            time.sleep(max(0, at-time.time()))
        if j[3] == '38':
            if j[4] not in ids: return
            r = gem.say(ids[j[4]], j[5], j[6]); u = r['usage']; b = gem.wav(r); usd = (u['total_input_tokens']*.5+u['total_output_tokens']*9)/1e6
        else: b, u = say31(j[4], j[5], j[6]); usd = (u.get('promptTokenCount', 0)*1+u.get('candidatesTokenCount', 0)*20)/1e6
        p.write_bytes(b); log(k=j[3], n=p.stem, usd=usd)
    def run(f, L, w):
        with cf.ThreadPoolExecutor(w) as ex:
            fu = {ex.submit(f, x): x for x in L}
            for q in cf.as_completed(fu):
                if q.exception() and 'per day' in str(q.exception()).lower().replace('perday', 'per day'): done.add(fu[q][3])
                if q.exception(): print('FAILED', str(fu[q])[:120], '|', ' '.join(str(q.exception()).split())[:220], flush=True)
    run(mk, [n for n in V if n not in ids], 5)
    parts = [a for a in sys.argv[1:] if a[0] != '-']; L = [j for j in J if not parts or j[0] in parts]
    if SLOW:  # tier 1: 10 a minute a model; the most telling clips first, should the day run out
        first = ['tsundere--woman', 'gentle-giant--man', 'hothead--man', 'crybaby--woman']; rank = ['stretch', 'carry', 'ways', 'sets', 'sentences', 'same', 'sounds']
        L.sort(key=lambda j: -1 if j[0] == 'sets' and j[1] in first else rank.index(j[0]))
    a = threading.Thread(target=run, args=(one, [j for j in L if j[3] == '38'], 3 if SLOW else 8)); b = threading.Thread(target=run, args=(one, [j for j in L if j[3] == '31'], 3 if SLOW else 5)); a.start(); b.start(); a.join(); b.join()
    c = [json.loads(l) for l in open(O/'cost.jsonl')]
    for k in ('voice', '38', '31'): x = [y['usd'] for y in c if y['k'] == k]; print(k, len(x), round(sum(x), 4))
    print('clips', len(J), 'made', sum(path(j).exists() for j in J), round(time.time()-T0), 's')

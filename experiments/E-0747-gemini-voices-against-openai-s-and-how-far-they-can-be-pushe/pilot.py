"""The pilot: voices made from a description, the same twelve clips beside OpenAI's, three new personalities, and how far it can be pushed.
  python3 pilot.py         makes what is missing (raw/pilot), prints the price"""
import json, glob, pathlib, threading, concurrent.futures as cf, gem
H = gem.H; R = H.parents[1]; O = H/'raw/pilot'; O.mkdir(parents=True, exist_ok=True)
sets = {s['id']: s for p, fs in (('E-0365', ('sets-men', 'sets-women')), ('E-0745', ('sets-men', 'sets-women'))) for f in fs for s in json.load(open(glob.glob(str(R/f'experiments/{p}*/{f}.json'))[0]))}
# the voice: only what never changes (sex, age, timbre, accent, temper); the acting goes with each line
V = {
 'tsundere--woman': ('female', 'An adult woman in her mid twenties with a bright, sharp, clear voice. Proud, prickly and quick to take offence, like the prickly heroine of an animated fantasy series.'),
 'genki--woman': ('female', 'An adult woman in her early twenties with a high, sunny, ringing voice full of energy, like the cheerful, unstoppable heroine of an animated adventure series.'),
 'ojou-sama--woman': ('female', 'An adult noblewoman of about thirty with a refined upper-class British accent and a rich, haughty, musical voice, used to giving orders to servants.'),
 'gentle-giant--man': ('male', 'A huge adult man in his thirties with a very deep, soft, warm bass voice and a mild Southern American accent. Shy, slow to speak and kind.'),
 'kuudere--man': ('male', 'An adult man in his late twenties with a cool, smooth, low voice and a light Russian accent. Emotionless, blunt and unreadable, like the ice-cold swordsman of an animated series.'),
 'chuunibyou-villain--man': ('male', 'An adult man in his twenties with a theatrical, dark, rolling baritone, like the hammy self-styled dark lord of an animated comedy.'),
 'crybaby--woman': ('female', 'An adult woman in her twenties with a soft, high, wobbly voice that always sounds close to tears, like the tender-hearted comic crybaby of an animated series.'),
 'hothead--man': ('male', 'An adult man in his twenties with a rough, loud, high-strung tenor voice, like the short-tempered fighter of an animated action comedy.'),
 'empty-one--man': ('male', 'An adult man in his thirties with a pleasant, very even, slightly hollow voice, with no feeling in it at all. Quietly unsettling.'),
 'orc--man': ('male', 'A massive adult orc warrior with an extremely deep, rough, gravelly voice from a chest like a barrel.'),
 'granny--woman': ('female', 'An eighty-year-old woman with a thin, cracked, warm old voice, dry and amused.'),
 'chatter--woman': ('female', 'An adult woman in her thirties who talks very fast, light and breathless, never pausing between sentences.'),
 'bard--man': ('male', 'An adult man in his late twenties with a light, warm, musical tenor voice and an Irish accent, a travelling singer.'),
 'imp--man': ('male', 'A small cackling goblin creature, an adult, with a high, scratchy, nasty voice.'),
 'demon--woman': ('female', 'An ancient demon queen with a deep, smoky, echoing, menacing woman\'s voice.'),
}
ACC = {'New York': 'male', 'French': 'female', 'Italian': 'male', 'German': 'male', 'Scottish': 'female'}
for a, g in ACC.items(): V[f'{a}'] = (g, f'An adult {"man" if g=="male" else "woman"} in their thirties with a strong {a} accent, speaking English clearly. A cheerful shopkeeper.')
TAG = {'base': '', 'happy': '<laugh>', 'angry': '<growl>', 'surprised': '<gasp>', 'hurt': '<groan>', 'attack': '<shout>'}
KEYS = ['job-1', 'job-2', 'quest-1', 'quest-2', 'thanks-1', 'thanks-2', 'base', 'happy', 'angry', 'surprised', 'hurt', 'attack']
J = []  # (part, group, key, voice, text, style)
for i in list(V)[:9]:
    s = sets[i]; L = s['job']+s['quest']+s['thanks']+[s['sounds'][k] for k in KEYS[6:]]
    for k, t, c in zip(KEYS, L, s['cues']): J.append(('sets', i, k, i, t, c))
    for k in KEYS[7:]: J.append(('tags', i, k, i, TAG[k], s['cues'][KEYS.index(k)]))
for k, st in {'plain': '', 'furious': 'furious, shouting at him', 'sobbing': 'sobbing with relief, barely able to speak', 'laughing': 'laughing out loud with joy while speaking', 'whispering': 'whispered, afraid to be heard',
              'terrified': 'terrified, the voice shaking', 'smug': 'smug and teasing, a grin in the voice', 'exhausted': 'exhausted, out of breath, badly hurt', 'ice cold': 'ice cold, quiet, dangerous', 'drunk': 'very drunk, slurring, swaying'}.items():
    J.append(('feelings', 'tsundere--woman', k, 'tsundere--woman', "You came back. I thought you were dead.", st)); J.append(('feelings', 'gentle-giant--man', k, 'gentle-giant--man', "You came back. I thought you were dead.", st))
DOC = json.load(open(R/'tools/pools/archetypes.json'))
for i, n, sty in (('tsundere--woman', 'tsundere', 'proud and prickly, flustered underneath'), ('gentle-giant--man', 'gentle giant', 'slow, soft and careful'), ('crybaby--woman', 'crybaby', 'crying and talking at the same time, wailing, then sniffling'),
                  ('hothead--man', 'hothead', 'shouting, indignant'), ('empty-one--man', 'empty one', 'flat, even and pleasant, a little wrong'), ('ojou-sama--woman', 'ojou-sama', 'haughty and grand')):
    for k, t in DOC[n]['lines'].items(): J.append(('sentences', i, k, i, t.replace('*sniff*', '<sob>'), sty))
X = [
 ('Talking very fast', 'chatter--woman', "Hello! Lovely day! Well, not lovely, it's raining, but still! Where was I? Oh, and my aunt, she keeps geese, anyway, are you hungry?", 'as fast as possible, breathless, never pausing'),
 ('A deep orc', 'orc--man', "You will not pass this gate. Turn around, little man.", 'a low threat, slow'),
 ('Orc battle cry', 'orc--man', "<shout> For the clan! RAAAAH!", 'a full-throated war cry, screaming at the top of his lungs'),
 ('An old woman', 'granny--woman', "I knew your grandfather. Or his grandfather. You have his nose.", 'amused, unhurried'),
 ('Singing', 'bard--man', "There were six of them, by the riverside, and in my song it's sixty!", 'singing it as a cheerful tavern song, with a clear melody'),
 ('Humming', 'bard--man', "Hmm hm hmm, la la la, hm hm hmm.", 'humming and singing a soft melody to himself'),
 ('A goblin', 'imp--man', "<cackle> Shiny! Mine now! Hee hee hee!", 'gleeful, nasty, cackling'),
 ('A demon queen', 'demon--woman', "Kneel. You have already lost.", 'slow, amused, crushing'),
 ('Gagged', 'tsundere--woman', "Mmph! Mm-mm! Mmmph!", 'the mouth gagged, only muffled angry sounds through the nose, no words'),
 ('Half asleep', 'gentle-giant--man', "<yawn> Five more minutes. The bread isn't done yet.", 'talking in his sleep, mumbling, drowsy'),
 ('Freezing', 'genki--woman', "It's s-s-so c-cold! M-my teeth won't s-stop!", 'freezing, teeth chattering, shivering'),
 ('Two moods in one line', 'hothead--man', "WHO ATE MY BREAD?! ...Oh. It was me. Sorry.", 'roaring with rage, then suddenly quiet and embarrassed'),
 ('Crying and laughing', 'crybaby--woman', "We're all alive! <sob> Waaah! <laugh> Come here, everybody!", 'crying and laughing at once, overwhelmed with joy'),
 ('Spat through the teeth', 'kuudere--man', "Touch her again, and I will take the hand.", 'barely above a whisper, perfectly calm, deadly'),
] + [(f'{a} accent', a, "Good morning! Fresh bread, two coins. For you, my friend, only three.", 'friendly') for a in ACC]
for n, v, t, st in X: J.append(('stretch', 'x', n, v, t, st))
for g, v in (('woman', 'genki--woman'), ('man', 'hothead--man')):
    for t in ('laugh', 'chuckle', 'cackle', 'sob', 'whimper', 'scream', 'gasp', 'grunt', 'groan', 'growl', 'sigh', 'yawn', 'cough', 'sneeze', 'snort', 'pant', 'tsk', 'cheer'): J.append(('sounds', g, t, v, f'<{t}>', ''))
slug = lambda s: ''.join(c if c.isalnum() else '-' for c in s.lower()).strip('-')
def path(j): return O/f'{j[0]}__{slug(j[1])}__{slug(j[2])}.wav'
if __name__ == '__main__':
    lock = threading.Lock(); VF = O/'voices.json'; ids = json.loads(VF.read_text()) if VF.exists() else {}; led = open(O/'cost.jsonl', 'a')
    use = lambda u: (u['total_input_tokens']*gem.PRICE[0] + sum(m['tokens'] for m in u['output_tokens_by_modality'])*gem.PRICE[1])/1e6
    def mk(n):
        d = gem.design(n, *V[n])
        with lock:
            ids[n] = d['id']; VF.write_text(json.dumps(ids, indent=1)); led.write(json.dumps(dict(k='voice', n=n, usd=use(d['usage'])))+'\n')
    def one(j):
        p = path(j)
        if p.exists() or j[3] not in ids: return
        if not j[4]: return
        r = gem.say(ids[j[3]], j[4], j[5]); p.write_bytes(gem.wav(r))
        with lock: led.write(json.dumps(dict(k='clip', n=p.stem, usd=use(r['usage'])))+'\n')
    def run(f, L, w):
        with cf.ThreadPoolExecutor(w) as ex:
            fu = {ex.submit(f, x): x for x in L}
            for q in cf.as_completed(fu):
                if q.exception(): print('FAILED', str(fu[q])[:110], str(q.exception())[:260], flush=True)
    run(mk, [n for n in V if n not in ids], 4); run(one, J, 8); led.close()
    c = [json.loads(l) for l in open(O/'cost.jsonl')]
    for k in ('voice', 'clip'): x = [y['usd'] for y in c if y['k'] == k]; print(k, len(x), round(sum(x), 4))
    todo = [j for j in J if j[4]]; print('clips', len(todo), 'made', sum(path(j).exists() for j in todo))

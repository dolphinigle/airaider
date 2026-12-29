"""One character, the tsundere: how much to tell Gemini about a line, how to get a sound without words, and her set by directions alone.
No tags in the lines but in the one column that tries them.   python3 trial.py   makes what is missing in raw/clips"""
import json, sys, threading, time, pathlib, concurrent.futures as cf
H = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(next(H.parent.glob('E-0747*'))))
import gem, pilot
O = H/'raw/clips'; O.mkdir(parents=True, exist_ok=True); WHO = 'tsundere--woman'
HOW = ['No direction', 'A few words', 'How it sounds', 'What is happening']
LINES = [  # line, a few words, how it sounds, what is happening
 ("I-it's nothing!", 'flustered, voice cracking', 'Blurted out too fast and too high, and her voice cracks on the last word.', 'He has found the scarf she secretly knitted for him, and she is hiding it behind her back.'),
 ('You came back. I thought you were dead.', 'sobbing with relief', 'She is crying hard. Her breath catches between the words, she sniffs, and the end breaks up into sobs.', 'She waited at the gate for three nights, and he has just walked in. She breaks down and cannot stop crying.'),
 ('You fell in the well? Again?', 'laughing helplessly', 'She laughs so hard that she can barely get the words out, gasping for air between them.', 'He stands before her dripping wet with a frog on his head, and she has lost all composure.'),
 ("Don't move. It's right behind you.", 'terrified whisper', 'A trembling whisper with hardly any voice in it, her breath held between the two sentences.', 'A huge beast is sniffing the back of his neck, and the smallest noise will set it off.'),
 ('You left us there! Do you hear me? You left us!', 'screaming with rage', 'Screamed at the top of her lungs, raw and breaking, each sentence louder than the one before.', 'He ran from the battle and two of her friends were hurt for it. She has him by the collar.'),
 ("I'm fine. Just give me a moment.", 'badly hurt, short of breath', 'Through clenched teeth, in short painful breaths, with a groan she tries to swallow.', 'She has an arrow in her side and is hiding how bad it is.'),
 ('Did you miss me? Go on, say it.', 'smug, teasing', 'Slow and sing-song, with a smirk you can hear and a small laugh at the end.', 'She knows he looked for her all week, and she enjoys every second of it.'),
 ("One more cup. I'm not drunk, you're drunk.", 'very drunk, slurring', 'Slurred and swaying, the words running together, with a hiccup in the middle.', 'It is her ninth cup, she has one arm round the innkeeper, and she loves everybody.'),
]
WAY = ['A tag alone', 'A spelled noise', 'Just "Ah"', 'A real word']
SOUNDS = [  # name, direction, tag, spelled, ah, word
 ('Hurt', 'A sharp grunt of pain as a blade cuts her arm.', '<grunt>', 'Ngh!', 'Ah!', 'Ow!'),
 ('Attack', 'A short, fierce cry of effort as she swings her sword with all her strength.', '<shout>', 'Haaah!', 'Ah!', 'Take this!'),
 ('Angry', 'A furious growl through clenched teeth.', '<growl>', 'Grrr!', 'Ah!', 'Idiot!'),
 ('Shocked', 'A sharp gasp of shock, the breath sucked in.', '<gasp>', 'Hah?!', 'Ah!', 'What?!'),
 ('Laughing', 'A delighted laugh that slips out before she can stop it.', '<laugh>', 'Haha!', 'Ah!', 'Oh, stop!'),
 ('Crying', 'She bursts into tears, sobbing aloud.', '<sob>', 'Uuh... hic...', 'Ah...', 'Why...'),
 ('Tired', 'A long, weary sigh as she sits down at last.', '<sigh>', 'Haah...', 'Ah...', 'Finally...'),
 ('Scared', 'A small, frightened whimper in the dark.', '<whimper>', 'Mm...', 'Ah...', 'No...'),
]
SET = [
 ('Given a job', "Fine! I'll do it.", 'Offended, with a huff before the first word, giving in.'), ('Given a job, 2', "It's not for you!", 'Too loud and too fast, defensive, giving herself away.'),
 ('Sent on a quest', 'Me? Well, obviously.', 'Haughty, but the delight slips through.'), ('Sent on a quest, 2', 'W-whatever!', 'Flustered and stammering, turning her face away.'),
 ('Given a gift', "I-it's nothing!", 'Blurted out too fast and too high, and her voice cracks on the last word.'), ('Given a gift, 2', 'Thanks.', 'Very small and embarrassed, almost mumbled.'),
 ('Speaking', 'Hm.', 'A short, unimpressed hum.'), ('Happy', 'Ha! I knew it.', 'A laugh of triumph slips out before she can stop it.'), ('Angry', 'Idiot!', 'Furious and embarrassed, spat out.'),
 ('Shocked', 'W-what?!', 'Shocked, her voice jumping up high.'), ('Hurt', 'Ow!', 'A yelp of pain through clenched teeth, too proud to cry.'), ('Attack', 'Take this!', 'A fierce shout as she swings her sword with all her strength.'),
]
J = {}  # id: (text, style)
for i, L in enumerate(SET):
    for k in (1, 2): J[f'set-{i}-{k}'] = (L[1], L[2])
for i, L in enumerate(LINES):
    for k in range(4): J[f'line-{i}-{k}'] = (L[0], L[k] if k else '')
for i, L in enumerate(SOUNDS):
    for k in range(4): J[f'sound-{i}-{k}'] = (L[2+k], L[1])
if __name__ == '__main__':
    vid = json.load(open(pilot.O/'voices.json'))[WHO]; lock = threading.Lock(); nxt = [0.]; usd = []
    def one(k):
        if (O/f'{k}.wav').exists(): return
        with lock: at = nxt[0] = max(time.time(), nxt[0]+6.3)  # tier 1: 10 a minute
        time.sleep(max(0, at-time.time())); t, s = J[k]; r = gem.say(vid, t, s); u = r['usage']; (O/f'{k}.wav').write_bytes(gem.wav(r))
        with lock: usd.append((u['total_input_tokens']*.5+u['total_output_tokens']*9)/1e6)
    with cf.ThreadPoolExecutor(3) as ex:
        f = {ex.submit(one, k): k for k in J}
        for q in cf.as_completed(f):
            if q.exception(): print('FAILED', f[q], J[f[q]], str(q.exception())[:300], flush=True)
    print('made', sum((O/f'{k}.wav').exists() for k in J), 'of', len(J), '$', round(sum(usd), 4))

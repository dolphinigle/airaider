"""The bare lines of the four full sets again, told in a word what they are (point 3868).  python3 oneword.py send | again | get"""
import sys, full, variety as V; O = full.O
WORD = {'Telling': 'telling something', 'Asking': 'asking', 'Thinking': 'thinking', 'Agreeing': 'agreeing', 'Leave it to me': 'volunteering', 'Refusing': 'refusing', 'Calling out': 'calling out', 'Pleased': 'pleased', 'Laughing': 'laughing', 'Thankful': 'thankful', 'Flustered': 'flustered', 'Annoyed': 'annoyed', 'Angry': 'angry', 'Surprised': 'surprised', 'Worried': 'worried', 'Sighing': 'sighing', 'Sad': 'sad', 'Scared': 'scared', 'Hello': 'greeting', 'Given a job': 'given a job', 'Sent on a quest': 'setting off'}
KEY = {k.lower().replace(' ', '-'): k for k in WORD}; kind = lambda k: KEY[k.split('_')[1].rsplit('-', 1)[0]]
J = {k+'-word': (w, t, WORD[kind(k)]) for k, (w, t, d) in full.J.items() if not d}
LONG = ['full-smug-tease-w_laughing-1', 'full-cheerful-survivor-m_sighing-1']   # 3.9 and 4.5 s the first time: asked for again, same words
J2 = {k+'-word': full.J[k] for k in LONG}; ALL = J | J2
USE = False                                                                     # bare is better (point 3870)
now = lambda k: k+'-word' if USE and k+'-word' in ALL else k                          # the clip a full set plays now
F = lambda w: O/f'word-batch-{full.vid(w)}.json'
if __name__ == '__main__':
    import gbatch, concurrent.futures as cf; c = sys.argv[1:]; print(len(J), 'clips', [sum(x[0] == w for x in J.values()) for w in full.W])
    if c == ['send']:
        for w in full.W: gbatch.send(full.D[full.vid(w)], {k: x[1:] for k, x in J.items() if x[0] == w}, O/'clips', F(w))
    A = lambda w: O/f'again-batch-{full.vid(w)}.json'; W2 = [w for w in full.W if any(x[0] == w for x in J2.values())]
    if c == ['again']:
        for w in W2: gbatch.send(full.D[full.vid(w)], {k: x[1:] for k, x in J2.items() if x[0] == w}, O/'clips', A(w))
    if c == ['get']:
        with cf.ThreadPoolExecutor(6) as ex: list(ex.map(lambda f: gbatch.get(f, O/'clips'), [F(w) for w in full.W]+[A(w) for w in W2]))
        print('have', sum((O/'clips'/f'{k}.wav').exists() for k in ALL), 'of', len(ALL))

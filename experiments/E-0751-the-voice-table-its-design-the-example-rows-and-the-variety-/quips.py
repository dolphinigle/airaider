"""Quips that fit any text: the nervous, shy, scared, sad and thankful kinds on eight voices already made.  python3 quips.py send | get"""
import sys, json, demo; O = demo.O; D = json.loads(demo.VF.read_text())
KIND = ['Thankful', 'Thankful', 'Flustered', 'Flustered', 'Worried', 'Scared', 'Sad', 'Surprised']
W = {'sweetheart-w-2': 'Thank you! | Oh, thank you... [touched] | O-oh... [shy] | R-really? [shy] | Oh no... [worried] | N-no... [frightened] | Oh... [sad] | Oh my!',
 'crybaby-w': 'Th-thank you! [tearful] | Thank you... [sniffling] | Um... [shy] | W-well... [shy] | Uh-oh... [worried] | Eep! [frightened] | But... [about to cry] | Really?!',
 'ice-queen-w': 'Thank you. | ...Thanks. [reluctant] | W-what? [flustered] | Ahem. [embarrassed] | Wait. [worried] | S-stay back. [frightened, hiding it] | I see... [sad, quiet] | Oh? [surprised]',
 'smug-tease-w': 'Aw, thanks! | Th-thanks... [embarrassed] | W-what?! [flustered] | Sh-shut up! [flustered] | Uh-oh. [nervous] | Eek! [frightened] | Oh... [sad] | No way!',
 'dumb-muscle-m-2': 'Thanks. | Oh. Thanks. [touched] | Uh... [embarrassed] | W-well... [embarrassed] | Uh-oh. [worried] | N-no... [frightened] | Aw... [sad] | Whoa!',
 'paper-tiger-m': 'Hah! Thanks! | Th-thanks... [embarrassed] | W-what?! [flustered] | I-I mean... [nervous] | Um... [nervous] | S-stay back! [frightened] | Damn... [sad] | What?!',
 'mad-scientist-m': 'Thank you, thank you! | My thanks! | W-well... [flustered] | Ahem! [embarrassed] | Oh dear... [worried] | No, no, no! [frightened] | Alas... [sad] | Good heavens!',
 'bully-m': 'Yeah, thanks. | Huh. Thanks. [surprised] | H-hey! [flustered] | Sh-shut up! [embarrassed] | Uh... [nervous] | G-get back! [frightened] | Whatever... [hurt, quiet] | What the...?'}
import re
J = {f'q_{i}_{n+1}': (i, *(lambda m: (m[1], m[2] or ''))(re.fullmatch(r'(.+?)(?: \[(.+)\])?', x.strip()))) for i, t in W.items() for n, x in enumerate(t.split(' | '))}
def rows(secs): return [dict(name=demo.V[i][0].capitalize()+(', him' if demo.V[i][1] == 'm' else ', her'), note='', c=[dict(id=k, label=KIND[n], text=t, dir=d or 'No direction.', s=secs(k)) for n, (k, (_, t, d)) in enumerate((k, v) for k, v in J.items() if v[0] == i)]) for i in W]
if __name__ == '__main__':
    import gem, gbatch; c = sys.argv[1:]; F = O/'quips-batch.json'
    if c == ['send']:
        part = lambda t, s: dict(text=t, **(dict(speechMetadata=dict(style=s)) if s else {}))
        req = lambda k: dict(request=dict(contents=[dict(role='user', parts=[part(*J[k][1:])])], generationConfig=dict(responseModalities=['AUDIO'], speechConfig=dict(voiceConfig=dict(prebuiltVoiceConfig=dict(voiceName=D[J[k][0]]))))), metadata=dict(key=k))
        r = gem.call(f'models/{gem.MODEL}:batchGenerateContent', dict(batch=dict(displayName='quips', inputConfig=dict(requests=dict(requests=[req(k) for k in J])))), tries=1); F.write_text(json.dumps(r['name'])); print(r['name'], len(J))
    if c == ['get']: gbatch.get(F, O/'clips')

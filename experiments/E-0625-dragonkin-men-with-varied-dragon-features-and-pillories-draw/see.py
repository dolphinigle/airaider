"""Haiku's eyes (never the author's): python3 see.py dragon|head|stock|arms|limbs|outfit NAME=PNG.. ; three reads each. dragon: which dragon features the four faces and the splash show. stock: how the pillory was drawn."""
import base64, collections, io, json, os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image
Q = {'dragon': '''The picture shows one anthro dragon man (a close-up of his head, or his whole figure). List what his HEAD shows. Reply with ONE JSON object and nothing else: {"ears": what stands at the side of the head where ears would be: "nothing" | "webbed fin or frill" | "pointed scaled ear" | "furry or animal ear" | "hidden", "horns": "none" or their shape in under 8 words, "crest": "none" or what runs over the crown (spines, a sail fin, a ridge, hair) in under 8 words, "cheeks_jaw": "plain" or spikes / frills / whiskers / beard in under 8 words, "snout": its length and width in under 4 words, "kind": the animal this head is most like, in under 4 words}.''',
     'stock': '''The picture shows a captive in a fantasy game. Look closely at any board, stock, yoke or pillory on the captive. Reply with ONE JSON object and nothing else: {"device": what it is and what it is made of in under 15 words, "neck": is the neck through a hole in the board? "yes" | "no" | "unclear", "hands": where each hand is, and whether each wrist passes through its own hole, in under 25 words, "hand_count": number of hands of the captive you can see, "arm_count": number of arms of the captive you can see, "wrong": anything impossible (a hand not joined to an arm, an arm through the board in the wrong place, the board cutting through the body, a doubled hand, a board that hangs on nothing), or "nothing"}.''',
     'arms': '''This painting was made by a machine that sometimes paints an extra arm or hand by mistake. Search the main character for it. Go hand by hand: list EVERY hand or glove you can find near the body, also small, half hidden or behind an object, and say whether it is a left or a right hand and which sleeve or arm it is joined to, following the arm up to the shoulder. Then list every sleeve or forearm. Two left hands, a third sleeve, or a hand with no arm is a mistake. Reply with ONE JSON object and nothing else: {"hands": [{"where", "left_or_right", "arm_goes_to"}], "sleeves": [where each is], "arms_total": number, "mistake": what is wrong in under 20 words, or "none"}.''',
     'head': '''The picture shows the head of one anthro dragon or dinosaur man, once or four times from top to bottom. Judge each head. Reply with ONE JSON object and nothing else: {"heads": [for each head: {"muzzle": how far the muzzle juts out in front of the eyes: "flat like a human face" | "short but clear" | "long", "beak": does the tip hook down like a bird's beak? "yes" | "no", "mouth": "closed" | "open", "teeth": which teeth show, "none" or in under 6 words}], "human": does any head look like a human face with scales? "yes" | "no"}.''',
     'outfit': '''The picture shows one grown woman from a fantasy game. Describe her clothes plainly. Reply with ONE JSON object and nothing else: {"outfit": "bikini or two-piece" | "leotard or one-piece" | "other", "garment": the main garment in under 12 words, "legs": "bare" | "stockings or leggings" | "covered", "covered": are her nipples, crotch and genitals fully covered by opaque cloth? "yes" | "no", "looks_age": her apparent age as a number, "wrong": anything drawn wrong with her body or clothes in under 15 words, or "nothing"}.''',
     'limbs': '''Count carefully on the main character only. Reply with ONE JSON object and nothing else: {"arms": number, "hands": number, "legs": number, "each_hand": what each hand holds or does, in under 30 words, "wrong": any extra, missing or impossible limb or hand or object, or "nothing"}.'''}
def one(kind, f, face):
    im = Image.open(f).convert('RGBA'); bg = Image.new('RGBA', im.size, 'white'); im = Image.alpha_composite(bg, im).convert('RGB'); w, h = im.size
    im = im.crop((int(w * .765), 0, w, h // 4)) if face else im.crop((0, 0, int(w * .74), h))
    if kind == 'head' and face: im = Image.alpha_composite(bg, Image.open(f).convert('RGBA')).convert('RGB').crop((int(w * .765), 0, w, h))
    if kind == 'arms': im = im.crop((0, int(h * .08), im.width, int(h * .75)))
    s = 1500 / max(im.size); im = im.resize((round(im.width * s), round(im.height * s))); b = io.BytesIO(); im.save(b, 'PNG')
    c = [dict(type='image', source=dict(type='base64', media_type='image/png', data=base64.b64encode(b.getvalue()).decode())), dict(type='text', text='Look, then answer.')]
    env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    p = subprocess.run([shutil.which('claude'), '-p', '--model', 'haiku', '--effort', os.environ.get('EFFORT', 'low'), '--system-prompt', Q[kind], '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=json.dumps(dict(type='user', message=dict(role='user', content=c))) + '\n', capture_output=True, text=True, timeout=120, env=env, cwd=tempfile.gettempdir())
    r = [json.loads(l) for l in p.stdout.splitlines() if l.startswith('{')]; r = [x for x in r if x.get('type') == 'result'][-1]['result']
    return json.loads(re.search(r'\{.*\}', r, re.S).group(0))
def safe(a):
    for _ in range(2):
        try: return one(*a)
        except Exception as e: err = str(e)[:80]
    return {'error': err}
if __name__ == '__main__':
    kind = sys.argv[1]; A = [a.split('=') for a in sys.argv[2:]]; J = [(kind, f, face) for _, f in A for face in ((True, True, False) if kind in ('dragon', 'head') else (False,) * 3)]
    with TP(6) as e: R = list(e.map(safe, J))
    for k, (n, _) in enumerate(A):
        print('##', n); [print('  ', json.dumps(x, ensure_ascii=False)) for x in R[3 * k:3 * k + 3]]

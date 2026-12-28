"""Second pilot (D-1103 point 3588 and after): the merc splash's wording (E-0626 prompts), thighs up, turned a little left, in the light of the home. python3 envoy_prompts2.py -> prompts/envoy-<faction>-v3.txt (v2 said "turned a little toward the left edge": the knight still faced us)"""
import json, os
H=os.path.dirname(os.path.abspath(__file__)); S=json.load(open(H+'/../../v5/src/unitart/illustration-style.json'))
BARE='a towering bara build: massive pecs, sculpted abs, very broad shoulders, thick arms and thighs'; CLAD='a towering bara build: a huge chest, very broad shoulders, thick arms and thighs'
P={'tribes':(', kemono','An attractive Wolfkin warrior, a wolfkin man, a furry anthro wolf: dark grey fur, a cream muzzle, chest and belly, amber eyes, a long dark mane tied back',BARE,
 'He wears a leather harness across his bare furry chest, a brown hide and cream fur round his hips, a necklace of bone and fangs. He rolls a big fang between his fingers, calm and wary, with the hint of a smile.','warm firelight at dusk'),
'kingdom':('','An attractive European knight, a Western human man; fair skin, swept auburn hair, deep-set green eyes, a cleft chin, light stubble',CLAD,
 'He wears full plate armour of polished steel with gold edges, moulded to his body, and a royal blue cape. He lays a hand on his heart, with a warm, gallant smile.','late golden sun')}
if __name__=='__main__':
    for k,(kem,who,b,does,light) in P.items():
        open(f'{H}/prompts/envoy-{k}-v3.txt','w').write('\n'.join([
        f'A 1024 x 1536 PNG: an anime game splash{kem}. {who}; {b}. He is a grown adult with a mature adult face and adult proportions. {does}',
        'Framing: him alone, large, from the head to the middle of the thighs, where the bottom edge of the picture cuts him off. Three-quarter view: his chest and his face are both turned toward the left edge of the picture, his nose pointing left, both eyes visible, glancing at the viewer.',
        S['rendering'],S['characters'],f'Lighting: Layered light and shadow, clear rim lighting, {light}.',S['constraints'],
        'Background: a fully transparent PNG, with nothing behind him.'])+'\n')

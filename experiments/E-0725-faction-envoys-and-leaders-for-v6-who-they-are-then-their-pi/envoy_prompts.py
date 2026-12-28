"""prompts/envoy-<faction>-bara.txt for draw.sh, from envoys.json's "pilot" (D-1103: "pilot one bara men from each faction")."""
import json, os
H=os.path.dirname(os.path.abspath(__file__)); C=json.load(open(H+'/envoys.json'))
S=json.load(open(H+'/../../v5/src/unitart/illustration-style.json'))
B='a towering bara build: massive pecs, sculpted abs, very broad shoulders, thick arms and thighs'
for k,p in C['pilot'].items():
    kemono=' Kemono character art.' if k in('tribes','bazaar','throne') else ''
    furry={'tribes':', a furry build with fur all over','bazaar':', a furry build with fur all over','throne':', scales all over, no skin showing'}.get(k,'')
    open(f'{H}/prompts/envoy-{k}-bara.txt','w').write(f'''A cut-out character picture, 1024 x 1536 pixels: a very handsome, attractive grown man, an envoy in a fantasy RPG, shown whole from head to feet.{kemono} Hot and charismatic, safe for work.

Who: {p["look"]}
Body: {B}{furry}.
Clothes: {p["clothes"]}
What he does: {p["does"]}

Framing: one person alone, the whole figure inside the picture with a little room around it, as large as fits.

{S["rendering"]}
{S["characters"]}
Lighting: Soft daylight from the upper left, clear rim lighting, on the person only.
{S["constraints"]}
Background: a fully transparent PNG. Nothing behind him or under him: no scenery, no floor, no shadow, no glow.
''')

# E-0559 round 2 and E-0560: unit-format splash prompts (E-0557 format), written whole.
import sys
G="Style: a polished, high-quality, finished game illustration, richly detailed: textured materials, worn and lived-in surfaces, layered light and shadow, depth behind the figures and small props that tell whose place this is; bright Japanese mobile RPG anime art. Smooth clean digital colouring, crisp controlled linework, hard-edged cel shadows, glossy highlights and a clear rim of light. Richly detailed, hand-inked: bold dark outlines, dense ink hatching in the shadows of muscles, cloth and leather, textured strokes on hair and fur, painted shading layered over the cel shadows. The light and colours fit this scene's mood, weather and hour. No text, letters or numbers anywhere."
ADULT='They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.'
LAYOUT='Layout: one square 1024 × 1024 pixel canvas (1:1). A thin vertical cyan (#00FFFF) separator runs from top to bottom at 75% of the width. The painted left panel is 768 × 1024 pixels (3:4). The four faces occupy the right 256-pixel strip.'
def faces(view,f):
    return ('Faces: in the right column, four chest-up portraits of the same character stacked top to bottom, each centred inside a 205-pixel square, with plain magenta on all four sides and between portraits. In each, the whole head with its hair, ears, horns and anything on it stays inside its square, with magenta space above it; the portrait ends at the chest. '
     f'The head is in three-quarter view, turned about 30 degrees to the right{view}, the eyes looking at the viewer; the head and shoulders move with each expression. The same face, outfit and colors as the splash, in the same style. Top to bottom: 1 neutral: {f[0]}; 2 happy and confident: {f[1]}; 3 serious and angry: {f[2]}; 4 shocked and flustered, comically: {f[3]}.')
def prompt(u, adult=True):
    res=f"\n{u['res']}" if u.get('res') else ''
    return ('Use: a full-body anime game splash and four matching portraits.\n'
     f"Outfit: {u['out']}{res}\nKit: {u['kit']}\nSubject: {u['sub']}" + (' '+ADULT if adult else '') + f"\n{LAYOUT}\n"
     'Splash: at full-body distance, show the whole figure from head to feet, with the face readable. Fit the figure, its weapon or tool and everything it wears inside the left panel, with painted space around the figure, including above the head and below the feet. Pose: '+u['pose']+'.\n'
     +faces(u.get('view',''),u['f'])+'\nEvery layer the outfit names is drawn in full and opaque.\n'+G+'\nSetting: '+u['set']+' Extend the setting across the full left panel behind the complete figure. The four portraits have no scenery.\n'
     'Let the scene’s light reflect from the surrounding materials onto the figure, shaping the face, body and gear.\n'
     'Background: a fully opaque image. Paint the entire left scene solidly to the top, bottom, left edge and cyan divider, including every corner. Only the rightmost quarter behind the four portraits is flat pure magenta (#FF00FF). Keep magenta off the figures.')

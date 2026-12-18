# E-0560 round 2 (D-1103 point 1697): no faces, scarier. The whole square is the splash.
import os, importlib.util
here=os.path.dirname(os.path.abspath(__file__))
spec=importlib.util.spec_from_file_location('e1',os.path.join(here,'enemies.py'))
src=open(os.path.join(here,'enemies.py')).read().split("CREATURE=")[0]   # the concepts, without round 1's writing loop
ns={'__file__':os.path.join(here,'enemies.py')}; exec(src.replace("import sys,os,glob; sys.path.insert(0,glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','E-0559-*'))[0]); from write2 import prompt","import os"),ns)
U=ns['U']
G="Style: a polished, high-quality, finished game illustration, richly detailed: textured materials, worn and lived-in surfaces, layered light and shadow, depth behind the figures and small props that tell whose place this is; bright Japanese mobile RPG anime art. Smooth clean digital colouring, crisp controlled linework, hard-edged cel shadows, glossy highlights and a clear rim of light. Richly detailed, hand-inked: bold dark outlines, dense ink hatching in the shadows of muscles, cloth and leather, textured strokes on hair and fur, painted shading layered over the cel shadows. The light and colours fit this scene's mood, weather and hour. No text, letters or numbers anywhere."
DARK='Staged as dark fantasy: a bold, dynamic pose, deep shadows, one hard light cutting the figure out of the dark, real danger in the air.'
# scarier: the hour, the light and the menace, per concept (Claude's).
SCARE={
'b-normal-man':('at dusk under a storm sky, lightning over the gorge','his grin wide and cruel, eyes fixed on the viewer as his next victim'),
'b-normal-woman':('at night in hard rain, one lantern on the wrecked cart','her eyes wild, teeth bared, rain streaming off her'),
'b-elite-man':('at night, the gaol burning behind him','his face dead calm and merciless, eyes locked on the viewer'),
'b-elite-woman':('in a freezing night fog, the only light a guttering brazier','her face blank and cold, eyes empty of mercy'),
'b-boss-man':('under a blood-red sunset turning to dark, empty nooses swaying on the gallows behind him','his smile charming and murderous, eyes glittering with cruelty'),
'b-boss-woman':('at night, torchlight from below throwing her shadow huge across the cliff','her face thunderous, tusks bared, utterly without mercy'),
'i-normal-a':('at dusk, the grass dark and the sky bruised purple','its huge eyes cold and alien, mandibles parted'),
'i-normal-b':('under a darkening storm sky, the orchard in deep shadow','mandibles spread, stinger dripping venom'),
'i-elite-a':('in near darkness, the only light a cold shaft of moonlight on the burst trapdoor','eight black eyes glinting, fangs spread wide'),
'i-elite-b':('at grey dawn in thick fog, the marsh dark and still','its huge eyes glittering, mandibles open'),
'i-boss-a':('at night, the webs glistening in cold moonlight, cocooned bodies hanging','her six red eyes burning, fangs bared in a hungry smile'),
'i-boss-b':('in near darkness, only the glowing amber crystals and its venom lighting the gallery','venom dripping from wide fangs, its whole length coiled to kill'),
}
for k,u in U.items():
    when,menace=SCARE[k]
    who=u['sub'].replace('an attractive ','an imposing ').replace(' They are an enemy the player fights: cool, dangerous and striking to look at, never goofy.','')
    p=('Use: a full-body anime game splash of an enemy, one square picture.\n'
       f"Outfit: {u['out']}\nKit: {u['kit']}\nSubject: {who} They are an enemy the player must fight: frightening and dangerous, the threat plain at a glance.\n"
       'Layout: one square 1024 × 1024 pixel canvas (1:1), one painted scene filling the whole square to every edge and corner. No border, no panels, no portraits.\n'
       'Splash: at full-body distance, show the whole figure from the top of the head to the lowest foot or leg tip, with the face readable. Fit the figure and its weapon inside the square, with painted space around it. '
       f"Pose: {u['pose']}, {menace}.\n"
       f"{G}\nSetting: {u['set'].rstrip('.')}, {when}.\n{DARK}\n"
       'Background: a fully opaque image. Paint the whole square solidly to every edge and corner.')
    open(os.path.join(here,'prompts2',k+'.txt'),'w').write(p)
print(len(U))

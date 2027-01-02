"""The woodcutter anew by words alone (D-1103 point 4583): two poses in which the axe's edge cannot be misread, two takes each: prompts/orc-man~athletics-6-side-1 -side-2 -log-1 -log-2"""
import json; i = 'orc-man~athletics-6'; p = open(f'prompts/{i}.txt').read(); x = json.load(open('pilot/splash.json'))['orc-man/athletics-6']
pose = 'Dynamic action shot: ' + x['pose'].rstrip('.') + '. ' + x['place']; kit = 'He has ' + x['kit'] + '.'; assert p.count(pose) == 1 and p.count(kit) == 1
KIT = "He has a big long-handled felling axe with a single blade: one side of the steel head is a broad, bright, sharp, curved cutting edge, the opposite side is a thick, blunt, square back."
END = ' He laughs wide, his face turned to the viewer, eyes on the viewer. On a clear autumn morning, in a forest clearing with felled trunks and stumps.'
P = {'side': "Dynamic action shot: He is chopping down a thick standing pine at the right of the scene. The axe is seen exactly from the side, large and clear, in front of his body. Its sharp curved edge points right, at the tree, and is sunk deep into a wedge-shaped notch of pale fresh wood in the trunk. Its blunt square back points left, away from the tree, in the open air. The long straight handle runs from the bottom of the axe head slanting down and left to both his hands, which grip it one above the other at his waist. Big pale chips fly out of the notch.",
     'log': "Dynamic action shot: He is chopping through a thick felled pine trunk that lies in front of him, its round pale cut end with the year rings toward the viewer. He stands over it, legs wide apart, bent forward at the end of a mighty blow from above. The axe is seen exactly from the side, large and clear. Its sharp curved edge points straight down and is sunk deep into the top of the trunk, in a wedge-shaped cut of pale fresh wood. Its blunt square back points straight up, in the open air above the trunk. The long straight handle runs from the axe head to the left and a little up, into both his hands. Big pale chips fly up from the cut."}
a = json.load(open('art-table.json')); I = a['pilot']['ids']
for k, t in P.items():
    for n in '12':
        d = f'{i}-{k}-{n}'; open(f'prompts/{d}.txt', 'w').write(p.replace(pose, t + END).replace(kit, KIT)); d in I or I.append(d)
json.dump(a, open('art-table.json', 'w'), indent=1)

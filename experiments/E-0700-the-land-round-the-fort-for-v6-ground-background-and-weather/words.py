#!/usr/bin/env python3
"""The prompts, from lands.txt: python3 words.py <id>:<country>:<season>:<weather> ...   e.g. desert-1:Desert:summer:sandstorm. Writes prompts/<id>.txt"""
import sys, os; H = os.path.dirname(os.path.abspath(__file__)); K = ['name', 'behind', 'ground', 'below', 'spring', 'summer', 'autumn', 'winter', 'weathers']
L = {r['name']: r for r in (dict(zip(K, l.strip().split(' | '))) for l in open(H + '/lands.txt') if l[0] != '#')}
SKY = {
 'clear': 'A clear day, a few big white clouds.',
 'rain': 'Steady rain from a grey sky: slanting rain, wet shining roofs, puddles in the yard.',
 'downpour': 'A warm downpour: thick slanting rain in front of the hills, water running off the roofs, splashes and puddles in the yard, the far land lost in grey-green mist.',
 'thunderstorm': 'A thunderstorm: black-blue towering clouds, one bright fork of lightning far behind the fort, driving rain.',
 'fog': 'A foggy morning: the land fades away layer by layer into pale mist, wisps of it lie over the yard.',
 'snow': 'Snow is falling: big soft flakes in the air, deep snow on the ground and the roofs.',
 'blizzard': 'A blizzard: wind-driven snow in long streaks, the far land only grey shapes.',
 'sandstorm': 'A sandstorm rolls in: a towering orange wall of sand rises behind the dunes on one side, the sky ochre, streaks of sand blowing through the air and past the roofs.',
 'ashfall': 'Ash is falling: a dark red-grey sky lit from below by the volcano, soft grey flakes and a few glowing sparks in the air, a thin layer of ash on the roofs and the yard.'}
def text(n, s, w): r = L[n]; return f"""A game picture, 1672 x 941, wide: the home fort of a fantasy mercenary company, seen straight from the side and cut open like a doll's house, in the {n.lower()} in {s}.

The attached picture is the finished fort on flat magenta. Keep the fort as it is: every room, person, wall, roof, fence and thing in the yard, in the same place, at the same size. Paint everything that is magenta: the land behind the fort, the sky, and the ground. Loose rock and grass right beside the lowest rooms becomes this country's own ground too.

Behind the fort: {r['behind']}. In this season: {r[s]}. The land lies in three distances, each paler and softer than the one before, and is quieter than the fort, so the fort stands out. The same land is seen through the fort's open gate and windows.

The ground the fort and its yard stand on: {r['ground']}. It meets the foot of the walls and fences naturally. Below it the earth is cut straight through and fills the bottom of the picture to its edges: {r['below']}. This cut earth is one calm mass in large simple shapes, darker and plainer than the rooms.

The weather: {SKY[w]} The weather stays outdoors: in the air, on the roofs and in the yard. Its light falls on the roofs and the outer walls. The rooms inside stay dry and clearly lit.

Style, the same as the fort's: Japanese mobile RPG anime art: bold dark outlines, sharp controlled linework, clean digital colouring, hard-edged cel shadows. Vibrant colors. The outlines get thinner with distance.

No writing, no interface, no new people and no new buildings close to the fort. No magenta is left.
"""
if __name__ == '__main__':
    for a in sys.argv[1:]: i, n, s, w = a.split(':'); t = text(n, s, w); open(f'{H}/prompts/{i}.txt', 'w').write(t); print(i, len(t.split()))

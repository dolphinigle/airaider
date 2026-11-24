# Builds the Particle System page (docs/design/particles.artifact.html) from particles.page.html + v5/src/web/stage/particles.js (D-1103 points 229, 231).
import os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'design')
# the one source of the particle system is the game's stage module (D-1115): v5/src/web/stage/particles.js
SRC = os.path.join(D, '..', '..', 'v5', 'src', 'web', 'stage', 'particles.js')
s = open(os.path.join(D, 'particles.page.html')).read().replace('/*PARTICLES*/', open(SRC).read())
open(os.path.join(D, 'particles.artifact.html'), 'w').write(s)
print('ok particles.artifact.html', len(s), 'bytes')

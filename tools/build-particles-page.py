# Builds the Particle System page (docs/design/particles.artifact.html) from particles.page.html + particles.js (D-1103 points 229, 231).
import os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'design')
s = open(os.path.join(D, 'particles.page.html')).read().replace('/*PARTICLES*/', open(os.path.join(D, 'particles.js')).read())
open(os.path.join(D, 'particles.artifact.html'), 'w').write(s)
print('ok particles.artifact.html', len(s), 'bytes')

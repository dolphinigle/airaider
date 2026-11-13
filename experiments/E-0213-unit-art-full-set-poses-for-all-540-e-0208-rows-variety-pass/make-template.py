# E-0213: the stand-in height template for one height: python3 make-template.py <cm> <out.png>
# Runs E-0211's final builder (make-pose-template2.py, D-0586 trial run t2) at half size; the template depends only on the height,
# so one file per cm serves every merc of that height. (Any spec id works there: --cm overrides its height and its pose text is unused.)
import sys, subprocess, os
here = os.path.dirname(os.path.abspath(__file__))
e11 = os.path.join(here, '..', 'E-0211-unit-art-pose-trial-8-mercs-from-the-e-0208-table-posed-unde', 'make-pose-template2.py')
subprocess.run(['python3', e11, 'smith', sys.argv[2], '--scale', '0.5', '--cm', sys.argv[1]], check=True)

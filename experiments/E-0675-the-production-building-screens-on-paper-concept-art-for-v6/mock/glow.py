"""Writes glow.js into the working screens, or renews it there. python3 mock/glow.py"""
import glob, os, re
X = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'; J = re.sub(r'^/\*.*?\*/\n', '', open(glob.glob(X + 'E-0675-*/mock/glow.js')[0]).read()).strip()
for f in ('E-0673-*/mock/play/embassy.html', 'E-0675-*/mock/play/farm.html', 'E-0667-*/mock/play/mood.html', 'E-0669-*/mock/play/week.html', 'E-0669-*/mock/play/stays.html', 'E-0669-*/mock/play/goods.html', 'E-0663-*/mock/play/merc.html', 'E-0677-*/mock/play/fort.html'):
    p = glob.glob(X + f)[0]; s = open(p).read(); s = re.sub(r'<script id="glow">.*?</script>', '', s, flags=re.S); t = f'<script id="glow">{J}</script>'; i = s.rfind('</body>'); s = s[:i] + t + s[i:] if i > 0 else s + t; open(p, 'w').write(s); print(f, 'body' if i > 0 else 'end')

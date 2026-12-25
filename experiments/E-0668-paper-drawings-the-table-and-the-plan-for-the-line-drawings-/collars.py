"""No creature wears anything (art-on-paper.md, rule 6): the pets' collars leave the sentences"""
import glob, json, re
for f in sorted(glob.glob('table/*.json')):
    R = json.load(open(f)); n = 0
    for x in R:
        for k in ('picture', 'thing'):
            s = re.sub(r' (in|with|wearing) (a|an|its) ((plain|broad|studded|leather|spiked|braided|wide|sturdy|thick|simple),? )*collar', '', x[k]); s = re.sub(r'\bcollared ', '', s); s = s.replace('gripping its braided collar', 'gripping its thick fur'); n += s != x[k]; x[k] = s
    if n: json.dump(R, open(f, 'w'), ensure_ascii=False, indent=1); print(f, n)
    for x in R:
        if re.search('collar', x['picture'] + x['thing']): print('  LEFT', f, x['job'], '|', x['picture'], '|', x['thing'])

"""Six carvings for the dialog's own strip (point 3100) -> prompts/sheet-1.txt; ./draw.sh sheet-1 1536x1024 REF; cut.py 1 cuts and colours them, looks.py 1 (both from E-0678; docs/design/wood-carvings.md)."""
SHEETS = [[('magpies', 'a broad blank ribbon scroll winding round large magpies with open beaks, one facing left, the next facing right'),
 ('hands', 'a broad ribbon winding round large cuffed hands, each with one long pointing finger, one hand pointing left, the next pointing right'),
 ('criers', 'a broad ribbon winding round the large bearded heads of old town criers with feathered hats, seen from the side with open mouths, one facing left, the next facing right'),
 ('trumpets', 'a broad blank ribbon scroll winding round big heralds\' trumpets with wide bells, crossed in pairs'),
 ('dragon', 'one long thick scaly dragon\'s body winding up in big loops, a dragon\'s head with open jaws and a curled tongue in every bend'),
 ('leaves', 'one thick winding stem with very large curling gothic acanthus leaves, filling the strip, a big round bud in every bend')]]
if __name__ == '__main__':
    import glob, importlib.util as u; s = open(glob.glob('../E-0678-*/prompts/sheet-1.txt')[0]).read(); a, b = s.index('From left to right: ') + 20, s.index(' Every strip has the same')
    open('prompts/sheet-1.txt', 'w').write(s[:a] + '; '.join(m for _, m in SHEETS[0]) + '.' + s[b:])

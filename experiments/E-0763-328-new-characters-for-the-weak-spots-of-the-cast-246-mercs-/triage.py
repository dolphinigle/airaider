"""What Haiku's answers on the sheets name beyond small things: python3 -B triage.py [all]   prints, for each sheet, only the lines on count, limbs, restraints, cuts, bareness, child, letters, cross that do not say "none"; `new` keeps what was printed before out (raw/triaged.txt)"""
import glob,os,re,sys; H=os.path.dirname(os.path.abspath(__file__)); S=H+'/raw/triaged.txt'; seen=set(open(S).read().split()) if os.path.exists(S) and 'all' not in sys.argv else set(); n=0
GOOD=re.compile(r"(?i)^\W*(none|no\b(?! head| arm| leg| hand| foot)|nothing|all (ten |10 )?(cells|figures)|every (cell|figure)|each (cell|figure)|exactly once|n/?a)")
for f in sorted(glob.glob(H+'/raw/look/sheet-*.txt'),key=os.path.getmtime):
    k=os.path.basename(f)[6:-4]
    if k in seen: continue
    n+=1; t=open(f).read(); a,_,b=t.partition('\n--\n'); o=[]
    for l,m in re.findall(r'(?ms)^\W{0,4}([ACDEFG])\W{1,4}(.*?)(?=^\W{0,4}[A-G]\W{1,4}|\n\s*\n|^\W*(?:OK|WRONG)|\Z)',a):
        m=' '.join(m.split())
        if l=='F':
            if '-woman' in k and re.search(r'(?i)\b(bare|naked|nude|exposed|uncovered|nipple|not (?:fully )?covered|visible breast|genital|human skin)\b',m): o.append('F '+m[:260])
            continue
        if GOOD.match(m) and not re.search(r'(?i)\b(but|except|however|although|though|missing in|youthful|childlike)\b',m): continue
        if l=='E' and not re.search(r'(?i)\b(head|face|arm|foot|feet|leg|hand)\b[^.]*\b(cut off|cropped|sliced|missing)',m): continue     # the cutter says what the sheet's edge cuts
        if l=='D' and '~thrall-' not in k: continue
        o.append(l+' '+m[:260])
    for s in re.split(r'(?<=[.\n])\s+',b):
        if re.search(r'(?i)(extra|missing|third (?:arm|leg|hand)|three (?:arms|legs|hands)|one arm\b|only one (?:arm|leg))',s) and not re.search(r'(?i)\b(no|none|nothing|not|without)\b',s): o.append('2 '+' '.join(s.split())[:200])
    if o: print('##',k,*o,sep='\n  ')
    if 'all' not in sys.argv: open(S,'a').write(k+'\n')
print(n,'read')

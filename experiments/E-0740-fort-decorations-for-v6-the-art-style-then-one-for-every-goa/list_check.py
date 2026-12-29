"""list.txt against goals.md and epithets.md: every goal and achievement once; words used often.  python3 list_check.py"""
import re, collections
def rows():
    g=None; R=[]
    for l in open('list.txt').read().split('\n'):
        if l.startswith('## '): g=l[3:].split(' ')[0]
        elif l and l[0]!='#': f=[x.strip() for x in l.split(' | ')]; assert len(f)==5,l; assert f[3] in 'WR' and f[4] in 'U1',l; R.append((g,*f))
    return R
if __name__=='__main__':
    R=rows(); D='../../docs/design/'; n=lambda s:s.replace('’',"'")
    G=re.findall(r'^\*\*([^*]+)\*\*(?: \(hard\))?: (?:after|open|unlocked)',open(D+'goals.md').read(),re.M)
    E=[n(l.split('|')[1].strip()) for l in open(D+'epithets.md').read().split('\n') if l.startswith('| ') and l.count('|')>=5 and not l.startswith('| Working') and not l.startswith('| Deeds')]
    E=[e for e in E if e not in('','Mercs','Master of a skill') and 'Written' not in e and 'Who gives' not in e]; E=['Twenty years of service' if 'core epithet' in e else e for e in E]
    a=[r[1] for r in R if r[0]=='Goals']; b=[r[1] for r in R if r[0]!='Goals']; print(len(R),len(a),len(b),'goals',len(G),'epithets',len(E)); print('missing',[g for g in map(n,G) if g not in a],[e for e in E if e not in b],'unknown',[x for x in a if x not in map(n,G)],[x for x in b if x not in E],'twice',[x for x,c in collections.Counter(a+b).items() if c>1])
    print({g:(collections.Counter(r[4] for r in R if r[0]==g),collections.Counter(r[5] for r in R if r[0]==g)) for g in('Goals','Enemies','Deeds')})
    w=collections.Counter(x for r in R for x in set(re.findall(r'[a-z]{4,}',r[2].lower()))); print([(x,c) for x,c in w.most_common(60) if x not in('with','from','over','tall','their','that')])

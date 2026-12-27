"""Haiku reads the rows for English that does not read naturally, contradictions and things nobody could picture.  python3 readrows.py <layouts file> [parts]"""
import sys,glob,re; sys.path.insert(0,glob.glob('../E-0674-*')[0]); import look as L
from concurrent.futures import ThreadPoolExecutor as X
s=re.sub(r' \([A-Z]+[ smhw^]*\)','',open(sys.argv[1]).read()); B=s.split('\n= ')[1:]; k=-(-len(B)//int((sys.argv+['6'])[2])); C=['\n= '.join(B[i:i+k]) for i in range(0,len(B),k)]
C=['\n'.join(' | '.join(l.split(' | ')[:3]) for l in c.split('\n')) for c in C]
q="Below are game rooms: tier | the space | the main things in it (separated by ;). A building and its tier are named before them. Some open onto a balcony or a corridor at the back. Read each as a player would. List ONLY lines where the English reads unnaturally, or the space and the things contradict each other (for example something blocks the opening), or something could not be pictured. Quote the words and give a better version, one line each. At most 6, worst first.\n\n= "
with X(6) as x:
    for a in x.map(lambda c:L.ask([],q+c),C): print(a,'\n----')

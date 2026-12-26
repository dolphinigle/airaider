import glob,os,re
from fontTools.ttLib import TTFont
from fontTools import subset
S={'num':'0123456789+−–×%/:.,½','lat':'ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÑÒÓÔÕÖØŒÙÚÛÜßàáâãäåæçèéêëìíîïñòóôõöøœùúûüÿ¿¡«»„“”‘’…—','ce':'ĄąĆćĘęŁłŃńŚśŹźŻżČčĎďĚěŇňŘřŠšŤťŮůŽžĞğİıŞşŐőŰűȘșȚț','vi':'ẠạẢảẤấẦầỄễỆệƠơƯư','cy':'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЫЬЭЮЯабвгдежзийклмнопрстуфхцчшщыьэюя','gr':'ΑΒΓΔΩαβγδω'}
for d in sorted(glob.glob('gf/*')):
    fs=sorted(glob.glob(d+'/*.ttf'));f=TTFont(fs[0]);c=f.getBestCmap();hm=f['hmtx']
    feats={r.FeatureTag for r in f['GSUB'].table.FeatureList.FeatureRecord} if 'GSUB' in f and f['GSUB'].table.FeatureList else set()
    w={hm[c[ord(x)]][0] for x in '0123456789'};g=f['glyf'];hs={g[c[ord(x)]].yMax for x in '0123456789' if hasattr(g[c[ord(x)]],'yMax')};ys={g[c[ord(x)]].yMin for x in '0123456789'}
    old=min(ys)<-100
    wg=[ (a.minValue,a.maxValue) for a in f['fvar'].axes if a.axisTag=='wght'] if 'fvar' in f else [os.path.basename(x).split('-')[-1][:-4] for x in fs]
    L=open(d+'/LICENSE.txt').read();ok='SIL OPEN FONT LICENSE Version 1.1' in L or 'SIL Open Font License, Version 1.1' in L
    rfn=re.search(r'Reserved Font Name[s]? (?!.*is defined)(.{0,60})',L.split('PREAMBLE')[0])
    miss={k:sum(ord(x) not in c for x in v) for k,v in S.items()}
    print(f"{d[3:]:19}{'OFL' if ok else '???'} fsType={f['OS/2'].fsType} rfn={'-' if not rfn else rfn[1][:28]!r} missing={ {k:v for k,v in miss.items() if v} } tab={len(w)==1 or 'tnum' in feats} oldfig={old} lnum={'lnum' in feats} wght={wg}")

import sys,os,glob,time; sys.argv=[sys.argv[0]]+sys.argv[1:]; W='/mnt/work/airaider-splash/pages/pose4/'; sys.path.insert(0,W); import cut as C
from concurrent.futures import ProcessPoolExecutor as PP
if __name__=='__main__':
    U=[os.path.basename(f)[:-4] for v in sys.argv[1:] for f in sorted(glob.glob(f'{W}out/{v}*.png')) if not os.path.exists(f'{W}pub/s/{os.path.basename(f)[:-4]}-13.webp')]
    with PP(3) as ex: [print(x.split('\n')[0],x.count('touches')) for x in ex.map(C.go,U)]

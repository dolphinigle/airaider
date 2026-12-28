"""How far away a land feels (the Marsh of point 3316 felt too close): panorama.py <pic>...   each beside the accepted Savanna, two cheap reads"""
import sys; import look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
def c(f):
    a=Image.open(f).convert('RGB'); s=a.width/2332; return a.crop((int(300*s),int(40*s),int(2030*s),int(640*s))).resize((1500,520),Image.LANCZOS)
Q='Two game backgrounds. Picture 1 is the accepted one, a wide panorama. Judge picture 2 against it. One line: panoramic=N (0 a close-up scene, 10 a vast country seen from high up; picture 1 is 9); biggest thing in the middle distance and how much of the picture height it takes in %; pretty=N of 10; eight words why.'
S=c('raw/pics/paid-savanna-whole.png')
def one(f): return [K.L.ask([S,c(f)],Q).strip().replace('\n',' ')[:330] for _ in (1,2)]
if __name__=='__main__':
    with T(6) as e:
        for f,r in zip(sys.argv[1:],e.map(one,sys.argv[1:])): print(f.split('/')[-1],*r,sep='\n   ')

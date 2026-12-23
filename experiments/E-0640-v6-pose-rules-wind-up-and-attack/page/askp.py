import sys,subprocess,tempfile
from PIL import Image
q,u,a,b=sys.argv[1:]; d=tempfile.mkdtemp(dir='.'); F=[]
for j,i in enumerate((a,b)):
    m=Image.open(f'pub/s/{u}-{i}.webp').convert('RGBA'); k=800/max(m.size); m=m.resize((round(m.width*k),round(m.height*k)),Image.LANCZOS); g=Image.new('RGB',m.size,'#dfe6d8'); g.paste(m,(0,0),m); g.save(f'{d}/{j+1}.png'); F.append(f'{d}/{j+1}.png')
print('==',u,subprocess.run(['python3','hk.py',q,*F],capture_output=True,text=True).stdout.strip().replace('\n',' | '))

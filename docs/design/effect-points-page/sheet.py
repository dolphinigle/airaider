from PIL import Image; import glob,os,sys
T=os.environ['CLAUDE_JOB_DIR']+'/tmp/'
for k in sys.argv[1].split(','):
    I=[Image.open(T+f'w-{k}-{i}.jpg') for i in range(4)]; w,h=I[0].size; s=Image.new('RGB',(w*2+6,h*2+6),'#fff'); [s.paste(m,((i%2)*(w+6),(i//2)*(h+6))) for i,m in enumerate(I)]; s.save(T+f'w-{k}.jpg',quality=85)

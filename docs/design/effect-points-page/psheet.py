from PIL import Image; import os,sys
T=os.environ['CLAUDE_JOB_DIR']+'/tmp/'
for i in range(16):
    if not os.path.exists(T+f'p-{i}-a1.jpg'): continue
    I=[Image.open(T+f'p-{i}-{x}.jpg') for x in ('0','1','a0','a1')]; w=1040; a=[m.resize((w,round(m.height*w/m.width))) for m in I[:2]]; q=[m.resize((w//2-3,round(m.height*(w//2-3)/m.width))) for m in I[2:]]; s=Image.new('RGB',(w,sum(m.height+6 for m in a)+q[0].height),'#fff'); y=0
    for m in a: s.paste(m,(0,y)); y+=m.height+6
    s.paste(q[0],(0,y)); s.paste(q[1],(w//2+3,y)); s.save(T+f'ps-{i}.jpg',quality=86)

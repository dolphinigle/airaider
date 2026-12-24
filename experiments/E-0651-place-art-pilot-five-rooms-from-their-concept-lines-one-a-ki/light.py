import sys; from PIL import Image, ImageStat
for f in sys.argv[1:]:
    im=Image.open('raw/'+f).convert('RGB').resize((836,470)); h=im.convert('HSV'); V=im.convert('L').histogram(); n=sum(V); print(f'{f:44} light {ImageStat.Stat(im.convert("L")).mean[0]/2.55:.0f}%  strength of colour {ImageStat.Stat(h).mean[1]/2.55:.0f}%  nearly black {sum(V[:40])/n:.0%}')

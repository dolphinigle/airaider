"""The upper half of a fort on flat grey: python3 cut.py <id> <ground line %> <out>"""
import sys; from PIL import Image
f,g,o=sys.argv[1:]; im=Image.open(f'raw/pics/{f}.png').convert('RGB'); c=Image.new('RGB',(2016,1536),(128,128,128)); y=round(im.height*float(g)/100); c.paste(im.crop((0,0,im.width,y)),(0,0)); c.save(f'raw/ref/{o}.png')

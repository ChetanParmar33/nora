# The painted wall: silk with branches a shade away from it. python3 tools/wall.py
from PIL import Image, ImageFilter, ImageOps, ImageChops
import random
A='public/art/'
bough=Image.open(A+'bough-full.webp').convert('RGBA')
def wall(w,h,top,bottom,tint,gold,k,seed,to):
    random.seed(seed);im=Image.new('RGB',(w,h))
    for y in range(h):
        t=y/h;im.paste(tuple(int(a+(b-a)*t) for a,b in zip(top,bottom)),(0,y,w,y+1))
    noise=Image.effect_noise((w//2,h//2),26).resize((w,h)).filter(ImageFilter.GaussianBlur(.6));im=Image.blend(im,Image.composite(Image.new('RGB',(w,h),(255,255,255)),im,noise.point(lambda v:max(0,v-120)//3)),.5)
    n=max(3,h//330)
    for i in range(n): # one branch from the right, the next from the left
        q=random.uniform(.62,.82)*min(1.25,w/900);s=bough.resize((int(bough.width*q),int(bough.height*q)));left=i%2
        if left:s=s.transpose(Image.FLIP_LEFT_RIGHT)
        fade=Image.new('L',s.size,0);fade.paste(255,(90,0,s.width-90,s.height));fade=fade.filter(ImageFilter.GaussianBlur(40));a=ImageChops.multiply(s.getchannel('A'),fade);shade=ImageOps.colorize(ImageOps.autocontrast(s.convert('L')),black=tint,white=gold)
        im.paste(shade,(-int(s.width*.12) if left else w-int(s.width*.88),int((i+.5)/n*h-s.height/2)),a.point(lambda v:int(v*k)))
    im.save(A+to,quality=80,method=6)
for n,(w,h) in {'':(900,1800),'-wide':(1800,1000)}.items():
    wall(w,h,(196,226,220),(250,222,200),(112,178,176),(255,251,242),.42,4,f'wall{n}.webp')
    wall(w,h,(10,72,84),(8,52,64),(6,52,64),(48,146,152),.5,9,f'night{n}.webp')

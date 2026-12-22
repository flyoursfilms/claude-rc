import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
SRC='../marca/logo-original.jpg'
im=np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32); BG=(57,68,38); LIME=(223,255,0)
m=np.clip((im[...,0]-57)/(223-57),0,1)
def word(x0,x1,y0=895,y1=1036,cut=None,up=8):
    a=m[y0:y1,x0:x1].copy()
    if cut: a[:cut[1]-y0,cut[0]-x0:]=0
    a=cv2.copyMakeBorder(a,4,4,4,4,cv2.BORDER_CONSTANT); a=cv2.resize(a,None,fx=up,fy=up,interpolation=cv2.INTER_CUBIC); a=cv2.GaussianBlur(a,(0,0),up*.45)
    a=np.clip((a-.5)*3.2+.5,0,1); ys,xs=np.where(a>.5); return Image.fromarray((a[ys.min():ys.max()+1,xs.min():xs.max()+1]*255).astype('uint8')),up
O=word(380,515); B=word(536,1034); C=word(1050,1560,cut=(1470,930)); FULL=word(380,1560,cut=(1470,930)); TM=word(1490,1615,y0=858,y1=930)
def put(cv,w,x,y,s,col):   # x esquerda, y base, s = escala sobre o original
    g,up=w; g=g.resize((round(g.width/up*s),round(g.height/up*s)),Image.LANCZOS); cv.paste(Image.new('RGB',g.size,col),(round(x),round(y-g.height)),g); return g.size
def width(w,s): return w[0].width/w[1]*s
# ---- foto de perfil
def perfil(n,bg,fg,path):
    k=3; N=1080*k; cv=Image.new('RGB',(N,N),bg); s=1.58*k; w=width(C,s); x=(N-w)/2; cap=128*s; lead=cap*1.13; y=N/2-(cap+2*lead)/2+cap-4*k
    for i,(q) in enumerate((O,B,C)): put(cv,q,x,y+i*lead,s*(w/width(q,s) if q is B else 1),fg)
    cv.resize((n,n),Image.LANCZOS).save(path)
perfil(1080,BG,LIME,'perfil-instagram-youtube.png')
# ---- capa do YouTube 2560x1440 (área segura 1546x423)
k=2; Wd,Hd=2560*k,1440*k; cv=Image.new('RGB',(Wd,Hd),BG); T=(65,77,43)
sb=2620*k/width(B,1); sc=2620*k/width(C,1); put(cv,B,-30*k,Hd/2-20*k,sb,T); put(cv,C,-30*k,Hd/2+20*k+128*sc,sc,T)
s=1300*k/width(FULL,1); x=(Wd-width(FULL,s))/2; base=Hd/2+46*k; put(cv,FULL,x,base,s,LIME); st=s*.62; put(cv,TM,x+width(FULL,s)-12*k,base-104*s,st,LIME)
d=ImageDraw.Draw(cv); f=ImageFont.truetype('/usr/share/fonts/truetype/freefont/FreeSansBold.ttf',44*k); t='Conteúdo Cristão  |  Parcerias com Igrejas'; tr=6.2*k; tw=sum(d.textlength(c,font=f)+tr for c in t)-tr; xx=(Wd-tw)/2
for c in t: d.text((xx,base+44*k),c,font=f,fill=(176,202,40)); xx+=d.textlength(c,font=f)+tr
b=cv.resize((2560,1440),Image.LANCZOS); b.save('capa-youtube-2560x1440.png')
# ---- prévia
pv=Image.new('RGB',(1500,1130),(24,24,24)); p=Image.open('perfil-instagram-youtube.png'); X=30
for n in (420,176,96,48):
    mk=Image.new('L',(n*4,n*4)); ImageDraw.Draw(mk).ellipse((0,0,n*4-1,n*4-1),fill=255); pv.paste(p.resize((n,n),Image.LANCZOS),(X,30),mk.resize((n,n),Image.LANCZOS)); X+=n+40
pv.paste(b.resize((600,338),Image.LANCZOS),(870,30+0)); pv.paste(b.crop((0,508,2560,932)).resize((1440,238),Image.LANCZOS),(30,490)); pv.paste(b.crop((507,508,2053,932)).resize((620,170),Image.LANCZOS),(30,770)); pv.save('previa-perfil.png')
if __name__=='__main__':
    for n,w in(('ob',word(380,1034)),('cr',C)):
        a=w[0]; o=Image.new('RGBA',a.size,(255,255,255,0)); o.putalpha(a); o.resize((a.width//2,a.height//2),Image.LANCZOS).save('video/logo-%s.png'%n)

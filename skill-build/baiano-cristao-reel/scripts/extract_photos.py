import cv2, re, subprocess, sys, os, glob, shutil, numpy as np
# Uso: extract_photos.py <video> <pasta-do-projeto> <face|broll> [fator-de-recorte]
# Requer: pip install "opencv-python-headless<5"
VID=sys.argv[1]; PRJ=sys.argv[2]; mode=sys.argv[3]; V=0; FACT=float(sys.argv[4]) if len(sys.argv)>4 else 2.15; FACT=float(sys.argv[3]) if len(sys.argv)>3 else 2.15  # face | broll
C=PRJ+"/src/content.ts"
txt=open(C).read()
hc=cv2.CascadeClassifier(cv2.data.haarcascades+"haarcascade_frontalface_alt2.xml")
pc=cv2.CascadeClassifier(cv2.data.haarcascades+"haarcascade_profileface.xml")
tmp="/tmp/ph_extract"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
def frames(t0,t1,tag):
    d=f"{tmp}/{tag}"; os.makedirs(d,exist_ok=True)
    subprocess.run(["ffmpeg","-v","error","-ss",f"{max(0,t0):.2f}","-t",f"{t1-t0:.2f}","-i",VID,"-vf","fps=5","-q:v","2",f"{d}/%02d.jpg"],check=True)
    return sorted(glob.glob(d+"/*.jpg"))
def sharp(g): return cv2.Laplacian(g,cv2.CV_64F).var()
def best_face(paths):
    best=None
    for p in paths:
        im=cv2.imread(p); g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
        H,W=g.shape
        fs=hc.detectMultiScale(g,1.1,5,minSize=(int(W*0.08),int(W*0.08)))
        if len(fs)==0:
            fs=pc.detectMultiScale(g,1.1,5,minSize=(int(W*0.08),int(W*0.08)))
        if len(fs)==0: continue
        x,y,w,h=max(fs,key=lambda r:r[2]*r[3])
        sc=w*h*(sharp(g)**0.5)
        if best is None or sc>best[0]: best=(sc,im,(x,y,w,h))
    return best
def crop_face(im,box):
    H,W=im.shape[:2]; x,y,w,h=box
    s=int(min(min(W,H), w*FACT)); cx=x+w/2; cy=y+h*0.62
    x0=int(min(max(0,cx-s/2),W-s)); y0=int(min(max(0,cy-s/2),H-s))
    c=im[y0:y0+s,x0:x0+s]; return cv2.resize(c,(720,720),interpolation=cv2.INTER_AREA)
aspect_note=None
out=txt
for m in re.finditer(r'\{ text: "[^"]*", times: \[([0-9.]+)[^\]]*\][^}]*photo: "(p\d+\.jpg)"',txt):
    t=float(m.group(1)); name=m.group(2); dst=f"{PRJ}/public/photos/{name}"
    ok=False; sq=True
    if mode=="face":
        for rad in (0.8,2.0):
            b=best_face(frames(t+0.3-rad,t+0.3+rad,name))
            if b: cv2.imwrite(dst,crop_face(b[1],b[2]),[cv2.IMWRITE_JPEG_QUALITY,92]); ok=True; break
    else:
        fr=frames(t-0.6,t+1.0,name)
        b=best_face(fr) if mode=='broll_sq' else None
        if b:
            cv2.imwrite(dst,crop_face(b[1],b[2]),[cv2.IMWRITE_JPEG_QUALITY,92]); ok=True; sq=True
        elif fr:
            sq=False
            def score(p):
                g=cv2.cvtColor(cv2.imread(p),cv2.COLOR_BGR2GRAY); return g.mean()+0.2*sharp(g)**0.5
            im=cv2.imread(max(fr,key=score)); H,W=im.shape[:2]
            frac=0.40 if mode=='broll_sq' else 0.74
            ch=int(H*frac); cw=min(W,int(ch*(2.2 if mode=='broll_sq' else 1.78)))
            x0=(W-cw)//2; c=im[0:ch,x0:x0+cw]
            if V==6: c=cv2.convertScaleAbs(c,alpha=1.25,beta=14)
            cv2.imwrite(dst,c,[cv2.IMWRITE_JPEG_QUALITY,92]); ok=True
    print(name, "t=%.1f"%t, "ok" if ok else "NO FACE -> removed")
    if not ok:
        out=out.replace(f', photo: "{name}"',"")
    elif mode!="face" and not sq:
        out=out.replace(f'photo: "{name}"',f'photo: "{name}", photoAspect: {2.2 if mode=='broll_sq' else 1.78}')
open(C,"w").write(out)

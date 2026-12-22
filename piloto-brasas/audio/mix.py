# Trilha original (violão sintetizado), ambiência e batidas nas palavras. Sem crédito pago.
import numpy as np, subprocess as sp, wave
SR=44100; D=73.0; N=int(SR*D); rng=np.random.default_rng(7)
def ff(p,extra=[]):
    r=sp.run(['ffmpeg','-v','error','-i',p,*extra,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).copy()
voz=ff('../originais/narracao-A-eduardo.mp3',['-af','highpass=f=75,equalizer=f=250:t=q:w=1.1:g=-1.5,equalizer=f=3600:t=q:w=1.2:g=2.5,acompressor=threshold=-26dB:ratio=3:attack=8:release=140:makeup=4,alimiter=limit=0.9'])
V=np.zeros(N); V[:len(voz)]=voz[:N]
L=np.zeros(N); R=np.zeros(N)
def put(x,t,g=1,pan=0,bus=None):
    i=int(t*SR); 
    if i>=N: return
    x=x[:N-i]; a=(pan+1)*np.pi/4; L[i:i+len(x)]+=x*g*np.cos(a)*1.3; R[i:i+len(x)]+=x*g*np.sin(a)*1.3
def lp(x,fc):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/np.sqrt(1+(f/fc)**4),len(x))
def bp(x,a,b):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X*(1/np.sqrt(1+(f/b)**6))*(1-1/np.sqrt(1+(f/a)**6)),len(x))
cache={}
def pluck(m,dur=3.2,br=.5):
    k=(m,br)
    if k in cache: return cache[k]
    f=440*2**((m-69)/12); P=SR/f-.5; n=int(P); fr=P-n; b=lp(rng.uniform(-1,1,n+1),900+3200*br); b/=np.abs(b).max()
    M=int(dur*SR); y=np.zeros(M+n+2); y[:n+1]=b; g=.9965 if m>55 else .998
    # laço por blocos do tamanho do período
    i=n+1
    while i<M:
        e=min(i+n-1,M); s=y[i-n-1:e-n-1]; s1=y[i-n:e-n]; y[i:e]=g*((.5-.5*fr*.0+0)*s*(1-0)+.5*s1); i=e
    y=y[:M]*np.exp(-np.arange(M)/SR*.7); t=np.arange(M)/SR; y=y+.18*np.sin(2*np.pi*f*t)*np.exp(-t*3); y[-2000:]*=np.linspace(1,0,2000); cache[k]=y/np.abs(y).max(); return cache[k]
Am,F,C,G=[45,52,57,60,64],[41,48,53,57,60],[48,52,55,60,64],[43,50,55,59,62]; Dm=[50,57,62,65,69]; E=[40,47,52,56,59]
bar=2.44; prog=[]
# (começo, acordes, brilho, volume, desenho)
sec=[(0,[Am,F],.35,.7,1),(2*bar,[C,G],.35,.65,1),(4*bar,[Am,Am,Dm,E,Am],.2,.5,0),(9*bar,[F,E],.2,.45,0),(11*bar,[F,C,G],.55,.8,1),(14*bar,[C,G],.6,.85,1),(16*bar,[Am,F,G,E],.35,.6,0),(20*bar,[F,C],.5,.7,1),(22*bar,[Am,F,G],.5,.75,1),(25*bar,[Am,F],.25,.5,0),(27*bar,[C,G,C],.65,.9,1)]
pad=np.zeros(N)
for t0,ch,br,vol,pat in sec:
    for b,c in enumerate(ch):
        t=t0+b*bar; order=[0,2,3,4,3,2,3,1] if pat else [0,None,2,None,4,None,3,None]
        for i,o in enumerate(order):
            if o is None: continue
            tt=t+i*bar/8+rng.normal(0,.006)
            if tt>71.5: continue
            put(pluck(c[o],br=br),max(0,tt),vol*(.5 if i else .72)*(.9+.2*rng.random())*.3,(-.35 if i%2 else .3))
        n=int((bar+1.2)*SR); tt=np.arange(n)/SR; e=np.clip(tt/1.0,0,1)*np.clip((bar+1.2-tt)/1.2,0,1); x=sum(np.sin(2*np.pi*440*2**((m-69)/12)*tt*(1+d)+m)*.12 for m in c[:4] for d in(-.0012,.0013))*e; i=int(t*SR); j=min(N,i+n); 
        if i<N: pad[i:j]+=x[:j-i]*vol
L+=pad*.055; R+=np.roll(pad,331)*.055
# reverberação simples no violão
ir=rng.normal(0,1,(2,int(1.7*SR)))*np.exp(-np.arange(int(1.7*SR))/SR*3.6); ir=np.array([lp(q,3200) for q in ir]); ir/=np.sqrt((ir**2).sum(1))[:,None]
def conv(x,h):
    n=1<<int(np.ceil(np.log2(len(x)+len(h)))); return np.fft.irfft(np.fft.rfft(x,n)*np.fft.rfft(h,n),n)[:len(x)]
L,R=L+.32*conv(L,ir[0]),R+.32*conv(R,ir[1]); mus=np.array([L,R])
# ---------- ambiência e efeitos
L=np.zeros(N); R=np.zeros(N); T=np.arange(N)/SR
def env(*p): return np.interp(T,[a for a,_ in p],[b for _,b in p])
fogo=env((0,.3),(2.5,.7),(5.1,1),(8.8,.8),(11,.9),(16.3,.9),(18.7,.5),(21.5,.15),(22.6,0),(34.8,0),(35.4,.25),(37.8,.9),(39,.5),(45,.5),(45.3,.9),(60.3,.6),(60.6,0),(65.2,0),(65.8,.8),(71,.8),(73,0))
br=bp(rng.normal(0,1,N),120,900); L+=br*fogo*.024; R+=np.roll(br,900)*fogo*.024
for _ in range(620):
    t=rng.uniform(0,72.5); k=fogo[int(t*SR)]
    if rng.random()>k: continue
    n=int(rng.uniform(.002,.012)*SR); put(bp(rng.normal(0,1,n+400),900,7000)[:n]*np.exp(-np.linspace(0,6,n)),t,.11*rng.random()**2+.016,rng.uniform(-.6,.6))
mar=env((0,.6),(5,.5),(5.3,0),(22.5,0),(23,.8),(27.6,.7),(35,.55),(39,.4),(39.2,0),(46.8,0),(47.4,.5),(60.2,.45),(60.5,0),(73,0)); w=lp(bp(rng.normal(0,1,N),90,1500),1100); sw=.55+.45*np.sin(2*np.pi*T/5.1-1); L+=w*mar*sw*.055; R+=np.roll(w,2200)*mar*(.55+.45*np.sin(2*np.pi*T/5.1-1.7))*.055
gri=env((0,0),(9,0),(9.6,1),(20.6,.8),(22.4,.3),(22.8,0),(60.4,0),(61,.7),(65,.4),(66,0),(73,0)); c=np.sin(2*np.pi*4300*T)*(np.sin(2*np.pi*31*T)>.2)*(np.sin(2*np.pi*1.15*T)>.35); c=lp(c,6000); L+=c*gri*.010; R+=np.roll(c,14000)*gri*.008
def hit(t,g=.3,f=68):
    n=int(.7*SR); q=np.arange(n)/SR; put((np.sin(2*np.pi*(f*q+18*(1-np.exp(-q*22))/22*1.5))*np.exp(-q*6.5)+.25*lp(rng.normal(0,1,n),500)*np.exp(-q*28)),t,g)
def bell(t,m=76,g=.07,pan=0):
    n=int(2.2*SR); q=np.arange(n)/SR; f=440*2**((m-69)/12); put(sum(a*np.sin(2*np.pi*f*h*q)*np.exp(-q*d) for h,a,d in[(1,1,2.2),(2.01,.4,3.6),(3.9,.15,7)])*np.clip(q/.004,0,1),t,g,pan)
def woo(t,d=.5,g=.09):
    n=int(d*SR); q=np.linspace(0,1,n); x=rng.normal(0,1,n); put(bp(x,300,3800)*np.sin(np.pi*q**1.5)**2,t-d*.55,g*.55)
SFX='../../skill-build/baiano-cristao-reel/assets/template/public/sfx/'
pop=ff(SFX+'pop-bubble.wav'); pop/=np.abs(pop).max()
[hit(t,.24) for t in(1.0,16.4,17.96,18.7)]; hit(20.0,.3,55); hit(45.2,.3,60); hit(47.0,.26,72); hit(30.2,.2)
[woo(t) for t in(5.05,8.8,22.7,27.6,39.05,42.1,46.95,49.35,60.5,67.05)]; woo(33.75,.8,.12)
[bell(t,m,.075,p) for t,m,p in((53.98,72,-.3),(54.7,76,0),(55.35,79,.3),(30.2,84,0),(65.5,79,0),(69.9,84,0),(2.6,76,0),(42.7,79,-.2),(43.0,84,.2))]
[put(pop,t,.12) for t in(3.36,3.95,36.25,37.05,37.2,57.0,57.3,57.6,57.9)]
n=int(1.5*SR); q=np.arange(n)/SR; put((lp(rng.normal(0,1,n),2600)*np.exp(-q*4)*1.6+bp(rng.normal(0,1,n),1500,8000)*np.exp(-((q-.35)/.25)**2)*.35)*np.clip(q/.01,0,1),34.22,.3)
fx=np.array([L,R])
# ---------- mistura: a voz abre espaço
e=np.abs(V); e=lp(e,6); e=np.clip(e/np.percentile(e,85),0,1); duck=1-.42*e
def rms(x): return np.sqrt((x**2).mean())
V*=.13/rms(V[np.abs(V)>.01]); mus*=.052/rms(mus); fade=np.clip((D-T)/1.6,0,1)*np.clip(T/.05,0,1)
lift=env((0,1),(69.3,1),(70.2,1.25),(73,1.25)); out=(V+mus*duck*lift+fx*(.55+.45*duck)*.95)*fade
out/=np.abs(out).max()/.85
with wave.open('bruto.wav','wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((out.T*32767).astype('<i2').tobytes())
def seg(x,a,b): return 20*np.log10(rms(x[...,int(a*SR):int(b*SR)])+1e-9)
for a,b in((0,5),(9,16),(23,27),(35,38),(45,49),(60.6,66),(70,72)): print(a,b,'voz %.1f  musica %.1f  efeitos %.1f'%(seg(V,a,b),seg(mus*duck*lift,a,b),seg(fx,a,b)))

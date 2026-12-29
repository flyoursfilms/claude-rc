# Passo 3: matas, água, praças, rotas das corridas, prédios grandes, rampas e placas. Grava ../jogo-mundo-aberto/teixeira-dados.js
import json,math,os,pickle,heapq,collections as C,base64,time
import numpy as np,shapely
from shapely import wkb,STRtree
from shapely.geometry import LineString,Point,box,Polygon
LON,LAT=-39.7419,-17.5353;KX=111320*math.cos(math.radians(17.54));KZ=110700;OX,OZ=250,650;H=4608
RO,keep,S=pickle.load(open('ro.pkl','rb'));E=np.load('dem.npy');Z=np.load('bld.npz')
tr=lambda g:shapely.transform(g,lambda a:np.column_stack([(a[:,0]-LON)*KX-OX,-(a[:,1]-LAT)*KZ-OZ]))
gj=lambda o:tr(wkb.loads(bytes.fromhex(o['geometry'])));nm=lambda o:(o.get('names') or {}).get('primary') or ''
al=Z['alive'];c,f,w,d,ty,big,A,names=[Z[k][al] for k in('c','f','w','d','ty','big','A','names')]
bb=box(-H,-H,H,H)
def elev(x,z):
  u=(x+H)/32;v=(z+H)/32;i=min(287,int(u));j=min(287,int(v));a=u-i;b=v-j;return (E[j,i]*(1-a)+E[j,i+1]*a)*(1-b)+(E[j+1,i]*(1-a)+E[j+1,i+1]*a)*b
# ---- rasters 32 m
M=288;U=np.zeros((M,M));gi=np.clip(((c+H)/32).astype(int),0,M-1);np.add.at(U,(gi[:,1],gi[:,0]),np.minimum(A,400));U/=1024
K=np.array([.25,.5,.25])
def bl(A):
  for ax in(0,1):A=np.apply_along_axis(lambda v:np.convolve(np.pad(v,1,'edge'),K,'valid'),ax,A)
  return A
U=np.clip(bl(bl(U))*6,0,1)
F=[gj(o) for o in json.load(open('cover.json')) if o['subtype']=='forest'];F=[g for g in F if g.intersects(bb)]
g=np.linspace(-H+16,H-16,M);X,Y=np.meshgrid(g,g);Fo=np.zeros((M,M),bool)
for q in F:Fo|=shapely.contains_xy(q,X,Y)
Wd=np.clip(bl(Fo.astype(float)),0,1);print('mata',round(Fo.mean(),3),'urbano',round((U>.3).mean(),3))
ras=(np.round(U*15).astype(np.uint8)<<4)|np.round(Wd*15).astype(np.uint8)
# ---- agua
wa=[];lk=[]
for o in json.load(open('water.json')):
  q=gj(o).intersection(bb)
  if q.is_empty:continue
  for p in getattr(q,'geoms',[q]):
    if p.geom_type=='LineString' and p.length>40:
      if o['class']=='river' or p.length>40:wa.append([22 if o['class']=='river' else 4,[round(v) for xy in p.simplify(1.5).coords for v in xy]])
    elif p.geom_type=='Polygon' and p.area>250:lk.append([round(v) for xy in p.simplify(2).exterior.coords[:-1] for v in xy])
print('agua',len(wa),sum(len(a[1])//2 for a in wa),'lagos',len(lk),[len(q) for q in lk][:30])
# ---- pracas
pk=[]
for o in json.load(open('land.json')):
  k={'park':0,'pitch':1,'stadium':2,'cemetery':3}.get(o['class']);q=gj(o)
  if k is None or q.geom_type!='Polygon' or not bb.contains(q) or q.area<250:continue
  pk.append([k,nm(o),[round(v) for xy in q.simplify(1).exterior.coords[:-1] for v in xy]])
print('pracas',len(pk))
# ---- rotas
PR={'trunk':.75,'primary':.7,'secondary':.75,'tertiary':.85}
def graph(dirt=1,avoid=()):
  g=C.defaultdict(list)
  for s in S:
    k=PR.get(s['c'],1.6)*(dirt if s['d'] else 1)*(1.5 if s['c'] in('service','unknown','track') else 1)
    for a,b in zip(s['p'],s['p'][1:]):
      l=math.dist(a,b)*k;g[a].append((b,l));
      if not s['ow']:g[b].append((a,l))
  return g
def sp(g,a,b,ban,pv0=None):
  # busca por trecho (de onde vem, onde esta): custo da curva exato e meia-volta proibida
  st=(pv0,a);D={st:0};F={};Hq=[(0,0,st)];c=0;E=None
  while Hq:
    dd,_,u0=heapq.heappop(Hq)
    if dd>D[u0]:continue
    pv,n=u0
    if n in b and u0!=st:E=u0;break
    for m,l in g[n]:
      if m==pv:continue
      if pv:
        u=(n[0]-pv[0],n[1]-pv[1]);v=(m[0]-n[0],m[1]-n[1]);co=(u[0]*v[0]+u[1]*v[1])/(math.hypot(*u)*math.hypot(*v))
        if co<-.5:continue
        if co<-.2:l+=600
        elif co<.5:l+=25
      if (n,m) in ban:l+=150
      k=(n,m)
      if dd+l<D.get(k,1e18):D[k]=dd+l;F[k]=u0;c+=1;heapq.heappush(Hq,(dd+l,c,k))
  P=[E[1]];k=E
  while k!=st:k=F[k];P.append(k[1])
  return P[::-1],E[0]
def route(wp,loop,dirt=1,name=None,giro=0,folga=0):
  g=graph(dirt);N=[n for n in g if g[n]]
  if name:N2=[p for s in S if name in s['n'] for p in s['p'] if g[p]]
  w=[]
  for x,z in wp:
    L=N2 if name else N;c=min(L,key=lambda p:(p[0]-x+0)**2+(p[1]-z)**2);w.append((c,{p for p in L if math.dist(p,c)<folga} if folga else {c}))
  if loop:w.append(w[0])
  pv=None;at0=w[0][0]
  # circuito: repete a volta ate sair e chegar na largada pelo mesmo lado (emenda sem dobra)
  for lap in range(5 if loop else 1):
    P=[];ban=set();p0=pv;a0=a=at0
    for _,b in w[1:]:
      q,pv=sp(g,a,b,ban,pv);a=q[-1];ban|=set(zip(q,q[1:]))|set(zip(q[1:],q));P+=q if not P else q[1:]
    at0=a
    if pv==p0 and a==a0:break
  if loop:assert pv==p0 and a==a0,'emenda'
  l=LineString(P);n=int(l.length/2);X=np.array([l.interpolate(i/n,normalized=True).coords[0] for i in range(n if loop else n+1)])
  k=np.exp(-.5*(np.arange(-12,13)/2.6)**2);k/=k.sum();pad=np.pad(X,((12,12),(0,0)),'wrap' if loop else 'edge');Y=np.column_stack([np.convolve(pad[:,i],k,'valid') for i in(0,1)])
  if giro:
    # larga no meio da reta mais longa
    t=np.roll(Y,-3,0)-np.roll(Y,3,0);a=np.arctan2(t[:,1],t[:,0]);m=len(Y);best=(0,0);i=0
    while i<m:
      j=i
      while j<i+m and abs(np.angle(np.exp(1j*(a[j%m]-a[i]))))<.12:j+=1
      if j-i>best[0]:best=(j-i,i)
      i=max(i+5,j)
    Y=np.roll(Y,-((best[1]+int(best[0]*.35))%m),0);print('  reta da largada',best[0]*2,'m')
  if loop:Y=np.vstack([Y,Y[:1]])
  l=LineString(Y);n=round(l.length/6);Q=np.array([l.interpolate(i/n,normalized=True).coords[0] for i in range(n if loop else n+1)])
  t=np.roll(Q,-2,0)-np.roll(Q,2,0);a=np.arctan2(t[:,1],t[:,0]);kk=np.abs(np.angle(np.exp(1j*(np.roll(a,-2)-np.roll(a,2)))))/24
  if not loop:kk[:4]=kk[-4:]=0
  return Q,round(l.length),round(1/kk.max(),1)
c0=lambda *p:[(x-OX,z-OZ) for x,z in p]
RT=[('tf1',c0((-32,520),(470,393),(330,-330),(-350,-230)),1,1,None),('tf2',c0((3400,-1100),(-3380,-1150)),0,3,'Getúlio Vargas'),('tf3',c0((4100,-3600),(500,4900)),0,3,'BR-101'),
('tf4',c0((40,700),(800,1650),(1700,2400),(600,2500),(-240,2000),(-150,1420)),1,2,None),('tf5',c0((-3840,2240),(-4110,-1380)),0,.3,'Anel Viário'),
('tf6',c0((-700,-1200),(940,-1000),(2200,100),(1700,1400),(0,700),(-1000,-100)),1,3,None),('tf7',c0((2300,700),(1300,1700),(40,700),(-1000,-150),(-2500,-800)),0,3,None)]
rts=[]
for i,wp,lo,di,na in RT:
  def vv(Q,lo):
    n=len(Q);return sum(any((lo or j+d<n) and math.dist(Q[j],Q[(j+d)%n])<d*6*.35 for d in range(4,15)) for j in range(n))
  op=[]
  for fo in((0,25,40,60,80,110,140) if i in('tf4','tf6','tf7') else (0,)):
    try:q=route(wp,lo,di,na,i in('tf4','tf6'),fo)
    except (AssertionError,TypeError):continue
    op.append((vv(q[0],lo),-q[2],fo,q))
    if len(wp)>4:print('   ',i,'folga',fo,'vaivem',op[-1][0],'raio',q[2],'comp',q[1])
  Q,l,r=min(op,key=lambda o:o[:3])[3];rts.append([i,lo,[int(round(v*10)) for p in Q for v in p]]);print(i,'comp',l,'raio min',r,'subida',round(max(elev(*p) for p in Q)-min(elev(*p) for p in Q)))
# ---- grandes e marcos
rec=[Point(*p) for p in c];LM=[]
def bld(x,z,R=95,mn=250):
  m=np.nonzero((np.hypot(c[:,0]-x,c[:,1]-z)<R)&(A>mn))[0]
  return int(m[np.argmax(A[m]/(20+np.hypot(c[m,0]-x,c[m,1]-z)))]) if len(m) else None
N={n:i for i,n in enumerate(names) if n};bigs={}
def lm(n,sign,xz=None,key=None,kind='p',h=9,s=1):
  k=N.get(key) if key else (bld(xz[0]-OX,xz[1]-OZ) if kind!='x' else None)
  if k is not None:bigs[k]=(kind,h,sign);x,z=c[k]
  else:x,z=xz[0]-OX,xz[1]-OZ
  LM.append([n,round(float(x)),round(float(z)),s]);print(n,k,round(float(x)),round(float(z)),'' if k is None else (round(w[k]),round(d[k])))
lm('Catedral de São Pedro','',key='Catedral de São Pedro',kind='c',h=15);lm('Praça da Bíblia','',(-21,233),kind='x');lm('Prefeitura','PREFEITURA MUNICIPAL',key='Prefeitura Municipal de Teixeira de Freitas',h=9)
lm('Mercado Municipal','MERCADO MUNICIPAL',key='Mercado Municipal de Teixeira de Freitas',kind='g',h=9);lm('Teixeira Mall','TEIXEIRA MALL',key='Shopping Teixeira Mall',kind='s',h=13);lm('Shopping PátioMix','PÁTIOMIX',key='Shopping Pátio Mix',kind='s',h=14)
lm('Atacadão','ATACADÃO',(1527,2584),kind='s',h=11,s=0);lm('Mix Mateus','MIX MATEUS',key='Mix Mateus',kind='s',h=11,s=0);lm('Hospital Municipal','HOSPITAL MUNICIPAL',key='Hospital Municipal de Teixeira de Freitas',h=8);lm('Hospital Costa das Baleias','HOSPITAL COSTA DAS BALEIAS',(1208,1551),h=13)
lm('Estádio Tomatão','',(1506,36),kind='x');lm('Rodoviária','RODOVIÁRIA',(2414,1002),kind='g',h=8);lm('Terminal Urbano','TERMINAL URBANO',(-76,180),kind='g',h=6,s=0);lm('UNEB','UNEB',(-183,2202),h=8);lm('UFSB','UFSB',(1865,-61),h=9)
lm('Faculdade Pitágoras','FACULDADE PITÁGORAS',(1832,1703),h=11,s=0);lm('IF Baiano','IF BAIANO',(1209,4228),h=8);lm('Parque de Exposições','',(2381,-483),kind='x');lm('Parque da Biquinha','',(145,-1098),kind='x',s=0);lm('Praça Castro Alves','',(-294,-85),kind='x',s=0);lm('Praça da República','',(-869,1108),kind='x',s=0);lm('Câmara Municipal','CÂMARA MUNICIPAL',(-253,366),h=8,s=0);lm('Polícia Rodoviária','PRF',key='Polícia Rodoviária Federal',h=6,s=0);lm('Hospital Sobrasa','HOSPITAL SOBRASA',key='Hospital Sobrasa',h=12,s=0)
for k in N:
  if N[k] not in bigs and any(t in k for t in('Igreja Cat','Paróquia','Igreja de São')):bigs[N[k]]=('c',8,'')
  elif N[k] not in bigs and 'GBarbosa' in k:bigs[N[k]]=('s',9,'GBARBOSA')
for k in np.nonzero(big)[0]:bigs.setdefault(int(k),('g',9,''))
# libera a planta da catedral vizinha
bg=[[round(float(v),3 if i==2 else 1) for i,v in enumerate((*c[k],math.atan2(*f[k]),w[k],d[k],b[1]))]+[b[0],b[2]] for k,b in bigs.items()]
nb=np.ones(len(c),bool);nb[list(bigs)]=False
# remove casas dentro das pracas/campos e dos grandes
PG=STRtree([Polygon(np.array(p[2]).reshape(-1,2)).buffer(0) for p in pk if p[0]!=3]);q=PG.query(shapely.points(c),predicate='within');nb[q[0]]=False;print('em pracas',len(set(q[0].tolist())))
# nada encosta na faixa das corridas
from shapely.affinity import rotate,translate
from shapely.geometry import box as SB
for rt in rts:
  L=LineString(np.array(rt[2]).reshape(-1,2)/10);ii=STRtree(shapely.points(c)).query(L,predicate='dwithin',distance=60)
  for j in ii.tolist():
    if not nb[j]:continue
    s_,c_=f[j];B=Polygon([(c[j,0]+u*c_+v*s_,c[j,1]-u*s_+v*c_) for u,v in((-w[j]/2,-d[j]/2),(w[j]/2,-d[j]/2),(w[j]/2,d[j]/2),(-w[j]/2,d[j]/2))])
    if B.distance(L)<4.3:nb[j]=False;print('casa na pista',rt[0],np.round(c[j]).tolist(),round(B.distance(L),1))
c,f,w,d,ty=[a[nb] for a in(c,f,w,d,ty)]
o=np.lexsort((((c[:,0]+H)//128),((c[:,1]+H)//128)));c,f,w,d,ty=[a[o] for a in(c,f,w,d,ty)]
bx=np.zeros(len(c),dtype=[('x','<i2'),('z','<i2'),('w','u1'),('d','u1'),('a','u1'),('t','u1')])
bx['x']=np.round(c[:,0]*7);bx['z']=np.round(c[:,1]*7);bx['w']=np.clip(np.round(w*4),8,255);bx['d']=np.clip(np.round(d*4),8,255);bx['a']=np.round(np.arctan2(f[:,0],f[:,1])/(2*math.pi)*256).astype(int)%256;bx['t']=ty
# ---- rampas e placas
bt=STRtree(shapely.points(c));sl=STRtree([LineString(r['p']) for r in RO]);wl=STRtree([LineString(np.array(a[1]).reshape(-1,2)) for a in wa]);rng=np.random.default_rng(3);rp=[]
for _ in range(60000):
  if len(rp)==4:break
  x,z=rng.uniform(-3400,3600),rng.uniform(-2300,3300);h=rng.uniform(0,6.28);fx,fz=math.sin(h),math.cos(h)
  if any(math.hypot(x-r[0],z-r[1])<1500 for r in rp):continue
  Lc=LineString([(x-fx*100,z-fz*100),(x+fx*125,z+fz*125)])
  if len(bt.query(Lc,predicate='dwithin',distance=17)) or len(sl.query(Lc,predicate='dwithin',distance=15)) or len(wl.query(Lc,predicate='dwithin',distance=22)):continue
  if not len(sl.query(Point(x,z),predicate='dwithin',distance=170)):continue
  es=[elev(x+fx*t,z+fz*t) for t in range(-100,126,15)]
  if max(es)-min(es)>5 or max(Wd[int((z+fz*t+H)/32),int((x+fx*t+H)/32)] for t in range(-100,126,15))>.2:continue
  rp.append([round(x),round(z),round(h,2)])
print('rampas',rp)
bd=[];ps=[]
for r in RO:
  if r['d'] or r['c'] not in('primary','secondary','tertiary','residential','trunk'):continue
  l=LineString(r['p'])
  for s in np.arange(20,l.length-20,90):
    p,q=l.interpolate(s),l.interpolate(s+1);tx,tz=q.x-p.x,q.y-p.y;o=r['w']/2+1.9;ps.append((p.x-tz*o,p.y+tx*o,math.atan2(tx,tz),r['c']))
ps=[p for p in ps if abs(p[0])<3800 and abs(p[1])<3900];xy=np.array([p[:2] for p in ps]);ok=np.array([p[3]!='residential' for p in ps]);okb=np.array([len(bt.query(Point(p[0],p[1]),predicate='dwithin',distance=9))==0 and len(sl.query(Point(p[0],p[1]),predicate='dwithin',distance=3.5))==0 or False for p in ps]);xy=xy[ok&okb];ps=[p for p,a in zip(ps,ok&okb) if a]
D=np.hypot(*(xy-[-270,-400]).T);
for _ in range(24):
  k=int(np.argmax(D*(1/(1+np.hypot(*(xy-[0,300]).T)/2500))));bd.append([round(ps[k][0],1),round(ps[k][1],1),round(ps[k][2],2)]);D=np.minimum(D,np.hypot(*(xy-xy[k]).T))
print('placas',len(ps),bd[:4])
# ---- bairros
bn=[]
for o in json.load(open('div.json')):
  x,z=gj(o).coords[0];n=nm(o)
  if o['subtype']=='macrohood' and abs(x)<H and abs(z)<H and not any(math.hypot(x-b[1],z-b[2])<30 for b in bn):bn.append([n,round(x),round(z)])
fix={'Vila Caraipe':'Vila Caraípe','Jardim Caraipe':'Jardim Caraípe','Estancia Biquine':'Estância Biquine','Teixerinha':'Teixeirinha'}
for b in bn:b[0]=fix.get(b[0],b[0])
tw=[[round(v) for v in gj(o).centroid.coords[0]] for o in json.load(open('infra.json')) if o['class'] in('mobile_phone_tower','communication_tower')];tw=[t for t in tw if max(map(abs,t))<H-50]
# ---- grava
nl=sorted({r['n'] for r in RO});ni={n:i for i,n in enumerate(nl)};cl=['trunk','primary','secondary','tertiary','residential','unclassified','living_street','service','unknown','track']
ro=[[ni[r['n']],cl.index(r['c'])+16*r['d']+32*r['ow'],round(r['w']*10),len(r['p'])] for r in RO];pt=np.array([v for r in RO for p in r['p'] for v in p]);pt=np.round(pt*7).astype('<i2')
e=E-E.min()+6;eh=np.round(e*100).astype('<i2')
b6=lambda a:base64.b64encode(a.tobytes()).decode()
J=dict(nomes=nl,ruas=ro,agua=wa,lagos=lk,pracas=pk,rotas=rts,grandes=bg,marcos=LM,rampas=rp,placas=bd,bairros=bn,torres=tw)
out='/* Teixeira de Freitas (BA). Gerado a partir de dados abertos: ruas, praças e água © colaboradores do OpenStreetMap, via Overture Maps (ODbL);\n   construções do Overture Maps (OpenStreetMap, Microsoft e Google Open Buildings); relevo Terrain Tiles (Mapzen/AWS, SRTM). */\nconst TFD='+json.dumps(J,ensure_ascii=False,separators=(',',':'))+';\nTFD.pt="'+b6(pt)+'";\nTFD.alt="'+b6(eh)+'";\nTFD.ras="'+b6(ras)+'";\nTFD.casas="'+b6(bx)+'";\n'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../jogo-mundo-aberto/teixeira-dados.js'),'w').write(out);print('KB',len(out.encode())//1024,'casas',len(bx),'json',len(json.dumps(J))//1024,'alt max',e.max(),'junto do centro',elev(-270,-400)-E.min()+6)

/* Rota Livre: carroceria em superfície curva (seções ao longo do carro), lanternas, rodas, peças visuais, pintura e montagem. */
/* curva suave que não ultrapassa os pontos (Hermite monotônica); lin=1 deixa facetado */
const curve=(P,lin)=>{const n=P.length,d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]);for(let i=0;i<n;i++)m[i]=i===0?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
  return u=>{if(u<=P[0][0])return P[0][1];if(u>=P[n-1][0])return P[n-1][1];let i=0;while(u>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],t=(u-P[i][0])/h;if(lin)return mix(P[i][1],P[i+1][1],t);const a=t*t,b=a*t;return(2*b-3*a+1)*P[i][1]+(b-2*a+t)*h*m[i]+(3*a-2*b)*P[i+1][1]+(b-a)*h*m[i+1]}};
/* silhuetas: top = capô/ombro/traseira, cab = cabine (posição 0 frente a 1 traseira; altura em fração do total) */
const SIL={
 mid:{top:[[0,.35],[.03,.44],[.12,.55],[.26,.655],[.4,.72],[.62,.765],[.8,.785],[.95,.77],[1,.7]],cab:[[.262,0],[.44,.965],[.5,1],[.575,.975],[.73,.86],[.92,0]],a:.205,b:.19,wr:.35,gc:.11,tp:.36,cw:.775,bf:.045,br:.075,rg:.76,qt:.62,cf:.2,cr:.09,waist:.05},
 gt:{top:[[0,.44],[.025,.53],[.12,.61],[.36,.7],[.6,.725],[.84,.745],[.96,.735],[1,.66]],cab:[[.34,0],[.49,.965],[.56,1],[.66,.97],[.8,.84],[.95,0]],a:.19,b:.2,wr:.35,gc:.12,tp:.27,cw:.82,bf:.035,br:.06,rg:.9,qt:.8,cf:.17,cr:.1,waist:.045},
 p911:{top:[[0,.37],[.025,.46],[.11,.56],[.27,.665],[.5,.695],[.78,.71],[.93,.67],[1,.56]],cab:[[.25,0],[.42,.96],[.49,1],[.58,.98],[.75,.83],[.95,0]],a:.205,b:.255,wr:.355,gc:.12,tp:.27,cw:.8,bf:.085,br:.07,rg:.74,qt:.76,cf:.17,cr:.14,waist:.05},
 gsed:{top:[[0,.42],[.025,.5],[.11,.6],[.29,.675],[.6,.7],[.84,.715],[.96,.69],[1,.6]],cab:[[.27,0],[.43,.96],[.52,1],[.66,.97],[.8,.86],[.95,0]],a:.18,b:.2,wr:.36,gc:.13,tp:.25,cw:.83,bf:.035,br:.05,rg:.9,qt:.84,cf:.16,cr:.1,waist:.035,four:1},
 lux:{top:[[0,.5],[.018,.6],[.1,.655],[.3,.695],[.6,.705],[.85,.705],[.98,.69],[1,.61]],cab:[[.285,0],[.42,.96],[.53,1],[.68,.965],[.76,.84],[.865,0]],a:.165,b:.2,wr:.37,gc:.16,tp:.21,cw:.86,bf:.02,br:.025,rg:1,qt:.8,cf:.13,cr:.1,waist:.015,four:1},
 luxc:{top:[[0,.5],[.018,.6],[.1,.655],[.33,.695],[.6,.705],[.82,.71],[.97,.68],[1,.6]],cab:[[.32,0],[.46,.96],[.55,1],[.66,.965],[.78,.82],[.93,0]],a:.165,b:.205,wr:.375,gc:.15,tp:.22,cw:.85,bf:.025,br:.04,rg:.88,qt:.76,cf:.14,cr:.11,waist:.02},
 road:{top:[[0,.52],[.018,.62],[.1,.675],[.32,.715],[.6,.73],[.82,.735],[.97,.69],[1,.6]],cab:[[.31,0],[.45,.97],[.47,1],[.6,.9],[.7,.5],[.76,0]],a:.165,b:.205,wr:.375,gc:.14,tp:.22,cw:.85,bf:.025,br:.045,rg:1,qt:1,cf:.14,cr:.12,waist:.02,open:1},
 lsuv:{top:[[0,.44],[.015,.55],[.08,.6],[.265,.635],[.6,.645],[.9,.645],[.98,.63],[1,.52]],cab:[[.245,0],[.37,.955],[.5,1],[.8,.975],[.93,.87],[.985,0]],a:.175,b:.19,wr:.41,gc:.24,tp:.17,cw:.88,bf:.015,br:.02,rg:1,qt:.92,cf:.1,cr:.07,waist:.01,four:1},
 stock:{top:[[0,.4],[.02,.5],[.12,.6],[.3,.68],[.6,.7],[.85,.715],[.97,.71],[1,.6]],cab:[[.275,0],[.42,.96],[.52,1],[.66,.97],[.76,.83],[.88,0]],a:.19,b:.2,wr:.35,gc:.08,tp:.25,cw:.83,bf:.06,br:.06,rg:1,qt:.82,cf:.12,cr:.08,waist:.03,four:1},
 stks:{top:[[0,.42],[.02,.53],[.1,.61],[.27,.67],[.6,.685],[.9,.69],[.98,.67],[1,.55]],cab:[[.25,0],[.4,.955],[.52,1],[.78,.965],[.9,.82],[.975,0]],a:.19,b:.19,wr:.36,gc:.09,tp:.22,cw:.84,bf:.06,br:.06,rg:1,qt:.88,cf:.11,cr:.07,waist:.02,four:1},
 hatch:{top:[[0,.44],[.02,.545],[.1,.615],[.25,.655],[.6,.67],[.9,.675],[.985,.66],[1,.55]],cab:[[.215,0],[.4,.955],[.53,1],[.8,.96],[.91,.8],[.985,0]],a:.195,b:.175,wr:.315,gc:.17,tp:.22,cw:.86,bf:.02,br:.025,rg:1,qt:.88,cf:.13,cr:.08,waist:.015,four:1},
 suv:{top:[[0,.45],[.02,.55],[.09,.61],[.25,.645],[.6,.655],[.9,.66],[.985,.645],[1,.53]],cab:[[.225,0],[.385,.955],[.52,1],[.82,.97],[.925,.82],[.985,0]],a:.19,b:.18,wr:.35,gc:.22,tp:.19,cw:.87,bf:.02,br:.025,rg:1,qt:.9,cf:.12,cr:.075,waist:.012,four:1},
 coupe:{top:[[0,.44],[.02,.54],[.09,.61],[.25,.65],[.6,.67],[.88,.69],[.98,.675],[1,.56]],cab:[[.225,0],[.385,.955],[.5,1],[.68,.965],[.83,.8],[.965,0]],a:.19,b:.185,wr:.35,gc:.21,tp:.2,cw:.87,bf:.02,br:.025,rg:.97,qt:.86,cf:.12,cr:.08,waist:.012,four:1},
 sedan:{top:[[0,.44],[.02,.55],[.1,.62],[.25,.665],[.6,.68],[.88,.695],[.98,.68],[1,.58]],cab:[[.225,0],[.4,.955],[.52,1],[.7,.96],[.79,.8],[.885,0]],a:.185,b:.195,wr:.32,gc:.165,tp:.22,cw:.86,bf:.02,br:.025,rg:1,qt:.82,cf:.13,cr:.09,waist:.015,four:1}};
const i30=m=>m.i<30;
function loft(m){
  const s=SIL[m.body],{L,W,H,o}=m,f=L/2,r=-L/2,A=!!o.ang,sh=(o.xf?-.035:0)+(o.xr?.03:0),U=z=>(f-z)/L,Z=u=>f-u*L;
  const top=curve(s.top.map(p=>[p[0],p[1]*H]),A),za=f-L*s.a,zb=r+L*s.b,wr=s.wr,gc=s.gc,R=wr+.05,bow=.1;
  const hw=u=>W/2*(1-s.cf*Math.max(0,(.16-u)/.16)**2.1-s.cr*Math.max(0,(u-.9)/.1)**2.1-s.waist*Math.exp(-(((u-.5)/.13)**2)));
  const arch=z=>{const d=Math.min(Math.abs(z-za),Math.abs(z-zb));return d<R-1e-4?wr+Math.sqrt(R*R-d*d):gc};
  const drop=.1*H,sy=(z,u)=>{const t=top(u),b=t-drop,g=(c,F)=>{const n=Math.max(F,wr+R+.035-(top(U(c))-drop));return n*Math.exp(-(((z-c)/(R*1.15))**2))};return Math.max(b+g(za,s.bf)+g(zb,s.br),gc+.14)};
  // seção da lataria: da saia ao centro do capô
  const SI=A?[0,.13,.45,.72,1]:[0,.1,.24,.42,.6,.8,1],TX=A?[.9,.62,.3,0]:[.975,.92,.83,.7,.54,.36,.18,0],nS=SI.length,nP=nS+TX.length,sc=o.sc!==2&&(m.body==='mid'||m.gr==='low'&&m.body!=='p911')&&m.body==='mid';
  const sx=t=>A?[.955,.985,1,.985,.945][SI.indexOf(t)]:.955+.045*Math.sin(Math.min(1,t/.55)*Math.PI/2)-.05*Math.max(0,(t-.55)/.45)**2;
  const sect=z=>{const u=U(z),w=hw(u),b=arch(z),y1=Math.max(sy(z,u),b+.03),t=top(u),P=[];
    for(const k of SI){let x=w*sx(k),y=mix(b,y1,k);if(sc){const q=(z-(zb+R+.3))/.24;x-=.085*Math.exp(-q*q*q*q)*Math.exp(-((((y-gc)/H-.36)/.17)**4))}P.push([x,y])}
    const x1=w*sx(1);for(const k of TX){const e=(1-k**(A?1.7:2.7))**(1/(A?1.7:2.7));P.push([x1*k,mix(y1,Math.max(t,b+.05),e)])}return P};
  // estações: base regular mais as bordas das caixas de roda
  const st=[];const n0=A?26:44;for(let i=0;i<=n0;i++){const u=i/n0,z=mix(f-bow,r+bow*.7,A?u:u-.06*Math.sin(u*TAU)/TAU*2);if(Math.min(Math.abs(z-za),Math.abs(z-zb))>R+.03)st.push([z,0])}
  for(const c of[za,zb])for(let k=0;k<=14;k++){const d=-Math.cos(k/14*Math.PI)*R;if(k===0||k===14)st.push([c+d*1.0002,k?1:2]);st.push([c+d*.9998,0])}
  st.sort((a,b)=>b[0]-a[0]);const S=st.map(([z])=>({z,p:sect(z)})),tri=[],cls=[];
  const REF=new THREE.Vector3(),a1=new THREE.Vector3(),a2=new THREE.Vector3(),a3=new THREE.Vector3();
  const T3=(a,b,c,k,down)=>{a1.set(...b).sub(a2.set(...a));a3.set(...c).sub(a2);a1.cross(a3);if(a1.lengthSq()<1e-12)return;REF.set((a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3-H*.42,0);const zc=(a[2]+b[2]+c[2])/3;REF.z=zc-clamp(zc,-L*.4,L*.4);const ok=down?a1.y<0||Math.abs(a1.y)<1e-9&&a1.dot(REF)<0:a1.dot(REF)>=0;ok?tri.push(a,b,c):tri.push(a,c,b);cls.push(k)};
  const Q=(a,b,c,d,k,dn)=>{T3(a,b,c,k,dn);T3(a,c,d,k,dn)};
  const tiltF=y=>-.13*clamp((y-gc)/(top(0)-gc),0,1)**2+(y<gc+.08?-.03:0),tiltR=y=>.07*clamp((y-gc-.2)/(top(1)-gc-.2),0,1)**2+.09*clamp((gc+.25-y)/.25,0,1);
  S[0].tl=tiltF;S.at(-1).tl=tiltR;const V=(e,j,q)=>[q*e.p[j][0],e.p[j][1],e.z+(e.tl?e.tl(e.p[j][1]):0)];
  const zd1=f-L*(s.cab[0][0]+sh+.03),sk=m.body==='lsuv'||m.body==='suv'||m.body==='coupe'||/stock|stks/.test(m.body)||m.body==='mid'||m.body==='p911';
  for(const q of[1,-1])for(let i=0;i<S.length-1;i++){const e=S[i],g=S[i+1],mz=(e.z+g.z)/2;for(let j=0;j<nP-1;j++){let k=0;if(j===0&&sk||j===1&&(m.body==='suv'||m.body==='coupe'))k=2;if((m.body==='suv'||m.body==='coupe')&&j<4&&arch(mz)>gc+.02&&j<1)k=2;if(sc&&j>0&&j<nS-1){const y=(e.p[j][1]+e.p[j+1][1])/2;if(Math.abs(mz-(zb+R+.26))<.17&&Math.abs((y-gc)/H-.36)<.13)k=2}
      if(m.body==='mid'&&j>=nP-3&&U(mz)>.985)k=2;Q(V(e,j,q),V(g,j,q),V(g,j+1,q),V(e,j+1,q),k)}
    const a=V(e,0,q),b=V(g,0,q);Q(a,b,[q*.0,b[1],b[2]],[q*.0,a[1],a[2]],2,1)}
  // tampas da frente e da traseira, abauladas
  for(const[e,sg,bo]of[[S[0],1,bow],[S.at(-1),-1,bow*.7]])for(const q of[1,-1])for(let j=0;j<nP-2;j++){const C=(jj,k)=>{const[x,y,z]=V(e,jj,1),X=x*(1-k/6);return[q*X,y,z+sg*bo*(1-(X/x)**2)*(x/e.p[0][0])**2]};for(let k=0;k<6;k++)if(e.p[j+1][0]>.02)Q(C(j,k),C(j+1,k),C(j+1,k+1),C(j,k+1),j===0?2:0)}
  // cabine
  const cp=s.cab.map(p=>[p[0]+sh,p[1]]),hf=curve(cp,A),u0=cp[0][0],uw=cp[1][0],u3=cp[3][0],ue=cp.at(-1)[0],wb=W/2*s.cw,N=A?20:34,base=u=>top(u)-drop*.75,cs=[];
  const Y=[0,.09,.32,.58,.79],X2=[.7,.52,.34,.16,0],pw=A?2.7:3.5;
  for(let i=0;i<=N;i++){const u=mix(u0,ue,i/N),b=base(u),h=Math.max(.001,hf(u)*(H-b)),z=Z(u),e=(u-mix(uw,u3,.5))/(ue-u0),w=wb*(1-(e<0?.55:.75)*Math.abs(e)**2.6)*(s.open?1:1),P=[];
    for(const y of Y)P.push([(1-y**pw)**(1/pw),y]);for(const x of X2)P.push([x,(1-x**pw)**(1/pw)]);cs.push({u,z,h,p:P.map(([x,y])=>[w*x*(1-s.tp*y*h/(H-b)),b+y*h])})}
  const cT=[],mid=mix(uw,u3,s.four?.62:.72),ug=mix(u0,ue,s.rg),uq=mix(u0,ue,s.qt),bt0=tri.length;
  for(const q of[1,-1])for(let i=0;i<N;i++){const e=cs[i],g=cs[i+1],u=(e.u+g.u)/2;if(s.open&&u>uw+.02)continue;for(let j=0;j<9;j++){let k=1;
      if(u<uw){if(j>=4)k=3;else if(j>0&&j<3&&u>u0+.05)k=3;else if(j>=2)k=o.br?2:1}
      else if(u<u3){if(j>0&&j<4)k=3;else if(o.br&&j>=4)k=2}
      else if(j>=5){k=u<ug?3:1;if(m.body==='mid'&&u<mix(u3,ue,.8)&&u>mix(u3,ue,.25)&&i%2)k=2;if(m.body==='mid'&&u>=ug)k=u<ue-.03?2:1}
      else if(j>0&&j<4&&u<uq)k=3;else if(o.br&&j>=4)k=2;
      if(k===3&&j<4&&Math.abs(u-mid)<(ue-u0)/N*.6)k=2;if(s.open&&k!==3)k=2;
      const v=(c,jj)=>[q*c.p[jj][0],c.p[jj][1],c.z];Q(v(e,j),v(g,j),v(g,j+1),v(e,j+1),k)}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(tri.flat(),3));
  // normais suaves: a lataria e a cabine são calculadas em separado
  const cut=bt0/3,part=(a,b,deg)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(G.attributes.position.array.slice(a*9,b*9),3));return crease(g,deg)};
  const PB=part(0,cut,A?24:52),PC=part(cut,cls.length,A?30:60),take=(k)=>{const p=[],n=[];for(const[g,o0]of[[PB,0],[PC,cut]]){const a=g.attributes.position.array,b=g.attributes.normal.array;for(let i=0;i<a.length/9;i++)if(cls[i+o0]===k)for(let c=0;c<9;c++){p.push(a[i*9+c]);n.push(b[i*9+c])}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));return g};
  const D='#131417',K=[[take(2),D],[Box(W*.6,.34,L*.8),'#08080a',M4(0,gc+.2,0)]],yb=base(mix(u0,ue,.5))+.06;
  // superfície na frente e atrás: acha o z da pele para cada ponto do desenho
  const skin=(x,y,sg)=>{const E=S;const inn=i=>{const p=E[i].p;x=Math.abs(x);let yt=-1,xm=0;for(let j=0;j<nP-1;j++){const[a,b]=p[j],[c,d]=p[j+1];if(y>=Math.min(b,d)&&y<=Math.max(b,d))xm=Math.max(xm,mix(a,c,(y-b)/((d-b)||1)));if(j>=nS-1&&x<=a&&x>=c)yt=Math.max(yt,mix(b,d,(a-x)/((a-c)||1)))}return x<=Math.max(xm,0)+1e-6&&(yt<0||y<=yt)};const n=E.length;let i=sg>0?0:n-1;if(inn(i)){const e=E[i],w=e.p[0][0];return e.z+e.tl(y)+sg*(sg>0?bow:bow*.7)*(1-Math.min(1,x/w)**2)}for(let k=0;k<n*.45;k++,i+=sg){if(inn(i)){const c=E[i],p=E[i-sg]||c,M=(z)=>{const q=sect(z),h=Math.abs(x);let ok=false;for(let j=0;j<nP-1;j++){const[a,b]=q[j],[cc,d]=q[j+1];if(j>=nS-1&&h<=a&&h>=cc)ok=y<=mix(b,d,(a-h)/((a-cc)||1))}if(h>q[nS-1][0])ok=h<=Math.max(...q.slice(0,nS).map(v=>v[0]))&&y<=q[nS-1][1];return ok};let a=p.z,b=c.z;for(let t=0;t<9;t++){const z=(a+b)/2;M(z)?b=z:a=z}return b}}return sg*L*.4};
  const decal=(y0,y1,sg)=>{const nx=28,ny=14,g=new THREE.PlaneGeometry(W*.95,y1-y0,nx,ny),P=g.attributes.position,zt=sg*(L/2-L*.17);for(let i=0;i<P.count;i++){const x=P.getX(i)*sg,y=P.getY(i)+(y0+y1)/2;let z=skin(x,y,sg);z=sg>0?Math.max(z,zt):Math.min(z,zt);P.setXYZ(i,x,y+.006,z+sg*.012)}
    // descarta triângulos esticados demais
    const I=g.index.array,k=[];for(let i=0;i<I.length;i+=3){const z=[0,1,2].map(q=>P.getZ(I[i+q]));if(Math.max(...z)-Math.min(...z)<.26)k.push(I[i],I[i+1],I[i+2])}g.setIndex(k);g.computeVertexNormals();return g};
  const fy=[gc+.05,top(.1)-drop*.2],ry=[gc+.12,Math.max(top(1),top(.97)-.03)+.0];
  // retrovisores, para-choque, escapes, interior aberto
  const zm=Z(uw-.075),ym=base(uw-.075)+.1;for(const q of[1,-1]){K.push([new THREE.SphereGeometry(1,10,7),m.o.br?D:'#1a1b1f',M4(q*(wb+.13),ym+.06,zm,0,0,0,.115,.06,.075)],[Box(.13,.02,.045),D,M4(q*(wb+.02),ym+.02,zm)])}
  const ex=/strip/.test(m.lamp)&&/^(Porsche T|Lotus|Rimac|Mercedes-Maybach E|Rolls-Royce S)/.test(m.name)?0:i30(m)?0:1;
  if(m.body==='mid'||m.body==='gt'||m.body==='p911'||m.body==='stock'||m.body==='stks')for(let i=-3;i<=3;i++)K.push([Box(.015,.13,.3),D,M4(i*W*.1,gc+.05,r+.16,.28)]);
  if(ex)for(const q of[1,-1])for(const e of/lux|lsuv|road/.test(m.body)?[0]:[0,.11])K.push([Cyl(.05,.05,.12,14).rotateX(Math.PI/2),'#8b8f96',M4(q*(W*(m.body==='mid'?.13:.28)+e),gc+(m.body==='mid'?.3:.16),r+.05)],[Cyl(.038,.038,.125,12).rotateX(Math.PI/2),'#050506',M4(q*(W*(m.body==='mid'?.13:.28)+e),gc+(m.body==='mid'?.3:.16),r+.047)]);
  if(m.body==='suv')for(const q of[1,-1]){const x=wb*(1-s.tp)*.86;K.push([Box(.03,.03,L*.34),D,M4(q*x,H+.012,Z(mix(uw,u3,.55)))])}
  if(/hatch|suv/.test(m.body))K.push([Box(wb*1.25,.03,.16),D,M4(0,H-.045,Z(u3+.035),-.1)]);
  if(s.open){const zc=Z(.56),yy=top(.56);K.push([Box(W*.68,.05,L*.27),'#1a1512',M4(0,yy+.005,zc)]);for(const q of[1,-1])for(const e of m.name.includes('Bacalar')?[0]:[0,-.8])K.push([Box(.5,.42,.16),'#c9b79c',M4(q*.4,yy+.14,zc+.1+e,-.2)],[Box(.28,.15,.12),'#c9b79c',M4(q*.4,yy+.38,zc+.04+e,-.2)]);K.push([new THREE.TorusGeometry(.17,.018,6,18),D,M4(.4,yy+.14,zc+.62,-.4)],[Box(W*.68,.1,.2),'#2a211b',M4(0,yy+.03,zc+.8)])}
  if(m.gr==='rr')K.push([new THREE.ConeGeometry(.018,.1,6),'#dfe3e8',M4(0,top(.03)+.06,Z(.03))]);
  const wide=/mid|gt|p911|stock|stks/.test(m.body)?.3:.25;
  return{body:take(0),cab:take(1),glass:take(3),trim:merge(K),rear:decal(...ry,-1),front:decal(...fy,1),fy,ry,wr,za,zb,wx:W/2-wide/2-.02,ww:wide,yb,r,f,gc,tz:Z(.955),ty:Math.max(top(.955),base(ue-.02)),cowl:Z(u0),door:[Z(u0+.045),Z(mid+(s.four?-.02:.06))],door2:s.four?Z(uq+.02):0,hy:top(u0-.12),hz:Z(u0-.12),ex:gc+.16}}

/* desenho das lanternas, faróis e grades dos importados */
function decals2(m){const G=carGeo(m),N=512,h=256,W=m.W*.95,X=256,kx=N/W,LM='#ea1420',LB='#ff6a55',DK='#0c0d10',WL='#f4f8ff',o=m.o;
  const paint=(y0,y1,fn)=>{const f=(g,lit)=>{const ky=h/(y1-y0);g.save();g.translate(X,h+y0*ky);g.scale(kx,-ky);fn(g,lit);g.restore()},op={an:8},a=canvasTex(N,h,g=>f(g,false),op),b=canvasTex(N,h,g=>{g.fillStyle='#000';g.fillRect(0,0,N,h);f(g,true)},op);return[a,b]};
  // desenha em metros, com a origem no chão e no centro do carro
  const T=g=>({mir:f=>{f(1);f(-1)},P:(c,a)=>{g.fillStyle=c;g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()},R:(c,x,y,w,t,r=.01)=>{g.fillStyle=c;g.beginPath();g.roundRect(x-w/2,y-t/2,w,t,Math.min(r,w/2,t/2));g.fill()},C:(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()},O:(c,x,y,r,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,7);g.stroke()},L:(c,w,a)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()},E:(c,x,y,a,b)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()},
    txt:(s,x,y,z,c)=>{g.save();g.translate(x,y);g.scale(z/40,-z/40);g.fillStyle=c;g.font='700 40px "Saira Condensed","Arial Narrow",sans-serif';g.textAlign='center';if(c!=='#15161d'){g.strokeStyle='#15161dd0';g.lineWidth=5;g.lineJoin='round';g.strokeText(s,0,14)}g.fillText(s,0,14);g.restore()}});
  const e=m.W/2,plate=(d,y)=>{d.R('#f6f7f9',0,y,.4,.13,.01);d.R('#1f4fa8',0,y+.05,.4,.03,.005);d.txt('ORL4A26',0,y-.015,.085,'#15161d')};
  const rear=paint(G.ry[0],G.ry[1],(g,lit)=>{const d=T(g),[a,b]=G.ry,y=b-.13,low=/mid/.test(m.body),x=e*.7;
    if(!lit){if(low||/gt|p911|stock|stks/.test(m.body)){d.R(DK,0,mix(a,b,low?.42:.24),m.W*(low?.78:.8),(b-a)*(low?.42:.3),.05);g.strokeStyle='#2b2d33';g.lineWidth=.008;for(let i=0;i<5;i++){g.beginPath();g.moveTo(-m.W*.36,mix(a,b,.26+i*.075));g.lineTo(m.W*.36,mix(a,b,.26+i*.075));if(low)g.stroke()}}else d.R('#0006',0,a+.12,m.W*.8,.012)}
    switch(m.lamp){
     case'r1':d.mir(q=>{if(!lit)d.C(DK,q*x,y,.105);d.O(LM,q*x,y,.075,.035);if(!lit)d.C('#5a0a10',q*x,y,.045)});break;
     case'r2':d.mir(q=>{for(const k of[.52,.79]){if(!lit)d.C(DK,q*e*k,y,.092);d.O(LM,q*e*k,y,.062,.032);if(!lit)d.C('#7a0d15',q*e*k,y,.036)}});break;
     case'slat':d.mir(q=>d.R(LM,q*e*.62,y,.5,.13,.01));if(!lit)for(let i=-3;i<4;i++)d.R(DK,0,y+i*.03,m.W*.92,.014,.002);break;
     case'y':d.mir(q=>{if(!lit)d.P(DK,[[q*.32,y+.05],[q*e*.95,y+.09],[q*e*.92,y-.1],[q*.42,y-.08]]);for(const k of[0,.22])d.L(LM,.022,[[q*(.42+k),y+.03],[q*(.54+k),y-.01],[q*(.68+k),y+.05]]),d.L(LM,.022,[[q*(.54+k),y-.01],[q*(.56+k),y-.06]])});break;
     case'hex':d.mir(q=>{for(const k of[.55,.8]){const c=q*e*k,z=Array.from({length:7},(_,i)=>[c+Math.cos(i/6*TAU)*.09,y+Math.sin(i/6*TAU)*.075]);if(!lit)d.P(DK,z);d.L(LM,.024,z)}});break;
     case'rect':d.mir(q=>{if(!lit)d.R(DK,q*x,y,.46,.13);d.R(LM,q*(x+.1),y,.2,.1);d.R(lit?'#a33':'#e8871a',q*(x-.1),y,.16,.1)});break;
     case'arc':d.mir(q=>{if(!lit)d.P(DK,[[q*.3,y+.02],[q*e*.96,y+.1],[q*e*.94,y-.14],[q*.5,y-.08]]);d.L(LM,.022,[[q*.36,y+.03],[q*e*.72,y+.065],[q*e*.91,y+.045],[q*e*.92,y-.09]])});break;
     case'strip':if(!lit)d.R(DK,0,y,m.W*.93,.075,.03);d.R(LM,0,y+.006,m.W*.9,.022,.01);d.mir(q=>d.R(LB,q*e*.76,y+.004,.3,.036,.012));break;
     case'x':d.mir(q=>{d.L(LM,.026,[[q*e*.5,y+.1],[q*e*.92,y-.16]]);d.L(LM,.026,[[q*e*.92,y+.1],[q*e*.5,y-.16]])});break;
     case'cee':d.mir(q=>{d.L(DK,.09,[[q*e*.5,y+.05],[q*e*.88,y+.06],[q*e*.9,y-.1]]);d.L(LM,.034,[[q*e*.5,y+.05],[q*e*.88,y+.06],[q*e*.9,y-.1]])});break;
     case'tall':d.mir(q=>{const t=m.body==='lsuv'?.34:.26;if(!lit)d.R(DK,q*e*.85,y-.1,.16,t+.04,.03);d.R(LM,q*e*.85,y-.1,.11,t,.02);if(!lit)d.R('#ffd9cc',q*e*.85,y-.1,.09,.04)});break;
     case'oval':d.mir(q=>{if(!lit)d.E(DK,q*e*.74,y-.03,.2,.1);g.strokeStyle=LM;g.lineWidth=.045;g.beginPath();g.ellipse(q*e*.74,y-.03,.155,.063,0,0,7);g.stroke()});break;
     case'quad':d.mir(q=>{for(const k of[.52,.78]){const c=q*e*k;if(!lit)d.P(DK,[[c-.12,y+.06],[c+.12,y+.06],[c+.1,y-.07],[c-.1,y-.07]]);d.L(LM,.024,[[c-.08,y+.03],[c+.08,y+.03],[c+.06,y-.04],[c-.06,y-.04],[c-.08,y+.03]])}});break;
     case'duo':d.mir(q=>{if(!lit)d.P(DK,[[q*e*.97,y+.07],[q*e*.45,y+.04],[q*e*.5,y-.08],[q*e*.97,y-.11]]);d.P(LM,[[q*e*.94,y+.045],[q*e*.72,y+.035],[q*e*.72,y-.07],[q*e*.94,y-.085]]);d.P(LB,[[q*e*.69,y+.03],[q*e*.5,y+.02],[q*e*.54,y-.055],[q*e*.69,y-.065]])});break;
     case'bar':if(!lit)d.R(DK,0,y,m.W*.92,.1,.02);d.R(LM,0,y,m.W*.6,.02);d.mir(q=>d.P(LM,[[q*e*.94,y+.04],[q*e*.62,y+.035],[q*e*.66,y-.035],[q*e*.94,y-.04]]));break;
     default:d.mir(q=>{if(!lit)d.P(DK,[[q*e*.97,y+.055],[q*e*.42,y+.03],[q*e*.5,y-.05],[q*e*.97,y-.075]]);d.L(LM,.03,[[q*e*.93,y+.02],[q*e*.5,y+.004],[q*e*.56,y-.03],[q*e*.8,y-.035]])})}
    if(!lit){plate(d,low?mix(a,b,.5):/lux|lsuv|road|gsed/.test(m.body)?mix(a,b,.5):mix(a,b,.3));const ty=low||/p911/.test(m.body)?y-.0:y-.0,w=m.tag.length;if(!/strip|bar|slat/.test(m.lamp))d.txt(m.tag,0,ty-.02,Math.min(.085,.75/w),'#dfe3e8');else d.txt(m.tag,0,ty-.085,Math.min(.075,.8/w),'#dfe3e8')}});
  const front=paint(G.fy[0],G.fy[1],(g,lit)=>{const d=T(g),[a,b]=G.fy,low=/mid|p911/.test(m.body),y=b-(low?.11:.15),gy=low?a+.12:mix(a,b,.52),bars=(x,yy,w,t,n,v,c='#8b929b')=>{g.strokeStyle=c;g.lineWidth=.011;for(let i=0;i<n;i++){g.beginPath();if(v){const q=x-w/2+(i+.5)*w/n;g.moveTo(q,yy-t/2);g.lineTo(q,yy+t/2)}else{const q=yy-t/2+(i+.5)*t/n;g.moveTo(x-w/2,q);g.lineTo(x+w/2,q)}g.stroke()}};
    if(!lit)switch(m.gr){
     case'low':d.mir(q=>d.P(DK,[[q*.22,a+.03],[q*e*.88,a+.05],[q*e*.9,a+.2],[q*.34,a+.15]]));d.R(DK,0,a+.05,.8,.06);d.mir(q=>bars(q*e*.6,a+.115,.42,.1,3,0,'#2c2e35'));break;
     case'horse':d.mir(q=>d.P(DK,[[q*.26,a+.03],[q*e*.9,a+.05],[q*e*.9,a+.19],[q*.36,a+.17]]));g.fillStyle='#d5dae0';g.beginPath();g.ellipse(0,a+.17,.2,.17,0,0,7);g.fill();g.fillStyle=DK;g.beginPath();g.ellipse(0,a+.165,.178,.148,0,0,7);g.fill();bars(0,a+.16,.25,.2,5,0,'#3a3d44');break;
     case'rr':d.R('#e3e7ec',0,gy+.02,.7,b-a-.28,.02);d.R(DK,0,gy+.01,.64,b-a-.36,.01);bars(0,gy+.01,.62,b-a-.36,14,1,'#e3e7ec');d.R(DK,0,a+.08,m.W*.72,.08,.02);break;
     case'bent':d.R('#d9dee4',0,gy+.03,.84,.36,.1);d.R(DK,0,gy+.03,.8,.32,.09);bars(0,gy+.03,.76,.26,16,1,'#5d636c');d.mir(q=>d.R(DK,q*e*.72,a+.1,.36,.13,.04));break;
     case'kid':case'kid2':{const t=m.gr==='kid'?.34:.19;d.mir(q=>{d.R('#c9ced4',q*.2,gy+.04,.34,t+.03,.07);d.R(DK,q*.2,gy+.04,.31,t,.06);bars(q*.2,gy+.04,.28,t*.9,6,1,'#4b4f57')});d.R(DK,0,a+.09,m.W*.74,.12,.04);break}
     case'aud':d.P('#b9bfc6',[[-.5,gy+.17],[.5,gy+.17],[.56,gy],[.42,a+.05],[-.42,a+.05],[-.56,gy]]);d.P(DK,[[-.47,gy+.15],[.47,gy+.15],[.53,gy],[.4,a+.07],[-.4,a+.07],[-.53,gy]]);bars(0,gy+.03,.9,.24,6,0,'#4b4f57');d.mir(q=>d.R(DK,q*e*.8,a+.13,.26,.16,.03));break;
     case'merc':d.R(DK,0,gy,.88,Math.min(.32,b-a-.2),.12);bars(0,gy,.8,Math.min(.26,b-a-.26),13,1,'#cfd5db');d.C('#dfe3e8',0,gy,.07);d.O(DK,0,gy,.05,.012);d.mir(q=>d.R(DK,q*e*.76,a+.09,.3,.13,.03));break;
     case'merc1':d.R(DK,0,gy+.02,.95,.2,.06);bars(0,gy+.02,.9,.02,1,0,'#cfd5db');d.C('#dfe3e8',0,gy+.02,.085);d.O(DK,0,gy+.02,.06,.014);d.mir(q=>d.R(DK,q*e*.74,a+.09,.32,.12,.03));break;
     case'may':d.R('#dfe3e8',0,gy+.03,.84,.34,.06);d.R(DK,0,gy+.03,.8,.3,.05);bars(0,gy+.03,.78,.29,18,1,'#dfe3e8');d.R(DK,0,a+.08,m.W*.74,.09,.03);break;
     case'oval':d.E('#c9ced4',0,gy,.46,.145);d.E(DK,0,gy,.44,.125);bars(0,gy,.66,.18,9,1,'#4b4f57');d.L('#dfe3e8',.016,[[0,gy-.09],[0,gy+.09]]);d.L('#dfe3e8',.014,[[-.05,gy+.07],[-.04,gy],[.04,gy],[.05,gy+.07]]);d.mir(q=>d.R(DK,q*e*.76,a+.09,.28,.12,.04));break;
     case'astn':d.P('#c9ced4',[[-.36,gy+.17],[.36,gy+.17],[.4,gy+.05],[.62,gy-.02],[.56,a+.06],[-.56,a+.06],[-.62,gy-.02],[-.4,gy+.05]]);d.P(DK,[[-.34,gy+.155],[.34,gy+.155],[.38,gy+.04],[.59,gy-.03],[.53,a+.075],[-.53,a+.075],[-.59,gy-.03],[-.38,gy+.04]]);bars(0,gy-.02,1,.22,5,0,'#6b7079');break;
     case'lex':d.P('#b9bfc6',[[-.44,b-.1],[.44,b-.1],[.24,gy+.02],[.56,a+.05],[-.56,a+.05],[-.24,gy+.02]]);d.P(DK,[[-.41,b-.115],[.41,b-.115],[.21,gy+.02],[.52,a+.065],[-.52,a+.065],[-.21,gy+.02]]);bars(0,mix(a,b,.42),.5,b-a-.22,9,0,'#4b4f57');break;
     case'gen':d.P('#c9ced4',[[-.44,gy+.17],[.44,gy+.17],[.42,gy-.04],[0,a+.06],[-.42,gy-.04]]);d.P(DK,[[-.42,gy+.155],[.42,gy+.155],[.4,gy-.03],[0,a+.08],[-.4,gy-.03]]);bars(0,gy+.05,.74,.18,6,0,'#4b4f57');break;
     default:d.R(DK,0,gy,.9,.17,.05);bars(0,gy,.84,.14,4,0);d.R(DK,0,a+.08,m.W*.78,.11,.04)}
    if(!lit)plate(d,low?a+.035+.0:a+.13);
    d.mir(q=>{switch(m.front){
     case'pop':if(!lit){g.strokeStyle='#0008';g.lineWidth=.008;g.strokeRect(q*e*.66-.17,b-.12,.34,.1)}d.R(lit?WL:'#d8892a',q*e*.72,a+.16+.07,.3,.045);break;
     case'round':if(!lit)d.C(DK,q*e*.74,y,.12);d.O(WL,q*e*.74,y,.085,.022);d.C(WL,q*e*.74,y,.045);break;
     case'bug':if(!lit){d.E('#1b1d22',q*e*.72,y,.125,.12)}for(const[i,j]of[[-.045,.035],[.045,.035],[-.045,-.04],[.045,-.04]])d.C(WL,q*e*.72+i,y+j,.026);break;
     case'twin':if(!lit){d.C(DK,q*e*.58,y,.1);d.C(DK,q*e*.84,y-.02,.075)}d.O(WL,q*e*.58,y,.076,.02);d.C(WL,q*e*.58,y,.04);d.O(WL,q*e*.84,y-.02,.054,.016);d.C(WL,q*e*.84,y-.02,.025);break;
     case'four':if(!lit)d.R(DK,q*e*.72,y,.42,.09,.03);for(let i=0;i<4;i++)d.R(WL,q*e*.72+(i-1.5)*.095,y,.062,.05,.012);break;
     case'vert':if(!lit)d.P(DK,[[q*e*.94,b],[q*e*.72,b-.02],[q*e*.56,y-.1],[q*e*.86,y-.1]]);for(let i=0;i<4;i++)d.C(WL,q*e*(.7+i*.055),y-.06+i*.035,.026);d.L(WL,.014,[[q*e*.58,y-.09],[q*e*.86,y-.09]]);break;
     case'y':if(!lit)d.P(DK,[[q*e*.96,y+.09],[q*e*.45,y-.02],[q*e*.55,y-.1],[q*e*.95,y-.06]]);d.L(WL,.02,[[q*e*.52,y-.035],[q*e*.72,y-.005],[q*e*.92,y+.055]]);d.L(WL,.02,[[q*e*.72,y-.005],[q*e*.84,y-.055]]);break;
     case'rect':if(!lit)d.R(DK,q*e*.78,y,.34,.14,.03);d.R(WL,q*e*.78,y+.05,.32,.018);d.R(WL,q*e*.7,y-.015,.1,.06);d.R(WL,q*e*.86,y-.015,.1,.06);break;
     case'split':d.R(WL,q*e*.76,y+.05,.4,.022);if(!lit)d.R(DK,q*e*.78,y-.1,.3,.12,.03);d.R(WL,q*e*.72,y-.1,.09,.06);d.R(WL,q*e*.86,y-.1,.09,.06);break;
     case'black':if(!lit)d.R(DK,q*e*.5,y,e*1.02,.12,.01);d.R(WL,q*e*.74,y,.3,.02);break;
     default:if(!lit)d.P(DK,[[q*e*.97,y+.07],[q*e*.47,y-.01],[q*e*.54,y-.07],[q*e*.96,y-.045]]);d.L(WL,.016,[[q*e*.52,y-.035],[q*e*.92,y+.042]]);d.R(WL,q*e*.83,y-.012,.09,.04);d.R(WL,q*e*.68,y-.034,.07,.03)}});
    });return{rear,front}}

/* ---------- Rodas: 8 desenhos ---------- */
const RIMS=['5 raios','10 raios','Y duplo','Malha','Turbina','Aero','Clássica','Disco cheio'],WG={};
function wheelGeo(d,cr,wr,ww){const k=[d,cr,wr,ww].join();if(WG[k])return WG[k];const w=[],rr=wr*.72,Y='#101013',sd=ww/2;
  const pr=[[rr*.98,-sd],[wr*.93,-sd],[wr,-sd+.035],[wr,sd-.035],[wr*.93,sd],[rr*.98,sd]].map(p=>new THREE.Vector2(...p));w.push([new THREE.LatheGeometry(pr,34).rotateZ(-Math.PI/2),Y]);
  w.push([new THREE.CylinderGeometry(rr*.97,rr*.97,ww*.98,28,1,true).rotateZ(Math.PI/2),'#26282d'],[Cyl(rr*.96,rr*.96,.02,28).rotateZ(Math.PI/2),'#0a0a0c',M4(0,0,0)]);
  for(const s of[1,-1]){const x=s*(sd-.03);w.push([new THREE.TorusGeometry(rr*.97,.016,6,34).rotateY(Math.PI/2),cr,M4(s*(sd-.008),0,0)],[Cyl(rr*.74,rr*.74,.014,26).rotateZ(Math.PI/2),'#6b6f76',M4(s*.045,0,0)],[Cyl(.055,.06,.05,14).rotateZ(Math.PI/2),d===6?'#d8dce2':cr,M4(x-s*.012,0,0)]);
    const sp=(a,l,h,t,tw=0,off=.5)=>w.push([Box(t,l,h),cr,M4(x-s*.012,0,0,a).multiply(M4(0,l*off+rr*.08,0,tw,0,s*.0))]),A=n=>i=>i/n*TAU;
    if(d===0)for(let i=0;i<5;i++)sp(A(5)(i),rr*.88,.085,.032);else if(d===1)for(let i=0;i<10;i++)sp(A(10)(i),rr*.88,.03,.03);
    else if(d===2)for(let i=0;i<5;i++)for(const q of[-1,1])sp(A(5)(i)+q*.16,rr*.88,.034,.03,-q*.12);
    else if(d===3)for(let i=0;i<10;i++)for(const q of[-1,1])sp(A(10)(i),rr*.88,.022,.024,q*.34);
    else if(d===4)for(let i=0;i<14;i++)sp(A(14)(i),rr*.88,.04,.02,.3);
    else if(d===5){w.push([new THREE.RingGeometry(rr*.34,rr*.97,36).rotateY(s*Math.PI/2),cr,M4(x,0,0)]);for(let i=0;i<5;i++)w.push([Box(.012,rr*.42,.05),'#0c0c0f',M4(x+s*.002,0,0,A(5)(i)).multiply(M4(0,rr*.68,0,.4))])}
    else if(d===6){for(let i=0;i<5;i++)sp(A(5)(i),rr*.86,.15,.04);for(let i=0;i<5;i++)w.push([Cyl(.045,.045,.05,12).rotateZ(Math.PI/2),'#0c0c0f',M4(x+s*.004,0,0,A(5)(i)+TAU/10).multiply(M4(0,rr*.6,0))])}
    else{w.push([new THREE.CircleGeometry(rr*.96,36).rotateY(s*Math.PI/2),cr,M4(x,0,0)],[new THREE.TorusGeometry(rr*.62,.012,5,34).rotateY(Math.PI/2),'#55585f',M4(x+s*.002,0,0)]);for(let i=0;i<24;i++)w.push([Box(.006,rr*.22,.012),'#55585f',M4(x+s*.002,0,0,A(24)(i)).multiply(M4(0,rr*.8,0))])}}
  return WG[k]=merge(w)}
const calG={};const calGeo=(c,wr)=>calG[c+wr]=calG[c+wr]||merge([1,-1].map(s=>[Box(.06,.17,.09),c,M4(s*.05,.02,-wr*.5,.15)]));

/* ---------- Kit: aerofólio, splitter, saias, difusor, entrada de ar ---------- */
const WING=['Sem aerofólio','Discreto','Rabo de pato','Médio','GT de pista','Integrado'];
function kitGeo(m,G,t){const K=[],D='#121317',W=m.W,y=G.ty,z=G.tz,w=t.w??0,C='#1a1b20';
  if(w===1)K.push([Box(W*.7,.025,.16),D,M4(0,y+.03,z-.02,-.16)]);
  if(w===2)K.push([Box(W*.8,.05,.3),D,M4(0,y+.05,z-.03,-.38)]);
  if(w===3||w===4){const h=w===4?.36:.2,sp=w===4?W*.96:W*.86,cd=w===4?.34:.25;const fo=new THREE.Shape();fo.moveTo(-cd/2,0);fo.quadraticCurveTo(-cd*.2,-.055,cd/2,.035);fo.quadraticCurveTo(-cd*.1,.0,-cd/2,.012);const a=new THREE.ExtrudeGeometry(fo,{depth:sp,bevelEnabled:false,curveSegments:8}).translate(0,0,-sp/2).rotateY(Math.PI/2);K.push([a,C,M4(0,y+h,z-.06,.06)]);
    for(const q of[1,-1])K.push([Box(.02,.2,cd*1.1),D,M4(q*sp/2,y+h-.02,z-.06)],[Box(.022,h+.06,.12),D,M4(q*W*.26,y+h/2-.02,z+.02,.12)])}
  if(w===5){for(const q of[1,-1])K.push([Box(.05,.3,.4),D,M4(q*W*.42,y+.12,z-.02)]);K.push([Box(W*.88,.04,.32),D,M4(0,y+.27,z-.04,.05)])}
  const gc=G.gc;if(t.sp){const e=t.sp>1?.14:.07;const sp=new THREE.Shape();sp.moveTo(-W*.44,-.32);sp.quadraticCurveTo(-W*.42,.0,-W*.25,.06);sp.quadraticCurveTo(0,.11,W*.25,.06);sp.quadraticCurveTo(W*.42,0,W*.44,-.32);const g=new THREE.ExtrudeGeometry(sp,{depth:.025,bevelEnabled:false}).rotateX(Math.PI/2);K.push([g,D,M4(0,gc-.0,G.f-.1+e)]);if(t.sp>1)for(const q of[1,-1])K.push([Box(.02,.11,.28),D,M4(q*W*.45,gc+.05,G.f-.24)],[Box(.2,.015,.16),D,M4(q*W*.42,gc+.16,G.f-.24,.2,0,q*.1)])}
  if(t.sk)for(const q of[1,-1])K.push([Box(t.sk>1?.13:.07,.05,G.za-G.zb-.86),D,M4(q*(W/2-.02),gc-.005,(G.za+G.zb)/2)]);
  if(t.df){K.push([Box(W*.7,.03,.4),D,M4(0,gc+.0,G.r+.14,.24)]);for(let i=-3;i<=3;i++)K.push([Box(.014,.13,.38),D,M4(i*W*.1,gc+.0,G.r+.13,.2)])}
  if(t.hd&&m.body!=='mid'){const z=(G.hz??G.cowl+.55),yy=G.hy;K.push([Box(.5,.075,.46),D,M4(0,yy+.0,z,.07)],[Box(.42,.04,.05),'#020203',M4(0,yy+.02,z+.22)])}
  if(t.hd&&m.body==='mid')K.push([Box(.34,.13,.55),D,M4(0,m.H+.03,-.32,-.05)],[Box(.28,.08,.04),'#020203',M4(0,m.H+.04,-.04)]);
  return K.length?merge(K):null}

/* ---------- Pintura: acabamento, faixas, linhas das portas, número ---------- */
const FIN=[['Brilhante',.32,.18,1,.03],['Metálica',.3,.62,1,.05],['Perolada',.26,.42,1,.03],['Acetinada',.5,.35,.25,.45],['Fosca',.86,.05,0,.9],['Cromada',.06,1,1,.02]];
const LIV=['Lisa','Faixa dupla','Faixa central','Faixa lateral','Degradê','Raio','Camuflada','Xadrez','Duas cores'];
const numTex={};const numT=n=>numTex[n]=numTex[n]||canvasTex(128,128,g=>{g.fillStyle='#fff';g.beginPath();g.arc(64,64,60,0,7);g.fill();g.fillStyle='#111';g.font='900 84px "Saira Condensed",Impact,sans-serif';g.textAlign='center';g.fillText(n,64,94)},{an:8});
const noTex=canvasTex(2,2,()=>{});
const hexOf=(p,i)=>typeof p==='string'?p:PAINT[p]?PAINT[p][1]:CARS[i]?.pc||'#c4141f';
function paintMat(m,G){const u={uL:{value:0},uC2:{value:new THREE.Color('#fff')},uFl:{value:0},uPe:{value:0},uD:{value:new THREE.Vector4(G.door[0],G.door[1],G.door2||0,G.cowl)},uDim:{value:new THREE.Vector4(m.W/2,m.H,m.L/2,G.gc)},uN:{value:noTex},uNo:{value:0},uY:{value:G.yb},uIn:{value:new THREE.Vector4()},uH:{value:Array.from({length:6},()=>new THREE.Vector4())}};
  const M=new THREE.MeshPhysicalMaterial({clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.15});M.u=u;
  M.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='varying vec3 vO,vON;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vON=normal;');
   s.fragmentShader='varying vec3 vO,vON;uniform float uL,uFl,uPe,uNo,uY;uniform vec3 uC2;uniform vec4 uD,uDim;uniform sampler2D uN;uniform vec4 uH[6];uniform vec4 uIn;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 n=normalize(vON);float ax=abs(vO.x),sd=smoothstep(.55,.75,abs(n.x)),ed=.004+fwidth(vO.x)+fwidth(vO.z),k=0.,L=floor(uL+.5);
if(L==1.)k=(1.-smoothstep(.1,.1+ed,abs(ax-.17)))*(1.-sd);
else if(L==2.)k=(1.-smoothstep(.27,.27+ed,ax))*(1.-sd);
else if(L==3.)k=sd*(1.-smoothstep(.045,.045+fwidth(vO.y),abs(vO.y-uY+.17+vO.z*.03)))+sd*(1.-smoothstep(.012,.012+fwidth(vO.y),abs(vO.y-uY+.255+vO.z*.03)));
else if(L==4.)k=smoothstep(.55,-.75,vO.z/uDim.z+(vn(vO.xz*30.)-.5)*.12);
else if(L==5.){float z=vO.z/uDim.z,a=vO.y/uDim.y;float b=abs(fract(z*2.2)-.5)*.34;k=smoothstep(.02,.0,abs(a-.44-b+.08)-.055)*step(-.92,z)*step(z,.9)*max(sd,step(.2,ax));}
else if(L==6.){float c=fbm3(vO.xz*2.6+vO.y*2.+3.);k=smoothstep(.5,.51,c);diffuseColor.rgb*=c<.4?.55:1.;}
else if(L==7.){vec2 q=floor(vec2(vO.z*4.5,(sd>.5?vO.y:vO.x)*4.5));k=mod(q.x+q.y,2.)*smoothstep(.1,-.05,vO.z);}
else if(L==8.)k=1.-smoothstep(uY-.02,uY-.02+fwidth(vO.y),vO.y);
diffuseColor.rgb=mix(diffuseColor.rgb,uC2,clamp(k,0.,1.));
if(uNo>.5){float s=sign(vO.x);vec2 q=vec2((vO.z-mix(uD.x,uD.y,.5))*-s,vO.y-mix(uDim.w,uY,.56))/.46+.5;if(sd>.3&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=texture2D(uN,q);diffuseColor.rgb=mix(diffuseColor.rgb,t.rgb,t.a);}}
float w=.0035,f=fwidth(vO.z)+.0015,ln=0.;if(vO.y>uDim.w+.13&&sd>.2){ln=max(ln,1.-smoothstep(w,w+f,abs(vO.z-uD.x+(vO.y-uY)*.12)));ln=max(ln,1.-smoothstep(w,w+f,abs(vO.z-uD.y+(vO.y-uY)*.1)));if(uD.z!=0.)ln=max(ln,1.-smoothstep(w,w+f,abs(vO.z-uD.z)));}
if(sd<.4&&n.y>.5){float hx=uDim.x*.74;if(ax<hx&&vO.z>uD.w-.05)ln=max(ln,1.-smoothstep(w,w+f,abs(vO.z-uD.w+.02)));if(vO.z>uD.w-.02&&vO.z<uDim.z*.93)ln=max(ln,1.-smoothstep(w,w+fwidth(vO.x)+.0015,abs(ax-hx)));}
if(uIn.w>0.&&vO.z>uIn.x&&vO.z<uIn.y&&abs(vO.x)<uIn.z)discard;diffuseColor.rgb*=1.-.8*ln;
for(int i=0;i<6;i++)if(uH[i].w>0.){vec3 d=vO-uH[i].xyz;float e=exp(-dot(d,d)/.2)*min(1.,uH[i].w*7.),s=vn(vec2(dot(vO,vec3(3.,38.,3.)),dot(vO,vec3(5.,4.,6.))));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.2,.21)*(.5+s),smoothstep(.62,.9,s*.7+e*.62)*e);}
if(uFl>0.){vec3 c=floor(vO*340.);float r=h21(c.xy+c.z*7.1);diffuseColor.rgb*=1.+uFl*(r-.45)*.55*smoothstep(9.,2.,length(vViewPosition));}
if(uPe>0.){float fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.6);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.gbr*1.1+.06,fr*uPe);}}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(.82+.36*fbm3(vO.xz*7.+vO.y*3.)),.03,1.);');};
  M.customProgramCacheKey=()=>'paint';return M}
const TINT=[['Original','#0b1218'],['Fumê','#040506'],['Azulado','#0a2748'],['Bronze','#3a2410'],['Espelhado','#8a939c']];
const glassMs=TINT.map(([,c],i)=>new THREE.MeshStandardMaterial({color:c,roughness:i===4?.02:.06,metalness:i===4?1:.55,envMapIntensity:1.5,side:THREE.DoubleSide})),trimM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,envMapIntensity:.7}),wheelM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.55});
const NEON=[['Sem neon',null],['Rosa','#ff2d78'],['Azul','#2a7dff'],['Verde','#2dff6a'],['Roxo','#9a3dff'],['Laranja','#ff7a1a'],['Branco','#dfe8ff']];
const blob=canvasTex(64,64,g=>{const q=g.createRadialGradient(32,32,4,32,32,31);q.addColorStop(0,'#000c');q.addColorStop(.6,'#0008');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,64,64)}),glowT=canvasTex(64,64,g=>{const q=g.createRadialGradient(32,32,8,32,32,31);q.addColorStop(0,'#fff');q.addColorStop(.55,'#fff9');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64)}),blobM=new THREE.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false,opacity:.6,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-40});
/* visual de fábrica de cada carro */
const lookOf=i=>{const m=CARS[i],o=m.o;return{fi:i>=30?1:0,lv:o.st||(o.two?8:0),c2:o.two?'#c3c8ce':o.st?(m.pc==='#eceded'?'#c4141f':'#f4f4f4'):'#ffffff',no:o.num||0,w:o.w||0,sp:o.w===4||m.body==='stock'||m.body==='stks'?1:0,sk:o.w===4?1:0,df:0,hd:0,rm:o.rm??[0,1,2,1][i%4],rc:i>=30?(/stock|stks/.test(m.body)?'#1b1c20':o.br?'#33363c':'#b9bec5'):['#b9bec5','#b9bec5','#4a4d54'][i%3],cc:/^(Ferrari|Lambo|McL|Porsche|Aston)/.test(m.name)?'#d8a50a':'#a3121a',ti:0,ne:0,ht:0,rz:0,sm:'#ffffff'}};
/* monta um carro; brake/head são materiais próprios para acender */
function makeCar(i,p,t){const m=CARS[i],G=carGeo(m),T2=decals(m),g=new THREE.Group(),b=new THREE.Group();g.add(b);const add=(geo,mat,sh)=>{const o=new THREE.Mesh(geo,mat);o.castShadow=!!sh;b.add(o);return o},pm=paintMat(m,G);
  const parts=[['body',add(G.body,pm,1)],['cab',add(G.cab,pm,1)]],gl=add(G.glass,glassMs[0]);parts.push(['glass',gl],['trim',add(G.trim,trimM)]);
  const dm=(t,e)=>new THREE.MeshStandardMaterial({map:t[0],emissiveMap:t[1],emissive:e,emissiveIntensity:0,transparent:true,depthWrite:false,roughness:.25,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),brake=dm(T2.rear,'#ffffff'),head=dm(T2.front,'#ffffff');parts.push(['rear',add(G.rear,brake)],['front',add(G.front,head)]);
  const W=[];for(const[x,z]of[[1,G.za],[-1,G.za],[1,G.zb],[-1,G.zb]]){const h=new THREE.Group(),w=new THREE.Mesh(undefined,wheelM),c=new THREE.Mesh(undefined,wheelM);w.castShadow=true;h.position.set(x*G.wx,G.wr,z);h.add(w,c);g.add(h);W.push({h,w,c,x,z})}
  const s=new THREE.Mesh(new THREE.PlaneGeometry(m.W*1.22,m.L*1.06).rotateX(-Math.PI/2),blobM);s.position.y=.04;g.add(s);let kit=null,neon=null;
  const C={g,b,W,m,G,brake,head,spin:0,roll:0,pitch:0,i,p,look:null,drop:0,
    paint(k){this.p=k;pm.color.set(hexOf(k,i))},
    inside(v,a,z,w){pm.u.uIn.value.set(a||0,z||0,w||0,v?1:0);for(const[k,o]of parts)if(k==='cab'||k==='glass'||k==='trim')o.visible=!v},
    dress(t={}){const l=this.look={...lookOf(i),...t},f=FIN[l.fi]||FIN[0];pm.roughness=f[1];pm.metalness=f[2];pm.clearcoat=f[3];pm.clearcoatRoughness=f[4];pm.envMapIntensity=l.fi===5?1.5:1.15;pm.u.uFl.value=l.fi===1?1:l.fi===2?.5:0;pm.u.uPe.value=l.fi===2?.55:0;pm.u.uL.value=l.lv;pm.u.uC2.value.set(l.c2);pm.u.uNo.value=l.no?1:0;pm.u.uN.value=l.no?numT(l.no):noTex;gl.material=glassMs[l.ti]||glassMs[0];
      const wr=G.wr,ww=(G.ww||.21)+l.rz*.02,wg=wheelGeo(l.rm,l.rc,wr,ww),cg=calGeo(l.cc,wr);for(const o of W){o.w.geometry=wg;o.c.geometry=cg;o.h.position.x=o.x*(G.wx+l.rz*.01)}
      if(kit){b.remove(kit);kit.geometry.dispose();kit=null}const k=kitGeo(m,G,l);if(k)kit=add(k,trimM,1);
      if(neon){g.remove(neon);neon.geometry.dispose();neon.material.dispose();neon=null}if(l.ne){neon=new THREE.Mesh(new THREE.PlaneGeometry(m.W*1.75,m.L*1.3).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:glowT,color:new THREE.Color(NEON[l.ne][1]).multiplyScalar(1.6),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,polygonOffset:true,polygonOffsetFactor:-11,polygonOffsetUnits:-50}));neon.position.y=.05;g.add(neon)}
      this.drop=l.ht*.012},
    /* amassa a lataria: refaz a malha a partir da original com todos os impactos */
    dent(L){this.dented=L.length>0;L=L.slice(-14);for(const[k,o]of parts){if(o.geometry!==G[k])o.geometry.dispose();if(!L.length){o.geometry=G[k];continue}const g=G[k].clone(),a=g.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i);const x0=x,y0=y,z0=z;for(const d of L){const e=(x0-d.x)**2+(y0-d.y)**2*1.6+(z0-d.z)**2;if(e>1.6)continue;const n=noise(x0*7+d.x*9+40,z0*7+y0*6+40),f=d.a*Math.exp(-e/.3)*(.45+1.1*n);x+=d.dx*f;z+=d.dz*f;y+=(n-.5)*f*.6}a.setXYZ(i,x,y,z)}
      if(k==='body'||k==='cab')crease(g,42);else g.computeVertexNormals();o.geometry=g}
      for(let i=0;i<6;i++){const d=L[L.length-1-i];pm.u.uH.value[i].set(d?.x||0,d?.y||0,d?.z||0,d?.a||0)}},
    wheels(v,st,dt,sp=0){this.spin+=v/G.wr*dt;this.sp2=(this.sp2||0)+sp*dt;const dr=sp?drvOf(m):0;for(let k=0;k<4;k++){W[k].w.rotation.x=this.spin+(sp&&(dr===2||dr===1&&k>1||dr===0&&k<2)?this.sp2:0);if(k<2)W[k].h.rotation.y=-st*.5;W[k].h.rotation.z=(this.cam?.[k>>1]||0)*W[k].x*-.0175}},
    /* detalhe conforme a distância: 0 completo, 1 simples, 2 simples e sem sombra */
    lod(k){if(k===(this.lv||0))return;const a=(this.lv||0)>0;this.lv=k;if(a!==k>0){const Z=k?carLow(i,G):G,l=this.look;for(const[n,o]of parts)o.geometry=Z[n];const w=k?wheelLow(G.wr,(G.ww||.21)+l.rz*.02,l.rc):wheelGeo(l.rm,l.rc,G.wr,(G.ww||.21)+l.rz*.02);for(const o of W){o.w.geometry=w;o.c.visible=!k}}for(const[n,o]of parts)if(n==='body'||n==='cab')o.castShadow=k<2;for(const o of W)o.w.castShadow=k<2;if(kit)kit.castShadow=k<2},
    free(){g.parent?.remove(g);for(const[k,o]of parts)if(o.geometry!==G[k]&&!this.lv)o.geometry.dispose();pm.dispose();brake.dispose();head.dispose();s.geometry.dispose();kit?.geometry.dispose();if(neon){neon.geometry.dispose();neon.material.dispose()}}};
  C.paint(p);C.dress(t);return C}

/* Rota Livre: 30 carros em 3D, gerados por medidas e estilo. Frente = +z. */
/* nome, letreiro, carroceria, comprimento, largura, altura (m), lanterna, farol, [máxima km/h e 0 a 100 s aproximados, para equilibrar o jogo] */
const CARS=[
 ['Fiat Strada','STRADA','pick',4.47,1.73,1.59,'vert','duo',175,11],['Volkswagen Polo','POLO','hatch',4.07,1.75,1.47,'duo','slim',192,10],['Volkswagen T-Cross','T-CROSS','suv',4.22,1.76,1.57,'bar','duo',190,10.4],
 ['Volkswagen Tera','TERA','suv',4.15,1.78,1.51,'black','slim',184,11.2],['BYD Dolphin Mini','BYD','hatch',3.78,1.71,1.58,'bar','slim',150,13],['Chevrolet Onix','ONIX','hatch',4.16,1.73,1.47,'duo','duo',187,10.1],
 ['Hyundai HB20','HB20','hatch',4.01,1.72,1.46,'zbar','slim',190,10.4],['Renault Kwid','KWID','suv',3.73,1.58,1.48,'cee','split',156,13.2],['Volkswagen Saveiro','SAVEIRO','pick',4.49,1.71,1.5,'vert','duo',172,11.3],
 ['Fiat Mobi','MOBI','hatch',3.6,1.63,1.5,'side','duo',154,13.8],['Toyota Yaris Cross','YARIS CROSS','suv',4.31,1.77,1.65,'black','slim',170,12],['Hyundai Creta','CRETA','suv',4.33,1.79,1.63,'zbar','split',185,10.5],
 ['Fiat Fastback','FASTBACK','coupe',4.43,1.77,1.54,'slim','slim',210,8.3],['GWM Haval H6','HAVAL','suv',4.7,1.89,1.73,'bar','slim',180,7.2],['BYD Atto 2','BYD','suv',4.31,1.83,1.67,'zbar','slim',160,8.5],
 ['Fiat Argo','ARGO','hatch',4,1.72,1.5,'duo','duo',178,11.2],['Fiat Pulse','PULSE','suv',4.1,1.77,1.58,'slim','slim',189,9.4],['Chevrolet Tracker','TRACKER','suv',4.27,1.79,1.63,'duo','split',185,10.6],
 ['Fiat Toro','TORO','pick',4.95,1.84,1.68,'slim','split',197,9.8],['Honda HR-V','HR-V','coupe',4.39,1.79,1.59,'bar','slim',200,9],['Volkswagen Nivus','NIVUS','coupe',4.27,1.76,1.49,'bar','slim',189,10],
 ['BYD Dolphin','BYD','hatch',4.13,1.77,1.57,'zbar','slim',160,10.9],['Chevrolet Onix Plus','ONIX PLUS','sedan',4.47,1.73,1.47,'duo','duo',190,10.1],['CAOA Chery Tiggo 7','TIGGO 7','suv',4.53,1.84,1.7,'bar','duo',195,8.7],
 ['GWM Ora 5','ORA','suv',4.47,1.83,1.64,'glass','round',170,7.7],['Toyota Corolla Cross','COROLLA CROSS','suv',4.46,1.82,1.62,'duo','duo',195,9.8],['Jeep Compass','COMPASS','suv',4.4,1.82,1.64,'slim','jeep',206,8.8],
 ['Volkswagen Taos','TAOS','suv',4.46,1.84,1.63,'bar','duo',194,9.3],['Toyota Hilux','HILUX','pick',5.32,1.85,1.81,'vert','duo',180,10.5],['Nissan Kait','KAIT','suv',4.3,1.76,1.61,'black','slim',175,11.9]
].map(([name,tag,body,L,W,H,lamp,front,v,t],i)=>({i,name,tag,body,L,W,H,lamp,front,short:name.replace(/^(CAOA Chery|\S+) /,''),vmax:v*1.18/3.6,a0:27.8/(t*.5),grip:clamp(1.13-(H-1.47)*.5,.95,1.14),off:body==='pick'?1:body==='suv'?.75:.35,price:Math.round((12+(v-150)*.55+(14-t)*5.2)*1000/500)*500}));
const PAINT=[['Amarelo','#f5b400'],['Vermelho','#c4141f'],['Azul','#1257b0'],['Branco','#eceded'],['Prata','#9aa3ad'],['Grafite','#3c4148'],['Preto','#0f1014'],['Verde','#0f6b43'],['Laranja','#e6561a'],['Roxo','#4b2a9b'],['Turquesa','#0fa0a3'],['Rosa','#e0457f']];

function crease(g,deg=38){g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=p.count,N=new Float32Array(n*3),F=[],H=new Map(),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),cs=Math.cos(deg*Math.PI/180),K=i=>Math.round(p.getX(i)*500)+','+Math.round(p.getY(i)*500)+','+Math.round(p.getZ(i)*500);
  for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);const f=b.clone().cross(c),ar=f.length();f.divideScalar(ar||1);f.ar=ar;F.push(f);for(let k=0;k<3;k++){const q=K(i+k);(H.get(q)||H.set(q,[]).get(q)).push(f)}}
  for(let i=0;i<n;i++){const f=F[i/3|0];a.set(0,0,0);for(const q of H.get(K(i)))if(q.dot(f)>cs)a.addScaledVector(q,q.ar);a.normalize();if(!a.lengthSq())a.copy(f);N[i*3]=a.x;N[i*3+1]=a.y;N[i*3+2]=a.z}
  g.setAttribute('normal',new THREE.BufferAttribute(N,3));return g}
/* divide triângulos grandes (pela aresta, sem abrir frestas) para a lataria curvar e refletir direito */
function split(g,m=.27){g=g.index?g.toNonIndexed():g;const P=g.attributes.position.array;let T=[];for(let i=0;i<P.length;i+=9)T.push([[P[i],P[i+1],P[i+2]],[P[i+3],P[i+4],P[i+5]],[P[i+6],P[i+7],P[i+8]]]);
  const big=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])>m,mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
  for(let k=0;k<6;k++){const N=[];let ch=0;for(const[a,b,c]of T){const x=big(a,b)&&mid(a,b),y=big(b,c)&&mid(b,c),z=big(c,a)&&mid(c,a),n=!!x+!!y+!!z;if(!n){N.push([a,b,c]);continue}ch=1;if(n===3)N.push([a,x,z],[x,b,y],[z,y,c],[x,y,z]);else if(n===1){if(x)N.push([a,x,c],[x,b,c]);else if(y)N.push([a,b,y],[a,y,c]);else N.push([a,b,z],[z,b,c])}else if(!x)N.push([a,b,y],[a,y,z],[z,y,c]);else if(!y)N.push([a,x,z],[x,b,c],[x,c,z]);else N.push([a,x,c],[x,b,y],[x,y,c])}T=N;if(!ch)break}
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.Float32BufferAttribute(T.flat(2),3));return r}
/* extruda um perfil lateral (z,y) na largura do carro e arredonda as quinas */
function side(shape,w,bev,sz){const g=new THREE.ExtrudeGeometry(shape,{depth:w-bev*2,bevelEnabled:true,bevelThickness:bev,bevelSize:sz,bevelOffset:-sz,bevelSegments:4,curveSegments:14});g.translate(0,0,-(w-bev*2)/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getZ(i);p.setX(i,-b);p.setZ(i,a)}return split(g)}
const GEO={};
function carGeo(m){
  if(GEO[m.i])return GEO[m.i];
  const{L,W,H,body}=m,pk=body==='pick',su=body==='suv',co=body==='coupe',se=body==='sedan',tall=pk||su||co;
  const wr=pk?.37:tall?.345:.315,gc=pk?.27:tall?.23:.17,f=L/2,r=-L/2,za=f-L*.195,zb=r+L*(pk?.225:.19),yb=H*(pk?.6:.615),yh=yb-(tall?.07:.1),zw=f-L*(pk?.25:.262),R=wr+.065;
  const dz=pk?zw-L*.36:se?r+L*.125:co?r+.24:r+.13; // fim da cabine na linha de cintura
  const s=new THREE.Shape();s.moveTo(f-.16,gc);s.lineTo(f-.03,gc+.1);s.lineTo(f,gc+.3);s.quadraticCurveTo(f,yh-.12,f-.1,yh-.05);s.quadraticCurveTo(f-.2,yh+.005,f-.4,yh+.02);s.quadraticCurveTo(mix(f,zw,.7),yh+.06,zw,yb);
  if(pk){s.lineTo(dz,yb+.015);s.lineTo(r+.05,yb+.01);s.quadraticCurveTo(r,yb,r,yb-.07);s.lineTo(r,gc+.34)}else{s.lineTo(dz,yb+.03);s.quadraticCurveTo(r+.05,yb+.02,r+.035,yb-.09);s.quadraticCurveTo(r-.005,yb-.3,r,gc+.36)}
  s.lineTo(r+.03,gc+.12);s.lineTo(r+.16,gc);s.lineTo(zb-R,gc);s.lineTo(zb-R,wr);s.absarc(zb,wr,R,Math.PI,0,true);s.lineTo(zb+R,gc);s.lineTo(za-R,gc);s.lineTo(za-R,wr);s.absarc(za,wr,R,Math.PI,0,true);s.lineTo(za+R,gc);s.closePath();
  const ym=mix(gc,yb,.5),df=(x,y,z)=>{const t=Math.abs(z)/f;return x*(1-.13*Math.max(0,(t-.62)/.38)**2)*(y>ym?1-.075*((y-ym)/(yb-ym)):1-.03*((ym-y)/(ym-gc)))};
  const G=side(s,W,.13,.06),p=G.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,df(p.getX(i),p.getY(i),p.getZ(i)));
  // cabine
  const rk=pk?.62:se||co?.86:su?.72:.78,zt=zw-rk+.04,ze=pk?dz+.16:se?dz+.62:co?dz+.86:su?dz+.3:dz+.36,ht=H-.02,yr=ht-(co?.13:se?.06:.05),wb=W*.93,wt=W*.735,cb=yb-.05;
  const q=new THREE.Shape();q.moveTo(zw+.03,cb);q.quadraticCurveTo(mix(zw,zt,.55),mix(cb,ht,.63),zt,ht-.055);q.quadraticCurveTo(zt-.18,ht+.005,mix(zt,ze,.4),ht);q.quadraticCurveTo(mix(zt,ze,.8),ht-.01,ze,yr);q.quadraticCurveTo(mix(ze,dz,.35)-.02,mix(yr,cb,.3)+.05,dz,cb+.04);q.lineTo(dz,cb);q.closePath();
  const cx=(x,y)=>x*mix(1,wt/wb,sst(cb,ht,y)*.35+clamp((y-cb)/(ht-cb),0,1)*.65);const C=side(q,wb,.1,.05),c=C.attributes.position;for(let i=0;i<c.count;i++)c.setX(i,cx(c.getX(i),c.getY(i)));
  // vidros
  const gp=[],quad=(a,b,d,e)=>gp.push(...a,...b,...d,...a,...d,...e),flat=(pts,sd)=>{const S=new THREE.ShapeGeometry(new THREE.Shape(pts.map(o=>new THREE.Vector2(...o)))),P=S.attributes.position,I=S.index;for(let i=0;i<I.count;i+=3)for(const k of sd>0?[2,1,0]:[0,1,2]){const v=I.getX(i+k),z=P.getX(v),y=P.getY(v);gp.push(sd*(cx(wb/2,y)+.006),y,z)}};
  const lin=(y,a,b)=>{const t=clamp((y-cb)/(ht-.055-cb),0,1);return mix(a,b,t)};
  const y0=yb+.045,y1=ht-.115,wf=y=>{const t=clamp((y-cb)/(ht-.055-cb),0,1),k=t*(1.26-.26*t);return mix(zw+.03,zt,k*.96)},wk=y=>{const t=clamp((y-cb)/(yr-cb),0,1);return mix(dz,ze,t*(.86+.14*t))};
  for(const sd of[1,-1]){const A=wf(y0)-.17,B=wf(y1)-.13,D=wk(y0)+(pk?.12:.2),E=wk(Math.min(y1,yr-.06))+(pk?.1:.14),ye=Math.min(y1,yr-.05),mz=mix(A,D,pk?.52:.5),g=.035;flat([[A,y0],[mz+g,y0],[mz+g,y1],[B,y1]],sd);if(!pk)flat([[mz-g,y0],[D,y0+.03],[E,ye],[mz-g,y1]],sd);else flat([[mz-g,y0],[D,y0],[E,ye],[mz-g,y1]],sd)}
  const pane=(fn,a,b,o,k)=>{const n=6;for(let i=0;i<n;i++){const u=mix(a,b,i/n),v=mix(a,b,(i+1)/n),x=cx(wb/2-.1,u)-.02,X=cx(wb/2-.1,v)-.02;if(o>0)quad([x,u,fn(u)+o],[X,v,fn(v)+o],[-X,v,fn(v)+o],[-x,u,fn(u)+o]);else quad([-x,u,fn(u)+o],[-X,v,fn(v)+o],[X,v,fn(v)+o],[x,u,fn(u)+o])}};
  const curveF=y=>{let a=0,b=1;for(let i=0;i<18;i++){const t=(a+b)/2,Y=(1-t)**2*cb+2*t*(1-t)*mix(cb,ht,.63)+t*t*(ht-.055);Y<y?a=t:b=t}return(1-a)**2*(zw+.03)+2*a*(1-a)*mix(zw,zt,.55)+a*a*zt},curveB=y=>{let a=0,b=1;for(let i=0;i<18;i++){const t=(a+b)/2,Y=(1-t)**2*yr+2*t*(1-t)*(mix(yr,cb,.3)+.05)+t*t*(cb+.04);Y>y?a=t:b=t}return(1-a)**2*ze+2*a*(1-a)*(mix(ze,dz,.35)-.02)+a*a*dz};
  pane(curveF,yb+.03,ht-.1,.014);pane(curveB,yb+.07,yr-.05,-.014);
  const V=new THREE.BufferGeometry();V.setAttribute('position',new THREE.Float32BufferAttribute(gp,3));V.computeVertexNormals();
  // plásticos pretos e detalhes
  const D='#17181c',K=[[Box(W*.62,yb-gc-.2,L*.9),'#0b0b0d',M4(0,mix(gc,yb,.42),0)]],arc=z=>{const g=new THREE.TorusGeometry(R+.012,.036,5,18,Math.PI);return[g,z]};
  if(tall){for(const z of[za,zb])for(const sd of[1,-1]){const[g]=arc(z);K.push([g,D,M4(sd*(W/2-.03),wr,z,0,Math.PI/2,0)])}for(const sd of[1,-1])K.push([Box(.06,.15,za-zb-R*2),D,M4(sd*(W/2-.02),gc+.08,(za+zb)/2)]);K.push([Box(W*.7,.15,.1),D,M4(0,gc+.1,f-.085)],[Box(W*.7,.15,.1),D,M4(0,gc+.1,r+.085)],[Box(W*.42,.07,.06),'#9ea4ab',M4(0,gc+.06,r+.025)],[Box(W*.42,.07,.06),'#9ea4ab',M4(0,gc+.06,f-.025)])}
  else K.push([Box(W*.72,.1,.1),D,M4(0,gc+.07,f-.09)],[Box(W*.72,.1,.1),D,M4(0,gc+.07,r+.09)]);
  if(su)for(const sd of[1,-1])K.push([Box(.035,.035,zt-ze-.1),'#2a2b30',M4(sd*(wt/2-.1),ht+.015,(zt+ze)/2)]);
  if(pk){K.push([Box(W*.76,.03,dz-r-.16),'#101114',M4(0,yb+.012,(dz+r)/2-.01)]);for(const sd of[1,-1])K.push([Box(.07,.05,dz-r-.1),'#1c1d21',M4(sd*W*.43,yb+.025,(dz+r)/2)]);const u=mix(dz,r,.12);for(const sd of[1,-1])K.push([Cyl(.03,.03,.5,6),'#202126',M4(sd*W*.33,yb+.2,u-.05,.5,0,0)]);K.push([Box(W*.68,.05,.05),'#202126',M4(0,yb+.42,u+.07)])}
  else if(!se)K.push([Box(wt*.94,.035,.2),D,M4(0,yr+.02,ze-.06,-.1)]);
  for(const sd of[1,-1])K.push([Box(.2,.13,.09),D,M4(sd*(W/2+.05),yb+.08,zw-.32)],[Box(.02,.028,.17),'#c9ced4',M4(sd*(W/2-.045),yb-.11,mix(zw,dz,.42))],[Box(.02,.028,.17),'#c9ced4',M4(sd*(W/2-.045),yb-.11,mix(zw,dz,.88))]);
  K.push([Cyl(.008,.012,.22,4),D,M4(0,ht+.08,mix(zt,ze,.8),-.6)]);
  // decalques: traseira e frente acompanham a curva do para-choque
  const tz=y=>y<gc+.36?mix(r+.03,r,clamp((y-gc-.12)/.24,0,1)):pk?r+(y>yb-.07?.02:0):r+.035*((y-gc-.36)/(yb-.09-gc-.36))**2,fz=y=>y<gc+.3?mix(f-.03,f,clamp((y-gc-.1)/.2,0,1)):f-.1*sst(gc+.42,yh-.04,y)**1.6;
  const decal=(zf,a,b,sg)=>{const g=new THREE.PlaneGeometry(W*.93,b-a,14,8),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i)*sg,y=P.getY(i)+(a+b)/2,z0=zf(y),e=Math.max(0,Math.abs(x)-W*.375)/(W*.09);P.setXYZ(i,df(x,y,z0),y,z0+sg*(.012-.07*e*e))}g.computeVertexNormals();return g};
  const rear=decal(tz,gc+.12,yb-.03,-1),front=decal(fz,gc+.1,yh-.03,1);
  // roda
  const w=[];const ti=Cyl(wr,wr,.21,26).rotateZ(Math.PI/2),rm=Cyl(wr*.69,wr*.69,.216,22).rotateZ(Math.PI/2);w.push([ti,'#121215'],[rm,'#1d1e22']);const ns=[5,6,7,10][m.i%4];for(let i=0;i<ns;i++)for(const sd of[1,-1])w.push([Box(.02,wr*.62,ns>7?.028:.055),m.i%3===2?'#4a4d54':'#c3c8ce',M4(sd*.112,0,0,i/ns*TAU).multiply(M4(0,wr*.34,0))]);for(const sd of[1,-1])w.push([new THREE.TorusGeometry(wr*.67,.014,5,24).rotateY(Math.PI/2),m.i%3===2?'#4a4d54':'#c3c8ce',M4(sd*.108,0,0)],[Cyl(.05,.05,.02,10).rotateZ(Math.PI/2),'#8d939b',M4(sd*.118,0,0)]);
  return GEO[m.i]={body:crease(G),cab:crease(C),glass:V,trim:merge(K),rear,front,wheel:merge(w),wr,za,zb,wx:W/2-.13,yb,r,gc}}

/* desenho das lanternas: lit=true só o que acende */
const DEC={};
function decals(m){
  if(DEC[m.i])return DEC[m.i];const N=512,hh=256,LM='#e0131f',LB='#ff5547',DK='#141419';
  const rear=(g,lit)=>{const X=256,mir=f=>{f(1);f(-1)},P=(c,a)=>{g.fillStyle=c;g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()},R=(c,x,y,w,h,r=4)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
    if(!lit){g.strokeStyle='#0007';g.lineWidth=3;if(m.body==='pick')g.strokeRect(82,16,348,128);else{g.beginPath();g.moveTo(96,0);g.lineTo(108,150);g.lineTo(404,150);g.lineTo(416,0);g.stroke()}g.fillStyle='#0002';g.fillRect(0,166,N,3);
      mir(q=>R('#8f0f18',X+q*196-26,206,52,10,4))}
    const D=(...a)=>!lit&&P(DK,...a),y=m.body==='pick'?14:22;
    switch(m.lamp){
     case'vert':mir(q=>{if(!lit)R(DK,X+q*218-28,8,56,132,8);R(LM,X+q*218-21,16,42,66,6);if(!lit)R('#ffe2cf',X+q*218-21,90,42,18,3);R(LB,X+q*218-9,24,14,48,4)});break;
     case'side':mir(q=>{D([[X+q*176,0],[X+q*254,0],[X+q*250,92],[X+q*186,96]]);P(LM,[[X+q*188,6],[X+q*244,4],[X+q*240,82],[X+q*196,86]])});if(!lit)R('#11151c',92,0,328,70,6);break;
     case'duo':mir(q=>{D([[X+q*254,y],[X+q*112,y+8],[X+q*126,y+44],[X+q*254,y+66]]);P(LM,[[X+q*248,y+7],[X+q*186,y+11],[X+q*186,y+48],[X+q*248,y+58]]);P(LB,[[X+q*178,y+12],[X+q*126,y+15],[X+q*134,y+38],[X+q*178,y+46]])});break;
     case'slim':mir(q=>{D([[X+q*254,y],[X+q*100,y+14],[X+q*122,y+38],[X+q*254,y+46]]);P(LM,[[X+q*248,y+7],[X+q*116,y+18],[X+q*128,y+27],[X+q*206,y+25],[X+q*206,y+38],[X+q*248,y+40]])});break;
     case'cee':mir(q=>{if(!lit)R(DK,X+q*212-42,12,84,82,10);g.strokeStyle=LM;g.lineWidth=15;g.lineJoin='round';g.beginPath();g.moveTo(X+q*186,28);g.lineTo(X+q*238,28);g.lineTo(X+q*238,78);g.lineTo(X+q*186,78);g.stroke()});break;
     case'black':if(!lit)R(DK,70,y+6,372,26,4);mir(q=>{D([[X+q*254,y],[X+q*130,y+6],[X+q*140,y+32],[X+q*254,y+56]]);P(LM,[[X+q*248,y+7],[X+q*140,y+13],[X+q*140,y+24],[X+q*200,y+24],[X+q*200,y+42],[X+q*248,y+48]])});break;
     case'zbar':if(!lit)R(DK,40,y-2,432,24,4);R(LM,44,y+6,424,9,3);mir(q=>{D([[X+q*254,y-4],[X+q*154,y],[X+q*180,y+62],[X+q*254,y+62]]);g.strokeStyle=LM;g.lineWidth=12;g.lineJoin='miter';g.beginPath();g.moveTo(X+q*170,y+10);g.lineTo(X+q*236,y+10);g.lineTo(X+q*200,y+50);g.lineTo(X+q*244,y+50);g.stroke()});break;
     case'glass':R(LM,16,0,480,16,4);break;
     default:if(!lit)R(DK,40,y,432,32,4);R(LM,46,y+10,420,11,3);mir(q=>{D([[X+q*254,y-3],[X+q*158,y],[X+q*168,y+32],[X+q*254,y+58]]);P(LM,[[X+q*248,y+4],[X+q*172,y+8],[X+q*178,y+25],[X+q*248,y+46]]);R(LB,X+q*212-24,y+10,48,10,3)})}
    if(!lit){const pk=m.body==='pick';g.textAlign='center';g.fillStyle='#e6eaef';g.strokeStyle='#15161de0';g.lineWidth=pk?8:6;g.lineJoin='round';g.font=`700 ${pk?50:Math.min(27,330/m.tag.length+6)}px "Saira Condensed","Arial Narrow",sans-serif`;g.letterSpacing=pk?'9px':'5px';g.strokeText(m.tag,X+3,pk?110:134);g.fillText(m.tag,X+3,pk?110:134);g.letterSpacing='0px';
      R('#f6f7f9',X-62,m.lamp==='side'?82:172,124,42,5);const py=m.lamp==='side'?82:172;if(m.lamp==='side'){g.fillStyle='#e9edf2'}R('#1f4fa8',X-62,py,124,11,3);g.fillStyle='#15161d';g.font='700 28px "Saira Condensed","Arial Narrow",sans-serif';g.fillText('ORL4A26',X,py+37)}};
  const front=(g,lit)=>{const X=256,mir=f=>{f(1);f(-1)},P=(c,a)=>{g.fillStyle=c;g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()},R=(c,x,y,w,h,r=4)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()},WL='#f4f8ff',el=m.tag==='BYD'||m.tag==='ORA';
    if(!lit){if(m.front==='jeep'){R(DK,120,14,272,56,10);for(let i=0;i<7;i++)R('#c9ced4',134+i*36,20,26,44,6),R(DK,138+i*36,24,18,36,5)}else if(!el){R(DK,140,20,232,m.front==='split'?84:50,10);g.strokeStyle='#8b929b';g.lineWidth=3;for(let i=0;i<(m.front==='split'?5:3);i++){g.beginPath();g.moveTo(150,34+i*15);g.lineTo(362,34+i*15);g.stroke()}}else R(DK,96,30,320,10,4);
      R(DK,108,136,296,62,14);g.strokeStyle='#3a3d44';g.lineWidth=2;for(let i=0;i<4;i++){g.beginPath();g.moveTo(118,150+i*12);g.lineTo(394,150+i*12);g.stroke()}R('#f6f7f9',X-56,112,112,36,4);R('#1f4fa8',X-56,112,112,9,3);g.fillStyle='#15161d';g.font='700 24px "Saira Condensed","Arial Narrow",sans-serif';g.textAlign='center';g.fillText('ORL4A26',X,144)}
    const D=a=>!lit&&P(DK,a);
    if(m.front==='slim')mir(q=>{D([[X+q*254,8],[X+q*126,24],[X+q*136,50],[X+q*254,56]]);P(WL,[[X+q*248,14],[X+q*138,28],[X+q*140,34],[X+q*248,24]]);R(WL,X+q*212-20,30,40,18,5);R(WL,X+q*166-14,34,28,13,4)});
    else if(m.front==='split')mir(q=>{D([[X+q*254,6],[X+q*140,16],[X+q*146,32],[X+q*254,30]]);P(WL,[[X+q*248,12],[X+q*150,19],[X+q*152,26],[X+q*248,24]]);if(!lit)R(DK,X+q*212-34,56,68,56,10);R(WL,X+q*212-24,64,48,17,5);R(WL,X+q*212-24,88,48,15,5)});
    else if(m.front==='round')mir(q=>{if(!lit){g.fillStyle=DK;g.beginPath();g.arc(X+q*200,48,44,0,7);g.fill()}g.strokeStyle=WL;g.lineWidth=9;g.beginPath();g.arc(X+q*200,48,34,0,7);g.stroke();g.fillStyle=WL;g.beginPath();g.arc(X+q*200,48,15,0,7);g.fill()});
    else mir(q=>{D([[X+q*254,6],[X+q*146,18],[X+q*150,54],[X+q*254,72]]);P(WL,[[X+q*248,12],[X+q*156,23],[X+q*157,29],[X+q*248,20]]);R(WL,X+q*216-22,30,44,28,6);R(WL,X+q*172-14,34,28,18,5)});
    if(el&&m.tag==='BYD')R(WL,120,32,272,5,2);
    if(!lit)mir(q=>R('#d9dee6',X+q*206-22,146,44,12,4))};
  const mk=f=>{const o={an:8};const a=canvasTex(N,hh,g=>f(g,false),o),b=canvasTex(N,hh,g=>{g.fillStyle='#000';g.fillRect(0,0,N,hh);f(g,true)},o);return[a,b]};return DEC[m.i]={rear:mk(rear),front:mk(front)}}

const glassM=new THREE.MeshStandardMaterial({color:'#0b1218',roughness:.06,metalness:.55,envMapIntensity:1.5,side:THREE.DoubleSide}),trimM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72}),wheelM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.35});
const PM=PAINT.map(p=>new THREE.MeshPhysicalMaterial({color:p[1],roughness:.34,metalness:.32,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.15}));
const blob=canvasTex(64,64,g=>{const q=g.createRadialGradient(32,32,4,32,32,31);q.addColorStop(0,'#000c');q.addColorStop(.6,'#0008');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,64,64)}),blobM=new THREE.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false,opacity:.6,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-40});
/* monta um carro; brake/head são materiais próprios para acender */
function makeCar(i,p){const m=CARS[i],G=carGeo(m),T2=decals(m),g=new THREE.Group(),b=new THREE.Group();g.add(b);const add=(geo,mat,sh)=>{const o=new THREE.Mesh(geo,mat);o.castShadow=!!sh;b.add(o);return o};
  const c1=add(G.body,PM[p],1),c2=add(G.cab,PM[p],1);add(G.glass,glassM);add(G.trim,trimM);
  const dm=(t,e)=>new THREE.MeshStandardMaterial({map:t[0],emissiveMap:t[1],emissive:e,emissiveIntensity:0,transparent:true,depthWrite:false,roughness:.25,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),brake=dm(T2.rear,'#ffffff'),head=dm(T2.front,'#ffffff');add(G.rear,brake);add(G.front,head);
  const W=[];for(const[x,z]of[[1,G.za],[-1,G.za],[1,G.zb],[-1,G.zb]]){const h=new THREE.Group(),w=new THREE.Mesh(G.wheel,wheelM);w.castShadow=true;h.position.set(x*G.wx,G.wr,z);h.add(w);g.add(h);W.push({h,w})}
  const s=new THREE.Mesh(new THREE.PlaneGeometry(m.W*1.22,m.L*1.06).rotateX(-Math.PI/2),blobM);s.position.y=.04;g.add(s);
  return{g,b,W,m,G,brake,head,spin:0,roll:0,pitch:0,i,p,paint(k){c1.material=c2.material=PM[k];this.p=k},
    wheels(v,st,dt){this.spin+=v/G.wr*dt;for(let k=0;k<4;k++){W[k].w.rotation.x=this.spin;if(k<2)W[k].h.rotation.y=-st*.5}},
    free(){g.parent?.remove(g);brake.dispose();head.dispose();s.geometry.dispose()}}}

/* Rota Livre: física, eventos, rivais, trânsito, câmera e telas. */
const $=i=>document.getElementById(i), V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), money=n=>'R$ '+Math.round(n).toLocaleString('pt-BR'), still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ang=a=>Math.atan2(Math.sin(a),Math.cos(a)), kmh=v=>Math.round(v*3.6), fmt=t=>{const d=Math.round(t*100);return Math.floor(d/6000)+':'+String(Math.floor(d%6000/100)).padStart(2,'0')+','+String(d%100).padStart(2,'0')};

/* ---------- Progresso salvo neste navegador ---------- */
const KEY='rota-livre-1';let S={v:1,cash:35000,xp:0,cars:{},cur:-1,ev:{},boards:[],diff:1,q:-1,station:0,mute:false,line:1,free:0,tb:[],city:'',wx:0,gr:0,mb:1,as:0,abs:1,tc:1,gb:0,dn:1,tl:0,cv:0,ac:0};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.v===1)S={...S,...o}}catch{}
// todos os carros já entram na garagem do jogador (uma única vez por progresso salvo)
if(!S.fr){S.fr=1;S.free=1;CARS.forEach((c,i)=>{S.cars[i]=S.cars[i]||{p:i<30?(i*5+1)%12:c.pc}})}
/* placas do mapa atual e troca de cidade */
const BK=TF?'tb':'boards';S.city=TF?'teixeira':'ilha';
function goCity(c){if(c===S.city)return;S.city=c;save();$('lt').textContent='Indo para '+CITY_NAMES[c];$('load').hidden=false;try{location.hash=c}catch{}setTimeout(()=>location.reload(),60)}
addEventListener('hashchange',()=>{const c=location.hash.slice(1);if(CITY_NAMES[c])goCity(c)});
let saveT=0;const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};

/* ---------- Eventos ---------- */
const L=id=>RID[id].len;
let EV;const RAMP_AT=[];
if(TF){EV=tfEvents();TFD.rampas.forEach(([x,z,h],i)=>RAMP_AT.push(['Rampa '+['da Liberdade','do Vale','do Lado Leste','das Camélias'][i],x,z,h]))}else{EV=[
 {id:'e1',k:'race',n:'Volta da Orla',road:'orla',from:RID.orla.len*.075,laps:1,pay:16000,d:'Uma volta inteira na ilha, beirando o mar.'},
 {id:'e2',k:'race',n:'Circuito do Centro',road:'centro',from:60,laps:3,pay:11000,d:'Três voltas entre os prédios, com curvas de 90 graus.'},
 {id:'e3',k:'race',n:'Subida da Serra',road:'serra',from:40,to:L('serra')-60,pay:12000,d:'Do centro até o alto da chapada, curva atrás de curva.'},
 {id:'e4',k:'race',n:'Reta do Sertão',road:'sertao',from:40,to:L('sertao')-60,pay:9000,d:'Pé no fundo até o outro lado da ilha.'},
 {id:'e5',k:'race',n:'Rali do Cacto',road:'trilha',from:30,laps:2,pay:12000,d:'Duas voltas na terra. Picapes e SUVs se dão melhor.'},
 {id:'e6',k:'race',n:'Caminho da Mata',road:'mata',from:L('mata')-60,to:60,pay:12000,d:'Da ponta oeste até a cidade, no meio das árvores.'},
 {id:'e7',k:'race',n:'Racha da Madrugada',road:'orla',from:RID.orla.len*.86,to:RID.orla.len*1.34,night:1,pay:14000,d:'Só farol, poste e lua na beira do mar.'},
 ...[['orla',.2,190,215,240],['sertao',.55,195,220,245],['serra',.62,110,135,160],['mata',.4,125,150,175],['orla',.62,190,215,240],['meio',.28,130,155,180]].map(([r,f,...st],i)=>({id:'r'+i,k:'radar',n:'Radar '+['da Orla','do Sertão','da Serra','da Mata','do Oeste','do Meio'][i],road:r,s:L(r)*f,st,u:'km/h',d:'Passe pelo pórtico na maior velocidade.'})),
 ...[['serra',.2,.36],['mata',.52,.7],['meio',.5,.72]].map(([r,a,b],i)=>({id:'d'+i,k:'drift',n:'Drift '+['da Serra','da Mata','do Meio'][i],road:r,s:L(r)*a,e:L(r)*b,st:[1000,2500,5000],u:'pontos',d:'Ande de lado do começo ao fim do trecho.'}))];
{const c=(a,o)=>{const r=coast(a)-o;return[Math.cos(a)*r,Math.sin(a)*r]};
 RAMP_AT.push(['Rampa da Praia',...c(.75,62),-.75+Math.PI],['Rampa do Sertão',-620,90,-1.35],['Rampa do Mirante',-1010,560,-.5],['Rampa da Orla Norte',...c(-1.35,64),1.35])}}
for(const[n,x,z,h]of RAMP_AT){const fx=Math.sin(h),fz=Math.cos(h),y=Math.max(samp(T,x-fx*9,z-fz*9),samp(T,x,z)-.6)-.05,r={x,z,h:4.4,fx,fz,y,a:h};RAMPS.push(r);EV.push({id:'p'+RAMPS.length,k:'jump',n,x,z,r,st:[30,50,75],u:'m',d:'Pegue embalo e voe o mais longe que der.'})}
for(const e of EV)if(e.road){const q=at(RID[e.road],e.k==='race'?e.from:e.s);e.x=q.x;e.z=q.z;e.h=Math.atan2(q.tx,q.tz)+(e.to!==undefined&&e.to<e.from?Math.PI:0);if(e.k==='race'){const r=RID[e.road];e.dir=e.to!==undefined&&e.to<e.from?-1:1;e.len=e.laps?r.len*e.laps:Math.abs(e.to-e.from)}}
// cada zona de drift fica no trecho mais sinuoso da estrada
for(const e of EV)if(e.k==='drift'){const r=RID[e.road],w=520;let b=0;for(let s=90;s<r.len-w-90;s+=20){let k=0;for(let d=0;d<w;d+=20)k+=Math.min(.02,Math.abs(at(r,s+d).k));if(k>b){b=k;e.s=s;e.e=s+w}}const q=at(r,e.s);e.x=q.x;e.z=q.z;e.h=Math.atan2(q.tx,q.tz)}
const BOARDS=[];if(TF)TFD.placas.forEach(([x,z,a],i)=>BOARDS.push({i,x,z,a}));else{let i=0;for(const[r,f]of[['orla',.05],['orla',.16],['orla',.28],['orla',.4],['orla',.52],['orla',.69],['orla',.8],['orla',.93],['sertao',.2],['sertao',.42],['sertao',.8],['serra',.12],['serra',.4],['serra',.55],['serra',.85],['mata',.15],['mata',.33],['mata',.62],['mata',.9],['meio',.15],['meio',.62],['meio',.9],['trilha',.3],['trilha',.75]]){const R=RID[r],q=at(R,R.len*f),o=(R.w/2+7)*(i%2?1:-1);BOARDS.push({i:i++,x:q.x-q.tz*o,z:q.z+q.tx*o,a:Math.atan2(q.tx,q.tz)})}}
const stars=e=>{const r=S.ev[e.id];if(!r)return 0;return e.k==='race'?Math.max(0,4-r.pos):e.st.filter(v=>r.best>=v).length};

/* ---------- Motor gráfico ---------- */
const cv=$('c'),ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=.92;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
const cam=new THREE.PerspectiveCamera(62,1,.35,6500);let rscale=1,fogFar=2100;const coarse=matchMedia('(pointer: coarse)').matches;if(S.q<0)S.q=coarse?0:1;
FX.init(ren);const dbs=new THREE.Vector2();
function size(){const w=innerWidth,h=innerHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,[1.1,1.25,1.75][S.q])*rscale);ren.setSize(w,h,false);ren.getDrawingBufferSize(dbs);FX.size(dbs.x,dbs.y,S.q);cam.aspect=w/h;cam.updateProjectionMatrix()}
function quality(){const n=[1024,2048,3072][S.q];sunL.shadow.mapSize.set(n,n);sunL.shadow.map?.dispose();sunL.shadow.map=null;fogFar=[1300,2100,2900][S.q];scene.fog.near=S.q?1e6:180;scene.fog.far=S.q?2e6:1300;FX.mb=S.mb;FX.grade=S.gr;if(grass){grass.visible=S.q>0;gKey=''}rscale=1;size()}

/* ---------- Efeitos: poeira, fumaça, marcas de pneu, linha de rota ---------- */
const PN=640,pt={p:new Float32Array(PN*3),c:new Float32Array(PN*4),s:new Float32Array(PN),v:[],l:new Float32Array(PN),m:new Float32Array(PN),i:0},pg=new THREE.BufferGeometry();
pg.setAttribute('position',new THREE.BufferAttribute(pt.p,3));pg.setAttribute('c',new THREE.BufferAttribute(pt.c,4));pg.setAttribute('s',new THREE.BufferAttribute(pt.s,1));for(let i=0;i<PN;i++)pt.v.push([0,0,0,0]);
const parts=new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 c;attribute float s;varying vec4 k;varying float sd;uniform float h;void main(){k=c;sd=fract(float(gl_VertexID)*.371)*19.;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(s*h/-p.z,260.);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec4 k;varying float sd;'+NOISE+'void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.,n=fbm3(gl_PointCoord*3.2+sd);float a=k.a*smoothstep(1.,.15,d+(n-.5)*.9);if(a<.01)discard;gl_FragColor=vec4(k.rgb*(.72+.5*(.5-q.y)*n+.2),a);\n#include <colorspace_fragment>\n}'}));parts.frustumCulled=false;scene.add(parts);
function puff(x,y,z,vx,vy,vz,r,g,b,a,s,gr,life){const i=pt.i=(pt.i+1)%PN;pt.p.set([x,y,z],i*3);const k=mix(1,.22,nightK);pt.c.set([r*k,g*k,b*k,a],i*4);pt.s[i]=s;pt.v[i]=[vx,vy,vz,gr];pt.l[i]=pt.m[i]=life;pt.v[i][4]=a}
function stepParts(dt){for(let i=0;i<PN;i++){if(pt.l[i]<=0){pt.c[i*4+3]=0;continue}pt.l[i]-=dt;const v=pt.v[i],k=Math.max(0,pt.l[i]/pt.m[i]);pt.p[i*3]+=v[0]*dt;pt.p[i*3+1]+=v[1]*dt;pt.p[i*3+2]+=v[2]*dt;if(v[3]<0)v[1]-=12*dt;else pt.s[i]+=v[3]*dt;pt.c[i*4+3]=v[4]*k}pg.attributes.position.needsUpdate=pg.attributes.c.needsUpdate=pg.attributes.s.needsUpdate=true}
const SN=420,sk={g:new THREE.BufferGeometry(),i:0,l:[null,null]};sk.p=new Float32Array(SN*12);{const id=[];for(let i=0;i<SN;i++){const a=i*4;id.push(a,a+1,a+2,a+1,a+3,a+2)}sk.g.setAttribute('position',new THREE.BufferAttribute(sk.p,3));sk.g.setIndex(id);const m=new THREE.Mesh(sk.g,new THREE.MeshBasicMaterial({color:'#0b0b0d',transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-10,polygonOffsetUnits:-50}));m.frustumCulled=false;scene.add(m)}
function skid(w,x,y,z,rx,rz,on){const l=sk.l[w];if(!on){sk.l[w]=null;return}const n=[x-rx*.11,y+.035,z-rz*.11,x+rx*.11,y+.035,z+rz*.11];if(!l){sk.l[w]=n;return}if(Math.hypot(n[0]-l[0],n[2]-l[2])<.35)return;sk.p.set([...l,...n],sk.i*12);sk.i=(sk.i+1)%SN;sk.g.attributes.position.needsUpdate=true;sk.l[w]=n}
const RN=64,rl={p:new Float32Array(RN*9),c:new Float32Array(RN*9),g:new THREE.BufferGeometry()};rl.g.setAttribute('position',new THREE.BufferAttribute(rl.p,3));rl.g.setAttribute('color',new THREE.BufferAttribute(rl.c,3));const rline=new THREE.Mesh(rl.g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-12,polygonOffsetUnits:-60}));rline.frustumCulled=false;scene.add(rline);

/* pólen de dia e vaga-lumes à noite, em volta da câmera */
const motes=(()=>{const n=260,p=[];for(let i=0;i<n;i++)p.push(Math.random(),Math.random(),Math.random());const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:WU.uTm,n:{value:0}},vertexShader:'uniform float t,n;varying float k;void main(){vec3 b=vec3(46.,9.,46.),p=position*b+vec3(sin(t*.4+position.y*40.),sin(t*.7+position.x*50.)*.6,cos(t*.3+position.z*44.))*1.3;p.xz=mod(p.xz-cameraPosition.xz,b.xz)-b.xz*.5+cameraPosition.xz;p.y=cameraPosition.y-3.2+p.y;k=mix(.22,step(.6,position.x)*(.5+.5*sin(t*2.+position.z*60.)),n);vec4 v=viewMatrix*vec4(p,1.);gl_PointSize=mix(26.,46.,n)/-v.z;gl_Position=projectionMatrix*v;}',fragmentShader:'uniform float n;varying float k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(vec3(1.,.93,.75),vec3(.75,1.4,.35),n),k*smoothstep(1.,0.,d));}'}));m.frustumCulled=false;scene.add(m);return m})();
/* feixe dos faróis visível no ar */
const cones=(()=>{const g=merge([1,-1].map(s=>[new THREE.CylinderGeometry(.09,1.9,13,18,1,true).rotateX(-Math.PI/2),'#fff',M4(s*.68,.35,8.4,.045,s*.03,0)])),m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{a:{value:0},t:WU.uTm},vertexShader:'varying vec3 o,w,nn,vv;void main(){o=position;w=(modelMatrix*vec4(position,1.)).xyz;vec4 v=modelViewMatrix*vec4(position,1.);vv=-normalize(v.xyz);nn=normalize(normalMatrix*normal);gl_Position=projectionMatrix*v;}',fragmentShader:'uniform float a,t;varying vec3 o,w,nn,vv;'+NOISE+'void main(){float z=clamp((o.z-1.9)/13.,0.,1.),e=pow(abs(dot(nn,vv)),1.5);gl_FragColor=vec4(1.,.93,.78,a*e*pow(1.-z,1.6)*(.55+.9*fbm3(w.xz*.8+vec2(t*.4,w.y))));}'}));m.frustumCulled=false;scene.add(m);return m})();

/* ---------- Marcos no mundo ---------- */
const beams=[],boardM=[];
function buildMarks(){
  const bt=canvasTex(4,128,g=>{const q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'#fff0');q.addColorStop(1,'#ffff');g.fillStyle=q;g.fillRect(0,0,4,128)}),VM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}),sign=(txt,bg,fg)=>canvasTex(512,96,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font='900 64px "Saira Condensed",Impact,sans-serif';g.textAlign='center';g.fillText(txt.toUpperCase(),w/2,70)}),add=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=true;scene.add(o);return o};
  for(const e of EV){const n0=scene.children.length;
    if(e.k==='race'){const m=new THREE.Mesh(new THREE.CylinderGeometry(5.5,5.5,60,28,1,true),new THREE.MeshBasicMaterial({map:bt,color:'#ff3d6e',transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));const q=at(RID[e.road],e.from);m.position.set(e.x,samp(HS,e.x,e.z)+30,e.z);scene.add(m);beams.push(m);e.beam=m}
    if(e.k==='radar'||e.k==='drift'){const C=e.k==='radar'?'#ff3d6e':'#1cc7bd';for(const s of e.k==='drift'?[e.s,e.e]:[e.s]){const r=RID[e.road],q=at(r,s),y=samp(HS,q.x,q.z),h=Math.atan2(q.tx,q.tz),w=r.w/2+1.4,B=M4(q.x,y,q.z,0,h),f=(g,c,m)=>[g,c,B.clone().multiply(m)];add(merge([f(Box(.4,7,.4),'#26283a',M4(-w,3.5,0)),f(Box(.4,7,.4),'#26283a',M4(w,3.5,0)),f(Box(w*2+.4,.3,.4),C,M4(0,7.1,0))]),VM);addSol({x:q.x-q.tz*w,z:q.z+q.tx*w,r:.4});addSol({x:q.x+q.tz*w,z:q.z-q.tx*w,r:.4});const t=sign(e.n,C,'#fff');for(const sd of[0,Math.PI]){const p=add(new THREE.PlaneGeometry(9,1.7),new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#fff',emissiveIntensity:.35}));p.position.set(q.x+Math.sin(h+sd)*.25,y+6,q.z+Math.cos(h+sd)*.25);p.rotation.y=h+sd}}}
    if(e.k==='jump'){const r=e.r,s=new THREE.Shape([new THREE.Vector2(-9,-1.5),new THREE.Vector2(9,-1.5),new THREE.Vector2(9,r.h),new THREE.Vector2(-9,0)]),g=new THREE.ExtrudeGeometry(s,{depth:9,bevelEnabled:false});g.translate(0,0,-4.5);const t=canvasTex(128,128,(c,w,h)=>{c.fillStyle='#ffc21a';c.fillRect(0,0,w,h);c.fillStyle='#12121c';for(const y of[-20,44,108]){c.beginPath();c.moveTo(0,y);c.lineTo(64,y+34);c.lineTo(128,y);c.lineTo(128,y+24);c.lineTo(64,y+58);c.lineTo(0,y+24);c.fill()}},{rep:1});t.repeat.set(.12,.22);const m=add(g,new THREE.MeshStandardMaterial({map:t,roughness:.6}));m.position.set(r.x,r.y,r.z);m.rotation.y=r.a-Math.PI/2;m.receiveShadow=true}
    if(TF)for(const m of scene.children.slice(n0))FARO.push({m,x:e.x,z:e.z,r:e.k==='race'?2600:1000,e:e.k==='drift'?520:0})}
  const t=canvasTex(256,160,(g,w,h)=>{g.fillStyle='#6a4be0';g.fillRect(0,0,w,h);g.strokeStyle='#ffc21a';g.lineWidth=12;g.strokeRect(6,6,w-12,h-12);g.fillStyle='#fff';g.font='900 92px "Saira Condensed",Impact,sans-serif';g.textAlign='center';g.fillText('+XP',w/2,112)}),bm=new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#fff',emissiveIntensity:.25});
  for(const b of BOARDS){const m=add(Box(3.4,2.1,.14),bm);b.y=samp(T,b.x,b.z);m.position.set(b.x,b.y+1.5,b.z);m.rotation.y=b.a;m.visible=!S[BK].includes(b.i);boardM.push(m);if(TF)FARO.push({m,x:b.x,z:b.z,r:420,e:0})}}

/* ---------- Estado da partida ---------- */
const G={mode:'load',t:16.6,race:null,chain:0,chT:0,chN:'',cam:S.cv%6||0,fov:62,shake:0,prompt:null,orb:0,orP:.2,orD:7,dest:null,path:null,zone:null,jump:null,frames:0,sim:0};
const P={x:0,y:0,z:0,h:0,vx:0,vy:0,vz:0,yr:0,st:0,air:0,nit:1,gear:1,rpm:.2,slip:0,off:0,ny:V3(0,1,0),acc:0,nitOn:false,nr:{d:99,road:null},ax:0,ay:0,axT:0,ayT:0,pt:0,pv:0,rl:0,rvv:0,hh:0,hv:0,ld:[.25,.25,.25,.25],us:[0,0],dl:0,beta:0,cut:0,rv:.2,spin:0,lockF:0,dm:newDm(),pullSide:1};let car=null,hist=[];
const key={l:0,r:0,u:0,d:0,h:0,n:0,rw:0,gu:0,gd:0},my=()=>S.cars[S.cur]||{p:0,st:0};let Qc=null,Qk='';const pspec=()=>{const k=S.cur+JSON.stringify(my());if(k!==Qk){Qk=k;Qc=spec(S.cur,my())}return Qc};let Q0=null;
function setCar(i,p){const c=S.cars[i];Q0=null;if(car&&car.i===i){car.paint(p);car.dress(c?.k)}else{car?.free();car=makeCar(i,p,c?.k);scene.add(car.g);repair()}const a=adj(c);car.drop=a.al*.01;car.cam=[a.cb*1.6,a.cb*1.3]}
function place(x,z,h){Object.assign(P,{x,z,h,y:ground(x,z),vx:0,vy:0,vz:0,yr:0,st:0,air:0,ax:0,ay:0,axT:0,ayT:0,beta:0,gear:1,cut:0,slip:0,spin:0});hist=[];sk.l=[null,null];G.jump=null;G.zone=null;camSnap()}
const camSnap=()=>{G.cx=null};
const toast=(s,t=2.6)=>{$('toast').textContent=s;$('toast').classList.add('on');G.toT=t},big=(s,t=1)=>{$('big').textContent=s;G.biT=t};
function gain(c,x){S.cash+=c;const a=level();S.xp+=x;if(level()>a){S.cash+=8000;toast(`Nível ${level()}! Bônus de ${money(8000)}`,3.5);Som.play('win')}saveT=1}
const level=()=>Math.floor(Math.sqrt(S.xp/1200))+1;
function skill(n,p){G.chain+=p;G.chN=n;G.chT=2.2}
function bank(){if(G.chain>=60)gain(G.chain*.35,G.chain*.5);G.chain=0}

/* ---------- Física do carro ---------- */
function drive(dt,inp){
  const q=Q0=Q0||pspec();nearRoad(P.x,P.z,P.nr);const sf=P.sf=surface(q,Math.abs(P.v||0));P.off=P.nr.d<EDGE?0:1;
  if(P.air<=.08)chassis(dt,inp,q,sf);else{P.slip=0;P.nitOn=false;P.absOn=P.tcOn=false;P.ax*=1-dt*4;P.ay*=1-dt*4;P.h-=P.yr*dt}
  suspend(dt,q);const fx=Math.sin(P.h),fz=Math.cos(P.h);
  const g0=ground(P.x,P.z);P.x+=P.vx*dt;P.z+=P.vz*dt;const g1=ground(P.x,P.z),gv=clamp((g1-g0)/dt,-40,24);
  P.vy-=19*dt;P.y+=P.vy*dt;
  if(P.y<=g1+(P.air===0&&P.vy<gv+3.2&&P.vy>gv-6?.12:0)){if(P.air>.35){const im=Math.max(0,gv-P.vy);G.shake=Math.min(1,im*.05);P.hv-=im*.11;if(im>6)Som.play('hit',.5);for(let i=0;i<10;i++)dust(1.6)}land();P.y=g1;P.vy=gv;P.air=0}else{if(P.air===0)takeoff();P.air+=dt}
  if(g1<-1.1&&P.y<.2){for(let i=0;i<26;i++)puff(P.x+(Math.random()-.5)*4,.3,P.z+(Math.random()-.5)*4,(Math.random()-.5)*6,5+Math.random()*6,(Math.random()-.5)*6,.8,.93,1,.8,.7,-1,1.2);toast('Caiu na água. De volta para a pista.');toRoad()}
  collide();if(!Number.isFinite(P.x+P.y+P.z+P.vx+P.vy+P.vz+P.h+P.yr)){const h=hist[hist.length-1]?.p;Object.assign(P,h||{x:0,y:0,z:0,h:0});toRoad()}if(TF&&inland(P.x,P.z)<0){toast('Fim do mapa. De volta para a pista.');toRoad(1)}
  P.v=P.vx*fx+P.vz*fz;const sp=Math.abs(P.v);P.rpm+=(clamp(P.air>.1||P.spin>.3?.95*inp.th+.2:P.lock?.2+inp.th*.6:.2+.8*P.rv,.12,1)-P.rpm)*Math.min(1,dt*9);
}
function takeoff(){G.jump=null;for(const e of EV)if(e.k==='jump'&&Math.hypot(P.x-e.x,P.z-e.z)<13&&Math.hypot(P.vx,P.vz)>12){G.jump={e,x:P.x,z:P.z}}}
function land(){const a=P.air;if(G.jump&&a>.4){const e=G.jump.e;record(e,Math.round(Math.hypot(P.x-G.jump.x,P.z-G.jump.z)))}else if(a>.7&&G.mode==='free')skill('Voo',a*160);G.jump=null}
const smk=new THREE.Color();
function dust(k=1){const c=P.nr.d<EDGE&&!P.nr.road.dirt?(smk.set(car.look.sm),[smk.r*.88,smk.g*.88,smk.b*.9]):biome(P.x,P.z).sand>.5?[.88,.78,.58]:biome(P.x,P.z).dry>.4||P.nr.road?.dirt&&P.nr.d<EDGE?[.72,.45,.27]:[.6,.56,.42],s=Math.random()<.5?1:-1,fx=Math.sin(P.h),fz=Math.cos(P.h);puff(P.x-fx*1.6-fz*s*.7,P.y+.2,P.z-fz*1.6+fx*s*.7,P.vx*.12+(Math.random()-.5)*2,.7+Math.random()*1.4,P.vz*.12+(Math.random()-.5)*2,...c,.38*k,.9,2.6,.9+Math.random()*.5)}
function crash(im,nx,nz){if(im>4){hurt(im,nx,nz);G.shake=Math.min(1.1,im*.05);Som.play('hit',clamp(im/18,.3,1));if(im>9&&G.chain){G.chain=0;G.chT=0;$('chain').hidden=true}for(let i=0;i<Math.min(12,im);i++)puff(P.x-nx,P.y+.6,P.z-nz,nx*4+(Math.random()-.5)*7,2+Math.random()*4,nz*4+(Math.random()-.5)*7,1,.75,.3,.9,.12,-1,.5)}}
function push(nx,nz,d,e=.25){P.x+=nx*d;P.z+=nz*d;const vn=P.vx*nx+P.vz*nz;if(vn<0){P.vx-=nx*vn*(1+e);P.vz-=nz*vn*(1+e);P.vx*=.97;P.vz*=.97;crash(-vn,nx,nz)}}
function collide(){
  const fx=Math.sin(P.h),fz=Math.cos(P.h);
  for(const o of[1.15,-1.15]){const cx=P.x+fx*o,cz=P.z+fz*o,L=solAt(cx,cz);if(L)for(const i of L){const s=SOL[i];if(s.dead)continue;
    if(s.r){const dx=cx-s.x,dz=cz-s.z,d=Math.hypot(dx,dz),m=s.r+.95;if(d>=m||P.y>samp(T,s.x,s.z)+(s.soft?2.5:7))continue;
      if(s.soft){s.dead=1;hideInst(s.o);P.vx*=.965;P.vz*=.965;Som.play('smash');for(let k=0;k<9;k++)puff(s.x,P.y+.6,s.z,P.vx*.5+(Math.random()-.5)*7,2+Math.random()*4,P.vz*.5+(Math.random()-.5)*7,...(s.soft===2?[.7,.72,.76]:[.35,.5,.2]),.95,.3,-1,1);if(G.mode==='free')skill('Destruição',45);continue}
      push(dx/(d||1),dz/(d||1),m-d)}
    else{const px=clamp(cx,s.x0,s.x1),pz=clamp(cz,s.z0,s.z1),dx=cx-px,dz=cz-pz,d=Math.hypot(dx,dz);if(d>0&&d<.95)push(dx/d,dz/d,.95-d);else if(d===0){const a=[cx-s.x0,s.x1-cx,cz-s.z0,s.z1-cz],k=a.indexOf(Math.min(...a));push(k===0?-1:k===1?1:0,k===2?-1:k===3?1:0,a[k]+.95)}}}}
  if(TF)for(const o of[1.15,-1.15])tfHit(P.x+fx*o,P.z+fz*o);
  for(const o of[...TR,...(G.race?G.race.riv:[])]){if(!o.on||o.h===undefined)continue;const dx=P.x-o.x,dz=P.z-o.z;if(!(dx*dx+dz*dz<=40))continue;const ox=Math.sin(o.h),oz=Math.cos(o.h),l=dx*ox+dz*oz,w=-dx*oz+dz*ox,pl=(car.m.L+o.c.m.L)/2-.15-Math.abs(l),pw=(car.m.W+o.c.m.W)/2-.05-Math.abs(w);if(pl<=0||pw<=0||Math.abs(P.y-o.y)>1.6)continue;
    let nx,nz,d;if(pw<pl){const s=Math.sign(w)||1;nx=-oz*s;nz=ox*s;d=pw}else{const s=Math.sign(l)||1;nx=ox*s;nz=oz*s;d=pl}
    const ov=o.v*(o.dir||1),vx=Math.sin(o.h)*o.v,vz=Math.cos(o.h)*o.v;P.vx-=vx;P.vz-=vz;const im=-(P.vx*nx+P.vz*nz);push(nx,nz,d*.7,.1);P.vx+=vx;P.vz+=vz;o.poff=(o.poff||0)+(pw<pl?-Math.sign(w)*(d*.5+Math.max(0,im)*.06):0);if(pw>=pl)o.v=clamp(o.v+(l>0?-1:1)*Math.max(0,im)*.45,0,90);if(o.dir)o.scare=2.5}}
function toRoad(edge){let b=1e9,B=null;for(const r of G.race?[G.race.road]:ROADS)if((TF||!r.street)&&(!edge||r.cl<8)&&r.n>4)for(let i=2;i<r.n-2;i++){const d=(r.x[i]-P.x)**2+(r.z[i]-P.z)**2;if(d<b){b=d;B=[r,i]}}const[r,i]=B,h=Math.atan2(r.tx[i],r.tz[i]),f=G.race?G.race.e.dir<0:r.ow?false:edge?r.tx[i]*r.x[i]+r.tz[i]*r.z[i]>0:Math.cos(P.h-h)<0;const u=G.race?.u;const w=G.race||r.ow?0:Math.min(2.5,r.w*.24);place(r.x[i]-r.tz[i]*w*(f?-1:1),r.z[i]+r.tx[i]*w*(f?-1:1),h+(f?Math.PI:0));if(G.race){G.race.u=u}}

/* ---------- Trânsito ---------- */
const TR=[],NT=()=>G.race?0:[8,12,15][S.q],qa={};
function follow(o,dt,r,s,dir,off){const q=at(r,s,qa);o.x=q.x-q.tz*off*dir;o.z=q.z+q.tx*off*dir;const h=Math.atan2(q.tx*dir,q.tz*dir);o.h=o.h===undefined?h:o.h+ang(h-o.h)*Math.min(1,dt*9);o.y=samp(HS,o.x,o.z)+.11;o.k=q.k}
const Q1=new THREE.Quaternion(),Mx=new THREE.Matrix4(),va=V3(),vb=V3(),vc=V3();
function pose(c,x,y,z,h,n,k=1,dt=1){const fx=Math.sin(h),fz=Math.cos(h);vc.copy(n);va.set(fx,0,fz);va.addScaledVector(vc,-va.dot(vc)).normalize();vb.crossVectors(vc,va);Mx.makeBasis(vb,vc,va);Q1.setFromRotationMatrix(Mx);if(k<1)c.g.quaternion.slerp(Q1,k);else c.g.quaternion.copy(Q1);c.g.position.set(x,y,z)}
const nrm=(x,z,h,f=ground,L=1.3,W=.75)=>{const s=Math.sin(h),c=Math.cos(h),a=f(x+s*L,z+c*L)-f(x-s*L,z-c*L),b=f(x-c*W,z+s*W)-f(x+c*W,z-s*W);return V3(s*L*2,a,c*L*2).cross(V3(-c*W*2,b,s*W*2)).multiplyScalar(-1).normalize()};
const roadH=(x,z)=>samp(HS,x,z);
function lights(o,br){o.c.brake.emissiveIntensity=br?2.4:nightK*.9;o.c.head.emissiveIntensity=nightK*2.2}
function traffic(dt){
  while(TR.length<NT()){const m=TR.length,c=makeCar(m%6===5?[100,105,107,111,116,120][Math.floor(Math.random()*6)]:Math.floor(Math.random()*30),Math.floor(Math.random()*PAINT.length));c.g.visible=false;carLow(c.i,c.G);scene.add(c.g);TR.push({c,on:false})}
  TR.forEach((o,i)=>{if(i>=NT()){o.on=false;o.c.g.visible=false;return}
    if(!o.on||Math.hypot(o.x-P.x,o.z-P.z)>620){for(let k=0;k<6;k++){if(TF){if(tfSpawn(o))break;continue}const r=pick2(ROADS.filter(r=>!r.dirt&&r.id!=='festa')),s=Math.random()*r.len,q=at(r,s,{}),d=Math.hypot(q.x-P.x,q.z-P.z);if(d<(o.on===undefined?60:230)||d>560)continue;o.r=r;o.s=s;o.dir=Math.random()<.5?1:-1;o.v=o.vt=13+Math.random()*9;o.h=undefined;o.poff=0;o.on=true;break}if(!o.on)return}
    const vt=o.r.street?TF?8.5:10:Math.min(o.vt,Math.sqrt(5/Math.max(.0004,Math.abs(o.k||0)))),dx=P.x-o.x,dz=P.z-o.z,ah=dx*Math.sin(o.h||0)+dz*Math.cos(o.h||0),wd=Math.abs(-dx*Math.cos(o.h||0)+dz*Math.sin(o.h||0));let t=vt;if(ah>0&&ah<20&&wd<2)t=0;if(o.scare>0){o.scare-=dt;t=0}
    o.v+=clamp(t-o.v,-12*dt,4*dt);o.s+=o.v*o.dir*dt;if(TF&&(o.dir>0?o.s>o.r.len-1:o.s<1)&&tfTurn(o)){}else if(!o.r.closed&&(o.s<3&&o.dir<0||o.s>o.r.len-3&&o.dir>0)){if(o.r.ow){o.on=false;o.c.g.visible=false;return}o.on=false;o.c.g.visible=Math.hypot(dx,dz)<200;if(o.c.g.visible){o.on=true;o.s=clamp(o.s,3.1,o.r.len-3.1);o.dir*=-1;o.h=undefined}return}
    o.poff*=1-Math.min(1,dt*.7);follow(o,dt,o.r,o.s,o.dir,(o.r.ow?o.ln*o.r.w*.22:o.r.w*.24)+clamp(o.poff||0,-5,5));if(o.jx||o.jz){const k=Math.exp(-dt*2.2);o.jx*=k;o.jz*=k;o.x+=o.jx;o.z+=o.jz}o.c.g.visible=true;pose(o.c,o.x,o.y,o.z,o.h,nrm(o.x,o.z,o.h,roadH));o.c.wheels(o.v,0,dt);lights(o,t<o.v-1);
    // fininha
    const d=Math.hypot(dx,dz);if(d<4.4&&Math.abs(ah)<2.5&&wd>1.7&&Math.hypot(P.vx,P.vz)>24&&!(o.nm>G.sim)){o.nm=G.sim+3;skill('Fininha',180)}})}
const pick2=a=>a[Math.floor(Math.random()*a.length)];
/* na cidade real, o trânsito nasce em volta do jogador e vira nas esquinas */
const sN={d:99,road:null};
function tfSpawn(o){const a=Math.random()*TAU,d=(o.on===undefined?90:240)+Math.random()*300,n=nearRoad(P.x+Math.sin(a)*d,P.z+Math.cos(a)*d,sN),r=n.road;if(!r||r.dirt||r.cl>6||n.s<4||n.s>r.len-4)return false;const q=at(r,n.s,{});if(Math.hypot(q.x-P.x,q.z-P.z)<(o.on===undefined?60:200))return false;Object.assign(o,{r,s:n.s,dir:r.ow||Math.random()<.5?1:-1,ln:Math.random()<.5?1:-1,h:undefined,poff:0,on:true,jx:0,jz:0,vt:11+Math.random()*7});o.v=r.street?8:o.vt;return true}
function tfTurn(o){const e=o.dir>0?o.r.n-1:0,L=o.r.jn?.[e];if(!L)return false;const c=[];for(const[r,i]of L){if(r===o.r||r.dirt||r.cl>6)continue;if(r.s[i]<r.len-9)c.push([r,i,1]);if(!r.ow&&r.s[i]>9)c.push([r,i,-1])}if(!c.length)return false;const[r,i,d]=pick2(c),x=o.x-(o.jx||0),z=o.z-(o.jz||0),ox=o.x,oz=o.z;o.r=r;o.dir=d;o.s=r.s[i]+d*1.5;const q=at(r,o.s,{}),f=(r.ow?o.ln*r.w*.22:r.w*.24);o.jx=ox-(q.x-q.tz*f*d);o.jz=oz-(q.z+q.tx*f*d);o.v=Math.min(o.v,6);return true}

/* ---------- Corridas ---------- */
const PAY=[1,1.25,1.6,2.1,2.8,3.6,4.5];
const DF=['Tranquilo','Arretado','Virado'];
function startRace(e){fade(()=>{endRace();repair();const r=RID[e.road];TR.forEach(o=>{o.on=false;o.c.g.visible=false});G.t0=G.t;if(e.night)G.t=22.5;
  const R=G.race={e,road:r,u:0,s:e.from,t:-3.6,riv:[],pos:6,best:0,lap:1,off:0,done:false};const m=[],pi=piOf(S.cur,my());R.cl=clsOf(pi);const near=CARS.map((c,i)=>i).filter(i=>i!==S.cur&&(!r.dirt||CARS[i].off>.42)).sort((a,b)=>Math.abs(piOf(a)-pi)-Math.abs(piOf(b)-pi)).slice(0,14);while(m.length<5)m.push(near.splice(Math.floor(Math.random()*near.length),1)[0]);
  // rival mais fraco compra peças da mesma oficina até chegar perto dos pontos do jogador
  const prep=i=>{const c={p:0,u:{}};for(let n=0;n<24&&piOf(i,c)<pi-6;n++){const k=['mot','pes','sus','tur','fre','esc','cam','nit'][n%8];c.u[k]=Math.min(3,(c.u[k]||0)+1);if(n===8&&!r.dirt)c.u.pn=2}return c};
  m.forEach((i,k)=>{const c=makeCar(i,i<30?(i+k*3)%PAINT.length:k%2?PAL[(i*7+k*5)%PAL.length]:CARS[i].pc);carLow(i,c.G);scene.add(c.g);R.riv.push({c,q:spec(i,prep(i)),on:true,u:9+k*8,v:0,off:(k%2?1:-1)*(TF?1.7:2.6),to:(k%2?1:-1)*(TF?1.7:2.6),poff:0,sk:1-.014*(4-k),i})});
  const q=at(r,e.from);{const w=TF?1.7:2.6;place(q.x+q.tz*w*e.dir,q.z-q.tx*w*e.dir,e.h)}P.nit=.5;G.dest=null;setMode('race');rivals(0);big('');bank();$('chain').hidden=true})}
const rs2=(R,u)=>R.e.from+R.e.dir*u;
function rivals(dt){const R=G.race,k=[.7,.8,.91][S.diff],wet=1-.13*WU.uWet.value;
  for(const o of R.riv){const q=o.q,gap=R.u-o.u,band=clamp(1+gap/6000,.97,1.03),K=k*o.sk*band,mu=(R.road.dirt?mix(.76,.96,q.off):1)*wet,vm=q.vmax*(R.road.dirt?mix(.82,.95,q.off):1)*Math.min(1,.12+K*.9),la=(q.la+q.df*Math.min(o.v*o.v,6400))*mu*K*K;let vt=vm;for(let d=0;d<150;d+=14){const c=Math.abs(at(R.road,rs2(R,o.u+d),qa).k);vt=Math.min(vt,Math.sqrt(la/Math.max(.0003,c)+2*9*d))}
    if(o.fin)vt=Math.min(vt,18);
    // desvia de quem está na frente
    for(const x of[...R.riv,{u:R.u,off:R.lat||0,v:P.v||0}]){if(x===o)continue;const g=x.u-o.u;if(g>0&&g<16&&Math.abs(x.off-o.off)<2.3){o.to=clamp(x.off+(x.off>0?-3.6:3.6),-R.road.w/2+1.4,R.road.w/2-1.4);if(g<6.5)vt=Math.min(vt,x.v)}}
    if(R.t>0)o.v+=clamp(vt-o.v,-15*dt,Math.max(.2,pull(q,o.v,vm,mu)*Math.min(1,K))*dt);o.br=vt<o.v-1.5;if(o.poff){o.off=clamp(o.off+o.poff*.4,-R.road.w/2,R.road.w/2);o.poff*=.5}o.off+=clamp(o.to-o.off,-1,1)*dt*2.4;if(Math.random()<dt*.15)o.to=(Math.random()-.5)*(R.road.w-4);
    o.u+=o.v*dt;if(!o.fin&&o.u>=R.e.len)o.fin=R.t;const w=o.off;follow(o,dt,R.road,rs2(R,o.u),R.e.dir,w);const n=o.nn=o.nn||V3(0,1,0);n.lerp(nrm(o.x,o.z,o.h,roadH),Math.min(1,dt*10+.1)).normalize();pose(o.c,o.x,o.y,o.z,o.h,n);o.c.wheels(o.v,0,dt);lights(o,o.br);
    const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<4&&o.pas!==(gap>0)){if(o.pas===false&&R.t>4)skill('Ultrapassagem',220);o.pas=gap>0}else if(d>=4)o.pas=gap>0}}
function proj(r,x,z,s0,win){let b=1e9,B=s0;const st=6;for(let d=-win;d<=win;d+=st){const q=at(r,s0+d,qa),e=(q.x-x)**2+(q.z-z)**2;if(e<b){b=e;B=s0+d}}for(let d=-5;d<=5;d++){const q=at(r,B+d*.9,{}),e=(q.x-x)**2+(q.z-z)**2;if(e<b){b=e;B+=d*.9;}}const q=at(r,B,qa);return{s:B,d:Math.sqrt(b),lat:-(x-q.x)*q.tz+(z-q.z)*q.tx}}
function raceStep(dt){const R=G.race;if(!R)return;const a=Math.ceil(R.t);R.t+=dt;const b=Math.ceil(R.t);if(R.t<0||a<=0&&a!==b&&R.t<.1){if(b!==a&&b<0&&b>=-3){big(String(-b),1);Som.play('beep')}}if(a<=0&&R.t>=0&&!R.go){R.go=1;big('Vai!',.9);Som.play('go')}
  rivals(dt);if(R.done)return;const p=proj(R.road,P.x,P.z,R.s,42);R.lat=p.lat*R.e.dir;if(p.d<32){R.u+=(p.s-R.s)*R.e.dir;R.s=p.s;R.off=0}else{R.off+=dt;if(R.off>1&&R.off-dt<=1)toast(document.body.classList.contains('tc')?'Você saiu do percurso. Na pausa dá para voltar.':'Você saiu do percurso. Aperte T para voltar.')}
  R.pos=1+R.riv.filter(o=>o.fin||o.u>R.u).length;if(R.e.laps){const l=clamp(Math.floor(R.u/R.road.len)+1,1,R.e.laps);if(l>R.lap){R.lap=l;big(l===R.e.laps?'Última volta':'Volta '+l,1.4)}}
  const q=at(R.road,rs2(R,R.u),qa);if((P.vx*q.tx+P.vz*q.tz)*R.e.dir<-6){R.wr=(R.wr||0)+dt;if(R.wr>1.2){big('Contramão',.3)}}else R.wr=0;
  if(R.u>=R.e.len){R.done=true;finish()}}
function finish(){const R=G.race,e=R.e,tm=R.t,pay=Math.round(e.pay*[1,.7,.5,.32,.24,.18][R.pos-1]*[.8,1,1.35][S.diff]*PAY[R.cl]*AID[S.as].pay/100)*100,o=S.ev[e.id]||{pos:9,time:1e9},rec=R.t<o.time;S.ev[e.id]={pos:Math.min(o.pos,R.pos),time:Math.min(o.time,R.t)};bank();gain(pay,pay*.12);save();Som.play(R.pos<4?'win':'go');
  const all=[...R.riv.map(r=>({n:r.c.m.name,t:r.fin||R.t+(e.len-r.u)/Math.max(18,r.v||30)*1.05})),{n:'Você, de '+car.m.short,t:R.t,me:1}].sort((a,b)=>a.t-b.t);
  big(R.pos===1?'Vitória!':R.pos+'º lugar',2);G.finT=2;G.res=()=>{$('rt').textContent=R.pos===1?'Vitória!':R.pos+'º lugar';$('rp').textContent=`${e.n}. Tempo ${fmt(tm)}${rec?', seu melhor até agora':', melhor '+fmt(o.time)}. Prêmio de ${money(pay)}.`;$('rl').innerHTML=all.map((a,i)=>`<li class="${a.me?'me':''}"><span>${i+1}º</span><span>${a.n}</span><span>${fmt(a.t)}</span></li>`).join('');setMode('result')}}
function endRace(){const R=G.race;if(!R)return;R.riv.forEach(o=>o.c.free());if(R.e.night)G.t=G.t0;repair();G.race=null;G.res=null;G.finT=0}

/* ---------- Radares, drift, rampas e placas ---------- */
function record(e,v){const o=S.ev[e.id]||{best:0},a=e.st.filter(x=>o.best>=x).length,b=e.st.filter(x=>v>=x).length;const rec=v>o.best;if(rec)S.ev[e.id]={best:v};toast(`${e.n}: ${v.toLocaleString('pt-BR')} ${e.u}${rec?', recorde':''}. ${b} de 3 estrelas`,3.4);if(b>a)gain((b-a)*2500,(b-a)*400);Som.play(b?'ok':'beep');save()}
let lx=0,lz=0;
function zones(dt){
  const sp=Math.hypot(P.vx,P.vz);let pr=null;
  if(P.slip>.25&&sp>10&&P.air===0&&Math.abs(P.beta)>.16){const v=sp*Math.min(1,Math.abs(P.beta)*1.6)*dt*7;G.chain+=v;G.chN='Drift';G.chT=1.6;if(G.zone)G.zone.p+=v*2.2}
  if(sp>58&&G.mode==='free'&&P.nr.d<0){G.vsT=(G.vsT||0)+dt;if(G.vsT>4){G.vsT=0;skill('Alta velocidade',150)}}else G.vsT=0;
  if(!G.race){for(const e of EV){const dx=P.x-e.x,dz=P.z-e.z,d2=dx*dx+dz*dz;
      if(e.k==='race'){if(d2<200&&sp<34)pr=e}
      else if(e.k==='radar'){const fx=Math.sin(e.h),fz=Math.cos(e.h),l=dx*fx+dz*fz,l0=(lx-e.x)*fx+(lz-e.z)*fz;if(d2<400&&l<0!==l0<0&&Math.abs(-dx*fz+dz*fx)<9&&sp>8)record(e,kmh(sp))}
      else if(e.k==='drift'){if(!G.zone&&P.nr.d<2&&P.nr.road===RID[e.road]&&P.nr.s>e.s&&P.nr.s<e.e&&sp>8&&(Math.abs(P.nr.s-e.s)<9||Math.abs(P.nr.s-e.e)<9)){G.zone={e,p:0,o:0};toast(e.n+': ande de lado!')}}}
    if(G.zone){const z=G.zone,i=P.nr.road===RID[z.e.road]&&P.nr.d<9&&P.nr.s>z.e.s-3&&P.nr.s<z.e.e+3;z.o=i?0:z.o+dt;if(z.o>.35){G.zone=null;record(z.e,Math.round(z.p))}}}
  G.prompt=pr;for(const b of BOARDS)if(Math.abs(P.x-b.x)<2.6&&Math.abs(P.z-b.z)<2.6&&boardM[b.i].visible){boardM[b.i].visible=false;S[BK].push(b.i);for(let k=0;k<16;k++)puff(b.x,b.y+1.5,b.z,P.vx*.5+(Math.random()-.5)*9,2+Math.random()*5,P.vz*.5+(Math.random()-.5)*9,.5,.36,.95,1,.35,-1,1.1);Som.play('ok');gain(1000,300);toast(`Placa ${S[BK].length} de ${BOARDS.length}: ${money(1000)}`);save()}
  lx=P.x;lz=P.z;if(G.chT>0){G.chT-=dt;if(G.chT<=0)bank()}}

/* ---------- GPS ---------- */
let NODE=null;
function graph(){NODE=[];if(TF){for(const r of ROADS){r.b0=NODE.length;for(let i=0;i<r.n;i++)NODE.push({x:r.x[i],z:r.z[i],r,e:[]});for(let i=1;i<r.n;i++){NODE[r.b0+i].e.push(r.b0+i-1);if(!r.ow)NODE[r.b0+i-1].e.push(r.b0+i)}}for(const L of JN.values())for(const[a,i]of L)for(const[b,j]of L)if(a!==b||i!==j)NODE[a.b0+i].e.push(b.b0+j);return}const base=[];let n=0;for(const r of ROADS){base.push(n);for(let i=0;i<r.n;i++)NODE.push({x:r.x[i],z:r.z[i],r,e:[]});n+=r.n}ROADS.forEach((r,a)=>{for(let i=0;i<(r.closed?r.n:r.n-1);i++){const p=base[a]+i,q=base[a]+(i+1)%r.n;NODE[p].e.push(q);NODE[q].e.push(p)}for(let b=a+1;b<ROADS.length;b++){const q=ROADS[b];for(let i=0;i<r.n;i++)for(let k=0;k<q.n;k++)if(Math.abs(r.x[i]-q.x[k])<6&&Math.abs(r.z[i]-q.z[k])<6){NODE[base[a]+i].e.push(base[b]+k);NODE[base[b]+k].e.push(base[a]+i)}}})}
const nearN=(x,z)=>{let b=1e12,B=0;NODE.forEach((n,i)=>{const d=(n.x-x)**2+(n.z-z)**2;if(d<b){b=d;B=i}});return B};
function routeTo(x,z){if(!NODE)graph();const a=nearN(P.x,P.z),b=nearN(x,z),D=new Float64Array(NODE.length).fill(1e12),F=new Int32Array(NODE.length).fill(-1),H=[[0,b]];D[b]=0;
  while(H.length){const[d,i]=H[0],l=H.pop();if(H.length){let k=0;H[0]=l;for(;;){let c=2*k+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=H[k][0])break;[H[c],H[k]]=[H[k],H[c]];k=c}}if(d>D[i])continue;if(i===a)break;for(const j of NODE[i].e){const nd=d+Math.hypot(NODE[i].x-NODE[j].x,NODE[i].z-NODE[j].z)*(NODE[j].r.dirt?1.4:NODE[j].r.street?TF?1.5:1.2:1);if(nd<D[j]){D[j]=nd;F[j]=i;let k=H.push([nd,j])-1;while(k&&H[(k-1)>>1][0]>H[k][0]){const p=(k-1)>>1;[H[p],H[k]]=[H[k],H[p]];k=p}}}}
  const p=[];for(let i=a;i>=0;i=F[i])p.push(NODE[i]);return p}
function setDest(x,z,n){G.dest={x,z,n,i:0};G.path=routeTo(x,z);toast('Rota traçada: '+n)}
let gpsT=0;
function gps(dt){let n=0;const put=(x,z,tx,tz,c)=>{if(n>=RN)return;const y=ground(x,z)+.07,rx=-tz*.62,rz=tx*.62,k=n*9;rl.p[k]=x+rx-tx*.7;rl.p[k+2]=z+rz-tz*.7;rl.p[k+1]=ground(x+rx,z+rz)+.07;rl.p[k+3]=x-rx-tx*.7;rl.p[k+5]=z-rz-tz*.7;rl.p[k+4]=ground(x-rx,z-rz)+.07;rl.p[k+6]=x+tx*1.1;rl.p[k+8]=z+tz*1.1;rl.p[k+7]=y;for(let i=0;i<3;i++)rl.c.set(c,k+i*3);n++};
  const R=G.race;if(R&&!R.done&&S.line){const q=pspec(),v=Math.max(10,P.v||0),la=q.la*.9*(R.road.dirt?mix(.76,.96,q.off):1)*(1-.13*WU.uWet.value);for(let d=10;d<250&&n<RN;d+=6){const u=Math.ceil(R.u/6)*6+d;if(u>R.e.len)break;const a=at(R.road,rs2(R,u),qa);let nd=99;for(let f=0;f<60;f+=12)nd=Math.min(nd,Math.sqrt(la/Math.max(.0003,Math.abs(at(R.road,rs2(R,u+f),{}).k))+18*f));const sp=Math.sqrt(Math.max(0,v*v-2*11*Math.max(0,d-20))),x=clamp((Math.max(sp,Math.min(v,nd+9))-nd)/9,-1,1);put(a.x,a.z,a.tx*R.e.dir,a.tz*R.e.dir,v<nd?[.1,.75,1]:x>.3?[1,.08,.1]:[1,.7,.05])}}
  else if(G.dest&&G.path){const D=G.dest,p=G.path;gpsT-=dt;let b=1e12,B=D.i;for(let i=D.i;i<Math.min(p.length,D.i+60);i++){const d=(p[i].x-P.x)**2+(p[i].z-P.z)**2;if(d<b){b=d;B=i}}D.i=B;if(b>3600&&gpsT<0){gpsT=2.5;G.path=routeTo(D.x,D.z);D.i=0}
    if(Math.hypot(P.x-D.x,P.z-D.z)<24||p.length-B<4){toast('Você chegou: '+D.n);G.dest=null}else for(let i=B+2;i<Math.min(p.length-1,B+56);i++){const tx=p[i+1].x-p[i].x,tz=p[i+1].z-p[i].z,l=Math.hypot(tx,tz);if(l>2)put(p[i].x,p[i].z,tx/l,tz/l,[.1,.65,1])}}
  rl.g.setDrawRange(0,n*3);if(n)rl.g.attributes.position.needsUpdate=rl.g.attributes.color.needsUpdate=true}

/* ---------- Câmera ---------- */
const cT=V3(),spot=new THREE.SpotLight('#fff1d6',0,150,.55,.75,1.4);scene.add(spot,spot.target);
function camera(dt){cam.up.set(0,1,0);const inn=G.cam===2&&!OUT.includes(G.mode);cabin(inn);cam.near=inn?.12:.35;
  const f=V3(Math.sin(P.h),0,Math.cos(P.h)),v=Math.hypot(P.vx,P.vz);
  if(['title','garage','photo','result'].includes(G.mode)){if(G.mode!=='photo'&&!still&&!drag)G.orb+=dt*(G.mode==='garage'?.07:.13);const gr=G.mode==='garage',P0=P,B=gr?{x:0,y:SY,z:0}:P0,d=G.mode==='title'?8.6:gr?Math.max(9,(innerWidth>700?12.6*innerHeight/Math.max(300,innerWidth-460):9.4*innerHeight/innerWidth*.62))+(car.m.L-4.4)*1.4:G.orD,s=0,a=G.orb,e=G.mode==='photo'||gr?G.orP:.2;cam.position.set(B.x+Math.sin(a)*Math.cos(e)*d,0,B.z+Math.cos(a)*Math.cos(e)*d);cam.position.y=gr?SY+Math.max(.25,.7+Math.sin(e)*d):Math.max(ground(cam.position.x,cam.position.z)+.5,B.y+.7+Math.sin(e)*d);const lk=gr?.55:.75;
    cT.set(B.x+Math.cos(a)*s,B.y+lk,B.z-Math.sin(a)*s);if(G.mode==='title'&&innerWidth>700)cT.set(P.x-Math.cos(a)*2.4,P.y+1.5,P.z+Math.sin(a)*2.4);if(gr){const w=innerWidth,h=innerHeight;w>700?cam.setViewOffset(w,h,Math.min(460,w)/2,0,w,h):cam.setViewOffset(w,h,0,h*.32,w,h)}cam.fov=innerWidth<innerHeight?gr?48:62:gr?34:46;cam.lookAt(cT);cam.updateProjectionMatrix();G.cx=null;return}
  const vd=v>5&&P.v>0?ang(Math.atan2(P.vx,P.vz)-P.h)*.55:0,ha=P.h+vd;
  if(!carCam(dt,v)){const D=[6,8.6,0,0,0,15][G.cam]+clamp(v/70,0,1)*.9+(P.nitOn?.7:0),Hh=[2.05,3,0,0,0,10][G.cam];if(G.cx==null){G.ca=ha;G.cx=1;G.cy=P.y;G.cd=D}G.ca+=ang(ha-G.ca)*Math.min(1,dt*(4.2+v*.05));G.cy+=(P.y-G.cy)*Math.min(1,dt*14);G.cd+=(D-G.cd)*Math.min(1,dt*3);let x=P.x-Math.sin(G.ca)*G.cd,z=P.z-Math.cos(G.ca)*G.cd;if(TF&&G.cam<2){let k=1;while(k>.45&&inB(P.x-Math.sin(G.ca)*G.cd*k,P.z-Math.cos(G.ca)*G.cd*k,.5))k-=.08;G.ck=G.ck||1;G.ck+=(k-G.ck)*Math.min(1,dt*(k<G.ck?12:3));x=P.x-Math.sin(G.ca)*G.cd*G.ck;z=P.z-Math.cos(G.ca)*G.cd*G.ck}cam.position.set(x,Math.max(G.cy+Hh,ground(x,z)+.9),z);cT.set(P.x+Math.sin(G.ca)*3,G.cy+1.15,P.z+Math.cos(G.ca)*3);G.fov+=(58+clamp(v/75,0,1)*20+(P.nitOn?7:0)-G.fov)*Math.min(1,dt*3)}
  if(G.shake>0&&!still){cam.position.x+=(Math.random()-.5)*G.shake*.4;cam.position.y+=(Math.random()-.5)*G.shake*.4}if(!still&&v>45)cam.position.y+=(Math.random()-.5)*(v-45)*.0011;
  cam.fov=innerWidth<innerHeight?G.fov+12:G.fov;cam.lookAt(cT);cam.updateProjectionMatrix()}
function world(dt){
  if(simOn()||G.mode==='title'){const w=S.wx?S.wx-1:sst(.6,.72,noise(G.sim/75+3.3,7.7));rain+=clamp(w-rain,-dt*.12,dt*.12);if(rain<.002)rain=0}WU.uWet.value+=clamp(Math.min(1,rain*1.4)-WU.uWet.value,-dt*.035,dt*.16);WU.uRain.value=rain;WU.uTm.value+=dt;rainM.visible=rain>.03;rainM.material.uniforms.a.value=rain*mix(1,.5,nightK);rainM.material.uniforms.vel.value.set(simOn()?P.vx:0,0,simOn()?P.vz:0);
  motes.material.uniforms.n.value=nightK;motes.visible=S.q>0&&rain<.2;cones.visible=S.q>0&&nightK>.15;if(cones.visible){cones.position.copy(car.g.position);cones.quaternion.copy(car.g.quaternion);cones.material.uniforms.a.value=nightK*(.1+rain*.16)}
  sky.position.copy(cam.position);SKY.tm.value+=dt;waterN.offset.x+=dt*.004;waterN.offset.y+=dt*.0025;
  const tx=.0733*2;sunL.target.position.set(Math.round(P.x/tx)*tx,P.y,Math.round(P.z/tx)*tx);sunL.position.copy(sunL.target.position).addScaledVector(sunL.dir,210);
  visFrame();
  moveGrass(P.x+Math.sin(P.h)*22,P.z+Math.cos(P.h)*22);BALL.forEach((b,i)=>{b.position.y+=Math.sin(G.sim*.3+i)*.01;b.rotation.y+=dt*.04});beams.forEach((b,i)=>{b.visible=!G.race;b.material.opacity=.42+.16*Math.sin(G.sim*2+i)});
  const f=V3(0,0,1).applyQuaternion(car.g.quaternion);spot.intensity=nightK*1500;spot.position.set(P.x+f.x*1.9,P.y+.95,P.z+f.z*1.9);spot.target.position.set(P.x+f.x*26,P.y+f.y*26-.8,P.z+f.z*26)}

/* ---------- Placar ---------- */
const mapC=document.createElement('canvas'),MS=TF?2560:1024,mp=v=>(v+SIZE/2)/SIZE*MS;
function drawMapBase(){if(TF)return tfMapBase();mapC.width=mapC.height=MS;const g=mapC.getContext('2d'),im=g.createImageData(MS,MS),c=new THREE.Color(),K={s:col('#ecd6a0'),g:col('#6da347'),d:col('#cb8a50'),r:col('#93583d'),w:col('#3f8039')};for(let j=0;j<MS;j+=2)for(let i=0;i<MS;i+=2){const x=i/MS*SIZE-SIZE/2,z=j/MS*SIZE-SIZE/2,h=samp(T,x,z);let r=13,q=57,b=71;if(h>.2){const B=biome(x,z);c.copy(K.g).lerp(K.w,B.wood).lerp(K.d,B.dry).lerp(K.r,sst(40,120,h)*.8).lerp(K.s,B.sand);const l=clamp(.92+(samp(T,x-8,z-8)-samp(T,x+8,z+8))*.035,.55,1.25);c.convertLinearToSRGB();r=c.r*255*l;q=c.g*255*l;b=c.b*255*l}else if(h>-4){r=24;q=110;b=122}for(const[a,d]of[[0,0],[1,0],[0,1],[1,1]]){const k=((j+d)*MS+i+a)*4;im.data[k]=r;im.data[k+1]=q;im.data[k+2]=b;im.data[k+3]=255}}g.putImageData(im,0,0);
  g.lineJoin='round';for(const ps of[0,1])for(const r of ROADS){g.strokeStyle=ps?(r.dirt?'#f3c391':'#fff'):'#12121c';g.lineWidth=(r.street?1.6:r.dirt?2.4:3.2)+(ps?0:2);g.beginPath();r.x.forEach((x,i)=>g.lineTo(mp(x),mp(r.z[i])));if(r.closed)g.closePath();g.stroke()}}
/* mapa da cidade real: relevo e bairros em baixa resolução, ruas por cima */
function tfMapBase(){const n=288,q=cvs(n,n,()=>{}),h=q.getContext('2d'),im=h.createImageData(n,n),A=[[126,168,84],[70,128,66],[196,184,158]];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5)*32-SIZE/2,z=(j+.5)*32-SIZE/2,B=tfRas(x,z),l=clamp(1+(samp(HS,x-24,z-24)-samp(HS,x+24,z+24))*.02,.6,1.25),k=(j*n+i)*4;for(let c=0;c<3;c++)im.data[k+c]=mix(mix(A[0][c],A[1][c],B.wood),A[2][c],sst(.08,.4,B.urb))*l;im.data[k+3]=255}h.putImageData(im,0,0);
  mapC.width=mapC.height=MS;const g=mapC.getContext('2d');g.imageSmoothingEnabled=true;g.drawImage(q,0,0,MS,MS);g.lineJoin=g.lineCap='round';const poly=(P,c)=>{g.fillStyle=c;g.beginPath();for(const[x,z]of P)g.lineTo(mp(x),mp(z));g.fill()};for(const p of PK)poly(p.P,p.k===3?'#93a88a':'#6fb552');for(const q of LK)poly(q.P,'#3f8fb0');for(const[w,a]of TFD.agua){g.strokeStyle='#3f8fb0';g.lineWidth=w>9?7:1.6;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(mp(a[i]),mp(a[i+1]));g.stroke()}
  g.fillStyle='#8d8474';for(let i=0;i<HX.x.length;i++){if(HX.w[i]*HX.d[i]<300)continue;const s=HX.s[i],c=HX.c[i],w=HX.w[i]/2,d=HX.d[i]/2;g.beginPath();for(const[u,v]of[[w,d],[-w,d],[-w,-d],[w,-d]])g.lineTo(mp(HX.x[i]+u*c+v*s),mp(HX.z[i]-u*s+v*c));g.fill()}
  for(const ps of[0,1])for(const lv of[2,1,0])for(const r of ROADS){if((r.cl===0?0:r.cl<4?1:2)!==lv)continue;g.strokeStyle=ps?(r.dirt?'#e3bd90':lv===0?'#ffd24a':'#fff'):'#4b4a52';g.lineWidth=[4.2,3,1.5][lv]+(ps?0:lv===2?.7:1.6);g.beginPath();for(let i=0;i<r.n;i++)g.lineTo(mp(r.x[i]),mp(r.z[i]));g.stroke()}}
function tfLabels(g,r,X,Y,lab){const see=(x,z)=>X(x)>-40&&X(x)<r.width+40&&Y(z)>-10&&Y(z)<r.height+10,used=[],put=(t,x,z,f,c,dy=0)=>{if(!see(x,z))return;g.font=f;const w=g.measureText(t).width/2+5,a=X(x),b=Y(z)+dy;if(used.some(u=>Math.abs(u[0]-a)<u[2]+w&&Math.abs(u[1]-b)<17))return;used.push([a,b,w]);g.textAlign='center';g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#12121c';g.strokeText(t,a,b);g.fillStyle=c;g.fillText(t,a,b)};
  for(const[n,x,z,s]of TFD.marcos)if((s||MZ.k>2)&&see(x,z)){g.fillStyle='#1d5f94';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(X(x),Y(z),5.5,0,7);g.fill();g.stroke();if(MZ.k>1.7)put(n,x,z,'700 14px "Saira Condensed",sans-serif','#bfe3ff',-10)}
  for(const[n,x,z]of TFD.bairros)put(n,x,z,'900 '+(MZ.k>3?17:14)+'px "Saira Condensed",sans-serif','#fff')}
/* saída: a avenida mais perto da Praça da Bíblia */
function tfStart(){let b=1e9,B=null;for(const r of ROADS)if(r.cl<4&&r.len>120)for(let i=3;i<r.n-3;i++){const d=(r.x[i]+271)**2+(r.z[i]+417)**2;if(d<b&&d>900){b=d;B=[r,i]}}const[r,i]=B;return at(r,r.s[i],{})}
const IC={race:['#ff3d6e','M-5-6v13M-5-6h10l-3 3 3 3h-10'],radar:['#ff8a1c','M-6 4a6 6 0 1 1 12 0M0 4l3-5'],drift:['#1cc7bd','M-5 6c0-6 8-4 8-11M0 6c0-5 6-4 6-9'],jump:['#ffc21a','M-7 5h13v-9z']};
function icon(g,e,x,y,s=1,rot=0){const[c,d]=IC[e.k];g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.fillStyle='#12121c';g.beginPath();g.arc(0,0,13,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(0,0,11,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2.2;g.lineJoin='round';g.stroke(new Path2D(d));g.restore()}
const mg=$('mini').getContext('2d'),dg=$('dial').getContext('2d');
function mini(){const g=mg,s=380,z=1.5+(1-clamp(Math.hypot(P.vx,P.vz)/60,0,1))*1.1,f=P.h-Math.PI;g.save();g.clearRect(0,0,s,s);g.beginPath();g.arc(s/2,s/2,s/2,0,7);g.clip();g.fillStyle='#0d3947';g.fillRect(0,0,s,s);g.translate(s/2,s*.62);g.rotate(f);g.scale(z*2,z*2);g.translate(-mp(P.x),-mp(P.z));g.drawImage(mapC,0,0);
  if(G.dest&&G.path){g.strokeStyle='#23a8ff';g.lineWidth=4;g.beginPath();for(let i=G.dest.i;i<G.path.length;i++)g.lineTo(mp(G.path[i].x),mp(G.path[i].z));g.stroke()}
  if(G.race){const R=G.race;g.strokeStyle='#23a8ff';g.lineWidth=4;g.beginPath();for(let d=0;d<Math.min(700,R.e.len-R.u);d+=20){const q=at(R.road,rs2(R,R.u+d),qa);g.lineTo(mp(q.x),mp(q.z))}g.stroke();for(const o of R.riv){g.fillStyle='#ff3d6e';g.beginPath();g.arc(mp(o.x),mp(o.z),3,0,7);g.fill()}}
  else{for(const e of EV)icon(g,e,mp(e.x),mp(e.z),.46,-f);g.fillStyle='#fff';for(const o of TR)if(o.on)g.fillRect(mp(o.x)-1,mp(o.z)-1,2,2)}
  g.restore();g.save();g.translate(s/2,s*.62);g.fillStyle='#fff';g.strokeStyle='#12121c';g.lineWidth=5;g.beginPath();g.moveTo(0,-20);g.lineTo(14,16);g.lineTo(0,8);g.lineTo(-14,16);g.closePath();g.stroke();g.fill();g.restore()}
function dial(){const g=dg,x=225,y=215,a0=Math.PI*.8,a1=Math.PI*2.12;g.clearRect(0,0,440,400);g.lineCap='butt';g.lineWidth=26;g.strokeStyle='#12121ca0';g.beginPath();g.arc(x,y,170,a0,a1);g.stroke();const r=mix(a0,a1,P.rpm);g.strokeStyle=P.rpm>.9?'#ff3d6e':'#fff';g.beginPath();g.arc(x,y,170,a0,r);g.stroke();g.lineWidth=10;g.strokeStyle='#12121ca0';g.beginPath();g.arc(x,y,142,a0,a1);g.stroke();g.strokeStyle=P.nitOn?'#fff':'#23c8ff';g.beginPath();g.arc(x,y,142,a0,mix(a0,a1,P.nit));g.stroke();
  g.shadowColor='#000';g.shadowBlur=10;g.fillStyle='#fff';g.textAlign='center';g.font='900 128px "Saira Condensed",Impact,sans-serif';g.fillText(kmh(Math.hypot(P.vx,P.vz)),x,y+42);g.font='700 30px "Saira Condensed",sans-serif';g.fillText('km/h',x,y+80);g.fillStyle='#ffc21a';g.font='900 50px "Saira Condensed",sans-serif';g.fillText(P.v<-.5?'R':P.gear,x,y-68);g.shadowBlur=0}
let shown={};const put=(id,v)=>{if(shown[id]!==v){shown[id]=v;$(id).textContent=v}};
function hud(dt){
  if(G.toT>0&&(G.toT-=dt)<=0)$('toast').classList.remove('on');if(G.biT>0&&(G.biT-=dt)<=0)$('big').textContent='';
  mini();dial();tele();rumble(dt);put('cash',money(S.cash));const l=level();put('lvl','Nível '+l);const a=1200*(l-1)**2,b=1200*l*l;$('lv').firstChild.style.width=(S.xp-a)/(b-a)*100+'%';
  const c=$('chain');c.hidden=G.chain<40;if(!c.hidden){c.children[0].textContent=G.chN;c.children[1].textContent=Math.round(G.chain).toLocaleString('pt-BR')}
  const R=G.race,rc=$('race');rc.hidden=!R;if(R){const h=`<b>${R.pos}º</b> de 6<br>${R.e.laps?`Volta ${R.lap} de ${R.e.laps}`:Math.round(clamp(R.u/R.e.len,0,1)*100)+'% do percurso'}<br>${fmt(Math.max(0,R.t))}`;if(!R.done&&rc.innerHTML!==h)rc.innerHTML=h}
  const p=$('prompt'),e=G.mode==='free'&&G.prompt;if(shown.pr!==(e&&e.id)){shown.pr=e&&e.id;p.hidden=!e;if(e){p.children[0].textContent=e.n;p.children[1].textContent=`${e.d} Prêmio de até ${money(e.pay*[.8,1,1.35][S.diff]*PAY[clsOf(piOf(S.cur,my()))]*AID[S.as].pay)}. Rivais da classe ${CLS[clsOf(piOf(S.cur,my()))][0]}.`;p.querySelector('button').textContent=document.body.classList.contains('tc')?'Correr':'Enter: correr'}}
  if(TF&&(G.ruT=(G.ruT||0)-dt)<=0){G.ruT=.3;const b=tfBairro(P.x,P.z),n=P.nr.d<6&&P.nr.road?.name||'';put('rua',n&&b?n+', '+b:n||b)}
  put('dst',G.dest?`${G.dest.n}: ${(Math.hypot(P.x-G.dest.x,P.z-G.dest.z)/1000).toFixed(1).replace('.',',')} km`:'')}

/* ---------- Telas ---------- */
const simOn=()=>G.mode==='free'||G.mode==='race';
function setMode(m){if(m==='pause')$('toast').classList.remove('on');stage(m==='garage');if(m!=='garage'&&cam.view)cam.clearViewOffset();G.mode=m;for(const i of['title','garage','map','pause','result','photo'])$(i).hidden=i!==m;$('hud').hidden=!simOn();$('touch').hidden=!simOn()||!document.body.classList.contains('tc');if(!simOn())for(const k in key)key[k]=0;document.querySelectorAll('.pad .on').forEach(b=>b.classList.remove('on'));const f={title:'play',pause:'pc',result:'rc',map:'mx',photo:'fx'}[m];if(f)$(f).focus({preventScroll:true});else document.activeElement?.blur()}
const back=()=>{if(S.cur<0)return;setMode(G.race?'race':'free');setCar(S.cur,my().p);car.g.visible=true};
function fade(f){$('fade').classList.add('on');setTimeout(()=>{f();setTimeout(()=>$('fade').classList.remove('on'),120)},260)}
initGarage();
/* mapa */
let mSel=null,mv={s:1,x:0,y:0};
const MZ={k:1,x:0,z:0};
function openMap(){if(G.race)return;setMode('map');mSel=null;Object.assign(MZ,TF?{k:2.6,x:P.x,z:P.z}:{k:1,x:0,z:0});drawMap();mapInfo()}
function drawMap(){const c=$('mapc'),r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);c.width=r.width*d;c.height=r.height*d;const g=c.getContext('2d'),s=Math.min(r.width,r.height)*1.02/MS*MZ.k;MZ.x=clamp(MZ.x,-SIZE/2,SIZE/2);MZ.z=clamp(MZ.z,-SIZE/2,SIZE/2);mv={s,x:r.width/2-mp(MZ.x)*s,y:r.height/2-mp(MZ.z)*s};g.setTransform(d,0,0,d,0,0);g.fillStyle='#0d3947';g.fillRect(0,0,r.width,r.height);g.drawImage(mapC,mv.x,mv.y,MS*s,MS*s);const X=v=>mv.x+mp(v)*s,Y=v=>mv.y+mp(v)*s;
  if(G.dest&&G.path){g.strokeStyle='#23a8ff';g.lineWidth=4;g.beginPath();G.path.slice(G.dest.i).forEach(n=>g.lineTo(X(n.x),Y(n.z)));g.stroke()}
  g.fillStyle='#b79bff';for(const b of BOARDS)if(!S[BK].includes(b.i)){g.fillRect(X(b.x)-3,Y(b.z)-2,6,4)}
  const lab=(t,x,z)=>{g.font='900 '+Math.max(13,r.width/60)+'px "Saira Condensed",sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#12121c';g.lineJoin='round';g.strokeText(t,X(x),Y(z));g.fillStyle='#fff';g.fillText(t,X(x),Y(z))};
  for(const e of EV)icon(g,e,X(e.x),Y(e.z),e===mSel?1.35:.95);if(TF)tfLabels(g,r,X,Y,lab);else{lab('Festival',FEST.x,FEST.z);lab('Centro',CITY.x,CITY.z-20);lab('Chapada',-260,-1180);lab('Sertão',-1000,60);lab('Mata',330,1090)}
  if(mSel?.pin){g.fillStyle='#23a8ff';g.beginPath();g.arc(X(mSel.x),Y(mSel.z),7,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.stroke()}
  g.save();g.translate(X(P.x),Y(P.z));g.rotate(Math.PI-P.h);g.fillStyle='#fff';g.strokeStyle='#12121c';g.lineWidth=4;g.beginPath();g.moveTo(0,-13);g.lineTo(9,10);g.lineTo(0,5);g.lineTo(-9,10);g.closePath();g.stroke();g.fill();g.restore()}
const ST3=n=>n?`${n} de 3 estrelas.`:'Ainda sem estrelas.';
function mapInfo(){const e=mSel,t=EV.reduce((a,x)=>a+stars(x),0);$('mg').hidden=!e||e.pin&&!e.go;$('mr').hidden=!e;$('mt').textContent=e?e.n:'Mapa';$('md').textContent=!e?`Toque num ícone ou em qualquer ponto ${TF?'da cidade. Arraste para andar pelo mapa':'da ilha'}. Você tem ${t} de ${EV.length*3} estrelas e ${S[BK].length} de ${BOARDS.length} placas.`:e.go?'Viaje direto para a rua mais próxima ou trace a rota até lá.':e.pin?'Trace a rota até este ponto.':`${e.d} ${e.k==='race'?(S.ev[e.id]?`Melhor: ${S.ev[e.id].pos}º lugar, ${fmt(S.ev[e.id].time)}.`:'Você ainda não correu aqui.'):`Metas: ${e.st.map(v=>v.toLocaleString('pt-BR')).join(', ')} ${e.u}.${S.ev[e.id]?` Seu recorde: ${S.ev[e.id].best.toLocaleString('pt-BR')}.`:''}`} ${ST3(stars(e))}`}
$('mapc').onclick=ev=>{if(mMoved)return;const r=$('mapc').getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top,w=v=>v/mv.s/MS*SIZE-SIZE/2,X=w(x-mv.x),Z=w(y-mv.y);let b=26/mv.s*4,B=null;for(const e of EV){const d=Math.hypot(e.x-X,e.z-Z);if(d<b){b=d;B=e}}if(TF)for(const[n,x,z,s]of TFD.marcos){const d=Math.hypot(x-X,z-Z);if((s||MZ.k>2)&&d<b){b=d;B={pin:1,go:1,x,z,n}}}mSel=B||(inland(X,Z)>0?{pin:1,x:X,z:Z,n:'Ponto marcado'}:null);drawMap();mapInfo()};
/* arrastar, pinçar e rolar para aproximar o mapa */
let mMoved=false;{const el=$('mapc'),pt=new Map();let ds=0;const zoom=(k,cx,cy)=>{const r=el.getBoundingClientRect(),w=(v,o)=>(v-o)/mv.s/MS*SIZE-SIZE/2,x=w(cx-r.left,mv.x),z=w(cy-r.top,mv.y),n=clamp(MZ.k*k,1,TF?12:5),f=MZ.k/n;MZ.x=x+(MZ.x-x)*f;MZ.z=z+(MZ.z-z)*f;MZ.k=n;drawMap()},mid=k=>{const r=el.getBoundingClientRect();zoom(k,r.left+r.width/2,r.top+r.height/2)};
 el.addEventListener('pointerdown',e=>{if(!pt.size)mMoved=false;pt.set(e.pointerId,[e.clientX,e.clientY,e.clientX,e.clientY]);if(pt.size===2){const[a,b]=[...pt.values()];ds=Math.hypot(a[0]-b[0],a[1]-b[1]);mMoved=true}try{el.setPointerCapture(e.pointerId)}catch{}});
 el.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];if(Math.hypot(e.clientX-p[2],e.clientY-p[3])>7)mMoved=true;p[0]=e.clientX;p[1]=e.clientY;if(!mMoved)return;const m=SIZE/MS/mv.s/pt.size;MZ.x-=dx*m;MZ.z-=dy*m;if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(ds>0&&d>0){drawMap();zoom(d/ds,(a[0]+b[0])/2,(a[1]+b[1])/2)}ds=d}else drawMap()});
 for(const t of['pointerup','pointercancel'])el.addEventListener(t,e=>pt.delete(e.pointerId));el.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});$('zi').onclick=()=>mid(1.6);$('zo').onclick=()=>mid(1/1.6)}
$('mcred').hidden=!TF;
$('mg').onclick=()=>{const e=mSel;fade(()=>{bank();if(e.go){P.x=e.x;P.z=e.z;toRoad()}else if(e.k==='jump'){const r=e.r;place(r.x-r.fx*88,r.z-r.fz*88,r.a);P.vx=r.fx*17;P.vz=r.fz*17;P.v=17}else{const r=RID[e.road],d=e.dir||1,s=(e.k==='race'?e.from:e.s)-d*(e.k==='race'?16:Math.min(e.k==='radar'?330:60,e.s-8)),q=at(r,s);const w=TF?r.w*.2:2.5;place(q.x-q.tz*w*d,q.z+q.tx*w*d,Math.atan2(q.tx*d,q.tz*d))}back()})};
$('mr').onclick=()=>{setDest(mSel.x,mSel.z,mSel.n);back()};$('mx').onclick=back;
/* pausa e ajustes */
let sg=0;const SG=['Jogo','Direção','Imagem'],SGI={city:0,diff:0,free:0,wx:0,hr:0,station:0,as:1,abs:1,tc:1,gb:1,dn:1,line:1,tl:1,ac:1,cv:2,q:2,gr:2,mb:2};
const SEG=[['Cidade','city',['Ilha','Teixeira'],()=>{}],['Câmera','cv',CAMS,i=>{G.cam=i;camSnap()}],['Ajudas','as',AID.map(a=>a.n),i=>{S.abs=i<2?1:0;S.tc=i<1?1:0}],['Freio ABS','abs',['Desligado','Ligado'],()=>{}],['Tração','tc',['Sem controle','Controlada'],()=>{}],['Câmbio','gb',['Automático','Manual'],()=>gearPad()],['Pedal no toque','ac',['Botão','Acelera sozinho'],()=>gearPad()],['Danos','dn',['Desligados','Visuais','Mecânicos'],i=>{if(!i)repair();else if(i===1)P.dm=newDm()}],['Telemetria','tl',['Desligada','Ligada'],()=>{}],['Rivais','diff',DF,()=>{}],['Loja','free',['Paga','Tudo de graça'],()=>{}],['Gráficos','q',['Leve','Médio','Alto'],quality],['Cor','gr',FX.GRADE.map(g=>g[0]),i=>{FX.grade=i}],['Desfoque','mb',['Desligado','Ligado'],i=>{FX.mb=i}],['Clima','wx',['Muda sozinho','Sol','Chuva'],()=>{if(S.wx)rain=S.wx-1;tAcc=0}],['Linha guia','line',['Desligada','Ligada'],()=>{}],['Rádio','station',['Baião','Noturna','Reggae','Sem rádio'],()=>Som.setStation(S.station)],['Hora','hr',['Manhã','Tarde','Pôr do sol','Noite'],i=>{G.t=[9,14,17.35,21.5][i];setTime(G.t,ren)}]];
function pause(){const t=document.body.classList.contains('tc');G.from=G.mode;setMode('pause');$('pq').hidden=!G.race;$('pt').hidden=G.from==='title';$('pr2').hidden=!dents.length&&!DSYS.some(d=>P.dm[d[0]]>0);$('pf').hidden=G.from==='title';drawSegs();
  $('help').innerHTML=(t?[['Setas','virar (dá para deslizar o dedo)'],['Acelerar','andar'],['Câmera','trocar a visão'],['Drift','freio de mão'],['Freio','frear e dar ré'],['Nitro','turbo'],['Voltar','voltar no tempo'],['Marchas','botões + e − no câmbio manual']]:[['WASD ou setas','dirigir'],['Espaço','freio de mão'],['Shift','nitro'],['R','voltar no tempo'],['C','trocar câmera'],['T','voltar para a pista'],['M / G / O','mapa, garagem, oficina'],['N / K','rádio e som'],['F','modo foto'],['L','telemetria'],['Q / E','marchas no câmbio manual'],['Enter','entrar na corrida']]).map(([a,b])=>`<span><b>${a}</b> ${b}</span>`).join('')}
function drawSegs(){$('segs').innerHTML=`<div id="sgs" role="tablist">${SG.map((n,i)=>`<button data-g="${i}" role="tab" aria-selected="${sg===i}">${n}</button>`).join('')}</div>`+SEG.map(([n,k,o],i)=>SGI[k]!==sg?'':`<div class="seg" style="margin-bottom:6px">${n}<span>${o.map((x,j)=>`<button data-s="${i}" data-j="${j}" aria-pressed="${k==='city'?+TF===j:S[k]===j}">${x}</button>`).join('')}</span></div>`).join('')+(sg===1?`<p class="tip">${['O jogo corrige a derrapagem e controla freio e tração.','Você dosa o acelerador. Prêmios 10% maiores.','O volante e os pedais ficam por sua conta. Prêmios 25% maiores.'][S.as]}</p>`:'')}
$('segs').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.g){sg=+b.dataset.g;drawSegs();return}const[,k,,f]=SEG[b.dataset.s];if(k==='city'){goCity(b.dataset.j==='1'?'teixeira':'ilha');return}if(k!=='hr')S[k]=+b.dataset.j;f(+b.dataset.j);if(k==='hr')for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b);else drawSegs();save()};
const unpause=()=>{if(G.from==='title')setMode('title');else back()};
$('pc').onclick=unpause;$('tset').onclick=()=>{Som.go();pause()};$('pt').onclick=()=>{back();toRoad()};$('pq').onclick=()=>fade(()=>{endRace();back()});$('pf').onclick=photo;$('pr2').onclick=()=>{repair();$('pr2').hidden=true;$('pc').focus()};$('fx').onclick=back;
function photo(){G.orb=P.h+.9;G.orP=.18;G.orD=7;setMode('photo');Som.play('cam')}
$('rc').onclick=()=>fade(()=>{endRace();back()});$('ra').onclick=()=>startRace(G.race.e);
$('tp').textContent=TF?'Teixeira de Freitas, Bahia, em escala real: 9 quilômetros de avenidas, bairros e a BR-101.':'Uma ilha inteira para dirigir: praia, centro, sertão, serra e mata.';
for(const[c,d]of[['ilha','Praia, serra, sertão e mata'],['teixeira','A cidade real, no extremo sul da Bahia']]){const b=document.createElement('button');b.innerHTML=`<b>${CITY_NAMES[c]}</b>${d}`;b.setAttribute('aria-pressed',c===S.city);b.onclick=()=>goCity(c);$('cities').append(b)}
$('play').onclick=()=>{Som.go();if(S.cur<0)garage(1);else{back();toast('Bem-vindo de volta!')}};
$('prompt').querySelector('button').onclick=()=>G.prompt&&startRace(G.prompt);

/* ---------- Controles ---------- */
const KM={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',Space:'h',ShiftLeft:'n',ShiftRight:'n',KeyR:'rw',KeyE:'gu',KeyQ:'gd'};
const ACT={map:()=>simOn()?openMap():G.mode==='map'&&back(),garage:()=>simOn()?garage():G.mode==='garage'&&S.cur>=0&&back(),tele:()=>{S.tl=S.tl?0:1;save();tele()},tune:()=>simOn()&&garage(S.cur,'pecas'),pause:()=>simOn()?pause():G.mode==='pause'?unpause():G.mode==='photo'||G.mode==='map'||G.mode==='garage'&&S.cur>=0?back():0,radio:()=>{const n=Som.next();S.station=Som.station;save();toast(n)},cam:()=>{if(!simOn())return;G.cam=S.cv=(G.cam+1)%CAMS.length;saveT=1;camSnap();toast('Câmera: '+CAMS[G.cam],1.4)},mute:()=>{S.mute=Som.toggle();save();toast(S.mute?'Som desligado':'Som ligado')},road:()=>simOn()&&toRoad(),photo:()=>simOn()&&!G.race?photo():G.mode==='photo'&&back()};
const AK={KeyM:'map',KeyG:'garage',KeyP:'pause',Escape:'pause',KeyN:'radio',KeyC:'cam',KeyK:'mute',KeyT:'road',KeyF:'photo',KeyO:'tune',KeyL:'tele'};
addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(e.target.tagName)&&e.code!=='Escape')return;if(e.ctrlKey||e.metaKey||e.altKey||G.mode==='load')return;Som.go();if(simOn()&&KM[e.code]){if(!(e.repeat&&/^g/.test(KM[e.code])))key[KM[e.code]]=1;e.preventDefault();return}if(e.repeat)return;if(AK[e.code]){ACT[AK[e.code]]();e.preventDefault()}else if(e.code==='Enter'&&G.mode==='free'&&G.prompt){startRace(G.prompt);e.preventDefault()}});
addEventListener('keyup',e=>{if(KM[e.code])key[KM[e.code]]=0});
document.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k,f=v=>e=>{e.preventDefault();key[k]=v;b.classList.toggle('on',!!v);if(v)try{b.setPointerCapture(e.pointerId)}catch{}};b.addEventListener('pointerdown',f(1));for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,f(0));b.oncontextmenu=e=>e.preventDefault()});
document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>ACT[b.dataset.a]());
const gearPad=()=>{$('pg').hidden=S.gb!==1;$('acc').hidden=S.ac===1};gearPad();
// deslizar o dedo entre as setas troca o lado sem precisar soltar
{const el=$('pl');let id=null;const set=e=>{const r=el.getBoundingClientRect(),x=e?e.clientX-(r.left+r.width/2):0;key.l=e&&x<0?1:0;key.r=e&&x>=0?1:0;el.children[0].classList.toggle('on',!!key.l);el.children[1].classList.toggle('on',!!key.r)};el.oncontextmenu=e=>e.preventDefault();el.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;try{el.setPointerCapture(id)}catch{}set(e)});el.addEventListener('pointermove',e=>{if(e.pointerId===id)set(e)});for(const t of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(t,e=>{if(e.pointerId===id){id=null;set(null)}})}
const touch=v=>{document.body.classList.toggle('tc',v);if(simOn())$('touch').hidden=!v};touch(coarse);addEventListener('pointerdown',e=>{Som.go();if(e.pointerType==='touch')touch(true)},true);
addEventListener('blur',()=>{for(const k in key)key[k]=0;if(simOn())pause()});document.addEventListener('visibilitychange',()=>{Som.hush(document.hidden);if(document.hidden&&simOn())pause()});
let drag=null;cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];try{cv.setPointerCapture(e.pointerId)}catch{}});cv.addEventListener('pointermove',e=>{if(!drag)return;if(G.mode==='photo'||G.mode==='garage'){G.orb-=(e.clientX-drag[0])*.007;G.orP=clamp(G.orP+(e.clientY-drag[1])*.005,-.05,1.1)}drag=[e.clientX,e.clientY]});addEventListener('pointerup',()=>drag=null);cv.addEventListener('wheel',e=>{if(G.mode==='photo')G.orD=clamp(G.orD+e.deltaY*.008,3.2,26)},{passive:true});
let padU=0,padD=0;
function input(){let st=key.r-key.l,tc=document.body.classList.contains('tc'),th=key.u||(tc&&!key.d&&(S.ac||key.n||key.h)?1:0),br=key.d,hb=key.h,ni=key.n,gu=key.gu,gd=key.gd;key.gu=key.gd=0;try{for(const p of navigator.getGamepads?.()||[])if(p&&p.connected){const a=p.axes[0]||0;if(Math.abs(a)>.12)st=clamp(a*1.1,-1,1);th=Math.max(th,p.buttons[7]?.value||0);br=Math.max(br,p.buttons[6]?.value||0);hb=hb||p.buttons[0]?.pressed;ni=ni||p.buttons[2]?.pressed;const u=p.buttons[5]?.pressed,d=p.buttons[4]?.pressed;if(u&&!padU)gu=1;if(d&&!padD)gd=1;padU=u;padD=d;break}}catch{}return{st,th,br,hb,ni,gu,gd}}

/* ---------- Laço ---------- */
let bot=null;
function step(dt){G.sim+=dt;G.frames++;const night=G.t<5||G.t>19;if(!G.race)G.t=mod(G.t+dt*24/(night?420:900),24);
  if(key.rw&&hist.length){const h=hist.pop();Object.assign(P,h.p);P.dm=h.d;if(dents.length>h.n){dents.length=h.n;car.dent(dents)}P.ax=P.ay=P.axT=P.ayT=0;if(G.race&&h.r&&!G.race.done){G.race.u=h.r.u;G.race.s=h.r.s;G.race.riv.forEach((o,i)=>{o.u=h.r.o[i][0];o.v=h.r.o[i][1];if(o.u<G.race.e.len)o.fin=0})}G.rw=1;G.chain=0;G.jump=null;if(G.race)rivals(0);return}
  if(G.rw){G.rw=0;sk.l=[null,null]}
  const R=G.race,inp=bot?bot():input();P.lock=R&&R.t<0?1:0;if(P.lock){inp.hb=0;inp.br=0}if(R&&R.done){inp.th=0;inp.br=.5;inp.st=0;if(P.v<1)inp.br=0}
  drive(dt,inp);P.br=inp.br>0;P.thr=inp.th;zones(dt);if(R)raceStep(dt);else traffic(dt);
  if(G.frames%3===0&&!(R&&(R.t<0||R.done))){hist.push({n:dents.length,d:{...P.dm},p:{x:P.x,y:P.y,z:P.z,h:P.h,vx:P.vx,vy:P.vy,vz:P.vz,yr:P.yr,air:P.air},r:R&&{u:R.u,s:R.s,o:R.riv.map(o=>[o.u,o.v])}});if(hist.length>200)hist.shift()}
  const v=Math.hypot(P.vx,P.vz);if(P.air===0){if(P.off&&v>7&&Math.random()<.5)dust();if(P.slip>.3&&v>6&&Math.random()<.6)dust(P.off?1:.8);if(P.nr.road?.dirt&&P.nr.d<EDGE&&v>8&&Math.random()<.5)dust()}
  if(P.air===0&&WU.uWet.value>.35&&!P.off&&v>12)for(const s of[1,-1])if(Math.random()<.75){const fx=Math.sin(P.h),fz=Math.cos(P.h);puff(P.x-fx*1.9+fz*s*.75,P.y+.15,P.z-fz*1.9-fx*s*.75,P.vx*.35+(Math.random()-.5)*2,1.3+Math.random()*v*.05,P.vz*.35+(Math.random()-.5)*2,.72,.77,.83,.17*WU.uWet.value,.5,3.4,.55)}
  if(P.nitOn&&Math.random()<.8){const s=Math.random()<.5?.45:-.45,fx=Math.sin(P.h),fz=Math.cos(P.h);puff(P.x-fx*car.m.L*.5-fz*s,P.y+.35,P.z-fz*car.m.L*.5+fx*s,P.vx*.75,.3,P.vz*.75,.3,.75,1,.85,.35,.2,.16)}
  for(const[i,s]of[[0,1],[1,-1]]){const a=car.G,fx=Math.sin(P.h),fz=Math.cos(P.h),x=P.x+fx*a.zb+fz*s*a.wx,z=P.z+fz*a.zb-fx*s*a.wx;skid(i,x,ground(x,z),z,fz,-fx,P.slip>.32&&!P.off&&P.air===0&&v>5)}
  G.shake=Math.max(0,G.shake-dt*2.4);if(saveT&&(saveT+=dt)>6){saveT=0;save()}if(G.finT>0&&(G.finT-=dt)<=0)G.res?.()}
let last=0,acc=0,tAcc=0,fpsA=16,fpsT=0;
const va3=new THREE.Vector3(0,1,0);
function poseMe(dt){const n=P.air>.12?P.ny:P.ny.lerp(nrm(P.x,P.z,P.h),Math.min(1,dt*16)).normalize();if(G.mode==='garage'){pose(car,0,SY,0,0,va3);P.st=.35}else pose(car,P.x,P.y,P.z,P.h,n,Math.min(1,dt*20));const gz=G.mode==='garage'?0:1;car.roll=P.rl*gz;car.pitch=P.pt*gz;car.b.rotation.z=-car.roll;car.b.rotation.x=car.pitch;const s=car.m.L*.5*Math.abs(car.pitch)*.3;car.b.position.y=car.drop-s+P.hh*gz;car.wheels(P.lockF?0:P.v||0,G.mode==='garage'?.7:clamp(P.dl*2,-1.3,1.3),simOn()?dt:0,P.spin*30);car.brake.emissiveIntensity=P.br&&simOn()?3:nightK*1.1;car.head.emissiveIntensity=G.mode==='garage'?1.6:nightK*2.4+.12;if(G.mode==='garage')car.brake.emissiveIntensity=.9}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.1,(t-last)/1000||.016);last=t;
  if(simOn()){acc+=dt;let n=0;while(acc>=1/60&&n++<6){step(1/60);acc-=1/60;if(!simOn())break}if(acc>1/60)acc=0}else acc=0;
  view(dt);
  fpsA+=(dt*1000-fpsA)*.05;fpsT+=dt;if(fpsT>1.6&&G.frames>60){fpsT=0;if(fpsA>25&&rscale>.5){rscale*=.86;size()}else if(fpsA<14&&rscale<1){fpsT=-6;rscale=Math.min(1,rscale*1.08);size()}}}
function view(dt){const gr=G.mode==='garage';if(!gr){tAcc-=dt;if(tAcc<0){tAcc=.25;setTime(G.t,ren)}}
  poseMe(dt);camera(dt);if(!gr)world(dt);if(simOn()){gps(dt);hud(dt)}else rl.g.setDrawRange(0,0);stepParts(simOn()?dt:0);pt.h=innerHeight;parts.material.uniforms.h.value=cv.height*.9;
  Som.car(P.rpm,P.thr||0,Math.hypot(P.vx,P.vz),P.slip*(P.off?0:1),P.air===0?P.off:0,simOn());Som.music(G.mode!=='pause'&&G.mode!=='load');draw(dt,gr)}
const refHide=[rline,parts,motes,cones];let refN=0;
function draw(dt,gr){if(S.q){const wet=WU.uWet.value>.04&&!P.off,sea=!TF&&!wet&&inland(cam.position.x,cam.position.z)<520;if(gr)FX.reflect(scene,cam,SY,[stu.fl]);else if(wet||sea){if(S.q>1||refN++%2===0)FX.reflect(scene,cam,wet?ground(P.x,P.z)+.03:0,[...refHide,rainM,grass,seaM])}else WU.uROn.value=0}else WU.uROn.value=0;
  const m=car.m;FX.draw(scene,cam,{dt,car:car.g,box:m,move:simOn(),light:sunL,sun:gr?sunL.position.clone().sub(sunL.target.position).normalize():sunL.dir,hor:SKY.hor.value,sc:SKY.sc.value,far:fogFar*(1-.55*rain),fog:gr?0:1,vol:gr?0:[0,.55,.8][S.q]*(1-rain*.6),ex:gr?1.05:.92})}

/* ---------- Partida ---------- */
const wait=()=>new Promise(r=>setTimeout(r,16));
async function boot(d){
  const bar=$('load').querySelector('i'),say=async(p,s)=>{bar.style.width=p+'%';$('lt').textContent=s;await wait()};
  try{await Promise.race([Promise.all(['900 40px','700 20px'].map(f=>document.fonts.load(f+' "Saira Condensed"'))),new Promise(r=>setTimeout(r,2500))])}catch{}
  await say(15,TF?'Medindo os morros':'Subindo as serras');buildTerrain();buildSea();await say(32,'Asfaltando as estradas');buildRoads();await say(48,TF?'Levantando 67 mil construções':'Levantando a cidade');buildCity();buildFest();await say(62,TF?'Plantando árvores':'Plantando coqueiros');buildVeg();visInit();buildGrass();buildRain(scene);await say(78,'Desenhando o mapa');buildMarks();drawMapBase();
  await say(88,'Ligando os motores');Som.setStation(S.station);Som.setMute(S.mute);if(!S.cars[S.cur])S.cur=-1;const q=TF?tfStart():at(RID.festa,26);setCar(S.cur<0?30:S.cur,S.cur<0?CARS[30].pc:my().p);place(q.x-q.tz*(TF?0:2.6),q.z+q.tx*(TF?0:2.6),Math.atan2(q.tx,q.tz));G.orb=P.h+.5;
  if(d&&d.city&&d.city!==S.city)d=null;
  if(d&&d.v===1&&S.cur>=0){Object.assign(P,d.P);G.t=d.t}
  quality();setTime(G.t,ren);addEventListener('resize',()=>{size();if(G.mode==='map')drawMap()});traffic(.016);poseMe(1);view(.016);await say(100,'Pronto');$('load').hidden=true;
  if(d&&d.v===1&&S.cur>=0&&d.on){setMode('free');pause()}else setMode('title');requestAnimationFrame(frame)}
window.rota={VIS,G,P,S,EV,TR,step,key,startRace,place,setMode,at,RID,spec,pspec,piOf,clsOf,garage,view,back,ground,record,set bot(f){bot=f},get car(){return car},ren,get hist(){return hist},toRoad,setDest};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({v:1,city:S.city,P:{x:P.x,y:P.y,z:P.z,h:P.h},t:G.t,on:simOn()||G.mode==='pause'&&G.from!=='title'}));
if(hot?.ready)hot.ready(boot);else boot(hot?.data);

/* Rota Livre: câmeras e interior do carro (painel, volante, mostrador, colunas). */
const CAMS=['Perto','Longe','Dentro do carro','Capô','Para-choque','Do alto'],OUT=['title','garage','photo','result'];
const dashM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,envMapIntensity:1}),mirM=new THREE.MeshStandardMaterial({color:'#cfd6de',metalness:1,roughness:.04,envMapIntensity:1.3});
const cbC=document.createElement('canvas');cbC.width=512;cbC.height=192;const cbG=cbC.getContext('2d'),cbT=new THREE.CanvasTexture(cbC);cbT.colorSpace=THREE.SRGBColorSpace;const cbM=new THREE.MeshBasicMaterial({map:cbT,toneMapped:false});
let cab=null;const cvA=new THREE.Vector3(),cvB=new THREE.Vector3(),cvU=new THREE.Vector3();
/* barra entre dois pontos, para colunas do para-brisa */
const rod=(a,b,w,h)=>{const d=new THREE.Vector3().subVectors(b,a),m=new THREE.Matrix4().lookAt(a,b,new THREE.Vector3(0,1,0));m.setPosition(a.clone().add(b).multiplyScalar(.5));return[Box(w,h,d.length()),'#2b2c34',m]};
function buildCab(c){const m=c.m,G=c.G,W=m.W,g=new THREE.Group(),E=new THREE.Vector3(W*.185,Math.max(m.H-.2,G.yb+.27),(G.cowl??m.L*.22)-1.08),dt=E.y-.2,fz=E.z+1.02,V=(x,y,z)=>new THREE.Vector3(x,y,z),open=/Boat Tail|Bacalar|Dawn/.test(m.name),K=[];
  const D='#3a3c46',D2='#4b4d59',ac=hexOf(c.p,c.i),at=(x,y,z,rx=0)=>new THREE.Matrix4().makeRotationX(rx).setPosition(x,y,z);
  K.push([Box(W*.86,.1,.42),D,at(0,dt-.06,fz-.16,.06)],[Box(W*.84,.3,.12),D2,at(0,dt-.22,fz-.36,-.12)],[Box(W*.8,.012,.02),ac,at(0,dt-.13,fz-.425)],
    [Box(.4,.05,.2),D,at(E.x,dt-.005,fz-.37,.05)],[Box(.26,.4,.8),D2,at(0,dt-.47,E.z+.3)],[Box(W*.86,.04,2.4),'#23242b',at(0,Math.max(.2,dt-.62),E.z-.1)],[Box(W*.86,.5,.05),'#23242b',at(0,dt-.36,fz-.1)],[Box(.28,.13,.03),'#0a0b10',at(-.06,dt-.09,fz-.43,-.2)]);
  for(const s of[1,-1]){K.push([Box(.07,.36,1.5),D2,at(s*W*.45,dt-.2,E.z+.32)],[Box(.075,.014,1.3),ac,at(s*W*.449,dt-.1,E.z+.3)],[Box(.11,.05,.018),'#3a3c46',at(s*W*.22,dt-.09,fz-.43)],rod(V(s*W*.44,dt-.04,fz+.02),V(s*W*.345,E.y+.2,E.z+.4),.05,.045));if(!open)K.push([Box(.07,.05,1.3),'#2b2c34',at(s*W*.35,E.y+.2,E.z-.22)])}
  K.push([Box(W*.72,.045,.09),'#2b2c34',at(0,E.y+.215,E.z+.4)]);if(!open)K.push([Box(W*.72,.03,1.3),'#202127',at(0,E.y+.245,E.z-.25)]);
  K.push([Box(.018,.06,.018),'#23242b',at(0,E.y+.18,E.z+.6)],[Box(.2,.058,.025),'#2b2c34',at(0,E.y+.135,E.z+.595)]);
  for(const s of[1,-1])K.push([Box(.2,.125,.07),ac,at(s*(W/2+.07),dt+.05,fz-.245)]);
  g.add(new THREE.Mesh(merge(K),dashM));const mir=new THREE.Mesh(new THREE.PlaneGeometry(.184,.044).rotateY(Math.PI),mirM);mir.position.set(0,E.y+.135,E.z+.58);g.add(mir);for(const s of[1,-1]){const r=new THREE.Mesh(new THREE.PlaneGeometry(.17,.1).rotateY(Math.PI),mirM);r.position.set(s*(W/2+.07),dt+.05,fz-.285);g.add(r)}
  const sc=new THREE.Mesh(new THREE.PlaneGeometry(.235,.088).rotateY(Math.PI),cbM);sc.position.set(E.x,dt-.012,fz-.49);sc.rotation.x=.12;g.add(sc);
  const col=new THREE.Group(),wh=new THREE.Group();col.position.set(E.x,dt-.13,E.z+.44);col.rotation.x=.3;const T=[[new THREE.TorusGeometry(.17,.0155,10,40),'#26272e',new THREE.Matrix4()],[new THREE.CylinderGeometry(.05,.055,.035,20).rotateX(Math.PI/2),'#22232a',new THREE.Matrix4()],[Box(.32,.028,.014),'#30323b',new THREE.Matrix4()],[Box(.03,.16,.014),'#30323b',at(0,-.08,0)],[Box(.022,.034,.034),ac,at(0,.17,0)]];
  wh.add(new THREE.Mesh(merge(T),dashM));col.add(wh);g.add(col);c.b.add(g);cab={c,g,wh,E,p:c.p,key:''}}
function dropCab(){if(!cab)return;cab.g.parent?.remove(cab.g);cab.g.traverse(o=>o.geometry?.dispose());cab=null}
/* liga o interior e esconde teto e vidros só para quem está dentro */
function cabin(on){if(cab&&(cab.c!==car||cab.p!==car.p||!on)){cab.c.inside?.(false);dropCab()}if(!on)return;if(!cab){buildCab(car);car.inside(true,cab.E.z-1.1,cab.E.z+.98,car.m.W*.445)}
  cab.wh.rotation.z=P.st*2.1;const v=kmh(Math.hypot(P.vx,P.vz)),ge=P.v<-.5?'R':P.gear,r=Math.round(P.rpm*40),k=[v,ge,r,Math.round(P.nit*30)].join();if(k===cab.key)return;cab.key=k;const g=cbG;g.fillStyle='#07080d';g.fillRect(0,0,512,192);
  for(let i=0;i<40;i++){g.fillStyle=i<r?(i>34?'#ff3d6e':'#ffffff'):'#ffffff24';g.fillRect(18+i*12,14,8,26)}g.fillStyle='#23c8ff';g.fillRect(18,172,476*P.nit,8);g.fillStyle='#fff';g.textAlign='center';g.font='900 112px "Saira Condensed",Impact,sans-serif';g.fillText(v,272,146);g.font='700 28px "Saira Condensed",sans-serif';g.fillText('km/h',408,142);g.fillStyle='#ffc21a';g.font='900 84px "Saira Condensed",sans-serif';g.fillText(ge,128,142);cbT.needsUpdate=true}
/* câmeras presas ao carro; devolve false quando a câmera atual é de fora */
function carCam(dt,v){const k=G.cam;if(k<2||k===5)return false;const n=car.b.getWorldQuaternion(new THREE.Quaternion()),m=car.m,q=car.G;
  if(k===2)cvA.copy(cab.E).add(cvU.set(clamp(P.ay*.0016,-.03,.03),0,clamp(-P.ax*.002,-.03,.035)));else if(k===3)cvA.set(0,q.yb+.3,(q.cowl??m.L*.22)-.05);else cvA.set(0,.52,m.L/2+.12);
  car.b.updateWorldMatrix(true,false);car.b.localToWorld(cvA);cam.position.copy(cvA);cvB.set(k===2?-clamp(P.st,-1,1)*.13:0,k===2?-.12:k===3?-.09:-.02,1).applyQuaternion(n);cT.copy(cvA).add(cvB);cam.up.set(0,1,0).applyQuaternion(n);
  G.fov+=((k===2?66:72)+clamp(v/70,0,1)*(k===2?8:14)-G.fov)*Math.min(1,dt*4);G.cx=null;return true}

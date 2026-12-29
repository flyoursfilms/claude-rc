/* Rota Livre: física híbrida (simcade). Modelo de dois eixos com carga por pneu, curva de aderência, piso, ajudas,
   suspensão e danos. As ajudas são o "amortecimento": quanto menos ajuda, mais o carro depende do piloto. */
const GR=9.81;
/* ajudas: k = quanto o volante acompanha a derrapagem sozinho; fl = aderência lateral que sobra ao acelerar; es = estabilidade; lim = ângulo em que o jogo segura a rodada */
const AID=[{n:'Completas',k:1,fl:.8,es:4.2,lim:.62,pay:1},{n:'Equilibradas',k:.88,fl:.62,es:1.9,lim:.8,pay:1.1},{n:'Simulação',k:.45,fl:.35,es:.35,lim:1.15,pay:1.25}];
/* distribuição de peso na frente e altura do centro de massa por tipo de carro */
const MASS={mid:[.42,.4,1450],gt:[.5,.45,1650],p911:[.4,.42,1500],gsed:[.5,.45,2150],lux:[.52,.54,2250],luxc:[.53,.52,2250],road:[.53,.5,2200],lsuv:[.53,.68,2500],stock:[.52,.38,1320],stks:[.52,.42,1340],hatch:[.62,.53,1080],sedan:[.61,.53,1130],suv:[.6,.62,1350],coupe:[.6,.58,1270],pick:[.59,.65,1450]};
const RSTEER=/911|918|Taycan|Panamera|812|SF90|Revuelto|Temerario|Aventador|Sián|Veneno|Classe S|S 63|EQS|GT Black|Phantom|Ghost|Cullinan|Spectre|Bentley (Fl|Con|Ben|Bac)|Série 7|XB7|Audi|G90|Celestiq|Range Rover/;
const tyre=(a,B)=>Math.sin(1.4*Math.atan(B*a));
/* mesma conta de ruído do asfalto na tela: a poça que você vê é a poça que escorrega */
const fr=v=>v-Math.floor(v),h21=(x,y)=>{let a=fr(x*123.34),b=fr(y*456.21);const d=a*(a+45.32)+b*(b+45.32);a+=d;b+=d;return fr(a*b)},vnJ=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(h21(i,j),h21(i+1,j),u),mix(h21(i,j+1),h21(i+1,j+1),u),v)};
const puddle=(x,z)=>{const a=x*.075+4,b=z*.075+4;return sst(.5,.64,vnJ(a,b)*.55+vnJ(a*2.07+7,b*2.07+7)*.3+vnJ(a*4.3+3,b*4.3+3)*.15)};
/* piso: mu = aderência, B = rapidez da resposta, vm = máxima, rr = arrasto, bump = trepidação */
function surface(q,v){const w=WU.uWet.value,on=P.nr.d<EDGE;if(on&&!P.nr.road.dirt){const p=w>.05?puddle(P.x,P.z)*w:0,aq=p*sst(18,42,v);return{n:aq>.35?'Aquaplanagem':w>.15?'Asfalto molhado':'Asfalto',mu:(1-.13*w)*(1-.3*aq),B:15-2*w,vm:1,rr:aq*2.2,bump:.12,loose:0}}
  if(on)return{n:w>.3?'Lama':'Terra batida',mu:mix(.76,.96,q.off)*(1-.13*w),B:10.5,vm:mix(.82,.95,q.off),rr:.5+w*.8,bump:.55,loose:1};
  const b=biome(P.x,P.z);if(b.sand>.5)return{n:'Areia',mu:mix(.66,.82,q.off)*(1+.08*w),B:8.5,vm:mix(.56,.78,q.off),rr:mix(1.3,.6,q.off),bump:.5,loose:1};
  if(b.dry>.4)return{n:w>.3?'Barro':'Terra solta',mu:mix(.72,.9,q.off)*(1-.12*w),B:9.5,vm:mix(.62,.86,q.off),rr:.6,bump:.9,loose:1};
  return{n:w>.3?'Grama molhada':'Grama',mu:mix(.68,.86,q.off)*(1-.18*w),B:9.5,vm:mix(.6,.84,q.off),rr:.6,bump:.75,loose:1}}
/* cálculo comum a jogador e rivais: quanto o carro consegue acelerar em cada velocidade e piso */
const pull=(q,v,vm,mu=1)=>Math.min(q.a0,q.tr*mu)*(1-(v/vm)**2);
const GEARS=[0,.13,.26,.42,.6,.8,1.06];

function chassis(dt,inp,q,sf){
  const A=AID[S.as],D=P.dm,on=S.dn===2,g1=GR,wb=q.wb,wf=q.wf,a=wb*(1-wf),b=wb*wf,k2=a*b*1.18,tk=1.6;
  P.st+=(inp.st-P.st)*Math.min(1,dt*(Math.abs(inp.st)>.02?7:11)*q.rsp);const pull0=on?D.sus*.05*P.pullSide:0;
  P.nitOn=false;let vm=q.vmax*sf.vm*(on?1-D.tra*.05:1);if(inp.ni&&P.nit>.01&&inp.th){P.nitOn=true;P.nit=Math.max(0,P.nit-dt*.22/q.nit);vm*=1.14}
  // câmbio
  const v0=Math.abs(P.v||0),man=S.gb===1;let ge=P.gear;if(man){if(inp.gu&&ge<6){ge++;P.cut=.05}if(inp.gd&&ge>1&&v0<GEARS[ge-1]*q.vmax*1.05)ge--}else{ge=1;while(ge<6&&v0/q.vmax>GEARS[ge]*(ge<P.gear?.93:1))ge++;if(ge>P.gear)P.cut=.11/q.shift*(on?1+D.tra:1)}
  if(ge!==P.gear){if(ge>P.gear)Som.play('shift');P.gear=ge}P.cut=Math.max(0,(P.cut||0)-dt);
  const rp=v0/(GEARS[P.gear]*q.vmax);let eng=P.cut>0?.25:1;if(man){eng*=rp>1.02?0:rp<.42?.35+rp*1.5:1.04}P.rv=clamp(rp,.12,1.04);
  // estabilidade (só nas ajudas completas): em velocidade, se a frente continua escapando, alivia o motor e freia de leve até o carro voltar a apontar
  const und=S.as===0&&P.us[0]>.97&&Math.abs(P.st)>.55&&P.v>19&&!q.sl&&!inp.hb&&!inp.br&&Math.abs(P.beta)<.2;P.esc=clamp((P.esc||0)+dt*(und?1.6:-4),0,1);if(P.esc)inp={...inp,th:inp.th*(1-P.esc*.6)};
  P.absOn=P.tcOn=false;let lockF=0,spin=0,arM=0,ac=0,ayM=0;const N=2,h=dt/N,sl=P.air===0?clamp((ground(P.x+Math.sin(P.h)*2,P.z+Math.cos(P.h)*2)-ground(P.x-Math.sin(P.h)*2,P.z-Math.cos(P.h)*2))/4,-.6,.6)*5.5:0;
  for(let i=0;i<N;i++){const sx=Math.sin(P.h),sz=Math.cos(P.h);let vf=P.vx*sx+P.vz*sz,vl=-P.vx*sz+P.vz*sx;const av=Math.abs(vf),sg=Math.sign(vf)||1,vv=Math.max(av,3);
    const mu=1.09*(q.la+q.df*(on?1-D.aer*.6:1)*Math.min(av*av,6400))/g1*sf.mu*(on?1-D.sus*.06:1),bal=q.bal*.045;
    // transferência de peso: a suspensão leva um instante para passar a carga
    P.ax+=((P.axT||0)-P.ax)*Math.min(1,h*q.wt);P.ay+=((P.ayT||0)-P.ay)*Math.min(1,h*q.wt);
    const Nf=clamp(wf-P.ax/g1*q.hc/wb,.15,.85),Nr=1-Nf,lt=clamp(P.ay/g1*q.hc/tk,-.48,.48),ls=1-.16*lt*lt*4*.5,mF=mu*ls*(.975+bal),mR=mu*ls*(1.03-bal),cF=mF*g1*Nf,cR=mR*g1*Nr;
    P.ld=[Nf*(.5-lt),Nf*(.5+lt),Nr*(.5-lt),Nr*(.5+lt)];
    // direção
    const pk=2.09/sf.B,vfr=vf>1?Math.atan2(vl+a*P.yr,vv):0,kin=Math.atan(wb*mu*g1/(vv*vv)),hi=1-.22*sst(28,85,av);
    const dl=clamp(P.st*Math.max((pk*1.03+(1-A.k)*kin*.8)*hi,.56*(1-sst(2,13,av)))+A.k*vfr+pull0,-.68,.68);P.dl=dl;
    const dr=q.rs?P.st*(av<20?-.055*(1-av/20):.022*sst(20,45,av)):0;
    // forças ao longo do carro
    let xF=0,xR=0,lF=1,lR=1;const f=1-(vf/vm)*Math.abs(vf/vm),dem=inp.th>0&&!P.lock?inp.th*q.a0*(P.nitOn?1.7:1)*Math.max(f,-1.2)*eng*(on?1-D.eng*.13:1):0,sf0=[1,0,.4][q.dr];
    if(dem){for(const w of[0,1]){const sh=w?1-sf0:sf0;if(!sh)continue;const cap=w?cR:cF;let x=dem*sh;if(x>cap*.93){if(S.tc){x=cap*.93;P.tcOn=true}else{const e=x/(cap*.93)-1;spin=Math.max(spin,Math.min(1,e*1.6+.15));x=cap*.86;if(w)lR=Math.max(A.fl*.8,.72-e*.5);else lF=.7}}w?xR+=x:xF+=x}}
    if(P.esc)xR-=P.esc*1.2;
    if(!dem&&!inp.br)xR-=(.6+av*.022)*(av>.3?sg:0);
    if(inp.br>0){if(vf>.8){const B0=inp.br*1.16*mu*g1*q.brk*(1-.12*(sf.loose?1:0)),fs=clamp(Nf+.04,0,.9);for(const w of[0,1]){const cap=w?cR:cF;let x=B0*(w?1-fs:fs);if(x>cap*.95){if(S.abs){x=cap*.95;P.absOn=true}else{x=cap*.8;if(w)lR=.5;else{lF=.3;lockF=1}}}w?xR-=x:xF-=x}}else xR-=q.a0*.6*inp.br*(vf>-12?1:0)}
    if(vf>vm&&inp.th<=0)xR-=2;
    const hb=inp.hb&&av>4;if(hb){xR=Math.min(xR,0)-Math.min(cR*.5,4.2)*sg;lR=.34-q.sl*.12}
    // elipse de aderência: quem freia ou acelera no limite tem menos curva
    lF*=Math.sqrt(Math.max(A.fl*A.fl,1-(xF/cF)**2));if(!hb)lR*=Math.sqrt(Math.max(A.fl*A.fl,1-(xR/cR)**2))*(inp.th>0&&q.sl>0&&Math.abs(P.beta)>.2?1-q.sl*.25:1);
    const aF=vf>1?dl-vfr:0,aR=vf>1?dr-Math.atan2(vl-b*P.yr,vv):0,yF=cF*tyre(aF,sf.B)*lF,yR=cR*tyre(aR,sf.B)*lR;arM=aR;
    P.us=[clamp(Math.hypot(xF/cF,yF/cF),0,1.2),clamp(Math.hypot(xR/cR,yR/cR)+(hb?.4:0)+spin*.3,0,1.2)];
    const be=av>4?Math.atan2(vl,av):0;P.beta=be;
    let yr=P.yr+(a*yF*Math.cos(dl)-b*yR)/k2*h;yr+=(be*A.es*(hb||P.slip>.3&&Math.abs(inp.st)>.3?.25:1)+Math.sign(be)*Math.max(0,Math.abs(be)-A.lim)*24)*h;yr-=yr*(.35+.5*sst(30,90,av))*h;
    const ay=yF*Math.cos(dl)+yR,ax=xF*Math.cos(dl)+xR-yF*Math.sin(dl)*.45-sl-(av>1?sf.rr*sg*Math.min(1,av/6):0);
    // abaixo de uns 20 km/h o pneu só rola: usa a geometria da direção
    const k=vf<1?0:sst(2.5,6.5,av),yk=clamp(vf*Math.tan(dl)/wb,-2.6,2.6);
    P.yr=mix(yk,yr,k);vl=mix(vl*(1-Math.min(1,h*14)),vl+ay*h,k);vf+=ax*h;if(!inp.th&&!inp.br&&Math.abs(vf)<.25)vf=0;
    P.axT=clamp(ax+sl,-22,22);P.ayT=clamp(mix(P.yr*vf,ay,k),-26,26);P.vx=sx*vf-sz*vl;P.vz=sz*vf+sx*vl;P.h-=P.yr*h;ac=ax;ayM=ay;if(hb)spin=Math.max(spin,.2)}
  const av=Math.abs(P.vx*Math.sin(P.h)+P.vz*Math.cos(P.h));P.acc=ac;P.spin=spin;P.lockF=lockF;P.slip=clamp(Math.max(0,Math.abs(arM)-.17)*2.1+(inp.hb&&av>4?.42:0)+spin*.45+lockF*.35,0,1);P.nit=Math.min(1,P.nit+dt*(P.nitOn?0:.018+P.slip*.09)*q.nit)}
/* mola e amortecedor da carroceria: mergulha na freada, senta na arrancada, inclina na curva */
function suspend(dt,q){const s=q.roll,k=95/s,c=2*.42*Math.sqrt(k),bump=(P.sf?.bump||0)*Math.min(1,Math.abs(P.v||0)/22)*(P.air?0:1),n=()=>(Math.random()-.5)*bump;
  const tp=clamp(-(P.air?0:P.ax)*.0058*s,-.06,.085),tr=clamp((P.air?0:P.ay)*.0056*s,-.115,.115);
  P.pv+=((tp-P.pt)*k-P.pv*c+n()*5)*dt;P.pt+=P.pv*dt;P.rvv+=((tr-P.rl)*k-P.rvv*c+n()*6)*dt;P.rl+=P.rvv*dt;P.hv+=(-P.hh*k*1.3-P.hv*c+n()*3)*dt;P.hh=clamp(P.hh+P.hv*dt,-.09,.07)}

/* ---------- Danos: amassado na lataria e desgaste por sistema ---------- */
const DSYS=[['eng','Motor'],['tra','Câmbio'],['sus','Suspensão'],['aer','Aerodinâmica']];
const newDm=()=>({eng:0,tra:0,sus:0,aer:0});
let dents=[];
function hurt(im,nx,nz){if(!S.dn||im<6||!car)return;const c=Math.cos(P.h),s=Math.sin(P.h),lx=nx*c-nz*s,lz=nx*s+nz*c,m=car.m,t=Math.min(m.W/2/Math.max(.01,Math.abs(lx)),m.L/2/Math.max(.01,Math.abs(lz)));
  if(dents.length<14&&!(dents.length&&G.frames-dents.at(-1).f<8)){dents.push({x:-lx*t,y:.42+Math.random()*.25,z:-lz*t,dx:lx,dz:lz,a:Math.min(.24,.03+im*.0065),f:G.frames});car.dent(dents)}
  if(S.dn===2){const d=P.dm,k=Math.min(.3,(im-5)*.009),add=(n,v)=>d[n]=Math.min(1,d[n]+v),o=[...DSYS.map(x=>d[x[0]])];if(Math.abs(lz)>.6){if(lz<0){add('eng',k);add('aer',k*.8)}else{add('tra',k);add('aer',k*.5)}}else{add('sus',k*1.1);P.pullSide=lx>0?1:-1}
    DSYS.forEach(([n,t],i)=>{if(o[i]<.5&&d[n]>=.5)toast(t+' avariado: 50%. Conserte na pausa ou na garagem.',3)})}}
function repair(){dents=[];P.dm=newDm();P.pullSide=1;if(car?.dented)car.dent([])}

/* ---------- Telemetria ---------- */
function tele(){const c=$('tele'),on=S.tl===1;if(c.hidden===on)c.hidden=!on;if(!on)return;const g=c.getContext('2d'),W=520,H=S.dn===2?400:300;if(c.height!==H)c.height=H;g.clearRect(0,0,W,H);g.fillStyle='#12121cc8';g.fillRect(0,0,W,H);g.font='700 32px "Saira Condensed",sans-serif';g.textAlign='left';g.fillStyle='#fff';g.fillText(P.air>.08?'No ar':P.sf?.n||'Asfalto',20,36);
  g.textAlign='right';for(const[t,o,x]of[['ABS',P.absOn,W-100],['TC',P.tcOn||P.esc>.2,W-20]]){g.fillStyle=o?'#ffc21a':'#ffffff40';g.fillText(t,x,36)}
  const T=[[90,84],[190,84],[90,196],[190,196]],col2=u=>u>.98?'#ff3d6e':u>.8?'#ffc21a':'#1cc7bd';g.strokeStyle='#ffffff50';g.lineWidth=3;g.strokeRect(120,92,68,150);
  // pneus: altura cheia = carga; cor = quanto da aderência está em uso. Esquerda e direita vistas de cima
  T.forEach(([x,y],i)=>{const l=clamp(P.air>.08?0:P.ld[i]*2,0,1),u=P.us[i>>1];g.fillStyle='#ffffff22';g.fillRect(x,y,28,72);g.fillStyle=col2(u);g.fillRect(x,y+72*(1-l),28,72*l);g.fillStyle='#fff';g.font='700 25px "Saira Condensed",sans-serif';g.textAlign=i%2?'left':'right';g.fillText(Math.round(P.ld[i]*(P.air>.08?0:100))+'%',i%2?x+36:x-8,y+43)});
  const X=395,Y=168,R=84;g.strokeStyle='#ffffff40';g.lineWidth=2;for(const k of[1,.5]){g.beginPath();g.arc(X,Y,R*k,0,7);g.stroke()}g.beginPath();g.moveTo(X-R,Y);g.lineTo(X+R,Y);g.moveTo(X,Y-R);g.lineTo(X,Y+R);g.stroke();const gx=P.ay/GR,gy=P.ax/GR;g.fillStyle='#ff3d6e';g.beginPath();g.arc(X-clamp(gx/2,-1,1)*R,Y+clamp(gy/2,-1,1)*R,11,0,7);g.fill();g.fillStyle='#fff';g.textAlign='center';g.fillText(Math.hypot(gx,gy).toFixed(2).replace('.',',')+' g',X,Y+R+30);
  g.font='700 25px "Saira Condensed",sans-serif';if(S.dn===2)DSYS.forEach(([k,n],i)=>{const x=20+(i%2)*255,y=318+(i>>1)*40;g.textAlign='left';g.fillStyle='#fff';g.fillText(n,x,y+12);g.fillStyle='#ffffff22';g.fillRect(x+132,y,98,12);const v=1-P.dm[k];g.fillStyle=v>.6?'#1cc7bd':v>.3?'#ffc21a':'#ff3d6e';g.fillRect(x+132,y,98*v,12)})}
/* vibração do controle conforme piso, pneu e batida */
let rumT=0;function rumble(dt){if((rumT-=dt)>0)return;rumT=.09;try{for(const p of navigator.getGamepads?.()||[]){if(!p?.connected)continue;const v=Math.min(1,Math.abs(P.v||0)/30),st=clamp((P.sf?.bump||0)*v*.6+G.shake*.9+P.lockF*.5,0,1),wk=clamp(P.slip*.7+(P.absOn?.5:0)+(P.us[0]>.98?.25:0),0,1);if(st+wk>.05)p.vibrationActuator?.playEffect?.('dual-rumble',{duration:110,strongMagnitude:st,weakMagnitude:wk});break}}catch{}}

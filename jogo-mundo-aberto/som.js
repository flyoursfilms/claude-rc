/* Rota Livre: motor, vento, pneu e três rádios com música original. */
const Som=(()=>{
  let A,out,mus,fx,eng=[],eg,lp,wind,skid,dirt,nb,step=0,nt=0,vol=.7,station=0,mute=false;
  const hz=n=>440*2**((n-69)/12);
  const ST=[
   {n:'Rádio Baião',bpm:118,sw:0,k:[1,0,0,.8,0,0,.7,0],sn:[0,0,0,0,1,0,0,0],h:[.4,.5,1,.5,.4,.5,1,.5],b:[43,0,0,43,0,0,50,0],ch:[0,0,5,0,-2,0,5,7],lead:'square',m:[67,0,71,74,0,74,77,74,76,0,74,71,0,72,71,0,67,0,71,74,0,77,76,74,72,71,69,71,0,67,0,0]},
   {n:'Orla Noturna',bpm:102,k:[1,0,0,0,1,0,0,0],sn:[0,0,0,0,1,0,0,0],h:[.3,.3,.7,.3,.3,.3,.7,.5],b:[33,33,45,33,33,45,33,45],ch:[0,0,-4,-4,3,3,-2,-2],lead:'sawtooth',m:[69,0,0,72,0,76,0,74,0,0,72,0,69,0,0,0,67,0,0,72,0,74,0,76,0,79,0,76,74,0,72,0],pad:1},
   {n:'Samba Reggae',bpm:96,k:[1,0,0,1,0,0,1,0],sn:[0,1,0,0,1,0,.6,.6],h:[.5,.2,.5,.2,.5,.2,.5,.2],b:[36,0,0,36,0,43,0,48],ch:[0,0,5,5,7,7,5,0],lead:'triangle',m:[72,0,76,0,79,0,0,76,77,0,76,0,74,0,72,0,74,0,77,0,81,0,79,0,77,76,74,0,72,0,0,0],pad:1},
   {n:'Rádio desligado'}];
  const env=(g,t,v,l)=>{g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+l)};
  const tone=(f,t,l,ty,v,to,f2)=>{const o=A.createOscillator(),g=A.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+l);env(g,t,v,l);o.connect(g);g.connect(to);o.start(t);o.stop(t+l)};
  const hiss=(t,l,v,f,to,ty='highpass')=>{const s=A.createBufferSource(),q=A.createBiquadFilter(),g=A.createGain();s.buffer=nb;q.type=ty;q.frequency.value=f;env(g,t,v,l);s.connect(q);q.connect(g);g.connect(to);s.start(t,Math.random());s.stop(t+l)};
  const loop=(f,ty,Q)=>{const s=A.createBufferSource(),q=A.createBiquadFilter(),g=A.createGain();s.buffer=nb;s.loop=true;q.type=ty;q.frequency.value=f;q.Q.value=Q||1;g.gain.value=0;s.connect(q);q.connect(g);g.connect(fx);s.start();return{g,q}};
  const go=()=>{if(A){A.resume();return}try{A=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
    out=A.createDynamicsCompressor();const m=A.createGain();out.connect(m);m.connect(A.destination);Som.m=m;m.gain.value=mute?0:vol;mus=A.createGain();mus.gain.value=.34;mus.connect(out);fx=A.createGain();fx.connect(out);
    nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    lp=A.createBiquadFilter();lp.type='lowpass';eg=A.createGain();eg.gain.value=0;lp.connect(eg);eg.connect(fx);for(const[ty,r,v]of[['sawtooth',1,.5],['sawtooth',2.01,.25],['square',.5,.35]]){const o=A.createOscillator(),g=A.createGain();o.type=ty;g.gain.value=v;o.connect(g);g.connect(lp);o.start();eng.push([o,r])}
    wind=loop(500,'lowpass');skid=loop(1500,'bandpass',4);dirt=loop(300,'lowpass');nt=A.currentTime+.1};
  return{ST,go,get station(){return station},get mute(){return mute},
    next(){station=(station+1)%ST.length;return ST[station].n},setStation(i){station=clamp(i|0,0,ST.length-1)},
    toggle(){mute=!mute;if(Som.m)Som.m.gain.value=mute?0:vol;return mute},setMute(v){mute=v},hush(v){if(A)v?A.suspend():A.resume()},
    car(rpm,load,v,sk,off,on){if(!A)return;const t=A.currentTime,s=(g,x)=>g.gain.setTargetAtTime(x,t,.06);for(const[o,r]of eng)o.frequency.setTargetAtTime((38+rpm*125)*r,t,.03);lp.frequency.setTargetAtTime(260+rpm*1500*(.4+load*.6),t,.05);s(eg,on?.1+load*.1:0);s(wind.g,on?clamp(v/70,0,1)**2*.35:0);s(skid.g,on?sk*.2:0);s(dirt.g,on?off*clamp(v/20,0,1)*.6:0)},
    play(n,k=1){if(!A||mute)return;const t=A.currentTime;({beep:()=>tone(440,t,.2,'square',.12,fx),go:()=>tone(880,t,.6,'square',.14,fx),ok:()=>[659,880,1319].forEach((f,i)=>tone(f,t+i*.07,.18,'triangle',.25,fx)),hit:()=>{hiss(t,.35,.6*k,650,fx,'lowpass');tone(110,t,.25,'sine',.5*k,fx,38)},smash:()=>{hiss(t,.18,.3,1800,fx,'bandpass')},cam:()=>{hiss(t,.06,.4,3500,fx);tone(1600,t,.1,'sine',.15,fx)},win:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,t+i*.12,.35,'triangle',.22,fx)),shift:()=>hiss(t,.07,.12,900,fx,'bandpass'),nitro:()=>hiss(t,.8,.25,1400,fx,'bandpass'),back:()=>tone(900,t,.4,'sine',.12,fx,180)})[n]?.()},
    music(on){if(!A)return;const S=ST[station];if(!on||!S.k||mute){nt=A.currentTime+.1;return}if(nt<A.currentTime-.3)nt=A.currentTime;const d=30/S.bpm;
      while(nt<A.currentTime+.18){const b=step%8,bar=(step>>3)%8,t=nt,c=S.ch[bar];if(S.k[b])tone(105,t,.24,'sine',.8*S.k[b],mus,40);if(S.sn[b]){hiss(t,.14,.35*S.sn[b],1500,mus);tone(190,t,.09,'triangle',.25*S.sn[b],mus,120)}if(S.h[b])hiss(t,.045,.13*S.h[b],7500,mus);if(S.b[b])tone(hz(S.b[b]+c),t,d*1.3,'sawtooth',.2,mus),tone(hz(S.b[b]+c),t,d*1.4,'sine',.4,mus);const m=S.m[(step+((step>>6)%2?16:0))%32];if(m&&(step>>5)%4!==3){tone(hz(m),t,.3,S.lead,.09,mus);tone(hz(m)*1.007,t,.3,S.lead,.06,mus)}if(S.pad&&b===0)for(const q of[0,S===ST[1]?3:4,7])tone(hz(57+(S===ST[2]?3:0)+c+q),t,d*7.5,'triangle',.1,mus);step++;nt+=d}}}
})();

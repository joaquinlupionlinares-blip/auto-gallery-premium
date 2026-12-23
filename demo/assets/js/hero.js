/* ============ DEMO-CAR · portada «Garaje a oscuras» con el coche real ============ */
'use strict';
const Garage=(()=>{
  const sec=$('#top'),sticky=$('#gxSticky'),frame=$('#gxFrame');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let state='dark',visible=true,p=0,last=0,auto=0,shake=0,rev=0,blipDone=false;
  const ptr={tx:.15,ty:-.1,cx:.15,cy:-.1,has:false};
  const clamp01=v=>Math.max(0,Math.min(1,v));
  const smooth=(a,b,v)=>{const t=clamp01((v-a)/(b-a));return t*t*(3-2*t);};

  /* ---- una sola foto real, quieta: el coche entero y los datos alrededor (sin vueltas al bajar) ---- */
  const V={id:'04',L:[['h',488,350,92,34],['h',152,324,40,18]]};
  const BB={x0:97,y0:165,x1:994,y1:660};           /* el coche dentro de la foto 1024×768 */
  const frameL=$('#gxFrameL'),frameC=$('#gxFrameC'),box=$('#gxCar');
  frame.innerHTML=`<div class="gx-view"><img src="assets/fotos/macan-${V.id}.jpg" alt="" decoding="async"></div>`;
  frameC.innerHTML=`<div class="gx-view"><img src="assets/fotos/macan-${V.id}-cut.webp" alt="Porsche Macan S real de nuestro stock" decoding="async"></div>`;
  frameL.innerHTML=`<div class="gx-view">${V.L.map(([t,x,y,rx,ry])=>`<i class="gx-l ${t}" style="left:${(x/10.24).toFixed(2)}%;top:${(y/7.68).toFixed(2)}%;width:${(rx*2/10.24).toFixed(2)}%;height:${(ry*2/7.68).toFixed(2)}%"></i>`).join('')}</div>`;

  /* ---------------- sonido del garaje ---------------- */
  const A={ctx:null,master:null,on:true,bufs:null,loop:null,loopG:null,humG:null,amb:null};
  function unlock(){
    if(A.ctx){if(A.ctx.state==='suspended')A.ctx.resume();return;}
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    const ctx=A.ctx=new C();A.master=ctx.createGain();A.master.gain.value=A.on?1:0;A.master.connect(ctx.destination);
    A.echo=ctx.createDelay(1);A.echo.delayTime.value=.19;const fb=ctx.createGain();fb.gain.value=.38;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;
    A.echo.connect(lp);lp.connect(fb);fb.connect(A.echo);lp.connect(A.master);
    const len=ctx.sampleRate*2,nb=ctx.createBuffer(1,len,ctx.sampleRate),d=nb.getChannelData(0);let l=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;l=(l+.02*w)/1.02;d[i]=l*3.2;}
    const ns=ctx.createBufferSource();ns.buffer=nb;ns.loop=true;const nf=ctx.createBiquadFilter();nf.type='lowpass';nf.frequency.value=220;A.amb=ctx.createGain();A.amb.gain.value=.5;ns.connect(nf);nf.connect(A.amb);A.amb.connect(A.master);ns.start();
    A.humG=ctx.createGain();A.humG.gain.value=0;A.humG.connect(A.master);
    [[100,.05],[200,.025],[300,.012]].forEach(([f,g])=>{const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=f;const gg=ctx.createGain();gg.gain.value=g*.25;o.connect(gg);gg.connect(A.humG);o.start();});
    drips();
    $('#gxSound').textContent='🔊 Sonido';$('#gxSound').classList.remove('pulse');
    loadEngine();
  }
  function drips(){if(!A.ctx)return;setTimeout(()=>{if(visible&&state==='dark'||Math.random()<.35)drip();drips();},1400+Math.random()*3200);}
  function drip(){const c=A.ctx;if(!c||!visible)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='sine';const f=900+Math.random()*900;o.frequency.setValueAtTime(f*1.9,t);o.frequency.exponentialRampToValueAtTime(f*.55,t+.07);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+.004);g.gain.exponentialRampToValueAtTime(.0005,t+.16);o.connect(g);g.connect(A.echo);g.connect(A.master);o.start(t);o.stop(t+.2);}
  function clack(when=0,pitch=1){const c=A.ctx;if(!c)return;const t=c.currentTime+when;
    const len=c.sampleRate*.05,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);
    const s=c.createBufferSource();s.buffer=b;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1800*pitch;bp.Q.value=1.2;const g=c.createGain();g.gain.value=.55;s.connect(bp);bp.connect(g);g.connect(A.master);g.connect(A.echo);s.start(t);
    const o=c.createOscillator(),og=c.createGain();o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(40,t+.18);og.gain.setValueAtTime(.3,t);og.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(og);og.connect(A.master);o.start(t);o.stop(t+.3);}
  function hum(v,ramp=.02){if(A.humG)A.humG.gain.setTargetAtTime(v,A.ctx.currentTime,ramp);}
  const b2a=u=>{const s=atob(u.slice(u.indexOf(',')+1));const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer;};
  let engP=null;
  function loadEngine(){if(!A.ctx)return Promise.resolve();return engP||(engP=loadScript('assets/lib/media.js').then(async()=>{const o={};for(const k of ['arranque','bucle','aceleron'])o[k]=await new Promise((res,rej)=>A.ctx.decodeAudioData(b2a(DC_MEDIA[k]),res,rej));A.bufs=o;}).catch(()=>{}));}
  function engineStart(){const c=A.ctx;if(!c||!A.bufs)return;const t=c.currentTime+.03;const s=c.createBufferSource();s.buffer=A.bufs.arranque;const g=c.createGain();g.gain.value=.95;s.connect(g);g.connect(A.master);s.start(t);
    A.loopG=c.createGain();A.loopG.gain.value=0;A.loopG.connect(A.master);A.loop=c.createBufferSource();A.loop.buffer=A.bufs.bucle;A.loop.loop=true;A.loop.connect(A.loopG);const st=t+A.bufs.arranque.duration-.25;A.loop.start(st);A.loopG.gain.setValueAtTime(0,st);A.loopG.gain.linearRampToValueAtTime(.55,st+.3);}
  function blip(){const c=A.ctx;if(!c||!A.bufs||!A.loopG)return;const t=c.currentTime+.02,d=A.bufs.aceleron.duration;A.loopG.gain.setTargetAtTime(0,t,.04);A.loopG.gain.setTargetAtTime(.55,t+d-.3,.1);const s=c.createBufferSource();s.buffer=A.bufs.aceleron;const g=c.createGain();g.gain.value=1;s.connect(g);g.connect(A.master);s.start(t);}
  function setVisAudio(){if(!A.ctx)return;A.master.gain.setTargetAtTime(A.on&&visible?1:0,A.ctx.currentTime,.25);}

  /* ---------------- encendido ---------------- */
  const ign={t0:0,bar:[],silent:false};
  function ignite(silent){
    if(state!=='dark')return;state='igniting';
    const S=A.ctx&&A.bufs&&!silent;if(S)engineStart();
    else if(!silent)loadEngine().then(()=>{if(A.bufs&&!A.loop&&state!=='dark')engineStart();});
    sticky.classList.toggle('fast',!!silent);sticky.classList.add('igniting');$('#gxHint').classList.add('out');$('#gxIntro').classList.add('out');$('#gxIgnite').classList.add('done');
    ign.t0=performance.now();ign.silent=silent;
    if(!reduce&&!silent)setTimeout(()=>{shake=1;},S?420:0);
    [0,1,2].forEach(i=>setTimeout(()=>{ign.bar[i]=performance.now();clack(0,1+i*.08);hum(.35);},(silent?250:1100)+i*(silent?160:380)));
    setTimeout(()=>{state='on';sticky.classList.add('on');sticky.classList.remove('igniting');$('#gxRev').hidden=false;Bus.emit('garaje:on');},silent?900:2600);
    try{localStorage.setItem('democar-garaje','1');}catch(e){}
  }

  let W=0,H=0,B={x:0,y:0,w:1,h:1};
  function layout(){W=sticky.clientWidth;H=sticky.clientHeight;const sr=sticky.getBoundingClientRect(),r=box.getBoundingClientRect();B={x:r.left-sr.left,y:r.top-sr.top,w:Math.max(1,r.width),h:Math.max(1,r.height)};}
  new ResizeObserver(layout).observe(sticky);new ResizeObserver(layout).observe(box);layout();

  /* ---------------- bucle ---------------- */
  function loop(t){
    requestAnimationFrame(loop);
    if(!visible)return;
    const dt=Math.min(.05,(t-last)/1000||.016);last=t;
    const now=performance.now(),since=ign.t0?now-ign.t0:-1;
    /* luces del techo: tres golpes de fluorescente */
    const barK=ign.bar.map(b=>b?smooth(0,320,now-b):0);const room=(barK[0]||0)*.35+(barK[1]||0)*.3+(barK[2]||0)*.35;
    let flick=0;if(state==='dark'){flick=(Math.sin(t*.0021)>.985||Math.random()<.004)?1:0;if(A.humG)hum(flick?.18:.025,.01);}
    const headOn=since<0?0:smooth(ign.silent?0:380,ign.silent?300:520,since);
    const flash=since>380&&since<900?1-(since-380)/520:0;
    /* encuadre: el coche entero dentro de su hueco; a oscuras, un poco más cerca */
    const lit=ign.t0?smooth(0,1600,since):0;
    const k=Math.min(B.w/(BB.x1-BB.x0),B.h/(BB.y1-BB.y0))*(1+.1*(1-lit));
    const fw=1024*k,fh=768*k;
    const cx=B.x+B.w/2-((BB.x0+BB.x1)/2)*k,cy=B.y+B.h/2-((BB.y0+BB.y1)/2)*k;
    const sh=shake>0?shake*6:0;if(shake>0)shake=Math.max(0,shake-dt*1.6);
    const rs=rev>.02?rev*2.2:0;
    const jx=(Math.random()-.5)*(sh+rs),jy=(Math.random()-.5)*(sh+rs);
    const tf=`translate(${(cx+jx).toFixed(1)}px,${(cy+jy).toFixed(1)}px)`;
    [frame,frameL,frameC].forEach(f=>{f.style.width=fw.toFixed(1)+'px';f.style.height=fh.toFixed(1)+'px';f.style.transform=tf;});
    /* brillo de la nave */
    const dark=1-(state==='on'?1:smooth(1300,2600,Math.max(0,since)));
    sticky.style.setProperty('--dark',dark.toFixed(3));
    sticky.style.setProperty('--room',Math.max(room,flick*.18).toFixed(3));
    sticky.style.setProperty('--head',(headOn*(1+rev*.5)).toFixed(3));
    sticky.style.setProperty('--glare',flash.toFixed(3));
    sticky.style.setProperty('--rev',rev.toFixed(3));
    /* linterna */
    if(!ptr.has){auto+=dt;ptr.tx=Math.sin(auto*.55)*.55+.1;ptr.ty=Math.sin(auto*.8)*.18-.05;}
    ptr.cx+=(ptr.tx-ptr.cx)*Math.min(1,dt*7);ptr.cy+=(ptr.ty-ptr.cy)*Math.min(1,dt*7);
    sticky.style.setProperty('--lx',((ptr.cx+1)/2*100).toFixed(2)+'%');sticky.style.setProperty('--ly',((1-ptr.cy)/2*100).toFixed(2)+'%');
    /* destellos de los faros */
    const fl=$('#gxFlare');
    if(headOn>0){const sr=sticky.getBoundingClientRect(),fr=frame.getBoundingClientRect();
      V.L.forEach(([tp,x,y],i)=>{const el=fl.children[i];
        const px=fr.left-sr.left+x/1024*fr.width,py=fr.top-sr.top+y/768*fr.height;
        const o=headOn*(.3+flash*1.6+rev*.5)*(i?.45:1);
        el.style.opacity=o.toFixed(3);el.style.transform=`translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-50%) scale(${(.6+flash+rev*.5).toFixed(2)})`;});
    }else[...fl.children].forEach(el=>el.style.opacity=0);
    /* acelerador */
    if(A.loop)A.loop.playbackRate.setTargetAtTime(1+rev*.95,A.ctx.currentTime,.08);
    rev+=((revHold?1:0)-rev)*Math.min(1,dt*(revHold?2.2:3.5));
    $('#gxRev').style.opacity=Math.min(1,since>0?(since-2400)/700:0).toFixed(2);
  }

  /* ---------------- interacción ---------------- */
  sticky.addEventListener('pointermove',e=>{const r=sticky.getBoundingClientRect();ptr.has=true;ptr.tx=(e.clientX-r.left)/r.width*2-1;ptr.ty=-((e.clientY-r.top)/r.height*2-1);});
  sticky.addEventListener('pointerleave',()=>{ptr.has=false;});
  ['pointerdown','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,()=>{if(visible&&document.body.classList.contains('mode-web'))unlock();},{passive:true}));
  let gyro=false;function onOri(e){if(e.gamma==null)return;gyro=true;ptr.has=true;ptr.tx=Math.max(-1,Math.min(1,e.gamma/28));ptr.ty=Math.max(-1,Math.min(1,(45-e.beta)/30));}
  if(matchMedia('(pointer:coarse)').matches&&window.DeviceOrientationEvent){if(typeof DeviceOrientationEvent.requestPermission==='function')sticky.addEventListener('click',()=>{if(!gyro)DeviceOrientationEvent.requestPermission().then(s=>{if(s==='granted')addEventListener('deviceorientation',onOri);}).catch(()=>{});},{once:true});else addEventListener('deviceorientation',onOri);}
  const ig=$('#gxIgnite');let hold=null;
  function holdStart(e){if(state!=='dark'||hold)return;e&&e.preventDefault();unlock();const t0=performance.now();ig.classList.add('hold');
    const step=()=>{const k=Math.min(1,(performance.now()-t0)/900);ig.style.setProperty('--k',k);if(k>=1){hold=null;ig.classList.remove('hold');Promise.race([loadEngine(),sleep(1300)]).then(()=>ignite(false));return;}hold=requestAnimationFrame(step);};hold=requestAnimationFrame(step);}
  function holdEnd(){/* basta con tocar: si se suelta, el círculo termina de llenarse solo */}
  ig.addEventListener('pointerdown',holdStart);['pointerup','pointerleave','pointercancel'].forEach(ev=>ig.addEventListener(ev,holdEnd));
  ig.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)holdStart(e);});ig.addEventListener('keyup',holdEnd);
  ig.addEventListener('contextmenu',e=>e.preventDefault());
  let revHold=false;const rv=$('#gxRev');
  rv.addEventListener('pointerdown',e=>{e.preventDefault();unlock();revHold=true;rv.classList.add('press');});
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>rv.addEventListener(ev,()=>{revHold=false;rv.classList.remove('press');}));
  rv.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();revHold=true;rv.classList.add('press');}});rv.addEventListener('keyup',()=>{revHold=false;rv.classList.remove('press');});
  rv.addEventListener('contextmenu',e=>e.preventDefault());
  $('#gxSkip').onclick=()=>{unlock();loadEngine().then(()=>ignite(!A.bufs));};
  $('#gxSound').onclick=()=>{if(!A.ctx){unlock();return;}A.on=!A.on;$('#gxSound').textContent=A.on?'🔊 Sonido':'🔇 Sonido';setVisAudio();};
  new IntersectionObserver(es=>es.forEach(e=>{visible=e.isIntersecting&&document.body.classList.contains('mode-web');setVisAudio();}),{threshold:0}).observe(sec);
  Bus.on('bo:show',()=>{visible=false;setVisAudio();});Bus.on('web:show',()=>{const r=sec.getBoundingClientRect();visible=r.bottom>0;setVisAudio();});
  /* el sonido del motor se va bajando mientras se lee la portada, para que arranque al momento */
  setTimeout(()=>{if(!navigator.connection?.saveData)loadScript('assets/lib/media.js').catch(()=>{});},2500);
  setTimeout(()=>{$('#gxIgnite').hidden=false;$('#gxIgnite').classList.add('in');$('#gxHint').hidden=false;requestAnimationFrame(()=>$('#gxHint').classList.add('in'));},reduce?0:1300);
  /* si nadie arranca, el botón lo recuerda */
  setInterval(()=>{if(state==='dark'&&visible&&!hold){ig.classList.remove('nudge');void ig.offsetWidth;ig.classList.add('nudge');}},5200);
  /* arranque: cuando la primera foto está lista */
  const first=$('img',frame);
  const go=()=>{sticky.classList.add('ready');requestAnimationFrame(loop);if(reduce)ignite(true);};
  if(first.complete&&first.naturalWidth)go();else{first.onload=go;first.onerror=()=>{sticky.classList.add('static','on');state='on';Bus.emit('garaje:on');};}
  return {ignite:()=>ignite(false),get state(){return state;}};
})();

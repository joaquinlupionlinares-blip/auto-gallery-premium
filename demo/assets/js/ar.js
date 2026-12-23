/* ============ DEMO-CAR · «Ponlo en tu puerta» y «Selfie con el coche»: el coche real en tu foto, siempre con la marca del concesionario ============ */
'use strict';
const ARDoor=(()=>{
  const VIEWS=[['04','Tres cuartos'],['09','Del otro lado'],['02','De frente'],['12','Por detrás'],['22','Trasera']];
  const CAR='macan';
  const secure=window.isSecureContext;
  const coarse=matchMedia('(pointer:coarse)').matches;
  const camOK=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)&&secure;
  const published=/^https:/.test(location.protocol);
  const segOK=/^https?:/.test(location.protocol)&&typeof WebAssembly==='object';   /* el recorte de personas no carga desde un archivo local */
  const PUBLIC_URL=BRAND.url;
  const carUrl=()=>(published?location.origin+location.pathname:PUBLIC_URL)+'#coche='+CAR;
  let paint={color:null,finish:'metal',idx:0,name:'Gris volcán metalizado (el suyo)'},vw='04';

  /* ---------------- publicidad del concesionario en cada foto ---------------- */
  let QR=null;
  function qrCanvas(){if(QR)return Promise.resolve(QR);return loadScript('assets/lib/qr.js').then(()=>{const c=document.createElement('canvas');return Promise.resolve(DCQR.toCanvas(c,carUrl(),{width:300,margin:1,color:{dark:'#0b0b0d',light:'#ffffff'}})).then(()=>QR=c);}).catch(()=>null);}
  const FD=getComputedStyle(document.documentElement).getPropertyValue('--disp').trim()||'Arial';
  const FB=getComputedStyle(document.documentElement).getPropertyValue('--body').trim()||'Arial';
  function rr(g,x,y,w,h,r){g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);}
  const LOGO=BRAND.logo?Object.assign(new Image(),{src:BRAND.logo}):null;
  function brand(g,W,H,info={}){
    const c=carById(CAR),u=Math.min(W,H)/100,ls=v=>{if('letterSpacing' in g)g.letterSpacing=v;};
    g.save();
    /* logo arriba a la izquierda */
    if(LOGO&&LOGO.complete&&LOGO.naturalWidth){const lh=7.4*u,lx=3.2*u,ly=3.2*u,ih=lh*.56,iw=ih*LOGO.naturalWidth/LOGO.naturalHeight;
      g.fillStyle='rgba(8,9,12,.62)';rr(g,lx,ly,iw+3.4*u,lh,lh/2);g.fill();g.drawImage(LOGO,lx+1.7*u,ly+(lh-ih)/2,iw,ih);}
    else{
    g.font=`800 ${3.9*u}px ${FD}`;ls(`${.15*u}px`);const tw1=g.measureText('DEMO').width,tw2=g.measureText('-CAR').width;
    const lh=7.4*u,lx=3.2*u,ly=3.2*u,lw=lh*.62+1.6*u+tw1+tw2+2.6*u;
    g.fillStyle='rgba(8,9,12,.62)';rr(g,lx,ly,lw,lh,lh/2);g.fill();
    const m=lh*.62,mx=lx+lh*.19,my=ly+lh*.19;const gr=g.createLinearGradient(mx,my,mx+m,my+m);gr.addColorStop(0,'#ff4b2b');gr.addColorStop(1,'#ffb547');g.fillStyle=gr;rr(g,mx,my,m,m,m*.3);g.fill();
    g.fillStyle='#fff';g.beginPath();g.moveTo(mx+m*.36,my+m*.27);g.lineTo(mx+m*.64,my+m*.27);g.lineTo(mx+m*.8,my+m*.66);g.lineTo(mx+m*.2,my+m*.66);g.closePath();g.fill();
    g.textBaseline='middle';g.fillText('DEMO',mx+m+1.4*u,ly+lh/2+.2*u);g.fillStyle='#ff8a3d';g.fillText('-CAR',mx+m+1.4*u+tw1,ly+lh/2+.2*u);}
    /* franja de abajo */
    const bh=Math.min(H*.34,30*u);const bg=g.createLinearGradient(0,H-bh,0,H);bg.addColorStop(0,'rgba(0,0,0,0)');bg.addColorStop(.45,'rgba(0,0,0,.6)');bg.addColorStop(1,'rgba(0,0,0,.88)');g.fillStyle=bg;g.fillRect(0,H-bh,W,bh);
    const q=17*u,qx=W-q-3.2*u,qy=H-q-3.6*u;
    if(QR){g.fillStyle='#fff';rr(g,qx-.8*u,qy-.8*u,q+1.6*u,q+1.6*u,1.6*u);g.fill();g.imageSmoothingEnabled=false;g.drawImage(QR,qx,qy,q,q);g.imageSmoothingEnabled=true;
      g.font=`600 ${1.9*u}px ${FB}`;ls('0px');g.fillStyle='rgba(255,255,255,.85)';g.textAlign='center';g.fillText('Escanéalo y míralo',qx+q/2,qy-2.4*u);g.textAlign='left';}
    const tx=3.4*u,maxW=(QR?qx-4*u:W-6*u)-tx;
    g.textBaseline='alphabetic';
    g.font=`700 ${2.1*u}px ${FB}`;ls(`${.35*u}px`);g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--acc2').trim()||'#ff8a3d';g.fillText(info.kicker||'MI PRÓXIMO COCHE',tx,H-17.6*u,maxW);
    g.font=`800 ${5.4*u}px ${FD}`;ls('0px');g.fillStyle='#fff';g.fillText(c.nombre,tx,H-11.6*u,maxW);
    g.font=`500 ${2.5*u}px ${FB}`;g.fillStyle='rgba(255,255,255,.85)';g.fillText(`${info.name||c.color} · desde ${eur(c.cuota)}/mes`,tx,H-7.6*u,maxW);
    g.font=`600 ${2.2*u}px ${FB}`;g.fillStyle='rgba(255,255,255,.62)';g.fillText('Pruébalo gratis: reserva en la web del concesionario',tx,H-4.2*u,maxW);
    g.restore();
  }

  /* ---------------- recorte de personas (MediaPipe, en el propio navegador; nada sale del móvil) ---------------- */
  const Seg={p:null,seg:null,ts:0,prev:null,small:document.createElement('canvas'),mask:document.createElement('canvas'),
    load(){return this.p||(this.p=(async()=>{
      await loadScript('assets/lib/mp/vision_bundle.js');const V=window.Vision;const base=new URL('assets/lib/mp',location.href).href;
      const fs=await V.FilesetResolver.forVisionTasks(base);
      const mk=d=>V.ImageSegmenter.createFromOptions(fs,{baseOptions:{modelAssetPath:base+'/selfie_segmenter.tflite',delegate:d},runningMode:'VIDEO',outputCategoryMask:false,outputConfidenceMasks:true});
      try{this.seg=await mk('GPU');}catch(e){this.seg=await mk('CPU');}
      return this.seg;})());},
    /* calcula la máscara de la persona de un fotograma (espejado si hace falta) */
    run(src,sw,sh,mirror,res=320,smooth=true){
      if(!this.seg)return false;const w=res,h=Math.round(res*sh/sw);const s=this.small;if(s.width!==w||s.height!==h){s.width=w;s.height=h;}
      const g=s.getContext('2d');g.save();if(mirror){g.translate(w,0);g.scale(-1,1);}g.drawImage(src,0,0,w,h);g.restore();
      let data=null;this.ts=Math.max(this.ts+1,performance.now());
      try{this.seg.segmentForVideo(s,this.ts,r=>{const m=r.confidenceMasks&&r.confidenceMasks[0];if(m){data=m.getAsFloat32Array().slice();}});}catch(e){console.warn(e);return false;}
      if(!data)return false;
      const mk=this.mask;if(mk.width!==w||mk.height!==h){mk.width=w;mk.height=h;this.prev=null;}
      const mg=mk.getContext('2d'),im=mg.createImageData(w,h),d=im.data;
      if(!this.prev||this.prev.length!==data.length||!smooth)this.prev=new Float32Array(data.length);
      for(let i=0;i<data.length;i++){let v=(data[i]-.3)/.45;v=v<0?0:v>1?1:v;v=v*v*(3-2*v);const a=smooth?this.prev[i]*.4+v*.6:v;this.prev[i]=a;d[i*4+3]=a*255;}
      mg.putImageData(im,0,0);return true;},
    /* fracción ocupada por la persona en la mitad izquierda y derecha (parte de abajo de la imagen) */
    sides(){const m=this.prev,w=this.mask.width,h=this.mask.height;if(!m)return null;let l=0,r=0;
      for(let y=Math.floor(h*.35);y<h;y+=2)for(let x=0;x<w;x+=2){const v=m[y*w+x];if(x<w/2)l+=v;else r+=v;}return {l,r};}
  };

  /* ---------------- ventana de entrada ---------------- */
  function open(){
    Comp.dispose();
    const selfieBtns=segOK?`${camOK?'<button class="btn btn-acc" data-ar="selfie">Abrir la cámara frontal</button>':''}<label class="btn ${camOK?'btn-glass':'btn-acc'}" style="cursor:pointer">${camOK?'o sube un selfie':'Subir un selfie'}<input type="file" accept="image/*" id="arSelfie" hidden></label>`
      :`<p class="ar-warn">Funciona en la web publicada (https). Abriendo el archivo en el ordenador no se puede recortar a la persona.</p>`;
    openModal(`<span class="kicker">Coche real · Porsche Macan S</span><h2 style="font-size:clamp(28px,4vw,40px)">Hazte un selfie con él o llévatelo a casa</h2>
      <p class="mut" style="margin:6px 0 20px;font-size:15.5px">Es el coche de verdad, recortado de sus fotos. Píntalo como quieras: cada foto sale con la marca del concesionario, lista para compartir.</p>
      <div class="ar-opts ar-3">
        <div class="ar-opt ar-star"><div class="ar-ico">🤳</div><h3>Selfie con el coche</h3><p>Ponte delante: la cámara te recorta y el coche queda detrás de ti. O en el concesionario, sin moverte de casa.</p>${selfieBtns}</div>
        <div class="ar-opt"><div class="ar-ico">📱</div><h3>En tu calle</h3>
          ${camOK?`<p>Apunta a tu entrada o tu garaje, colócalo con el dedo y dispara.</p><button class="btn btn-acc" data-ar="cam">Abrir la cámara</button>`
          :`<p>${secure?'Este navegador no deja usar la cámara.':'La cámara funciona en la web publicada (https).'}</p><button class="btn btn-dark" data-ar="foto">Usa una foto →</button>`}</div>
        <div class="ar-opt"><div class="ar-ico">🏡</div><h3>En una foto de tu casa</h3><p>Sube una foto de tu entrada y colócalo encima. Funciona en cualquier ordenador.</p>
          <label class="btn btn-acc" style="cursor:pointer">Subir mi foto<input type="file" accept="image/*" id="arFile" hidden></label>
          <button class="btn btn-glass" data-ar="ejemplo">Usar una foto de ejemplo</button></div>
      </div>
      ${!coarse&&published?`<div class="ar-qr-row"><canvas id="arQr"></canvas><div><b>¿Estás en el ordenador?</b><p class="mut">Escanéalo con el móvil y hazte el selfie allí.</p></div></div>`:''}
      <p class="ar-note">🔒 La foto se hace en tu móvil y no se sube a ningún sitio. En la web real, cada coche del stock se recorta igual de sus fotos.</p>`,{wide:true});
    if(!coarse&&published)loadScript('assets/lib/qr.js').then(()=>DCQR.toCanvas($('#arQr'),location.href.split('#')[0]+'#ar',{width:130,margin:1,color:{dark:'#0b0b0d',light:'#ffffff'}})).catch(()=>{});
  }
  document.addEventListener('click',e=>{
    const vb=e.target.closest('[data-arv]');if(vb){vw=vb.dataset.arv;$$('[data-arv]').forEach(b=>b.classList.toggle('on',b===vb));Comp.redraw();return;}
    const bg=e.target.closest('[data-arbg]');if(bg){Comp.bg=bg.dataset.arbg;if(Comp.bg==='tienda'){Comp.pos={x:.68,y:.86};const s=$('#phS');if(s){s.value=Math.max(+s.value,125);fillRange(s);}}$$('[data-arbg]').forEach(b=>b.classList.toggle('on',b===bg));Comp.ui();Comp.redraw();return;}
    const a=e.target.closest('[data-ar]');if(!a)return;const v=a.dataset.ar;
    if(v==='cam')Comp.open({kind:'calle'});else if(v==='selfie')Comp.open({kind:'selfie'});
    else if(v==='ejemplo')loadScript('assets/lib/ejemplo.js').then(()=>Comp.open({kind:'foto',src:DC_EJEMPLO,ejemplo:true}));else if(v==='foto')$('#arFile')?.click();
    else if(v==='save')Comp.save();else if(v==='share')Comp.share();else if(v==='other')open();else if(v==='flip'){Comp.flip=!Comp.flip;Comp.redraw();}
  });
  document.addEventListener('change',e=>{const id=e.target.id;if(id!=='arFile'&&id!=='arSelfie')return;const f=e.target.files[0];if(!f)return;const r=new FileReader();
    r.onload=()=>Comp.open({kind:id==='arSelfie'||Comp.kind==='selfiefoto'&&id==='arFile'?'selfiefoto':'foto',src:r.result});r.readAsDataURL(f);});
  ACT['ar-open']=()=>open();
  if(/#ar$/.test(location.hash))setTimeout(open,900);

  /* ---------------- compositor ---------------- */
  const Comp={V:null,stream:null,flip:false,pos:{x:.5,y:.86},kind:'foto',bg:'aqui',seg:false,raf:0,
    get cam(){return this.kind==='calle'||this.kind==='selfie';},
    get selfie(){return this.kind==='selfie'||this.kind==='selfiefoto';},
    get mirror(){return this.kind==='selfie';},
    dispose(){cancelAnimationFrame(this.raf);if(this.stream){this.stream.getTracks().forEach(t=>t.stop());this.stream=null;}this.ro&&this.ro.disconnect();this.ro=null;this.on=false;},
    ui(){const t=this.selfie&&this.bg==='tienda';const b=$('#phBL'),vv=$('.ph-views');if(b)b.hidden=t;if(vv)$$('[data-ar="flip"]',vv).forEach(x=>x.hidden=t);
      const h=$('#phHint');if(h){h.style.opacity=1;h.textContent=t?'Estás en el concesionario · arrastra para mover el coche':`Arrastra el coche para moverlo${coarse?' · pellizca para cambiar el tamaño':''}`;}},
    async open(o){
      this.dispose();this.kind=o.kind;this.flip=false;this.bg='aqui';this.seg=false;Seg.prev=null;this.moved=false;this.placed=false;
      this.pos=o.ejemplo?{x:.47,y:.9}:this.selfie?{x:.74,y:.86}:{x:.5,y:.88};vw='04';
      const sizeDef=o.ejemplo?66:this.selfie?112:60;
      const title={calle:'Aparca el coche en tu calle',foto:'Aparca el coche en tu casa',selfie:'Selfie con tu próximo coche',selfiefoto:'Selfie con tu próximo coche'}[this.kind];
      openModal(`<div class="ph-head"><div><span class="kicker">${this.cam?'Tu cámara':'Tu foto'}</span><h2 style="font-size:28px">${title}</h2></div><button class="btn btn-dark btn-sm" data-ar="other">← Otra opción</button></div>
        <div class="ph-stage" id="phStage">${this.cam?'<video id="phVid" playsinline muted autoplay></video>':''}<canvas id="phCanvas"></canvas><div class="ph-hint" id="phHint"></div><div class="ph-seg" id="phSeg" hidden></div><div class="ph-load" id="phLoad"><div class="spinner"></div></div></div>
        ${this.selfie?`<div class="ph-bg" id="phBg"><button data-arbg="aqui" class="on">📍 Donde estás</button><button data-arbg="tienda">🏢 En el concesionario</button></div>`:''}
        <div class="ph-views">${VIEWS.map(([id,t])=>`<button data-arv="${id}" class="${id===vw?'on':''}">${t}</button>`).join('')}<button data-ar="flip">⇋ Voltear</button></div>
        <div class="ph-ctl2">
          <div class="ph-sl"><label id="phSizeL">Tamaño<input type="range" id="phS" min="20" max="160" value="${sizeDef}"></label><label id="phBL">Luz<input type="range" id="phB" min="55" max="125" value="${o.ejemplo?96:100}"></label></div>
          <div id="phPaint"></div>
        </div>
        <div class="ph-act"><button class="btn btn-acc" data-ar="save">📸 ${this.cam?'Hacer la foto':'Guardar la foto'}</button>${navigator.canShare?'<button class="btn btn-glass" data-ar="share">Compartir</button>':''}${this.cam?'':`<label class="btn btn-dark" style="cursor:pointer">Cambiar foto<input type="file" accept="image/*" id="${this.selfie?'arSelfie':'arFile'}" hidden></label>`}</div>
        <p class="ar-note">✓ Sale con la marca del concesionario y un código para ver el coche: si la compartes, la ven tus amigos.${o.ejemplo?' · Foto de ejemplo: Steffen Mokosch, CC BY-SA 4.0 (Wikimedia Commons).':''}</p>`,{wide:true});
      CarSpin.picker($('#phPaint'),{small:true,note:false,color:paint.idx,finish:paint.finish,onChange:p=>{paint=p;this.redraw();}});
      this.ui();
      const fail=t=>{const l=$('#phLoad');if(l)l.innerHTML=`<p style="padding:20px;text-align:center;max-width:420px">${t}</p>`;};
      try{
        if(this.cam){this.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:this.selfie?'user':'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});
          const v=$('#phVid');v.srcObject=this.stream;await v.play().catch(()=>{});await new Promise(r=>v.videoWidth?r():v.onloadedmetadata=r);this.media=v;this.mw=v.videoWidth;this.mh=v.videoHeight;}
        else{const img=new Image();img.src=o.src;await img.decode();this.media=img;this.mw=img.naturalWidth;this.mh=img.naturalHeight;}
      }catch(e){fail(e&&e.name==='NotAllowedError'?'No has dado permiso para usar la cámara. Puedes darlo en el candado de la barra de direcciones, o subir una foto.':'No se pudo abrir. Prueba con una foto.');return;}
      this.ar=this.mw/this.mh;
      [this.V]=await Promise.all([CarSpin.load(),qrCanvas()]);this.on=true;$('#phLoad')?.remove();
      /* recorte de la persona */
      if(this.selfie){const chip=$('#phSeg');chip.hidden=false;chip.textContent='Preparando el recorte… (solo la primera vez)';
        Seg.load().then(()=>{this.seg=true;chip.textContent='✓ Te recorto en tiempo real';setTimeout(()=>chip.hidden=true,2500);if(!this.cam){Seg.run(this.media,this.mw,this.mh,false,512,false);}this.redraw();})
          .catch(e=>{console.warn(e);this.seg=false;chip.textContent='Modo sencillo: el coche delante de ti';$('#phBg')&&($('#phBg').hidden=true);this.pos={x:.5,y:1.02};this.redraw();});}
      const st=$('#phStage');
      const fit=()=>{if(!this.on||!st.isConnected)return;st.style.width='';const maxW=Math.min(st.parentElement.clientWidth,innerHeight*.58*this.ar);st.style.width=maxW+'px';st.style.height=maxW/this.ar+'px';
        const cv=$('#phCanvas'),d=Math.min(devicePixelRatio||1,2),w=Math.min(1280,Math.round(maxW*d));cv.width=w;cv.height=Math.round(w/this.ar);this.redraw();};
      this.ro=new ResizeObserver(fit);this.ro.observe(st);fit();
      ['phS','phB'].forEach(id=>$('#'+id).addEventListener('input',()=>this.redraw()));fillAll($('#modal'));
      /* bucle de la cámara */
      if(this.cam){const loop=()=>{if(!this.on)return;this.raf=requestAnimationFrame(loop);if(this.seg)Seg.run(this.media,this.mw,this.mh,this.mirror);this.redraw(true);};loop();}
      /* mover y pellizcar */
      const pts=new Map();let start=null;
      st.addEventListener('pointerdown',e=>{this.moved=true;st.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});$('#phHint').style.opacity=0;start={pos:{...this.pos},s:+$('#phS').value,pts:new Map(pts)};});
      st.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId)||!start)return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const r=st.getBoundingClientRect();
        if(pts.size===1){const p0=start.pts.get(e.pointerId);if(!p0)return;this.pos.x=clamp(start.pos.x+(e.clientX-p0.x)/r.width,0,1);this.pos.y=clamp(start.pos.y+(e.clientY-p0.y)/r.height,.1,1.15);}
        else if(pts.size===2&&start.pts.size===2){const [a,b]=[...pts.values()],[a0,b0]=[...start.pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y),d0=Math.hypot(a0.x-b0.x,a0.y-b0.y)||1;const s=$('#phS');s.value=clamp(start.s*d/d0,20,160);fillRange(s);}
        this.redraw();});
      const up=e=>{pts.delete(e.pointerId);start=pts.size?{pos:{...this.pos},s:+$('#phS').value,pts:new Map(pts)}:null;};
      st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
      st.addEventListener('wheel',e=>{e.preventDefault();const s=$('#phS');s.value=clamp(+s.value-Math.sign(e.deltaY)*4,20,160);fillRange(s);this.redraw();},{passive:false});
    },
    /* el coche pintado y su sombra */
    car(g,W,H){
      const v=this.V[vw];const im=CarSpin.paint(v,paint.color,null,paint.finish);
      const carW=W*(+$('#phS').value/100);const sc=carW/(v.x1-v.x0);const dw=v.W*sc,dh=v.H*sc;
      const bx=this.pos.x*W,by=this.pos.y*H;const x=bx-((v.x0+v.x1)/2)*sc,y=by-DC_MACAN.base*sc;
      g.save();const sg=g.createRadialGradient(0,0,0,0,0,1);sg.addColorStop(0,'rgba(0,0,0,.55)');sg.addColorStop(.55,'rgba(0,0,0,.28)');sg.addColorStop(1,'rgba(0,0,0,0)');
      g.translate(bx,by-dh*.012);g.scale(carW*.6,dh*.07);g.fillStyle=sg;g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fill();g.restore();
      g.save();g.filter=`brightness(${+$('#phB').value/100})`;
      if(this.flip){g.translate(bx*2,0);g.scale(-1,1);}
      g.drawImage(im,x,y,dw,dh);g.restore();
    },
    /* fondo «En el concesionario»: la foto real del coche en la exposición, con el color elegido */
    tienda(g,W,H){
      const v=this.V[vw],ph=this.bgImg&&this.bgImg[vw];if(!ph){this.loadBg();g.fillStyle='#16181d';g.fillRect(0,0,W,H);return;}
      const [s,x1,y1,ox,oy]=v.map;const cw=(v.x1-v.x0)/s;const k=W*(+$('#phS').value/100)*.95/cw;const pw=1024*k,phh=768*k;
      const cx=((v.x0+v.x1)/2-ox)/s+x1;const PX=this.pos.x*W-cx*k,PY=H-phh*(.97+(.86-this.pos.y)*.8);
      g.save();g.filter='blur(18px) brightness(.55)';const kk=Math.max(W/1024,H/768)*1.1;g.drawImage(ph,(W-1024*kk)/2,(H-768*kk)/2,1024*kk,768*kk);g.restore();
      const t=document.createElement('canvas');t.width=W;t.height=H;const tg=t.getContext('2d');tg.drawImage(ph,PX,PY,pw,phh);
      if(paint.color||paint.finish!=='metal'){const p=CarSpin.paint(v,paint.color,null,paint.finish);tg.drawImage(p,PX+k*(x1-ox/s),PY+k*(y1-oy/s),v.W*k/s,v.H*k/s);}
      tg.globalCompositeOperation='destination-in';const fg=tg.createLinearGradient(0,PY,0,PY+phh*.18);fg.addColorStop(0,'rgba(0,0,0,0)');fg.addColorStop(1,'#000');tg.fillStyle=fg;tg.fillRect(0,0,W,H);
      g.drawImage(t,0,0);},
    loadBg(){if(this._bgL)return;this._bgL=1;this.bgImg={};VIEWS.forEach(([id])=>{const i=new Image();i.onload=()=>{this.bgImg[id]=i;this.redraw();};i.src=`assets/fotos/macan-${id}.jpg`;});},
    /* dibuja la escena completa en un lienzo W×H */
    scene(g,W,H){
      const m=this.media,mir=this.mirror;
      const frame=(cg)=>{cg.save();if(mir){cg.translate(W,0);cg.scale(-1,1);}cg.drawImage(m,0,0,W,H);cg.restore();};
      const person=this.selfie&&this.seg&&Seg.mask.width>0;
      if(person&&!this.placed&&!this.moved){this.placed=true;const sd=Seg.sides();if(sd){const left=sd.l<sd.r;this.pos={x:left?.24:.76,y:.86};this.flip=left;}}
      if(this.selfie&&this.bg==='tienda'&&person)this.tienda(g,W,H);
      else{frame(g);this.car(g,W,H);}
      if(person){const p=this.pl||(this.pl=document.createElement('canvas'));p.width=W;p.height=H;const pg=p.getContext('2d');frame(pg);
        pg.globalCompositeOperation='destination-in';pg.filter=`blur(${Math.max(1,W/Seg.mask.width*.7)}px)`;pg.drawImage(Seg.mask,0,0,W,H);pg.filter='none';g.drawImage(p,0,0);}
      brand(g,W,H,{name:paint.name});
    },
    redraw(fromLoop){if(!this.on||!this.V)return;if(this.cam&&!fromLoop)return;const cv=$('#phCanvas');if(!cv)return;this.scene(cv.getContext('2d'),cv.width,cv.height);},
    async compose(){
      const W=Math.min(1600,this.mw),H=Math.round(W/this.ar);
      if(this.selfie&&this.seg)Seg.run(this.media,this.mw,this.mh,this.mirror,512,false);
      const c=document.createElement('canvas');c.width=W;c.height=H;this.scene(c.getContext('2d'),W,H);
      return new Promise(r=>c.toBlob(r,'image/jpeg',.9));},
    async save(){if(!this.on)return;const b=await this.compose();const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=this.selfie?'selfie-con-mi-proximo-coche.jpg':'mi-proximo-coche.jpg';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},800);
      const f=document.createElement('div');f.className='sr-flash';$('#phStage').appendChild(f);setTimeout(()=>f.remove(),600);toast('📸 Foto guardada, con la marca del concesionario');lead();},
    async share(){if(!this.on)return;const b=await this.compose();const f=new File([b],this.selfie?'selfie-con-mi-proximo-coche.jpg':'mi-proximo-coche.jpg',{type:'image/jpeg'});
      if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'Mi próximo coche',text:`Mira mi próximo coche 😍 Pruébalo tú también: ${carUrl()}`});lead();}catch(e){}}else this.save();}
  };
  Bus.on('modal:closed',()=>Comp.dispose());
  let leadT=0;function lead(){const k=Comp.selfie?'selfie':'foto';logAct(k,CAR,paint.name);if(Date.now()-leadT<20000)return;leadT=Date.now();
    boEvent({feed:{ico:k==='selfie'?'🤳':'📸',t:k==='selfie'?`Un visitante se ha hecho un selfie con el Macan (${paint.name}) con tu marca`:`Un visitante ha puesto el Macan (${paint.name}) en la puerta de su casa`},
      notif:{t:k==='selfie'?'Selfie con el Macan':'Foto con el Macan en su casa',s:'Cliente muy interesado: escríbele si deja sus datos'},go:'inicio'});}
  return {open,Comp,brand,qrCanvas,Seg};
})();

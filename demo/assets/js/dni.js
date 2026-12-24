/* ============ DEMO-CAR · escáner de DNI: cámara o foto, esquinas, enderezado y recorte (todo en el navegador) ============ */
'use strict';
const Dni=(()=>{
  const OW=1012,OH=638;                       /* proporción de una tarjeta ID-1 (85,6 × 54 mm) */
  let ui=null,stream=null,opts=null,src=null,pts=null,out=null,mejora=true;
  /* ---------- álgebra: homografía de 4 puntos ---------- */
  function solve(A,b){const n=b.length;for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];
      for(let r=i+1;r<n;r++){const f=A[r][i]/A[i][i];for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i];}}
    const x=Array(n).fill(0);for(let i=n-1;i>=0;i--){let s=b[i];for(let c=i+1;c<n;c++)s-=A[i][c]*x[c];x[i]=s/A[i][i];}return x;}
  function homog(from,to){const A=[],b=[];for(let i=0;i<4;i++){const [x,y]=from[i],[X,Y]=to[i];A.push([x,y,1,0,0,0,-X*x,-X*y]);b.push(X);A.push([0,0,0,x,y,1,-Y*x,-Y*y]);b.push(Y);}return solve(A,b);}
  /* pinta src (deformado) dentro de dst: para cada píxel destino busca su origen */
  function warp(srcCv,quad,dstW,dstH){const d=document.createElement('canvas');d.width=dstW;d.height=dstH;
    const h=homog([[0,0],[dstW,0],[dstW,dstH],[0,dstH]],quad);const S=srcCv.getContext('2d').getImageData(0,0,srcCv.width,srcCv.height),s=S.data,sw=S.width,sh=S.height;
    const g=d.getContext('2d'),O=g.createImageData(dstW,dstH),o=O.data;
    for(let v=0;v<dstH;v++)for(let u=0;u<dstW;u++){const w=h[6]*u+h[7]*v+1,x=(h[0]*u+h[1]*v+h[2])/w,y=(h[3]*u+h[4]*v+h[5])/w;
      const x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0,i=(v*dstW+u)*4;if(x0<0||y0<0||x0>=sw-1||y0>=sh-1){o[i+3]=255;continue;}
      const a=(y0*sw+x0)*4,b=a+4,c=a+sw*4,e=c+4;for(let k=0;k<3;k++)o[i+k]=(s[a+k]*(1-fx)+s[b+k]*fx)*(1-fy)+(s[c+k]*(1-fx)+s[e+k]*fx)*fy;o[i+3]=255;}
    g.putImageData(O,0,0);return d;}
  function ordena(p){const s=p.map(q=>q[0]+q[1]),df=p.map(q=>q[0]-q[1]);const tl=p[s.indexOf(Math.min(...s))],br=p[s.indexOf(Math.max(...s))],tr=p[df.indexOf(Math.max(...df))],bl=p[df.indexOf(Math.min(...df))];
    const q=[tl,tr,br,bl];const dd=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);return dd(tl,bl)>dd(tl,tr)*1.1?[bl,tl,tr,br]:q;}  /* si está en vertical, se gira */
  /* ---------- detección automática de la tarjeta ---------- */
  function detecta(cv){const k=Math.min(1,320/Math.max(cv.width,cv.height)),w=Math.max(8,Math.round(cv.width*k)),h=Math.max(8,Math.round(cv.height*k));
    const t=document.createElement('canvas');t.width=w;t.height=h;const g=t.getContext('2d');g.drawImage(cv,0,0,w,h);const D=g.getImageData(0,0,w,h).data;
    const gr=new Uint8Array(w*h),hist=new Uint32Array(256);for(let i=0;i<w*h;i++){const v=(D[i*4]*.3+D[i*4+1]*.59+D[i*4+2]*.11)|0;gr[i]=v;hist[v]++;}
    let sum=0;for(let i=0;i<256;i++)sum+=i*hist[i];let sB=0,wB=0,best=0,th=128;for(let i=0;i<256;i++){wB+=hist[i];if(!wB)continue;const wF=w*h-wB;if(!wF)break;sB+=i*hist[i];const mB=sB/wB,mF=(sum-sB)/wF,bt=wB*wF*(mB-mF)**2;if(bt>best){best=bt;th=i;}}
    const lab=new Int32Array(w*h).fill(-1),st=[];let cand=null;
    for(let i0=0;i0<w*h;i0++){if(lab[i0]>=0)continue;const val=gr[i0]>th;const q=[i0];lab[i0]=i0;let area=0,brd=0,mnS=1e9,mxS=-1e9,mnD=1e9,mxD=-1e9,P={};
      while(q.length){const i=q.pop();const x=i%w,y=(i/w)|0;area++;if(x===0||y===0||x===w-1||y===h-1)brd++;const s=x+y,d=x-y;
        if(s<mnS){mnS=s;P.tl=[x,y];}if(s>mxS){mxS=s;P.br=[x,y];}if(d>mxD){mxD=d;P.tr=[x,y];}if(d<mnD){mnD=d;P.bl=[x,y];}
        for(const j of [i-1,i+1,i-w,i+w]){if(j<0||j>=w*h||lab[j]>=0)continue;if((j===i-1&&x===0)||(j===i+1&&x===w-1))continue;if((gr[j]>th)!==val)continue;lab[j]=i0;q.push(j);}}
      if(area<w*h*.06||area>w*h*.9||brd>(w+h)*.08)continue;
      const quad=[P.tl,P.tr,P.br,P.bl];const qa=Math.abs(quad.reduce((a,p,i)=>{const n=quad[(i+1)%4];return a+p[0]*n[1]-n[0]*p[1];},0))/2;
      const fill=area/qa;if(fill<.62||fill>1.15)continue;if(!cand||area>cand.area)cand={area,quad};}
    if(!cand)return null;return ordena(cand.quad.map(([x,y])=>[(x+.5)/k,(y+.5)/k]));}
  const porDefecto=cv=>{const mx=cv.width*.12,my=cv.height*.18;return [[mx,my],[cv.width-mx,my],[cv.width-mx,cv.height-my],[mx,cv.height-my]];};

  /* ---------- DNI de ejemplo (espécimen) fotografiado sobre una mesa ---------- */
  function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
  function tarjeta(rev){const c=document.createElement('canvas');c.width=856;c.height=540;const g=c.getContext('2d');
    rr(g,0,0,856,540,34);g.save();g.clip();const lg=g.createLinearGradient(0,0,856,540);lg.addColorStop(0,'#eaf1f2');lg.addColorStop(.55,'#d5e5ea');lg.addColorStop(1,'#c4d9e0');g.fillStyle=lg;g.fillRect(0,0,856,540);
    g.globalAlpha=.18;g.strokeStyle='#5f8c99';for(let i=0;i<40;i++){g.beginPath();for(let x=0;x<=856;x+=8)g.lineTo(x,40+i*13+Math.sin(x/38+i)*6);g.stroke();}g.globalAlpha=1;
    g.fillStyle='#24566a';g.font='700 26px Segoe UI,Arial';g.fillText('DOCUMENTO DE EJEMPLO',40,58);g.font='600 18px Segoe UI,Arial';g.fillStyle='#4b7280';g.fillText('Espécimen para probar el escáner · sin validez',40,86);
    if(!rev){const ph=g.createLinearGradient(0,120,0,440);ph.addColorStop(0,'#b9c6cc');ph.addColorStop(1,'#8fa1a9');g.fillStyle=ph;rr(g,40,118,230,300,14);g.fill();
      g.fillStyle='#66787f';g.beginPath();g.arc(155,225,58,0,7);g.fill();g.beginPath();g.ellipse(155,400,105,80,0,Math.PI,0);g.fill();
      const F=[['APELLIDOS','ESPÉCIMEN EJEMPLO'],['NOMBRE','CARMEN'],['SEXO · NACIONALIDAD','F · ESP'],['FECHA DE NACIMIENTO','01 01 1980'],['VÁLIDO HASTA','01 01 2031']];
      F.forEach(([l,v],i)=>{g.fillStyle='#4b7280';g.font='600 15px Segoe UI,Arial';g.fillText(l,300,140+i*60);g.fillStyle='#10242c';g.font='700 25px Segoe UI,Arial';g.fillText(v,300,166+i*60);});
      g.fillStyle='#10242c';g.font='800 34px Consolas,monospace';g.fillText('99999999R',40,478);}
    else{g.fillStyle='#4b7280';g.font='600 15px Segoe UI,Arial';g.fillText('DOMICILIO',40,140);g.fillStyle='#10242c';g.font='700 24px Segoe UI,Arial';g.fillText('C/ DE EJEMPLO, 1',40,168);g.fillText('28000 MADRID',40,198);
      g.fillStyle='#f7fafa';g.fillRect(0,360,856,180);g.fillStyle='#14232a';g.font='600 30px Consolas,monospace';['IDESPEJM000000099999999R<<<<<','8001014F3101017ESP<<<<<<<<<<<4','EJEMPLO<ESPECIMEN<<CARMEN<<<<<'].forEach((l,i)=>g.fillText(l,30,410+i*42));}
    g.save();g.translate(428,270);g.rotate(-.32);g.fillStyle='rgba(220,40,40,.28)';g.font='900 92px Segoe UI,Arial';g.textAlign='center';g.fillText('ESPÉCIMEN',0,30);g.restore();
    g.restore();return c;}
  function ejemplo(rev){const W=1600,H=1200,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
    const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#4a2f1d');bg.addColorStop(1,'#2a1a10');g.fillStyle=bg;g.fillRect(0,0,W,H);
    for(let i=0;i<260;i++){g.strokeStyle=`rgba(${i%3?20:110},${i%3?10:70},0,${.05+(i%7)*.012})`;g.lineWidth=1+(i%4);g.beginPath();const y0=i*4.7;for(let x=0;x<=W;x+=20)g.lineTo(x,y0+Math.sin(x/170+i*.7)*9+Math.sin(x/37+i)*2);g.stroke();}
    const j=()=>Math.random()*40-20;const q=[[360+j(),300+j()],[1230+j(),245+j()],[1300+j(),835+j()],[318+j(),880+j()]];
    g.save();g.filter='blur(18px)';g.fillStyle='rgba(0,0,0,.55)';g.beginPath();q.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]+16,p[1]+22));g.fill();g.restore();
    const card=tarjeta(rev),hm=homog(q,[[0,0],[856,0],[856,540],[0,540]]);const C=card.getContext('2d').getImageData(0,0,856,540).data;
    const xs=q.map(p=>p[0]),ys=q.map(p=>p[1]),x0=Math.floor(Math.min(...xs)),x1=Math.ceil(Math.max(...xs)),y0=Math.floor(Math.min(...ys)),y1=Math.ceil(Math.max(...ys));
    const I=g.getImageData(x0,y0,x1-x0,y1-y0),d=I.data,iw=x1-x0;
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const w=hm[6]*x+hm[7]*y+1,u=Math.round((hm[0]*x+hm[1]*y+hm[2])/w),v=Math.round((hm[3]*x+hm[4]*y+hm[5])/w);if(u<0||v<0||u>=856||v>=540)continue;
      const si=(v*856+u)*4,a=C[si+3]/255;if(!a)continue;const di=((y-y0)*iw+(x-x0))*4;const L=.9+.16*(1-(x-x0)/iw);for(let k=0;k<3;k++)d[di+k]=d[di+k]*(1-a)+Math.min(255,C[si+k]*L)*a;}
    g.putImageData(I,x0,y0);const sh=g.createRadialGradient(W*.3,H*.2,50,W*.3,H*.2,W);sh.addColorStop(0,'rgba(255,240,220,.10)');sh.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=sh;g.fillRect(0,0,W,H);return c;}

  /* ---------- interfaz ---------- */
  function build(){ui=document.createElement('div');ui.id='scanUI';ui.className='dscan';ui.hidden=true;
    ui.innerHTML=`<div class="scan-in" role="dialog" aria-modal="true"><header class="scan-hd"><div><span class="kicker">Escanear documento</span><h3 id="scT"></h3></div><button class="icon-btn" data-sc="x" aria-label="Cerrar">✕</button></header><div class="scan-b" id="scB"></div></div>`;
    document.body.appendChild(ui);ui.addEventListener('click',onClick);ui.addEventListener('change',onFile);}
  function scan(o){if(!ui)build();opts=o;src=null;pts=null;out=null;$('#scT',ui).textContent=o.titulo||'DNI';ui.hidden=false;document.body.classList.add('scan-open');paso1();}
  function stopCam(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}}
  function close(){stopCam();if(ui){ui.hidden=true;$('#scB',ui).innerHTML='';}document.body.classList.remove('scan-open');}
  function paso1(){stopCam();const cam=!!navigator.mediaDevices?.getUserMedia;
    $('#scB',ui).innerHTML=`<div class="scan-pick">${cam?'<button class="scan-opt" data-sc="cam"><span>📷</span><b>Usar la cámara</b><small>Con la cámara de atrás de la tablet o el móvil</small></button>':''}
      <label class="scan-opt"><span>🖼</span><b>Subir una foto</b><small>Una foto o un escaneo del documento</small><input type="file" accept="image/*" capture="environment" hidden></label>
      <button class="scan-opt" data-sc="demo"><span>🪪</span><b>Probar con un DNI de ejemplo</b><small>Un espécimen fotografiado sobre una mesa</small></button></div>
      <p class="scan-warn">🔒 Es una demo: prueba con el ejemplo o con un documento de prueba, no con un DNI real. Las imágenes se quedan solo en este navegador.</p>`;}
  async function camara(){$('#scB',ui).innerHTML=`<div class="scan-cam"><video playsinline muted autoplay></video><div class="scan-guide"><i></i></div></div><p class="mut scan-tip">Encaja el documento en el recuadro, con buena luz y sin reflejos.</p><div class="scan-acts"><button class="btn btn-ghost" data-sc="back">‹ Volver</button><button class="btn btn-acc btn-lg" data-sc="shot">● Capturar</button></div>`;
    try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}},audio:false});const v=$('video',ui);if(!v){stopCam();return;}v.srcObject=stream;}
    catch(e){toast('No se ha podido abrir la cámara. Sube una foto o prueba con el ejemplo.',4000);paso1();}}
  function captura(){const v=$('video',ui);if(!v||!v.videoWidth)return;const c=document.createElement('canvas');const k=Math.min(1,2000/Math.max(v.videoWidth,v.videoHeight));c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k);c.getContext('2d').drawImage(v,0,0,c.width,c.height);stopCam();cargar(c);}
  async function onFile(e){const f=e.target.files?.[0];if(!f)return;if(!/^image\//.test(f.type)){toast('Ese archivo no es una imagen');return;}
    try{const bm=await createImageBitmap(f,{imageOrientation:'from-image'});const k=Math.min(1,2000/Math.max(bm.width,bm.height));const c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);bm.close?.();cargar(c);}
    catch(err){toast('No se ha podido leer esa imagen');}}
  function cargar(c){src=c;const d=detecta(c);pts=d||porDefecto(c);paso2(!!d);}
  function paso2(auto){$('#scB',ui).innerHTML=`<p class="scan-tip">${auto?'✓ Documento encontrado. Ajusta las esquinas si hace falta.':'Arrastra las cuatro esquinas hasta las del documento.'}</p>
      <div class="scan-stage" id="scS"><canvas id="scC"></canvas><svg id="scP"><polygon/></svg>${[0,1,2,3].map(i=>`<b class="scan-h" data-h="${i}"></b>`).join('')}</div>
      <div class="scan-acts"><button class="btn btn-ghost" data-sc="back">‹ Otra foto</button><button class="btn btn-dark" data-sc="auto">✦ Detectar</button><button class="btn btn-acc btn-lg" data-sc="crop">Recortar ›</button></div>`;
    const cv=$('#scC',ui);cv.width=src.width;cv.height=src.height;cv.getContext('2d').drawImage(src,0,0);requestAnimationFrame(pinta);
    const st=$('#scS',ui);let drag=-1;
    st.addEventListener('pointerdown',e=>{const h=e.target.closest('.scan-h');if(!h)return;drag=+h.dataset.h;st.setPointerCapture(e.pointerId);e.preventDefault();});
    st.addEventListener('pointermove',e=>{if(drag<0)return;const r=cv.getBoundingClientRect(),k=src.width/r.width;pts[drag]=[clamp((e.clientX-r.left)*k,0,src.width),clamp((e.clientY-r.top)*k,0,src.height)];pinta();});
    const up=()=>{drag=-1;};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);}
  function pinta(){const cv=$('#scC',ui);if(!cv)return;const r=cv.getBoundingClientRect(),sr=$('#scS',ui).getBoundingClientRect(),k=r.width/src.width,ox=r.left-sr.left,oy=r.top-sr.top;
    const svg=$('#scP',ui);svg.setAttribute('viewBox',`0 0 ${sr.width} ${sr.height}`);svg.querySelector('polygon').setAttribute('points',pts.map(p=>`${ox+p[0]*k},${oy+p[1]*k}`).join(' '));
    $$('.scan-h',ui).forEach((h,i)=>{h.style.left=ox+pts[i][0]*k+'px';h.style.top=oy+pts[i][1]*k+'px';});}
  window.addEventListener('resize',()=>{if(ui&&!ui.hidden&&$('#scC',ui))pinta();});
  function realza(c){const g=c.getContext('2d'),I=g.getImageData(0,0,c.width,c.height),d=I.data;let lo=255,hi=0;const hist=new Uint32Array(256);for(let i=0;i<d.length;i+=4)hist[(d[i]*.3+d[i+1]*.59+d[i+2]*.11)|0]++;
    let acc=0;const n=d.length/4;for(let i=0;i<256;i++){acc+=hist[i];if(acc>n*.01&&lo===255)lo=i;if(acc>n*.99){hi=i;break;}}const s=255/Math.max(30,hi-lo);
    for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++)d[i+k]=clamp((d[i+k]-lo)*s,0,255);g.putImageData(I,0,0);return c;}
  function paso3(){const raw=warp(src,ordena(pts),OW,OH);out=raw;
    const show=()=>{const c=document.createElement('canvas');c.width=OW;c.height=OH;c.getContext('2d').drawImage(raw,0,0);out=mejora?realza(c):c;const r=$('#scR',ui);if(r){r.width=OW;r.height=OH;r.getContext('2d').drawImage(out,0,0);}};
    $('#scB',ui).innerHTML=`<p class="scan-tip">✓ Enderezado y recortado al tamaño exacto del documento.</p><div class="scan-res"><canvas id="scR"></canvas></div>
      <label class="cmp-chk" style="justify-content:center;margin:10px 0"><input type="checkbox" id="scM" ${mejora?'checked':''}> Mejorar la nitidez y el contraste</label>
      <div class="scan-acts"><button class="btn btn-ghost" data-sc="adj">‹ Ajustar esquinas</button><button class="btn btn-acc btn-lg" data-sc="save">Guardar</button></div>`;
    show();$('#scM',ui).onchange=e=>{mejora=e.target.checked;show();};}
  async function guarda(){const data=out.toDataURL('image/jpeg',.86);try{await Adm.files.put(opts.key,data);}catch(e){toast('⚠ No se ha podido guardar la imagen en este navegador');return;}
    const cb=opts.onDone;close();toast('🪪 Guardado. La imagen se queda solo en este navegador.');cb&&cb(data);}
  function onClick(e){const b=e.target.closest('[data-sc]');if(!b)return;const a=b.dataset.sc;
    if(a==='x')close();else if(a==='cam')camara();else if(a==='shot')captura();else if(a==='demo')cargar(ejemplo(/:R$/.test(opts.key||'')));else if(a==='back')paso1();
    else if(a==='auto'){const d=detecta(src);if(d){pts=d;pinta();toast('✓ Documento encontrado');}else toast('No lo encuentro: ajusta las esquinas a mano');}
    else if(a==='crop')paso3();else if(a==='adj')paso2(false);else if(a==='save')guarda();}
  /* la cámara nunca se queda encendida */
  Bus.on('esc',()=>{if(ui&&!ui.hidden)close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ui&&!ui.hidden){e.stopImmediatePropagation();close();}},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&stream){paso1();}});
  Bus.on('web:show',()=>{if(ui&&!ui.hidden)close();});
  return {scan,close,_detecta:detecta,_ejemplo:ejemplo,_warp:warp,_ordena:ordena};
})();
window.Dni=Dni;

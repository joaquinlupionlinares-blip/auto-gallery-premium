/* ============ DEMO-CAR · coche real que gira y se pinta (fotos recortadas del Macan S) ============ */
'use strict';
const CarSpin=(()=>{
  const ORDER=['02','04','12','22','16','09'];          /* vuelta completa alrededor del coche */
  const NAMES={'02':'Frente','04':'Tres cuartos delantero','12':'Tres cuartos trasero','22':'Trasera','16':'Tres cuartos trasero','09':'Tres cuartos delantero'};
  /* luces de cada foto (coordenadas de la foto original 1024×768) */
  const LIGHTS={'02':[['h',300,350,58],['h',780,350,58]],'04':[['h',488,350,90],['h',152,324,40]],'09':[['h',580,368,92]],
    '12':[['r',668,352,250],['r',533,556,40]],'16':[['r',312,354,240],['r',420,557,40]],'22':[['r',540,346,290],['r',292,521,26],['r',792,521,26]]};
  const COLORS=[['Gris volcán (el suyo)',null,'#4a4d52'],['Blanco carrara','#e9e9e6'],['Negro intenso','#0e0f11'],['Rojo carmín','#a3101a'],['Azul genciana','#1e3f80'],['Verde montaña','#2b4a36'],['Plata dolomita','#b9bdc2'],['Naranja lava','#d8521d']];
  const RIMS=[['Bicolor original',null,'#c9cbce'],['Negro brillo','#1b1b1d'],['Bronce','#8a6a3c'],['Grafito','#4a4d53']];
  let P=null;
  const img=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src;});
  const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  function load(){
    return P||(P=loadScript('assets/lib/macan.js').then(async()=>{
      const D=window.DC_MACAN,W=D.w,H=D.h;const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});
      const out={};
      for(const v of D.views){
        const [im,mk,ge]=await Promise.all([img(v.img),img(v.mask),v.geo?img(v.geo):null]);
        g.clearRect(0,0,W,H);g.drawImage(im,0,0);const base=g.getImageData(0,0,W,H);
        g.clearRect(0,0,W,H);g.drawImage(mk,0,0);const m=g.getImageData(0,0,W,H).data;
        let gd=null;if(ge){g.clearRect(0,0,W,H);g.imageSmoothingQuality='high';g.drawImage(ge,0,0,W,H);gd=g.getImageData(0,0,W,H).data;}
        let n=0;for(let i=0;i<W*H;i++)if(m[i*4]>6||m[i*4+1]>6)n++;
        const idx=new Int32Array(n),pm=new Uint8Array(n),rm=new Uint8Array(n);let k=0;
        let x0=W,x1=0;const bd=base.data;
        for(let i=0;i<W*H;i++){if(m[i*4]>6||m[i*4+1]>6){idx[k]=i;pm[k]=m[i*4];rm[k]=m[i*4+1];k++;}if(bd[i*4+3]>60){const x=i%W;if(x<x0)x0=x;if(x>x1)x1=x;}}
        /* percentiles de luz de la carrocería: cada foto se normaliza igual */
        const Ls=[];for(let q=0;q<n;q+=5){if(pm[q]>200){const j=idx[q]*4;Ls.push(.299*bd[j]+.587*bd[j+1]+.114*bd[j+2]);}}Ls.sort((a,b)=>a-b);const pc=f=>Ls[Math.min(Ls.length-1,Math.floor(Ls.length*f))]||v.L0;
        let gS=null,gN=null,gF=null;if(gd){gS=new Uint8Array(n);gN=new Uint8Array(n);gF=new Uint8Array(n);for(let q=0;q<n;q++){const j=idx[q]*4;gS[q]=gd[j];gN[q]=gd[j+1];gF[q]=gd[j+2];}}
        out[v.id]={id:v.id,W,H,base:base.data,idx,pm,rm,gS,gN,gF,L0:v.L0,P:[pc(.08),pc(.5),pc(.96)],map:v.map,im,x0,x1,cache:new Map()};
      }
      return out;
    }));
  }
  /* acabados de pintura: brillo (sólido), metalizado, perlado, satinado, mate y camaleón (vinilo) */
  const FINISHES=[['metal','Metalizado','Brillo con grano metálico'],['solido','Sólido','Liso y brillante'],['perla','Perlado','Cambia de tono con la luz'],['satin','Satinado','Semimate, brillo suave'],['mate','Mate','Sin reflejos'],['cama','Camaleón','Vinilo que cambia de color']];
  const FIN_ADJ={metal:'metalizado',solido:'sólido',perla:'perlado',satin:'satinado',mate:'mate',cama:'camaleón'};
  /* desenfoque de caja (dos pasadas ≈ gaussiana) */
  function boxBlur(a,W,H,r){const t=new Float32Array(a.length);
    for(let y=0;y<H;y++){let s=0;const o=y*W;for(let x=-r;x<=r;x++)s+=a[o+Math.min(W-1,Math.max(0,x))];for(let x=0;x<W;x++){t[o+x]=s;s+=a[o+Math.min(W-1,x+r+1)]-a[o+Math.max(0,x-r)];}}
    for(let x=0;x<W;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[Math.min(H-1,Math.max(0,y))*W+x];for(let y=0;y<H;y++){a[y*W+x]=s;s+=t[Math.min(H-1,y+r+1)*W+x]-t[Math.max(0,y-r)*W+x];}}}
  /* luz lineal ⇄ sRGB */
  const S2L=new Float32Array(256);for(let i=0;i<256;i++){const x=i/255;S2L[i]=x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4);}
  const L2S=new Uint8ClampedArray(4097);for(let i=0;i<=4096;i++){const x=i/4096;L2S[i]=Math.round(255*(x<=.0031308?x*12.92:1.055*Math.pow(x,1/2.4)-.055));}
  const toS=x=>L2S[x<=0?0:x>=1?4096:(x*4096)|0];
  const hsh=i=>{i^=i>>>16;i=Math.imul(i,0x7feb352d);i^=i>>>15;i=Math.imul(i,0x846ca68b);i^=i>>>16;return (i>>>0)/4294967296;};
  function rotHue(C,deg){const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a),k=1/3,q=Math.sqrt(k);
    const m=[c+(1-c)*k,k*(1-c)-q*s,k*(1-c)+q*s,k*(1-c)+q*s,c+k*(1-c),k*(1-c)-q*s,k*(1-c)-q*s,k*(1-c)+q*s,c+k*(1-c)];
    return [m[0]*C[0]+m[1]*C[1]+m[2]*C[2],m[3]*C[0]+m[4]*C[1]+m[5]*C[2],m[6]*C[0]+m[7]*C[1]+m[8]*C[2]].map(x=>x<0?0:x>255?255:x);}
  /* Separa cada foto en: luz difusa del estudio (forma 3D) + reflejos reales de la sala + juntas.
     Así el color nuevo se ilumina como la carrocería de verdad y cada acabado deja ver los reflejos con su rugosidad. */
  function prep(v){if(v.Y)return;
    const W=v.W,H=v.H,n=v.idx.length,bd=v.base,idx=v.idx;
    const Y=new Float32Array(n),S=new Float32Array(n),N=new Float32Array(n),Fe=new Float32Array(n),wt=new Float32Array(n);
    for(let k=0;k<n;k++){const j=idx[k]*4;Y[k]=.2126*S2L[bd[j]]+.7152*S2L[bd[j+1]]+.0722*S2L[bd[j+2]];
      S[k]=v.gS?Math.max(.02,v.gS[k]/255*1.25):.8;N[k]=v.gN?v.gN[k]/255:.8;Fe[k]=v.gF?v.gF[k]/255:.05;wt[k]=v.pm[k]>40?v.pm[k]/255:0;}
    /* difuso del gris original: percentil bajo de Y/S en la carrocería */
    const rr=[];for(let k=0;k<n;k+=3)if(v.pm[k]>200)rr.push(Y[k]/S[k]);rr.sort((a,b)=>a-b);const a=rr[Math.floor(rr.length*.12)]||.04;
    /* se trabaja solo en el recuadro del coche (más rápido en el móvil) */
    let bx0=W,bx1=0,by0=H,by1=0;for(let k=0;k<n;k++){const i=idx[k],x=i%W,y=(i/W)|0;if(x<bx0)bx0=x;if(x>bx1)bx1=x;if(y<by0)by0=y;if(y>by1)by1=y;}
    const pad=44;bx0=Math.max(0,bx0-pad);by0=Math.max(0,by0-pad);bx1=Math.min(W-1,bx1+pad);by1=Math.min(H-1,by1+pad);
    const bw=bx1-bx0+1,bh=by1-by0+1,sub=new Int32Array(n);for(let k=0;k<n;k++){const i=idx[k];sub[k]=((i/W|0)-by0)*bw+(i%W-bx0);}
    const A=new Float32Array(bw*bh),MC=new Map();
    function blurm(val,r,passes){const mk=r+'-'+passes;let M=MC.get(mk);
      if(!M){M=new Float32Array(bw*bh);for(let k=0;k<n;k++)M[sub[k]]=wt[k];for(let p=0;p<passes;p++)boxBlur(M,bw,bh,r);MC.set(mk,M);}
      A.fill(0);for(let k=0;k<n;k++)A[sub[k]]=val[k]*wt[k];for(let p=0;p<passes;p++)boxBlur(A,bw,bh,r);
      const o=new Float32Array(n);for(let k=0;k<n;k++){const q=sub[k];o[k]=M[q]>1e-4?A[q]/M[q]:val[k];}return o;}
    const Rp=new Float32Array(n),oc=new Float32Array(n);
    for(let k=0;k<n;k++){const r=bd[idx[k]*4+3]<245?0:Y[k]-a*S[k];Rp[k]=r>0?r:0;oc[k]=r<0?Math.max(0,1+r/(a*S[k])):1;}   /* en el borde recortado no hay reflejo (era el fondo blanco) */
    const ob=blurm(oc,11,2),o2=blurm(oc,2,2);
    const occG=new Float32Array(n),occT=new Float32Array(n);
    for(let k=0;k<n;k++){const f=Math.min(1,oc[k]/Math.max(ob[k],1e-3));occG[k]=f;
      let t=Math.min(1,oc[k]/Math.max(o2[k],1e-3));t=1-Math.min(1,Math.max(0,(1-t-.3)/.7));occT[k]=t*(.9+.1*ob[k]);occG[k]=t*(.72+.28*ob[k]);}
    v.occM=blurm(occT,1,1);v.occG=occG;v.Rp=Rp;
    v.Rp16=blurm(Rp,19,2);v.Rp4=blurm(Rp,15,2);v.Rp5=blurm(Rp,5,2);v.Fe2=blurm(Fe,2,2);
    v.Y=Y;v.S=S;v.N=N;v.Fe=Fe;v.a=a;v.E=Math.pow(a/.055,.45)*Math.pow(1.12,.55);
  }
  /* al elegir el primer color, prepara las demás vistas en ratos libres para que el giro no dé tirones */
  let warmed=false;function warm(){if(warmed||!P)return;warmed=true;
    const idle=window.requestIdleCallback||(f=>setTimeout(f,120));
    P.then(V=>{const q=ORDER.map(id=>V[id]).filter(v=>!v.Y);const next=()=>{const v=q.shift();if(!v)return;idle(()=>{prep(v);next();});};next();});}
  /* acabado → cómo se ven la luz y los reflejos */
  function paint(v,col,rim,fin){
    fin=fin||'metal';if(!col&&fin!=='metal')col='#4a4d52';
    const key=(col||'-')+(rim||'-')+fin;if(v.cache.has(key))return v.cache.get(key);
    const c=document.createElement('canvas');c.width=v.W;c.height=v.H;const g=c.getContext('2d');
    if(!col&&!rim){g.drawImage(v.im,0,0);}
    else{
      const d=new Uint8ClampedArray(v.base);const C=col&&rgb(col),R=rim&&rgb(rim);
      if(C){prep(v);warm();}
      const lin=x=>S2L[Math.max(0,Math.min(255,Math.round(x)))];
      const rho=C&&C.map(lin),E=C?v.E:1,mx=C?Math.max(rho[0],rho[1],rho[2],1e-3):1,tint=C&&rho.map(x=>x/mx);
      /* perlado: cara cálida, laterales hacia el tono vecino; camaleón: el tono gira con el ángulo */
      const rFace=C&&rotHue(C,7).map(lin),rFlop=C&&rotHue(C,-15).map(lin);
      const o=[0,0,0];
      for(let k=0;k<v.idx.length;k++){
        const i=v.idx[k]*4;
        if(C&&v.pm[k]){const al=v.pm[k]/255;const S=v.S[k]*E,nv=v.N[k];let r0=rho[0],r1=rho[1],r2=rho[2];
          if(fin==='mate'){const oc=Math.pow(v.occM[k],.75),sh=v.Rp16[k]*.2+v.Fe2[k]*E*.26;
            o[0]=r0*S*oc+sh;o[1]=r1*S*oc+sh;o[2]=r2*S*oc+sh;}
          else if(fin==='satin'){const oc=Math.pow(v.occM[k],.9),sh=v.Rp4[k]*.27+v.Rp[k]*.04+v.Fe2[k]*E*.2;
            o[0]=r0*S*oc+sh;o[1]=r1*S*oc+sh;o[2]=r2*S*oc+sh;}
          else if(fin==='solido'){const oc=v.occG[k],sp=v.Rp[k]*.78;
            o[0]=r0*S*oc+sp;o[1]=r1*S*oc+sp;o[2]=r2*S*oc+sp;}
          else if(fin==='perla'){const w=Math.min(1,Math.max(0,(1-nv)*1.6)),oc=v.occG[k],sp=v.Rp[k]*.82;
            for(let j=0;j<3;j++){const rr=rFace[j]*(1-w)+rFlop[j]*w;o[j]=rr*S*oc*(.85+.3*nv)+sp*(.88+.12*(1-tint[j]*.5))+v.Rp5[k]*.18;}}
          else{/* metalizado y camaleón: cara brillante, lateral oscuro, reflejos teñidos y grano */
            let t0=tint[0],t1=tint[1],t2=tint[2];
            if(fin==='cama'){const xx=(v.idx[k]%v.W)/v.W;const cc=rotHue(C,Math.pow(1-nv,1.3)*78+(xx-.5)*18).map(lin);r0=cc[0];r1=cc[1];r2=cc[2];const m2=Math.max(r0,r1,r2,1e-3);t0=r0/m2;t1=r1/m2;t2=r2/m2;}
            const fl=.32+.95*nv*nv,oc=v.occG[k],sp=v.Rp[k]*.92,s5=v.Rp5[k]*.22;
            const h=hsh(v.idx[k]),gr=1+(h-.5)*.1*nv;                       /* grano metálico */
            o[0]=r0*S*fl*oc*gr+sp*(.5+.5*t0)+s5*t0;o[1]=r1*S*fl*oc*gr+sp*(.5+.5*t1)+s5*t1;o[2]=r2*S*fl*oc*gr+sp*(.5+.5*t2)+s5*t2;
          }
          /* si un canal se pasa de 1, el exceso va a blanco (como un brillo real) */
          const top=Math.max(o[0],o[1],o[2]);if(top>1){const w=Math.min(1,(top-1)*.6);for(let j=0;j<3;j++)o[j]=o[j]/top*(1-w)+w;}
          d[i]=d[i]*(1-al)+toS(o[0])*al;d[i+1]=d[i+1]*(1-al)+toS(o[1])*al;d[i+2]=d[i+2]*(1-al)+toS(o[2])*al;}
        if(R&&v.rm[k]){const a=v.rm[k]/255;const j0=i;const L=.299*d[j0]+.587*d[j0+1]+.114*d[j0+2];const t=Math.min(1.6,L/190);
          for(let j=0;j<3;j++){const nv=R[j]*t+(t>1?(255-R[j])*(t-1)*.5:0);d[i+j]=d[i+j]*(1-a)+nv*a;}}
      }
      g.putImageData(new ImageData(d,v.W,v.H),0,0);
    }
    if(v.cache.size>12)v.cache.delete(v.cache.keys().next().value);
    v.cache.set(key,c);return c;
  }
  /* coordenadas de la foto original → lienzo normalizado */
  const mapPt=(v,x,y)=>{const [s,x1,y1,ox,oy]=v.map;return [(x-x1)*s+ox,(y-y1)*s+oy];};

  /* ---------- visor que gira con el dedo ---------- */
  function mount(host,o={}){
    const opt=Object.assign({color:null,rim:null,mode:'estudio',auto:true,start:1,hot:[],reflection:true},o);
    host.classList.add('cs-host');
    host.insertAdjacentHTML('beforeend',`<canvas class="cs-cv" aria-label="Coche real: arrastra para girarlo"></canvas><div class="cs-hot"></div><div class="cs-load"><div class="spinner"></div><span>Cargando el coche…</span></div>`);
    const cv=$('.cs-cv',host),hot=$('.cs-hot',host),g=cv.getContext('2d');
    let V=null,pos=opt.start,target=opt.start,drag=null,alive=true,lastAuto=performance.now(),dirty=true,cw=0,ch=0,dpr=1,raf=0,vis=true;
    const layer=document.createElement('canvas'),lg=layer.getContext('2d');
    function size(){dpr=Math.min(devicePixelRatio||1,2);cw=host.clientWidth;ch=host.clientHeight;cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);dirty=true;}
    const ro=new ResizeObserver(size);ro.observe(host);size();
    const io=new IntersectionObserver(es=>es.forEach(e=>{vis=e.isIntersecting;if(vis)dirty=true;}),{rootMargin:'200px'});io.observe(host);
    load().then(v=>{if(!alive)return;V=v;const l=$('.cs-load',host);l.style.opacity=0;setTimeout(()=>l.remove(),500);dirty=true;opt.onReady&&opt.onReady();}).catch(e=>{console.error(e);$('.cs-load span',host).textContent='No se pudo cargar el coche.';});
    const cacheMode=new Map();
    function lit(v){/* vista pintada + luz ambiente (atardecer / noche) */
      const p=paint(v,opt.color,opt.rim,opt.finish);if(opt.mode==='estudio')return p;
      const key=v.id+(opt.color||'-')+(opt.rim||'-')+(opt.finish||'metal')+opt.mode;if(cacheMode.has(key))return cacheMode.get(key);
      const c=document.createElement('canvas');c.width=v.W;c.height=v.H;const cg=c.getContext('2d');cg.drawImage(p,0,0);cg.globalCompositeOperation='source-atop';
      if(opt.mode==='noche'){cg.fillStyle='rgba(6,10,24,.66)';cg.fillRect(0,0,v.W,v.H);const gr=cg.createLinearGradient(0,0,0,v.H);gr.addColorStop(0,'rgba(70,110,200,.16)');gr.addColorStop(1,'rgba(0,0,0,0)');cg.fillStyle=gr;cg.fillRect(0,0,v.W,v.H);}
      else{const gr=cg.createLinearGradient(0,0,v.W,v.H*.4);gr.addColorStop(0,'rgba(255,150,70,.30)');gr.addColorStop(.6,'rgba(160,60,30,.22)');gr.addColorStop(1,'rgba(40,10,20,.42)');cg.fillStyle=gr;cg.fillRect(0,0,v.W,v.H);}
      if(cacheMode.size>14)cacheMode.delete(cacheMode.keys().next().value);cacheMode.set(key,c);return c;}
    const RF=new WeakMap();
    function refl(im){let r=RF.get(im);if(r)return r;const B=DC_MACAN.base,rh=Math.round(im.height*.3);r=document.createElement('canvas');r.width=im.width;r.height=rh;const x=r.getContext('2d');
      x.setTransform(1,0,0,-1,0,B);x.drawImage(im,0,0);x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-in';const gr=x.createLinearGradient(0,0,0,rh);gr.addColorStop(0,'rgba(0,0,0,.9)');gr.addColorStop(.55,'rgba(0,0,0,.15)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,im.width,rh);RF.set(im,r);return r;}
    function geom(v){const sc=Math.min(cw/v.W*1.02,ch/v.H*1.08);const w=v.W*sc,h=v.H*sc;return {sc,x:(cw-w)/2,y:(ch-h)/2+ch*.02,w,h};}
    function drawView(v,alpha,dx,zoom){
      if(alpha<=.002)return;const G=geom(v);const z=zoom||1;const w=G.w*z,h=G.h*z,x=G.x+dx-(w-G.w)/2,y=G.y-(h-G.h)*.9;
      const base=y+DC_MACAN.base*G.sc*z;const L=v.x0*G.sc*z+x,R=v.x1*G.sc*z+x;
      g.save();g.globalAlpha=alpha;
      /* sombra de contacto */
      const sg=g.createRadialGradient(0,0,0,0,0,1);sg.addColorStop(0,`rgba(0,0,0,${opt.mode==='noche'?.75:.6})`);sg.addColorStop(.6,'rgba(0,0,0,.25)');sg.addColorStop(1,'rgba(0,0,0,0)');
      g.save();g.translate((L+R)/2,base-2*z);g.scale((R-L)*.56,h*.045);g.fillStyle=sg;g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fill();g.restore();
      const im=lit(v);
      /* reflejo en el suelo */
      if(opt.reflection){const r=refl(im);g.save();g.globalAlpha=alpha*(opt.mode==='noche'?.14:.22);g.drawImage(r,x,base,w,r.height*G.sc*z);g.restore();}
      g.drawImage(im,x,y,w,h);
      /* faros y pilotos encendidos de noche */
      if(opt.mode==='noche'||opt.lightsOn){g.globalCompositeOperation='lighter';
        (LIGHTS[v.id]||[]).forEach(([t,px,py,rx])=>{const [nx,ny]=mapPt(v,px,py);const X=x+nx*G.sc*z,Y=y+ny*G.sc*z,r=rx*v.map[0]*G.sc*z;
          const gr=g.createRadialGradient(X,Y,0,X,Y,r*1.4);if(t==='h'){gr.addColorStop(0,'rgba(240,248,255,.95)');gr.addColorStop(.3,'rgba(190,215,255,.45)');gr.addColorStop(1,'rgba(120,160,255,0)');}else{gr.addColorStop(0,'rgba(255,60,40,.9)');gr.addColorStop(.35,'rgba(255,10,0,.35)');gr.addColorStop(1,'rgba(255,0,0,0)');}
          g.save();g.translate(X,Y);g.scale(1,t==='h'?.45:.14);g.translate(-X,-Y);g.fillStyle=gr;g.beginPath();g.arc(X,Y,r*1.4,0,Math.PI*2);g.fill();g.restore();});}
      g.restore();
      return G;
    }
    function frame(t){
      raf=requestAnimationFrame(frame);if(!vis||!V)return;
      if(!drag&&opt.auto&&t-lastAuto>2600){target=Math.round(target)+1;lastAuto=t;}
      const prev=pos;pos+=(target-pos)*(drag?.5:.085);if(Math.abs(target-pos)<.001)pos=target;
      if(!dirty&&prev===pos&&opt.mode!=='noche')return;dirty=false;
      g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,cw,ch);
      const n=ORDER.length,i0=Math.floor(pos),f=pos-i0;const ea=f*f*(3-2*f);
      const a=V[ORDER[((i0%n)+n)%n]],b=V[ORDER[(((i0+1)%n)+n)%n]];
      const sh=cw*.035;
      drawView(a,1-ea,-ea*sh,1-ea*.02);drawView(b,ea,(1-ea)*sh,.98+ea*.02);
      const cur=ORDER[((Math.round(pos)%n)+n)%n];
      if(cur!==frame.last){frame.last=cur;opt.onView&&opt.onView(cur,NAMES[cur]);}
      placeHot(V[cur],Math.abs(pos-Math.round(pos))<.08);
    }
    raf=requestAnimationFrame(frame);
    function placeHot(v,show){
      const list=opt.hot.filter(h=>h.v===v.id);const key=v.id+show+cw+ch;if(placeHot.key===key)return;placeHot.key=key;
      if(!show||!list.length){hot.innerHTML='';return;}const G=geom(v);
      hot.innerHTML=list.map((h,i)=>{const [nx,ny]=mapPt(v,h.x,h.y);return `<button class="cs-hs" style="left:${(G.x+nx*G.sc).toFixed(1)}px;top:${(G.y+ny*G.sc).toFixed(1)}px" data-h="${opt.hot.indexOf(h)}" aria-label="${esc(h.t)}"><i>+</i><span><b>${esc(h.t)}</b>${h.d?`<small>${esc(h.d)}</small>`:''}</span></button>`;}).join('');
    }
    hot.addEventListener('click',e=>{const b=e.target.closest('.cs-hs');if(!b)return;const on=b.classList.contains('open');$$('.cs-hs',hot).forEach(x=>x.classList.remove('open'));if(!on)b.classList.add('open');lastAuto=performance.now()+6000;});
    /* arrastrar */
    cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,p:pos,id:e.pointerId,moved:0};cv.setPointerCapture(e.pointerId);host.classList.add('cs-drag');opt.onDrag&&opt.onDrag();});
    cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;drag.moved=Math.max(drag.moved,Math.abs(dx));target=drag.p-dx/Math.max(120,cw*.16);});
    const up=()=>{if(!drag)return;target=Math.round(target);drag=null;lastAuto=performance.now()+3000;host.classList.remove('cs-drag');};
    cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
    cv.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();target=Math.round(target+Math.sign(e.deltaX));lastAuto=performance.now()+3000;}},{passive:false});
    host.tabIndex=0;host.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){target=Math.round(target)+1;lastAuto=performance.now()+3000;}if(e.key==='ArrowLeft'){target=Math.round(target)-1;lastAuto=performance.now()+3000;}});
    return {
      set(o2){Object.assign(opt,o2);placeHot.key=null;dirty=true;},
      go(id){const n=ORDER.length,k=ORDER.indexOf(id);if(k<0)return;let d=((k-Math.round(target))%n+n)%n;if(d>n/2)d-=n;target=Math.round(target)+d;lastAuto=performance.now()+4000;},
      step(d){target=Math.round(target)+d;lastAuto=performance.now()+3000;},
      get view(){return ORDER[((Math.round(pos)%ORDER.length)+ORDER.length)%ORDER.length];},
      snapshot(bg){/* foto para descargar */
        const c=document.createElement('canvas');c.width=1600;c.height=1000;const x=c.getContext('2d');
        const gr=x.createRadialGradient(800,640,40,800,640,900);(bg||['#2a2e37','#07080a']).forEach((cc,i)=>gr.addColorStop(i,cc));x.fillStyle=gr;x.fillRect(0,0,1600,1000);
        const v=V[this.view],im=lit(v),sc=1500/v.W;x.drawImage(im,50,(1000-v.H*sc)/2+10,v.W*sc,v.H*sc);return c;},
      destroy(){alive=false;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();host.innerHTML='';host.classList.remove('cs-host');}
    };
  }
  /* ---------- selector de pintura: acabado + color (lo usan el showroom, la ficha y «Ponlo en tu puerta») ---------- */
  function paintName(i,fin){const b=COLORS[i][0].replace(' (el suyo)','');return b+' '+FIN_ADJ[fin]+(i===0&&fin==='metal'?' (el suyo)':'');}
  function picker(host,o={}){
    const st={i:o.color||0,fin:o.finish||'metal'};const sm=o.small?' sw-sm':'';
    host.classList.add('pk');
    host.innerHTML=`<div class="pk-row"><label>Acabado <b class="pk-fn"></b></label><div class="pk-fins">${FINISHES.map(([k,t,d])=>`<button data-fin="${k}" title="${d}"><i class="pk-ball fin-${k}"></i>${t}</button>`).join('')}</div></div>
      <div class="pk-row"><label>Color <b class="pk-cn"></b></label><div class="swatches pk-sw${sm}">${COLORS.map((c,i)=>`<button style="--c:${c[1]||c[2]}" data-pc="${i}" title="${c[0]}" aria-label="${c[0]}">${i?'':'<i>★</i>'}</button>`).join('')}</div></div>
      ${o.note===false?'':`<small class="pk-note">Simulación sobre sus fotos reales. De fábrica es Gris volcán metalizado; el resto se consigue con pintura o vinilo en taller.</small>`}`;
    function ui(){$$('[data-fin]',host).forEach(b=>b.classList.toggle('on',b.dataset.fin===st.fin));$$('[data-pc]',host).forEach(b=>b.classList.toggle('on',+b.dataset.pc===st.i));
      $('.pk-sw',host).className='swatches pk-sw'+sm+' fin-'+st.fin;$$('.pk-ball',host).forEach(b=>b.style.setProperty('--c',COLORS[st.i][1]||COLORS[st.i][2]));
      $('.pk-fn',host).textContent=FINISHES.find(f=>f[0]===st.fin)[1];$('.pk-cn',host).textContent=paintName(st.i,st.fin);}
    host.addEventListener('click',e=>{const f=e.target.closest('[data-fin]'),c=e.target.closest('[data-pc]');if(!f&&!c)return;if(f)st.fin=f.dataset.fin;if(c)st.i=+c.dataset.pc;ui();o.onChange&&o.onChange(api.value);});
    const api={get value(){return {color:COLORS[st.i][1],hex:COLORS[st.i][1]||COLORS[st.i][2],finish:st.fin,idx:st.i,name:paintName(st.i,st.fin)};},set(i,fin){if(i!=null)st.i=i;if(fin)st.fin=fin;ui();}};
    ui();return api;
  }
  return {load,paint,mount,mapPt,picker,paintName,ORDER,NAMES,COLORS,RIMS,LIGHTS,FINISHES,FIN_ADJ};
})();

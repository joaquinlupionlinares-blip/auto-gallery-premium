/* ============ DEMO-CAR · administración: datos, formatos, validaciones, archivos, firma e impresión ============ */
'use strict';
const Adm=(()=>{
  const Y=()=>new Date().getFullYear();
  /* ---------- dinero: siempre en céntimos enteros ---------- */
  const FE=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'});
  const money=c=>FE.format((c||0)/100);
  function cts(v){/* «41.900», «41900,50», «41.900,50», 41900 → céntimos */
    if(typeof v==='number')return Math.round(v*100);let s=String(v||'').trim().replace(/[€\s]/g,'');if(!s)return 0;
    if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');
    const n=Number(s);return isFinite(n)?Math.round(n*100):NaN;}
  /* IVA del 21 % incluido en un total en céntimos: busca la base cuya cuota redondeada cuadra con el total */
  const ivaDe=t=>{const b0=Math.round(t/1.21);for(const d of [0,-1,1,-2,2]){const b=b0+d;if(b+Math.round(b*.21)===t)return {base:b,iva:t-b};}return {base:b0,iva:t-b0};};
  const eurIn=c=>c?String(c/100).replace('.',','):'';            /* céntimos → texto para un campo */
  /* ---------- validaciones ---------- */
  const LET='TRWAGMYFPDXBNJZSQVHLCKE';
  function dniOk(s){s=String(s||'').toUpperCase().replace(/[\s.-]/g,'');
    if(/^[XYZ]\d{7}[A-Z]$/.test(s)){const n=+('XYZ'.indexOf(s[0])+s.slice(1,8));return LET[n%23]===s[8];}
    if(/^\d{8}[A-Z]$/.test(s))return LET[+s.slice(0,8)%23]===s[8];
    if(/^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/.test(s))return true;     /* CIF de empresa (formato) */
    return false;}
  const dniFix=s=>String(s||'').toUpperCase().replace(/[\s.-]/g,'');
  function ibanOk(s){s=String(s||'').toUpperCase().replace(/\s/g,'');if(!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(s))return false;
    const r=(s.slice(4)+s.slice(0,4)).replace(/[A-Z]/g,c=>c.charCodeAt(0)-55);let m=0;for(const ch of r)m=(m*10+ +ch)%97;return m===1;}
  const ibanFmt=s=>String(s||'').toUpperCase().replace(/\s/g,'').replace(/(.{4})/g,'$1 ').trim();
  const matOk=s=>/^\d{4}\s?[BCDFGHJKLMNPRSTVWXYZ]{3}$/.test(String(s||'').toUpperCase().trim())||/^[A-Z]{1,2}\s?\d{4}\s?[A-Z]{1,2}$/.test(String(s||'').toUpperCase().trim());
  const vinOk=s=>/^[A-HJ-NPR-Z0-9]{17}$/.test(String(s||'').toUpperCase().trim());
  function tel(s){let d=String(s||'').replace(/\D/g,'');if(d.startsWith('00'))d=d.slice(2);if(d.length===9&&/^[6789]/.test(d))d='34'+d;return d.length>=11?d:'';}
  const mailOk=s=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s||'').trim());
  const fdate=k=>{if(!k)return '—';const d=typeof k==='number'?new Date(k):fromDk(k);return d.toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit',year:'numeric'});};
  const flong=k=>{const d=typeof k==='number'?new Date(k):fromDk(k);return d.toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});};

  /* ---------- archivos (DNI, firmas): IndexedDB, solo en este navegador ---------- */
  let dbp=null;
  function idb(){return dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open('democar-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);}));}
  const tx=(mode,fn)=>idb().then(db=>new Promise((res,rej)=>{const t=db.transaction('f',mode);const st=t.objectStore('f');const out=fn(st);t.oncomplete=()=>res(out instanceof IDBRequest?out.result:out);t.onerror=()=>rej(t.error);}));
  const K=k=>k+'@'+DB.created;                                       /* clave atada a esta siembra de la demo */
  const files={
    put:(k,v)=>tx('readwrite',st=>st.put(v,K(k))),
    get:k=>tx('readonly',st=>st.get(K(k))),
    del:k=>tx('readwrite',st=>st.delete(K(k))),
    async clear(){try{const db=await idb();db.close();}catch(e){}dbp=null;await new Promise(r=>{const q=indexedDB.deleteDatabase('democar-files');q.onsuccess=q.onerror=q.onblocked=()=>r();});},
    async prune(){/* borra archivos de siembras anteriores */try{const db=await idb();const t=db.transaction('f','readwrite');const st=t.objectStore('f');const rq=st.getAllKeys();rq.onsuccess=()=>rq.result.forEach(k=>{if(!String(k).endsWith('@'+DB.created))st.delete(k);});}catch(e){}}
  };

  /* ---------- numeración propia de documentos (nunca nid) ---------- */
  function next(serie){
    /* otra pestaña pudo emitir: se relee lo guardado antes de numerar */
    try{const st=JSON.parse(localStorage.getItem(DB_KEY));if(st&&st.created===DB.created&&JSON.stringify(st.series?.[serie]||null)!==JSON.stringify(DB.series[serie]||null)){toast('⚠ Se han emitido documentos en otra pestaña. Recarga la página antes de seguir.',5000);return null;}}catch(e){}
    const s=DB.series[serie]=DB.series[serie]||{y:Y(),n:0};if(s.y!==Y()){s.y=Y();s.n=0;}s.n++;save();
    return `${serie}-${s.y}-${String(s.n).padStart(4,'0')}`;}

  /* ---------- datos que faltan en las bases ya guardadas (sin borrar nada) ---------- */
  const WMI={Porsche:'WP1',BMW:'WBA','Mercedes-AMG':'W1K',Tesla:'LRW',MINI:'WMW',Volkswagen:'WVW',Volvo:'YV1'};
  const PLATES=['4821 LKF','5307 LMB','2196 MNS','7714 NDP','1063 KXT','6650 LZH','3489 MRG','8125 MTJ'];
  function ensure(){let ch=false;const set=(k,v)=>{if(DB[k]===undefined){DB[k]=v;ch=true;}};
    set('empresa',{...BRAND.empresa,iban:'ES00 0000 0000 0000 0000 0000',registro:'Registro Mercantil de Madrid (datos de ejemplo)',firma:'Marta Ruiz',cargo:'Gerente'});
    set('vehLegal',Object.fromEntries(CARS.map((c,i)=>[c.id,{mat:PLATES[i%PLATES.length],vin:(WMI[c.marca]||'VF1')+'ZZZ'+String(10+i)+'Z'+'KLMNPRS'[i%7]+String(100+i*7).padStart(6,'0'),fmat:`${c.ano}-0${(i%8)+2}-1${i%9}`,itv:`${Math.max(c.ano+4,Y())}-0${(i%8)+2}-1${i%9}`,regimen:c.id==='tesla'||c.id==='330e'?'general':'rebu'}])));
    set('series',{});set('ventas',[]);set('compras',[]);set('docs',[]);set('traspasos',[]);set('perm',{});set('msgCfg',{modo:'simulado'});set('recs',[]);
    set('horario',{m:['09:00','15:00'],t:['14:30','20:30'],s:['10:00','14:00']});
    if(ch)save();return ch;}
  ensure();files.prune();

  /* ---------- firma con el dedo ---------- */
  function signPad(cv){const g=cv.getContext('2d');let drawing=false,empty=true,last=null;
    function fit(){const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);g.setTransform(d,0,0,d,0,0);g.lineWidth=2.2;g.lineCap='round';g.lineJoin='round';g.strokeStyle='#14161b';empty=true;}
    fit();const pt=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
    cv.style.touchAction='none';
    cv.addEventListener('pointerdown',e=>{drawing=true;last=pt(e);cv.setPointerCapture(e.pointerId);g.beginPath();g.arc(last[0],last[1],1.1,0,7);g.fillStyle='#14161b';g.fill();empty=false;});
    cv.addEventListener('pointermove',e=>{if(!drawing)return;const p=pt(e);g.beginPath();g.moveTo(last[0],last[1]);g.lineTo(p[0],p[1]);g.stroke();last=p;empty=false;});
    const up=()=>{drawing=false;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
    return {clear:fit,get empty(){return empty;},png:()=>cv.toDataURL('image/png')};}

  /* ---------- documentos: vista previa y PDF (imprimir) ---------- */
  function paper(inner,{demo=true}={}){const e=DB.empresa;
    return `<div class="doc">${demo?'<div class="doc-wm">DOCUMENTO DE DEMOSTRACIÓN · SIN VALIDEZ</div>':''}
      <header class="doc-hd"><div class="doc-logo">${BRAND.logoHtml()}</div><div class="doc-emp"><b>${esc(e.razon)}</b><br>CIF ${esc(e.cif)} · ${esc(e.dom)}, ${esc(e.cp)} ${esc(e.ciudad)}<br>${esc(e.tel)} · ${esc(e.email)}</div></header>${inner}
      <footer class="doc-ft">${esc(e.razon)} · ${esc(e.registro)}. Modelo de ejemplo: revisar con un abogado o asesor antes de usarlo de verdad.</footer></div>`;}
  function preview(inner,{titulo='Documento',acciones=''}={}){
    openModal(`<div class="pv-top"><div><span class="kicker">Vista previa</span><h2>${esc(titulo)}</h2></div><div class="pv-acts">${acciones}<button class="btn btn-acc btn-sm" data-act="adm-print">⎙ Imprimir o guardar PDF</button></div></div><div class="pv-paper" id="pvPaper">${paper(inner)}</div>`,{wide:true});
    preview.cur={inner,titulo};}
  function print(inner,{titulo='Documento'}={}){
    let el=$('#printDoc');if(!el){el=document.createElement('div');el.id='printDoc';document.body.appendChild(el);}
    el.innerHTML=paper(inner);const t=document.title;document.title=titulo;document.body.classList.add('printing');
    const done=()=>{document.body.classList.remove('printing');document.title=t;window.removeEventListener('afterprint',done);};
    window.addEventListener('afterprint',done);setTimeout(()=>{window.print();setTimeout(done,1500);},60);}
  ACT['adm-print']=()=>{if(preview.cur)print(preview.cur.inner,{titulo:preview.cur.titulo});};

  /* ---------- pequeñas piezas de interfaz ---------- */
  const tabs=(list,cur,attr)=>`<div class="adm-tabs" role="tablist">${list.map(([k,t,n])=>`<button ${attr}="${k}" class="${cur===k?'on':''}">${t}${n?`<em>${n}</em>`:''}</button>`).join('')}</div>`;
  const pill=(t,c='')=>`<span class="adm-pill ${c}">${t}</span>`;
  const who=()=>window.Roles?.who||'Marta';
  function log(t,ico='▤'){DB.feed.unshift({ico,t,at:Date.now(),nuevo:true});}
  /* el campo que tiene el foco no se pisa al repintar */
  const busy=()=>{const a=document.activeElement;return !!(a&&$('#boView')?.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName));};
  return {money,cts,eurIn,ivaDe,dniOk,dniFix,ibanOk,ibanFmt,matOk,vinOk,tel,mailOk,fdate,flong,files,next,ensure,signPad,paper,preview,print,tabs,pill,who,log,busy,Y};
})();

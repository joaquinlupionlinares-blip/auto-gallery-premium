/* ============ Trastienda · «Publica un coche en 1 minuto»: matrícula → ficha → fotos con fondo de la exposición → anuncio con IA → vista previa → publicado ============ */
'use strict';
const Alta=(()=>{
  /* catálogo de la demo: coches que no están en el stock, con sus fotos «del móvil» y las de la exposición ya preparadas */
  const CAT=[{id:'q5',placa:'2025 AGP',
    car:{id:'q5',marca:'Audi',modelo:'Q5 Sportback',version:'2.0 TFSI quattro S line',ano:2025,km:12400,comb:'Gasolina',cambio:'Automático',cv:204,precio:57900,tipo:'SUV',tags:['SUV'],etq:'C',
      img:'assets/alta/q5/card.webp',fotos:['assets/alta/q5/expo-frente.webp','assets/alta/q5/expo-lado.webp','assets/alta/q5/expo-trasera.webp','assets/alta/q5/interior.webp'],
      color:'Gris Manhattan',largo:4717,ancho:1900,anchoE:2140,cons:7.6,unid:'l',plazas:5,maletero:515,prop:1,
      cond:{Carrocería:98,Interior:99,Mecánica:100,Neumáticos:95},uso:{ciudad:.7,familia:.8,disfrutar:.85,km:.7},prio:{eco:.4,espacio:.75,potencia:.75,tec:.95}},
    ficha:[['Marca y modelo','Audi Q5 Sportback'],['Año','2025'],['Motor','2.0 TFSI quattro'],['Potencia','204 CV'],['Cambio','S tronic · 7'],['Combustible','Gasolina'],['Etiqueta','C'],['Color','Gris Manhattan']],
    mercado:{precio:57900,min:55400,max:61200,n:9,dias:18},
    anuncio:{titulo:'Audi Q5 Sportback S line · 2025 · 12.400 km',texto:'Un solo dueño y todas las revisiones al día. Tracción quattro, cambio S tronic y acabado S line. Revisado en 150 puntos, con 12 meses de garantía y listo para entregar esta semana.'},
    vin:'WAUZZZFYXS2025017',
    fotos:[{antes:'antes-frente',expo:'expo-frente',guia:'Tres cuartos delantero'},{antes:'antes-trasera',expo:'expo-trasera',guia:'Tres cuartos trasero'},{antes:'antes-interior',expo:'interior',guia:'Interior'}]}];
  const R=f=>`assets/alta/q5/${f}.webp`;
  const norm=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(DB.altas===undefined){DB.altas=[];save();}
  const publicado=c=>(DB.altas||[]).some(a=>a.id===c.id)||Object.values(DB.vehLegal||{}).some(v=>norm(v.mat)===norm(c.placa));
  const libres=()=>CAT.filter(c=>!publicado(c));
  let A=null,ui=null,ocupado=false,auto=0;
  const espera=ms=>sleep(auto?ms*auto:ms);

  /* ---------- marco ---------- */
  function marco(){
    ui=document.createElement('div');ui.className='alta';ui.id='altaUI';
    ui.innerHTML=`<div class="al-in"><div class="al-top"><b>Publicar un coche</b><button class="al-x" data-al="cerrar" aria-label="Cerrar">✕</button></div>
      <div class="al-steps">${['Matrícula','Fotos','Anuncio','Publicar'].map((t,i)=>`<div data-s="${i+1}"><i></i><span>${t}</span></div>`).join('')}</div>
      <div class="al-body" id="alBody"></div><div class="al-foot" id="alFoot"></div></div>`;
    document.body.appendChild(ui);document.body.classList.add('alta-on');
    ui.addEventListener('click',e=>{const b=e.target.closest('[data-al]');if(!b||b.disabled)return;const f=ACC[b.dataset.al];if(f)f(b,e);});
  }
  function pasos(n){$$('.al-steps [data-s]',ui).forEach(s=>{const k=+s.dataset.s;s.classList.toggle('done',k<n);s.classList.toggle('on',k===n);});}
  const body=h=>{const b=$('#alBody');b.innerHTML=h;b.scrollTop=0;return b;};
  const foot=h=>{$('#alFoot').innerHTML=h;};
  function cerrar(){if(!ui)return;ui.remove();ui=null;A=null;auto=0;document.body.classList.remove('alta-on');}
  Bus.on('db:sync',()=>{if(ui&&!ocupado){cerrar();toast('Otra pestaña ha cambiado los datos: el asistente se ha cerrado.');}});
  Bus.on('esc',()=>{if(ui&&!ocupado)cerrar();});

  /* ---------- abrir ---------- */
  function abrir(){
    if(!Perm.need('precios','publicar coches'))return;
    if(ui)cerrar();
    A={paso:1,t0:Date.now(),placa:'',cat:null,precio:0,canales:{web:1,portal:1,ig:1,tt:1}};
    marco();paso1();
    CAT.forEach(c=>c.fotos.forEach(f=>[f.antes,f.expo].forEach(n=>{const i=new Image();i.src=R(n);})));
  }

  /* ---------- 1 · matrícula y ficha ---------- */
  function paso1(){
    pasos(1);const lib=libres();
    body(`<p class="al-k">Paso 1 · Escribe la matrícula</p>
      <div class="al-placa"><span class="eu"><b>E</b></span><input id="alPlaca" maxlength="8" placeholder="0000 XXX" autocomplete="off" spellcheck="false" value="${esc(A.placa)}"></div>
      ${lib.length?`<div class="al-chips"><small>Matrículas de la demo:</small>${lib.map(c=>`<button data-al="chip" data-p="${c.placa}">${c.placa}</button>`).join('')}</div>`
        :`<div class="al-aviso">Ya has publicado los coches de la demo. Deshaz uno desde <b>Stock</b> o reinicia la demo para repetir.</div>`}
      <div id="alFicha"></div>`);
    foot(`<button class="btn btn-acc al-main" data-al="buscar">Buscar ficha</button>`);
    $('#alPlaca').addEventListener('keydown',e=>{if(e.key==='Enter')ACC.buscar();});
  }
  async function buscar(){
    const v=norm($('#alPlaca')?.value);if(!v){toast('Escribe la matrícula');return;}
    const cat=CAT.find(c=>norm(c.placa)===v);
    if(!cat){const enStock=Object.entries(DB.vehLegal||{}).find(([,x])=>norm(x.mat)===v);
      if(enStock&&carById(enStock[0])){toast(`Ese coche ya está en tu stock: ${esc(carById(enStock[0]).nombre)}.`,3600);return;}
      toast(Adm.matOk(v.replace(/^(\d{4})/,'$1 '))?'En la demo, prueba con la matrícula 2025 AGP: en la versión real se busca cualquier coche.':'Esa matrícula no parece válida.',3800);return;}
    if(publicado(cat)){toast('Ese coche ya está publicado. Puedes deshacerlo desde Stock.',3600);return;}
    A.placa=cat.placa;A.cat=cat;A.precio=cat.mercado.precio;$('#alPlaca').value=cat.placa;$('#alPlaca').blur();
    foot(`<button class="btn btn-acc al-main" disabled>Buscando la ficha técnica…</button>`);
    const f=$('#alFicha');
    f.innerHTML=`<p class="al-k" style="margin-top:22px">Ficha técnica · rellenada desde la matrícula</p><div class="al-ficha">${cat.ficha.map(([k])=>`<div class="sk"><small>${k}</small><b>&nbsp;</b></div>`).join('')}</div>`;
    await espera(900);
    const cel=$$('.al-ficha > div',f);
    for(let i=0;i<cel.length;i++){if(!ui)return;cel[i].classList.remove('sk');cel[i].classList.add('ok');cel[i].querySelector('b').innerHTML=(i===6?etqHtml(cat.ficha[i][1]):esc(cat.ficha[i][1]))+'<em>✓</em>';await espera(110);}
    f.insertAdjacentHTML('beforeend',`<div class="al-km"><span>Kilómetros</span><b>${num(cat.car.km)} km</b><small>los pone quien lo recibe</small></div>`);
    foot(`<button class="btn btn-acc al-main" data-al="fotos">📷 Hacer fotos</button>`);
  }

  /* ---------- 2 · fotos y fondo automático ---------- */
  function paso2(){
    pasos(2);A.foto=0;
    const fs=A.cat.fotos;
    body(`<div class="al-cam"><div class="al-vis"><img id="alVis" src="${R(fs[0].antes)}" alt=""><div class="al-guia"></div><div class="al-pill" id="alPill">1 de 3 · ${fs[0].guia}</div><div class="al-flash" id="alFlash"></div></div>
      <div class="al-tira" id="alTira">${fs.map(()=>'<i></i>').join('')}</div>
      <p class="al-hint">Haz las 3 fotos donde esté el coche. El fondo lo cambia la trastienda.</p></div>`);
    foot(`<button class="al-obt" data-al="disparo" aria-label="Hacer foto"><i></i></button>`);
  }
  async function disparo(){
    const fs=A.cat.fotos,i=A.foto;if(i>=fs.length)return;
    const fl=$('#alFlash');fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on');
    const t=$$('#alTira i')[i];t.style.backgroundImage=`url(${R(fs[i].antes)})`;t.classList.add('in');
    A.foto++;
    if(A.foto<fs.length){await espera(260);const v=$('#alVis');if(!v)return;v.src=R(fs[A.foto].antes);$('#alPill').textContent=`${A.foto+1} de 3 · ${fs[A.foto].guia}`;return;}
    foot(`<button class="btn btn-acc al-main" disabled>Quitando el fondo…</button>`);await espera(300);fondo();
  }
  async function fondo(){
    const fs=A.cat.fotos;
    body(`<p class="al-k">Fondo de la exposición · automático</p>
      <div class="al-ba" id="alBA"><img src="${R(fs[0].antes)}" alt="Foto original"><div class="al-ba-x" id="alBAx"><img src="${R(fs[0].expo)}" alt="Con el fondo de la exposición"></div><i class="al-ba-l" id="alBAl"></i>
        <span class="al-ba-t a">Antes</span><span class="al-ba-t d">Después</span><input type="range" min="0" max="100" value="0" id="alBAr" aria-label="Comparar antes y después"></div>
      <div class="al-thumbs" id="alTh">${fs.map(f=>`<figure><img src="${R(f.antes)}" alt=""><figcaption>${f.guia}</figcaption></figure>`).join('')}</div>
      <div class="al-ok" id="alOk" hidden>✓ Fondo de ${esc(BRAND.corto)} aplicado · matrícula tapada con tu placa · luz corregida</div>`);
    const x=$('#alBAx'),l=$('#alBAl'),r=$('#alBAr');
    const pon=p=>{x.style.clipPath=`inset(0 ${100-p}% 0 0)`;l.style.left=p+'%';};pon(0);
    r.oninput=()=>pon(+r.value);
    await espera(250);
    const t0=performance.now(),D=auto?700*auto:700;
    await new Promise(ok=>{const f=now=>{if(!ui)return ok();const k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,3);pon(e*100);r.value=e*100;if(k<1)requestAnimationFrame(f);else ok();};requestAnimationFrame(f);});
    if(!ui)return;
    $$('#alTh img').forEach((im,i)=>setTimeout(()=>{im.src=R(fs[i].expo);im.parentNode.classList.add('in');},i*140));
    await espera(520);if(!ui)return;$('#alOk').hidden=false;
    foot(`<button class="btn btn-acc al-main" data-al="anuncio">✦ Escribir el anuncio</button>`);
  }

  /* ---------- 3 · anuncio y precio de mercado ---------- */
  async function paso3(){
    pasos(3);const c=A.cat,m=c.mercado;
    body(`<p class="al-k">✦ Lía escribe el anuncio</p>
      <input class="al-tit" id="alTit" placeholder="Título" value=""><textarea class="al-txt" id="alTxt" rows="5" placeholder="Texto del anuncio"></textarea>
      <div class="al-merc"><div class="al-merc-h"><b>¿Cuánto pedir?</b><small>${m.n} parecidos en tu zona · estimación</small></div>
        <div class="al-bar"><i class="z1"></i><i class="z2"></i><i class="z3"></i>${[.12,.3,.41,.5,.57,.66,.78,.9].map(p=>`<em style="left:${p*100}%"></em>`).join('')}<b id="alMk" style="left:2%"></b></div>
        <div class="al-merc-n"><span>${eur(m.min)}</span><span>${eur(m.max)}</span></div>
        <div class="al-precio"><button data-al="menos" aria-label="Bajar 100 €">−</button><div><b id="alPr">${eur(A.precio)}</b><small id="alPrTx">calculando…</small></div><button data-al="mas" aria-label="Subir 100 €">+</button></div></div>`);
    foot(`<button class="btn btn-acc al-main" disabled>Lía está escribiendo…</button>`);
    await typewrite($('#alTit'),c.anuncio.titulo,auto?10*auto:12);if(!ui)return;
    await typewrite($('#alTxt'),c.anuncio.texto,auto?20*auto:22);if(!ui)return;
    precio(true);
    foot(`<button class="btn btn-acc al-main" data-al="previa">Ver cómo queda</button>`);
  }
  function precio(anim){
    const m=A.cat.mercado,p=(A.precio-m.min)/(m.max-m.min),mk=$('#alMk');if(!mk)return;
    mk.style.transition=anim?'left .6s cubic-bezier(.2,.8,.2,1)':'left .2s';requestAnimationFrame(()=>mk.style.left=Math.max(2,Math.min(98,p*100))+'%');
    $('#alPr').textContent=eur(A.precio);
    const ok=p>.33&&p<.67;$('#alPrTx').innerHTML=ok?`<span class="al-v">✓ En precio de mercado</span> · se vende en unos ${m.dias} días`:p<=.33?'Por debajo del mercado: se venderá rápido':'Por encima del mercado: costará más venderlo';
  }

  /* ---------- 4 · vista previa ---------- */
  function paso4(){
    pasos(4);const c=A.cat,car={...c.car,precio:A.precio,nombre:`${c.car.marca} ${c.car.modelo}`},tit=$('#alTit')?.value||c.anuncio.titulo,txt=$('#alTxt')?.value||c.anuncio.texto;
    A.anuncio={titulo:tit,texto:txt};
    const cu=cuota(A.precio),usr=(BRAND.corto||'tu.concesionario').toLowerCase().replace(/\s+/g,''),ini=(BRAND.corto||'TC').split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
    const h=horas();
    body(`<div class="al-tabs" id="alTabs">${['Web','Portales','Instagram','TikTok'].map((t,i)=>`<button data-al="tab" data-i="${i}" class="${i?'':'on'}">${t}</button>`).join('')}</div>
      <div class="al-car" id="alCar">
        <div class="al-pv"><div class="pv-web"><div class="pv-img"><img src="${R('expo-frente')}" alt=""><span class="nuevo-b">Nuevo</span></div><div class="pv-b"><b>${esc(car.nombre)}</b><small>${esc(car.version)}</small><div class="pv-meta">${car.ano} · ${num(car.km)} km · ${car.comb} · ${car.cv} CV</div><div class="pv-p"><b>${eur(A.precio)}</b><small>o desde ${eur(cu)}/mes</small></div></div></div><p class="pv-l">Tu web · catálogo y ficha</p></div>
        <div class="al-pv"><div class="pv-portal"><div class="pp-h"><span>▤ portal de coches</span><small>Anuncio destacado</small></div><img src="${R('expo-lado')}" alt=""><div class="pv-b"><b>${esc(tit)}</b><div class="pv-meta">${esc(BRAND.lugar||'')} · Profesional</div><div class="pv-p"><b>${eur(A.precio)}</b></div></div></div><p class="pv-l">Portales · sin escribir nada dos veces</p></div>
        <div class="al-pv"><div class="pv-ig"><div class="ig-h"><span class="av">${ini}</span><b>${esc(usr)}</b></div><div class="ig-4x5"><img src="${R('expo-frente')}" alt=""><div class="ig-band"><b>${esc(car.nombre)}</b><small>${eur(A.precio)} · desde ${eur(cu)}/mes</small></div></div><div class="ig-c"><b>${esc(usr)}</b> ${esc(txt.slice(0,90))}…</div></div><p class="pv-l">Instagram · ${h.ig}</p></div>
        <div class="al-pv"><div class="pv-tt"><img src="${R('expo-lado')}" alt=""><div class="tt-t"><b>@${esc(usr)}</b><span>${esc(car.nombre)} · ${car.cv} CV</span><small>♪ sonido original</small></div><div class="tt-s"><i>♥</i><i>💬</i><i>↗</i></div></div><p class="pv-l">TikTok · ${h.tt}</p></div>
      </div><p class="al-hint">Desliza para ver cada canal. Instagram y TikTok quedan programados.</p>`);
    const cw=$('#alCar');cw.addEventListener('scroll',()=>{const i=Math.round(cw.scrollLeft/cw.clientWidth);$$('#alTabs button').forEach((b,j)=>b.classList.toggle('on',j===i));},{passive:true});
    foot(`<button class="btn btn-acc al-main al-pub" data-al="publicar"><span>Publicar</span></button>`);
  }
  /* horas de redes dentro de la semana que enseña el calendario, nunca en el pasado */
  function horas(){const now=new Date(),wk=monday(),fin=addDays(wk,6);const d0=now.getHours()<18?now:addDays(now,1);const d1=addDays(d0,1);
    if(dk(d0)>dk(fin)){const hh=now.getHours()+1,hI=hh>=23?'23:50':`${hh}:00`,hT=hh>=23?'23:55':`${hh+1}:00`;return {ig:`hoy ${hI}`,tt:`hoy ${hT}`,dIg:dk(now),dTt:dk(now),hIg:hI,hTt:hT};}
    const dIg=d0,dTt=dk(d1)>dk(fin)?dIg:d1;const nom=d=>dk(d)===dk(now)?'hoy':dk(d)===dk(addDays(now,1))?'mañana':fmtDia(dk(d)).split(' ')[0];
    return {ig:`${nom(dIg)} 19:00`,tt:`${nom(dTt)} ${dTt===dIg?'21:00':'20:00'}`,dIg:dk(dIg),dTt:dk(dTt),hIg:'19:00',hTt:dTt===dIg?'21:00':'20:00'};}

  /* ---------- 5 · publicar ---------- */
  function publicar(){
    if(ocupado||!A?.cat)return null;ocupado=true;
    try{
      const c=A.cat,id=c.id;
      if(publicado(c)){toast('Ese coche ya estaba publicado.');return id;}
      const car={...c.car,precio:A.precio,antes:undefined};delete car.antes;
      if(!cocheValido(car)){toast('No se ha podido publicar: faltan datos del coche.');return null;}
      const por=STAFF[Perm.who]?.n?.split(' ')[0]||Perm.who||'Marta',h=horas(),at=Date.now();
      const posts=[{id:nid(),dia:h.dIg,h:h.hIg,car:id,net:['ig','fb'],fmt:'Post',txt:A.anuncio?.titulo||c.anuncio.titulo,nuevo:true,alta:id},
                   {id:nid(),dia:h.dTt,h:h.hTt,car:id,net:['tt'],fmt:'Reel',txt:`${car.marca} ${car.modelo} · ${car.cv} CV`,nuevo:true,alta:id}];
      const redes=!window.Piloto||Piloto.activa('alta');A.redes=redes;
      if(redes)DB.posts.push(...posts);else posts.length=0;
      DB.altas=DB.altas||[];DB.altas.push({id,at,por,placa:c.placa,car,anuncio:A.anuncio||c.anuncio,mercado:c.mercado,canales:{...A.canales},traza:{posts:posts.map(p=>p.id),feedAt:at}});
      DB.vehLegal=DB.vehLegal||{};DB.vehLegal[id]={mat:c.placa,vin:c.vin,fmat:'2025-03-14',itv:'2029-03-14',regimen:'rebu',alta:true};
      DB.pub=DB.pub||{};DB.pub[id]={w:1,p:1,r:1};
      DB.feed.unshift({ico:'⛟',t:`${por} ha publicado el ${car.marca} ${car.modelo}: web, portales${redes?' y redes programadas':''}`,at,nuevo:true,alta:id});
      mergeAltas();save();
      try{window.Piloto?.emit('alta',{id});}catch(e){console.error(e);}
      Bus.emit('bo:changed',{});
      return id;
    }finally{ocupado=false;}
  }
  async function pubUI(b){
    b.disabled=true;b.classList.add('go');await espera(620);
    const id=publicar();if(!id){b.disabled=false;b.classList.remove('go');return;}
    b.classList.add('ok');b.innerHTML='<span>✓ Publicado</span>';
    const seg=Math.max(1,Math.round((Date.now()-A.t0)/1000));
    body(`<div class="al-fin"><div class="al-fin-img"><img src="${R('expo-frente')}" alt=""><span class="nuevo-b">Nuevo</span></div>
      <h2>${esc(A.cat.car.marca)} ${esc(A.cat.car.modelo)}</h2><p class="mut">Publicado en ${seg<60?seg+' segundos':Math.round(seg/60)+' min'} desde esta pantalla.</p>
      <ul class="al-lst">${['Web · ya está en el catálogo','Portales · anuncio enviado',A.redes===false?'Redes · sin programar (regla del piloto apagada)':'Redes · Instagram y TikTok programados'].map(t=>`<li><i>✓</i>${t}</li>`).join('')}</ul>
      <div class="al-fin-b"><button class="btn btn-acc" data-al="web">👁 Verlo en la web</button><button class="btn btn-ghost" data-al="cal">◈ Ver el calendario</button><button class="btn btn-ghost" data-al="deshacer">↶ Deshacer</button></div></div>`);
    $$('.al-lst li').forEach((li,i)=>setTimeout(()=>li.classList.add('in'),120+i*160));
    foot(`<button class="btn btn-dark al-main" data-al="cerrar">Hecho</button>`);
  }

  /* ---------- deshacer ---------- */
  function deshacer(id){
    const a=(DB.altas||[]).find(x=>x.id===id);if(!a)return {ok:false,motivo:'No está publicado'};
    if(!Perm.can('precios'))return {ok:false,motivo:'Solo quien puede cambiar precios puede retirar un coche publicado.'};
    const usado=(DB.ventas||[]).some(v=>v.car===id)||DB.citas.some(x=>x.car===id)||DB.leads.some(x=>x.car===id);
    if(usado)return {ok:false,motivo:'Ya tiene clientes, citas o una venta. Para quitarlo, reinicia la demo.'};
    DB.altas=DB.altas.filter(x=>x.id!==id);
    ['vehLegal','pub','precios','estadoCoche','likes'].forEach(k=>{if(DB[k])delete DB[k][id];});
    DB.posts=DB.posts.filter(p=>p.alta!==id&&p.car!==id);DB.feed=DB.feed.filter(f=>f.alta!==id);
    if(Array.isArray(DB.act))DB.act=DB.act.filter(x=>x.car!==id);
    if(DB.piloto){DB.piloto.log=DB.piloto.log.filter(x=>!(x.ref?.k==='car'&&x.ref.id===id));DB.piloto.aprobar=DB.piloto.aprobar.filter(x=>x.car!==id);}
    if(typeof FAVS!=='undefined'&&FAVS.has(id)){FAVS.delete(id);localStorage.setItem(FAV_KEY,JSON.stringify([...FAVS]));}
    if(typeof CMP!=='undefined')CMP.delete(id);
    if(typeof RS!=='undefined'&&RS.car===id)RS.car='macan';
    if(Ficha.car?.id===id)Ficha.close();
    mergeAltas();save();Bus.emit('bo:changed',{});return {ok:true};
  }
  Bus.on('db:sync',()=>{if(Ficha.car&&!carById(Ficha.car.id))Ficha.close();
    let cm=false;if(typeof CMP!=='undefined')[...CMP].forEach(id=>{if(!carById(id)){CMP.delete(id);cm=true;}});if(cm&&typeof toggleCmp==='function')try{toggleCmp(null,false);}catch(_){}
    if(typeof RS!=='undefined'&&!carById(RS.car))RS.car='macan';});

  const ACC={
    cerrar:()=>cerrar(),
    chip:b=>{$('#alPlaca').value=b.dataset.p;},
    buscar:()=>buscar(),
    fotos:()=>paso2(),
    disparo:()=>disparo(),
    anuncio:()=>paso3(),
    menos:()=>{A.precio=Math.max(A.cat.mercado.min-3000,A.precio-100);precio();},
    mas:()=>{A.precio=Math.min(A.cat.mercado.max+3000,A.precio+100);precio();},
    previa:()=>paso4(),
    tab:b=>{const cw=$('#alCar');cw.scrollTo({left:cw.clientWidth*+b.dataset.i,behavior:'smooth'});},
    publicar:b=>pubUI(b),
    web:()=>{const id=A?.cat?.id;cerrar();setMode('web');if(ACT['clear-filters'])ACT['clear-filters']();setTimeout(()=>{scrollToId('stock');},350);},
    cal:()=>{cerrar();boGo('redes');},
    deshacer:()=>{const id=A?.cat?.id;const r=deshacer(id);if(!r.ok){toast(r.motivo,3800);return;}cerrar();toast('↶ Publicación deshecha: el coche ya no está en la web ni en el calendario.');if(BO.view==='stock')boGo('stock');}
  };
  ACT['add-car']=()=>abrir();
  ACT['alta-deshacer']=a=>{const r=deshacer(a.dataset.id);if(!r.ok){toast(r.motivo,3800);return;}toast('↶ Publicación deshecha.');boGo(BO.view);};

  /* ---------- para grabar: el asistente se hace solo (auto = factor de tiempo: 1 normal, 0,7 más rápido) ---------- */
  async function simular({ritmo=1,pausa=1}={}){
    if(document.body.classList.contains('mode-web'))setMode('bo');
    abrir();if(!ui)return;auto=ritmo;const P=ms=>sleep(ms*pausa);
    const cat=libres()[0];if(!cat){toast('No quedan coches de la demo por publicar.');return;}
    await P(700);const inp=$('#alPlaca');for(const ch of cat.placa){inp.value+=ch;await sleep(70*ritmo);}
    await P(450);await buscar();await P(900);
    paso2();await P(900);for(let i=0;i<3;i++){await disparo();await P(i<2?650:200);}
    while(ui&&!$('[data-al="anuncio"]'))await sleep(60);await P(1100);
    await paso3();await P(900);
    paso4();await P(1100);const cw=$('#alCar');for(let i=1;i<4;i++){cw.scrollTo({left:cw.clientWidth*i,behavior:'smooth'});await P(1000);}
    cw.scrollTo({left:0,behavior:'smooth'});await P(700);
    await pubUI($('[data-al="publicar"]'));auto=0;
  }
  return {CAT,abrir,publicar,deshacer,libres,simular,cerrar};
})();
window.Publicar={simular:o=>Alta.simular(o)};

/* ============ DEMO-CAR · trastienda (2/2): redes, campañas, agente IA, reseñas, tasaciones ============ */
'use strict';
const USR=(BRAND.corto||'concesionario').toLowerCase().replace(/[^a-z0-9]+/g,'.'),INI=(BRAND.corto||'C').split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
const NETS={ig:['IG','n-ig','Instagram'],fb:['f','n-fb','Facebook'],tt:['TT','n-tt','TikTok'],gg:['G','n-gg','Google']};
const netIco=(k,sz='')=>`<span class="nico ${NETS[k][1]}" style="${sz}">${NETS[k][0]}</span>`;

/* =====================================================================
   REDES SOCIALES
   ===================================================================== */
const RS={car:'macan',fmt:'Post',tono:'Elegante',txt:'',nets:{ig:1,fb:1,tt:0,gg:0},dia:null,h:'19:00'};
const INBOX=[
  {id:1,net:'ig',who:'@lau_mrtz',tipo:'Comentario',txt:'¿Este Macan sigue disponible? 😍',car:'macan'},
  {id:2,net:'fb',who:'Antonio Ruiz',tipo:'Mensaje',txt:'Buenas, ¿cogéis coches con 200.000 km a cambio?',car:null},
  {id:3,net:'tt',who:'@carlos.gti',tipo:'Comentario',txt:'precio del gti??',car:'gti'},
  {id:4,net:'gg',who:'María José P.',tipo:'Pregunta',txt:'¿Abrís el sábado por la tarde?',car:null}];
function capGen(c,tono,fmt){
  const p=`${eur(c.precio)} o desde ${eur(c.cuota)}/mes`;
  const T={
    Elegante:`${c.nombre}. ${c.cv} CV que no necesitan presentación.\n\n${c.ano} · ${num(c.km)} km · ${c.comb.toLowerCase()}\nRevisado en 150 puntos y con 12 meses de garantía.\n\n${p}\nResérvalo en la web: enlace en la bio.`,
    Cercano:`¿Te imaginas este ${c.modelo} en tu garaje? 😍\n\nLo tenemos listo: ${c.ano}, ${num(c.km)} km y en un estado de 10. Ven a probarlo cuando quieras, te lo dejamos con el depósito lleno ⛽\n\n💶 ${p}\n📲 Escríbenos y te lo enseñamos por videollamada.`,
    Urgente:`🔥 ÚLTIMOS DÍAS 🔥\n${c.nombre} ${c.ano}${c.antes?` ahora ${eur(c.antes-c.precio)} más barato`:''}.\n\nYa hay ${1+hash(c.id)%3} pruebas reservadas esta semana. Si lo quieres, no esperes.\n\n${p}\n👉 Reserva en la web en 30 segundos.`,
    Divertido:`POV: llegas a casa con un ${c.modelo} y tu vecino deja de regar las plantas 👀🌵\n\n${c.cv} CV · ${num(c.km)} km · ${c.ano}\n${p}\n\n¿A quién etiquetarías para que te lo regale? 🎁`};
  const tags=['#'+(BRAND.corto||'coches').replace(/[^\w]/g,''),'#'+c.marca.replace(/[^\w]/g,''),'#'+c.modelo.replace(/[^\w]/g,''),c.ev?'#cocheelectrico':'#cochesdeocasion','#'+c.tipo.toLowerCase(),'#kmcertificados'];
  return T[tono]+`\n\n${tags.join(' ')}`+(fmt==='Reel'?'\n🎵 Audio en tendencia: «Night Drive»':'');
}
BO.views.redes={
  html(){
    const wk=monday();const days=[...Array(7)].map((_,i)=>dk(addDays(wk,i)));RS.dia=RS.dia||days[Math.min(5,(new Date().getDay()+6)%7)];
    return `<div class="bo-h"><div><h1>Redes sociales</h1><p>Todas tus redes en un sitio: crea, programa y responde. La IA escribe por ti.</p></div><div class="acts"><button class="btn btn-ghost btn-sm" data-act="soon">+ Conectar cuenta</button></div></div>
    <div class="nets">${[['ig','12,4 mil','seguidores · +312 esta semana'],['fb','8.140','seguidores · +64 esta semana'],['tt','21,7 mil','seguidores · +1.204 esta semana'],['gg','4,9 ★','1.840 visitas al perfil este mes']].map(n=>`<div class="card net">${netIco(n[0])}<div><b>${n[1]}</b><small>${NETS[n[0]][2]} · ${n[2]}</small></div></div>`).join('')}</div>
    <div class="card" style="margin-top:18px"><h3>✦ Crear publicación con IA <small>elige coche, formato y tono</small></h3>
      <div class="composer"><div>
        <div class="field"><label>1 · Coche</label><div class="cars-pick" id="rsCars">${CARS.map(c=>`<button data-id="${c.id}" class="${RS.car===c.id?'on':''}"><img src="${c.img}" alt=""><span>${esc(c.nombre)}</span></button>`).join('')}</div></div>
        <div class="bo-grid g2" style="gap:12px"><div class="field"><label>2 · Formato</label><div class="seg seg-dark" id="rsFmt">${['Post','Reel','Historia'].map(f=>`<button class="${RS.fmt===f?'on':''}" data-v="${f}">${f}</button>`).join('')}</div></div>
          <div class="field"><label>3 · Tono</label><div class="tone" id="rsTono">${['Elegante','Cercano','Urgente','Divertido'].map(f=>`<button class="${RS.tono===f?'on':''}" data-v="${f}">${f}</button>`).join('')}</div></div></div>
        <div class="field"><label>Texto <button class="btn btn-acc btn-xs" id="rsGen" style="margin-left:8px">✦ Generar con IA</button></label><textarea id="rsTxt" class="caption" placeholder="Pulsa «Generar con IA» o escribe tu texto…">${esc(RS.txt)}</textarea></div>
        <div class="bo-grid g2" style="gap:12px"><div class="field"><label>Publicar en</label><div class="pub" id="rsNets" style="gap:16px">${Object.keys(NETS).map(k=>`<label>${netIco(k,'width:30px;height:30px;font-size:11px')}<span class="sw"><input type="checkbox" data-n="${k}" ${RS.nets[k]?'checked':''}><span></span></span></label>`).join('')}</div></div>
          <div class="field"><label>Cuándo <small class="mut">· la IA recomienda jueves a las 20:00</small></label><div style="display:flex;gap:8px"><select id="rsDia" style="flex:1">${days.map(k=>`<option value="${k}" ${RS.dia===k?'selected':''}>${fmtDia(k).split(' de ')[0]}</option>`).join('')}</select><select id="rsH" style="flex:0 0 110px">${['09:00','13:30','18:00','19:00','20:00','21:30'].map(h=>`<option ${RS.h===h?'selected':''}>${h}</option>`).join('')}</select></div></div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-acc" id="rsProg">Programar</button><button class="btn btn-dark" id="rsNow">Publicar ahora</button></div>
      </div><div id="rsPrev"></div></div></div>
    <div class="card" style="margin-top:18px"><h3>Calendario de publicaciones <small>esta semana</small></h3><div class="pcal" id="rsCal">${calHtml(days)}</div></div>
    <div class="bo-grid g21" style="margin-top:18px"><div class="card"><h3>Bandeja unificada <small>comentarios y mensajes de todas las redes</small></h3><div class="inbox" id="rsInbox">${inboxHtml()}</div></div>
      <div class="card"><h3>Lo que mejor funciona</h3>${[['🎬','Reels con sonido del motor','x3,4 de alcance frente a fotos'],['🕗','Jueves y domingo, 20:00-22:00','cuando tu público está más activo'],['💶','Poner la cuota en el texto','+41 % de mensajes privados'],['🙋','Vídeos con el comercial','+28 % de citas reservadas']].map(i=>`<div class="skill"><i>${i[0]}</i><div><b>${i[1]}</b><small>${i[2]}</small></div></div>`).join('')}</div></div>`;
  },
  after(el){
    const prev=()=>{const c=carById(RS.car);const t=$('#rsTxt').value||'Tu texto aparecerá aquí…';
      $('#rsPrev').innerHTML=`<div class="phone"><div class="ig ${RS.fmt==='Historia'?'story':''}">${RS.fmt==='Historia'?'<div class="bars"><i></i><i></i><i></i></div>':''}
        <div class="ig-h"><div class="av"><i>${INI}</i></div><b>${USR}</b><span style="margin-left:auto;opacity:.6">${RS.fmt==='Historia'?'ahora':'•••'}</span></div>
        <div class="ig-img"><img src="${c.img}" alt=""><div class="ovl">${esc(c.nombre)}<small>${eur(c.precio)} · desde ${eur(c.cuota)}/mes</small></div>${RS.fmt==='Reel'?'<div style="position:absolute;top:10px;right:10px;font-size:20px">▶</div>':''}</div>
        ${RS.fmt==='Historia'?'<div class="sticker">🔗 Reservar prueba</div>':`<div class="ig-acts">♡ 💬 ➤<span style="margin-left:auto">⌑</span></div><div class="ig-cap"><b>${USR}</b> ${esc(t).slice(0,420)}${t.length>420?'… más':''}</div>`}</div></div>`;};
    RS.prev=prev;prev();
    $('#rsCars',el).onclick=e=>{const b=e.target.closest('button');if(!b)return;RS.car=b.dataset.id;$$('#rsCars button').forEach(x=>x.classList.toggle('on',x===b));prev();};
    $('#rsFmt',el).onclick=e=>{const b=e.target.closest('button');if(!b)return;RS.fmt=b.dataset.v;$$('#rsFmt button').forEach(x=>x.classList.toggle('on',x===b));prev();};
    $('#rsTono',el).onclick=e=>{const b=e.target.closest('button');if(!b)return;RS.tono=b.dataset.v;$$('#rsTono button').forEach(x=>x.classList.toggle('on',x===b));};
    $('#rsTxt',el).oninput=e=>{RS.txt=e.target.value;prev();};
    $('#rsGen',el).onclick=async()=>{const b=$('#rsGen');b.disabled=true;const ta=$('#rsTxt');ta.value='';const txt=capGen(carById(RS.car),RS.tono,RS.fmt);let s='';for(const ch of txt){s+=ch;ta.value=s;if(s.length%3===0){prev();await sleep(8);}}RS.txt=txt;prev();b.disabled=false;};
    $('#rsNets',el).onchange=e=>{const i=e.target.closest('[data-n]');if(i)RS.nets[i.dataset.n]=i.checked?1:0;};
    $('#rsDia',el).onchange=e=>RS.dia=e.target.value;$('#rsH',el).onchange=e=>RS.h=e.target.value;
    const nets=()=>Object.keys(RS.nets).filter(k=>RS.nets[k]);
    $('#rsProg',el).onclick=()=>{if(!RS.txt.trim()){toast('Genera o escribe el texto primero');return;}if(!nets().length){toast('Elige al menos una red');return;}
      DB.posts.push({id:nid(),dia:RS.dia,h:RS.h,car:RS.car,net:nets(),fmt:RS.fmt,txt:RS.txt.split('\n')[0],nuevo:true});save();
      $('#rsCal').innerHTML=calHtml([...Array(7)].map((_,i)=>dk(addDays(monday(),i))));toast(`✅ Programado para el ${fmtDia(RS.dia).split(' de ')[0]} a las ${RS.h} en ${nets().map(k=>NETS[k][2]).join(', ')}`);RS.txt='';$('#rsTxt').value='';prev();};
    $('#rsNow',el).onclick=()=>{if(!RS.txt.trim()){toast('Genera o escribe el texto primero');return;}DB.feed.unshift({ico:'◈',t:`Publicado el ${carById(RS.car).nombre} en ${nets().map(k=>NETS[k][2]).join(', ')}`,at:Date.now(),nuevo:true});save();toast('🚀 Publicado. Primeros «me gusta» en camino…');
      let likes=0;const iv=setInterval(()=>{likes+=3+Math.floor(Math.random()*9);if(BO.view!=='redes'){clearInterval(iv);return;}const p=$('.ig-acts');if(p)p.innerHTML=`♥ <b>${likes}</b> 💬 ${Math.floor(likes/9)} ➤<span style="margin-left:auto">⌑</span>`;if(likes>140)clearInterval(iv);},700);};
    $('#rsCal',el).onclick=e=>{const p=e.target.closest('[data-post]');if(!p)return;const x=DB.posts.find(y=>y.id==p.dataset.post);const c=carById(x.car);
      openModal(`<span class="kicker">${x.fmt} programado · ${fmtDia(x.dia)} · ${x.h}</span><h2 style="font-size:26px">${esc(c.nombre)}</h2><div style="display:flex;gap:6px;margin:10px 0">${x.net.map(k=>netIco(k,'width:30px;height:30px;font-size:11px')).join('')}</div><img src="${c.img}" style="border-radius:14px;margin:10px 0" alt=""><p>${esc(x.txt)}</p><button class="btn btn-dark btn-sm" data-act="del-post" data-id="${x.id}">Eliminar publicación</button>`);};
    $('#rsInbox',el).onclick=async e=>{const b=e.target.closest('[data-ib]');if(!b)return;const it=INBOX.find(x=>x.id==b.dataset.ib);
      if(b.dataset.a==='sug'){const box=b.closest('.ib').querySelector('.reply');box.hidden=false;const span=box.querySelector('span');await typewrite(span,ibReply(it),10);b.outerHTML=`<button class="btn btn-ok btn-xs" data-ib="${it.id}" data-a="send">Enviar respuesta</button>`;}
      else if(b.dataset.a==='send'){it.done=true;$('#rsInbox').innerHTML=inboxHtml();toast(`Respondido en ${NETS[it.net][2]}`);}
      else if(b.dataset.a==='lead'){DB.leads.unshift({id:nid(),nom:it.who,tel:'',car:it.car,carTxt:it.car?null:'Consulta en redes',src:it.net==='fb'?'web':'ig',col:'nuevo',at:Date.now(),asig:null,score:2,msg:it.txt,nuevo:true});save();badges();toast('⚡ Añadido a Clientes');}};
  }
};
function calHtml(days){return days.map(k=>`<div class="pday ${k===dk(new Date())?'today':''}"><b>${fmtDia(k).split(' ')[0].slice(0,3)} ${fromDk(k).getDate()}</b>${DB.posts.filter(p=>p.dia===k).sort((a,b)=>a.h.localeCompare(b.h)).map(p=>`<div class="post ${p.nuevo?'fi new':''}" data-post="${p.id}"><img src="${carById(p.car).img}" alt=""><div style="min-width:0"><span style="display:block">${esc(p.fmt)} · ${p.h}</span><i>${p.net.map(n=>NETS[n][2]).join(' · ')}</i></div></div>`).join('')}</div>`).join('');}
function inboxHtml(){return INBOX.filter(i=>!i.done).map(i=>`<div class="ib">${netIco(i.net)}<div style="flex:1"><b>${esc(i.who)}</b> <small class="mut">· ${i.tipo}</small><p>${esc(i.txt)}</p><div class="reply" hidden>✦ <span></span></div>
  <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><button class="btn btn-dark btn-xs" data-ib="${i.id}" data-a="sug">✦ Respuesta con IA</button><button class="btn btn-ghost btn-xs" data-ib="${i.id}" data-a="lead">⚡ Pasar a Clientes</button></div></div></div>`).join('')||'<p class="mut">Todo respondido 🎉</p>';}
function ibReply(i){return {1:'¡Sí, sigue disponible! 😍 Te mandamos por privado todos los detalles y si quieres te reservamos una prueba esta semana.',2:'¡Hola Antonio! Sí, aceptamos tu coche como parte del pago, también con muchos km. Mándanos la matrícula y los km por aquí y te damos un precio orientativo hoy mismo.',3:'¡Hola! El Golf GTI está a 31.500 € o desde 449 €/mes 🏁 Te escribimos por privado con todo.',4:'¡Hola María José! El sábado abrimos de 10:00 a 14:00. Si nos dices qué coche quieres ver, te lo tenemos preparado.'}[i.id];}
ACT['del-post']=a=>{DB.posts=DB.posts.filter(p=>p.id!=a.dataset.id);save();closeModal();boGo('redes');toast('Publicación eliminada');};
ACT['post-car']=a=>{RS.car=a.dataset.id;RS.txt='';boGo('redes');setTimeout(()=>$('#rsGen')?.click(),400);};
ACT['soon']=()=>toast('En la versión real se conecta con tu usuario de cada red en un clic');

/* =====================================================================
   CAMPAÑAS
   ===================================================================== */
BO.views.campanas={
  html(){
    const act=DB.camps.filter(c=>c.act);const gasto=DB.camps.reduce((a,c)=>a+c.gasto,0),leads=DB.camps.reduce((a,c)=>a+c.leads,0);
    return `<div class="bo-h"><div><h1>Campañas</h1><p>Anuncios en Instagram, Facebook, Google y TikTok desde aquí, con lo que cuesta cada cliente.</p></div><div class="acts"><button class="btn btn-acc btn-sm" data-act="new-camp">+ Nueva campaña</button></div></div>
    <div class="bo-grid g4"><div class="card kpi"><small>Inversión este mes</small><b>${eur(gasto)}</b><span class="d mut">${act.length} campañas activas</span></div><div class="card kpi"><small>Clientes conseguidos</small><b>${leads}</b><span class="d up">▲ 34 % vs. mes pasado</span></div>
      <div class="card kpi"><small>Coste por cliente</small><b>${eur(gasto/leads)}</b><span class="d up">▼ antes 31 €</span></div><div class="card kpi"><small>Ventas atribuidas</small><b>9</b><span class="d up">${eur(9*38500)} facturados</span></div></div>
    <div class="ai-brief" style="margin-top:18px"><div class="chat-av">L</div><div style="flex:1"><b>Idea de Lía</b><ul><li><span><b>214 personas</b> vieron la ficha del Macan S 3 veces o más y no reservaron. Una campaña solo para ellas, con la prueba a domicilio, suele convertir ×4.</span><button class="btn btn-acc btn-xs" data-act="new-camp" data-pre="retarget">Crear esta campaña</button></li></ul></div></div>
    <div class="card" style="margin-top:18px"><h3>Tus campañas</h3><div id="campList">${DB.camps.map(campRow).join('')}</div></div>`;
  },
  after(el){el.querySelector('#campList').onchange=e=>{const i=e.target.closest('[data-camp]');if(!i)return;const c=DB.camps.find(x=>x.id==i.dataset.camp);c.act=i.checked;save();i.closest('.camp').classList.toggle('paused',!c.act);toast(c.act?'▶ Campaña activada':'⏸ Campaña en pausa');};}
};
function campRow(c){const st=c.rev?'<span class="camp-st ts-rev">En revisión</span>':c.act?'<span class="camp-st ts-ok">Activa</span>':'<span class="camp-st" style="background:rgba(255,255,255,.07)">En pausa</span>';
  return `<div class="camp ${c.act?'':'paused'}">${netIco(c.net,'width:40px;height:40px')}<div><b>${esc(c.n)}${st}</b><small>${NETS[c.net][2]} · objetivo: ${esc(c.obj)}</small></div>
  <div class="m hide-m"><small>Al día</small><br><b>${eur(c.dia)}</b></div><div class="m hide-m"><small>Gastado</small><br><b>${eur(c.gasto)}</b></div><div class="m"><small>Clientes</small><br><b>${c.leads}</b></div><div class="m hide-m"><small>Coste/cliente</small><br><b>${c.leads?eur(c.gasto/c.leads):'—'}</b></div>
  ${spark(c.serie.length>1?c.serie:[0,0],'#ff8a3d')}<label class="sw"><input type="checkbox" data-camp="${c.id}" ${c.act?'checked':''}><span></span></label></div>`;}
const W={};
ACT['new-camp']=a=>{Object.assign(W,{step:0,obj:a?.dataset?.pre?'leads':null,car:a?.dataset?.pre?'macan':'all',km:a?.dataset?.pre?40:25,age:[25,55],int:['Coches','Motor'],dia:15,dias:14,nets:{ig:1,fb:1,gg:0,tt:0},pre:a?.dataset?.pre});if(W.pre)W.step=2;openModal('<div id="wiz"></div>',{wide:true});drawWiz();};
function drawWiz(){
  const el=$('#wiz');if(!el)return;const steps=['Objetivo','Qué anunciar','Público','Presupuesto'];
  let h=`<h2 style="font-size:28px;margin-bottom:14px">${W.pre?'Campaña: quienes vieron el Macan y no reservaron':'Nueva campaña'}</h2><div class="wiz-steps">${steps.map((s,i)=>`<span class="${i<=W.step?'on':''}">${i+1}. ${s}</span>`).join('')}</div>`;
  if(W.step===0)h+=`<div class="opt-grid">${[['leads','⚡','Conseguir clientes','Formulario y WhatsApp'],['visitas','👁','Visitas a la ficha','Que vean el coche en la web'],['tasa','⇄','Tasaciones','Captar coches para comprar']].map(o=>`<button class="opt ${W.obj===o[0]?'on':''}" data-w="obj" data-v="${o[0]}"><i>${o[1]}</i><b>${o[2]}</b><small>${o[3]}</small></button>`).join('')}</div>`;
  if(W.step===1)h+=`<div class="cars-pick" style="flex-wrap:wrap">${[{id:'all',nombre:'Todo el stock',img:CARS[0].img}].concat(CARS).map(c=>`<button data-w="car" data-v="${c.id}" class="${W.car===c.id?'on':''}"><img src="${c.img}" alt=""><span>${esc(c.nombre)}</span></button>`).join('')}</div>`;
  if(W.step===2)h+=`<div class="bo-grid g2"><div><div class="field"><label>Radio alrededor del concesionario: <b id="wKmT" style="color:#fff">${W.km} km</b></label><input type="range" id="wKm" min="5" max="100" step="5" value="${W.km}"></div>
      <div class="field"><label>Edad: <b style="color:#fff">${W.age[0]}–${W.age[1]} años</b></label><input type="range" id="wAge" min="35" max="70" step="5" value="${W.age[1]}"></div>
      <div class="field"><label>Intereses</label><div class="chips" id="wInt">${['Coches','Motor','Familia','Viajes','Golf','Tecnología','Lujo','Eléctricos'].map(i=>`<button class="${W.int.includes(i)?'on':''}" data-i="${i}">${i}</button>`).join('')}</div></div>
      ${W.pre?'<div class="f-urg">🎯 Incluye a las 214 personas que vieron la ficha del Macan 3 veces o más</div>':''}</div>
      <div class="radar" id="wRadar"><svg viewBox="0 0 300 180"><g stroke="rgba(255,255,255,.05)">${[...Array(16)].map((_,i)=>`<line x1="${i*20}" y1="0" x2="${i*20}" y2="180"/>`).join('')}${[...Array(10)].map((_,i)=>`<line x1="0" y1="${i*20}" x2="300" y2="${i*20}"/>`).join('')}</g></svg><div class="r" id="wR"></div><div class="c"></div><span class="lbl" style="left:10px;top:8px">Alcance: <b id="wPop" style="color:#fff"></b> personas</span></div></div>`;
  if(W.step===3)h+=`<div class="bo-grid g2"><div><div class="field"><label>Presupuesto diario: <b id="wDiaT" style="color:#fff">${W.dia} €</b></label><input type="range" id="wDia" min="5" max="100" step="5" value="${W.dia}"></div>
      <div class="field"><label>Duración: <b id="wDiasT" style="color:#fff">${W.dias} días</b></label><input type="range" id="wDias" min="3" max="30" step="1" value="${W.dias}"></div>
      <div class="field"><label>Dónde</label><div class="pub" style="gap:16px" id="wNets">${Object.keys(NETS).map(k=>`<label>${netIco(k,'width:30px;height:30px;font-size:11px')}<span class="sw"><input type="checkbox" data-n="${k}" ${W.nets[k]?'checked':''}><span></span></span></label>`).join('')}</div></div></div>
      <div><b>Previsión de la IA</b><div class="predict" id="wPred"></div><p class="mut" style="font-size:12.5px;margin-top:10px">Basado en tus campañas anteriores y en concesionarios parecidos de tu zona.</p></div></div>`;
  h+=`<div class="quiz-foot"><button class="btn btn-ghost" data-w="back" ${W.step===0?'disabled':''}>← Atrás</button>${W.step<3?'<button class="btn btn-acc" data-w="next">Siguiente</button>':'<button class="btn btn-acc" data-w="launch">🚀 Lanzar campaña</button>'}</div>`;
  el.innerHTML=h;fillAll(el);
  if(W.step===2){const upd=()=>{$('#wKmT').textContent=W.km+' km';const r=30+W.km*1.5;$('#wR').style.width=$('#wR').style.height=r+'px';$('#wPop').textContent=num((W.pre?214:Math.round(W.km*W.km*38*(W.age[1]-W.age[0])/30*(.6+W.int.length*.1))));};
    $('#wKm').oninput=e=>{W.km=+e.target.value;upd();};$('#wAge').oninput=e=>{W.age[1]=+e.target.value;e.target.closest('.field').querySelector('b').textContent=`${W.age[0]}–${W.age[1]} años`;upd();};
    $('#wInt').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=b.dataset.i;W.int=W.int.includes(i)?W.int.filter(x=>x!==i):W.int.concat(i);b.classList.toggle('on');upd();};upd();}
  if(W.step===3){const upd=()=>{$('#wDiaT').textContent=W.dia+' €';$('#wDiasT').textContent=W.dias+' días';const tot=W.dia*W.dias;const n=Object.values(W.nets).filter(Boolean).length||1;const cpl=(W.pre?7.5:W.obj==='tasa'?6.8:11.2)*(1+(n-2)*.05);
      $('#wPred').innerHTML=`<div><b>${num(tot*62)}</b><small>personas alcanzadas</small></div><div><b>${Math.round(tot/cpl)}</b><small>clientes previstos</small></div><div><b>${eur(cpl)}</b><small>por cliente</small></div>`;};
    $('#wDia').oninput=e=>{W.dia=+e.target.value;upd();};$('#wDias').oninput=e=>{W.dias=+e.target.value;upd();};$('#wNets').onchange=e=>{const i=e.target.closest('[data-n]');W.nets[i.dataset.n]=i.checked?1:0;upd();};upd();}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b||!$('#wiz'))return;const w=b.dataset.w;
  if(w==='obj'){W.obj=b.dataset.v;drawWiz();setTimeout(()=>{W.step=1;drawWiz();},200);}
  else if(w==='car'){W.car=b.dataset.v;drawWiz();}
  else if(w==='next'){if(W.step===0&&!W.obj){toast('Elige un objetivo');return;}W.step++;drawWiz();}
  else if(w==='back'){W.step--;drawWiz();}
  else if(w==='launch'){const net=Object.keys(W.nets).find(k=>W.nets[k])||'ig';const c=carById(W.car);
    const camp={id:nid(),n:W.pre?'Macan S · Retargeting 3+ visitas':`${c?c.nombre:'Todo el stock'} · ${W.km} km`,net,obj:{leads:'Contactos',visitas:'Visitas a ficha',tasa:'Tasaciones'}[W.obj||'leads'],dia:W.dia,gasto:0,leads:0,act:true,rev:true,serie:[0,0]};
    DB.camps.unshift(camp);save();closeModal();boGo('campanas');toast('🚀 Campaña enviada. La plataforma la revisa en unos segundos…');
    setTimeout(()=>{camp.rev=false;camp.gasto=W.dia*.2;camp.leads=1;camp.serie=[0,1];DB.feed.unshift({ico:'➚',t:`Campaña «${camp.n}» activa. Primer cliente conseguido`,at:Date.now(),nuevo:true});save();if(BO.view==='campanas')boGo('campanas');toast('✅ Campaña aprobada y activa. ¡Ya ha entrado el primer cliente!');},3500);}
});

/* =====================================================================
   AGENTE IA
   ===================================================================== */
BO.cv=null;
BO.views.ia={
  html(){
    const s=DB.ia.skills;const sk=(k,i,t,d)=>`<div class="skill"><i>${i}</i><div><b>${t}</b><small>${d}</small></div><label class="sw"><input type="checkbox" data-sk="${k}" ${s[k]?'checked':''}><span></span></label></div>`;
    return `<div class="bo-h"><div><h1>Agente IA · ${esc(DB.ia.nombre)}</h1><p>Atiende la web, WhatsApp e Instagram las 24 horas. Reserva citas, tasa coches y te pasa los clientes calientes.</p></div><div class="acts"><button class="btn btn-acc btn-sm" data-act="try-ia">✦ Probar el agente en la web</button></div></div>
    <div class="ia-stats"><div class="card kpi"><small>Conversaciones (30 días)</small><b>${num(1284+DB.convs.length)}</b><span class="d up">▲ 18 %</span></div><div class="card kpi"><small>Citas cerradas por la IA</small><b>${96+DB.convs.filter(c=>c.estado==='cita').length}</b><span class="d up">sin intervención humana</span></div>
      <div class="card kpi"><small>Fuera de horario</small><b>41 %</b><span class="d mut">noches y domingos</span></div><div class="card kpi"><small>Respuesta media</small><b>3 s</b><span class="d up">antes: 3 h 20 min</span></div></div>
    <div class="bo-grid g12" style="margin-top:18px">
      <div class="card"><h3>Configuración</h3>
        <div class="field"><label>Nombre del agente</label><input id="iaName" value="${esc(DB.ia.nombre)}" maxlength="16"></div>
        <div class="field"><label>Tono</label><div class="tone" id="iaTono">${['cercano','profesional','divertido'].map(t=>`<button class="${DB.ia.tono===t?'on':''}" data-v="${t}">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div></div>
        <h3 style="font-size:15px;margin:18px 0 4px">Qué puede hacer</h3>
        ${sk('citas','📅','Reservar citas y pruebas','Ve la agenda real y elige comercial libre')}${sk('tasar','⇄','Tasar coches','Precio orientativo por matrícula')}${sk('finan','€','Calcular financiación','Cuotas con tus condiciones')}${sk('humano','🙋','Pasar a una persona','Si el cliente lo pide o está listo para comprar')}${sk('noche','🌙','Responder de noche y festivos','Fuera de horario, igual que de día')}
        <h3 style="font-size:15px;margin:18px 0 4px">Canales</h3>
        ${sk('web','🌐','Chat de la web','')}${sk('wa','💬','WhatsApp Business','')}${sk('ig','◎','Instagram y Facebook','Mensajes privados')}
        <h3 style="font-size:15px;margin:18px 0 10px">Lo que sabe</h3>
        <div class="knowledge">${[['⛟',`Stock sincronizado (${CARS.length} coches)`],['€','Precios y financiación'],['🛡','Garantía y devoluciones'],['🕘','Horario y ubicación'],['📄','Preguntas frecuentes (42)']].map(k=>`<div class="kn">${k[0]} ${k[1]}<span class="ok">✓ al día</span></div>`).join('')}<button class="btn btn-ghost btn-sm" data-act="soon-doc">+ Añadir documento</button></div>
      </div>
      <div><div class="card" style="padding:0;overflow:hidden"><div class="convs" style="border:0;border-radius:0"><div class="conv-list" id="cvList">${convListHtml()}</div><div class="conv-view" id="cvView"></div></div></div>
      <p class="mut" style="font-size:13px;margin-top:10px">Las conversaciones del chat de la web aparecen aquí en directo. Puedes intervenir en cualquier momento.</p></div>
    </div>`;
  },
  after(el){
    $('#iaName',el).onchange=e=>{DB.ia.nombre=e.target.value.trim()||'Lía';save();toast('Nombre guardado: '+DB.ia.nombre);};
    $('#iaTono',el).onclick=e=>{const b=e.target.closest('button');if(!b)return;DB.ia.tono=b.dataset.v;save();$$('#iaTono button').forEach(x=>x.classList.toggle('on',x===b));toast('Tono: '+b.textContent);};
    el.addEventListener('change',e=>{const i=e.target.closest('[data-sk]');if(!i)return;DB.ia.skills[i.dataset.sk]=i.checked;save();toast((i.checked?'Activado: ':'Desactivado: ')+i.closest('.skill').querySelector('b').textContent);});
    $('#cvList',el).onclick=e=>{const c=e.target.closest('[data-cv]');if(c){BO.cv=+c.dataset.cv;$$('.conv').forEach(x=>x.classList.toggle('on',x===c));drawConv();}};
    BO.cv=BO.cv&&DB.convs.find(c=>c.id===BO.cv)?BO.cv:DB.convs[0]?.id;$$('.conv').forEach(x=>x.classList.toggle('on',+x.dataset.cv===BO.cv));drawConv();
  }
};
function convListHtml(){const ch={web:'🌐 Web',ig:'◎ Instagram',wa:'💬 WhatsApp'};return DB.convs.map(c=>`<div class="conv ${c.nuevo?'new':''} ${c.id===BO.cv?'on':''}" data-cv="${c.id}"><b>${esc(c.nom)}<small>${hace(c.at)}</small></b><p>${esc(c.msgs.at(-1)?.[1]||'…')}</p><span class="src ${c.estado==='cita'?'src-tel':c.estado==='humano'?'src-portal':'src-ia'}">${c.estado==='cita'?'Cita cerrada':c.estado==='humano'?'Con una persona':'Atiende la IA'}</span> <small class="mut" style="font-size:11px">${ch[c.canal]||c.canal}</small></div>`).join('');}
function drawConv(){const v=$('#cvView');if(!v)return;const c=DB.convs.find(x=>x.id===BO.cv);if(!c){v.innerHTML='<p class="mut" style="padding:20px">Sin conversaciones</p>';return;}
  v.innerHTML=`<div class="conv-top"><b>${esc(c.nom)}</b><span class="mut" style="font-size:13px">· ${esc(c.res)}</span><button class="btn btn-dark btn-xs" style="margin-left:auto" id="cvTake">🙋 Intervenir</button></div>
  <div class="conv-body" id="cvBody">${c.msgs.map(m=>`<div class="msg ${m[0]==='u'?'':'me'}" style="${m[0]==='u'?'':'align-self:flex-end'}${m[0]==='h'?';background:#2a2f3a':''}">${m[0]==='h'?'<small style="opacity:.7">Marta · </small>':''}${esc(m[1])}</div>`).join('')}</div>
  <form class="chat-in" id="cvForm" hidden><input placeholder="Escribe como Marta…"><button class="btn btn-acc btn-sm">Enviar</button></form>`;
  const b=$('#cvBody');b.scrollTop=b.scrollHeight;
  $('#cvTake').onclick=()=>{$('#cvForm').hidden=false;$('#cvForm input').focus();c.estado='humano';c.res='Intervenida por Marta';save();$('#cvList').innerHTML=convListHtml();};
  $('#cvForm').onsubmit=e=>{e.preventDefault();const i=e.target.querySelector('input');const t=i.value.trim();if(!t)return;c.msgs.push(['h',t]);c.at=Date.now();save();i.value='';drawConv();$('#cvForm').hidden=false;};
  if(c.nuevo){setTimeout(()=>{delete c.nuevo;save();badges();},3000);}
}
Bus.on('ia:update',id=>{badges();if(BO.view!=='ia'||!document.body.classList.contains('mode-bo'))return;$('#cvList').innerHTML=convListHtml();if(id===BO.cv)drawConv();});
ACT['try-ia']=()=>{setMode('web');setTimeout(()=>IA.open(),300);};
ACT['soon-doc']=()=>toast('Arrastra un PDF o Word: la IA lo aprende en segundos (en la versión real)');

/* =====================================================================
   RESEÑAS
   ===================================================================== */
function rvReply(r){const f=r.nom.split(' ')[0];if(r.st<=2)return `Hola ${f}, lamentamos de verdad la espera: no es lo que queremos que viva nadie que viene con cita. Ya hemos cambiado cómo preparamos las visitas para que no se repita. Nos encantaría compensarte: escríbenos al 600 000 000 y lo hablamos personalmente. Gracias por contárnoslo. — Marta, gerente de ${BRAND.nombre}`;
  if(r.st===3||r.st===4)return `¡Gracias, ${f}! Nos alegra que el trato y el coche estuvieran a la altura. Tomamos nota del retraso en la entrega para mejorarlo. ¡Disfruta del coche y aquí nos tienes!`;
  return `¡Muchísimas gracias, ${f}! Nos hace mucha ilusión leer esto. Disfruta del coche y aquí nos tienes para lo que necesites. 🚗`;}
BO.views.resenas={
  html(){const pend=DB.resenas.filter(r=>!r.resp);
    return `<div class="bo-h"><div><h1>Reseñas</h1><p>Todas tus reseñas de Google en un sitio. La IA propone la respuesta y tú la publicas.</p></div></div>
    <div class="bo-grid g12"><div><div class="card"><div class="bigstar"><b>4,9</b><div class="dist">${[[5,86],[4,9],[3,2],[2,2],[1,1]].map(d=>`<div>${d[0]} ★<div class="meter"><i data-w="${d[1]}"></i></div>${d[1]} %</div>`).join('')}</div></div><p class="mut" style="font-size:13px;margin:14px 0 0">312 reseñas en Google · <b style="color:var(--ok)">+28 este mes</b></p></div>
      <div class="card" style="margin-top:18px"><h3>Pedir reseñas en automático</h3><div class="skill"><i>💬</i><div><b>WhatsApp 7 días después de la entrega</b><small>A todos los clientes, 7 días después de la entrega</small></div><label class="sw"><input type="checkbox" checked id="rvAuto"><span></span></label></div>
        <div class="wa" style="margin-top:12px"><div class="wa-msg">Hola Natalia 👋 ¿Qué tal con tu BMW X5? Si estás contenta, nos ayudaría muchísimo que nos dejaras una reseña: <u>tu enlace de Google</u> ⭐ ¡Gracias!<small>automático</small></div></div></div></div>
      <div class="card"><h3>Reseñas recientes <small>${pend.length} sin responder</small></h3><div id="rvList">${DB.resenas.map(rvHtml).join('')}</div></div></div>`;},
  after(el){setTimeout(()=>$$('.meter i',el).forEach(m=>m.style.width=m.dataset.w+'%'),100);
    $('#rvAuto',el).onchange=e=>toast(e.target.checked?'Petición automática activada':'Petición automática desactivada');
    $('#rvList',el).onclick=async e=>{const b=e.target.closest('[data-rv]');if(!b)return;const r=DB.resenas.find(x=>x.id==b.dataset.rv);const box=b.closest('.rv');
      if(b.dataset.a==='sug'){box.querySelector('.ans').hidden=false;b.remove();await typewrite(box.querySelector('textarea'),rvReply(r),9);}
      else if(b.dataset.a==='pub'){const t=box.querySelector('textarea').value.trim();if(!t)return;r.resp=t;save();$('#rvList').innerHTML=DB.resenas.map(rvHtml).join('');badges();toast('✅ Respuesta publicada en Google');}};}
};
function rvHtml(r){return `<div class="rv ${r.st<=2&&!r.resp?'bad':''}"><div class="rv-h">${av(['Javier','Lucía','Dani','Ana','Marta'][r.id%5])}<b>${esc(r.nom)}</b><span class="stars">${'★'.repeat(r.st)}<span style="opacity:.25">${'★'.repeat(5-r.st)}</span></span><small class="mut">${hace(r.t)}</small>${r.st<=2&&!r.resp?'<span class="timer t-red" style="margin-left:auto">Responde hoy</span>':''}</div><p>${esc(r.txt)}</p>
  ${r.resp?`<div class="ans"><small class="mut">Tu respuesta</small><p style="margin:4px 0 0">${esc(r.resp)}</p></div>`:`<button class="btn btn-dark btn-xs" data-rv="${r.id}" data-a="sug">✦ Respuesta con IA</button><div class="ans" hidden><textarea></textarea><div class="row"><button class="btn btn-acc btn-xs" data-rv="${r.id}" data-a="pub">Publicar en Google</button></div></div>`}</div>`;}

/* =====================================================================
   TASACIONES
   ===================================================================== */
const TST={new:['Nueva','ts-new'],rev:['En revisión','ts-rev'],off:['Oferta enviada','ts-off'],ok:['Aceptada','ts-ok']};
BO.views.tasaciones={
  html(){return `<div class="bo-h"><div><h1>Tasaciones</h1><p>Las que llegan de la web y del chat, con el precio que calculó la IA. Tú decides la oferta.</p></div></div>
    <div class="bo-grid g4">${Object.entries(TST).map(([k,v])=>`<div class="card kpi"><small>${v[0]}</small><b>${DB.tasaciones.filter(t=>t.st===k).length}</b></div>`).join('')}</div>
    <div class="card" style="margin-top:18px;padding:8px 8px 0"><div class="tbl-wrap"><table class="tbl"><tr><th>Cliente</th><th>Coche</th><th>Precio IA</th><th>Estado</th><th>Tasador</th><th>Entró</th><th></th></tr>
    ${DB.tasaciones.map(t=>`<tr class="${t.nuevo?'fi new':''}"><td><b>${esc(t.nom)}</b></td><td>${esc(t.coche)}</td><td>${eur(t.min)} – ${eur(t.max)}${t.oferta?`<br><small style="color:var(--acc2)">Oferta: ${eur(t.oferta)}</small>`:''}</td><td><span class="tas-st ${TST[t.st][1]}">${TST[t.st][0]}</span></td><td>${t.asig?av(t.asig):'<span class="mut">—</span>'}</td><td><small class="mut">${hace(t.at)}</small></td>
      <td>${t.st==='ok'?'<span class="mut">Cerrada</span>':t.st==='off'?`<button class="btn btn-ok btn-xs" data-ts="${t.id}" data-a="ok">Marcar aceptada</button>`:`<button class="btn btn-acc btn-xs" data-ts="${t.id}" data-a="off">Hacer oferta</button>`}</td></tr>`).join('')}</table></div></div>`;},
  after(el){clearNew(DB.tasaciones);el.querySelector('.tbl').onclick=e=>{const b=e.target.closest('[data-ts]');if(!b)return;const t=DB.tasaciones.find(x=>x.id==b.dataset.ts);
    if(b.dataset.a==='ok'){t.st='ok';save();boGo('tasaciones');toast('✅ Tasación aceptada. Se crea la cita para recoger el coche.');return;}
    const mid=Math.round((t.min+t.max)/2/100)*100;
    openModal(`<h2 style="font-size:28px">Oferta a ${esc(t.nom)}</h2><p class="mut">${esc(t.coche)} · la IA calculó ${eur(t.min)} – ${eur(t.max)}</p><div class="quiz-big" style="margin:20px 0 6px"><span id="ofV">${num(mid)}</span> €</div>
      <input type="range" id="ofR" min="${Math.round(t.min*.9/100)*100}" max="${t.max}" step="100" value="${mid}"><div class="val-legend" style="margin-top:6px"><span>${eur(t.min*.9)}</span><span>${eur(t.max)}</span></div>
      <div class="wa" style="margin-top:18px"><div class="wa-msg" id="ofMsg"></div></div><button class="btn btn-ok" style="width:100%;margin-top:14px" id="ofSend">💬 Enviar oferta por WhatsApp</button>`);fillAll($('#modal'));
    const upd=()=>{const v=+$('#ofR').value;$('#ofV').textContent=num(v);$('#ofMsg').innerHTML=`Hola ${esc(t.nom.split(' ')[0])}, soy Sergio, de ${BRAND.corto}. Hemos revisado tu ${esc(t.coche.split(' · ')[0])}: te ofrecemos <b>${eur(v)}</b>, válido 7 días. Si lo usas como entrada, te sumamos 300 € más. ¿Te reservo una hora para cerrarlo?<small>ahora</small>`;};
    $('#ofR').oninput=upd;upd();$('#ofSend').onclick=()=>{t.oferta=+$('#ofR').value;t.st='off';t.asig=t.asig||'Sergio';save();closeModal();boGo('tasaciones');toast('💬 Oferta enviada por WhatsApp');};};},
  live(){boGo('tasaciones');}
};

/* =====================================================================
   SIMULAR ACTIVIDAD EN DIRECTO
   ===================================================================== */
let simOn=false;
ACT['simulate']=async a=>{
  if(simOn)return;simOn=true;a.disabled=true;a.textContent='● Simulando…';
  const nombres=['Alicia Romero','Fernando Gil','Patricia Luna','Sergio Vega','Lorena Cruz','Hugo Martín'];
  const ev=[
    ()=>{const c=carById('tesla');DB.leads.unshift({id:nid(),nom:nombres[0],tel:'611 000 111',car:c.id,src:'ig',col:'nuevo',at:Date.now(),asig:null,score:2,msg:'Me interesa el Tesla. ¿Lo puedo ver el sábado?',nuevo:true});return {ico:'⚡',t:`${nombres[0]} escribe por Instagram por el ${c.nombre}`,n:'Nuevo cliente desde Instagram',go:'leads'};},
    ()=>{const d=openDays(3)[1];DB.citas.push({id:nid(),dia:d,h:'12:00',dur:60,tipo:'prueba',nom:nombres[1],car:'x5',asig:'Javier',conf:true,chk:[0,0,0,0],nuevo:true,src:'ia'});DB.convs.unshift({id:nid(),nom:nombres[1],canal:'wa',at:Date.now(),res:'Cita cerrada',estado:'cita',nuevo:true,msgs:[['u','¿Puedo probar el X5 esta semana?'],['a',`¡Claro! Te reservo el ${fmtDia(d)} a las 12:00 con Javier. ¿Te va bien?`],['u','Perfecto'],['a','¡Hecho! Te llega la confirmación por WhatsApp. 🚗']]});return {ico:'✦',t:`Lía cerró una prueba del BMW X5 con ${nombres[1]} por WhatsApp`,n:'Lía cerró una cita',go:'agenda'};},
    ()=>{DB.resenas.unshift({id:nid(),nom:nombres[2],st:5,t:Date.now(),txt:'Rapidísimos y muy honestos. Me ayudaron a elegir sin presionar. 100 % recomendable.',resp:null});return {ico:'★',t:`Nueva reseña de 5 ★ de ${nombres[2]}`,n:'Nueva reseña de 5 ★',go:'resenas'};},
    ()=>{DB.tasaciones.unshift({id:nid(),nom:nombres[3],coche:'Audi A3 Sportback 35 TFSI · 2019 · 67.000 km',min:17900,max:19800,st:'new',at:Date.now(),asig:null,nuevo:true});return {ico:'⇄',t:`${nombres[3]} pidió tasación de un Audi A3 desde la web`,n:'Nueva tasación',go:'tasaciones'};},
    ()=>{DB.chat.sala.push({a:'Sergio',t:Date.now(),m:'El AMG ya está listo para la prueba de las 13:00 ✅',nuevo:true});DB.chatUnread=(DB.chatUnread||0)+1;const c=DB.citas.find(x=>x.car==='amg'&&x.dia===dk(new Date()));if(c)c.chk=[1,1,1,c.chk[3]];return {ico:'☷',t:'Sergio: el AMG ya está listo para la prueba',n:null,go:'equipo'};},
    ()=>{const l=DB.leads.find(x=>x.col==='negociacion');if(l){l.col='vendido';(l.hist=l.hist||[]).push([Date.now(),'Vendido']);}return {ico:'€',t:l?`¡Vendido! ${carTxt(l.car)} a ${l.nom}`:'Nueva venta',n:'¡Nueva venta!',go:'leads'};}
  ];
  toast('▶ Simulando un rato de actividad real…');
  for(const f of ev){await sleep(2600);const r=f();DB.feed.unshift({ico:r.ico,t:r.t,at:Date.now(),nuevo:true});if(r.n)DB.notifs.unshift({t:r.n,s:r.t,at:Date.now(),go:r.go,nuevo:true});save();Bus.emit('bo:changed',{});
    if(document.body.classList.contains('mode-bo')&&BO.view!=='inicio')toast(r.ico+' '+r.t);}
  simOn=false;const b=$('[data-act=simulate]');if(b){b.disabled=false;b.textContent='▶ Simular actividad en directo';}
};

/* arranque de la trastienda */
badges();

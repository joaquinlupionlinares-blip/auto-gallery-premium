/* ============ DEMO-CAR · mensajes: WhatsApp y correo con los clientes, plantillas y recordatorios ============ */
'use strict';
const Mensajes=(()=>{
  const S={tab:'conv',cur:null,q:'',pane:false};
  const E=()=>DB.empresa;
  const real=()=>DB.msgCfg.modo==='real';
  const D=864e5,hoy=()=>dk(new Date()),man=()=>dk(addDays(new Date(),1));
  const TPL0=[
    {k:'cita',t:'Recordatorio de cita',x:'Hola {nombre}, te recordamos tu cita en {empresa} {fecha} a las {hora} ({motivo}). Si no puedes venir, contesta a este mensaje y la cambiamos. ¡Te esperamos!'},
    {k:'docs',t:'Falta documentación',x:'Hola {nombre}, para poner el {coche} a tu nombre nos falta: {faltan}. Puedes traerlo a la tienda o mandarnos una foto por aquí. ¡Gracias!'},
    {k:'itv',t:'ITV próxima',x:'Hola {nombre}, la ITV de tu {coche} ({matricula}) caduca el {fecha}. ¿Quieres que te la pasemos nosotros? Te lo devolvemos lavado.'},
    {k:'oferta',t:'Seguimiento de tasación',x:'Hola {nombre}, ¿has podido pensar en nuestra oferta de {importe} por tu {coche}? Te la mantenemos hasta el {fecha}.'},
    {k:'resena',t:'Pedir una reseña',x:'Hola {nombre}, ¿qué tal con tu {coche}? Si te hemos tratado bien, una reseña en Google nos ayuda muchísimo. ¡Gracias!'},
    {k:'listo',t:'Coche listo',x:'¡Hola {nombre}! Tu {coche} ya está listo, limpio y con el depósito lleno. ¿A qué hora te viene bien recogerlo?'},
    {k:'libre',t:'Mensaje libre',x:'Hola {nombre}, '}];
  const REPLY={cita:'¡Perfecto, allí estaré! 👍',docs:'Vale, esta tarde os mando la foto.',itv:'Sí, por favor. ¿El jueves por la mañana?',oferta:'Déjame pensarlo hasta el viernes y te digo.',resena:'¡Hecho! Muy contentos con el coche 😊',listo:'Genial, paso a las 18:00.'};
  /* ---------- datos ---------- */
  function ensure(){let ch=false;
    /* solo los clientes de ejemplo de la demo traen móvil; una cita nueva sin teléfono queda «sin contacto» */
    const TEL_SEED={'Hugo Ramos':'615 402 377','Beatriz León':'634 778 201','Jorge Martín':'627 913 450','Paula Ortiz':'648 205 119','Raúl Fernández':'691 337 802','Nuria Campos':'652 870 264','Tomás Gil':'603 559 718','Clara Pérez':'639 144 095'};
    DB.citas.forEach(c=>{if(c.telAuto){delete c.tel;delete c.telAuto;ch=true;}if(!c.tel&&c.id<200&&TEL_SEED[c.nom]){c.tel=TEL_SEED[c.nom];ch=true;}});
    DB.tasaciones.forEach(t=>{if(!t.tel&&t.id<800&&TEL_SEED[t.nom]){t.tel=TEL_SEED[t.nom];ch=true;}});
    if(!DB.plantillas){DB.plantillas=TPL0.map(t=>({...t}));ch=true;}
    if(!DB.msgCfg.auto){DB.msgCfg.auto={cita:true,docs:true,itv:true,oferta:false,resena:false};ch=true;}
    if(!DB.vehCli){DB.vehCli=[{nom:'Beatriz León',tel:'634 778 201',email:'beatriz.leon@correo.example',coche:'SEAT Ibiza 1.0 TSI',mat:'3317 KBD',itv:dk(addDays(new Date(),12)),ent:dk(addDays(new Date(),-340))},
      {nom:'Iván Pérez',tel:'646 120 993',email:'',coche:'Audi A4 Avant',mat:'9021 JWL',itv:dk(addDays(new Date(),27)),ent:dk(addDays(new Date(),-700))},
      {nom:'Marisa López',tel:'657 902 114',email:'marisa.lopez@correo.example',coche:'Toyota C-HR Hybrid',mat:'6604 LBR',itv:dk(addDays(new Date(),95)),ent:dk(addDays(new Date(),-20)),resena:1}];ch=true;}
    if(!DB.msgs){const now=Date.now(),M=6e4;
      DB.msgs=[
        {id:nid(),key:'venta:'+(DB.ventas[0]?.id||0),cli:{nom:'Natalia Sanz García',tel:'699 731 004',email:'natalia.sanz@correo.example'},noLeido:0,items:[
          {at:now-5*D,de:'yo',who:'Javier',canal:'mail',asunto:'Factura de tu BMW X5',txt:'Hola Natalia, te enviamos la factura de tu BMW X5. Cualquier duda, aquí estamos.',adj:{t:'Factura.pdf'},st:'leido'},
          {at:now-5*D+40*M,de:'cli',canal:'mail',txt:'¡Recibida, gracias! ¿El sábado a las 10 lo tenéis listo?'},
          {at:now-5*D+55*M,de:'yo',who:'Javier',canal:'wa',txt:'Sí, el sábado a las 10:00 lo tienes lavado y con el depósito lleno. 🚗',st:'leido'}]},
        {id:nid(),key:'venta:'+(DB.ventas[1]?.id||0),cli:{nom:'Óscar Molina Pérez',tel:'610 228 553',email:'oscar.molina@correo.example'},noLeido:1,items:[
          {at:now-1*D,de:'yo',who:'Lucía',canal:'wa',txt:'Hola Óscar, ya tenemos el contrato del Tesla preparado. ¿Cuándo te pasas a firmarlo?',st:'leido'},
          {at:now-3*60*M,de:'cli',canal:'wa',txt:'Mañana por la tarde. ¿Tengo que llevar algo?'}]},
        {id:nid(),key:'lead:5',cli:{nom:'Sofía Navarro',tel:'655 318 440',email:''},noLeido:0,items:[
          {at:now-20*60*M,de:'yo',who:'Javier',canal:'wa',txt:'Hola Sofía, te esperamos para probar el Macan. Te lo dejamos preparado.',st:'leido'}]}];ch=true;}
    if(ch)save();}
  ensure();
  const tpl=k=>DB.plantillas.find(t=>t.k===k)||TPL0.find(t=>t.k===k);
  const fill=(x,v)=>x.replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m);
  const thread=key=>DB.msgs.find(t=>t.key===key);
  function getThread(key,cli){let t=thread(key);if(!t){t={id:nid(),key,cli:{nom:cli.nom,tel:cli.tel||'',email:cli.email||''},noLeido:0,items:[]};DB.msgs.unshift(t);}else{if(cli?.tel&&!t.cli.tel)t.cli.tel=cli.tel;if(cli?.email&&!t.cli.email)t.cli.email=cli.email;}return t;}
  const unread=()=>DB.msgs.reduce((a,t)=>a+(t.noLeido||0),0);
  const telDe=nom=>DB.leads.find(l=>l.nom===nom)?.tel||DB.ventas.find(v=>v.comprador.nom===nom)?.comprador.tel||'';

  /* ---------- enviar ---------- */
  function puede(canal,cli){return canal==='wa'?!!Adm.tel(cli.tel):Adm.mailOk(cli.email);}
  function enviar(th,{canal,asunto,txt,adj,tipo,rec},{silent}={}){
    if(!txt.trim()){toast('Escribe el mensaje');return false;}
    if(!puede(canal,th.cli)){toast(canal==='wa'?'Este cliente no tiene un móvil válido':'Este cliente no tiene un correo válido');return false;}
    const it={at:Date.now(),de:'yo',who:Adm.who(),canal,asunto:canal==='mail'?(asunto||`Mensaje de ${E().razon}`):'',txt:txt.trim(),adj:adj||null,st:'enviado',tipo};
    if(real()){
      const url=canal==='wa'?`https://wa.me/${Adm.tel(th.cli.tel)}?text=${encodeURIComponent(it.txt)}`:`mailto:${encodeURIComponent(th.cli.email)}?subject=${encodeURIComponent(it.asunto)}&body=${encodeURIComponent(it.txt)}`;
      window.open(url,'_blank','noopener');
      openModal(`<span class="kicker">${canal==='wa'?'WhatsApp':'Correo'}</span><h2 style="font-size:26px">¿Lo has enviado?</h2><p class="mut">Se ha abierto ${canal==='wa'?'WhatsApp':'tu programa de correo'} con el mensaje escrito. ${adj?'Adjunta el PDF del documento antes de enviarlo. ':''}Cuando lo envíes, confírmalo aquí para que quede en el historial.</p>
        <div class="adm-foot"><button class="btn btn-ghost" data-act="modal-close">No, aún no</button><button class="btn btn-ok" id="msOk">Sí, enviado</button></div>`);
      $('#msOk').onclick=()=>{it.st='enviado';th.items.push(it);if(rec)DB.recs.push(rec);save();closeModal();toast('✓ Guardado en el historial');Bus.emit('bo:changed',{});};
      return true;}
    th.items.push(it);if(rec)DB.recs.push(rec);save();
    setTimeout(()=>{it.st='entregado';save();Bus.emit('msg:upd',{});},900);
    setTimeout(()=>{it.st='leido';save();Bus.emit('msg:upd',{});},2600);
    const r=REPLY[tipo];if(r&&!silent){setTimeout(()=>{th.items.push({at:Date.now(),de:'cli',canal,txt:r});th.noLeido=(th.noLeido||0)+1;
      if(tipo==='cita'&&rec){const c=DB.citas.find(x=>x.id==rec.split(':')[1]);if(c){c.conf=true;c.chk[3]=1;}}
      DB.notifs.unshift({t:`${th.cli.nom} ha contestado`,s:r.slice(0,60),at:Date.now(),go:'mensajes',nuevo:true});save();Bus.emit('bo:changed',{});
      if(!(S.cur===th.id&&BO.view==='mensajes'&&document.body.classList.contains('mode-bo')))toast(`💬 ${esc(th.cli.nom)}: «${esc(r)}»`,3600);},4800);}
    return true;}
  Bus.on('msg:upd',()=>{if(BO.view==='mensajes'&&S.tab==='conv'&&document.body.classList.contains('mode-bo')&&$('#modalBg').hidden&&!Adm.busy())pintaPane();});

  /* ---------- recordatorios: lo que toca enviar ---------- */
  function recordatorios(){const out=[];const sent=k=>DB.recs.includes(k);
    DB.citas.filter(c=>(c.dia===man()||(c.dia===hoy()&&c.h>hhmm(Date.now())))&&!c.conf).forEach(c=>{const k=`cita:${c.id}:${c.dia}`;if(sent(k))return;
      const tel=c.tel||telDe(c.nom);out.push({k,tipo:'cita',nom:c.nom,cli:{nom:c.nom,tel},key:`cita:${c.id}`,s:`${c.dia===hoy()?'Hoy':'Mañana'} ${c.h} · ${TIPOS[c.tipo][0]} · ${carTxt(c.car)}`,v:{nombre:c.nom.split(' ')[0],fecha:c.dia===hoy()?'hoy':'mañana',hora:c.h,motivo:TIPOS[c.tipo][0].toLowerCase()+' del '+carTxt(c.car),coche:carTxt(c.car)}});});
    DB.traspasos.filter(t=>t.st==='abierto'&&(!t.chk.dniA||!t.chk.dniR)).forEach(t=>{const v=DB.ventas.find(x=>x.id===t.venta);if(!v)return;const k=`docs:${t.id}:${hoy()}`;if(sent(k))return;
      out.push({k,tipo:'docs',nom:v.comprador.nom,cli:v.comprador,key:`venta:${v.id}`,s:`Cambio de nombre del ${carTxt(v.car)}: falta el DNI`,v:{nombre:v.comprador.nom.split(' ')[0],coche:carTxt(v.car),faltan:'una foto de tu DNI por las dos caras'}});});
    DB.vehCli.filter(c=>c.itv&&fromDk(c.itv)-Date.now()<45*D&&fromDk(c.itv)>Date.now()-D).forEach(c=>{const k=`itv:${c.mat}:${c.itv}`;if(sent(k))return;
      out.push({k,tipo:'itv',nom:c.nom,cli:c,key:`cli:${c.mat}`,s:`ITV del ${c.coche} (${c.mat}) el ${Adm.fdate(c.itv)}`,v:{nombre:c.nom.split(' ')[0],coche:c.coche,matricula:c.mat,fecha:Adm.fdate(c.itv)}});});
    DB.tasaciones.filter(t=>t.st==='off'&&Date.now()-t.at>12*36e5).forEach(t=>{const k=`oferta:${t.id}`;if(sent(k))return;const tel=t.tel||telDe(t.nom);
      out.push({k,tipo:'oferta',nom:t.nom,cli:{nom:t.nom,tel},key:`tas:${t.id}`,s:`Oferta de ${eur(t.oferta||t.max)} por su ${t.coche.split(' · ')[0]}, sin respuesta`,v:{nombre:t.nom.split(' ')[0],importe:eur(t.oferta||t.max),coche:t.coche.split(' · ')[0],fecha:Adm.fdate(dk(addDays(new Date(),7)))}});});
    DB.vehCli.filter(c=>c.ent&&Date.now()-fromDk(c.ent)<40*D&&Date.now()-fromDk(c.ent)>D*0).forEach(c=>{const k=`resena:${c.mat}`;if(sent(k)||c.resena===2)return;
      out.push({k,tipo:'resena',nom:c.nom,cli:c,key:`cli:${c.mat}`,s:`Recogió su ${c.coche} el ${Adm.fdate(c.ent)}`,v:{nombre:c.nom.split(' ')[0],coche:c.coche}});});
    out.forEach(r=>{r.ok=puede('wa',r.cli)||puede('mail',r.cli);});return out;}
  const TIPO_T={cita:['Citas de mañana','▦'],docs:['Papeles que faltan','🪪'],itv:['ITV que caducan','🔧'],oferta:['Tasaciones sin respuesta','⇄'],resena:['Pedir reseña','★']};
  function enviarRec(r,silent){const th=getThread(r.key,r.cli);const canal=puede('wa',th.cli)?'wa':'mail';return enviar(th,{canal,txt:fill(tpl(r.tipo).x,{empresa:E().razon,...r.v}),tipo:r.tipo,rec:r.k,asunto:tpl(r.tipo).t},{silent});}

  /* ---------- vistas ---------- */
  const chIco=c=>c==='wa'?'<span class="ms-ch wa">WhatsApp</span>':'<span class="ms-ch mail">Correo</span>';
  const tick=s=>s==='leido'?'<i class="ms-tk r">✓✓</i>':s==='entregado'?'<i class="ms-tk">✓✓</i>':'<i class="ms-tk">✓</i>';
  function lista(){const q=S.q.toLowerCase();const ts=DB.msgs.filter(t=>!q||t.cli.nom.toLowerCase().includes(q)).sort((a,b)=>(b.items.at(-1)?.at||0)-(a.items.at(-1)?.at||0));
    return `<div class="ms-search"><input id="msQ" placeholder="Buscar cliente…" value="${esc(S.q)}"></div>`+(ts.map(t=>{const l=t.items.at(-1);return `<button class="ms-th ${S.cur===t.id?'on':''}" data-th="${t.id}"><div class="avatar" style="background:#2a3140">${esc(t.cli.nom[0])}</div><div><b>${esc(t.cli.nom)}</b><small>${l?`${l.de==='yo'?'Tú: ':''}${esc(l.txt.slice(0,48))}`:'Sin mensajes'}</small></div><span class="ms-r"><small>${l?hace(l.at):''}</small>${t.noLeido?`<em>${t.noLeido}</em>`:''}</span></button>`;}).join('')||'<p class="mut" style="padding:14px">Sin conversaciones</p>');}
  function pane(){const t=DB.msgs.find(x=>x.id===S.cur);if(!t)return '<div class="ms-empty"><span>💬</span><p>Elige una conversación o empieza una nueva.</p></div>';
    const wa=puede('wa',t.cli),ml=puede('mail',t.cli);const def=S.canal&&((S.canal==='wa'&&wa)||(S.canal==='mail'&&ml))?S.canal:wa?'wa':'mail';S.canal=def;
    const docs=t.key.startsWith('venta:')||t.key.startsWith('compra:')?DB.docs.filter(d=>`${d.ref.k}:${d.ref.id}`===t.key&&d.st!=='anulado'):[];
    return `<header class="ms-ph"><button class="icon-btn ms-back" data-act="ms-back" aria-label="Volver">‹</button><div><b>${esc(t.cli.nom)}</b><small>${esc(t.cli.tel||'sin móvil')}${t.cli.email?' · '+esc(t.cli.email):''}</small></div></header>
      <div class="ms-msgs" id="msMsgs">${t.items.map(i=>`<div class="ms-m ${i.de==='yo'?'yo':'cli'}">${i.asunto?`<b class="ms-as">${esc(i.asunto)}</b>`:''}<p>${esc(i.txt)}</p>${i.adj?`<span class="ms-adj">📎 ${esc(i.adj.t)}</span>`:''}<small>${chIco(i.canal)} ${hace(i.at)}${i.de==='yo'?` · ${esc(i.who||'')} ${tick(i.st)}`:''}</small></div>`).join('')||'<p class="mut" style="text-align:center">Aún no hay mensajes.</p>'}</div>
      <form class="ms-comp" id="msComp"><div class="ms-row"><div class="seg seg-dark"><button type="button" data-ch="wa" class="${def==='wa'?'on':''}" ${wa?'':'disabled'}>WhatsApp</button><button type="button" data-ch="mail" class="${def==='mail'?'on':''}" ${ml?'':'disabled'}>Correo</button></div>
        <select id="msTpl"><option value="">Plantilla…</option>${DB.plantillas.map(p=>`<option value="${p.k}">${esc(p.t)}</option>`).join('')}</select>${docs.length?`<select id="msAdj"><option value="">Sin adjunto</option>${docs.map(d=>`<option value="${d.id}">📎 ${esc(Papeles.TIT[d.tipo])} ${esc(d.num)}</option>`).join('')}</select>`:''}</div>
        <input id="msAs" placeholder="Asunto" ${def==='mail'?'':'hidden'}><div class="ms-row"><textarea id="msTx" rows="2" placeholder="Escribe un mensaje…"></textarea><button class="btn btn-acc" aria-label="Enviar">➤</button></div>
        ${real()?'<small class="mut">Modo real: se abre WhatsApp o tu correo con el mensaje escrito.</small>':'<small class="mut">Modo demo: el envío y la respuesta del cliente son simulados.</small>'}</form>`;}
  function pintaPane(){const p=$('#msPane');if(!p)return;p.innerHTML=pane();const m=$('#msMsgs');if(m)m.scrollTop=m.scrollHeight;wirePane();const l=$("#msList");if(l){l.innerHTML=lista();wireList();}}
  function wirePane(){const t=DB.msgs.find(x=>x.id===S.cur);if(!t)return;if(t.noLeido){t.noLeido=0;save();badges();const e=$('[data-mt="conv"] em');if(e){const n=unread();if(n)e.textContent=n;else e.remove();}const th=$(`[data-th="${t.id}"] .ms-r em`);if(th)th.remove();}
    $$('[data-ch]').forEach(b=>b.onclick=()=>{S.canal=b.dataset.ch;$$('[data-ch]').forEach(x=>x.classList.toggle('on',x===b));$('#msAs').hidden=S.canal!=='mail';});
    $('#msTpl').onchange=e=>{const p=tpl(e.target.value);if(!p)return;const c=DB.ventas.find(v=>`venta:${v.id}`===t.key);
      $('#msTx').value=fill(p.x,{nombre:t.cli.nom.split(' ')[0],empresa:E().razon,coche:c?carTxt(c.car):'coche',matricula:c?DB.vehLegal[c.car]?.mat:'',fecha:'mañana',hora:'10:00',motivo:'tu cita',faltan:'tu DNI',importe:''});if(S.canal==='mail')$('#msAs').value=p.t;e.target.value='';$('#msTx').focus();};
    $('#msComp').onsubmit=e=>{e.preventDefault();const a=$('#msAdj')?.value;const d=a?Papeles.doc(+a):null;
      if(enviar(t,{canal:S.canal,asunto:$('#msAs').value,txt:$('#msTx').value,adj:d?{id:d.id,t:`${Papeles.TIT[d.tipo]} ${d.num}.pdf`}:null})&&!real()){$('#msTx').value='';pintaPane();}};}
  function wireList(){$$('[data-th]').forEach(b=>b.onclick=()=>{S.cur=+b.dataset.th;S.pane=true;$('.ms-wrap')?.classList.add('pane');pintaPane();});
    const q=$('#msQ');if(q)q.oninput=()=>{S.q=q.value;const l=$('#msList');const pos=q.selectionStart;l.innerHTML=lista();wireList();const nq=$('#msQ');nq.focus();nq.setSelectionRange(pos,pos);};}
  ACT['ms-back']=()=>{S.pane=false;$('.ms-wrap')?.classList.remove('pane');};
  function vistaRec(){const rs=recordatorios();const nOk=rs.filter(r=>r.ok).length;const grupos=Object.keys(TIPO_T).map(k=>[k,rs.filter(r=>r.tipo===k)]);const auto=DB.msgCfg.auto;
    return `<div class="adm-bar"><p class="mut" style="margin:0">${rs.length?`${rs.length} mensajes por enviar.`:'No hay recordatorios pendientes.'} Los marcados como automáticos salen solos cada día a las 10:00.</p>
      ${nOk>1&&Perm.can('masivo')?`<button class="btn btn-acc btn-sm" data-act="ms-todos" ${real()?'disabled title="En modo real se envían de uno en uno"':''}>Enviar todos (${nOk})</button>`:''}</div>
      ${grupos.map(([k,l])=>`<section class="ms-rg"><header><span>${TIPO_T[k][1]}</span><b>${TIPO_T[k][0]}</b><em>${l.length||''}</em><label class="ms-auto"><input type="checkbox" data-auto="${k}" ${auto[k]?'checked':''} ${Perm.can('ajustes')?'':'disabled'}> Automático</label></header>
        ${l.length?l.map(r=>{const ok=puede('wa',r.cli)||puede('mail',r.cli);return `<div class="ms-rr"><div><b>${esc(r.nom)}</b><small>${esc(r.s)}</small><p>«${esc(fill(tpl(r.tipo).x,{empresa:E().razon,...r.v}).slice(0,120))}…»</p></div>${ok?`<button class="btn btn-ok btn-xs" data-rec="${esc(r.k)}">${puede('wa',r.cli)?'💬 WhatsApp':'✉ Correo'}</button>`:'<span class="mut">Sin contacto</span>'}</div>`;}).join(''):'<p class="mut ms-none">Nada pendiente.</p>'}</section>`).join('')}`;}
  function vistaTpl(){return `<p class="mut">Usa {nombre}, {coche}, {matricula}, {fecha}, {hora}, {importe} y {empresa}: se rellenan solos al enviar.</p><div class="ms-tpls">${DB.plantillas.map((p,i)=>`<div class="card ms-tp"><input data-tt="${i}" value="${esc(p.t)}" ${Perm.can('ajustes')?'':'disabled'}><textarea data-tx="${i}" rows="3" ${Perm.can('ajustes')?'':'disabled'}>${esc(p.x)}</textarea></div>`).join('')}</div>${Perm.can('ajustes')?'':'<p class="mut">Solo la gerencia cambia las plantillas.</p>'}`;}
  BO.views.mensajes={
    html(){const nr=recordatorios().length;
      return `<div class="bo-h"><div><h1>Mensajes</h1><p>WhatsApp y correo con cada cliente en un solo sitio, con lo que se ha enviado y quién lo envió.</p></div><div class="acts"><span class="adm-pill ${real()?'ok':''}">${real()?'Modo real':'Modo demo'}</span><button class="btn btn-acc btn-sm" data-act="ms-nuevo">+ Nuevo mensaje</button></div></div>
        ${Adm.tabs([['conv','Conversaciones',unread()],['rec','Recordatorios',nr],['tpl','Plantillas']],S.tab,'data-mt')}
        ${S.tab==='conv'?`<div class="ms-wrap card ${S.pane&&S.cur?'pane':''}"><div class="ms-list" id="msList">${lista()}</div><div class="ms-pane" id="msPane">${pane()}</div></div>`:`<div class="card adm-card">${S.tab==='rec'?vistaRec():vistaTpl()}</div>`}`;},
    after(el){$$('[data-mt]',el).forEach(b=>b.onclick=()=>{S.tab=b.dataset.mt;boGo('mensajes');});
      if(S.tab==='conv'){wireList();wirePane();const m=$('#msMsgs');if(m)m.scrollTop=m.scrollHeight;}
      $$('[data-rec]',el).forEach(b=>b.onclick=()=>{const r=recordatorios().find(x=>x.k===b.dataset.rec);if(r&&enviarRec(r)&&!real()){toast(`💬 Enviado a ${esc(r.nom)}`);boGo('mensajes');}});
      $$('[data-auto]',el).forEach(i=>i.onchange=()=>{DB.msgCfg.auto[i.dataset.auto]=i.checked;save();toast(i.checked?'Se enviará solo cada día a las 10:00':'Ahora se envía a mano');});
      $$('[data-tt],[data-tx]',el).forEach(i=>i.onchange=()=>{const p=DB.plantillas[+(i.dataset.tt??i.dataset.tx)];if(i.dataset.tt!=null)p.t=i.value;else p.x=i.value;save();toast('✓ Plantilla guardada');});},
    live(el){if(Adm.busy()||!$('#modalBg').hidden)return;if(S.tab==='conv')pintaPane();else boGo('mensajes');}
  };
  ACT['ms-todos']=()=>{if(!Perm.need('masivo','enviar a muchos clientes a la vez'))return;if(real()){toast('En modo real se envían de uno en uno');return;}const rs=recordatorios().filter(r=>r.ok);let n=0;rs.forEach((r,i)=>{if(enviarRec(r,i>1))n++;});const sin=recordatorios().filter(r=>!r.ok).length;toast(`💬 ${n} mensajes enviados${sin?` · ${sin} sin móvil ni correo`:''}`);boGo('mensajes');};
  ACT['ms-nuevo']=()=>{const gente=[...DB.ventas.filter(v=>v.st!=='anulada').map(v=>({key:`venta:${v.id}`,cli:v.comprador,s:'Compra · '+carTxt(v.car)})),...DB.compras.map(c=>({key:`compra:${c.id}`,cli:c.vendedor,s:'Nos vende · '+c.veh.marca+' '+c.veh.modelo})),
      ...(Perm.can('leads')?DB.leads.map(l=>({key:`lead:${l.id}`,cli:{nom:l.nom,tel:l.tel,email:''},s:'Cliente · '+carTxt(l.car,l.carTxt)})):[]),...DB.vehCli.map(c=>({key:`cli:${c.mat}`,cli:c,s:'Ya es cliente · '+c.coche}))];
    openModal(`<h2 style="font-size:26px">Nuevo mensaje</h2><input class="inp" id="nmQ" placeholder="Busca por nombre…" style="width:100%;margin:12px 0"><div class="ms-pick" id="nmL"></div>`);
    const pin=q=>{$('#nmL').innerHTML=gente.filter(g=>g.cli.nom.toLowerCase().includes(q.toLowerCase())).slice(0,30).map((g,i)=>`<button data-i="${gente.indexOf(g)}"><b>${esc(g.cli.nom)}</b><small>${esc(g.s)}</small></button>`).join('')||'<p class="mut">Nadie con ese nombre</p>';};
    pin('');$('#nmQ').oninput=e=>pin(e.target.value);$('#nmL').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const g=gente[+b.dataset.i];const t=getThread(g.key,g.cli);save();closeModal();S.tab='conv';S.cur=t.id;S.pane=true;boGo('mensajes');};};
  /* ---------- usado desde otras pantallas ---------- */
  function compose({cli,key,canal='wa',asunto='',txt='',adj=null}){const th=getThread(key||`tel:${Adm.tel(cli.tel)||cli.nom}`,cli);save();
    const wa=puede('wa',th.cli),ml=puede('mail',th.cli);if(canal==='mail'&&!ml)canal='wa';if(canal==='wa'&&!wa)canal='mail';
    openModal(`<span class="kicker">Enviar a</span><h2 style="font-size:26px">${esc(th.cli.nom)}</h2><form id="cpF" class="adm-form">
      <div class="seg seg-dark" style="margin:10px 0"><button type="button" data-cc="wa" class="${canal==='wa'?'on':''}" ${wa?'':'disabled'}>WhatsApp</button><button type="button" data-cc="mail" class="${canal==='mail'?'on':''}" ${ml?'':'disabled'}>Correo</button></div>
      <input class="inp" id="cpAs" value="${esc(asunto)}" placeholder="Asunto" style="width:100%;margin-bottom:10px" ${canal==='mail'?'':'hidden'}><textarea id="cpTx" rows="5" style="width:100%">${esc(txt)}</textarea>${adj?`<p class="ms-adj">📎 ${esc(adj.t)}</p>`:''}
      <div class="adm-foot"><button type="button" class="btn btn-ghost" data-act="modal-close">Cancelar</button><button class="btn btn-ok">${real()?'Abrir y enviar':'Enviar'}</button></div></form>`);
    $$('[data-cc]').forEach(b=>b.onclick=()=>{canal=b.dataset.cc;$$('[data-cc]').forEach(x=>x.classList.toggle('on',x===b));$('#cpAs').hidden=canal!=='mail';});
    if(!wa&&!ml)$('#cpF').insertAdjacentHTML('afterbegin','<p class="adm-err">Este cliente no tiene ni móvil ni correo válidos.</p>');
    $('#cpF').onsubmit=e=>{e.preventDefault();const ok=enviar(th,{canal,asunto:$('#cpAs').value,txt:$('#cpTx').value,adj});if(ok&&!real()){closeModal();toast(`${canal==='wa'?'💬':'✉'} Enviado a ${esc(th.cli.nom)}`);Bus.emit('bo:changed',{});}};}
  function open(key,cli){const t=getThread(key,cli);save();S.tab='conv';S.cur=t.id;S.pane=true;if(Perm.can('mensajes'))boGo('mensajes');else compose({cli,key});}
  return {compose,open,unread,recordatorios,enviar,getThread};
})();
window.Mensajes=Mensajes;

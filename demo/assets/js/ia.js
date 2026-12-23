/* ============ DEMO-CAR · agente de IA del chat (Lía) ============ */
'use strict';
const IA=(()=>{
  const body=$('#chatBody'),quick=$('#chatQuick');
  let conv=null,flow=null,ctxCar=null,busy=false;
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  const CAR_KEYS=[['macan',/macan|porsche/],['x5',/\bx5\b|7 plazas|siete plazas/],['amg',/amg|mercedes|c ?43/],['tesla',/tesla|model ?3/],['mini',/\bmini\b|cooper/],['gti',/golf|gti/],['330e',/330|serie 3|enchufable/],['xc40',/volvo|xc40|xc 40/]];
  const nombre=()=>DB.ia.nombre||'Lía';
  function ensureConv(){if(conv)return conv;conv={id:nid(),nom:'Visitante web',canal:'web',at:Date.now(),res:'En curso',estado:'ia',msgs:[],nuevo:true};DB.convs.unshift(conv);save();Bus.emit('ia:update',conv.id);return conv;}
  function log(who,text){ensureConv();conv.msgs.push([who,text.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()]);conv.at=Date.now();save();Bus.emit('ia:update',conv.id);}
  function add(html,who='a'){const d=document.createElement('div');d.className='msg'+(who==='u'?' me':who==='s'?' sys':'');d.innerHTML=html;body.appendChild(d);body.scrollTop=body.scrollHeight;return d;}
  function setQuick(arr=[]){quick.innerHTML=arr.map(q=>`<button data-q="${esc(q)}">${esc(q)}</button>`).join('');}
  async function say(html,q,delay){
    busy=true;const t=document.createElement('div');t.className='msg typing';t.innerHTML='<i></i><i></i><i></i>';body.appendChild(t);body.scrollTop=body.scrollHeight;
    await sleep(delay??clamp(400+html.length*6,650,1500));t.remove();add(html);log('a',html);setQuick(q);busy=false;
  }
  const carMini=c=>`<div class="mcar" data-car="${c.id}"><img src="${c.img}" alt=""><div><b>${esc(c.nombre)}</b><small>${c.ano} · ${num(c.km)} km · ${eur(c.precio)} · ${eur(c.cuota)}/mes</small></div></div>`;
  const shortName=c=>c.modelo.split(' ')[0]==='Model'?'Tesla '+c.modelo:c.modelo;

  function open(o={}){
    $('#chat').hidden=false;$('#chatFab').hidden=true;
    if(o.car&&o.car!==ctxCar){ctxCar=o.car;if(body.children.length){say(`Vamos con el <b>${esc(ctxCar.nombre)}</b>. ¿Qué quieres saber?`,['¿Qué cuota me sale?','Reservar una prueba','¿Tiene garantía?','Hablar con una persona']);setTimeout(()=>$('#chatInput').focus(),50);return;}}
    if(!body.children.length){
      add(`Ahora mismo · ${DB.ia.skills.noche||new Date().getHours()<21?'respondo al momento':'fuera de horario, pero respondo igual'}`,'s');
      const hi=ctxCar?`¡Hola! Soy ${nombre()}, la asistente de ${BRAND.corto} 👋 Veo que miras el <b>${esc(ctxCar.nombre)}</b>. ¿Qué quieres saber?`:`¡Hola! Soy ${nombre()}, la asistente de ${BRAND.corto} 👋 Te ayudo a elegir coche, calcular la cuota, tasar el tuyo o reservar una prueba. ¿Qué buscas?`;
      say(hi,ctxCar?['¿Qué cuota me sale?','Reservar una prueba','¿Tiene garantía?']:['SUV por menos de 600 €/mes','Tasar mi coche','Reservar una prueba','¿Tenéis eléctricos?'],500);
    }
    setTimeout(()=>$('#chatInput').focus(),50);
  }
  function close(){$('#chat').hidden=true;$('#chatFab').hidden=false;}
  $('#chatFab').onclick=()=>open();$('#chatClose').onclick=close;
  ACT['chat']=()=>open();
  quick.onclick=e=>{const b=e.target.closest('button');if(b&&!busy)send(b.dataset.q);};
  body.addEventListener('click',e=>{const m=e.target.closest('[data-car]');if(m){Ficha.open(m.dataset.car);}});
  $('#chatForm').onsubmit=e=>{e.preventDefault();const v=$('#chatInput').value.trim();if(!v||busy)return;$('#chatInput').value='';send(v);};

  function send(text){add(esc(text),'u');log('u',text);setQuick([]);respond(text);}

  /* ----- flujos guiados ----- */
  async function flowStep(t){
    const n=norm(t);
    if(/cancel|dejalo|olvida/.test(n)){flow=null;return say('Sin problema. ¿Te ayudo con otra cosa?',['Ver coches','Tasar mi coche']);}
    if(flow.type==='cita'){
      if(flow.step==='car'){const c=findCar(n);if(!c)return say('¿Cuál de estos?',CARS.map(shortName).slice(0,6));flow.car=c;flow.step='dia';return askDay();}
      if(flow.step==='dia'){const d=flow.days.find(k=>n.includes(String(fromDk(k).getDate()))||n.includes(DIAS[fromDk(k).getDay()])||(n.includes('manana')&&k===dk(addDays(new Date(),1)))||(n.includes('hoy')&&k===dk(new Date())));if(!d)return say('No te he entendido el día. Elige uno:',flow.days.slice(0,4).map(dayLabel));flow.dia=d;flow.step='hora';return askHour();}
      if(flow.step==='hora'){const m=t.match(/(\d{1,2})(?::(\d{2}))?/);const free=freeSlots(flow.dia);let h=null;if(m)h=free.find(s=>+s.split(':')[0]===+m[1]);if(!h&&/tarde/.test(n))h=free.find(s=>+s.split(':')[0]>=16);if(!h&&/manana/.test(n))h=free.find(s=>+s.split(':')[0]<14);
        if(!h)return say('Esa hora no la tengo libre. Estas sí:',free.slice(0,5));flow.h=h;flow.step='nom';return say('Perfecto. ¿A nombre de quién la reservo?');}
      if(flow.step==='nom'){if(t.trim().length<2)return say('¿Me dices tu nombre?');flow.nom=t.trim().replace(/^(soy|me llamo)\s+/i,'').replace(/^\w/,c=>c.toUpperCase());flow.step='tel';return say(`Encantada, ${esc(flow.nom.split(' ')[0])}. ¿A qué teléfono te mando la confirmación por WhatsApp?`);}
      if(flow.step==='tel'){const tel=t.replace(/\D/g,'');if(tel.length<9)return say('Necesito un teléfono de 9 cifras para confirmarte.');return bookIt(tel);}
    }
    if(flow.type==='tasa'){
      if(flow.step==='plate'){const p=t.toUpperCase().replace(/[^0-9A-Z]/g,'');if(p.length<5)return say('Escríbeme la matrícula, por ejemplo 1234 KLM.');const h=hash(p);flow.mod=TAS_MODELOS[h%TAS_MODELOS.length];flow.ano=2016+h%7;flow.step='km';
        return say(`Lo tengo: <b>${esc(flow.mod[0])}</b> de ${flow.ano}, ${flow.mod[1].toLowerCase()}. ¿Cuántos kilómetros tiene, más o menos?`);}
      if(flow.step==='km'){let k=+(t.replace(/\./g,'').match(/\d+/)||[0])[0];if(/mil|k\b/.test(n)&&k<1000)k*=1000;if(!k)return say('¿Cuántos km tiene? Por ejemplo, 85.000.');
        const age=new Date().getFullYear()-flow.ano;let v=Math.max(1500,flow.mod[3]*Math.pow(.86,age)-(k/1000)*38);const min=Math.round(v*.94/100)*100,max=Math.round(v*1.06/100)*100;
        DB.tasaciones.unshift({id:nid(),nom:'Chat web',coche:`${flow.mod[0]} · ${flow.ano} · ${num(k)} km`,min,max,st:'new',at:Date.now(),asig:null,nuevo:true});
        boEvent({feed:{ico:'⇄',t:`${nombre()} tasó un ${flow.mod[0]} en el chat: ${eur(min)}–${eur(max)}`},notif:{t:'Tasación desde el chat',s:`${flow.mod[0]} · ${eur(min)}–${eur(max)}`},go:'tasaciones',pop:false});
        conv.res='Tasación';const mod=flow.mod;flow={type:'tasa',step:'done'};
        return say(`Con ${num(k)} km, tu ${esc(mod[0])} vale entre <b>${eur(min)} y ${eur(max)}</b>. Si lo traes en 7 días, te respetamos el precio. ¿Te reservo una cita para cerrarlo en persona?`,['Sí, reservar cita','Usarlo como entrada','No, gracias']);}
      if(flow.step==='done'){if(/si|reserv|cita/.test(n)){flow=startCita(null,'tasacion');return askDay();}
        if(/entrada/.test(n)){flow=null;const c=CARS.find(x=>x.tipo==='SUV'&&x.ev)||CARS[0];return say(`Con tu coche como entrada, el <b>${esc(c.nombre)}</b> te quedaría en unos <b>${eur(cuota(c.precio,96,8000))}/mes</b>. Mira:${carMini(c)}`,['Reservar una prueba','Ver más coches']);}
        flow=null;return say('¡Perfecto! Si cambias de idea, aquí estoy. ¿Algo más?',['Ver coches','Horario']);}
    }
    if(flow.type==='humano'){const tel=t.replace(/\D/g,'');if(tel.length<9)return say('¿Me dejas un teléfono de 9 cifras?');
      const who=COMERCIALES.find(a=>DB.staffSt[a]==='sala')||'Javier';
      DB.leads.unshift({id:nid(),nom:'Cliente del chat',tel:t,car:ctxCar?.id||null,carTxt:ctxCar?null:'Consulta general',src:'ia',col:'nuevo',at:Date.now(),asig:who,score:2,msg:`Pide hablar con una persona. Resumen de ${nombre()}: ${resumen()}`,nuevo:true});
      DB.chat.sala.push({a:'Lía',t:Date.now(),m:`🙋 ${STAFF[who].n.split(' ')[0]}, te paso un cliente del chat que quiere hablar con una persona${ctxCar?' sobre el '+ctxCar.nombre:''}. Ya tienes el resumen en su ficha.`,bot:true});
      conv.estado='humano';conv.res='Pasada a '+who;
      boEvent({feed:{ico:'🙋',t:`${nombre()} pasó una conversación a ${who}`},notif:{t:`${nombre()} te pasa un cliente`,s:`Para ${STAFF[who].n} · chat web`},go:'leads'});
      flow=null;return say(`Hecho. ${esc(STAFF[who].n.split(' ')[0])} te llama en menos de 10 minutos. Le he pasado todo lo que hemos hablado para que no tengas que repetirlo. 😊`,['Ver coches']);}
  }
  function resumen(){return conv.msgs.filter(m=>m[0]==='u').map(m=>m[1]).slice(-4).join(' / ').slice(0,180);}
  function dayLabel(k){const d=fromDk(k);return (k===dk(new Date())?'Hoy':k===dk(addDays(new Date(),1))?'Mañana':DIAS[d.getDay()].replace(/^\w/,c=>c.toUpperCase()))+' '+d.getDate();}
  function freeSlots(k){return slotsFor(k).filter(h=>!(k===dk(new Date())&&+h.split(':')[0]<=new Date().getHours())&&!DB.citas.some(x=>x.dia===k&&x.h===h&&(!flow?.car||x.car===flow.car.id)));}
  function startCita(car,tipo='prueba'){return {type:'cita',tipo,car,step:car||tipo==='tasacion'?'dia':'car',days:openDays(7).filter(k=>freeSlots(k).length)};}
  function askDay(){return say(`¿Qué día te viene bien${flow.tipo==='tasacion'?' para la tasación':' para probar el '+esc(flow.car.nombre)}?`,flow.days.slice(0,4).map(dayLabel));}
  function askHour(){return say(`El ${dayLabel(flow.dia).toLowerCase()} tengo libre:`,freeSlots(flow.dia).slice(0,5));}
  function bookIt(tel){
    const f=flow;const asig=f.tipo==='tasacion'?'Sergio':COMERCIALES.map(a=>({a,n:DB.citas.filter(x=>x.dia===f.dia&&x.asig===a).length})).sort((x,y)=>x.n-y.n)[0].a;
    const car=f.car||{id:null,nombre:'coche del cliente'};
    DB.citas.push({id:nid(),dia:f.dia,h:f.h,dur:60,tipo:f.tipo,nom:f.nom,tel,car:car.id,asig,conf:true,chk:[0,0,0,0],nuevo:true,src:'ia'});
    DB.leads.unshift({id:nid(),nom:f.nom,tel,car:car.id,carTxt:car.id?null:'Tasación en persona',src:'ia',col:'cita',at:Date.now(),asig,score:3,msg:`Cita cerrada por ${nombre()} (chat): ${f.tipo==='tasacion'?'tasación':'prueba'}, ${fmtDia(f.dia)} a las ${f.h}.`,nuevo:true});
    if(f.tipo!=='tasacion')DB.tareas.unshift({id:nid(),t:`Preparar el ${car.nombre} para ${f.nom} (${fmtDia(f.dia).split(' de ')[0]} ${f.h})`,a:'Sergio',due:fmtDia(f.dia).split(' ')[0]+' '+f.h,done:false,nuevo:true});
    DB.chat.sala.push({a:'Lía',t:Date.now(),m:`✦ He cerrado una cita por el chat: ${f.nom}, ${f.tipo==='tasacion'?'tasación':'prueba del '+car.nombre}, ${fmtDia(f.dia)} a las ${f.h}. Para ${asig}.`,bot:true});
    conv.nom=f.nom;conv.estado='cita';conv.res='Cita cerrada';
    boEvent({feed:{ico:'✦',t:`${nombre()} cerró una cita con ${f.nom} (${f.tipo==='tasacion'?'tasación':car.nombre})`},notif:{t:`${nombre()} cerró una cita`,s:`${f.nom} · ${fmtDia(f.dia)} ${f.h}`},go:'agenda'});
    flow=null;
    return say(`¡Listo, ${esc(f.nom.split(' ')[0])}! ✅ ${f.tipo==='tasacion'?'Tasación':'Prueba del <b>'+esc(car.nombre)+'</b>'} el <b>${esc(fmtDia(f.dia))} a las ${f.h}</b>. Te atiende ${esc(STAFF[asig].n.split(' ')[0])}. Te acabo de mandar la confirmación por WhatsApp y el día antes te recuerdo la cita.`,['¿Dónde estáis?','Ver más coches']);
  }
  function findCar(n){const k=CAR_KEYS.find(([,r])=>r.test(n));if(k)return carById(k[0]);return CARS.find(c=>n.includes(norm(c.modelo.split(' ')[0])));}

  /* ----- respuestas ----- */
  async function respond(t){
    const n=norm(t);
    if(flow)return flowStep(t);
    const c=findCar(n);if(c)ctxCar=c;
    const money=n.match(/(\d[\d.]*)\s*(?:€|eur|euros)?/);let amount=money?+money[1].replace(/\./g,''):null;
    if(/persona|humano|comercial|llamad|llamame|hablar con/.test(n)){flow={type:'humano'};return say('Claro. ¿A qué teléfono te llama alguien del equipo?');}
    if(/(prueba|probar|cita|reserv|ir a ver|visita|quedar)/.test(n)&&!/tasa/.test(n)){flow=startCita(ctxCar,'prueba');return flow.car?askDay():say('¡Genial! ¿Qué coche quieres probar?',CARS.map(shortName).slice(0,6));}
    if(/tasa|vender mi|cuanto me dais|cuanto vale mi|mi coche/.test(n)){flow={type:'tasa',step:'plate'};return say('Te lo tasamos ahora mismo. ¿Cuál es la matrícula?');}
    if(/horario|abris|abierto|cierra|sabado|domingo|hora abr/.test(n))return say('Abrimos de lunes a viernes de 9:30 a 14:00 y de 16:30 a 20:30, y los sábados de 10:00 a 14:00. Yo respondo 24 horas. ¿Te reservo una hora para que el coche te espere preparado?',['Reservar una prueba','¿Dónde estáis?']);
    if(/donde|direccion|ubicacion|llegar|aparcar/.test(n))return say('Estamos a 2 minutos de la salida 14, con aparcamiento para clientes. Si vienes con cita, te esperamos en la puerta con el coche. 📍',['Reservar una prueba','Horario']);
    if(/garantia/.test(n))return say(`Todos tienen <b>12 meses de garantía</b>, ampliable a 24 o 36, válida en talleres de toda España. Además tienes 14 días para devolverlo si no te convence.`,['¿Qué cuota me sale?','Reservar una prueba']);
    if(/entrega|domicilio|casa|envio|llevais/.test(n))return say('Te lo llevamos a casa sin coste en toda la provincia. Firmamos allí mismo y te explicamos todo del coche. 🚚',['Ver coches','Reservar una prueba']);
    if(/electric|autonomia|cargar|cargador|enchuf/.test(n)){const l=CARS.filter(x=>x.ev||x.phev);return say(`Tenemos ${l.length} con etiqueta 0:${l.map(carMini).join('')}<br>¿Tienes plaza de garaje para cargar en casa? Con la tarifa nocturna, 100 km te salen por unos 2 €.`,['Sí, tengo garaje','¿Cuál tiene más autonomía?','Reservar una prueba']);}
    if(/mas autonomia/.test(n)){const tz=carById('tesla');return say(`El que más: el <b>Tesla Model 3 Gran Autonomía</b>, con ${tz.autonomia} km homologados (unos 480 reales en autovía).${carMini(tz)}`,['Reservar una prueba','¿Qué cuota me sale?']);}
    if(/tengo garaje/.test(n))return say('¡Perfecto! Entonces un eléctrico te sale muy a cuenta. Si quieres, en la ficha de cada coche puedes comprobar si cabe en tu plaza con las medidas exactas. 😉',['Ver eléctricos','Reservar una prueba']);
    if(/suv|familia|7 plazas|siete|espacio|maletero|ninos|grande/.test(n)||(/menos de|por debajo|hasta|maximo/.test(n)&&amount)){
      let l=/suv|familia|espacio|grande|ninos/.test(n)?CARS.filter(x=>x.tipo==='SUV'):CARS.slice();if(/7|siete/.test(n))l=l.filter(x=>x.plazas>=7);
      if(amount){l=amount<=1500?l.filter(x=>x.cuota<=amount):l.filter(x=>x.precio<=amount);}
      if(!l.length)return say(`Ahora mismo no tengo ninguno${amount?' por '+(amount<=1500?'menos de '+amount+' €/mes':'menos de '+eur(amount)):''}. ¿Quieres que te avise en cuanto entre uno? Suele ser cuestión de días.`,['Sí, avísame','Ver todos los coches']);
      return say(`Mira, te encajan estos ${l.length}:${l.slice(0,3).map(carMini).join('')}${l.length>3?`<br>Y ${l.length-3} más en el stock.`:''}`,['Reservar una prueba','¿Qué cuota me sale?','Comparar']);}
    if(/cuota|financ|al mes|mensual|plazos|entrada/.test(n)){const x=ctxCar;if(!x)return say('¿De qué coche quieres calcular la cuota?',CARS.map(shortName).slice(0,6));
      return say(`El <b>${esc(x.nombre)}</b> (${eur(x.precio)}) te sale en <b>${eur(cuota(x.precio,96,0))}/mes</b> a 96 meses sin entrada, o <b>${eur(cuota(x.precio,60,x.precio*.2))}/mes</b> a 60 meses con ${eur(x.precio*.2)} de entrada. TIN ${String(TIN).replace('.',',')} %. ¿Te hago un estudio sin compromiso?`,['Sí, quiero el estudio','Reservar una prueba','Tasar mi coche como entrada']);}
    if(/si, quiero el estudio|estudio/.test(n)){flow={type:'humano'};return say('¡Genial! ¿A qué teléfono te llamamos? El estudio sale en menos de 24 h.');}
    if(/avisame|avisa/.test(n))return say('Hecho: te aviso por WhatsApp en cuanto entre uno así, antes de publicarlo. 🔔',['Ver coches']);
    if(/compar/.test(n)){close();scrollToId('stock');toast('Marca «Comparar» en 2 o 3 coches');return;}
    if(/ver coches|ver todos|ver mas|stock|que coches|que teneis/.test(n)){return say(`Estos son los más vistos esta semana:${CARS.slice().sort((a,b)=>a.dest-b.dest).slice(0,3).map(carMini).join('')}`,['SUV por menos de 600 €/mes','¿Tenéis eléctricos?','Reservar una prueba']);}
    if(c){return say(`El <b>${esc(c.nombre)}</b>: ${c.ano}, ${num(c.km)} km, ${c.cv} CV, ${esc(c.comb.toLowerCase())}. ${eur(c.precio)} o desde ${eur(c.cuota)}/mes.${carMini(c)}${c.dias<15?'Acaba de llegar y ya tiene pruebas reservadas esta semana.':'Revisado en 150 puntos y con 12 meses de garantía.'}`,['Reservar una prueba','¿Qué cuota me sale?','Escuchar el motor']);}
    if(/escuchar|motor|sonido/.test(n)){const x=ctxCar||carById('macan');close();Ficha.open(x.id);setTimeout(()=>$('#fTabs [data-t=motor]')?.click(),300);return;}
    if(/^(hola|buenas|buenos|hey|ey)/.test(n))return say('¡Hola! 😊 ¿Buscas algún coche en concreto o te ayudo a elegir?',['SUV por menos de 600 €/mes','¿Tenéis eléctricos?','Tasar mi coche']);
    if(/gracias|genial|perfecto|ok\b|vale/.test(n))return say('¡A ti! Si necesitas algo más, aquí estoy. 🙌',['Ver coches','Reservar una prueba']);
    return say('Te ayudo con eso. Puedo enseñarte coches, calcular cuotas, tasar el tuyo o reservarte una prueba. Si prefieres, te pongo con una persona del equipo.',['Ver coches','Tasar mi coche','Reservar una prueba','Hablar con una persona']);
  }
  return {open,close};
})();

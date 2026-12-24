/* ============ DEMO-CAR · trastienda: qué coches gustan, quién los mira y qué ha hecho cada cliente en la web ============ */
'use strict';
const Interes=(()=>{
  /* cifras de cada coche (7 días): base de la demo + lo que pasa de verdad */
  function stats(id){const c=carById(id);
    const vistas=(c.alta?0:120+hash(c.id)%540+(c.tour?400:0))+actCount('vista',id,7);
    const likes=likesOf(id);
    const fotos=(c.alta?0:2+hash(c.id+'f')%9+(c.tour?6:0))+actCount('selfie',id,7)+actCount('foto',id,7);
    const pruebas=DB.citas.filter(x=>x.car===id&&x.tipo==='prueba').length;
    const leads=DB.leads.filter(l=>l.car===id).length;
    return {c,vistas,likes,fotos,pruebas,leads};}
  /* clientes con nombre que han mirado o marcado este coche */
  function people(id){const out=[];DB.leads.forEach(l=>{if(!l.vid)return;const a=DB.act.filter(x=>x.vid===l.vid&&x.car===id);if(a.length)out.push({l,a});});return out;}
  function idea(s){
    if(s.likes>140&&s.pruebas===0)return `Gusta mucho (${fmtK(s.likes)} ♥) pero nadie lo ha probado: escribe a quien le dio me gusta con una prueba sin compromiso.`;
    if(s.vistas>500&&s.likes<90)return 'Lo ven mucho pero no enamora: revisa el precio o las fotos.';
    if(s.fotos>12)return `Se lo ponen en su casa y lo comparten (${s.fotos} fotos con tu marca): úsalo en el próximo anuncio.`;
    if(s.leads>1)return 'Tiene clientes en marcha: que no se enfríen.';
    return 'Va normal. Sin acciones urgentes.';}
  const top=n=>CARS.map(c=>stats(c.id)).sort((a,b)=>b.likes-a.likes).slice(0,n);
  function rankHtml(n=5){return `<div class="in-rank">${top(n).map((s,i)=>`<button class="in-row" data-act="interes" data-id="${s.c.id}"><span class="in-pos">${i+1}</span><img src="${s.c.img}" alt=""><div class="in-t"><b>${esc(s.c.nombre)}</b><small>${esc(idea(s))}</small></div>
    <div class="in-n"><span title="Me gusta">♥ <b>${fmtK(s.likes)}</b></span><span title="Visitas 7 días">👁 ${fmtK(s.vistas)}</span><span title="Fotos con tu marca">📸 ${s.fotos}</span><span title="Pruebas">🔑 ${s.pruebas}</span></div></button>`).join('')}</div>`;}
  function totals(){const l=CARS.map(c=>stats(c.id));return {likes:l.reduce((a,s)=>a+s.likes,0),fotos:l.reduce((a,s)=>a+s.fotos,0),vistas:l.reduce((a,s)=>a+s.vistas,0)};}

  /* ventana de un coche: quién está interesado */
  ACT['interes']=a=>{const s=stats(a.dataset.id),P=people(s.c.id);const anon=Math.max(0,s.likes-P.filter(p=>p.a.some(x=>x.t==='like')).length);
    openDrawer(`<span class="kicker">Interés en la web · 7 días</span><h2 style="font-size:28px">${esc(s.c.nombre)}</h2>
      <div class="in-kpis"><div><b>${fmtK(s.vistas)}</b><small>visitas</small></div><div><b>${fmtK(s.likes)}</b><small>me gusta</small></div><div><b>${s.fotos}</b><small>fotos con tu marca</small></div><div><b>${s.pruebas}</b><small>pruebas</small></div></div>
      <div class="ai-brief" style="margin:14px 0"><div class="chat-av">L</div><div><b>Lía</b><p style="margin:4px 0 0">${esc(idea(s))}</p></div></div>
      <h3 style="font-size:16px;margin:18px 0 10px">Clientes con nombre</h3>
      ${P.length?P.map(({l,a})=>`<button class="in-person" data-lead="${l.id}">${av(l.asig||'Marta')}<div><b>${esc(l.nom)}</b><small>${a.slice(-4).reverse().map(x=>ACT_TXT[x.t][0]).join(' ')} · ${a.length} acciones · última ${hace(a[a.length-1].at)}</small></div><span>Ver →</span></button>`).join(''):'<p class="mut">Nadie con nombre todavía.</p>'}
      <p class="mut" style="font-size:13px;margin-top:10px">Y ${fmtK(anon)} personas anónimas le han dado me gusta. Las verás aquí en cuanto dejen su nombre en cualquier formulario.</p>
      ${P.some(p=>p.a.some(x=>x.t==='like'))?`<button class="btn btn-acc" style="width:100%;margin-top:14px" data-act="in-avisar" data-id="${s.c.id}">💬 Escribir a los que le dieron me gusta</button>`:''}`);};
  ACT['in-avisar']=a=>{const P=people(a.dataset.id).filter(p=>p.a.some(x=>x.t==='like'));const c=carById(a.dataset.id);
    P.forEach(p=>(p.l.hist=p.l.hist||[]).push([Date.now(),`WhatsApp: novedades del ${c.nombre}`]));save();closeDrawer();toast(`💬 Enviado a ${P.length} cliente${P.length>1?'s':''}: ${esc(P.map(p=>p.l.nom.split(' ')[0]).join(', '))}`,4000);};
  document.addEventListener('click',e=>{const b=e.target.closest('.in-person');if(b){closeDrawer();setTimeout(()=>openLead(+b.dataset.lead),250);}});

  /* ficha del cliente: lo que hizo en la web antes de escribir */
  const _open=openLead;
  openLead=function(id){_open(id);const l=DB.leads.find(x=>x.id===id);if(!l||!l.vid)return;
    const a=DB.act.filter(x=>x.vid===l.vid).slice(-8).reverse();if(!a.length)return;
    const h=[...$$('#drawerIn h3')].find(x=>x.textContent==='Historial');if(!h)return;
    h.insertAdjacentHTML('beforebegin',`<h3 style="margin:22px 0 10px;font-size:16px">Lo que hizo en la web</h3><div class="in-trail">${a.map(x=>{const t=ACT_TXT[x.t]||['•',x.t];const c=carById(x.car);
      return `<div><span>${t[0]}</span><p>${t[1]} ${esc(c?c.nombre:'')}${x.x?` <b>(${esc(x.x)})</b>`:''}</p><small>${hace(x.at)}</small></div>`;}).join('')}</div>
      <p class="mut" style="font-size:12.5px;margin:8px 0 0">Úsalo al llamar: ya sabes qué le gusta.</p>`);};

  /* panel de la jefa: ranking de lo que más gusta */
  const ini=BO.views.inicio,_h=ini.html;
  ini.html=function(){const t=totals();return _h.call(this).replace('<div class="bo-grid g4"',`<div class="card in-card" style="margin-top:18px"><div class="card-h"><h3>♥ Lo que más gusta en la web</h3><small class="mut">${fmtK(t.likes)} me gusta · ${t.fotos} fotos compartidas con tu marca esta semana</small></div>${rankHtml(5)}</div><div class="bo-grid g4"`);};
  return {stats,people,rankHtml,totals,idea};
})();
window.Interes=Interes;

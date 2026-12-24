/* ============ DEMO-CAR · «me gusta», visitas y lo que hace cada visitante en la web ============ */
'use strict';
/* cada navegador es un visitante anónimo hasta que deja sus datos; entonces su historial pasa a la ficha del cliente */
const VID=localStorage.getItem('democar-vid')||(()=>{const v='v'+Math.random().toString(36).slice(2,9);localStorage.setItem('democar-vid',v);return v;})();
const ACT_TXT={vista:['👁','Vio'],like:['♥','Le dio me gusta a'],motor:['🔊','Escuchó el motor del'],pintar:['🎨','Pintó el'],selfie:['🤳','Se hizo un selfie con el'],foto:['📸','Puso en su puerta el'],cambio:['⇄','Calculó su cambio por el']};

(function seedInteres(){
  if(DB.act)return;
  const now=Date.now(),M=60000,H=60*M,D=24*H;
  DB.likes={};DB.act=[];
  /* historiales de ejemplo de clientes que ya dejaron sus datos */
  const hist={
    5:[['vista','macan','',3*D],['like','macan','',3*D-5*M],['motor','macan','',3*D-4*M],['pintar','macan','Rojo carmín mate',2*D],['selfie','macan','Rojo carmín mate',2*D-M],['vista','macan','',D+H]],
    2:[['vista','xc40','',3*H],['vista','tesla','',2*H],['like','tesla','',2*H-M],['vista','tesla','',10*M]],
    1:[['vista','x5','',26*H],['like','x5','',26*H-M],['foto','x5','',25*H],['vista','x5','',40*M]],
    6:[['vista','gti','',4*D],['like','gti','',4*D-M],['motor','gti','',4*D-2*M],['vista','gti','',3*D]],
    3:[['vista','amg','',6*H],['motor','amg','',6*H-M],['like','amg','',5*H]]};
  for(const [id,arr] of Object.entries(hist)){const l=DB.leads.find(x=>x.id===+id);if(!l)continue;l.vid='v-demo'+id;
    arr.forEach(([t,car,x,ago])=>DB.act.push({vid:l.vid,t,car,x,at:now-ago}));}
  save();
})();

/* contadores: base de la demo + lo que pasa de verdad en este navegador */
const likeBase=c=>c.alta?0:22+hash(c.id+'l')%140+(c.tour?70:0)+(c.dest<=3?25:0);
function likesOf(id){const c=carById(id);return c?likeBase(c)+Math.max(0,DB.likes?.[id]||0):0;}
function actCount(t,car,days=7){const t0=Date.now()-days*864e5;return (DB.act||[]).filter(a=>a.t===t&&(!car||a.car===car)&&a.at>=t0).length;}
const fmtK=n=>n>=1000?(n/1000).toFixed(1).replace('.0','').replace('.',',')+' mil':String(n);
let _lastAct='';
function logAct(t,car,x=''){
  const k=t+car+x;if(k===_lastAct&&t!=='like')return;_lastAct=k;
  const last=DB.act[DB.act.length-1];
  if(t==='pintar'&&last&&last.vid===VID&&last.t==='pintar'&&last.car===car&&Date.now()-last.at<10*60000){last.x=x;last.at=Date.now();save();return;}  /* varios colores seguidos: se guarda el último */
  DB.act.push({vid:VID,t,car,x,at:Date.now()});if(DB.act.length>800)DB.act.splice(0,DB.act.length-800);save();
}
window.logAct=logAct;

/* cuando este visitante deja sus datos en cualquier formulario, su lead queda unido a su historial */
{const _save=save;save=function(){
  if(DB&&DB.leads&&document.body&&document.body.classList.contains('mode-web')){const t=Date.now();DB.leads.forEach(l=>{if(!l.vid&&t-l.at<8000)l.vid=VID;});}
  return _save();};}

/* aviso tras dar «me gusta»: invita a dejar el WhatsApp para enterarse si baja de precio */
let likedOnce=false;
function likePop(id){
  const c=carById(id);if(!c)return;let p=$('#likePop');
  if(!p){p=document.createElement('div');p.id='likePop';p.className='like-pop';document.body.appendChild(p);}
  const n=likesOf(id)-1;
  p.innerHTML=`<span class="lp-h">♥</span><div><b>Te gusta el ${esc(c.nombre)}</b><small>A ${fmtK(n)} personas más también.</small></div><button class="btn btn-acc btn-sm" data-act="like-alert" data-id="${c.id}">🔔 Avísame si baja</button><button class="lp-x" aria-label="Cerrar">✕</button>`;
  p.classList.add('on');clearTimeout(likePop._t);likePop._t=setTimeout(()=>p.classList.remove('on'),7000);
  p.querySelector('.lp-x').onclick=()=>p.classList.remove('on');
  boEvent({feed:{ico:'♥',t:`A un visitante le gusta el ${c.nombre} (ya van ${fmtK(likesOf(id))})`},pop:!likedOnce});likedOnce=true;
}
ACT['like-alert']=a=>{
  const c=carById(a.dataset.id);$('#likePop')?.classList.remove('on');
  openModal(`<span class="kicker">♥ Te gusta</span><h2 style="font-size:30px">${esc(c.nombre)}</h2>
    <p class="mut" style="margin:6px 0 16px">Te escribimos solo si baja de precio o si alguien va a reservarlo antes que tú.</p>
    <form id="laForm"><div class="field"><label>Tu nombre</label><input name="n" required autocomplete="given-name"></div>
    <div class="field"><label>Tu WhatsApp</label><input name="t" required inputmode="tel" autocomplete="tel"></div>
    <label class="la-ok"><input type="checkbox" name="ok" required> Acepto que me escriban por WhatsApp sobre este coche. Puedo darme de baja cuando quiera.</label>
    <button class="btn btn-acc" style="width:100%;margin-top:14px" data-id="${c.id}">Avisadme</button></form>`);
};
document.addEventListener('submit',e=>{
  if(e.target.id!=='laForm')return;e.preventDefault();const f=new FormData(e.target),id=e.target.querySelector('button').dataset.id,c=carById(id);
  DB.leads.unshift({id:nid(),nom:f.get('n'),tel:f.get('t'),car:id,src:'web',col:'nuevo',at:Date.now(),asig:null,score:2,msg:`Le ha dado ♥ al ${c.nombre} y quiere aviso si baja de precio o si alguien lo va a reservar.`,nuevo:true,vid:VID});
  save();closeModal();toast('🔔 Hecho. Te avisaremos por WhatsApp.');
  boEvent({feed:{ico:'🔔',t:`${f.get('n')} quiere aviso del ${c.nombre} (le dio me gusta)`},notif:{t:'Nuevo cliente desde un «me gusta»',s:`${f.get('n')} · ${c.nombre}`},go:'leads'});
});

/* Google: ficha de concesionario y de cada coche con datos estructurados (schema.org) */
(function seo(){
  const base=location.href.split('#')[0];
  const data={'@context':'https://schema.org','@type':'AutoDealer',name:BRAND.nombre,url:base,
    makesOffer:CARS.map(c=>({'@type':'Offer',price:c.precio,priceCurrency:'EUR',availability:'https://schema.org/InStock',url:base+'#coche='+c.id,
      itemOffered:{'@type':'Car',name:c.nombre,brand:{'@type':'Brand',name:c.marca},model:c.modelo,vehicleModelDate:String(c.ano),
        mileageFromOdometer:{'@type':'QuantitativeValue',value:c.km,unitCode:'KMT'},fuelType:c.comb,vehicleTransmission:c.cambio,image:new URL(c.img,base).href,
        interactionStatistic:{'@type':'InteractionCounter',interactionType:'https://schema.org/LikeAction',userInteractionCount:likesOf(c.id)}}}))};
  const s=document.createElement('script');s.type='application/ld+json';s.textContent=JSON.stringify(data).replace(/</g,'\\u003c');document.head.appendChild(s);
})();

/* ============ DEMO-CAR · showroom con el coche real (fotos del Macan S de stock) ============ */
'use strict';
const Showroom=(()=>{
  const stage=$('#srStage'),host=$('#srSpinHost');
  const ENVS={estudio:'radial-gradient(ellipse at 50% 70%,#3a3f4a 0%,#181b21 45%,#08090b 80%)',atardecer:'radial-gradient(ellipse at 35% 75%,#8a4520 0%,#2e1710 45%,#0b0706 85%)',noche:'radial-gradient(ellipse at 50% 72%,#16253f 0%,#070b14 50%,#020306 85%)'};
  const HOT=[
    {v:'04',x:488,y:350,t:'Faros LED con luz dinámica',d:'Giran con el volante y bajan solos las largas.'},
    {v:'04',x:650,y:540,t:'Llantas de 20 pulgadas',d:'Bicolor, con neumáticos al 78 % según la revisión.'},
    {v:'04',x:240,y:440,t:'Frontal Sport Design',d:'Tomas de aire más grandes para refrigerar los frenos.'},
    {v:'12',x:610,y:600,t:'Escape de cuatro salidas',d:'El sonido que oyes en «Escucha su motor».'},
    {v:'12',x:668,y:352,t:'Piloto trasero continuo',d:'Una sola tira LED de lado a lado.'},
    {v:'02',x:545,y:450,t:'Parrilla activa',d:'Se abre y se cierra para gastar menos.'},
    {v:'22',x:540,y:250,t:'Luneta tintada',d:'Cristales oscuros de serie detrás.'},
    {v:'09',x:255,y:285,t:'Retrovisores en negro',d:'Plegables, calefactables y con memoria.'}];
  const IN=[
    {x:36,y:31,pic:'14',t:'Cuadro de instrumentos',d:'Cuentarrevoluciones en el centro y pantallas a los lados.'},
    {x:57,y:25,pic:'11',t:'Sport Chrono',d:'Cronómetro y modos de conducción: Normal, Sport y Sport Plus.'},
    {x:64,y:37,pic:'05',t:'Pantalla con cámara 360°',d:'Aparca viendo el coche desde arriba.'},
    {x:70,y:52,pic:'19',t:'Cambio PDK',d:'Doble embrague, con los mandos de suspensión y escape.'},
    {x:93,y:64,pic:'21',t:'Asientos deportivos',d:'Calefactables, con reglaje eléctrico.'}];
  let sel={color:0,rim:0,env:'estudio'},spin=true,view=null,started=false;
  const PK=CarSpin.picker($('#srPaint'),{onChange(p){if(!$('#srInside').hidden)inside(false);view&&view.set({color:p.color,finish:p.finish});window.logAct&&logAct('pintar','macan',p.name);}});
  $('#srRims').innerHTML=CarSpin.RIMS.map((c,i)=>`<button style="background:${c[1]||c[2]}" data-r="${i}" class="${i?'':'on'}" title="${c[0]}" aria-label="Llantas ${c[0]}"></button>`).join('');
  stage.style.background=ENVS.estudio;stage.style.transition='background 1s';
  function start(){
    if(started)return;started=true;
    view=CarSpin.mount(host,{start:1,hot:HOT,
      onReady(){$('#srHint').style.opacity=1;setTimeout(()=>$('#srHint').style.opacity=0,4200);},
      onView(id,name){$('#srViewName').textContent=name;const grp={'02':'02','04':'04','09':'04','12':'22','22':'22','16':'22'}[id];if($('#srInside').hidden)$$('#srCam button').forEach(b=>b.classList.toggle('on',b.dataset.v===grp));},
      onDrag(){$('#srHint').style.opacity=0;}});
  }
  new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)start();}),{rootMargin:'400px'}).observe(stage);
  function inside(on){
    const box=$('#srInside');box.hidden=!on;host.style.visibility=on?'hidden':'';$('#srViewName').hidden=on;$('#srSpin').hidden=on;
    if(!on)return;let i=0;
    const draw=()=>{const p=IN[i];box.innerHTML=`<img class="sr-in-main" src="assets/fotos/macan-20.jpg" alt="Interior real del Macan S">${IN.map((h,k)=>`<button class="hs ${k===i?'on':''}" style="left:${h.x}%;top:${h.y}%" data-h="${k}">${k+1}</button>`).join('')}
      <div class="tour-card glass"><b>${i+1}. ${esc(p.t)}</b><p>${esc(p.d)}</p><img src="assets/fotos/macan-${p.pic}.jpg" alt=""></div>
      <div class="sr-in-thumbs">${['07','10','15','19','05'].map(n=>`<img src="assets/fotos/macan-${n}.jpg" data-big="${n}" alt="Interior">`).join('')}</div>`;};
    box.onclick=e=>{const h=e.target.closest('[data-h]');if(h){i=+h.dataset.h;draw();return;}const t=e.target.closest('[data-big]');if(t)openModal(`<img src="assets/fotos/macan-${t.dataset.big}.jpg" alt="" style="width:100%;border-radius:14px;margin-top:20px">`,{wide:true});};
    draw();
  }
  $('#srRims').onclick=e=>{const b=e.target.closest('button');if(!b)return;sel.rim=+b.dataset.r;$$('#srRims button').forEach(x=>x.classList.toggle('on',x===b));$('#srRimName').textContent=CarSpin.RIMS[sel.rim][0];
    if(!$('#srInside').hidden)inside(false);
    view&&view.set({rim:CarSpin.RIMS[sel.rim][1]});if(view&&!['04','09','12','16'].includes(view.view))view.go('04');};
  $('#srEnv').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('#srEnv button').forEach(x=>x.classList.toggle('on',x===b));sel.env=b.dataset.v;stage.style.background=ENVS[sel.env];view&&view.set({mode:sel.env});};
  $('#srCam').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('#srCam button').forEach(x=>x.classList.toggle('on',x===b));
    if(b.dataset.v==='dentro'){inside(true);return;}inside(false);view&&view.go(b.dataset.v);};
  $('#srSpin').onclick=()=>{spin=!spin;$('#srSpin').textContent=spin?'⏸ Girar':'▶ Girar';view&&view.set({auto:spin});};
  $('#srFs').onclick=()=>{document.fullscreenElement?document.exitFullscreen():stage.requestFullscreen?.();};
  $('#srShot').onclick=async()=>{
    if(!view)return;const bg={estudio:['#3a3f4a','#08090b'],atardecer:['#8a4520','#0b0706'],noche:['#16253f','#020306']}[sel.env];
    await ARDoor.qrCanvas();const c=view.snapshot(bg);ARDoor.brand(c.getContext('2d'),c.width,c.height,{name:PK.value.name,kicker:'ASÍ LO QUIERO'});logAct('foto','macan',PK.value.name);
    const a=document.createElement('a');a.href=c.toDataURL('image/jpeg',.9);a.download=`mi-macan-${typeof BRAND!=='undefined'?BRAND.id:'demo'}.jpg`;a.click();
    const f=document.createElement('div');f.className='sr-flash';stage.appendChild(f);setTimeout(()=>f.remove(),600);toast('📸 Foto guardada en tus descargas');
  };
  /* móvil: tira de acabados y colores encima del coche, para pintarlo sin perderlo de vista (va sincronizada con #srPaint) */
  const Q=document.createElement('div');Q.className='sr-quick';Q.id='srQuick';
  Q.innerHTML=`<div class="sq-fins">${CarSpin.FINISHES.map(([k,t])=>`<button data-qf="${k}">${t}</button>`).join('')}</div><div class="sq-sw">${CarSpin.COLORS.map((c,i)=>`<button data-qc="${i}" style="--c:${c[1]||c[2]}" aria-label="${c[0]}"></button>`).join('')}</div>`;
  $('#srStage').appendChild(Q);
  const qsync=()=>{const v=PK.value;$$('[data-qf]',Q).forEach(b=>b.classList.toggle('on',b.dataset.qf===v.finish));$$('[data-qc]',Q).forEach(b=>b.classList.toggle('on',+b.dataset.qc===v.idx));Q.className='sr-quick sq-'+v.finish;};
  ['pointerdown','mousedown','touchstart'].forEach(t=>Q.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
  Q.addEventListener('click',e=>{e.stopPropagation();const f=e.target.closest('[data-qf]'),c=e.target.closest('[data-qc]');if(f)$(`#srPaint [data-fin="${f.dataset.qf}"]`)?.click();if(c)$(`#srPaint [data-pc="${c.dataset.qc}"]`)?.click();qsync();});
  $('#srPaint').addEventListener('click',()=>setTimeout(qsync,0));qsync();
  return {HOT,PK,get view(){return view;}};
})();

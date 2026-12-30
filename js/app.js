/* ===== APLIKÁCIA: nastavenia, ovládanie a hlavná slučka ===== */
const MODULES={camp,tip,grab,duel}; // nový modul stačí pridať sem

// Jeden riadok nastavenia
const row=(label,html)=>`<label class="row"><span>${label}</span>${html}</label>`;
// Výber z možností
const opts=(k,list)=>`<select data-k="${k}">${list.map(([v,n])=>`<option value="${v}" ${v==cfg[k]?'selected':''}>${n}</option>`).join('')}</select>`;
// Posuvník s číslom
const range=(k,min,max)=>`<input type="range" data-k="${k}" min="${min}" max="${max}" value="${cfg[k]}"><output>${cfg[k]}</output>`;
// Prepínač
const toggle=k=>`<input type="checkbox" data-k="${k}" ${cfg[k]?'checked':''}>`;

// Zostaví spodný panel s nastaveniami
function buildSettings(){
  const game=MODULES[cfg.mode].settings.map(([k,min,max])=>row(t(k),Array.isArray(min)?opts(k,min.map(([v,n])=>[v,t(n)])):k==='harder'?toggle(k):range(k,min,max))).join('');
  const themes=['auto',...Object.keys(THEMES),'custom'].map(k=>[k,t(k)]);
  const pickers=PARTS.map((p,i)=>row(t('c_'+p),`<input type="color" data-c="${i}" value="${palette()[i]}">`)).join('');
  const scroll=$('settings').scrollTop;
  $('settings').innerHTML=`<div class="head"><b>${t('gear')}</b><button id="x" aria-label="${t('close')}">✕</button></div>`+game+row(t('speed'),opts('speed',[[.6,t('slow')],[1,t('normal')],[1.5,t('fast')]]))+
    row(t('size'),range('size',6,16))+row(t('theme'),opts('theme',themes))+
    `<details><summary class="row">${t('colors')}</summary>${pickers}</details>`+
    ['glow','trail','sound','vibrate','calm'].map(k=>row(t(k),toggle(k))).join('')+
    row(t('language'),opts('lang',Object.entries(LANG).map(([k,v])=>[k,v.self])))+
    `<button id="reset">${t('reset')}</button><button id="close">${t('close')}</button>`;
  $('close').onclick=$('x').onclick=()=>$('settings').hidden=true;
  $('settings').scrollTop=scroll; // po zmene ostane panel na rovnakom mieste
  // Obnoví predvolený vzhľad, rekordy ostávajú
  $('reset').onclick=()=>{Object.assign(cfg,{theme:'midnight',custom:null,size:9,glow:true,trail:false,calm:false});refresh()};
}

// Uloží, prefarbí a preloží aplikáciu
function refresh(){
  applyTheme();translatePage();buildSettings();say(t(cfg.mode+'_intro'));MODULES[cfg.mode].menu?.();put('arena',cfg);
}

// Číslo pri posuvníku sa mení už počas ťahania
$('settings').oninput=e=>{if(e.target.type==='range') e.target.nextElementSibling.textContent=e.target.value};
$('settings').onchange=e=>{
  const el=e.target,k=el.dataset.k;
  if(el.dataset.c!==undefined){ // zmena jednej farby vytvorí vlastnú tému
    const custom=[...palette()];custom[el.dataset.c]=el.value;
    cfg.custom=custom;cfg.theme='custom';
  }else if(el.type==='checkbox') cfg[k]=k==='harder'?+el.checked:el.checked;
  else cfg[k]=['theme','lang'].includes(k)?el.value:Number(el.value);
  if(cfg.theme==='custom'&&!cfg.custom) cfg.custom=[...THEMES.midnight];
  const open=el.dataset.c!==undefined;
  refresh();
  if(open) $('settings').querySelector('details').open=true; // paleta ostane rozbalená
};

// Prepnutie herného modulu
$('mode').onclick=e=>{
  const m=e.target.dataset.m;if(!m) return;
  cfg.mode=m;items=[];duel.result=null;$('answer').hidden=true;$('go').hidden=false;refresh();
};
$('gear').onclick=()=>$('settings').hidden=!$('settings').hidden;
$('go').onclick=()=>{lock(true);MODULES[cfg.mode].start()};
$('stop').onclick=()=>{end(t('ended'));MODULES[cfg.mode].menu?.()};
$('c').onpointerdown=e=>{
  const k=600/$('c').clientWidth; // prepočet z displeja na súradnice plátna
  if(running&&MODULES[cfg.mode].tap) MODULES[cfg.mode].tap(e.offsetX*k,e.offsetY*k);
};

// Ťahanie prstom (magnet v kampani)
$('c').onpointermove=e=>{
  const k=600/$('c').clientWidth, mod=MODULES[cfg.mode];
  if(running&&mod.drag) mod.drag(e.offsetX*k,e.offsetY*k);
};
// Ťuknutie mimo panela zatvorí nastavenia
document.addEventListener('pointerdown',e=>{
  if(!$('settings').hidden&&!e.target.closest('#settings,#gear')) $('settings').hidden=true;
});

// Hlavná slučka: pohyb, odrazy a kreslenie
function loop(time){
  const dt=Math.min((time-last)/1000,.05);last=time;
  g.globalAlpha=cfg.trail&&!cfg.calm?.25:1; // polopriehľadné prekrytie necháva stopu
  const mod=MODULES[cfg.mode], H=mod.h||600;
  if($('c').height!==H){$('c').height=H;$('c').classList.toggle('tall',H>600)} // duel má vyššie plátno
  g.fillStyle=colors.box;g.fillRect(0,0,600,H);g.globalAlpha=1;
  if(mod.step){mod.step(dt);requestAnimationFrame(loop);return} // modul s vlastnou logikou pohybu
  const r=cfg.size;
  for(const b of items){
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.x<r||b.x>600-r){b.vx*=-1;b.x=Math.max(r,Math.min(600-r,b.x))}
    if(b.y<r||b.y>600-r){b.vy*=-1;b.y=Math.max(r,Math.min(600-r,b.y))}
    draw(b);
  }
  if(running) MODULES[cfg.mode].update();
  requestAnimationFrame(loop);
}
refresh();requestAnimationFrame(loop);

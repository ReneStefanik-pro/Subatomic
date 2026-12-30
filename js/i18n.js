/* Prekladač: vracia text v zvolenom jazyku a doplní čísla namiesto {x} */
function t(key,vars={}){
  const text=(LANG[cfg.lang]||LANG.sk)[key]??LANG.sk[key]??key; // chýbajúci preklad sa berie zo slovenčiny
  return text.replace(/\{(\w+)\}/g,(_,k)=>vars[k]);
}

// Preloží pevné prvky stránky a zoznam modulov
function translatePage(){
  document.documentElement.lang=cfg.lang;document.title=t('title');
  for(const k of ['go','stop','gear']) $(k).textContent=t(k);
  $('mode').innerHTML=Object.keys(MODULES).map(k=>`<button data-m="${k}" class="${k===cfg.mode?'on':''}">${t(k+'_name')}</button>`).join('');
  $('h').textContent=t('title');
}

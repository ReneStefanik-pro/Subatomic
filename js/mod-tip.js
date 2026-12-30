/* ===== MODUL: tipovanie farieb ===== */
let real,guesses,streak=0;
const tip={
  settings:[['total',10,150],['time',1,30],['players',1,4],['decoys',0,30],['harder',0,1]],
  start(){
    // Dva náhodné rezy rozdelia celkový počet na tri farby
    const cut=[0,1].map(()=>Math.floor(Math.random()*(cfg.total+1))).sort((a,b)=>a-b);
    real=[cut[0],cut[1]-cut[0],cfg.total-cut[1]];
    items=[...make('w',real[0]),...make('r',real[1]),...make('y',real[2]),...make('u',cfg.decoys)];
    guesses=[];
  },
  update(){
    say(t('left',{s:Math.max(0,cfg.time-elapsed()).toFixed(1)}));
    if(elapsed()>=cfg.time){running=false;items=[];ask()}
  }
};
// Zobrazí políčka na tip pre ďalšieho hráča
function ask(){
  say(t('ask',{p:guesses.length+1,n:cfg.total}));
  $('answer').innerHTML=['white','redc','yellowc'].map(k=>t(k)).map(n=>`<label>${n} <input type="number" inputmode="numeric" min="0" value="0"></label>`).join('')+`<p id="sum">${t('sum')}: 0</p><button id="ok">${t('ok')}</button>`;
  $('answer').hidden=false;
  const inputs=[...$('answer').querySelectorAll('input')], values=()=>inputs.map(i=>Number(i.value));
  inputs.forEach(i=>i.oninput=()=>$('sum').textContent=t('sum')+': '+values().reduce((a,b)=>a+b));
  $('ok').onclick=()=>{
    const v=values();
    if(v.some(x=>x<0)||v[0]+v[1]+v[2]!==cfg.total) return say(t('badsum',{n:cfg.total}));
    guesses.push(v);
    guesses.length<cfg.players?ask():reveal();
  };
}
// Vyhodnotí tipy a zoradí guličky podľa farieb
function reveal(){
  const miss=guesses.map(v=>v.reduce((s,x,i)=>s+Math.abs(x-real[i]),0));
  let text=t('right',{a:real[0],b:real[1],c:real[2]})+'\n';
  if(cfg.players===1){
    const base=Math.max(0,100-miss[0]*3)+(miss[0]?0:50); // bonus za presný tip
    streak=base>=80?streak+1:0;
    text+=t('score',{b:Math.round(base*(1+Math.max(0,streak-1)*.5)),s:streak}); // séria násobí body
    if(base>=80&&cfg.harder&&cfg.time>1){cfg.time--;put('arena',cfg);buildSettings();text+='\n'+t('next',{s:cfg.time})}
  }else{
    const best=Math.min(...miss);
    text+=miss.map((m,i)=>t('miss',{p:i+1,m})+(m===best?' 🏆':'')).join('\n');
  }
  let k=0;
  items=['w','r','y'].flatMap((type,c)=>Array.from({length:real[c]},()=>({type,x:30+(k%15)*38.5,y:30+Math.floor(k++/15)*38.5,vx:0,vy:0})));
  say(text);$('answer').hidden=true;lock(false);
}

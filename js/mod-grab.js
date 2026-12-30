/* ===== MODUL: chytanie na čas ===== */
let caught,total,penalty;
const grab={
  settings:[['n',10,150],['red',0,20],['yellow',0,10],['bomb',0,5]],
  start(){
    items=[...make('w',cfg.n),...make('r',cfg.red),...make('y',cfg.yellow),...make('b',cfg.bomb)];
    caught=0;total=cfg.n;penalty=0;
  },
  update(){say(t('status',{c:caught,n:total,s:(elapsed()+penalty).toFixed(1)}))},
  tap(x,y){
    const d=b=>Math.hypot(b.x-x,b.y-y);
    const near=items.filter(b=>d(b)<cfg.size+22).sort((a,b)=>d(a)-d(b));
    const hit=near.find(b=>b.type==='w')||near[0]; // neutrón má prednosť pred prekážkou
    if(!hit) return;
    items.splice(items.indexOf(hit),1);
    fx(hit.type);
    if(hit.type==='w') caught++;
    if(hit.type==='r') penalty+=3;
    if(hit.type==='y'){items.push(...[1,2,3].map(()=>item('w',hit.x,hit.y)));total+=3}
    if(hit.type==='b') return end(t('boom'));
    if(!items.some(b=>b.type==='w')){
      const time=Number((elapsed()+penalty).toFixed(1));
      const key='arena:'+[cfg.n,cfg.red,cfg.yellow,cfg.bomb,cfg.speed,cfg.size].join('-'); // rekord pre každé nastavenie
      let best=0;try{best=Number(localStorage.getItem(key))||0}catch(e){}
      const record=!best||time<best;
      if(record) put(key,time);
      end(t('done',{s:time})+' '+(record?t('record'):t('best',{s:best})));
    }
  }
};
function end(text){items=[];$('answer').hidden=true;lock(false);say(text)}

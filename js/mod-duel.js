/* ===== MODUL: duel dvoch hráčov (verzia 1: oddelené polovice, verzia 2: spoločné ihrisko) ===== */
// Predvolené nastavenia duelu
for(const [k,v] of Object.entries({variant:1,bot:1,level:2,split:3,duelTime:30,balls:6})) cfg[k]??=v;
const TEAM=['r','u'], MID=500, MAX=100; // hráč 0 je hore, hráč 1 dole

const duel={
  h:1000, // vyššie ihrisko, aby mal každý hráč dosť miesta
  result:null,
  settings:[['variant',[[1,'v1'],[2,'v2']]],['bot',[[1,'vsbot'],[0,'vshuman']]],['level',[[1,'slow'],[2,'normal'],[3,'fast']]],
    ['split',2,5],['duelTime',5,60],['balls',3,15]],
  start(){
    this.result=null;this.think=1;this.empty=[0,0];
    items=[0,1].flatMap(p=>Array.from({length:cfg.balls},()=>this.ball(p)));
  },
  // Vytvorí guličku hráča v jeho polovici
  ball(p,x=40+Math.random()*520,y=(p?MID:0)+40+Math.random()*420){
    return {...item(TEAM[p],x,y),p,safe:.5}; // pol sekundy chránená pred zrážkou
  },
  count(p){return items.filter(b=>b.p===p).length},
  // Rozdelí guličku na zvolený počet, najviac po strop kvôli plynulosti
  divide(b){
    const n=Math.min(cfg.split,MAX-this.count(b.p)+1);
    items.splice(items.indexOf(b),1);
    for(let i=0;i<n;i++){
      const c=this.ball(b.p,b.x,b.y), a=i/n*Math.PI*2, v=Math.hypot(c.vx,c.vy);
      c.vx=Math.cos(a)*v;c.vy=Math.sin(a)*v; // rozletia sa do rôznych strán
      items.push(c);
    }
  },
  // Hráč p smie deliť len svoju farbu vo svojej polovici
  canSplit(b,p){return b.p===p&&(p?b.y>=MID:b.y<MID)},
  tap(x,y){
    const p=y<MID?0:1;
    if(cfg.bot&&p===0) return; // hornú polovicu ovláda mobil
    const d=b=>Math.hypot(b.x-x,b.y-y);
    const hit=items.filter(b=>this.canSplit(b,p)&&d(b)<cfg.size+28).sort((a,b)=>d(a)-d(b))[0];
    if(hit){this.divide(hit);fx('w')}
  },
  // Pohyb, odrazy a zrážky
  move(dt){
    const r=cfg.size;
    for(const b of items){
      b.safe-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
      // Vo verzii 1 je stredová čiara stenou
      const top=cfg.variant===1&&b.p?MID:0, bottom=cfg.variant===1&&!b.p?MID:1000;
      if(b.x<r||b.x>600-r){b.vx*=-1;b.x=Math.max(r,Math.min(600-r,b.x))}
      if(b.y<top+r||b.y>bottom-r){b.vy*=-1;b.y=Math.max(top+r,Math.min(bottom-r,b.y))}
    }
    const dead=new Set();
    for(let i=0;i<items.length;i++) for(let j=i+1;j<items.length;j++){
      const a=items[i],b=items[j];
      if(dead.has(a)||dead.has(b)||a.safe>0||b.safe>0) continue;
      if(cfg.variant===2&&a.p===b.p) continue; // vo verzii 2 ničia guličky len súperove
      if(Math.hypot(a.x-b.x,a.y-b.y)<r*2){dead.add(a);dead.add(b)}
    }
    items=items.filter(b=>!dead.has(b));
  },
  // Mobil v nastavenom tempe rozdelí náhodnú svoju guličku
  robot(dt){
    this.think-=dt;
    if(this.think>0) return;
    this.think=[1.4,.8,.45][cfg.level-1]*(.7+Math.random()*.6); // náhoda, aby nehral ako stroj
    const mine=items.filter(b=>this.canSplit(b,0));
    if(mine.length) this.divide(mine[Math.floor(Math.random()*mine.length)]);
  },
  step(dt){
    if(running){
      this.move(dt);
      if(cfg.bot) this.robot(dt);
      for(const p of [0,1]){ // hráč bez guličiek dostane po 2 s novú
        this.empty[p]=this.count(p)?0:this.empty[p]+dt;
        if(this.empty[p]>2) items.push(this.ball(p));
      }
    }
    g.strokeStyle=colors.accent;g.lineWidth=3;g.beginPath();g.moveTo(0,MID);g.lineTo(600,MID);g.stroke();
    items.forEach(draw);
    const left=Math.max(0,cfg.duelTime-elapsed());
    for(const p of [0,1]){
      g.save();g.translate(300,MID);
      if(!p) g.rotate(Math.PI); // horný hráč číta otočený text
      g.fillStyle=colors[TEAM[p]];g.textAlign='center';g.font='700 34px system-ui';
      if(running) g.fillText(`${this.count(p)}  |  ${Math.ceil(left)} s`,0,52);
      else if(this.result) g.fillText(this.result[p],0,120);
      g.restore();
    }
    if(running&&left<=0) this.finish();
  },
  finish(){
    const a=this.count(0),b=this.count(1);
    this.result=[0,1].map(p=>a===b?t('draw'):t((a>b)===(p===0)?'win':'lose'));
    end(`${cfg.bot?t('phone'):t('top')}: ${a} | ${cfg.bot?t('you'):t('bottom')}: ${b}`);
  },
  update(){say('')}
};

/* ===== MODUL: kampaň s úrovňami, hviezdami a kombami ===== */
let progress={};
try{progress=JSON.parse(localStorage.getItem('arenaCamp'))||{}}catch(e){}

const camp={
  settings:[],level:1,
  // Mapa úrovní: ďalšia sa odomkne po dokončení predošlej
  menu(){
    $('answer').innerHTML=LEVELS.map((_,i)=>{
      const n=i+1,open=n===1||progress[i];
      return `<button class="lvl${n===this.level?' sel':''}" data-l="${n}" ${open?'':'disabled'}>${open?n:'🔒'}<small>${'★'.repeat(progress[n]||0)||'·'}</small></button>`;
    }).join('');
    $('answer').hidden=false;
    $('answer').querySelectorAll('.lvl').forEach(el=>el.onclick=()=>{this.level=Number(el.dataset.l);this.menu()});
  },
  start(){
    const [n,red,bomb]=LEVELS[this.level-1];
    items=[...make('w',n),...make('r',red),...make('b',bomb)];
    Object.assign(this,{score:0,combo:0,lastHit:-9,penalty:0,slow:0,magnet:0,shield:false,boss:null,bossDone:false,next:3,warned:false});
    sparks=[];labels=[];
  },
  time(){return Math.max(0,elapsed()+this.penalty)},
  // Zoberie neutrón a počíta kombo
  collect(b){
    items.splice(items.indexOf(b),1);
    this.combo=elapsed()-this.lastHit<.9?this.combo+1:1;this.lastHit=elapsed();
    this.score+=100*this.combo;
    burst(b.x,b.y,colors.w);tone(440+Math.min(this.combo,12)*60);
    if(this.combo>1) label(b.x,b.y,'x'+this.combo);
  },
  tap(x,y){
    const d=b=>Math.hypot(b.x-x,b.y-y);
    const boss=this.boss;
    if(boss&&d(boss)<50){
      boss.lives--;boss.hit=.1;tone(200+boss.lives*80);burst(boss.x,boss.y,'#ff2d92');
      if(!boss.lives){this.boss=null;this.penalty-=5;this.score+=2000;label(x,y,'−5 s')}
    }else{
      const near=items.filter(b=>d(b)<cfg.size+24).sort((a,b)=>d(a)-d(b));
      const hit=near.find(b=>b.type!=='r'&&b.type!=='b')||near[0];
      if(!hit) return;
      if(hit.type==='w') this.collect(hit);
      else{
        items.splice(items.indexOf(hit),1);
        if(BONUSES[hit.type]) useBonus(this,hit);
        else if(hit.type==='r'){this.penalty+=3;this.combo=0;label(x,y,'+3 s');tone(150)}
        else if(this.shield){this.shield=false;label(x,y,'⛨')}
        else return this.finish(false);
      }
    }
    if(!items.some(b=>b.type==='w')) this.finish(true);
  },
  // S magnetom stačí po neutrónoch prejsť prstom
  drag(x,y){
    if(this.magnet<=0) return;
    items.filter(b=>b.type==='w'&&Math.hypot(b.x-x,b.y-y)<45).forEach(b=>this.collect(b));
    if(!items.some(b=>b.type==='w')) this.finish(true);
  },
  // Občas pridá jeden bonus, najprv ho ohlási
  spawnBonus(){
    const now=elapsed();
    if(!this.warned&&now>this.next-1&&this.level>1){this.warned=true;label(300,80,t('soon'))}
    if(now<this.next) return;
    this.next=now+6+Math.random()*4;this.warned=false;
    const list=Object.keys(BONUSES).filter(k=>BONUSES[k].from<=this.level);
    if(list.length&&!items.some(b=>BONUSES[b.type])) items.push({...item(list[Math.floor(Math.random()*list.length)]),stay:4});
  },
  update(){say(`${t('lvl')} ${this.level} | ${this.time().toFixed(1)} s | ${this.score}${this.shield?' ⛨':''}`)},
  step(dt){
    if(running){
      this.spawnBonus();
      if(!this.bossDone&&elapsed()>2){this.bossDone=true;this.boss=makeBoss(this.level)}
      this.magnet-=dt;
    }
    this.slow-=dt;
    const k=this.slow>0?.4:1, r=cfg.size;
    for(const b of this.boss?[...items,this.boss]:items){
      b.x+=b.vx*dt*k;b.y+=b.vy*dt*k;
      if(b.x<r||b.x>600-r){b.vx*=-1;b.x=Math.max(r,Math.min(600-r,b.x))}
      if(b.y<r||b.y>600-r){b.vy*=-1;b.y=Math.max(r,Math.min(600-r,b.y))}
    }
    items=items.filter(b=>b.stay===undefined||(b.stay-=dt)>0); // bonus po chvíli zmizne
    for(const b of items){
      const bonus=BONUSES[b.type];
      if(!bonus){draw(b);continue}
      g.fillStyle=bonus.color;g.beginPath();g.arc(b.x,b.y,18,0,7);g.fill();
      g.fillStyle='#fff';g.font='700 22px system-ui';g.textAlign='center';g.fillText(bonus.icon,b.x,b.y+8);
    }
    if(this.boss){
      this.boss.stay-=dt;this.boss.hit-=dt;drawBoss(this.boss);
      if(this.boss.stay<=0) this.boss=null;
    }
    drawEffects(dt);
  },
  // Vyhodnotí úroveň, uloží hviezdy a ukáže mapu
  finish(won){
    const time=this.time(),[,,,t3,t2]=LEVELS[this.level-1];
    let text=t('boom');
    if(won){
      const stars=time<=t3?3:time<=t2?2:1;
      progress[this.level]=Math.max(stars,progress[this.level]||0);put('arenaCamp',progress);
      text=`${'★'.repeat(stars)} ${time.toFixed(1)} s | ${this.score}`;
      if(stars<3) text+='\n'+t('missed',{s:(time-(stars===2?t3:t2)).toFixed(1),n:stars+1});
      if(this.level<LEVELS.length) this.level++;
    }
    this.boss=null;end(text);this.menu();
  }
};

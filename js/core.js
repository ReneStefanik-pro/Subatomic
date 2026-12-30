/* ===== JADRO: témy, nastavenia, guličky a efekty ===== */
const $=id=>document.getElementById(id), g=$('c').getContext('2d');
const PARTS=['bg','card','box','text','accent','w','r','y','u'];
// Každá téma má farby v poradí podľa PARTS
const THEMES=Object.fromEntries(Object.entries({
  midnight:'000000 1c1c1e 0b0b0f f5f5f7 0a84ff ffffff ff453a ffd60a 5e5ce6',
  light:'f2f2f7 ffffff ffffff 1c1c1e 007aff 3a3a3c ff3b30 ffaa00 5856d6',
  graphite:'1d1d1f 2c2c2e 151517 f5f5f7 8e8e93 e5e5ea ff6961 ffd426 64d2ff',
  ocean:'04243a 0a3a5a 02192b e8f6ff 1a9fd4 ffffff ff6b6b ffd166 8b7bff',
  forest:'0f241a 1b3a2a 081a11 eafbef 2f9e5f f4fff6 ff6b57 ffd23f 4cc9f0',
  sunset:'2b1024 48203a 1c0917 fff1e8 ff6b35 fff4e0 ff2e63 ffc300 7b6cff',
  rose:'f9ebe8 fff8f6 fffdfc 4a2c2a b76e79 6d4c50 d7263d e09f3e 5b5f97'
}).map(([k,v])=>[k,v.split(' ').map(c=>'#'+c)]));

// Predvolené hodnoty; uložené nastavenia ich prepíšu
const cfg={mode:'tip',lang:'sk',theme:'midnight',custom:null,speed:1,size:9,glow:true,trail:false,sound:true,vibrate:true,calm:false,
  total:50,time:5,players:1,decoys:0,harder:1,n:30,red:5,yellow:2,bomb:0};
try{Object.assign(cfg,JSON.parse(localStorage.getItem('arena'))||{})}catch(e){}
let items=[],running=false,t0=0,last=0,colors={},audio;

// Uloží údaj, ak to prehliadač dovolí
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
// Vytvorí guličku daného typu s náhodným smerom
function item(type,x=300,y=300){
  const a=Math.random()*Math.PI*2, v=(70+Math.random()*100)*cfg.speed;
  return {type,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v};
}
const make=(type,count)=>Array.from({length:count},()=>item(type));
const elapsed=()=>(performance.now()-t0)/1000;
const say=t=>$('msg').textContent=t;

// Vyberie farby: vlastné, automatické podľa telefónu alebo hotovú tému
function palette(){
  if(cfg.theme==='custom'&&cfg.custom) return cfg.custom;
  if(cfg.theme==='auto') return THEMES[matchMedia('(prefers-color-scheme: light)').matches?'light':'midnight'];
  return THEMES[cfg.theme]||THEMES.midnight; // staré uložené názvy tém spadnú na predvolenú
}
function applyTheme(){
  palette().forEach((c,i)=>{colors[PARTS[i]]=c;document.body.style.setProperty('--'+PARTS[i],c)});
  document.body.classList.toggle('calm',cfg.calm);
}

// Zvuk a vibrácia ako odozva na ťuknutie
function fx(type){
  if(cfg.vibrate&&window.navigator&&navigator.vibrate) navigator.vibrate(type==='w'?10:60);
  if(!cfg.sound) return;
  try{
    audio=audio||new AudioContext();audio.resume();
    const o=audio.createOscillator(),v=audio.createGain();
    o.frequency.value=type==='w'?660:160;v.gain.setValueAtTime(.12,audio.currentTime);
    v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.12); // plynulé doznenie
    o.connect(v).connect(audio.destination);o.start();o.stop(audio.currentTime+.12);
  }catch(e){}
}

// Nakreslí guličku; typy sa líšia farbou aj tvarom
function draw(b){
  const r=cfg.size,h=r/2;
  g.fillStyle=colors[b.type]||'#000';
  g.shadowColor=g.fillStyle;g.shadowBlur=cfg.glow?14:0;
  g.beginPath();
  if(b.type==='y') g.rect(b.x-r,b.y-r,r*2,r*2); else g.arc(b.x,b.y,r,0,7);
  g.fill();g.shadowBlur=0;
  g.strokeStyle=b.type==='b'?'#ff453a':'#fff';g.lineWidth=2.5;g.beginPath();
  if(b.type==='r'){g.moveTo(b.x-h,b.y-h);g.lineTo(b.x+h,b.y+h);g.moveTo(b.x+h,b.y-h);g.lineTo(b.x-h,b.y+h)}
  if(b.type==='u') g.arc(b.x,b.y,h,0,7);
  if(b.type==='b'){g.arc(b.x,b.y,r,0,7);g.moveTo(b.x,b.y-r);g.lineTo(b.x+r,b.y-r*1.8)}
  g.stroke();
}

// Prepne tlačidlá medzi hrou a menu
function lock(on){
  running=on;
  $('go').hidden=$('gear').hidden=$('mode').hidden=on;
  $('stop').hidden=!on;
  if(on){$('settings').hidden=true;$('answer').hidden=true;t0=performance.now()}
}

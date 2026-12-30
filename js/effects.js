/* ===== EFEKTY: iskry, lietajúce texty a tóny ===== */
let sparks=[],labels=[];
// Vytvorí výbuch iskier
function burst(x,y,color,n=12){
  if(cfg.calm) return;
  for(let i=0;i<n;i++){const a=i/n*6.28,v=80+Math.random()*180;sparks.push({x,y,color,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.5})}
}
const label=(x,y,text)=>labels.push({x,y,text,life:.8});
// Tón so zadanou výškou, pri kombe stúpa
function tone(f){
  if(!cfg.sound) return;
  try{
    audio=audio||new AudioContext();audio.resume();
    const o=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime;
    o.frequency.value=f;v.gain.setValueAtTime(.1,now);v.gain.exponentialRampToValueAtTime(.001,now+.15);
    o.connect(v).connect(audio.destination);o.start();o.stop(now+.15);
  }catch(e){}
}
// Posunie a vykreslí efekty
function drawEffects(dt){
  sparks=sparks.filter(s=>(s.life-=dt)>0);labels=labels.filter(l=>(l.life-=dt)>0);
  for(const s of sparks){s.x+=s.vx*dt;s.y+=s.vy*dt;g.globalAlpha=s.life*2;g.fillStyle=s.color;g.fillRect(s.x,s.y,5,5)}
  g.textAlign='center';g.font='800 26px system-ui';g.fillStyle=colors.text;
  for(const l of labels){l.y-=40*dt;g.globalAlpha=Math.min(1,l.life*2);g.fillText(l.text,l.x,l.y)}
  g.globalAlpha=1;
}

/* ===== BOSS: rýchle jadro so životmi ===== */
function makeBoss(level){
  if(level<3) return null;
  const [lives,stay]=level<6?[3,10]:level<9?[4,9]:[5,8]; // vyššia úroveň: viac životov, menej času
  const b=item('boss',300,300);
  return Object.assign(b,{lives,stay,vx:b.vx*2.5,vy:b.vy*2.5,hit:0});
}
// Nakreslí jadro s bodkami životov a zostávajúcim časom
function drawBoss(b){
  g.fillStyle=b.hit>0?'#fff':'#ff2d92';g.shadowColor='#ff2d92';g.shadowBlur=20;
  g.beginPath();g.arc(b.x,b.y,24,0,7);g.fill();g.shadowBlur=0;
  g.strokeStyle='#ff2d92';g.lineWidth=4;g.beginPath();g.arc(b.x,b.y,32,0,6.28*Math.max(0,b.stay)/10);g.stroke();
  g.fillStyle=colors.text;
  for(let i=0;i<b.lives;i++){g.beginPath();g.arc(b.x+(i-(b.lives-1)/2)*11,b.y-44,4,0,7);g.fill()}
}

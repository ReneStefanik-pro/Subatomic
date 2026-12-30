/* ===== BONUSY: od ktorej úrovne sa objavujú, znak a farba ===== */
const BONUSES={
  gold:{from:2,icon:'★',color:'#ffb300'},
  slow:{from:4,icon:'◔',color:'#32ade6'},
  chain:{from:5,icon:'✸',color:'#ff6b35'},
  mag:{from:7,icon:'∩',color:'#af52de'},
  shield:{from:8,icon:'⛨',color:'#34c759'}
};
// Použije účinok chyteného bonusu
function useBonus(game,b){
  if(b.type==='gold') game.score+=500;
  if(b.type==='slow') game.slow=5;
  if(b.type==='mag') game.magnet=4;
  if(b.type==='shield') game.shield=true;
  if(b.type==='chain') items.filter(o=>o.type==='w'&&Math.hypot(o.x-b.x,o.y-b.y)<160).forEach(o=>game.collect(o)); // zoberie okolie
  label(b.x,b.y,t('b_'+b.type));tone(900);
}

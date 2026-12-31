const {encodePNG,hex,shade}=require('./gen_missing_battle_2f');
const fs=require('fs');
const jobs=Array.from(require('./support_6f.json').concat(require('./enemy_6f.json')).entries());
// 简雍使用 sprites.js 的独立手绘动作，批量生成时保留。
jobs.push([8,{...jobs[8][1],id:'zhangjiao'}]);
for(const [i,spec] of jobs){
  if(process.argv.length>2&&!process.argv.slice(2).includes(spec.id))continue;
  const enemy=i-8;
  const pixels=Buffer.alloc(288*48*4);
  const ink=hex('#1d1518'), hair=hex(enemy===0?'#e2dcc5':i===0?'#713f27':'#32252a'), silk=hex(spec.armorMain);
  const light=shade(silk,1.42), dark=shade(silk,.59), gold=hex(spec.armorTrim);
  const skin=hex('#f7c697'),shadow=hex('#b77854'),white=hex('#fff3cd'),hat=hex(spec.headColor);
  for(let frame=0;frame<6;frame++){
    const attack=frame===1,cast=frame===3,down=frame===4,up=frame===5;
    const dx=attack?-3:frame===2?3:0,dy=frame===2?2:0;
    const grid=Array.from({length:48},()=>Array(48));
    function dot(x,y,c){
      x+=dx;y+=dy;
      if(down)[x,y]=[y,Math.round(31+(44-x)*.4)];
      if(grid[y]&&x>=0&&x<48)grid[y][x]=c;
    }
    function box(x,y,w,h,c){for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++)dot(a,b,c)}
    function line(x,y,u,v,c,w=1){
      const n=Math.max(Math.abs(u-x),Math.abs(v-y),1);
      for(let a=0;a<=n;a++)box(Math.round(x+(u-x)*a/n),Math.round(y+(v-y)*a/n),w,w,c);
    }
    function oval(x,y,w,h,c){
      for(let a=-w;a<=w;a++)for(let b=-h;b<=h;b++)if(a*a/w/w+b*b/h/h<=1)dot(a+x,b+y,c);
    }
    // Split tunic, silk folds and boots.
    for(const x of [17,28]){
      box(x,37,5,6,hat);box(x-2,42,7,2,ink);box(x-1,42,4,1,shadow);
    }
    for(let y=22;y<=39;y++){
      const r=7+Math.floor((y-22)/4);
      box(25-r,y,r*2,1,y===38?gold:dark);
      box(26-r,y,r+1,1,y===38?white:silk);
    }
    line(22,31,18,37,light,2);line(26,31,29,38,hat);line(28,32,31,37,silk);
    box(17,28,16,3,hair);box(17,28,16,1,gold);box(21,28,4,3,gold);box(22,29,2,1,ink);
    line(19,21,24,27,white);line(28,21,22,27,gold,2);
    // Wide sleeve and trailing sash.
    line(31,21,36,26,dark,4);box(32,25,7,8,silk);box(32,31,7,2,gold);
    line(32,24,36,26,light);box(33,33,4,2,skin);
    line(31,16,39,21,hat,2);line(38,21,42,20,gold);
    oval(24,16,9,8,hair);box(16,12,13,8,shadow);box(17,13,10,7,skin);
    box(16,16,2,3,skin);box(28,16,2,3,skin);box(28,17,1,1,shadow);
    for(const x of [17,23]){
      box(x,15,3,1,hair);box(x,16,2,2,ink);dot(x,16,white);
    }
    box(20,18,2,1,shadow);box(20,20,3,1,hair);
    if(i!==5){
      line(17,20,23,19,hair);line(23,19,26,21,hair);
      const len=[4,6,8,3,2,0,1,5][i]??([10,5,2,1,0,4][enemy]??2);
      for(let y=0;y<len;y++)box(19+Math.floor(y/2),21+y,7-Math.floor(y*.65),1,hair);
      line(23,21,24,20+len,shade(hair,1.65));
    }else{oval(31,12,4,5,hair);box(32,15,3,11,hair);box(33,21,2,2,gold)}
    if(i===0||i===4||i===7){
      oval(24,11,9,6,hat);box(15,11,18,2,gold);
      line(20,8,25,5,gold);line(24,4,30,3,light,2);line(30,3,35,6,silk,2);
      box(22,8,3,5,gold);dot(23,10,white);
    }else{
      oval(24,9,9,4,hat);box(16,10,16,3,hat);
      if(i===2||i===6){box(18,4,12,6,hat);line(12,8,36,8,ink,2);box(20,4,2,5,light)}
      if(i===1||i===3){box(22,3,6,4,hair);box(21,5,8,1,gold);line(17,10,31,7,light)}
      box(16,11,16,1,gold);box(19,10,3,3,gold);dot(20,11,white);
      if(i===5){oval(31,10,3,3,gold);oval(31,10,1,1,silk)}
    }
    if(enemy>=0){
      line(16,14,19,15,ink);line(23,15,26,14,ink);
      if(enemy>=15){
        const plume=enemy%3;
        oval(24,10,10,6,hat);box(14,11,20,2,gold);box(22,4,3,10,gold);
        box(23,8,1,3,white);box(31,12,3,8,hat);
        if(plume===0){line(23,4,32,1,light,2);line(32,1,40,7,silk,2)}
        if(plume===1){line(16,10,12,4,gold,2);line(30,10,37,4,gold,2)}
        if(plume===2){box(18,4,13,3,hat);box(19,4,10,1,gold);line(27,4,40,2,silk,2)}
        oval(34,23,5,4,ink);oval(34,22,4,3,hat);line(31,21,37,22,gold);
        if(enemy%2===0){box(20,22,4,4,hair);line(21,25,23,28,hair,2)}
      }else if(spec.id==='war_corrupt_duyou'){
        box(15,7,18,6,hat);box(18,3,12,6,hair);line(9,7,38,7,ink,2);
        box(16,11,16,1,gold);box(22,9,3,4,gold);line(21,19,17,21,hair);line(22,19,27,21,hair);
        line(29,21,23,27,white);box(22,22,3,6,hair);
      }else if(spec.id==='war_tax_archer'){
        oval(24,7,6,3,hair);box(14,10,19,3,hat);line(16,11,31,9,light);
        for(let i=0;i<3;i++){line(33,22,36+i*3,9,gold);box(35+i*3,8,2,4,white)}
      }else if(enemy===0){
        oval(24,10,9,5,gold);box(15,10,18,3,hat);
        line(16,11,31,9,gold);line(29,10,39,7,gold,2);line(38,7,42,attack?5:12,hat,2);
        line(19,22,23,29,white);line(26,22,25,27,hat);
        box(32,26,5,4,dark);line(32,26,36,29,light);
      }else if(enemy<6){
        box(15,9,18,4,hat);line(16,11,32,9,gold);
        line(30,10,39,6,hat,2);line(38,6,42,attack?3:9,gold,2);
        if(enemy===1){oval(34,23,6,4,ink);oval(34,22,5,3,gold);box(30,22,9,2,dark)}
        if(enemy===2){line(35,32,43,19,white,2);line(32,29,39,33,gold,2)}
      }else{
        oval(24,10,10,6,hat);line(21,5,28,1,silk,3);box(14,11,20,2,gold);
        box(22,5,2,9,gold);box(30,13,4,6,dark);line(31,14,31,18,light);
        if(enemy===8||spec.id==="war_tax_captain")line(28,1,41,7,light,3);
      }
      if(enemy!==0&&enemy!==10&&enemy!==11)for(let a=0;a<3;a++)for(let b=0;b<4;b++)
        box(25+b*2,22+a*2,1,1,a%2?light:gold);
    }
    const x=attack?10:up?12:15,y=attack?24:up?14:cast?20:28;
    line(17,22,x-1,y-2,dark,5);box(x-1,y-3,5,7,silk);box(x-1,y-3,2,7,gold);
    if(spec.weapon==='staff'||spec.weapon==='pole'){
      const ax=attack?4:x-5,ay=attack?y-5:Math.max(4,y-20);
      line(ax,ay,attack?35:x+4,attack?32:41,hex('#87432b'),2);line(ax,ay,x,y,gold);
      if(spec.weapon==='staff'){
        oval(ax,ay,3,4,gold);oval(ax,ay,2,3,hat);dot(ax-1,ay-1,white);
        line(ax+3,ay,ax+4,ay+8,gold);box(ax+3,ay+6,3,4,hat);
      }else{
        line(ax,ay,ax+3,ay+6,white,2);line(ax+2,ay+5,ax+7,ay+9,hex('#e9371a'),2);
      }
    }else if(spec.weapon==='bow'){
      line(x+1,y-12,x-5,y-4,gold,2);line(x-5,y-4,x-5,y+4,gold,2);line(x-5,y+4,x+1,y+11,gold,2);
      for(const sign of [-1,1])line(x+1,y+sign*11,attack?x+12:x+2,y,white);
      line(4,y,x+12,y,white);box(4,y-1,3,3,white);
    }else if(spec.weapon==='fan'){
      for(let a=-3;a<=3;a++){
        const fx=attack ? x-6+Math.abs(a) : x-5+a*2,fy=attack ? y-2+a*2 : y-11+Math.abs(a);
        line(x,y,fx,fy,shade(gold,.8));line(x-1,y-3,fx,fy,white);
      }
      line(x-1,y-2,x+1,y+2,hair);
    }else{
      const tx=attack?4:x-6,ty=attack?24:y-12;
      line(x,y,tx,ty,hat,3);line(x,y,tx,ty,hex('#a2b3b8'),2);line(x,y,tx,ty,white);
      line(x-2,y-2,x+2,y+2,gold,2);
    }
    box(x-1,y,3,3,shadow);box(x-1,y,3,2,skin);
    if(cast||up||frame===2)for(const [a,b] of [[8,10],[13,6],[6,16]]){
      box(a-1,b,3,1,gold);box(a,b-1,1,3,white);
    }
    for(let y=0;y<48;y++)for(let x=0;x<48;x++){
      const c=grid[y][x] || ((grid[y-1]?.[x]||grid[y+1]?.[x]||grid[y][x-1]||grid[y][x+1])&&ink);
      if(c)pixels.set(c,(y*288+frame*48+x)*4);
    }
  }
  fs.writeFileSync('assets/battle/'+spec.id+'_6f.png',encodePNG(288,48,pixels));
}

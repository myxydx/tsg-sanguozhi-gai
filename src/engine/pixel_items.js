(function(T){
// 28 × 28 indexed pixel art. Draw on the integer grid, then combine runs by color.
function pixels({id,type,name,hidden,unique}) {
  const ink='#130f18', white='#fffbe6', gold='#f6bb50', darkGold='#9e5726', red='#ed493d',
    ash='#43546c', silver='#b6d2e3', wood='#a15a33', jade='#48cf9c';
  const grid=Array.from({length:28},()=>Array(28));
  function dot(x,y,c,r=0){
    x=Math.round(x);y=Math.round(y);
    for(let j=y-r;j<=y+r;j++) for(let i=x-r;i<=x+r;i++)
      if(grid[j]&&i>=0&&i<28) grid[j][i]=c;
  }
  function line(c,r,...points){
    for(let i=2;i<points.length;i+=2){
      const [x,y,u,v]=points.slice(i-2,i+2), n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
      for(let t=0;t<=n;t++)dot(x+(u-x)*t/n,y+(v-y)*t/n,c,r);
    }
  }
  function rod(c,...p){line(ink,1,...p);line(c,0,...p)}
  function gem(x,y,c){dot(x,y,ink,2);dot(x,y,c,1);dot(x,y-1,white)}
  const swords=['duanjian','qingtongjian','yitianjian','army_yitianjian','qilinjian'];
  const spears=['tieqiang','liangyinqiang','fangtianji','army_fangtianji','longdanqiang','army_longdanqiang','zhangbashemao'];
  const blades=['huanshoudao','gangdao','gudingdao','qinglongdao','army_qinglongdao','pozhidao','qixingbao'];
  const fans=['baiyushan','heyushan','qixingshan','army_qixingshan','yuyushan'];
  const s=id==='tingchao'?3:swords.indexOf(id), p=spears.indexOf(id), b=blades.indexOf(id), f=fans.indexOf(id);
  // A horse's head in profile. Ear, forelock, bridle and cheek plate are separate layers.
  if(type==='mount'){
    const [coat,shade,mane,light,band]=({
      liema:['#aa7854','#714835','#3a2627','#d3a17a',wood],
      zaohongma:['#b64328','#772922','#2c1a25','#e87847',silver],
      jueying:['#535276','#292545','#aca9d6','#9498c1',jade],
      army_jueying:['#535865','#282635','#201c2b','#8b98a2',red],
      chitu:['#e44824','#97251d','#521828','#ff9160',gold],
      dilu:['#e2ede9','#8299b5','#607482',white,'#54c9df'],
      feidian:['#e5b558','#a16b2e','#ffe49a','#fff0cc','#ea4940']
    })[id];
    const rows=[
      '          a    a','          aa  aa','          aaaaaa','        aaaaaaaaamm','       aaaaaaaaaammmm',
      '       aaaaaaaaaaammmm','      aaaaaaaaaaaammmmmm','     aaaaaaaaaaaaammmmm','    aaaaaaaaaaaaaammmmm',
      '   aaaaaaaaaaaaaaaammmmmm','  aaaaaaaaaaaaaaaaammmm',' aaaaaaaaaaaaaaaaaammmm',' aaaaaaaaaaaaaaaaaaammmm',
      '  aaaaaaaa  aaaaaaaammmm','   aaaa     aaaaaaaammmmm','           aaaaaaaaammm','          aaaaaaaaaammmm',
      '         aaaaaaaaaaaamm','        aaaaaaaaaaaaamm','       aaaaaaaaaaaaaam','      aaaaaaaaaaaaaa','     aaaaaaaaaaaaaa','    aaaaaaaaaaaaa'
    ];
    rows.forEach((row,j)=>[...row].forEach((v,i)=>{
      if(v!==' ')dot(i+1,j+2,v==='m'?mane:i>=16||j>18||j>10&&i<11?shade:coat);
    }));
    line(light,0,4,13,10,7,13,7);line(light,0,11,4,13,6);
    line(light,0,14,16,11,22);line(mane,0,17,6,21,8,24,12);
    line(ink,0,9,10,12,9);dot(11,10,ink);dot(10,10,white);dot(4,14,ink);
    line(band,0,14,6,16,14,22,20);line(band,0,6,11,10,16,16,14);
    line(darkGold,0,6,18,11,20,18,18);
    gem(16,14,band);
    if(id==='dilu')line(white,1,10,6,6,10);
    if(id==='feidian'){line(gold,0,17,9,24,4,22,7,18,10);line(white,0,18,11,25,7)}
    if(id==='chitu')line(red,1,14,6,17,2,24,3,20,4);
  }else if(type==='book'&&/玺|印/.test(name)){
    for(let i=13;i<=22;i++)line(i===22?red:jade,0,4,i,23,i);
    line(white,0,5,14,21,14);rod(gold,9,12,10,6,14,4,19,8,18,11,14,8,12,12);
  }else if(type==='book'&&/佩|璧/.test(name)){
    for(let i=0;i<32;i++)dot(14+7*Math.cos(i*.196),12+7*Math.sin(i*.196),jade,2);
    gem(14,4,gold);line(red,1,14,21,14,25);line(white,0,7,9,9,6);
  }else if(type==='book'&&(/囊/.test(name)||id==='qingnang')){
    for(let j=0;j<15;j++){
      const w=Math.round(4+5*Math.sin(j*.21));line(jade,0,14-w,9+j,14+w,9+j);
    }
    line(wood,1,10,8,7,4,20,4,17,8);rod(gold,8,8,20,8);gem(14,15,white);
    line(white,0,8,13,8,18);line(red,0,14,11,14,19);
  }else if(type==='book'&&['sanlue','mojing'].includes(id)){
    for(let i=0;i<7;i++){
      line(id==='mojing'?ash:wood,1,5+3*i,5,5+3*i,22);
      line(id==='mojing'?silver:gold,0,4+3*i,5,4+3*i,22);
    }
    for(const y of [8,18])rod(red,3,y,24,y);
    gem(14,13,gold);
  }else if(type==='book'&&id==='taiping'){
    for(let i=6;i<22;i++)line(i%4===0?'#df9e4a':'#efca7a',0,7,i,20,i);
    for(const y of [5,22]){line(wood,1,4,y,23,y);line(gold,0,5,y-1,22,y-1)}
    rod(red,14,8,11,13,17,13,13,19);
  }else if(type==='book'){
    const color=({sanlue:wood,taiping:gold,sunzi:'#4a8bb4',mojing:'#6a6083',qingnang:jade})[id];
    for(let j=0;j<18;j++){
      const left=3+Math.floor((17-j)/5);
      line(j===0?white:j>=15?'#c5a772':color,0,left,5+j,left+17,5+j);
      dot(left+2,5+j,ink);dot(left+3,5+j,gold);
      if(j>1&&j<13)line(white,0,left+11,5+j,left+14,5+j);
      if(j>2&&j<12&&j%3)line(ink,0,left+12,5+j,left+13,5+j);
    }
    for(let i=0;i<4;i++)line(white,0,6-i,7+i*4,9-i,7+i*4);
    rod(red,10,18,10,25,13,23,15,25,15,18);
  }else if(type==='consumable'){
    if(id==='pojiashi'){
      for(let i=0;i<3;i++){const x=15+4*i;rod(wood,x-10,20+i*2,x,5+i);line(silver,1,x-3,6+i,x,4+i,x,7+i);line(red,1,x-11,19+i*2,x-8,16+i*2)}
    }else if(id==='tishenmuren'){
      dot(14,6,wood,4);line(gold,0,10,3,17,3);
      line(wood,2,14,10,14,18);line(wood,1,4,14,23,11);line(wood,1,10,24,14,18,19,24);
      line(red,1,10,10,18,10,21,14);dot(12,6,ink);dot(16,6,ink);
    }else if(['bazhenfu','zhifengfu','zhaoxiangling'].includes(id)){
      const c=id==='bazhenfu'?ash:id==='zhifengfu'?jade:red;
      for(let j=0;j<19;j++){
        const w=Math.min(7,4+j,21-j);
        line(gold,0,14-w,3+j,14+w,3+j);
        if(j&&j<18)line(c,0,15-w,3+j,13+w,3+j);
      }
      for(let j=0;j<3;j++)line(white,0,10,8+3*j,17,8+3*j);
      if(id!=='bazhenfu')line(gold,0,14,6,14,17,12,16);
      line(red,0,14,21,12,25,15,23,17,25);
    }else{
      const c=id==='jixingliang'?'#d49c58':id==='yanmudan'?ash:id.includes('chixin')?red:id.includes('zhaohun')?'#aa6cea':id==='zhifudan'?jade:'#558ee6';
      const big=['dachixindan','ningshendan','jiuzhuanzhaohun','jixingliang'].includes(id);
      const radius=big?10:8;
      for(let j=-8;j<=8;j++){
        const w=Math.round(radius*Math.sqrt(1-j*j/80));
        line(ash,0,14-w,16+j,14+w,16+j);line(c,0,14-w,16+j,12+w,16+j);
      }
      line(white,0,7,15,8,12,10,11);
      if(id==='yanmudan'){line(wood,0,14,8,16,4,20,4);gem(21,4,red)}
      else{
        line(wood,2,12,5,16,5);line(gold,0,10,4,18,4);line(red,1,10,8,18,8);
        if(big)line(gold,1,5,18,22,18);
        gem(14,17,big?gold:white);
        if(id==='jiuzhuanzhaohun')for(const x of [3,22]){line(gold,0,x,4,x,9);line(white,0,x-2,6,x+2,6)}
      }
    }
  } else if(s>=0||b>=0||id==="tingchao"){
    const pole=b===3||b===4, guard=pole?14:s===0?10:9;
    const metal=id==='tingchao'?'#42b5da':s===1||b===3?jade:s===4||b===6?gold:b===5?'#ff7955':s===2?'#58caff':silver;
    function sword(mirror){
      const X=x=>mirror?27-x:x;
      const stroke=(c,r,...pts)=>line(c,r,...pts.map((v,i)=>i%2?v:X(v)));
      stroke(ink,2,3,24,guard,27-guard);
      stroke(pole?jade:wood,1,3,24,guard,27-guard);
      stroke(pole?gold:red,0,3,23,guard,26-guard);
      for(let i=4;i<guard;i+=3)stroke(ink,0,i-1,26-i,i+1,28-i);
      const tip=s===0?20:b===2?23:25;
      // Fill both diagonals per step so the spine is solid at 2×.
      for(const outline of [true,false]) for(let i=guard;i<=tip;i++){
        const t=(i-guard)/(tip-guard);
        const curve=b<0?0:Math.round((b===1?6:pole?4:2)*t*t);
        const width=pole?Math.round(1+3*Math.sin(t*Math.PI)):[2,5].includes(b)?4:s===1||s===0||s===3||b===1?1:2;
        const w=Math.min(tip-i,width), y=27-i+curve;
        if(outline){stroke(ink,1,i-w,y-w,i+w,y+w);continue}
        for(let j=-w;j<=w;j++){
          const c=j===w?white:j<0?ash:metal;
          dot(X(i+j),y+j,c);
          if(i<tip)dot(X(i+j+1),y+j,c);
        }
        if(b===6 && i%2===0)dot(X(i-1),y-1,white);
        if(b===5 && i%3===0)dot(X(i-3),y-3,ink,1);
      }
      const h=27-guard, trim=s===0||s===3||b===1?silver:gold;
      stroke(ink,1,guard-4,h-4,guard+4,h+4);
      stroke(trim,0,guard-4,h-4,guard+4,h+4);
      if(s===4||s===2||pole||b===5){
        stroke(trim,1,guard-4,h-4,guard-1,h-5);
        stroke(trim,1,guard+4,h+4,guard+5,h+1);
        gem(X(guard),h,s===2?jade:red);
      }
      dot(X(3),24,trim,1);
      if(b===0){dot(3,24,gold,2);dot(3,24,ink,1)}
      if(s===4||b===6)stroke(red,0,3,23,1,20,2,16,1,14);
    }
    if(s===1)sword(true);
    sword(false);
  } else if(p>=0){
    const shaft=[wood,ash,red,ash,'#4975e7',ash,jade][p], g=p===0?19:p===5?18:16;
    line(ink,2,3,24,g,27-g);line(shaft,1,3,24,g,27-g);
    line(p===1||p===4?white:gold,0,2,24,g,26-g);
    for(let i=4;i<g;i+=5)line(ink,0,i-1,26-i,i+1,28-i);
    if(p===6){
      line(ink,2,16,11,17,7,22,7,22,4,26,1);
      line(silver,1,16,11,17,7,22,7,22,4,26,1);
      line(white,0,15,11,16,6,21,6,21,3,26,1);
    } else {
      const w=[1,2,1,2,2,1][p];
      line(ash,w,g,27-g,23,4);line(silver,1,g,27-g,24,3);
      line(white,0,g-1,27-g,25,1);line(white,0,g,27-g,26,1);
      if(p===2||p===3){
        for(const m of p===2?[-1,1]:[-1]){
          const u=17+m*6,v=10+m*6;
          line(gold,0,18,9,u,v);
          line(ash,1,u-3,v+4,u,v,u+4,v-2);
          line(p===2?white:silver,0,u-4,v+4,u,v-1,u+4,v-2);
        }
      }
      if(p===5){line(silver,1,16,10,21,5);line(white,0,16,9,24,2);line(red,0,13,11,16,14)}
      if(p===4){line(jade,1,11,9,16,8,19,13,19,17);line(white,0,11,8,16,7,20,12,20,17)}
    }
    if(p!==0&&p!==5){
      line(red,1,g,27-g,g-5,26-g,g-8,28-g,g-11,27-g);
      line('#ff9b49',0,g,26-g,g-5,25-g,g-9,27-g);
    }
    gem(g,27-g,p===4?jade:gold);
  } else if(f>=0){
    const c=[white,'#cf9157',jade,'#82bfff','#d7c5fe'][f];
    rod(gold,11,25,14,17);
    for(let i=-3;i<=3;i++){
      const x=14+i*4,y=3+Math.floor(i*i*(f===1?.42:.78));
      line(ink,2,14,18,x,y+1);line(c,1,14,18,x,y+1);
      line(ash,0,14,18,x,y+2);line(white,0,x-1,y+3,x,y);
      if(f===2)dot(x,y+4,gold);
    }
    line(gold,0,7,17,14,20,21,17);gem(14,19,[red,gold,red,silver,jade][f]);
    if(f===4)line('#a674eb',1,15,20,19,24,24,23);
  } else if(type==='weapon'){
    const cross=id==='chuanyunnu'||id==='shenbinu', horn=id==='luorigong';
    line(silver,0,3,5,22,24);
    const arc=horn?[2,6,7,7,11,4,16,4,23,11,23,16,20,20,22,25]:[3,5,10,4,16,6,21,11,23,17,22,24];
    line(ink,2,...arc);line(horn?gold:wood,1,...arc);line(horn?white:gold,0,...arc);
    if(cross){
      line(ink,2,4,23,22,5);line(wood,1,4,23,22,5);
      line(gold,0,4,22,22,4);line(id==='shenbinu'?gold:red,1,11,10,17,16);if(id==='shenbinu')line(jade,1,5,18,10,23);
      for(let i=-2;i<=2;i+=2)line(silver,0,14+i,13+i,23+i,4+i);
    } else {
      rod(white,5,22,23,4);line(red,1,6,21,9,18);
      line(silver,0,19,4,23,4,23,8);
    }
  } else {
    const colors={gejin:'#74acc8',tiedoumou:ash,liangyinkui:silver,fengchikui:gold,bujia:'#598fbe',pijia:wood,suozijia:'#95aabc',tiekai:'#596783',huangjinkai:gold,chitu_armor:red,longlindun:jade,baguapao:white,mudun:wood,tiedun:silver,xipidun:'#894633',xuantiedun:'#525777'};
    const c=colors[id],trim=['bujia','tiedoumou','tiekai','mudun','suozijia'].includes(id)?silver:gold;
    if(type==='helmet'){
      for(let y=6;y<=20;y++){
        const w=Math.min(9,Math.round(Math.sqrt(19*(y-5))));
        line(c,0,14-w,y,14+w,y);line(ash,0,14+w-2,y,14+w,y);
      }
      line(white,0,7,13,8,10,12,7);
      if(id==='gejin'){line(c,1,6,18,3,24,1,24);line(white,0,6,18,22,14)}
      else {
        for(const m of [-1,1]){
          line(c,2,14+m*8,18,14+m*9,23);
          if(id==='fengchikui')line(red,1,14,7,14+6*m,3,14+11*m,4,14+12*m,10);
        }
        line(trim,1,14,6,14,20);rod(trim,4,17,14,19,24,17);gem(14,17,red);
        if(id==='liangyinkui')line(red,1,14,6,14,2,20,2,23,5);
      }
    } else if(type==='shield'){
      for(let y=3;y<26;y++){
        const w=id==='tiedun'?Math.round(Math.sqrt(121-(y-14)**2)):id==='mudun'?9:Math.min(10,26-y);
        line(c,0,14-w,y,14+w,y);
        for(const m of [-1,1])dot(14+m*w,y,trim);
      }
      if(id==='mudun')for(let i=8;i<22;i+=4)line(darkGold,0,i,3,i,25);
      if(id==='xuantiedun'||id==='xipidun')line(trim,0,6,7,14,10,22,7,14,21,6,7);
      else for(let y of [8,20])rod(ash,6,y,22,y);
      dot(14,14,ink,4);dot(14,14,trim,3);gem(14,14,id==='xuantiedun'?red:ash);
    } else {
      for(let y=5;y<=24;y++){
        const w=y<12?10:y<19?7:9;
        line(c,0,14-w,y,14+w,y);
        if(y<12)for(let x of [5,23])dot(x,y,trim,1);
        if(y%3===0 && y>=10 && !['bujia','pijia','baguapao'].includes(id)){
          for(let x=8;x<=20;x+=id==='suozijia'?2:4)line(ash,0,x-1,y,x,y+1,x+1,y);
        }
      }
      line(ink,2,11,5,14,8,17,5);line(trim,0,8,5,14,11,20,5);
      if(['bujia','pijia','baguapao'].includes(id))line(ash,1,20,6,8,17);
      rod(darkGold,6,18,22,18);gem(14,18,trim);
      if(id==='baguapao'){dot(14,12,ink,3);line(white,0,12,11,16,11);line(white,0,12,13,13,13,13,14,16,14)}
      if(id==='longlindun'||id==='chitu_armor')for(let m of [-1,1])line(gold,1,14+8*m,9,14+12*m,3);
    }
  }

  if((unique||hidden)&&type!=='consumable'){
    line(gold,0,21,4,25,4);line(gold,0,23,2,23,6);dot(23,4,white);
  }
  // Outline, upper-left glints and lower shadow use the same grid in both views.
  const base=grid.map(row=>[...row]);
  for(let y=0;y<28;y++) for(let x=0;x<28;x++){
    const c=base[y][x], top=base[y-1]?.[x], bottom=base[y+1]?.[x];
    if(!c){if(top||bottom||base[y][x+1]||base[y][x-1])grid[y][x]=ink;continue}
    if(c===ink||c===white||c==='transparent')continue;
    const scale=!top||!base[y][x-1]?1.22:!bottom||!base[y][x+1]?0.65:1;
    if(scale!==1&&c.length===7)grid[y][x]='#'+c.slice(1).match(/../g).map(h=>Math.min(255,Math.round(parseInt(h,16)*scale)).toString(16).padStart(2,'0')).join('');
  }
  return grid;
}
const cache=new Map();
T.drawGearPixel=function(c,it,x,y,size){
  if(!it||!it.id||!it.type)return false;
  if(!cache.has(it.id))cache.set(it.id,pixels(it));
  const g=cache.get(it.id);
  const edge=i=>Math.round(i*size/28);
  for(let j=0;j<28;j++)for(let i=0;i<28;i++){
    if(!g[j][i])continue;
    c.fillStyle=g[j][i];c.fillRect(x+edge(i),y+edge(j),edge(i+1)-edge(i),edge(j+1)-edge(j));
  }
  return true;
};
T.gearSvg=function(it){
  const grid=pixels(it);
  const paths={};
  grid.forEach((row,y)=>{
    for(let x=0;x<28;){
      const c=row[x];let end=x+1;
      while(end<28&&row[end]===c)end++;
      if(c)paths[c]=(paths[c]||'')+'M'+x+' '+y+'h'+(end-x)+'v1H'+x+'Z';
      x=end;
    }
  });
  return '<svg viewBox="0 0 28 28" width="56" height="56" shape-rendering="crispEdges">'+
    Object.entries(paths).map(([c,d])=>'<path fill="'+c+'" d="'+d+'"/>').join('')+'</svg>';
};
})(window.TSG);

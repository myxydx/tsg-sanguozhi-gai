// 独立的城镇演出，不写入武将、兵种或战斗资源表。
(function(T){
  'use strict';
  const visitors=[
    {id:'huatuo',name:'华佗',roleLabel:'沛国名医',town:'chenliu_v',chapters:[2,3],place:'陈留驿站',color:'#8fba89',
      actions:['候诊','拣药','举杵','捣药','研磨','收杵'],
      lines:['小心脚下，席上晾的是今日新采的药草。','方才有个伤兵，醒来头一句就问同袍可还活着。若你们从前线来，替他捎个平安信吧。']},
    {id:'diaochan',name:'貂蝉',roleLabel:'司徒府歌伎',town:'luoyang',chapters:[1,2],place:'洛阳',color:'#ed93aa',
      actions:['敛袖','起舞','扬袖','回眸','拂袖','还礼'],
      lines:['这支曲子叫《归鸿》。从前在洛阳，唱到雁归时，席间总有人跟着和。','如今故人各在一方。我把末一句留着，等他们回来再唱。']}
  ];
  const find=id=>visitors.find(g=>g.id===id||g.name===id);
  function draw(ctx,id,frame,x=0,y=0,size=32){
    const guest=find(id);
    if(!guest)return false;
    const doctor=guest.id==='huatuo',f=frame%6,ink='#251723',gold='#ffcd65',skin='#ffce9c',ivory='#fff3ce';
    const dark=doctor?'#24473f':'#772844',mid=doctor?'#427762':'#bf4160',light=doctor?'#8ab38a':'#ff8796';
    const lift=[0,2,5,7,4,1][f],lean=doctor?[0,0,0,1,1,0][f]:[0,-1,-2,-1,1,1][f];
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(size/32,size/32);
    const p=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)};
    const block=(a,b,w,h,c)=>{p(a-1,b-1,w+2,h+2,ink);p(a,b,w,h,c)};
    p(5,29,22,2,'#10091973');
    block(10,27,12,3,'#453035');
    for(let i=0;i<12;i++){
      const width=5+Math.floor(i/(doctor?4:3)),cx=16+Math.round(lean*(11-i)/11);
      p(cx-width-1,17+i,width*2+2,1,ink);
      p(cx-width,17+i,width*2,1,i===11?gold:dark);
      if(i<11){p(cx-width+1,17+i,width+1,1,mid);p(cx-2,17+i,2,1,light);}
    }
    block(10+lean,16,12,6,mid);
    for(let i=0;i<5;i++){p(11+lean+i,16+i,2,1,ivory);p(19+lean-i,16+i,2,1,gold);}
    p(10+lean,21,12,2,doctor?'#64382d':'#784477');p(15+lean,21,3,2,gold);
    for(const d of [-1,1]){
      const raise=doctor?(d<0?[1,3,6,0,2,1][f]:0):(d>0?lift:[5,3,1,0,2,4][f]);
      const shoulder=16+lean+d*5;
      const a=doctor?16+lean+d*7:Math.max(4,Math.min(27,shoulder+d*(4+Math.floor(raise/3))));
      const b=18-raise;
      if(!doctor){
        // Trace both sleeves from the shoulder to the wrist before adding the silk.
        for(let edge=1;edge>=0;edge--)for(let j=0;j<=8;j++){
          const u=Math.round(shoulder+(a-shoulder)*j/8),v=18-Math.round(raise*j/8);
          p(u-2-edge,v-edge,5+2*edge,5+2*edge,edge?ink:mid);
          if(!edge)p(u-1,v,2,2,light);
        }
        for(let k=0;k<9;k++){
          const px=Math.max(0,Math.min(29,a-1+Math.round(d*2*Math.sin(k*.45+f*Math.PI/3))));
          p(px,b+5+k,3,1,k===8?ivory:'#dfa4d7');p(px,b+5+k,1,1,'#8b5786');
        }
      }
      block(a-2,b,5,doctor?7:5,mid);p(a-2,b+1,2,doctor?5:3,light);p(a-2,b+(doctor?5:3),5,1,gold);
      block(a-1,b-1,3,2,skin);
    }
    ctx.save();ctx.translate(lean,doctor&&f===3?1:0);
    block(10,7,12,8,skin);p(11,15,10,2,ink);p(12,15,8,1,skin);
    const hair=doctor?'#ccc1ab':'#432536';
    block(9,5,14,5,hair);p(10,4,12,2,hair);p(12,3,8,2,hair);
    p(9,9,2,5,hair);p(21,9,2,5,hair);
    if(doctor){
      block(12,2,9,3,'#e6d3b3');p(10,6,11,1,ivory);p(13,5,9,1,'#987c60');
      p(22,7,2,9,'#dbc296');p(23,14,2,2,ivory);
      p(11,10,4,1,ivory);p(17,10,4,1,ivory);
      for(let k=0;k<6;k++){p(11+Math.floor(k/2),14+k,10-2*Math.floor(k/2),1,'#ad9784');p(13+Math.floor(k/2),14+k,6-k,1,ivory);}
      p(14,15,3,1,'#754734');
    }else{
      block(12,1,8,4,hair);p(14,2,4,1,'#99605a');p(8,4,17,1,gold);
      block(20,4,4,4,'#de455e');p(21,5,2,2,gold);p(24,6,1,6,gold);p(24,12,2,2,ivory);
      p(10,8,4,2,hair);p(18,8,4,2,hair);p(11,13,2,1,'#ee927f');p(19,13,2,1,'#ee927f');p(15,14,2,1,'#b73d52');
    }
    for(const a of [12,18])p(a,11,2,f===4?1:2,ink);
    ctx.restore();
    if(doctor){
      const h=[1,4,7,0,1,3][f];
      block(8,19-h,2,7,'#c18345');p(8,18-h,1,5,gold);block(7,20-h,4,2,skin);
      block(6,24,11,3,'#956244');p(6,24,11,1,ivory);p(7,25,3,1,'#d4995c');
      if(f===1){p(5,20,4,2,"#a4ce71");p(4,18,2,2,"#80ab50");}
      if(f===3){p(4,21,2,1,'#bde77f');p(14,19,1,2,'#bde77f');}
    }
    ctx.restore();return true;
  }
  T.TownGuests={visitors,find,draw};
})(window.TSG=window.TSG||{});

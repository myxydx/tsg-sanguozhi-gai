// 图鉴直接调用战斗引擎的弹道与命中特效，不启动战斗或写存档。
(() => {
  'use strict';
  const el=id=>document.getElementById('fx-'+id);
  const ctx=el('scene').getContext('2d'),vfx=TSG.BattleVFX;
  const files=new Map();
  function asset(path){
    if(!files.has(path)){const img=new Image();img.src='assets/'+path;files.set(path,img);}
    return files.get(path);
  }
  const weapons=Object.values(TSG.WEAPON_TYPES).map(w=>({...w,weapon:w.id,target:'enemy_one'}));
  const groups=[['兵器攻击',weapons],['计策与武技',Object.values(TSG.SKILLS)],['战斗状态',[
    ['crit','会心'],['combo','连击'],['formation','列阵'],['buff','鼓舞'],['debuff','削弱'],['armor','破甲'],['confuse','混乱'],['decoy','诱敌']
  ].map(([fx,name])=>({name,id:fx,fx,target:['buff','formation'].includes(fx)?'ally_one':'enemy_one'}))]];
  let item,clock=0,playing=true,previous=0,request=0;
  const duration=2300;
  function select(button,row){
    for(const b of el('list').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
    item=row;
    el('name').textContent=row.name+(row.sp!=null?'  ·  '+row.sp+' 策力':'');
    el('desc').textContent=[{enemy_one:'敌军单体',enemy_all:'敌军全体',ally_one:'我军单体',ally_all:'我军全体',all:'全场'}[row.target],row.desc].filter(Boolean).join('　·　');
    clock=playing?0:duration*.58;
    paint();
  }
  for(const [title,rows] of groups){
    const block=document.createElement('div'),head=document.createElement('h3');
    head.textContent=title;block.append(head);
    for(const row of rows){
      const b=document.createElement('button');b.textContent=row.name;b.dataset.fx=row.id;
      b.onclick=()=>select(b,row);block.append(b);
    }
    el('list').append(block);
  }
  function actor(id,x,y,frame,ally){
    const sheet=asset('battle/'+id+'_6f.png');
    ctx.fillStyle='#130c0999';ctx.fillRect(x-19,y+21,38,4);
    if(!sheet.naturalWidth)return;
    ctx.save();ctx.translate(Math.round(x),y);if(ally)ctx.scale(-1,1);
    ctx.drawImage(sheet,frame*48,0,48,48,-24,-23,48,48);ctx.restore();
  }
  const clamp=x=>Math.max(0,Math.min(1,x));
  function paint(){
    const p=clock/duration;
    const bg=asset('bg/battle_'+el('land').value+'.jpg');
    ctx.imageSmoothingEnabled=false;
    ctx.fillStyle='#15100c';ctx.fillRect(0,0,480,240);
    if(bg.naturalWidth)ctx.drawImage(bg,0,-43,480,320);
    ctx.fillStyle='#160e084d';ctx.fillRect(0,0,480,240);
    const {id,weapon,target}=item;
    const hero=({sword:'liubei',blade:'guanyu',spear:'zhaoyun',bow:'huangjin_archer',fan:'zhugeliang'})[weapon]||'zhugeliang';
    const friendly=target.startsWith('ally'),multi=target.endsWith('_all');
    const melee=weapon&&!item.ranged;
    const rush=clamp((p-.17)/.24)-clamp((p-.57)/.22);
    const x=94+Math.round((melee?232:12)*rush),y=167;
    const cast=p>.2&&p<.62;
    const impact=clamp((p-.43)/.39);
    const positions=multi?[124,y,210]:[y];
    const hurt=target!=='all'&&!friendly&&p>.44&&p<.61;
    for(const ty of positions){
      if(ty===y||friendly)actor(ty===y?hero:ty<y?'liubei':'zhangfei',ty===y?x:94,ty,ty===y&&cast?(weapon?1:3):0,true);
      if(ty===y||!friendly)actor(ty===y?'war_zhangliang':'war_huangjin',384+(hurt?5:0),ty,hurt?2:0,false);
    }
    if(weapon && item.ranged && p>.22 && p<.44){
      const kind=weapon==='bow'?'arrow':'orb';
      for(const ty of positions)vfx.drawProjectile(ctx,{kind,sx:x+16,sy:y-5,tx:384,ty,progress:(p-.22)/.22,arc:-20});
    }
    if(impact>0&&impact<1)for(const ty of positions){
      vfx.draw(ctx,{type:id==='qifeng'?'wind':item.fx,progress:impact,weapon,x:target==='all'?240:friendly?(ty===y?x:94):384,y:ty});
    }
    el('seek').value=Math.round(p*1000);
  }
  function loop(now){
    if(previous&&playing)clock=(clock+Math.min(100,now-previous)*Number(el('rate').value))%duration;
    previous=now;
    paint();
    request=requestAnimationFrame(loop);
  }
  function toggle(active){
    playing=active;el('play').textContent=playing?'暂停':'播放';
  }
  el('play').onclick=()=>toggle(!playing);
  el('reset').onclick=()=>{clock=0;toggle(true)};
  el('seek').oninput=()=>{toggle(false);clock=Number(el('seek').value)*duration/1000;paint()};
  for(const btn of document.querySelectorAll('.tab-btn'))btn.addEventListener('click',()=>{
    cancelAnimationFrame(request);previous=0;
    if(btn.dataset.tab==='fx'){
      if(!item)el('list').querySelector('[data-fx=huoji]').click();
      request=requestAnimationFrame(loop);
    }
  });
})();

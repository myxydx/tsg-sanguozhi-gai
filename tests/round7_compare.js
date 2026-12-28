// Run with saved pre-tuning checkpoints. Late battles swap in Zhuge Liang and compatible gear.
const {walkEnvironment}=require('./e2e_playthrough_bot');
const fs=require('fs'),assert=require('assert');
const results=[],extra=process.argv[2]==='extra';
for(const seed of [2026,1226])for(const id of ['guandu','chibi','qishan','changan','xuchang','jianye']){
 if(extra&&!['chibi','jianye'].includes(id))continue;
 const base=JSON.parse(fs.readFileSync('dist/round4/'+seed+'/'+id+'-before.json'));
 const late=base.reserves.some(u=>u.id==='zhugeliang');
 for(const form of extra?(id==='chibi'?['rain','clear']:['san','jiangwei']):late?['san','yulin','bagua','swap']:['san','yulin']){
  const row={seed,id,form,lv:base.teamLv,wins:0,turns:0,first:{}};
    const {T,ctx,fight}=walkEnvironment(false,seed);
  for(let i=0;i<5;i++){
   let randomSeed=seed+i*47;
   Math.random=()=>((randomSeed=(Math.imul(randomSeed,1664525)+1013904223)>>>0)/4294967296);
   const s=structuredClone(base),B=T.Battle,G=T.Game;
   G.ctx=ctx;G.state=s;G.scene='battle';
   if(late){
    const k=s.reserves.findIndex(u=>u.id==='zhugeliang');
    const z=s.reserves[k],out=s.party[2];
    for(const slot of ['helmet','armor','shield','mount'])if(!out.equip[slot]||T.canUnitEquipItem(z,T.ITEMS[out.equip[slot]]).ok)
      [z.equip[slot],out.equip[slot]]=[out.equip[slot],z.equip[slot]];
    T.syncLegacyEquipFields(z);
    [s.reserves[k],s.party[2]]=[out,z];
    s.strategistId='zhugeliang';
   }
   if(form==='swap')[s.party[1],s.party[4]]=[s.party[4],s.party[1]];
   if(form==='jiangwei'){
    const k=s.reserves.findIndex(u=>u.id===form),z=s.reserves[k],out=s.party[4];
    assert(z.lv===out.lv&&out.id==='chengyuanzhi');
    for(const slot of T.EQUIP_SLOTS)if(out.equip[slot]&&T.canUnitEquipItem(z,T.ITEMS[out.equip[slot]]).ok){
     [z.equip[slot],out.equip[slot]]=[out.equip[slot],z.equip[slot]];
     [z.equipPlus[slot],out.equipPlus[slot]]=[out.equipPlus[slot],z.equipPlus[slot]];
    }
    T.syncLegacyEquipFields(z);
    [s.reserves[k],s.party[4]]=[out,z];
   }
   if(form!=='swap')assert(T.castFormation(s,T.FORMATIONS[extra?'san':form]).ok,form);
   G.transition=null;G.banterQueue=[];G.storyEpitaphQueue=[];
   let won=false;
   B.start(s,T.TOWNS[id].garrison.map(u=>T.createGeneral(u.id,u.lv)),{isSiege:true,townId:id},res=>{won=res.won===true;G.scene='world'});
   if(extra&&id==='chibi')B.weather=form;
   fight(T,G,ctx,{label:id,maxSteps:24000});
   row.wins+=Number(won);row.turns+=B.turnNum;
   const first=B.firstLoss||'-';row.first[first]=(row.first[first]||0)+1;
  }
  results.push(row);console.log(id,form,row.wins,row.turns/5,row.first);
 }
}
fs.writeFileSync('dist/round7-'+(process.argv[2]||'after')+'.json',JSON.stringify(results,null,2));
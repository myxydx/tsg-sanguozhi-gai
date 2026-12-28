'use strict';
// Optional local snapshots, independent of the release suite.
const {walkEnvironment}=require('./e2e_playthrough_bot');
for(const id of ['guandu','chibi','qishan','changan','xuchang','jianye']){
  const base=require('../dist/round4/2026/'+id+'-before.json');
  for(const swap of id==='guandu'?[false,true]:[false]){
    let turns=0,losses=0;
    for(let i=0;i<5;i++){
      const {T,ctx,fight}=walkEnvironment(false,2026);
      let seed=2026+i*47;
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      const s=structuredClone(base), B=T.Battle,G=T.Game,t=T.TOWNS[id];
      if(swap){
        const k=s.party.findIndex(u=>u.id==='guanyu');
        [s.party[k],s.reserves[0]]=[s.reserves[0],s.party[k]];
      }
      Object.assign(G,{ctx,state:s,scene:'battle',transition:null,banterQueue:[],storyEpitaphQueue:[]});
      let result;
      B.start(s,T.createSiegeEnemies(t,s),{isSiege:true,townId:id},r=>{result=r;G.scene='world'});
      fight(T,G,ctx,{label:id,maxSteps:24000});
      if(!result)throw Error(id+' incomplete');
      losses+=Number(result.won!==true);
      turns+=B.turnNum;
    }
    console.log(id,swap?'替换关羽':'原队',turns/5,losses);
  }
}

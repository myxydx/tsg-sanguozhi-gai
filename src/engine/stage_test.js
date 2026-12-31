// Test links open in a fresh tab. Install storage isolation before Game.init.
(function(T){
  const params=new URLSearchParams(location.search);
  const ids='qingfeng guangzong sishui hulao luoyang guandu xuzhou xinye jiangxia chibi jingzhou chengdu hanzhong qishan wuzhang changan xuchang jianye'.split(' ');
  const id=params.get('stage'),route=params.get('route')==='if'?'if':'history';
  const active=ids.includes(id);
  T.StageTest={ids,active,id,route};
  if(!active)return;
  const store=new Map();
  T.StorageAdapter.setBackend({
    getItem:k=>store.get(String(k))??null,
    setItem(k,v){store.set(String(k),String(v));return true},
    removeItem(k){store.delete(String(k));return true},
    keys:()=>[...store.keys()],isPersistent:()=>false
  },'stage-test');
  T.SteamBridge=null;
  const label=document.getElementById('btnDebug');
  if(!label)return;
  label.hidden = false;
  label.dataset.test='active';
  label.textContent='临时测试';
  document.title='【临时测试】'+document.title;
  const script=document.createElement('script');
  script.src='src/data/debug_stages.js';
  const ready=new Promise(resolve=>{
    script.onload=()=>resolve(true);script.onerror=()=>resolve(false);
  });
  document.head.appendChild(script);
  window.addEventListener('load',async()=>{
    const G=T.Game,W=T.WorldScene;
    try{
      if(!await ready)throw Error('关卡数据未载入');
      const bytes=Uint8Array.from(atob(T.debugStages),c=>c.charCodeAt(0));
      delete T.debugStages;
      const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      const {state:s,prevX,prevY}=(await new Response(stream).json())[route][id],town=T.TOWNS[id];
      if(!town||!s?.party?.length||s.townOwners[id]==='shu')throw Error('关卡快照无效');
      s.fastTravelUnlocked=true;s.debugUnlockAll=true;
      G.state=s;G.scene='world';G.transition=null;
      T.SETTINGS.difficulty=s.difficulty;
      W.enter(s);W.prevX=prevX;W.prevY=prevY;W.pendingTown=town;W.confirmIdx=0;W.mode='siegeConfirm';
      G.syncWorldBGM();
      G.toast((route==='if'?'IF':'正史')+' · '+town.name+' · 临时测试，刷新重置');
    }catch(e){alert('关卡测试启动失败，请使用新版 Chrome 或 Edge。'+e.message)}
  });
})(window.TSG);

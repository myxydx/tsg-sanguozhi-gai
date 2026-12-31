(function(T){
  const board=document.getElementById('tile-board'),r=T.Renderer;
  let grid;
  function group(name){
    const head=document.createElement('h3');
    head.textContent=name;head.style.color='#eccb83';
    grid=document.createElement('div');
    grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(125px,1fr));gap:10px';
    board.append(head,grid);
  }
  function tile(name,paint){
    const c=document.createElement('canvas'),div=document.createElement('div');
    div.style.cssText='text-align:center;background:#221e19;border:1px solid #534129;color:#eee0c6;padding:4px 3px 10px;border-radius:5px';
    c.width=c.height=64;
    c.style.cssText='display:block;margin:auto;width:112px;image-rendering:pixelated';
    const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
    paint(ctx);div.append(c,document.createTextNode(name));grid.append(div);
  }
  group('战斗指示与地宫机关');
  for(const [id,name] of Object.entries({target:'选中敌军',ally:'我军目标',up:'上行石阶',down:'下行石阶',exit:'洞口',switch:'机关待启',on:'机关已启'})){
    tile(name,c=>r.drawMark(c,id,16,16));
  }
  group('城池、村寨与关隘');
  for(const t of Object.values(T.TOWNS)){
    const tier=T.getTownFortTier(t);
    tile(t.name,c=>r.drawTile(c,tier==='village'?'V':tier==='pass'?'G':'C',16,23,400,t.defaultOwner,t.x,t.y,t));
  }
  group('地貌与道路');
  for(const [ch,name] of Object.entries({'.':'平原','=':'道路','~':'江海','B':'桥梁','T':'林地','^':'山脉','D':'山洞'}))
    tile(name,c=>r.drawTile(c,ch,16,16,400));
  group('基础地块原图');
  for(const key of Object.keys(T.Sprites.TILES))tile(key,c=>T.Sprites.drawTile(c,key,16,16,2));
  group('装备与道具');
  for(const it of Object.values(T.ITEMS))tile(it.name,c=>T.drawGearPixel(c,it,4,4,56));
})(window.TSG);

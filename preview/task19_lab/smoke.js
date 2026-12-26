const fs=require('fs'),vm=require('vm'),assert=require('assert');
const nodes={},element=()=>({selectedIndex:0,getContext:()=>new Proxy({},{get:(o,k)=>o[k]||(()=>{})}),toDataURL:()=>'data:'});
let frame;const ctx={window:{},document:{createElement:element,getElementById:id=>nodes[id]||=element()},performance:{now:()=>0},requestAnimationFrame:f=>frame=f};
vm.runInNewContext(fs.readFileSync('director.js','utf8'),ctx);ctx.TSG=ctx.window.TSG;
vm.runInNewContext(fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0],ctx);
nodes.speed={value:1};nodes.move={value:'strike'};nodes.go.onclick();frame(100);nodes.go.onclick();frame(160);frame(450);assert(nodes.meter.textContent.endsWith(' 1'));nodes.loop.onclick();frame(100);frame(180);frame(1200);frame(1500);assert(nodes.meter.textContent.endsWith(' 3'));console.log('Mock canvas PASS')

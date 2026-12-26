global.window={};require('./director.js');
const d=window.TSG.DirectorLab,assert=require('node:assert/strict');
for(const key in d.times){
 for(const step of [8,16,33,72,500]){
 let n=0;for(let ms=0;ms<1000;ms+=step)n+=Number(d.crossed(key,ms,ms+step));assert.equal(n,1)
 }
 assert.equal(d.pose(key,999).x,0);assert.equal(d.pose(key,999).frame,0)
}
assert.equal(d.music({boss:true,epitaph:true}),'epitaph');
assert.equal(d.music({fight:true,boss:true}),'boss');
assert.equal(d.music({}),'world');console.log('PASS')

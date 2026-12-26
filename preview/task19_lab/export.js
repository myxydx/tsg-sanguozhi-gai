// Headless export for the integer rectangles used by sheet(). Run only with the supplied index.html.
const fs=require('fs'),vm=require('vm'),z=require('zlib'),assert=require('assert');
function u(n){const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(type,data){let b=Buffer.concat([Buffer.from(type),data]);return Buffer.concat([u(data.length),b,u(z.crc32(b))])}
function raster(){
 const pixels=Buffer.alloc(385*48);
 let x=0,y=0;
 return {pixels,getContext(){return this},save(){},restore(){x=y=0},translate(a,b){x+=a;y+=b},fillRect(l,t,w,h){
 const color=parseInt(this.fillStyle.slice(1),16)*256+255;
 for(let j=t+y;j<t+y+h;j++)for(let i=l+x;i<l+x+w;i++){assert(i>=0&&i<96&&j>=0&&j<48);pixels.writeUInt32BE(color,385*j+1+i*4)}
 },png(){return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([u(96),u(48),Buffer.from([8,6,0,0,0])])),chunk('IDAT',z.deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))])}}
}
const doc=fs.readFileSync('index.html','utf8');
const ctx={document:{createElement:raster}};
vm.runInNewContext(doc.slice(doc.indexOf('function sheet'),doc.indexOf('let hero')),ctx);
fs.mkdirSync('samples',{recursive:true});
for(let h=0;h<3;h++)for(let k=0;k<4;k++)for(let a=0;a<3;a++){
 const s=ctx.sheet(h,k,a);fs.writeFileSync('samples/unit_'+h+k+a+'_2f.png',s.png())
}

(function(w){
'use strict';
const T=w.TSG=w.TSG||{};
const times={strike:[360,144],heavy:[360,182],cast:[440,255],thrust:[360,126]};
function pose(kind,ms,side=1){
 const [length,hit]=times[kind]||times.strike;
 const p=Math.min(1,Math.max(0,ms/length)),r=hit/length;
 const a=kind==='cast'?2:kind==='thrust'?11:kind==='heavy'?6:8;
 const wind=kind==='heavy'?4:2;
 const v=p<r*.55?-wind*p/(r*.55):p<r?-wind+(a+wind)*(p-r*.55)/(r*.45):a*Math.pow((1-p)/(1-r),2);
 const d=ms-hit;
 return {x:side*Math.round(v),y:kind==='cast'?-Math.round(3*Math.sin(p*Math.PI)):0,frame:+(p>r*.55&&p<.76),recoil:side*(d<0?0:d<40?4:d<92?2:0),flash:d>=0&&d<42,hit,length};
}
function crossed(kind,before,now){const h=pose(kind,0).hit;return before<h&&now>=h}
function music(s){
 if(s.epitaph)return 'epitaph';
 if(s.ending)return 'ending_hist';
 if(s.boss)return 'boss';
 if(s.fight)return 'battle';
 if(s.chapter)return 'chronicle';
 if(s.cave)return 'dungeon';
 return s.title?'title':'world';
}
T.DirectorLab={times,pose,crossed,music};
})(window);

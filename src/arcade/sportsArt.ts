import {Art,ink,ivory,amber,mint,pink,rand} from './pixel'

// Shared sprites for match play, club selection and the illustrated covers.
export function football(p:Art,x:number,y:number,r:number,t:number){
 p.at(x,y,r/12,()=>{
   p.oval(0,0,13,13,ink);p.oval(0,0,12,12,'#aabde1');p.oval(-1,-2,11,10,ivory)
   p.c.rotate(t)
   p.slab(-4,-4,8,8,ink,2)
   for(let i=0;i<5;i++){
     p.box(-1,-9,1,6,'#4e5684');p.slab(-3,-12,6,5,ink,1);p.c.rotate(Math.PI*.4)
   }
 })
}
export function athlete(p:Art,x:number,y:number,s:number,dir:number,t:number,jersey:string,stripe:string,walk:number,action:number,variant=0,racket=false){
 const swing=Math.sin(t*16)*walk
 const skin=['#ffbb7a','#d8855c','#9e5745','#f2a55c'][variant%4]
 const hair=[ink,'#38203b','#682934','#46283a','#d98b32'][variant%5]
 p.at(x,y,s,()=>{
   for(const side of [-1,1]){
     const foot=side*3+swing*side*4+(side>0?action*5:0),lift=Math.abs(swing*2)+(side>0?action*5:0)
     p.line(side*2-1,-10,foot-1,-3-lift,ink,4)
     p.line(side*2,-10,foot,-3-lift,ivory,2)
     p.box(foot-1,-3-lift,6,3,ink);p.box(foot+1,-2-lift,4,1,stripe)
   }
   p.slab(-6,-13,13,6,ink,1);p.box(-5,-12,11,3,'#384063')
   const bob=Math.abs(swing)*1.8
   p.at(0,-bob,1,()=>{
     p.slab(-7,-22,15,12,ink);p.box(-5,-21,11,9,jersey)
     p.box(-4,-20,3,8,stripe);p.box(2,-19,3,2,stripe);p.box(-5,-13,11,2,'#27183d40')
     for(const d of [-1,1]){
       const dx=d*(8-swing*2)+(d>0?action*3:0),dy=-14+2*d*swing-(d>0?action*7:0)
       p.line(d*5-1,-20,dx-2,dy,ink,4);p.line(d*5,-19,dx-1,dy,jersey,2)
       p.box(dx-1,dy,3,3,skin)
       if(d===1&&racket)p.at(dx,dy,1,()=>{
         p.c.rotate(.8-action*1.16)
         shuttleRacket(p,0,0,.79,stripe)
       })
     }
     p.slab(-8,-34,18,15,ink,3);p.slab(-7,-32,16,12,skin,2)
     p.slab(-8,-35,18,8,hair);p.box(-7,-31,4,8,hair);p.box(-3,-29,5,2,hair)
     p.box(-5,-34,8,2,'#ffffff38')
     if(variant%3===1)p.slab(-10,-38,9,7,hair)
     if(variant%3===2)p.box(-7,-31,16,2,stripe)
     for(const u of [-1,5]){p.box(u,-26,3,4,ivory);p.box(u+1,-26,2,4,ink)}
     p.box(2,-22,3,1,'#9b4843')
   })
 },dir)
}
export function shuttleRacket(p:Art,x:number,y:number,s:number,c:string){
 p.at(x,y,s,()=>{
   p.box(-2,-17,4,21,ink);p.box(-1,-16,2,15,ivory);p.box(-1,-4,2,7,c)
   p.oval(0,-23,10,12,ink);p.oval(0,-23,9,11,c);p.oval(0,-23,7,9,'#293569')
   for(let j=-1;j<=1;j++){p.box(j*4,-30,1,15,'#bbc9f5');p.box(-6,j*4-23,13,1,'#bbc9f5')}
 })
}
export function shuttle(p:Art,x:number,y:number,angle:number,s=1){
 p.at(x,y,s,()=>{
   p.c.rotate(angle)
   for(let i=-2;i<=2;i++)p.line(-10,i*2,0,0,i%2?'#a4ddff':ivory,2)
   p.box(-11,-4,2,10,ivory);p.box(-4,-2,2,6,pink)
   p.oval(1,0,3,3,ink);p.oval(1,0,2,2,amber)
 })
}
export function pin(p:Art,x:number,y:number,s:number,lean=0){
 p.at(x,y,s,()=>{
   p.c.rotate(lean)
   for(const [r,col] of [[1,ink],[0,'#aebee9']] as const){
     p.oval(0,-9,6+r,10+r,col);p.box(-3-r,-26,7+2*r,17,col);p.oval(0,-27,4+r,5+r,col)
   }
   p.oval(-1,-10,4,8,ivory);p.oval(-1,-27,3,4,ivory);p.box(-3,-26,5,15,ivory)
   p.box(-3,-23,7,3,'#f13562');p.box(-3,-18,7,2,'#f13562')
 })
}
export function bowlingBall(p:Art,x:number,y:number,r:number,t:number){
 p.at(x,y,r/17,()=>{
   p.oval(0,0,18,18,ink);p.oval(0,0,17,17,'#421457');p.oval(-1,-2,16,14,'#9d2ad9')
   p.oval(-4,-6,11,9,'#fc54af')
   for(let i=-12;i<12;i++)p.box(i,Math.sin(t+i*.18)*5+2,1,3,'#f69fff')
   p.box(-10,-10,5,3,ivory);p.box(-12,-7,3,3,ivory)
   p.c.rotate(t)
   for(const [a,b] of [[4,-10],[10,-6],[3,-1]])p.oval(a,b,2,2,ink)
 })
}
export function jet(p:Art,x:number,y:number,s:number,t:number,foe=0,tilt=0){
 const col=foe?[pink,amber,'#cf73ff'][(foe-1)%3]:mint
 p.at(x,y,s,()=>{
   if(foe)p.c.rotate(Math.PI)
   p.c.rotate(tilt)
   p.halo(0,14,19,col+'59')
   for(const k of [-1,1])p.at(0,0,1,()=>{
     const flame=4+3*Math.sin(37*t+k)
     p.box(3,11,4,flame+5,foe?pink:'#319cff');p.box(4,10,2,flame+3,ivory)
     p.box(12,1,3,10,ink);p.box(13,0,1,8,amber)
     for(let i=0;i<8;i++){
       const a=i*2,b=-6+i*2
       p.box(a,b,3,16-i,ink);p.box(a,b+2,2,12-i,foe?'#823c6e':'#527abe')
       p.box(a,b+2,2,3,foe?col:ivory)
       p.box(a,b+6,2,2,col)
     }
     p.slab(2,-6,6,20,ink);p.box(3,-4,4,15,'#7287b0')
     p.box(4,-2,2,12,col);p.box(7,9,4,5,ink);p.box(7,11,3,2,col)
   },k)
   p.slab(-4,-13,9,26,ink);p.box(-2,-17,5,21,ink)
   p.box(-2,-12,5,22,foe?col:ivory);p.box(-1,-16,3,10,ivory)
   p.slab(-2,-8,5,10,'#1a2450',1);p.box(-1,-7,3,6,'#2aa6df');p.box(-1,-7,1,4,ivory)
   p.box(-1,4,3,8,col)
 })
}
export function stand(p:Art,top:number,bottom:number,time:number,home:string,away:string){
 p.box(0,top,p.w,bottom-top,'#211a40')
 for(let j=0;j<3;j++){
   const y=top+(bottom-top)*(j+.5)/3
   for(let i=0;i<p.w/8;i++){
     const v=i+j*41,x=i*8+4*(j%2),ry=y+Math.sin(v+time*4)*1.5
     p.box(x,ry,6,5,rand(v)<.5?(x<p.w/2?home:away):'#534374')
     p.box(x+1,ry-4,4,4,rand(v+4)<.52?'#bd715c':'#ffba80')
     p.box(x+1,ry-4,4,1,ink)
     if(rand(v*4)>.77)p.box(x-2,ry-7,1,8,ivory)
     if(Math.sin(time*3+v*5)>.998)p.star(x,ry,4,ivory)
   }
 }
 p.box(0,bottom,p.w,4,ink)
 for(let j=0;j<p.w;j+=16)p.box(j,bottom+1,12,2,j<p.w/2?home:away)
}

import {Art,amber,ivory,ink,mint,pink,clamp,stars,rand} from './pixel'
import {Game,type Action,type Point} from './game'
import {arcadeCue} from '../sound'

const W=460,H=230,R=8
const pockets=[0,W/2,W].flatMap(x=>[0,H].map(y=>({x,y})))
const colors=[ivory,'#ffbe16','#4581ed','#ec3448','#a54de1','#ff7124','#139460','#a92e67','#191932']
const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)
const group=(n:number)=>n===0||n===8?0:n<8?1:2
const side=['Bebas','Polos','Garis']
type Orb=Point&{n:number,vx:number,vy:number,out:boolean}
function rack(){
 const list:Orb[]=[{x:106,y:H/2,n:0,vx:0,vy:0,out:false}]
 const order=[1,9,2,10,8,3,4,11,5,12,13,6,14,15,7]
 for(let i=0;i<5;i++)for(let j=0;j<=i;j++)list.push({x:320+i*14.05,y:H/2+(j-i/2)*16.17,n:order[list.length-1],vx:0,vy:0,out:false})
 return list
}
export function orb(p:Art,x:number,y:number,n:number,r:number){
 const col=colors[n>8?n-8:n]
 p.oval(x+1,y+2,r+1,r,'#0424378a');p.oval(x,y,r+.6,r+.6,ink)
 p.oval(x,y,r,r,n>8?ivory:col)
 if(n>8)for(let j=-Math.floor(r*.53);j<=r*.53;j++){
   const d=Math.sqrt(r*r-j*j)
   p.box(x-d,y+j,2*d,1,col)
 }
 p.oval(x,y+r*.64,r*.72,r*.26,'#190d3940')
 if(n){
   p.oval(x,y,r*.56,r*.56,ivory)
   p.c.fillStyle=ink;p.c.textAlign='center';p.c.textBaseline='middle'
   p.c.font='bold '+Math.round(r*(n>9?.89:1.13))+'px monospace'
   p.c.fillText(String(n),x,y+.7)
 }
 p.box(x-r*.62,y-r*.63,r*.34,r*.27,'#ffffffcc')
}
export class Pool extends Game{
 private balls=rack()
 private cpu=false
 private mine=0
 private moving=false
 private angle=.008
 private down:Point|null=null
 private power=0
 private charge=0
 private think=0
 private first=-1
 private fallen:number[]=[]
 private target=0
 private info='Pecahkan susunan bola'
 private notice=0
 private clickAt=0
 private shotAge=0
 private get vertical(){return this.h>this.w}
 private get size(){return this.vertical?Math.min((this.h-108)/W,(this.w-54)/H):Math.min((this.w-54)/W,(this.h-106)/H)}
 private get cue(){return this.balls[0]}
 private get team(){return this.mine===0?0:this.cpu?3-this.mine:this.mine}
 private aimFor(team:number){return team&&this.balls.every(b=>b.out||group(b.n)!==team)?8:team}
 private valid(n:number,target=this.target){return target===8?n===8:n>0&&!!group(n)&&(!target||target===group(n))}
 constructor(p:Art){super(p);this.badge='Skor'}
 private coords(x:number,y:number){
   const a=(x-this.mid)/this.size,b=(y-this.h/2)/this.size
   return {x:W/2+(this.vertical?-b:a),y:H/2+(this.vertical?a:b)}
 }
 input(i:number,type:Action,x:number,y:number){
   if(this.moving||this.cpu)return
   if(type==='cancel'){this.down=null;this.power=this.charge=0;return}
   if(i===-1){
     const pt=this.coords(x,y),b=this.cue
     if(type==='start'){
       if(dist(b,pt)<31)this.down=pt
       else this.angle=Math.atan2(pt.y-b.y,pt.x-b.x)
     }
     if(!this.held.has(-1)&&type==='move')return
     if(!this.down){
       if(type==='move')this.angle=Math.atan2(pt.y-b.y,pt.x-b.x)
       return
     }
     const dx=this.down.x-pt.x,dy=this.down.y-pt.y
     if(Math.hypot(dx,dy)>3)this.angle=Math.atan2(dy,dx)
     this.power=clamp(Math.hypot(dx,dy)/87)
     if(type==='end'){
       if(this.power>.095)this.shoot()
       this.power=0;this.down=null
     }
   }else if(i===1){
     if(type==='start')this.charge=0
     if(type==='end')this.shoot()
   }else if(type==='start')this.angle+=(i-1)*.007
 }
 private shoot(){
   const v=285+clamp(this.power||.57)*760,b=this.cue
   b.vx=Math.cos(this.angle)*v;b.vy=Math.sin(this.angle)*v
   this.target=this.aimFor(this.team);this.shotAge=0;this.moving=this.running=true
   this.fallen=[];this.first=-1;this.down=null;this.power=this.charge=0
   this.notice=0;arcadeCue('clack',.7)
 }
 private plan(){
   const b=this.cue,targets=this.balls.filter(q=>!q.out&&this.valid(q.n,this.aimFor(this.team)))
   const blocked=(a:Point,z:Point,obj:Orb)=>{
     const dx=z.x-a.x,dy=z.y-a.y
     return this.balls.some(q=>{
       if(q.out||q===obj||q===b)return false
       const t=clamp(((q.x-a.x)*dx+(q.y-a.y)*dy)/(dx*dx+dy*dy||1))
       return Math.hypot(a.x+dx*t-q.x,a.y+dy*t-q.y)<2*R
     })
   }
   let best=Infinity,aim:Point=targets[0]
   for(const o of targets){
     const fallback=1200+dist(b,o)+(blocked(b,o,o)?500:0)
     if(fallback<best){best=fallback;aim=o}
     for(const hole of pockets){
       const d=dist(o,hole),ux=(hole.x-o.x)/d,uy=(hole.y-o.y)/d
       const ghost={x:o.x-ux*R*2,y:o.y-uy*R*2}
       const cos=((ghost.x-b.x)*ux+(ghost.y-b.y)*uy)/(dist(b,ghost)||1)
       if(cos<.33||blocked(b,ghost,o)||blocked(o,hole,o))continue
       const score=dist(b,ghost)+d+125/cos
       if(score<best){best=score;aim=ghost}
     }
   }
   this.angle=Math.atan2(aim.y-b.y,aim.x-b.x)+(Math.random()-.5)*.018
   this.power=.38+Math.random()*.33
 }
 private settle(){
   this.moving=false
   const foul=this.cue.out||!this.valid(this.first)
   if(this.fallen.includes(8)){
     const win=(this.target===8&&!foul)!==this.cpu
     if(win)this.score+=500
     this.end(win?'Meja milikmu!':'NPC menang',this.target!==8?'Bola 8 masuk terlalu awal':foul?'Pelanggaran saat bola 8 masuk':'Bola 8 masuk terakhir',win)
     return
   }
   if(!foul&&!this.mine&&this.fallen.length){
     const g=group(this.fallen[0])
     this.mine=this.cpu?3-g:g
   }
   const kept=this.fallen.filter(n=>group(n)===this.team).length
   const again=!foul&&kept>0
   if(again&&!this.cpu)this.score+=100*kept
   if(!again)this.cpu=!this.cpu
   if(this.cue.out){
     const b=this.cue
     for(let j=0;j<130;j++){
       b.x=106+Math.floor(j/11)*23;b.y=H/2+(j%11-5)*19
       if(this.balls.every(o=>o.out||dist(b,o)>2*R+1))break
     }
     b.out=false
   }
   this.info=foul?'Pelanggaran':again?'Masuk! Lanjut':'Ganti giliran'
   this.notice=1.06;this.think=1.62
   if(this.cpu)this.plan()
   else this.angle=Math.atan2(H/2-this.cue.y,W/2-this.cue.x)
 }
 private physics(dt:number){
   this.shotAge+=dt
   const drag=Math.exp(-1.47*dt)
   let rolling=false
   for(const b of this.balls){
     if(b.out)continue
     b.x+=dt*b.vx;b.y+=dt*b.vy;b.vx*=drag;b.vy*=drag
     if(pockets.some(h=>dist(h,b)<14)){
       b.out=true;b.vx=b.vy=0;this.fallen.push(b.n);arcadeCue('pocket',.9+b.n*.034);continue
     }
     if(b.x<R||b.x>W-R){b.x=clamp(b.x,R,W-R);b.vx*=-.88}
     if(b.y<R||b.y>H-R){b.y=clamp(b.y,R,H-R);b.vy*=-.88}
     if(Math.hypot(b.vx,b.vy)<4.5)b.vx=b.vy=0
     else rolling=true
   }
   for(let i=0;i<this.balls.length;i++){
     const a=this.balls[i]
     if(a.out)continue
     for(let j=i+1;j<this.balls.length;j++){
       const b=this.balls[j]
       if(b.out)continue
       const d=dist(a,b)||.01
       if(d>=R*2)continue
       const x=(b.x-a.x)/d,y=(b.y-a.y)/d,push=(2*R-d)/2
       a.x-=push*x;a.y-=push*y;b.x+=push*x;b.y+=push*y
       const impulse=.975*((a.vx-b.vx)*x+(a.vy-b.vy)*y)
       if(impulse<=0)continue
       if(i===0&&this.first===-1)this.first=b.n
       a.vx-=impulse*x;a.vy-=impulse*y;b.vx+=impulse*x;b.vy+=impulse*y
       if(impulse>24&&this.time>this.clickAt){arcadeCue('clack',1+rand(j)*.58);this.clickAt=this.time+.065}
     }
   }
   if(!rolling||this.shotAge>4)this.settle()
 }
 draw(dt:number){
   const {art:p,w,h,mid,size:s,cue:b}=this
   this.notice-=dt
   if(this.moving){
     const steps=Math.ceil(dt*240)
     for(let i=0;i<steps&&this.moving;i++)this.physics(dt/steps)
   }else if(this.cpu){
     this.think-=dt;if(this.think<0)this.shoot()
   }else{
     this.angle+=(+this.held.has(2)-+this.held.has(0))*dt*.61
     if(this.held.has(1)){this.charge+=dt;this.power=.23+.77*Math.abs(Math.sin(this.charge*2))}
   }
   const turn=this.cpu?'NPC':'Kamu',who=this.aimFor(this.team)
   this.status=turn+' · '+(who===8?'Bola 8':side[who])
   this.hint=this.moving?'Tunggu bola berhenti':this.cpu?'NPC membidik…':this.down?'Tarik lalu lepas untuk menyodok':'Ketuk sasaran, tahan & lepas Sodok'
   p.shade(0,h,'#181536','#4d2652','#161333');stars(p,this.time,h)
   p.halo(mid,h/2,h*.76,'#135a68aa')
   p.at(mid,h/2,s,()=>{
     if(this.vertical)p.c.rotate(-Math.PI/2)
     p.c.translate(-W/2,-H/2)
     for(const [k,c] of [[24,ink],[21,'#be7045'],[18,'#6d3034'],[10,amber],[8,'#075054'],[0,'#107364']] as const)p.slab(-k,-k,W+k*2,H+k*2,c,12)
     p.halo(W/2,H*.4,174,'#42e39a66')
     for(let k=0;k<220;k++)p.box(rand(k)*W,rand(22+k)*H,2,1,'#bdffed28')
     for(let k=1;k<8;k++)for(const d of [-15,H+15]){
       if(k!==4)p.star(W*k/8,d,2,ivory)
       if(k<4)p.star(d<0?-15:W+15,H*k/4,2,ivory)
     }
     for(const h of pockets){
       p.oval(h.x,h.y,15,15,'#744130');p.oval(h.x,h.y,13,13,ink);p.oval(h.x,h.y,9,9,'#080d21')
     }
     if(!this.moving&&!b.out){
       const dx=Math.cos(this.angle),dy=Math.sin(this.angle)
       for(let i=13;i<510;i+=6){
         const x=b.x+i*dx,y=b.y+i*dy
         if(x<R||x>W-R||y<R||y>H-R||this.balls.some(q=>!q.out&&q!==b&&dist(q,{x,y})<2*R))break
         p.oval(x,y,1,1,ivory)
       }
       p.at(b.x,b.y,1,()=>{
         p.c.rotate(this.angle)
         p.box(-139-this.power*24,-3,124,6,ink);p.box(-136-this.power*24,-2,121,4,'#f7b761')
         p.box(-130-this.power*24,-2,49,4,'#9d354b');p.box(-30-this.power*24,-2,15,4,ivory)
       })
     }
     for(const a of this.balls)if(!a.out)p.at(a.x,a.y,1,()=>{
       if(this.vertical)p.c.rotate(Math.PI/2)
       orb(p,0,0,a.n,R)
     })
   })
   const max=Math.min(15,(w-133)/15)
   for(let i=0;i<2;i++){
     const x=i?w-5:5,team=this.mine?i?3-this.mine:this.mine:i+1
     const remain=this.balls.filter(o=>group(o.n)===team&&!o.out)
     p.text(this.mine?(i?'NPC':'Kamu'):side[team],x,15,17,i?pink:mint,52,i?'right':'left')
     remain.forEach((q,j)=>orb(p,x+(i?-1:1)*(47+j*max),15,q.n,max*.42))
   }
   if(this.power&&!this.moving)this.bar(mid-61,h-18,122,this.power,amber)
   else p.text(this.notice>0||!this.running?this.info:turn+' • '+(who===8?'Bola 8':side[who]),mid,h-15,19,amber)
 }
}

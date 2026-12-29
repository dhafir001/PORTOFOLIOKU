import {Art,amber,mint,ivory,ink,pink,clamp,rand,stars} from './pixel'
import {bowlingBall,pin} from './sportsArt'
import {Game,type Action} from './game'
import {arcadeCue,play} from '../sound'

// A bonus stays blank until the following one or two deliveries are known.
export function bowlingScores(frames:number[][]){
 const rolls=frames.flat(),totals:number[]=[]
 let k=0,total=0
 for(let f=0;f<10;f++){
   const strike=rolls[k]===10,spare=!strike&&rolls[k]+rolls[k+1]===10
   const count=strike||spare?3:2
   if(k+count>rolls.length)break
   total+=rolls[k]+rolls[k+1]+(count===3?rolls[k+2]:0)
   totals.push(total);k+=strike?1:2
 }
 return totals
}
function rack(){
 return Array.from({length:10},(_,id)=>{
   const row=Math.floor((Math.sqrt(id*8+1)-1)/2)
   return {x:(id-row*(row+1)/2-row/2)*27,z:520+row*24,vx:0,vz:0,fall:0,spin:1}
 })
}
export class Bowling extends Game{
 private pins=rack()
 private frames:number[][]=[[]]
 private mode:'aim'|'roll'|'settle'|'show'='aim'
 private x=0
 private z=0
 private spin=0
 private angle=0
 private aimed=false
 private remainder=0
 private get guide(){return .082*Math.sin(this.time*2.54+.71)}
 private speed=0
 private vx=0
 private age=0
 private gutter=false
 private charge=0
 private msg=''
 private drag:{x:number,y:number,at:number}|null=null
 private fresh=false
 private next=false
 private final=false
 private strikes=0
 private get lane(){return Math.min(this.w*.4,this.h*.51)}
 private get f(){return this.frames.length-1}
 private get rolls(){return this.frames[this.f]}
 private get factor(){return .68+.31*Math.sin(this.charge*4.6-.2)}
 private view(x:number,z:number){
   const a=clamp(z/670,0,1.1),k=1-.585*a
   return {x:this.mid+x/80*this.lane*k,y:this.h*.889-(this.h*.889-72)*a,s:k*this.lane/87}
 }
 input(i:number,type:Action,x:number,y:number){
   if(this.mode!=='aim')return
   if(type==='cancel'){this.charge=0;this.drag=null;return}
   if(i===-1){
     if(type==='start'){
       this.drag={x,y,at:this.time}
       this.x=clamp((x-this.mid)*80/this.lane,-66,66)
     }
     if(!this.drag)return
     const dx=x-this.drag.x,dy=this.drag.y-y
     this.aimed=true
     this.angle=clamp(dx/this.lane*.5,-.21,.21)
     if(type==='end'){
       if(dy>22)this.launch(clamp(dy/this.h/Math.max(.14,this.time-this.drag.at)*.8,.46,1))
       this.drag=null
     }
   }else if(i===1&&type==='end')this.launch(this.factor)
   else if(type==='start'){
     if(i===1)this.charge=0
     if(i===0||i===2)this.x=clamp(this.x+(i-1)*3,-66,66)
     if(i===3){this.spin=this.spin===0?1:this.spin===1?-1:0;arcadeCue('pin',1.25)}
   }
 }
 private launch(k:number){
   if(!this.aimed)this.angle=this.guide
   this.remainder=0
   this.speed=335+360*k;this.vx=this.angle*this.speed
   this.mode='roll';this.age=0;this.running=true
   arcadeCue('roll',.8+k*.42)
 }
 private step(dt:number){
   this.age+=dt
   if(this.mode==='roll'){
     this.z+=this.speed*dt
     this.vx+=this.spin*dt*104
     this.x+=this.vx*dt
     if(Math.abs(this.x)>77||this.gutter){
       this.gutter=true;this.x=Math.sign(this.x)*86;this.vx=0
     }
     if(this.z>652){this.mode='settle';this.age=0}
   }
   let sounded=false
   for(const [i,a] of this.pins.entries()){
     a.x+=a.vx*dt;a.z+=a.vz*dt
     a.vx*=Math.exp(-dt*7);a.vz*=Math.exp(-dt*7)
     if(a.fall>0)a.fall+=dt
     if(a.fall>.62||Math.abs(a.x)>83||a.z>650)continue
     for(let j=-1;j<this.pins.length;j++){
       if(j===-1&&(this.gutter||this.mode!=='roll')||j>=0&&j<=i)continue
       const b=j===-1?null:this.pins[j]
       if(b&&b.fall>.62)continue
       const dx=a.x-(b?.x??this.x),dz=a.z-(b?.z??this.z),d=Math.hypot(dx,dz)||.01
       if(d>(b?17:22))continue
       const nx=dx/d,nz=dz/d
       const impact=((b?.vx??this.vx)-a.vx)*nx+((b?.vz??this.speed)-a.vz)*nz
       if(impact<30)continue
       const v=impact*(b?.85:1.27)
       a.vx+=nx*v;a.vz+=nz*v
       a.fall||=.001;a.spin=Math.sign(nx)||1
       if(b){
         b.vx-=nx*v;b.vz-=nz*v;b.fall||=.001;b.spin=-a.spin
       }else{
         this.vx-=nx*v*.076;this.speed-=nz*v*.076
       }
       if(!sounded){
         arcadeCue('pin',.8+rand(i)*.78);sounded=true
         const pt=this.view(a.x,a.z);this.spark(pt.x,pt.y-8,ivory,'',4)
       }
     }
   }
   if(this.mode==='settle'&&this.age>.69)this.count()
 }
 private count(){
   const r=this.rolls,n=this.pins.filter(a=>a.fall>0).length
   r.push(n)
   const strike=n===10&&(r.length===1||r.length===2&&r[0]===10||r.length===3&&(r[1]===10||r[0]+r[1]===10))
   const spare=this.pins.length===n&&!strike
   if(strike)this.strikes++
   this.msg=strike?'STRIKE!':spare?'SPARE!':this.gutter?'PARIT!':n+' PIN'
   const scores=bowlingScores(this.frames)
   this.score=scores.at(-1)??0
   this.next=this.f<9&&(strike||r.length===2)
   this.final=this.f===9&&(r.length===3||r.length===2&&r[0]!==10&&r[0]+r[1]<10)
   this.fresh=this.next||strike||spare
   this.pins=this.pins.filter(a=>!a.fall);this.remainder=0
   this.mode='show';this.age=0
   if(strike||spare){play('applause',1.6);this.spark(this.mid,this.h*.46,amber,'',36)}
   else arcadeCue('pin',.55)
 }
 private reset(){
   if(this.final){this.end('Skor '+this.score+' / 300',this.strikes+' strike dalam 10 frame');return}
   if(this.next)this.frames.push([])
   if(this.fresh)this.pins=rack()
   this.mode='aim';this.aimed=false;this.z=this.charge=this.age=this.angle=this.x=this.spin=0;this.gutter=false
 }
 draw(dt:number){
   const {art:p,w,h,mid}=this
   if(this.mode==='aim'){
     // The guide sweeps until the player takes manual aim with a drag.
     if(!this.drag&&!this.aimed)this.angle=this.guide
     if(this.held.has(1))this.charge+=dt
     this.x=clamp(this.x+dt*81*(+this.held.has(2)-+this.held.has(0)),-66,66)
   }else if(this.mode==='show'){
     this.age+=dt;if(this.age>1.17)this.reset()
   }else{
     // Identical delivery, identical pin impacts on 30, 60 and 120 Hz screens.
     this.remainder+=dt
     while(this.remainder>=1/180){
       this.remainder-=1/180
       this.step(1/180)
     }
   }
   this.status='Frame '+(this.f+1)+'/10'
   this.hint=this.mode==='aim'?'Usap atau lepas saat pas · Putar '+['kiri','lurus','kanan'][this.spin+1]:this.mode==='show'?this.msg:'Bola melaju…'
   p.shade(0,h,'#100c2b','#462169','#110e24');stars(p,this.time,h)
   // Scanlines project the boards from the foul line to the backstop.
   const top=this.view(0,670).y,end=this.view(0,0).y
   for(let y=Math.round(top);y<h;y++){
     const f=(y-top)/(end-top),a=this.lane*(.415+.585*f)
     p.box(mid-a*1.23,y,2.46*a,1,Math.floor(y/10)%2?'#372352':'#2b1f47')
     for(const d of [-1,1]){
       p.box(mid+d*a*1.2,y,3,1,d>0?mint:pink)
       p.box(mid+d*a*1.03,y,2,1,'#ea98ff')
     }
     p.box(mid-a,y,2*a,1,'#bb674f')
     for(let j=0;j<12;j++){
       p.box(mid-a+j*a/6,y,a/6-1,1,['#ecaa64','#ffce86','#f5b779'][(j+Math.floor((y+j*37)/93))%3])
     }
   }
   for(let i=0;i<13;i++){
     const x=(i-6)*this.lane*.16
     p.box(mid+x,end-3,3,3,ink)
   }
   p.box(mid-this.lane,end+6,this.lane*2,3,'#923949')
   for(let i=-3;i<=3;i++){
     const a=this.view(i*18,207-Math.abs(i)*23)
     for(let j=0;j<5;j++)p.box(a.x-j*.7,a.y+j,j*1.4+1,1,'#8f473d')
   }
   const marks=bowlingScores(this.frames),cell=Math.min(47,(w-8)/10)
   for(let i=0;i<10;i++){
     const x=mid+(i-5)*cell,rolls=this.frames[i]||[]
     p.box(x,5,cell-1,40,this.f===i?'#93468f':ink)
     const label=rolls.map((v,j)=>j>0&&v+rolls[j-1]===10&&rolls[j-1]!==10&&(j===1||rolls[0]===10)?'/':v===10?'X':v||'–').join(' ')
     p.text(label||String(i+1),x+cell*.5,15,15,label?amber:this.f===i?ivory:'#ac9fc4',cell-3)
     p.text(String(marks[i]??(rolls.length?'…':'')),x+cell*.5,33,18,ivory,cell-2)
   }
   for(const k of [-1,1]){
     const x=mid+k*this.lane*.76
     p.halo(x,75,52,k<0?'#ff47d583':'#38eeff85')
     for(let j=0;j<6;j++)p.box(x-6,55+j*7,13,3,(Math.floor(this.time*9)+j)%5? k<0?pink:mint:ivory)
   }
   for(const a of [...this.pins].sort((a,b)=>b.z-a.z)){
     if(a.fall>.45||a.z>666||Math.abs(a.x)>90)continue
     const q=this.view(a.x,a.z)
     p.oval(q.x,q.y,7*q.s,3,'#57273999')
     pin(p,q.x,q.y,q.s*1.24,a.spin*clamp(a.fall*5)*1.6)
   }
   if(this.mode==='aim'){
     const v=335+360*this.factor
     for(let j=1;j<24;j++){
       const z=j*21,pt=this.view(this.x+this.angle*z+52*this.spin*(z/v)**2,z)
       p.oval(pt.x,pt.y,1.5,1.5,j%4===Math.floor(this.time*6)%4?ivory:'#752c4e')
     }
     const power=this.held.has(1)
     const gauge=Math.min(108,this.lane*.85)
     this.bar(mid-gauge,h-15,gauge*2,power?this.factor:.5+this.angle/.42,power?mint:amber)
     if(!power)p.box(mid-1,h-19,2,14,ivory)
   }
   if(this.mode==='aim'||this.mode==='roll'){
     const q=this.view(this.x,this.z),r=q.s*13
     p.oval(q.x,q.y+2,r,4,'#45203b88');bowlingBall(p,q.x,q.y-r,r,this.z*.043)
   }
   if(this.mode==='show')p.text(this.msg,mid,h*.46,42,amber)
 }
}

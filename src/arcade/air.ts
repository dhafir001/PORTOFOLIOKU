import {Game,type Action,type Point} from './game'
import {Art,ink,ivory,amber,pink,mint,clamp,rand} from './pixel'
import {jet} from './sportsArt'
import {arcadeCue} from '../sound'

type Enemy=Point & {base:number,kind:number,hp:number,age:number,fire:number,flash:number,serial:number}
type Shot=Point & {dx:number,dy:number,kind:'enemy'|'gun'|'missile',time:number}
const stages=['Selat Pagi','Kepulauan Biru','Karang Merah','Laut Malam','Benteng Udara']
const seascapes=[
 ['#092650','#095681','#118a9d'],['#0d3568','#166ea1','#239eac'],
 ['#3b2259','#8b4771','#ec8660'],['#11142f','#302963','#325897'],['#161538','#392c69','#812f61']
]
const hull=120
export class AirWar extends Game{
 private ship={x:.5,y:.83}
 private goal:Point|null=null
 private tilt=0
 private life=5
 private safe=0
 private charge=0
 private bombs=3
 private reload=0
 private level=1
 private wave=0
 private age=0
 private spawned=0
 private salvo=0
 private pulse=0
 private victory=0
 private foes:Enemy[]=[]
 private shots:Shot[]=[]
 private loot:(Point & {heal:boolean})[]=[]
 private get size(){return Math.min(this.w,this.h)/320}
 private get boss(){return this.wave===4}
 constructor(p:Art){super(p);this.badge='Skor'}
 input(i:number,type:Action,x:number,y:number){
   if(this.victory)return
   if(type==='start')this.running=true
   if(i===-1){
     if(type==='start'||type==='move'&&this.held.has(i))this.goal={x:x/this.w,y:clamp(y/this.h-.065,.18,.92)}
     if(type==='end'||type==='cancel')this.goal=null
   }
   if(type!=='start')return
   const {x:sx,y:sy}=this.ship
   if(i===0&&this.bombs&&this.pulse<=0&&this.foes.some(f=>f.y>0)){
     this.bombs--;this.pulse=.58;this.safe=Math.max(this.safe,.8)
     this.shots=this.shots.filter(s=>s.kind!=='enemy')
     for(const f of this.foes)if(f.y>0){f.hp-=this.boss?13:7;f.flash=.15}
     arcadeCue('blast',.62)
   }
   if(i===1&&this.reload<=0&&this.foes.some(f=>f.y>0)){
     this.reload=2.9
     for(const dir of [-1,1])this.shots.push({x:sx+dir*.03,y:sy,dx:dir*.25,dy:-.72,kind:'missile',time:1.65})
     arcadeCue('laser',.54)
   }
 }
 private hit(){
   if(this.safe>0)return
   this.safe=1.45;this.life--;this.level=Math.max(1,this.level-1)
   this.spark(this.ship.x*this.w,this.ship.y*this.h,pink,'',22)
   arcadeCue('blast',.83)
   if(!this.life)this.end('Pesawat tumbang','Gelombang '+(this.wave+1)+' · '+this.score+' poin',false)
 }
 private spawn(){
   const n=this.spawned++,lane=(n%5-2)
   const base=this.boss?.5:.5+lane*.17
   const kind=this.boss?4:1+(n+this.wave)%Math.min(3,this.wave+1)
   this.foes.push({x:base,y:-.08-Math.abs(lane)*.045,base,kind,hp:this.boss?hull:kind+1,age:0,fire:1.64+rand(n)*1.3,flash:0,serial:n})
 }
 private fire(f:Enemy){
   const aimed=Math.atan2(this.ship.x-f.x,this.ship.y-f.y)
   const spread=this.boss?3:f.kind===3?1:0
   const angle=this.boss?Math.sin(f.age*1.63)*.58:f.kind===1?0:aimed
   for(let j=-spread;j<=spread;j++){
     const a=angle+j*.29
     this.shots.push({x:f.x,y:f.y+.03,dx:Math.sin(a)*.32,dy:Math.cos(a)*.39,kind:'enemy',time:3.3})
   }
   if(this.boss)for(const d of [-1,1])this.shots.push({x:f.x+d*28*this.size/this.w,y:f.y+.01,dx:0,dy:.65,kind:'enemy',time:2})
   f.fire=this.boss?(f.hp<hull/2?.73:1.06):2.8-this.wave*.28
 }
 private step(dt:number){
   if(this.victory){
     this.victory-=dt
     this.ship.y-=dt*(1.34-this.victory)
     if(this.victory<=0)this.end('Langit aman!',this.score+' poin · 5 gelombang tuntas')
     return
   }
   this.safe-=dt;this.charge-=dt;this.reload-=dt;this.pulse-=dt
   this.age+=dt;this.salvo-=dt
   const s=this.ship,unit=this.size
   const count=this.boss?1:10+5*this.wave
   if(this.age>1.08&&this.spawned<count&&this.salvo<=0){
     this.salvo=3.65-this.wave*.27
     for(let i=0;i<(this.boss?1:5);i++)this.spawn()
   }
   const dx=this.goal?clamp((this.goal.x-s.x)*15,-1,1):+this.held.has(3)-+this.held.has(2)
   const dy=this.goal?clamp((this.goal.y-s.y)*15,-1,1):+this.held.has(5)-+this.held.has(4)
   this.tilt+=(dx*.25-this.tilt)*dt*12
   s.x=clamp(s.x+dx*dt*.76,.05,.95);s.y=clamp(s.y+dy*dt*.81,.18,.92)
   if(this.charge<=0){
     this.charge=.134
     for(let i=1-this.level;i<this.level;i++)this.shots.push({x:s.x+i*.014,y:s.y-.03,dx:i*.092,dy:-1.46,kind:'gun',time:.8})
     if(this.foes.length)arcadeCue('laser',1.1)
   }
   const near=(a:Point,b:Point,r:number)=>Math.hypot((a.x-b.x)*this.w,(a.y-b.y)*this.h)<r*unit
   for(const f of this.foes){
     f.age+=dt;f.flash-=dt;f.fire-=dt
     f.x=f.base+Math.sin(f.age*(this.boss?.93:1.8)+f.serial)*(this.boss?.28:.082)
     f.y=this.boss?Math.min(.225+.028*Math.sin(f.age*2.1),-.08+f.age*.21):f.y+dt*(.155+.013*this.wave-.014*f.kind)
     if(f.hp>0&&f.fire<=0&&f.y>.08&&f.y<.77)this.fire(f)
     if(near(f,s,this.boss?37:19)&&f.hp>0){this.hit();if(!this.boss)f.hp=0}
   }
   for(const q of this.shots){
     q.time-=dt
     if(q.kind==='missile'){
       const target=this.foes.filter(f=>f.hp>0).sort((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y))[0]
       if(target){
         const a=Math.atan2(target.y-q.y,target.x-q.x)
         q.dx=Math.cos(a)*.91;q.dy=Math.sin(a)*1.1
       }
     }
     q.x+=q.dx*dt;q.y+=q.dy*dt
     if(q.kind==='enemy'){
       if(near(q,s,10)){this.hit();q.time=0}
     }else for(const f of this.foes){
       if(f.hp>0&&f.y>0&&near(f,q,this.boss?35:15)){
         f.hp-=q.kind==='missile'?5:1;f.flash=.07;q.time=0
         this.spark(q.x*this.w,q.y*this.h,amber,'',3)
         break
       }
     }
   }
   this.shots=this.shots.filter(b=>b.time>0&&b.y>-.08&&b.y<1.1&&b.x>-.1&&b.x<1.1)
   this.foes=this.foes.filter(f=>{
     if(f.hp>0)return f.y<1.12
     const value=this.boss?2500:f.kind*100
     this.score+=value;arcadeCue('blast',1.16)
     this.spark(f.x*this.w,f.y*this.h,amber,'+'+value,24)
     if(!this.boss&&f.serial%5===2)this.loot.push({x:f.x,y:f.y,heal:f.serial%10===7})
     return false
   })
   this.loot=this.loot.filter(l=>{
     l.y+=dt*.24;l.x+=(s.x-l.x)*dt*.48
     if(!near(l,s,23))return l.y<1
     if(l.heal)this.life=Math.min(5,this.life+1);else this.level=Math.min(3,this.level+1)
     this.score+=50;this.spark(s.x*this.w,s.y*this.h,mint,l.heal?'HP +':'ATK +')
     arcadeCue('bonus');return false
   })
   if(this.spawned===count&&!this.foes.length&&!this.result){
     if(this.boss){
       this.shots=[];this.victory=1.27;this.pulse=.58
       for(const d of [-1,1])this.spark(this.mid+d*28*unit,this.h*.26,pink,'',35)
     }
     else{
       this.wave++;this.spawned=0;this.age=this.salvo=0
       this.shots=[];this.bombs=Math.min(3,this.bombs+1);arcadeCue('bonus')
     }
   }
 }
 private ocean(p:Art){
   const {w,h,time:t}=this
   p.shade(0,h,...seascapes[this.wave])
   for(let i=0;i<150;i++){
     p.box(rand(i)*w,(rand(i+121)*h+t*(46+i%3*8))%h,1+i%3,4+i%9,'#72eff935')
   }
   for(let i=0;i<6;i++){
     const x=rand(8+i)*w,y=(t*37+i*199)%(h+250)-125
     const size=22+rand(76+i)*29,night=this.wave>2
     for(let j=-size;j<size;j+=2){
       const shape=Math.sqrt(1-(j/size)**2)
       const span=shape*(size*.61+5*Math.sin(j*.23+i))
       const a=x+Math.sin(j*.13)*7+6*Math.cos(j*.06+i)
       p.box(a-span-8,y+j,span*2+16,2,night?'#5a5295':'#60cbca')
       p.box(a-span-4,y+j,span*2+8,2,night?'#736899':'#ffe7ae')
       p.box(a-span,y+j,span*2,2,night?'#172848':'#115461')
       if(span>4)p.box(a-span+2,y+j-2,span*1.8,2,night?'#243c5a':'#2e9580')
       if(j%6<1)p.box(a+span+6,y+j,9,1,'#ffffff77')
     }
     for(let j=0;j<17;j++){
       const a=x+(rand(j*3+i)-.5)*size*.8,b=y+(rand(42+j)-.5)*size*1.14
       p.slab(a-4,b,9,9,'#0b344c')
       p.slab(a-4,b-3,9,9,night?'#1a495b':'#146e65')
       p.box(a-3,b-3,6,3,night?'#6c8698':'#79c472')
     }
   }
   p.box(0,0,w,h,'#10224755')
   for(let i=0;i<11;i++){
     const x=rand(58+i)*w,y=(t*92+i*123)%(h+95)-55
     for(let j=0;j<5;j++)p.slab(x-30+j*12,y+Math.sin(j*3+i)*6,26,12+rand(i+j)*18,'#accdff24',5)
   }
 }
 draw(dt:number){
   const {art:p,w,h,mid,size:u,time:t}=this
   if(this.running)for(let i=0,n=Math.ceil(dt*120);i<n&&!this.result;i++)this.step(dt/n)
   this.ocean(p)
   this.status='Misi '+(this.wave+1)+'/5'
   this.hint=!this.running?'Ketuk atau gerakkan pesawat untuk terbang':'Bom ×'+this.bombs+'   ·   Rudal '+(this.reload>0?this.reload.toFixed(1)+' dtk':'siap')+'   ·   Meriam Lv.'+this.level
   for(const l of this.loot){
     const x=l.x*w,y=l.y*h,c=l.heal?mint:amber
     p.halo(x,y,26,c+'88');p.slab(x-10,y-10,20,20,c);p.slab(x-8,y-8,16,16,ink)
     p.text(l.heal?'+':'↑',x,y,20,c)
   }
   for(const f of this.foes){
     const x=f.x*w,y=f.y*h
     if(f.kind===2||f.kind===3)for(const d of [-1,1]){
       const a=x+d*16*u
       p.slab(a-4*u,y-10*u,8*u,15*u,ink)
       p.box(a-2*u,y-8*u,4*u,11*u,f.kind===2?amber:'#c973ff')
       if(f.kind===3)p.box(a-1,y+3*u,2,6*u,ivory)
     }
     if(this.boss){
       for(const d of [-1,1]){
         p.slab(x+(d<0?-41:0)*u,y-14*u,41*u,24*u,ink)
         jet(p,x+d*28*u,y-7*u,1.3*u,t,2)
         p.halo(x+d*28*u,y+6*u,13,pink+'99')
       }
       this.bar(mid-74,30,148,f.hp/hull,pink)
     }
     jet(p,x,y,(this.boss?2.14:.83+f.kind*.065)*u,t,f.kind)
     if(f.flash>0)p.star(x,y,11,ivory)
   }
   const x=this.ship.x*w,y=this.ship.y*h
   if(this.safe>0)p.halo(x,y,36*u,mint+'a8')
   if(this.safe<=0||Math.sin(t*42)<.52)jet(p,x,y,1.12*u,t,0,this.tilt)
   for(const q of this.shots){
     const a=q.x*w,b=q.y*h
     if(q.kind==='enemy'){
       p.oval(a,b,5,5,ink);p.oval(a,b,4,4,pink);p.oval(a,b,2,2,ivory)
     }else{
       const r=q.kind==='missile'?3:2
       p.box(a-r,b-3,2*r,11,r===3?amber:'#26ccff');p.box(a-1,b-4,2,8,ivory)
     }
   }
   if(this.pulse>0)for(let i=0;i<80;i++){
     const r=(.58-this.pulse)*Math.max(w,h)*2
     p.star(x+Math.sin(i*.079)*r,y+Math.cos(i*.079)*r,3,mint)
   }
   for(let i=0;i<5;i++){
     p.slab(7+i*16,7,15,12,ink);p.box(9+i*16,9,11,8,i<this.life?mint:'#624461')
   }
   p.text(stages[this.wave],w-10,14,18,ivory,w-108,'right')
   if(this.victory)p.text('MISI SELESAI',mid,h*.46,36,amber)
   else if(!this.running||this.age<1.28){
     p.text(this.boss?'BOS • BENTENG UDARA':this.running?'GELOMBANG '+(this.wave+1):'SKUADRON LANGIT',mid,h*.39,32,amber)
     p.text(this.running?stages[this.wave]:'Geser untuk terbang • Tembak otomatis',mid,h*.39+27,19,ivory)
     if(!this.running)for(const d of [-1,1])jet(p,x+d*55*u,y-28*u,1*u,t,0,d*.25)
   }
 }
}

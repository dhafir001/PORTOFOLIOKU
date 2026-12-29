import {Game,type Action} from './game'
import {Art,amber,mint,ivory,ink,pink,rand,clamp,clouds,stars,hills,choose} from './pixel'
import {arcadeCue,play} from '../sound'

const breed=(name:string,coat:string,mane:string,tail:string,pace:number,energy:number,skill:string,kind:number)=>({name,coat,mane,tail,pace,energy,skill,kind})
export const horses=[
 breed('Unicorn',ivory,'#fc78ba','#63ecff',8,8,'Pelangi',0),
 breed('Pegasus','#e8eeff','#6992ea','#ffe077',7,10,'Sayap Surya',1),
 breed('Bara','#662638','#ff6234','#ffbe40',10,6,'Meteor',2),
 breed('Embun','#9befff','#5b8fdc','#e2ffff',7,9,'Badai Es',3),
 breed('Petir','#39345a','#ffe156','#80faff',10,5,'Kilat',2),
 breed('Purnama','#714393','#de81fa','#f4eeff',8,9,'Rembulan',3),
 breed('Komet','#ce6434','#5c223d','#ffcd56',9,7,'Bintang',0),
 breed('Ombak','#2571ae','#53e3eb','#d1fff9',7,10,'Tsunami',3),
 breed('Sakura','#ffb6c8','#a02e62','#fff38e',8,8,'Kelopak',1),
 breed('Rimba','#84462f','#173948','#9afa73',6,10,'Sulur',0),
 breed('Bayangan','#32274d','#a852e2','#fc72bd',9,6,'Gerhana',2),
 breed('Aurora','#52d7b2','#242b61','#ff9cf2',8,8,'Pijar',1)
]
export const tracks=['Bukit Fajar','Lembah Salju','Langit Malam']
export const powers=['Isi stamina dan melesat','Terbang melewati rintangan','Ledakan kecepatan','Perlambat semua lawan']
export function horse(p:Art,x:number,y:number,id:number,s:number,t:number,soar=false,active=false){
 const h=horses[id],a=t*11
 p.at(x,y,s,()=>{
   const bob=Math.sin(a*2)*1.35
   for(let j=0;j<10;j++){
     const d=(t*1.63+rand(j))%1
     p.star(-14-d*(active?75:26),-18+Math.sin(j+a*.41)*10,active?3:j%2+1,j%2?h.tail:h.mane)
   }
   for(let j=0;j<4;j++){
     const end=j%2?1:-1,far=j<2,phase=a+(far?1.02:0)+(end>0?Math.PI:0)
     const hip=end*9,knee=hip+Math.sin(phase)*5+end*2,foot=knee+Math.sin(phase+.5)*6
     const lift=soar?6:Math.max(0,Math.cos(phase))*6
     for(const [thick,c] of [[5,ink],[3,far?'#58324a':h.coat]] as const){
       p.line(hip-thick/2,-14+bob,knee-thick/2,-8-lift*.6,c,thick)
       p.line(knee-thick/2,-8-lift*.6,foot-thick/2,-4-lift,c,thick)
     }
     p.box(foot-2,-3-lift,6,3,ink);p.box(foot,-3-lift,3,1,h.tail)
   }
   p.at(0,bob,1,()=>{
     for(let j=0;j<11;j++){
       const height=-18+Math.sin(a*.7-j*.42)*3+j*.44
       p.box(-13-j*1.7,height,5,6,ink);p.box(-13-j*1.7,height+1,4,4,id===0?[pink,amber,mint,'#836fff'][Math.floor(j/3)]:h.mane)
     }
     p.slab(-16,-22,32,13,ink,4);p.slab(-14,-21,28,10,h.coat,3)
     p.box(-10,-14,20,3,'#34153655');p.box(-12,-20,9,2,'#ffffff6f')
     p.line(5,-21,11,-32,ink,10);p.line(7,-21,13,-30,h.coat,7)
     p.line(6,-24,12,-33,h.mane,4);p.box(11,-37,4,8,ink)
     p.slab(11,-33,14,12,ink);p.slab(13,-31,11,9,h.coat)
     p.slab(18,-27,10,8,ink);p.slab(19,-26,8,6,h.coat)
     p.box(23,-24,2,2,ink);p.box(16,-30,5,5,ivory);p.box(18,-29,3,4,ink)
     p.box(20,-25,2,5,h.mane);p.line(1,-22,21,-21,'#6b3144',1)
     if(id===0||id===11){p.line(18,-33,24,-42,amber,3);p.line(19,-33,25,-43,ivory);p.star(25,-43,3,mint)}
     p.slab(-9,-23,15,10,ink);p.box(-8,-22,13,7,h.mane);p.box(-8,-16,13,2,h.tail)
     p.slab(-6,-33,11,13,ink);p.box(-5,-31,8,9,h.tail);p.line(-1,-27,7,-25,ink,4)
     p.box(6,-25,4,3,'#ffbb83')
     p.slab(-4,-43,14,12,ink,3);p.box(0,-40,9,8,'#ffc087');p.box(6,-37,2,3,ink)
     p.slab(-4,-45,14,8,h.mane);p.box(-5,-39,17,2,ink);p.box(-1,-44,6,2,ivory)
     p.line(-4,-32,-15,-34+Math.sin(a)*2,h.mane,3)
     if(h.kind===1||soar)for(let j=0;j<4;j++){
       const y=-31+j*4+Math.sin(a)*4
       p.line(-7,-19,-26+j*3,y,ink,5)
       p.line(-6,-19,-25+j*3,y+1,j%2?h.tail:ivory,3)
     }
   })
 })
}
const length=600
const racer=(id:number)=>({id,meters:0,stamina:100,used:0,jump:0,slow:0,next:0,speed:0,finish:0,run:0,leap:0,skill:0})
export class Derby extends Game{
 private field:ReturnType<typeof racer>[]=[]
 private barriers:number[]
 private ready=2.6
 private elapsed=0
 private gauge=45
 private stride=0
 private message=''
 private until=0
 private clean=0
 private get me(){return this.field[2]}
 private get rank(){return 1+this.field.filter(q=>q.meters>this.me.meters||q.finish&&this.me.finish&&q.finish<this.me.finish).length}
 constructor(p:Art,id:number,private track:number){
   super(p)
   const ids=horses.map((_,i)=>i).filter(i=>id!==i)
   for(let j=0;j<4;j++)this.field.push(racer(j===2?id:ids.splice(choose(ids.length),1)[0]))
   this.barriers=[76,151,205,277,359,419,488,566].map((d,i)=>d+Math.round(Math.sin(i*5+track)*track*6))
   this.badge='Meter'
 }
 private jump(f:ReturnType<typeof racer>){
   if(f.jump>0||f.slow>0)return
   f.jump=1.06;f.leap=0
   if(f===this.me)play('leap',1.19)
 }
 input(i:number,type:Action,x:number){
   if(i===-1)i=x<this.mid?1:0
   if(type!=='start')return
   if(!this.running){this.running=true;arcadeCue('bell');return}
   if(this.ready>0)return
   const m=this.me
   if(i===1)this.jump(m)
   if(i===2&&this.gauge>=100){
     m.skill=horses[m.id].kind===2?2.6:4.4;this.gauge=0
     if(horses[m.id].kind===0)m.stamina=100
     arcadeCue('bonus')
   }
 }
 private update(dt:number){
   if(this.ready>0){
     const k=Math.ceil(this.ready)
     this.ready-=dt
     if(k!==Math.ceil(this.ready))arcadeCue(this.ready>0?'bell':'whistle')
     return
   }
   this.elapsed+=dt;this.stride-=dt
   this.gauge=Math.min(100,this.gauge+dt*5)
   const freeze=this.field.find(f=>f.skill>0&&horses[f.id].kind===3)
   for(const [i,f] of this.field.entries()){
     if(f.finish)continue
     const h=horses[f.id],player=f===this.me
     f.slow-=dt;f.skill-=dt;f.jump=Math.max(0,f.jump-dt)
     if(!player&&f.used<2&&f.meters>105+248*f.used+rand(f.id+f.used)*81){
       f.skill=2.7;f.used++
       if(h.kind===0)f.stamina=100
     }
     const fly=h.kind===1&&f.skill>0
     const dist=this.barriers[f.next]-f.meters
     if(!player&&dist>0&&dist<f.speed*.58&&f.jump<=0){
       if(rand(i+f.next*6+f.id*9)>.13)this.jump(f)
     }
     const boost=player?(this.held.has(0)||this.held.has(-1)):Math.sin(this.elapsed*1.3+i)>-.32||f.meters>510
     const sprint=boost&&f.stamina>1
     f.stamina=clamp(f.stamina+dt*(boost?-(19-h.energy):8+h.energy*.6),0,100)
     const rate=f.skill>0?h.kind===2?12:5:0
     const speed=(13.8+h.pace*.38+(sprint?6.6:0)+rate+(player?0:(i-1)*.21+.28))*(f.slow>0?.36:1)*(freeze&&freeze!==f?(freeze===this.me?.56:.85):1)
     f.speed+=(speed-f.speed)*Math.min(1,dt*5);f.run+=dt*f.speed*.057
     f.meters+=dt*f.speed
     if(f.meters>=this.barriers[f.next]){
       const ok=fly||f.jump>.11&&f.jump<.95
       if(player){
         this.message=ok?'Lompatan bersih +15':'Tersandung!'
         this.until=this.elapsed+.82
         if(ok){this.gauge=Math.min(100,this.gauge+15);this.clean++}
         arcadeCue(ok?'bonus':'blast',.81)
       }
       if(!ok)f.slow=1.14
       f.next++
     }
     f.leap=fly?1.2:Math.sin(f.jump/1.06*Math.PI)
     if(f.meters>=length)f.finish=this.elapsed-(f.meters-length)/f.speed
   }
   if(this.stride<=0&&this.me.leap<.1){arcadeCue('hoof',.87+Math.random()*.5);this.stride=2.9/Math.max(8,this.me.speed)}
   if(this.me.finish){
     this.score=length
     this.end(this.rank===1?'Juara lintasan!':'Peringkat '+this.rank+' / 4',horses[this.me.id].name+' · '+this.me.finish.toFixed(2)+' dtk · '+this.clean+'/8 lompatan',this.rank===1)
   }
 }
 get record(){return this.me.finish?Math.max(1,5000-Math.round(this.me.finish*100)+(4-this.rank)*300):0}
 draw(dt:number){
   if(this.running)this.update(dt)
   const {art:p,w,h,me:m,time:t}=this,horizon=h*.34,u=Math.min(h*.134,w*.19),s=u/54
   const left=w*.285,scale=(w-left)/59,track=this.track,pet=horses[m.id]
   const x=(d:number)=>left+(d-m.meters)*scale
   this.score=Math.floor(Math.min(length,m.meters))
   this.status='#'+this.rank+' / 4'
   const gap=this.barriers[m.next]-m.meters
   const alert=gap<m.speed*.88&&gap>0&&m.leap===0
   this.hint=!this.running?'Tekan Pacu untuk memulai':this.ready>0?'Tahan Pacu, lepas untuk pulihkan tenaga':alert?'Lompat sekarang!':this.gauge===100?'Jurus '+pet.skill+' siap':this.held.has(0)?'Lepas Pacu untuk mengisi stamina':'Tahan Pacu untuk menambah kecepatan'
   p.shade(0,horizon,...[['#4947a4','#fd8a72','#ffdb7d'],['#22488c','#70cdff','#efffff'],['#1f174e','#9236b8','#f689b3']][track])
   stars(p,t,horizon*.8);p.oval(w*.75,horizon*.42,horizon*.18,horizon*.18,track?ivory:amber)
   clouds(p,t,horizon*.74,'#ffeedd49','#fffff08c')
   hills(p,horizon-8,horizon*.52,['#74477f','#94d4ff','#382070'][track],2,m.meters*.7)
   hills(p,horizon,horizon*.35,['#267765','#eaf9ff','#1e234f'][track],9,m.meters*1.94)
   p.box(0,horizon,w,h,'#251736')
   for(let j=0;j<w+116;j+=94){
     const a=j-m.meters*scale*.63%94
     p.box(a,horizon-36,2,37,ink)
     p.line(a,horizon-34,a+17,horizon-32+2*Math.cos(j+t*4),j%188?pink:amber,5)
     for(let k=0;k<7;k++){
       const x=a+13*k,b=horizon-12-Math.sin(k*4+t*5)*2
       p.box(x,b,8,12,['#462454','#1686ad','#ae3c68','#4d4096'][k%4])
       p.slab(x,b-6,8,8,k%2?'#ffbd92':'#be7956')
       p.box(x,b-7,8,3,ink)
     }
   }
   if(track===1)for(let j=0;j<80;j++)p.box((rand(j)*w+t*14)%w,(rand(j+5)*horizon+t*18)%horizon,2,2,ivory)
   for(let i=0;i<4;i++){
     const y=horizon+u*i
     p.box(0,y,w,u-1,track===1?i%2?'#748baa':'#91b4c9':i%2?'#9b5347':'#b8694c')
     for(let j=0;j<65;j++)p.box((rand(j+i*87)*w-m.meters*scale%w+w)%w,y+rand(j)*u,3+rand(j+4)*12,2,'#4220453b')
     if(i===2)p.box(0,y+u-2,w,2,amber)
   }
   for(let j=0;j<w+68;j+=46)p.box(j-m.meters*scale%46,horizon-18,5,22,ivory)
   p.box(0,horizon-12,w,4,ivory)
   for(let i=0;i<4;i++){
     const f=this.field[i],y=horizon+u*(i+.88)
     for(const d of this.barriers){
       const a=x(d)
       if(a< -20||a>w+20)continue
       p.box(a-3,y-u*.42,6,u*.49,ink);p.box(a-2,y-u*.39,4,u*.42,ivory)
       p.box(a-7,y-u*.38,14,5,pink);p.box(a-7,y-u*.24,14,5,amber)
     }
     if(x(length)<w)for(let j=0;j<6;j++)for(let k=0;k<2;k++)p.box(x(length)+k*u/6,y-u*.88+j*u/6,u/6,u/6,(j+k)%2?ink:ivory)
     const a=x(f.meters)
     if(a< -60||a>w+60)continue
     p.oval(a,y,21*s,4*s,'#28112466')
     if(f.skill>0){
       const tone=horses[f.id].tail
       p.halo(a,y-u*.6,s*54,tone+'80')
       for(let j=0;j<4;j++)p.box(a-(50+rand(j)*32)*s,y-u*(.18+j*.175),48*s,2,j%2?tone:ivory)
     }
     horse(p,a,y-f.leap*u*.61,f.id,s,this.running?f.run:t*.11,f.leap>.1,f.skill>0)
     if(i===2&&alert){
       const xx=x(this.barriers[f.next])
       for(const d of [-1,1])p.line(xx+6*d,y-u*.67,xx,y-u*.85,amber,3)
     }
     if(i===2)p.text('P1',a-28*s,y-39*s-f.leap*u*.61,16,amber)
   }
   const y=horizon+u*4+(h-horizon-u*4)*.5
   p.slab(w*.04,y-16,w*.92,32,ink)
   p.text('STA',w*.105,y,15,ivory);this.bar(w*.17,y-3,w*.27,m.stamina/100,mint)
   p.text('JURUS',w*.556,y,15,amber);this.bar(w*.66,y-3,w*.26,this.gauge/100,pet.tail)
   this.bar(w*.1,12,w*.8,m.meters/length,amber)
   this.field.forEach((r,i)=>p.oval(w*(.1+.8*r.meters/length),15+i*2,i===2?5:3,4,i===2?amber:horses[r.id].tail))
   if(!this.running||this.ready>0||this.elapsed<this.until||m.skill>0||alert){
     const msg=!this.running?tracks[track]:this.ready>0?String(Math.ceil(this.ready)):this.elapsed<this.until?this.message:alert?'LOMPAT!':pet.skill+'!'
     p.text(msg,this.mid,horizon*.55,Math.min(30,horizon*.26),amber)
   }
 }
}

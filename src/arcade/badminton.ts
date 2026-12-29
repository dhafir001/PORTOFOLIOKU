import {Art,ink,ivory,amber,mint,pink,clamp,mix,skyline,stars,clouds} from './pixel'
import {shuttle,shuttleRacket,stand,athlete} from './sportsArt'
import {Game,type Action} from './game'
import {arcadeCue} from '../sound'

const shots=['LOB','DROP','SMASH']
const createPlayer=(x:number)=>({x,swing:0,jump:0,step:0})
export class Badminton extends Game{
 private a=createPlayer(76)
 private b=createPlayer(286)
 private bird={x:92,y:45,dx:0,dy:0}
 private trail:{x:number,y:number}[]=[]
 private server=1
 private hitter=0
 private npc=0
 private delay=.1
 private wait=0
 private label=''
 private rally=0
 private longest=0
 private target=0
 private reaction=0
 private cpuHeight=0
 private queued=-1
 private buffer=0
 private aim:number|null=null
 private get scale(){return Math.min((this.w-12)/360,(this.h-36)/216)}
 private get floor(){return Math.min(this.h*.82,this.h*.56+74*this.scale)}
 private project(x:number){return this.mid+(x-180)*this.scale}
 constructor(p:Art){super(p);this.badge='Kamu'}
 input(i:number,act:Action,x:number){
   if(act==='cancel'){this.aim=null;this.queued=-1;return}
   if(act==='end'&&i===-1)this.aim=null
   if(this.wait>0)return
   if(i===-1){
     if(act==='move'&&this.held.has(-1))this.aim=clamp((x-this.mid)/this.scale+180,15,162)
     if(act==='start')i=2
   }
   if(act!=='start'||i<2||i>4||this.hitter===1)return
   if(!this.hitter&&this.server===1){this.hit(1,i===4?0:i-2);return}
   if(this.hitter===-1){this.queued=i-2;this.buffer=.29}
 }
 private hit(side:number,k:number){
   const me=side===1?this.a:this.b,b=this.bird
   this.running=true;this.hitter=side;this.queued=-1
   const serving=this.rally===0
   if(serving||b.y<54)k=Math.min(1,k)
   this.rally++;this.longest=Math.max(this.rally,this.longest)
   const landing=k===0?331:k===1?207:286+Math.random()*39
   this.target=side===1?landing:360-landing
   const dx=this.target-b.x
   const flight=k===0?1.36:k===1?1.00:.64
   // Use a shared gravity and solve for the initial vertical velocity.
   b.dx=dx/flight;b.dy=260*flight-b.y/flight
   me.swing=.29;me.jump=k===2?.42:0
   this.reaction=k===2?.22+Math.random()*.14:.12+Math.random()*.15
   this.cpuHeight=38+Math.random()*26
   this.label=serving?'SERVIS':shots[k];this.delay=.54
   if(!serving)this.spark(this.project(b.x),this.floor-b.y*this.scale,k===2?pink:amber,'',k===2?15:6)
   arcadeCue('racket',k===2?.75:k===1?1.4:1.1)
 }
 private point(side:number,net=false){
   if(side===1)this.score++;else this.npc++
   this.label=(net?'NET · ':'')+(side===1?'POIN KAMU':'POIN NPC')
   this.server=side;this.wait=1.32;this.queued=-1;this.aim=null
   const x=this.project(this.bird.x)
   this.spark(x,this.floor-4,side===1?mint:pink,'',19)
   if(side===1)arcadeCue('bonus');else arcadeCue('whistle',.68)
 }
 private update(dt:number){
   const b=this.bird,a=this.a,c=this.b
   for(const f of [a,c]){f.jump=Math.max(0,f.jump-dt);f.swing=Math.max(0,f.swing-dt)}
   this.delay-=dt;this.reaction-=dt;this.buffer-=dt
   if(this.wait>0){
     this.wait-=dt
     if(this.wait<=0){
       if(Math.max(this.score,this.npc)>=7){
         this.end(this.score>this.npc?'Menang reli!':'NPC menang',this.score+' – '+this.npc+' · Reli terpanjang '+this.longest,this.score>this.npc)
         return
       }
       this.hitter=0;this.rally=0;this.delay=1.32;this.trail=[]
       a.x=76;c.x=286;a.step=c.step=0
     }
     return
   }
   const go=(f:typeof a,x:number,speed:number)=>{
     const d=clamp(x-f.x,-speed*dt,speed*dt)
     f.x+=d;f.step=mix(f.step,Math.abs(d)>.01?1:0,dt*14)
   }
   const dir=+this.held.has(1)-+this.held.has(0)
   const assist=this.hitter===-1?this.target+(.12*(b.x-this.target))-9:80
   go(a,clamp(dir?a.x+dir*100:this.aim??assist,12,161),dir||this.aim!==null?172:95)
   if(this.reaction<=0)go(c,this.hitter===1?clamp(this.target+.14*(b.x-this.target)+7,199,348):282,108+this.npc*2)
   if(!this.hitter){
     b.x=this.server===1?a.x+15:c.x-15;b.y=38+Math.sin(this.time*4)*2
     if(this.server===-1&&this.delay<=0)this.hit(-1,Math.random()<.65?0:1)
     return
   }
   const was=b.x
   b.x+=b.dx*dt;b.y+=b.dy*dt-260*dt*dt;b.dy-=520*dt
   if((was-180)*(b.x-180)<=0&&b.y<=51){this.point(-this.hitter,true);return}
   if(b.y<=0){b.y=0;this.point(b.x>180?1:-1);return}
   if(b.dy>100||b.y>81)return
   if(this.hitter===-1&&b.x<180&&this.buffer>0&&this.queued>=0&&Math.abs(b.x-a.x-12)<33&&b.y>8){
     this.hit(1,this.queued)
   }else if(this.hitter===1&&b.x>180&&b.y<=this.cpuHeight&&b.y>10&&Math.abs(b.x-c.x+12)<24){
     const k=b.y>54&&Math.random()<.48?2:Math.random()<(a.x<80?.68:.31)?1:0
     this.hit(-1,k)
   }
 }
 draw(dt:number){
   const {art:p,w,h,mid,scale:s,floor:y,bird:b,time:t}=this
   const steps=Math.ceil(dt*100)
   for(let i=0;i<steps&&!this.result;i++)this.update(dt/steps)
   this.status='NPC '+this.npc+' · '+this.rally+' pukulan'
   this.hint=this.wait>0?this.label:!this.hitter?this.server===1?'Ketuk Lob atau Drop untuk servis':'Bersiap menerima servis':this.hitter===1?'Kembali ke tengah lapangan':b.y<85&&b.dy<0?'Pukul sekarang!':'Saat kok turun, pilih pukulan'
   const horizon=y-82*s
   p.shade(0,h,'#12133d','#6049ae','#ff8863','#16183e')
   stars(p,t,horizon*.78);clouds(p,t,horizon*.67,'#cb7fb459','#ffb285')
   p.halo(w*.73,horizon*.53,85,'#ffae67aa');p.oval(w*.73,horizon*.53,28,28,'#ffde8a')
   skyline(p,horizon,horizon*.43,'#2a235a',t)
   stand(p,horizon-16,y-28*s,t,mint,pink)
   p.shade(y-28*s,h-y+28*s,'#122943','#14636f','#141438')
   for(const d of [-1,1]){
     const x=mid+d*154*s
     p.box(x-2,horizon-55*s,4,45*s,ink)
     p.slab(x-23*s,horizon-68*s,46*s,17*s,ink)
     for(let j=0;j<5;j++)p.box(x+(j*8-19)*s,horizon-64*s,6*s,9*s,ivory)
     p.halo(x,horizon-60*s,43*s,'#ffebb7aa')
     p.halo(x,y+29*s,70*s,d>0?'#ff9bc15c':'#5aeaff66')
     p.line(mid+d*140*s,y+25*s,mid+d*258*s,h,'#52bfbd',2)
   }
   if(h-y>94*s){
     const y0=y+(h-y)*.56
     for(const d of [-1,1]){
       for(let j=0;j<7;j++)p.box(mid+d*(38+j*9)-2,y0-3,5,6,j%2?'#3dbdbe':'#155e77')
       p.at(mid+d*4,y0+14,1,()=>{p.c.rotate(d*.65);shuttleRacket(p,0,0,.91,d<0?mint:amber)})
     }
   }
   for(let i=0;i<14;i++){
     const base=y+32*s+i*i*1.8
     p.box(0,base,w,1,'#39899e66')
   }
   for(let i=-24;i<25;i++){
     const k=(170+i*.56)*s;p.box(mid-k,y+s*i,k*2,Math.ceil(s),i%10===0?'#3cbea4':'#2ba194')
   }
   for(const j of [-24,23])p.box(mid-(170+j*.56)*s,y+j*s,2*(170+j*.56)*s,2,ivory)
   for(const d of [-1,1]){
     for(const a of [166,153,58])p.line(mid+d*(a-11)*s,y-24*s,mid+d*(a+11)*s,y+23*s,ivory,2)
     const f=d===-1?this.a:this.b,x=this.project(f.x)
     const hop=Math.sin(f.jump/.42*Math.PI)
     p.oval(x,y+1,14*s,4*s,'#0929439a')
     athlete(p,x,y-hop*s*19,1.37*s,-d,t,d<0?mint:pink,d<0?'#0877ba':'#ffd261',f.step,Math.sin(f.swing/.29*Math.PI),d<0?1:2,true)
   }
   p.box(mid-4*s,y-51*s,8*s,55*s,ink);p.box(mid-2*s,y-51*s,4*s,55*s,'#7284c4')
   for(let i=0;i<10;i++)p.box(mid-5*s,y-(50-4*i)*s,10*s,1,ivory)
   p.box(mid-7*s,y-52*s,14*s,4*s,ivory)
   if(this.hitter===-1&&b.x<185&&!this.wait){
     const near=b.y<90&&b.dy<0
     this.bar(this.project(this.a.x*.72+26)-20,y+31*s,40,clamp(1-b.y/160),near?amber:mint)
   }
   if(this.hitter&&!this.wait){
     const landing=this.project(this.target)
     p.oval(landing,y,13*s,3*s,amber);p.oval(landing,y,9*s,2*s,'#2ba194')
   }
   const x=this.project(b.x),by=y-b.y*s
   this.trail.push({x:b.x,y:b.y});if(this.trail.length>9)this.trail.shift()
   this.trail.forEach((v,i)=>p.oval(this.project(v.x),y-v.y*s,1+i*.25,1+i*.25,'#ffdc7677'))
   p.halo(x,by,14,'#ffdf91bb');shuttle(p,x,by,Math.atan2(-b.dy,b.dx),s*.86)
   p.slab(mid-78,7,154,33,ink,4);p.text(this.score+'    •    '+this.npc,mid,23,30,ivory)
   p.text('P1',mid-57,23,16,mint);p.text('NPC',mid+55,23,16,pink)
   if(this.wait>0||this.delay>0&&this.hitter||!this.hitter)p.text(this.wait>0||this.hitter?this.label:this.server===1?'SERVIS KAMU':'SERVIS NPC',this.hitter&&this.wait<=0?this.project(this.hitter>0?60:300):mid,Math.max(57,h*.22),25,amber)
 }
}

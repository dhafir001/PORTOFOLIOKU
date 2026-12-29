import {Game,type Action,type Point} from './game'
import {Art,ink,amber,ivory,mint,pink,clamp,mix,stars} from './pixel'
import {stand,football,athlete} from './sportsArt'
import {arcadeCue,play} from '../sound'
import {teams} from './teams'

const W=432,H=260,C=H/2,goal=41
const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)
function player(i:number){
 return {x:0,y:0,id:i,side:i<4?1:-1,role:i%4,walk:0,kick:0,stun:0,dir:1}
}
type Player=ReturnType<typeof player>
export class Football extends Game{
 private squad=Array.from({length:8},(_,i)=>player(i))
 private ball={x:216,y:C,vx:0,vy:0}
 private club:number[]
 private visitor=0
 private awayStrip=false
 private control=0
 private owner=-1
 private last=-1
 private heldFor=0
 private lock=0
 private cooldown=0
 private startIn=0
 private message=''
 private seconds=75
 private touch:Point|null=null
 private power=0
 private charging=false
 private aim=0
 private trail:Point[]=[]
 get possession(){return this.owner===this.control}
 private get vertical(){return this.h>this.w}
 private get unit(){return this.vertical?Math.min((this.w-32)/H,(this.h-84)/W):Math.min((this.w-64)/W,(this.h-88)/H)}
 private xy(x:number,y:number){
   const u=this.unit
   return this.vertical?{x:this.mid+(y-C)*u,y:this.h*.53-(x-W/2)*u}:{x:this.mid+(x-W/2)*u,y:this.h*.54+(y-C)*u}
 }
 constructor(p:Art,a:number,b:number){
   super(p);this.club=[a,b]
   const distance=(kit:string)=>Math.hypot(...[1,3,5].map(i=>parseInt(teams[a].kit.slice(i,i+2),16)-parseInt(kit.slice(i,i+2),16)))
   this.awayStrip=distance(teams[b].kit)<106&&distance(teams[b].trim)>distance(teams[b].kit)
   this.badge='Gol'
   this.reset(0,'SEPAK MULA')
 }
 private team(f:Player){return teams[this.club[+(f.side<0)]]}
 private reset(first:number,label:string){
   for(const f of this.squad){
     const [x,y]=[[f.id===first?205:151,C],[105,56],[105,H-56],[14,C]][f.role]
     f.x=f.side>0?x:W-x;f.y=y;f.dir=f.side;f.kick=f.stun=f.walk=0
   }
   this.control=0;this.take(this.squad[first]);this.startIn=1.6
   this.message=label;this.power=0;this.touch=null;this.cooldown=0;this.trail=[]
   Object.assign(this.ball,{x:216,y:C,vx:0,vy:0})
 }
 private take(f:Player){
   this.owner=f.id;this.charging=false;this.heldFor=0;this.last=-1;this.power=0
   if(f.side===1&&f.role!==3)this.control=f.id
 }
 private kick(f:Player,x:number,y:number,v:number){
   const b=this.ball,d=Math.max(1,Math.hypot(x-b.x,y-b.y))
   b.vx=(x-b.x)*v/d;b.vy=(y-b.y)*v/d
   this.owner=-1;this.charging=false;this.last=f.id;this.lock=.21;this.power=0
   f.kick=.24;arcadeCue('kick',v/290)
 }
 private pass(f:Player){
   const mates=this.squad.filter(q=>q.side===f.side&&q!==f&&q.role!==3)
   const merit=(q:Player)=>q.x*f.side*.25+Math.min(...this.squad.filter(r=>r.side!==q.side).map(r=>dist(r,q)))-dist(f,q)*.12
   const to=mates.sort((a,b)=>merit(b)-merit(a))[0]
   this.kick(f,to.x+10*f.side,to.y,295)
   if(f.side===1)this.control=to.id
 }
 private nearest(side:number){
   return this.squad.filter(f=>f.side===side&&f.role!==3).sort((a,b)=>dist(a,this.ball)-dist(b,this.ball))[0]
 }
 input(i:number,type:Action,x:number,y:number){
   if(i===-1){
     this.touch=type==='start'||type==='move'&&this.held.has(-1)?{x,y}:null
     return
   }
   if(this.startIn>0)return
   const me=this.squad[this.control]
   if(i===0&&type==='cancel'){this.power=0;this.charging=false}
   if(i===0&&type==='start')this.charging=this.possession
   if(i===0&&type==='end'&&this.charging&&this.possession){
     const far=clamp((W-me.x-110)/145)
     const angle=this.aim||(me.y>C?-1:1)
     const yTarget=C+angle*(30-16*far+this.power*6)
     this.kick(me,W+3,yTarget,215+this.team(me).power*10+this.power*172)
   }
   if(type!=='start')return
   if(i===1){
     if(this.owner===me.id)this.pass(me)
     else if(this.owner!==3)this.control=this.nearest(1).id
   }
   if(i===0&&this.owner!==me.id&&this.owner!==3&&this.cooldown<=0){
     this.cooldown=.78;me.kick=.26
     const d=Math.max(1,dist(me,this.ball))
     me.x=clamp(me.x+(this.ball.x-me.x)*Math.min(1,26/d),8,W-8)
     me.y=clamp(me.y+(this.ball.y-me.y)*Math.min(1,26/d),8,H-8)
     if(dist(me,this.ball)<19&&this.owner!==7){
       if(this.owner>=4)this.squad[this.owner].stun=.53
       this.take(me);arcadeCue('kick',1.3)
     }else me.stun=.14
   }
 }
 private move(f:Player,dx:number,dy:number,speed:number,dt:number){
   const d=Math.hypot(dx,dy)
   const step=f.stun<=0?Math.min(d,dt*speed):0
   f.walk=mix(f.walk,step>.02?1:0,dt*16)
   if(d===0)return
   if(Math.abs(this.vertical?dy:dx)>1)f.dir=Math.sign(this.vertical?dy:dx)
   f.x=clamp(f.x+dx/d*step,7,W-7);f.y=clamp(f.y+dy/d*step,7,H-7)
 }
 private update(dt:number){
   const b=this.ball,carrier=this.squad[this.owner]
   this.seconds-=dt;this.heldFor+=dt;this.lock-=dt;this.cooldown-=dt
   const closest=[this.nearest(1),this.nearest(-1)]
   for(const f of this.squad){
     f.kick-=dt;f.stun-=dt
     const sign=f.side,playerSide=sign===1,ally=carrier?.side===sign
     const v=69+this.team(f).pace*2
     let x=f.x,y=f.y,speed=v
     if(f.role===3){
       x=playerSide?15:W-15
       y=clamp(C+(b.y-C)*.65,C-goal+8,C+goal-8)
       speed=69
       if(carrier===f&&this.heldFor>.67)this.pass(f)
     }else if(f.id===this.control){
       let dx=+this.held.has(3)-+this.held.has(2),dy=+this.held.has(5)-+this.held.has(4)
       if(this.touch){
         const screen=this.xy(f.x,f.y)
         dx=(this.touch.x-screen.x)/this.unit;dy=(this.touch.y-screen.y)/this.unit
       }else{dx*=100;dy*=100}
       if(this.vertical)[dx,dy]=[-dy,dx]
       this.aim=Math.abs(dy)>6?Math.sign(dy):0
       x+=dx;y+=dy;speed=v*1.22
       if(carrier===f&&this.charging)this.power=clamp(this.power+dt*1.6)
     }else if(carrier===f){
       const ahead=this.squad.slice(0,3).find(r=>dist(r,f)<32)
       x=8;y=C+Math.sin(this.clock*2.5+f.id)*34;speed=v*.87
       if(this.heldFor>.4&&f.x<150){
         const target=C+(this.squad[3].y>C?-28:28)+Math.random()*18-9
         this.kick(f,-4,target,211+this.team(f).power*10)
       }else if(ahead&&this.heldFor>.55&&f.x>154)this.pass(f)
     }else if(!ally&&closest[+!playerSide]===f){
       x=b.x+b.vx*.055;y=b.y+b.vy*.055;speed=v*(playerSide?.86:.95)
     }else{
       const advance=ally?f.role===0?69:24:f.role===0?39:90
       x=clamp(b.x+(ally?1:-1)*sign*advance,44,W-44)
       y=mix([C,39,H-39][f.role],b.y,ally?.12:.34);speed=v*.8
     }
     this.move(f,x-f.x,y-f.y,speed,dt)
   }
   if(this.owner>=0){
     const f=this.squad[this.owner]
     b.x=f.x+f.side*10;b.y=f.y;b.vx=b.vy=0
     if(f.role!==3&&this.heldFor>.38){
       for(const q of this.squad){
         if(q.side===f.side||q.stun>0||dist(q,b)>(q.role===3?15:10))continue
         f.stun=.35;this.take(q);arcadeCue('kick',1.47);break
       }
     }
   }else{
     b.x+=b.vx*dt;b.y+=b.vy*dt
     b.vx*=Math.exp(-dt*.63);b.vy*=Math.exp(-dt*.63)
     if(b.y<4||b.y>H-4){b.y=clamp(b.y,4,H-4);b.vy*=-.79}
     for(const f of this.squad){
       if(f.stun>0||this.lock>0&&this.last===f.id)continue
       const keeper=f.role===3
       if(dist(f,b)<(keeper?14:10)){
         this.take(f)
         if(keeper){this.sparkAt(f,'TEPIS!',mint);arcadeCue('kick',.85)}
         break
       }
     }
   }
   if(b.x<=0||b.x>=W){
     const home=b.x>=W
     if(Math.abs(b.y-C)<goal){
       if(home)this.score++;else this.visitor++
       this.sparkAt(b,'GOL!',amber);play('applause',1.55)
       this.reset(home?4:0,home?'GOL KAMU!':'GOL LAWAN')
     }else{
       b.x=clamp(b.x,1,W-1);b.vx*=-.8
       if(this.owner>=0)this.squad[this.owner].x=clamp(this.squad[this.owner].x,15,W-15)
     }
   }
   if(this.seconds<=0||Math.max(this.score,this.visitor)>=3){
     arcadeCue('whistle')
     this.end(this.score===this.visitor?'Seri':this.score>this.visitor?'Juara lapangan!':'Lawan menang',
      teams[this.club[0]].code+'  '+this.score+' – '+this.visitor+'  '+teams[this.club[1]].code,this.score>=this.visitor)
   }
 }
 private sparkAt(f:Point,label:string,color:string){
   const pos=this.xy(f.x,f.y);this.spark(pos.x,pos.y,color,label,20)
 }
 private field(){
   const {art:p,unit:u,mid,w,h}=this
   const a=teams[this.club[0]],b=teams[this.club[1]]
   p.shade(0,h,'#120f33','#2b3674','#16122e');stars(p,this.time,h)
   if(!this.vertical)for(const d of [-1,1]){
     const x=mid+d*(W/2*u+(mid-W/2*u)*.56)
     p.halo(x,h*.25,80,'#79dbff6e')
     if(mid-W/2*u<79)continue
     p.box(x-3,70,6,h-70,'#13132f')
     p.box(x-1,68,2,h-68,'#424679')
     p.slab(x-24,59,48,24,ink,4)
     for(let i=-2;i<=2;i++)for(let j=0;j<2;j++)p.box(x+i*8-3,63+j*9,6,6,ivory)
     p.halo(x,71,47,'#dcffffbc')
     const kit=d<0?a.kit:b.kit
     p.slab(x-19,96,38,90,ink)
     p.box(x-16,99,32,83,kit)
     for(let j=0;j<3;j++)p.text((d<0?a:b).code[j],x,116+j*24,25,ivory)
   }
   const y=h*(this.vertical?.53:.54)-(this.vertical?W:H)*u*.5
   stand(p,Math.max(0,y-50),y-12,this.time,a.kit,b.kit)
   p.c.save();p.c.translate(mid,h*(this.vertical?.53:.54))
   if(this.vertical)p.c.rotate(-Math.PI/2)
   p.c.scale(u,u);p.c.translate(-W/2,-C)
   p.box(-12,-12,W+24,H+24,'#072f3a')
   for(let j=0;j<12;j++)p.box(j*36-1,-7,37,H+14,j%2?'#158360':'#1d9361')
   for(let j=0;j<270;j++)p.box((j*79)%W,j*41%H,2,1,'#b4ff9455')
   const white='#bdffd0'
   for(const i of [0,H])p.box(0,i,W,2,white)
   for(const i of [0,W/2,W])p.box(i,0,2,H,white)
   p.oval(W/2,C,36,36,white);p.oval(W/2,C,34,34,'#198059');p.oval(W/2,C,3,3,white)
   for(const d of [-1,1])p.at(d===1?0:W,C,1,()=>{
     for(const k of [1,2]){
       const dx=k===1?24:62,dy=k===1?49:78
       p.box(dx,-dy,2,2*dy,white);for(const m of [-1,1])p.box(0,m*dy,dx,2,white)
     }
     p.oval(44,0,2,2,ivory)
     p.box(-16,-goal,16,goal*2,'#122441')
     for(let i=0;i<=4;i++)p.box(-16+i*4,-goal,1,goal*2,'#92bada')
     for(let i=-goal;i<=goal;i+=5)p.box(-16,i,16,1,'#92bada')
     for(const s of [-1,1])p.box(-18,s*goal-2,22,4,ivory)
     p.box(-18,-goal,3,goal*2,d===1?a.kit:b.kit)
   },d)
   p.c.restore()
   p.slab(mid-108,3,216,26,ink,4)
   p.text(a.code+'  '+this.score,mid-68,16,21,mint)
   p.text(b.code+'  '+this.visitor,mid+68,16,21,pink)
   p.text(Math.max(0,Math.ceil(this.seconds))+' s',mid,16,21,amber)
 }
 draw(dt:number){
   if(this.startIn>0){
     this.startIn-=dt
     if(this.startIn<=0){this.running=true;arcadeCue('whistle')}
   }else{
     const steps=Math.ceil(dt*100)
     for(let i=0;i<steps&&!this.result&&this.startIn<=0;i++)this.update(dt/steps)
   }
   this.status='NPC '+this.visitor+' · '+Math.max(0,Math.ceil(this.seconds))+' dtk'
   this.hint=this.owner===3?'Kiper bersiap mengoper':this.possession?this.squad[this.control].x<224?'Giring bola atau oper ke rekan':'Tahan tembak, lepas untuk menendang':this.cooldown>0?'Kejar bola atau ganti pemain':'Tekel untuk merebut bola'
   this.field()
   const {art:p,unit:u}=this
   for(const f of [...this.squad].sort((a,b)=>this.vertical?b.x-a.x:a.y-b.y)){
     const {x,y}=this.xy(f.x,f.y),active=f.id===this.control
     const team=this.team(f),s=clamp(u*.79,.66,1.32)
     const alt=f.side<0&&this.awayStrip
     p.box(x-6*s,y+4*s,12*s,2,f.side===1?mint:pink)
     p.oval(x,y+2,11*s,4*s,active?amber:'#09294099')
     if(active){
       for(let j=0;j<5;j++)p.box(x-5+j,y-37*s+j,11-2*j,1,amber)
       if(this.power>0)this.bar(x-13,y+8,26,this.power,amber)
     }
     athlete(p,x,y,s,f.dir,this.time,f.role===3?amber:alt?team.trim:team.kit,alt?team.kit:team.trim,f.walk,clamp(f.kick*5),f.id)
   }
   if(this.touch&&this.held.has(-1)){p.oval(this.touch.x,this.touch.y,6,6,'#fff19f88');p.star(this.touch.x,this.touch.y,6,ivory)}
   const b=this.xy(this.ball.x,this.ball.y)
   this.trail.push({...this.ball});if(this.trail.length>7)this.trail.shift()
   if(this.owner<0)this.trail.forEach((s,i)=>{const a=this.xy(s.x,s.y);p.oval(a.x,a.y,i*.55,i*.55,'#fffba778')})
   football(p,b.x,b.y-2,Math.max(5,u*6),this.time*7)
   if(this.startIn>0){
     p.slab(this.mid-110,this.h*.38-24,220,46,'#101533ee',5)
     p.text(this.message,this.mid,this.h*.38-6,26,amber)
     p.text(this.vertical?'Serang ke atas ↑':'Serang ke kanan →',this.mid,this.h*.38+11,16,ivory)
   }
 }
}

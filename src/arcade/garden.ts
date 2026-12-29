import {Game,type Action} from './game'
import {Art,amber,mint,pink,ivory,ink,rand,clamp,hills,clouds} from './pixel'
import {arcadeCue} from '../sound'

const seeds=[
 {name:'Cabai',cost:30,hp:68,c:'#ff533f',use:'Tembak cepat'},
 {name:'Mint',cost:45,hp:78,c:'#5ae8ff',use:'Bekukan hama'},
 {name:'Durian',cost:25,hp:235,c:'#c4e545',use:'Tahan & balas'},
 {name:'Delima',cost:65,hp:84,c:'#ff81a6',use:'Ledakan area'}
]
type Guard={x:number,y:number,id:number,hp:number,cool:number}
type Bug={x:number,y:number,id:number,hp:number,max:number,chill:number,hit:number,attack:number}
type Shot={x:number,y:number,id:number}
export function guardian(p:Art,x:number,y:number,id:number,s:number,t:number){
 const c=seeds[id].c
 p.at(x,y,s,()=>{
   const bob=1.4*Math.sin(t*4+id)
   p.oval(0,14,15,4,'#15373e7d')
   for(const d of [-1,1])p.at(0,0,1,()=>{
     p.line(2,11,10,7,ink,6);p.line(3,11,11,7,'#309756',4);p.box(8,8,6,2,'#a5e956')
     p.box(3,12,6,4,'#193935')
   },d)
   p.at(0,bob,1,()=>{
     if(id===2)for(let j=0;j<13;j++){
       const a=j*.483
       p.slab(Math.cos(a)*13-3,Math.sin(a)*11-4,7,7,ink)
       p.box(Math.cos(a)*13-2,Math.sin(a)*11-3,5,5,c)
     }
     p.slab(-13,-12,26,24,ink,5);p.slab(-11,-10,22,20,c,4)
     p.box(-8,6,17,3,'#61224e5b')
     if(id===0){p.line(-9,-6,-14,-16,ink,6);p.line(-8,-6,-13,-14,c,4)}
     if(id===1)for(const d of [-1,1])p.line(d*5,-8,d*10,-16,'#c6ffff',4)
     if(id===3)for(let j=-1;j<=1;j++)p.box(j*6-2,-16,4,6,amber)
     if(id===0||id===2){p.box(-2,-16,4,7,'#106740');p.slab(0,-17,9,5,'#96db46')}
     p.slab(-7,-5,19,11,'#24203a',3)
     for(const k of [-3,6]){p.box(k,-2,3,5,ivory);p.box(k,2,3,1,c)}
     p.box(-8,-8,6,2,ivory);p.box(0,4,4,2,amber)
   })
 })
}
export function beetle(p:Art,x:number,y:number,id:number,s:number,t:number){
 p.at(x,y,s,()=>{
   const c=[amber,'#fb7c54','#be89ff',pink][id]
   p.oval(0,12,15,4,'#12304966')
   for(let j=0;j<4;j++)p.line(-10+6*j,6,j*7-13+3*Math.cos(t*14+j),11,ink,4)
   p.slab(-14,-9,28,20,ink,5);p.slab(-12,-7,24,14,'#545073',4)
   for(let j=-1;j<=1;j++){p.box(j*6-3,-7,4,10,c);p.box(j*6-3,-7,4,3,ivory)}
   p.slab(-16,-5,15,14,ink);p.box(-13,-1,8,4,pink);p.box(-12,0,3,2,ivory)
   if(id===1)for(const d of [-1,1])p.line(3,-7,d*9,-13+Math.sin(t*18)*3,mint,4)
   if(id>=2){p.slab(-13,-14,28,8,'#352848');p.box(-10,-13,21,3,c);p.line(-11,-7,-18,-13,ivory,3)}
   if(id===3)for(const j of [-1,0,1])p.box(j*7-3,-18,5,6,amber)
 })
}
export class Garden extends Game{
 private guards:Guard[]=[]
 private bugs:Bug[]=[]
 private shots:Shot[]=[]
 private hearts=3
 private dew=100
 private phase=0
 private spawned=0
 private next=1.6
 private storm=0
 private flash=0
 private cursor={x:1,y:1}
 private seed=0
 private dig=false
 private msg=''
 private until=0
 private get tile(){return Math.min((this.h-97)/4.25,(this.w-22)/7.45)}
 private get left(){return this.mid-this.tile*3.32}
 private get top(){return (this.h+28-this.tile*4)/2}
 private get card(){return Math.min(103,(this.w-12)/4)}
 private get deck(){return Math.max(7,this.top-77)}
 private get total(){return 6+this.phase*3}
 constructor(p:Art){super(p);this.badge='Poin'}
 private say(msg:string){this.msg=msg;this.until=this.time+1.34}
 private put(){
   const {x,y}=this.cursor,id=this.seed
   const old=this.guards.find(g=>g.x===x&&g.y===y)
   if(this.dig){
     if(!old){this.say('Pilih penjaga yang akan dicabut');return}
     this.guards.splice(this.guards.indexOf(old),1);this.dew+=Math.floor(seeds[old.id].cost*.5)
     this.dig=false;arcadeCue('leaf',.77);return
   }
   if(old){this.say('Petak terisi');return}
   if(this.bugs.some(b=>b.y===y&&Math.abs(b.x-x)<.55)){this.say('Petak dikuasai hama');return}
   if(this.dew<seeds[id].cost){this.say('Tunggu embun terkumpul');return}
   this.running=true;this.dew-=seeds[id].cost
   this.guards.push({x,y,id,hp:seeds[id].hp,cool:.18})
   arcadeCue('leaf');this.spark(this.left+(x+.5)*this.tile,this.top+(y+.5)*this.tile,mint,'',6)
 }
 input(i:number,type:Action,x:number,y:number){
   if(type!=='start')return
   if(i<0){
     if(y>=this.deck&&y<this.deck+54){
       const card=Math.floor((x-this.mid)/this.card+2)
       if(card>=0&&card<4){this.seed=card;this.dig=false;arcadeCue('leaf',1+card*.12)}
       return
     }
     const col=Math.floor((x-this.left)/this.tile),row=Math.floor((y-this.top)/this.tile)
     if(col<0||col>5||row<0||row>3)return
     this.cursor={x:col,y:row};this.put()
   }else if(i===0)this.put()
   else if(i===1)this.dig=!this.dig
   else if(i===2){
     if(this.storm<1){this.say('Badai belum siap');return}
     this.storm=0;this.flash=.5;arcadeCue('frost')
     for(const b of this.bugs){b.hp-=83;b.chill=3;b.hit=.18}
   }else if(i<=6){this.seed=i-3;this.dig=false}
   else{
     const d=[[0,-1],[0,1],[-1,0],[1,0]][i-7]
     this.cursor.x=clamp(this.cursor.x+d[0],0,5);this.cursor.y=clamp(this.cursor.y+d[1],0,3)
   }
 }
 private lane(k:number,phase:number){return (k*3+phase+Math.floor(k/7))%4}
 private update(dt:number){
   this.dew=Math.min(250,this.dew+dt*(5+this.phase*.5))
   this.storm=clamp(this.storm+dt*.044)
   this.next-=dt;this.flash-=dt
   if(this.spawned<this.total&&this.next<=0){
     const k=this.spawned++,phase=this.phase
     const id=phase===4&&k===this.total-1?3:phase>0&&k%4===2?2:k%5===3?1:0
     const y=this.lane(k,phase)
     const hp=[50,35,135,680][id]+phase*10
     this.bugs.push({x:6.45,y,id,hp,max:hp,chill:0,hit:0,attack:0})
     this.next=2.04-phase*.26
   }
   for(const b of this.bugs){
     b.chill-=dt;b.hit-=dt;b.attack-=dt
     const block=this.guards.find(q=>q.y===b.y&&Math.abs(q.x-b.x)<.63)
     if(block){
       if(b.attack<=0){
         block.hp-=b.id===3?44:17;b.attack=b.chill>0?1.1:.68
         if(block.id===2){b.hp-=24;b.hit=.12}
         arcadeCue('chop',.53)
       }
     }else b.x-=dt*[.43,.69,.31,.25][b.id]*(b.chill>0?.46:1)
   }
   this.guards=this.guards.filter(g=>g.hp>0)
   for(const g of this.guards){
     g.cool-=dt
     if(g.id===2||g.cool>0||!this.bugs.some(b=>b.y===g.y&&b.x>=g.x-.22))continue
     this.shots.push({x:g.x+.18,y:g.y,id:g.id})
     g.cool=[.94,1.39,0,2.13][g.id];arcadeCue('leaf',.64+g.id*.1)
   }
   this.shots=this.shots.filter(q=>{
     q.x+=dt*5.6
     const hit=this.bugs.find(b=>b.y===q.y&&Math.abs(q.x-b.x)<.35)
     if(!hit)return q.x<7
     for(const b of this.bugs)if(b===hit||q.id===3&&Math.hypot(hit.x-b.x,hit.y-b.y)<1.4){
       b.hp-=[23,20,0,59][q.id];b.hit=.11
       if(q.id===1)b.chill=2.55
     }
     if(q.id===3)this.spark(this.left+(q.x+.5)*this.tile,this.top+(q.y+.5)*this.tile,pink)
     return false
   })
   this.bugs=this.bugs.filter(b=>{
     if(b.hp<=0){
       this.dew+=8;this.storm=clamp(this.storm+.029);this.score+=(b.id+1)*50
       this.spark(this.left+(b.x+.5)*this.tile,this.top+(b.y+.5)*this.tile,amber,'+8',7)
       arcadeCue('clack',.84);return false
     }
     if(b.x<-.55){this.hearts--;arcadeCue('blast');return false}
     return true
   })
   if(this.hearts<=0){this.end('Kebun diserbu','Bertahan sampai gelombang '+(this.phase+1),false);return}
   if(this.spawned===this.total&&!this.bugs.length){
     if(this.phase===4){this.end('Panen raya!',this.score+' poin · Kebun selamat');return}
     this.phase++;this.spawned=0;this.next=3;this.dew+=30
     this.say('Gelombang '+(this.phase+1)+' • +30 embun');arcadeCue('bonus')
   }
 }
 draw(dt:number){
   if(this.running)this.update(dt)
   const {art:p,w,h,mid,top,left,tile:s,time:t}=this
   this.status='Embun '+Math.floor(this.dew)
   this.hint=this.time<this.until?this.msg:this.dig?'Ketuk penjaga untuk mengembalikan 50% embun':!this.running?'Pilih bibit, lalu ketuk petak kebun':seeds[this.seed].use+' · Badai '+Math.floor(this.storm*100)+'%'
   p.shade(0,h,'#244180','#ffad85','#2a8954')
   p.oval(.78*w,top*.42,32,32,'#ffdb91')
   clouds(p,t,top*.91,'#ffb79188',ivory)
   hills(p,top+6,Math.max(30,top*.43),'#266065',4)
   p.box(0,top-8,w,h,'#195447')
   for(let i=0;i<w;i+=19){
     p.slab(i,top-20,14,26,'#623f41')
     p.slab(i+1,top-20,12,24,'#bd8053')
   }
   for(let i=0;i<170;i++){
     const a=rand(i+2)*w,b=top+rand(i+28)*(h-top)
     p.slab(a,b,15,8,i%2?'#196049':'#257457')
     if(i%3===0)p.star(a+3,b,2,i%2?amber:pink)
   }
   if(left>54){
     for(const d of [-1,1]){
       const x=d<0?left*.44:w-left*.48
       for(let i=0;i<6;i++){
         const a=x+Math.sin(i*41+t*.44)*left*.3,b=top+i*s*.73
         p.box(a-5,b-17,11,35,'#693744')
         for(let j=0;j<4;j++)p.slab(a-26+j*4,b-19-9*j,52-j*8,19,['#113c44','#1c6f52','#3ea55a','#9ac956'][j],5)
         p.star(a+6,b-32,3,i%2?pink:amber)
       }
       const y=top+s*1.87
       p.slab(x-27,y-36,54,82,ink,6);p.slab(x-24,y-33,48,76,d<0?'#aa6651':'#574969',6)
       for(let j=0;j<8;j++)p.box(x-35+j*4,y-32-j*4,70-j*8,5,d<0?j%2?amber:'#ef7949':j%2?pink:'#a44574')
       p.slab(x-17,y-12,34,54,ink,9)
       const tint=d===1?pink:mint
       p.halo(x,y+2,38,tint+'9a')
       p.star(x,y+2,9,tint);p.star(x,y+2,4,ivory)
     }
   }
   p.slab(left-6,top-5,6*s+12,4*s+10,'#46354a')
   for(let y=0;y<4;y++)for(let x=0;x<6;x++){
     const a=left+x*s,b=top+y*s
     p.box(a,b,s+1,s+1,(x+y)%2?'#7bb451':'#90c65b')
     p.box(a+1,b+s-3,s-1,3,'#3f8e50')
     for(let j=0;j<5;j++)p.box(a+rand(j+11*x)*s,b+rand(j+19*y)*s,3,2,'#599a49')
     if(this.cursor.x===x&&this.cursor.y===y)for(const d of [0,s-3]){
       p.box(a+d,b,3,s,ivory);p.box(a,b+d,s,3,ivory)
     }
   }
   if(this.spawned<this.total&&this.next<=1.7){
     const b=top+(this.lane(this.spawned,this.phase)+.5)*s,a=left+6.36*s+Math.sin(t*6)*3
     p.slab(a-9,b-11,18,22,ink)
     p.text('!',a,b,21,amber)
   }
   for(const g of this.guards){
     const x=left+(g.x+.5)*s,y=top+(g.y+.5)*s
     guardian(p,x,y,g.id,s/42,t+x)
     if(g.hp<seeds[g.id].hp)this.bar(x-s*.31,y+s*.28,s*.62,g.hp/seeds[g.id].hp,mint)
   }
   for(const b of this.bugs){
     const x=left+(b.x+.5)*s,y=top+(b.y+.5)*s
     beetle(p,x,y,b.id,s/(b.id===3?29:43),t)
     if(b.hit>0||b.chill>0)p.star(x,y-6,6,b.hit>0?ivory:mint)
     if(b.hp<b.max)this.bar(x-s*.27,y+s*.3,s*.54,b.hp/b.max,pink)
   }
   for(const q of this.shots){
     const x=left+(q.x+.5)*s,y=top+(q.y+.46)*s
     p.oval(x,y,6,6,ink);p.oval(x,y,5,5,seeds[q.id].c);p.star(x,y,2,ivory)
   }
   if(this.flash>0)for(let i=0;i<48;i++)p.star(rand(i)*w,(rand(i+7)*h+t*320)%h,4,mint)
   for(let i=0;i<4;i++){
     const a=mid+(i-2)*this.card,b=this.deck,c=seeds[i],k=i===this.seed&&!this.dig
     p.slab(a+1,b,this.card-2,52,k?amber:ink)
     p.slab(a+3,b+2,this.card-6,48,k?'#6d3753':'#2b2448')
     guardian(p,a+this.card*.3,b+19,i,.82,t)
     p.text(String(c.cost),a+this.card*.73,b+18,18,c.cost<=this.dew?ivory:pink)
     p.text(c.name,a+this.card*.5,b+40,16,k?amber:ivory)
   }
   const y=top+s*4+21
   p.slab(mid-144,y-13,288,27,ink)
   p.text('Benteng '+this.hearts,mid-101,y,16,mint)
   p.text('Gel. '+(this.phase+1)+'/5',mid-22,y,16,ivory)
   this.bar(mid+22,y-3,107,this.storm,this.storm===1?amber:mint)
   if(h-y>44){
     const line=!this.running?'Tanam untuk memulai':seeds[this.seed].name+' • '+seeds[this.seed].use
     p.text(line,mid,y+36,19,amber)
     if(h-y>72)this.bar(mid-80,y+55,160,this.spawned/this.total,mint)
   }
 }
}

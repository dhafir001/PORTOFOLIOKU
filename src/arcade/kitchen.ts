import {Game,type Action} from './game'
import {Art,amber,ivory,ink,mint,pink,clamp,choose,rand,hero} from './pixel'
import {arcadeCue} from '../sound'

export const pantry=['Nasi','Ayam','Telur','Mi','Udang','Cabai','Daging','Sup','Ikan','Sayur','Susu','Buah','Cokelat','Roti','Keju','Tepung','Gula','Pisang']
const paint=['#fff8cf','#e39d52','#ffd135','#ffde81','#ff8864','#fe514a','#a74c3d','#ffb446','#6cd5e3','#84da63','#d1eefe','#ff5176','#824037','#f4b875','#ffcf39','#fff9f5','#f4c8ef','#ffe876']
const recipe=(name:string,a:number,b:number,c:number,form:number)=>({name,items:[a,b,c],form})
export const cuisine=['Nasi & lauk','Mi & kuah','Kedai','Manis']
export const recipes=[
 recipe('Nasi Goreng',0,2,5,0),recipe('Ayam Geprek',1,5,0,0),recipe('Nasi Udang',0,4,9,0),
 recipe('Nasi Bakar',0,8,5,0),recipe('Sate Ayam',1,5,9,1),recipe('Sate Sapi',6,9,5,1),
 recipe('Mi Aceh',3,4,5,2),recipe('Soto Ayam',7,1,2,2),recipe('Bakso',6,3,7,2),
 recipe('Mi Goreng',3,9,2,0),recipe('Sup Ikan',8,7,9,2),recipe('Mi Pedas',3,5,6,2),
 recipe('Burger Keju',13,6,14,3),recipe('Roti Telur',13,2,9,3),recipe('Roti Ayam',13,1,14,3),
 recipe('Piza Mini',15,14,6,4),recipe('Piza Laut',15,4,14,4),recipe('Martabak',15,2,6,4),
 recipe('Panekuk',15,10,2,5),recipe('Pisang Cokelat',17,12,13,5),recipe('Kue Keju',15,14,16,5),
 recipe('Es Buah',11,10,16,6),recipe('Es Pisang',17,10,11,6),recipe('Es Cokelat',12,16,10,6)
]
function ingredient(p:Art,x:number,y:number,id:number,s=1){
 const c=paint[id]
 p.at(x,y,s,()=>{
   p.oval(0,7,12,4,'#24153673')
   if(id===1||id===6||id===8||id===4){
     p.line(-9,5,5,-5,ivory,4);p.oval(2,-2,9,7,ink);p.oval(2,-2,8,6,c)
     p.box(-3,-6,7,2,'#ffffffaa');p.box(5,-3,2,2,ink)
     if(id===8){p.line(-5,-1,-11,-6,c,3);p.line(-5,-1,-11,4,c,3)}
   }else if(id===2){
     p.oval(0,0,12,8,ivory);p.oval(1,0,6,5,amber);p.box(-2,-3,4,2,ivory)
   }else if([5,9,11,17].includes(id)){
     p.oval(0,0,8,8,ink);p.oval(0,0,7,7,c);p.box(-5,-4,3,3,ivory)
     p.line(0,-7,5,-11,'#58d869',4)
     if(id===5||id===17)p.line(0,2,-10,7,c,3)
   }else if(id===10||id===15||id===16){
     p.slab(-8,-8,16,17,c);p.box(-6,-10,12,3,pink);p.box(-7,-5,14,4,'#769bdc')
     p.box(-5,1,10,2,'#985789')
   }else if(id===12||id===13||id===14){
     p.slab(-11,-7,22,15,ink);p.slab(-9,-6,18,12,c)
     for(let i=-1;i<=1;i++)p.box(i*5-2,-4,3,8,'#74304e51')
   }else{
     p.oval(0,-1,10,7,c);p.slab(-12,0,24,9,'#469ad0');p.box(-13,-1,26,3,ivory)
     for(let j=-1;j<2;j++)p.line(j*5,-4,j*4+2,-8,'#ad6b43',2)
   }
 })
}
export function meal(p:Art,x:number,y:number,id:number,s:number,t=0){
 const {form,items}=recipes[id],a=paint[items[0]],b=paint[items[1]],c=paint[items[2]]
 p.at(x,y,s,()=>{
   p.oval(0,9,23,8,ink);p.oval(0,6,23,8,'#81bde6');p.oval(0,4,23,8,ivory);p.oval(0,4,19,6,'#bd7159')
   if(form===0||form===2||form===4){
     p.oval(0,0,19,10,form===4?'#b57133':a)
     p.oval(0,-2,17,8,form===4?amber:a)
     for(let j=0;j<19;j++){
       const x=rand(j+4)*25-13,y=rand(j+7)*10-7
       p.slab(x,y,4,3,[b,c,'#64c453','#ed594e'][j%4],1)
     }
     if(form===2){p.slab(-19,0,38,11,'#ee554d',5);p.box(-20,0,40,3,ivory);p.box(-12,9,24,3,'#97304e')}
     else ingredient(p,-3,-6,items[1],.78)
   }else if(form===1){
     for(const j of [-1,0,1]){
       p.line(j*10-7,9,j*10+8,-13,amber,2)
       for(let k=0;k<4;k++)p.slab(j*10+k*3-7,2-k*5,8,7,k===2?b:a)
     }
   }else if(form===3||form===5){
     for(let j=0;j<4;j++){
       p.slab(-17,4-j*5,34,7,ink);p.slab(-16,3-j*5,32,6,[a,b,c,a][j])
     }
     p.oval(0,-12,16,5,form===3?'#ffb457':b)
     for(let j=0;j<6;j++)p.box(rand(j)*21-9,-14+j%3*2,2,1,ivory)
     if(form===5)p.oval(0,-15,6,4,pink)
   }else{
     p.slab(-13,-7,26,18,'#80dafa',6);p.box(-16,-7,32,4,ivory)
     for(const j of [-1,1,0])p.oval(j*8,-11+(j?2:-4),8,8,[a,c,b][j+1])
     p.box(-1,-26,4,11,'#86e37a');p.oval(2,-22,4,4,pink)
   }
   if(form<5)for(let i=0;i<3;i++)p.box(i*8-9+Math.cos(t*3+i)*2,-14-(t*10+i*5)%14,2,5,'#fff7daae')
 })
}
export class Kitchen extends Game{
 private order:number
 private round=1
 private step=0
 private ready=0
 private timeLeft=32
 private heat=0
 private picked:number[]=[]
 private choices:number[]=[]
 private deck:number[]=[]
 private combo=0
 private feedback=''
 private note=0
 private swing=0
 private get dish(){return recipes[this.order]}
 get syrup(){return this.dish.form===6}
 get action(){return this.syrup?'Aduk':'Masak'}
 private get card(){return Math.min(94,(this.w-22)/3)}
 private get row(){return Math.min(66,this.h*.16)}
 private get counter(){return Math.round(this.h-2*this.row-9)}
 private get zone(){return .56+(this.order%4)*.07}
 private get tolerance(){return .108-this.round*.005}
 constructor(p:Art,id:number){
   super(p);this.order=id;this.badge='Koin'
   this.deck=recipes.map((_,i)=>i).filter(i=>i!==id)
   this.prepare()
 }
 private prepare(){
   this.picked=[];this.heat=this.ready=this.step=0;this.timeLeft=34-this.round*2
   const list=pantry.map((_,i)=>i).filter(i=>!this.dish.items.includes(i))
   this.choices=[...this.dish.items]
   for(let i=0;i<3;i++)this.choices.push(list.splice(choose(list.length),1)[0])
   for(let j=5;j>0;j--){
     const i=choose(j+1),a=this.choices[j];this.choices[j]=this.choices[i];this.choices[i]=a
   }
 }
 private say(msg:string){this.feedback=msg;this.note=this.time+1.03}
 private serve(ok:boolean){
   this.step=2;this.ready=1.65
   if(ok){
     const tips=65+Math.ceil(this.timeLeft)*2+this.combo*15
     this.score+=tips;this.combo++
     this.say('Mantap! +'+tips);arcadeCue('bell');this.spark(this.mid,this.counter-16,amber,'',22)
   }else{this.combo=0;this.say('Pesanan terlambat');arcadeCue('blast',.73)}
 }
 input(i:number,type:Action,x:number,y:number){
   if(type!=='start'||this.step===2)return
   if(i<0){
     if(this.step===0){
       const col=Math.floor((x-this.mid)/this.card+1.5),r=Math.floor((y-this.counter)/this.row)
       if(col<0||col>2||r<0||r>1)return
       i=3+r*3+col
     }else i=this.step
   }
   if(this.step===0){
     if(i===0){this.say('Cari '+pantry[this.dish.items.find(n=>!this.picked.includes(n))!]);return}
     const v=this.choices[i-3]
     if(v===undefined||this.picked.includes(v))return
     this.running=true
     if(this.dish.items.includes(v)){
       this.picked.push(v);this.note=0;this.swing=.21;arcadeCue('chop',.89+this.picked.length*.2)
       if(this.picked.length===3){this.step=1;this.note=0}
     }else{this.timeLeft-=2;this.say('Salah bahan • −2 dtk');arcadeCue('clack',.54)}
   }else if(this.step===1&&i===1){
     this.heat+=.158;this.swing=.28;arcadeCue(this.syrup?'chop':'sizzle',1+this.heat*.42)
     if(this.heat>1){
       this.heat=.21;this.timeLeft-=3;this.combo=0
       this.say(this.syrup?'Terlalu cair!':'Gosong! −3 dtk');arcadeCue('blast',1.31)
     }
   }else if(this.step===1&&i===2){
     if(Math.abs(this.heat-this.zone)<=this.tolerance){this.serve(true)}
     else this.say(this.heat<this.zone?'Belum siap':'Tunggu penanda turun')
   }
 }
 draw(dt:number){
   const {art:p,w,h,mid,counter:y,time:t}=this
   this.swing=Math.max(0,this.swing-dt)
   if(this.step===2){
     this.ready-=dt
     if(this.ready<=0){
       if(this.round===6)this.end(this.score?'Kedai tutup!':'Coba lagi',this.score+' koin • 6 pesanan',this.score>0)
       else{this.round++;this.order=this.deck.splice(choose(this.deck.length),1)[0];this.prepare()}
     }
   }else if(this.running){
     this.timeLeft-=dt
     if(this.step===1)this.heat=clamp(this.heat-dt*(.092+this.round*.015))
     if(this.timeLeft<=0)this.serve(false)
   }
   this.status='Pesanan '+this.round+'/6'
   this.hint=this.time<this.note?this.feedback:['Ketuk tiga bahan sesuai resep','Ketuk '+this.action+' lalu Saji di zona hijau','Pesanan berikutnya…'][this.step]
   p.shade(0,h,'#562846','#d87550','#ffd275')
   for(let i=0;i<w;i+=34){
     p.box(i,0,32,y,i%3?'#ed965835':'#76385451')
     p.slab(i,0,34,26,i%68?ivory:pink)
   }
   if(y>235){
     const a=mid-89,b=92
     p.slab(a-5,b-5,188,99,'#48243c');p.shade(b,89,'#3f4178','#fc6579','#ffbe63')
     p.box(0,b,a,89,'#ad584a');p.box(mid+89,b,a,89,'#ad584a')
     p.oval(mid+38,b+50,21,21,'#ffea99')
     for(let i=0;i<17;i++){
       const x=a+11*i,v=12+rand(i)*33
       p.box(x,b+89-v,10,v,'#462b57')
       for(let k=5;k<v;k+=7)p.box(x+3,b+89-v+k,4,3,rand(k*i)>.6?amber:pink)
     }
     for(let i=0;i<4;i++)p.box(a+i*59,b,4,89,'#572840')
     p.box(a,b+31,180,4,'#572840');p.box(a-10,b+87,201,7,'#713642')
     for(const d of [-1,1]){
       const a=mid+101*d
       p.slab(a-9,152,19,31,'#7d3446')
       p.slab(a-7,151,15,30,'#e3a55a');p.box(a-9,147,19,8,'#853947')
       p.box(a-5,164,11,10,ivory);p.star(a,169,3,pink)
     }
   }
   for(const d of [-1,1]){
     const x=mid+d*Math.min(w*.405,260)
     p.box(x,0,2,y*.3,ink);p.halo(x,y*.3,44,'#ffcd718a')
     p.slab(x-13,y*.3-9,26,20,'#bb4342');p.box(x-8,y*.3-7,16,14,'#ffcb63')
     if(w>480){
       for(let i=0;i<3;i++){
         const a=mid+d*(116+i*29),b=94+(i%2)*9
         p.box(a,73,3,b-60,'#612b42');p.oval(a,b+12,8,10,'#682c49');p.oval(a,b+13,6,8,i===0?amber:'#94a4b6')
       }
     }
     const cy=y-(y>235?46:3)+(this.step===2?Math.sin(t*14)*6:0)
     hero(p,x,cy,Math.min(2.61,y/66),t+(d>0?1:0),-d,false,false,d===1)
     if(y>235){
       p.box(x-31,cy-5,62,7,'#57304b')
       p.box(x-31,cy+2,62,27,'#963f37')
       if(this.step===2)p.star(x,cy-104,7,amber)
     }
   }
   const width=Math.min(w-14,430)
   p.slab(mid-width/2,7,width,62,ink,5);p.slab(mid-width/2+3,10,width-6,56,'#482347',4)
   meal(p,mid-width/2+34,43,this.order,.95,t)
   p.text(this.dish.name,mid,27,23,amber,width-126)
   p.text(Math.ceil(Math.max(0,this.timeLeft))+' dtk',mid+width/2-32,26,18,this.timeLeft<8?pink:ivory)
   this.dish.items.forEach((v,i)=>p.text(pantry[v],mid+(i-1)*(width-63)/3+21,51,18,this.picked.includes(v)?mint:ivory,(width-65)/3))
   this.bar(mid-width*.46,70,width*.92,this.timeLeft/(34-this.round*2),this.timeLeft<8?pink:amber)
   p.shade(y-22,h-y+22,'#6f3542','#e48a52','#783841')
   for(let j=0;j<9;j++)p.box(0,y+j*18,w,2,'#78384677')
   const k=Math.min(2.6,(y-80)/52,w/138)
   if(this.step<2){
     const cy=y-42
     p.slab(mid-54*k,cy,108*k,17*k,ink,6);p.slab(mid-52*k,cy+3,104*k,13*k,this.syrup?'#2d6898':'#667089',5)
     for(let j=-2;j<=2;j++)p.box(mid+j*k*13,cy+8*k,6*k,4*k,j===0?pink:amber)
     if(this.step===1&&!this.syrup)for(let j=-4;j<=4;j++){
       const flame=(7+6*Math.sin(t*18+j))*k
       p.slab(mid+j*7*k,cy-flame,6*k,flame+4,pink);p.box(mid+j*7*k,cy-4,5*k,7,amber)
     }
     p.at(mid,cy-this.swing*22,k,()=>{
       if(this.syrup){
         p.oval(0,-7,35,17,ink);p.oval(0,-7,33,15,'#53a8c9')
         p.oval(0,-14,34,11,ivory);p.oval(0,-14,31,9,'#294365')
         p.box(-18,2,26,3,'#90edff')
         for(let i=0;i<8;i++)p.slab(rand(i)*45-25,-18+rand(i+3)*7,7,6,i%2?ivory:'#a2dcff')
         p.line(7,-11,27-this.swing*72,-35,ivory,3)
       }else{
         p.slab(23,-12,37,6,ink);p.oval(0,-8,34,12,ink);p.oval(0,-8,30,9,'#565577')
         p.line(-25,-9,-8,-13,'#95a8b9',2)
         if(this.step===1)for(let i=-2;i<3;i++)p.box(i*9+Math.cos(i+t*5)*2,-18-(i*3+14+t*26)%18,2,6,'#fff4dc9a')
       }
       this.picked.forEach((v,i)=>ingredient(p,(i-1)*15,-11-this.swing*44*(1+rand(v)),v,.93))
     })
   }else{
     p.halo(mid,y-53,85,'#ffdb6280')
     meal(p,mid,y-48,this.order,k*1.09,t)
   }
   if(!this.step)this.choices.forEach((v,i)=>{
     const a=mid+(i%3-1.5)*this.card,b=y+Math.floor(i/3)*this.row,done=this.picked.includes(v)
     p.slab(a+2,b,this.card-5,this.row-4,done?mint:ink,4)
     p.slab(a+5,b+3,this.card-11,this.row-10,done?'#216e67':'#352448')
     ingredient(p,a+this.card*.5,b+this.row*.34,v,Math.min(1.25,this.row/46))
     p.text(pantry[v],a+this.card*.5,b+this.row*.7,17,done?mint:ivory)
     p.text(String(i+1),a+13,b+12,13,amber)
     if(this.time<this.note&&this.feedback==='Cari '+pantry[v])p.star(a+this.card-16,b+15,6,amber)
   })
   else if(this.step===1){
     const yw=y+this.row*.88
     p.slab(mid-136,yw-32,272,69,ink,5)
     p.text(this.syrup?'Aduk sampai pas':'Jaga suhu wajan',mid,yw-16,20,ivory)
     p.box(mid-118,yw+3,236,13,'#e45857')
     p.box(mid-118+(this.zone-this.tolerance)*236,yw+3,this.tolerance*472,13,'#44d890')
     p.box(mid-120+236*this.heat,yw-1,5,22,ivory)
   }else{
     p.text(this.feedback,mid,y+this.row*.66,28,amber)
     if(this.combo)p.text('Kombo ×'+this.combo,mid,y+this.row*1.18,21,mint)
   }
 }
}

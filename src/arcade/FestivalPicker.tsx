import {useEffect,useRef,useState,type CSSProperties} from 'react'
import {Art,amber,clouds,hills,stars} from './pixel'
import {horse,horses,tracks,powers} from './derby'
import {meal,recipes,cuisine,pantry} from './kitchen'
import {accents,titles} from './game'
import {arcadeCue} from '../sound'

export function FestivalPicker({id,back,start}:{id:number,back:()=>void,start:(selection:number,track:number)=>void}){
 const race=id===19
 const [sel,set]=useState(0),[track,route]=useState(0)
 const wrap=useRef<HTMLDivElement>(null)
 const offset=race?0:Math.floor(sel/6)*6
 const options=race?horses:recipes.slice(offset,offset+6)
 const index=race?track:offset/6
 const current=horses[sel]
 useEffect(()=>{
   const [stage,...cards]=Array.from(wrap.current!.querySelectorAll('canvas')).map((c,i)=>new Art(c,i?128:212,i?62:105))
   const draw=(p:Art,n:number,t:number,large=false)=>{
     const {w,h}=p
     if(race){
       p.shade(0,h,...[['#49429e','#fe9e76'],['#275092','#8adefb'],['#131532','#b647b3']][track])
       stars(p,t,h*.71);clouds(p,t,h*.65,'#ffe2f03b','#fffaca40')
       p.oval(w*.72,h*.32,h*.2,h*.2,track?'#f5ffe9':amber)
       hills(p,h*.84,h*.35,['#643c7a','#deddf7','#451f6c'][track],2,t*39)
       p.box(0,h*.85,w,h*.15,['#613e4e','#7b8cb5','#311847'][track])
       horse(p,w*.51,h*.91,n,h/55,t,false,large)
     }else{
       p.shade(0,h,'#6b254c','#e2624d','#ffae60')
       for(let i=0;i<w;i+=16)p.slab(i,-5,16,15,i%32?'#ffcb76':'#e64d47')
       p.box(0,h*.72,w,h*.28,'#763b44')
       meal(p,w*.5,h*.62,n,h/44,t)
     }
   }
   const animate=()=>{
     if(document.hidden)return
     const t=performance.now()/1000
     draw(stage,sel,t,true)
     cards.forEach((p,i)=>{if(i+offset===sel)draw(p,sel,t)})
   }
   cards.forEach((p,i)=>draw(p,offset+i,.4*i));animate()
   const timer=setInterval(animate,1000/18)
   return ()=>clearInterval(timer)
 },[sel,track,offset,race])
 return <section className={'arc-station picker festival '+(race?'derby':'diner')} data-lenis-prevent style={{'--tint':accents[id]} as CSSProperties}>
   <div className="arc-head"><button onClick={back}>‹ Menu</button><b>{titles[id]}</b><span>{race?'600 m':'24 resep'}</span></div>
   <div className="arena-scroll"><div className="pick-wrap" ref={wrap}>
     <div className="festival-hero">
       <canvas aria-hidden/>
       <div>
         <small>{race?'Kuda pilihan':'Pesanan pertama'}</small>
         <h3>{race?current.name:recipes[sel].name}</h3>
         {race?<><div className="race-stats">{[current.pace,current.energy].map((v,i)=><label key={i}>{i?'Stamina':'Kecepatan'}<meter min="0" max="10" value={v}/></label>)}</div>
           <p>{current.skill} • {powers[current.kind]}</p></>:<>
           <p>{recipes[sel].items.map(i=>pantry[i]).join(' + ')}</p>
           <p>Pilih bahan yang tepat dan jaga penanda di zona hijau.</p></>}
       </div>
     </div>
     <div className="festival-tabs" role="group" aria-label={race?'Pilih trek':'Kategori resep'}>
       {(race?tracks:cuisine).map((name,i)=><button key={name} aria-pressed={i===index} onClick={()=>{if(race)route(i);else set(i*6);arcadeCue(race?'hoof':'chop')}}>{name}</button>)}
     </div>
     <div className="festival-grid">
       {options.map(({name},j)=><button key={name} aria-pressed={sel===j+offset} onClick={()=>{set(j+offset);arcadeCue(race?'hoof':'clack',1.06+j*.04)}}><canvas aria-hidden/>{name}</button>)}
     </div>
     <div className="pre-fight">
       <p>{race?'Lawan 3 joki. Tahan Pacu untuk sprint dan lepaskan untuk memulihkan stamina.':'Layani 6 pesanan berbeda. Raih tip ekstra untuk pelayanan cepat dan kombo.'}</p>
       <button className="play-now" onClick={()=>{arcadeCue('bell');start(sel,track)}}>{race?'Mulai balap':'Buka kedai'} ▶</button>
     </div>
   </div></div>
 </section>
}

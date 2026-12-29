import {useState,type CSSProperties} from 'react'
import {teams} from './teams'
import {play} from '../sound'
import {choose} from './pixel'

function badge(id:number){
 const {kit,trim}=teams[id]
 const paths=['M3 2H19V16L11 22L3 16Z','M6 1H16V4H21V15L11 22L1 15V4H6Z','M11 0L21 6V17L11 23L1 17V6Z','M5 2H17L21 6V15L16 20H6L1 15V6Z']
 const marks=['M12 4L5 13H10L9 18L17 9H12Z','M5 7H8V10H10V6H12V10H14V7H17V14H5Z','M5 6L11 11L17 6V11L11 17L5 11Z','M9 6H13V9H17V13H13V17H9V13H5V9H9Z','M11 5L13 9L18 10L14 13L15 17L11 15L7 17L8 13L4 10L9 9Z']
 return <svg className="club-badge" aria-hidden viewBox="0 0 22 24" shapeRendering="crispEdges">
   <path d={paths[id%4]} stroke="#fff6cd" fill={kit} strokeWidth="1.4"/>
   <path d={marks[id%5]} fill={trim}/>
 </svg>
}
export function ClubPicker({back,start}:{back:()=>void,start:(a:number,b:number)=>void}){
 const [home,setHome]=useState(0),[away,setAway]=useState(9),[cpu,edit]=useState(false)
 function pick(id:number){
   play('tap',1+id*.02)
   if(cpu){if(id===home)setHome(away);setAway(id)}
   else{if(id===away)setAway(home);setHome(id)}
 }
 return <section className="arc-station picker club-picker" data-lenis-prevent style={{'--tint':'#80faca'} as CSSProperties}>
  <div className="arc-head"><button onClick={back}>‹ Menu</button><b>Bola Nusantara</b><span>4 vs 4</span></div>
  <div className="arena-scroll"><div className="pick-wrap clubs">
   <div className="club-versus">{[home,away].map((id,i)=><button key={i} aria-pressed={cpu===!!i} onClick={()=>edit(!!i)}>
    {badge(id)}<span><small>{i?'Lawan NPC':'Tim kamu'}</small>{teams[id].name}
    <em>Lari {teams[id].pace} · Tendang {teams[id].power}</em></span>
   </button>)}<b>VS</b></div>
   <div className="team-caption"><span>{cpu?'Pilih lawan NPC':'Pilih tim kamu'}</span>
    <button onClick={()=>{let n=choose(teams.length);while(n===home||n===away)n=(n+1)%teams.length;setAway(n);play('click')}}>Acak lawan ↻</button></div>
   <div className="team-grid">{teams.map(({name,kit},i)=><button key={i} aria-pressed={i===(cpu?away:home)} onClick={()=>pick(i)}
    style={{'--kit':kit} as CSSProperties}>
    {badge(i)}{name}{(i===home||i===away)&&<small aria-hidden>{i===home?'P1':'NPC'}</small>}
   </button>)}</div>
   <div className="pre-fight"><p>75 detik atau 3 gol. Ketuk panel lawan untuk memilih tim NPC.</p>
    <button className="play-now" onClick={()=>start(home,away)}>Mulai laga ▶</button>
   </div>
  </div></div>
 </section>
}

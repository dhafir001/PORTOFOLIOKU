import {useCallback,useEffect,useRef,useState,type CSSProperties} from 'react'
import {play} from '../sound'
import {Art,clamp,night} from './pixel'
import {cover} from './artwork'
import {accents,descriptions,titles,best,buttonSets,type Game,type Action} from './game'
import {Fishing,Runner} from './coast'
import {Hoops,Whack} from './court'
import {Crane,Flip} from './prizes'
import {Siege} from './siege'
import {Boxing,ArmMatch,type Lineup} from './combat'
import {MatchPicker} from './Picker'
import {Quiz} from './Quiz'
import './arcade.css'
import './cabinet.css'
import './season.css'
import {ClubPicker} from './ClubPicker'
import {Football} from './football'
import {Bowling} from './bowling'
import {Badminton} from './badminton'
import {AirWar} from './air'
import {Pool} from './pool'
import {Garden} from './garden'
import {Derby} from './derby'
import {Kitchen} from './kitchen'
import {FestivalPicker} from './FestivalPicker'
import './festival.css'
import {Gamepad} from '../Gamepad'

// Keep cartridge IDs stable for records, music and the original racing route.
const shelf=[16,17,18,19,12,13,14,15,9,0,1,2,3,4,5,6,7,8,10,11]
const palette=(id:number)=>({'--tint':accents[id]} as CSSProperties)
export function Library({index,choose,leave}:{index:number,choose:(id:number)=>void,leave:()=>void}){
 const wrap=useRef<HTMLDivElement>(null)
 const [selected,select]=useState(index)
 useEffect(()=>{
   const parent=wrap.current!
   const cards=Array.from(parent.querySelectorAll<HTMLButtonElement>('.cartridge'))
   const bg=parent.querySelector('canvas')!
   let backdrop=new Art(bg,576,324)
   function fit(){
     const ratio=innerWidth/innerHeight
     backdrop=new Art(bg,Math.round(clamp(ratio*324,260,920)),Math.round(clamp(260/ratio,324,640)))
   }
   fit()
   const thumbs=cards.map(b=>new Art(b.querySelector('canvas')!,184,72))
   const visible=new Set(cards)
   const observer=new IntersectionObserver(entries=>{
     for(const entry of entries){
       const btn=entry.target as HTMLButtonElement
       if(entry.isIntersecting)visible.add(btn)
       else visible.delete(btn)
     }
   },{root:parent,rootMargin:'80px'})
   cards.forEach(b=>observer.observe(b))
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
   let timer=0
   const draw=()=>{
     if(document.hidden)return
     const t=performance.now()/1000
     night(backdrop,t)
     thumbs.forEach((p,i)=>visible.has(cards[i])&&cover(p,shelf[i],t+i*2,innerWidth<innerHeight))
   }
   draw()
   if(!reduced)timer=window.setInterval(draw,1000/15)
   const viewport=()=>{fit();draw()}
   window.addEventListener('resize',viewport)
   function key(e:KeyboardEvent){
     const cols=getComputedStyle(cards[0].parentElement!).gridTemplateColumns.split(' ').length
     const step:Record<string,number>={ArrowLeft:-1,ArrowRight:1,ArrowDown:cols,ArrowUp:-cols}
     if(!step[e.code])return
     e.preventDefault()
     const k=cards.indexOf(document.activeElement as HTMLButtonElement)
     cards[k<0?shelf.indexOf(index):(k+step[e.code]+cards.length)%cards.length].focus()
   }
   const current=cards[shelf.indexOf(index)]
   current.focus({preventScroll:true})
   if(index!==shelf[0])current.scrollIntoView({block:'nearest'})
   window.addEventListener('keydown',key)
   return ()=>{observer.disconnect();clearInterval(timer);window.removeEventListener('resize',viewport);window.removeEventListener('keydown',key)}
 },[index])
 return <div ref={wrap} className="arc-library" data-lenis-prevent role="region" aria-label="Pilih minigame">
  <canvas className="arc-night" aria-hidden/>
  <button className="arc-exit" onClick={leave}>‹ Kapal</button>
  <div className="arc-shelf">
   <div className="arc-banner"><Gamepad/><h2>Pilih <span>Minigame</span></h2><Gamepad/></div>
   <div className="arc-games">
    {shelf.map((id,slot)=>{
      const title=titles[id]
      const top=best(id)
      const mark=()=>{if(id!==selected)play('tap',1.36+id*.05);select(id)}
      return <button key={title} className={'cartridge'+(selected===id?' lit':'')} style={palette(id)}
        onPointerMove={e=>{if(e.pointerType==='mouse'&&id!==selected)e.currentTarget.focus({preventScroll:true})}} onFocus={mark}
        aria-label={title} onClick={()=>choose(id)}>
       <div className="arc-illustration"><canvas aria-hidden/>
         <span className="arc-id">{String(slot+1).padStart(2,'0')}</span>
         {top?<span className="arc-best">★ {top}</span>:(id===9||id===11||id>=16)&&<span className="arc-best fresh">{id===11?'2P':id===9?'6 RING':'BARU'}</span>}
       </div>
       <div className="arc-label"><b>{title}</b><span>{descriptions[id]}</span></div>
      </button>
    })}
   </div>
  </div>
 </div>
}

export function createGame(id:number,art:Art,config=0,players?:Lineup,ring=0):Game{
 switch(id){
   case 1:return new Fishing(art)
   case 2:return new Runner(art)
   case 3:return new Hoops(art)
   case 4:return new Whack(art)
   case 5:return new Flip(art,true)
   case 6:return new Siege(art)
   case 7:return new Crane(art)
   case 8:return new Flip(art,false)
   case 9:return new Boxing(art,config,ring)
   case 11:return new ArmMatch(art,config,players)
   case 12:return new Football(art,config,players?.[1]??(config+1)%20)
   case 13:return new Bowling(art)
   case 14:return new Badminton(art)
   case 15:return new AirWar(art)
   case 16:return new Pool(art)
   case 17:return new Garden(art)
   case 18:return new Kitchen(art,config)
   case 19:return new Derby(art,config,ring)
   default:throw Error('Unknown cartridge')
 }
}
const keys:Record<string,number>={KeyA:0,ArrowLeft:0,ArrowRight:2,KeyD:2,ArrowUp:3,ArrowDown:4}
function mapKey(id:number,code:string){
 if(id===1&&code==='KeyE')return 1
 if(id===16)return ({ArrowLeft:0,KeyA:0,ArrowRight:2,KeyD:2,Space:1,Enter:1} as Record<string,number>)[code]
 if(id===17||id===18){
   if((id===17?/^(Digit|Numpad)[1-4]$/:/^(Digit|Numpad)[1-6]$/).test(code))return Number(code.slice(-1))+2
   if(id===17)return ({Space:0,Enter:0,Backspace:1,KeyB:2,ArrowUp:7,ArrowDown:8,ArrowLeft:9,ArrowRight:10} as Record<string,number>)[code]
   return ({KeyH:0,Space:1,Enter:2} as Record<string,number>)[code]
 }
 if(id===19)return ({Space:0,ArrowRight:0,ArrowUp:1,KeyW:1,KeyE:2} as Record<string,number>)[code]
 if(id===13)return ({ArrowLeft:0,KeyA:0,ArrowRight:2,KeyD:2,Space:1,Enter:1,KeyE:3} as Record<string,number>)[code]
 if(id===14)return ({ArrowLeft:0,KeyA:0,ArrowRight:1,KeyD:1,Space:2,KeyJ:2,KeyK:3,KeyL:4} as Record<string,number>)[code]
 if(id===6||id===12||id===15){
   if(id!==6){
     if(code==='KeyJ')return 0
     if(code==='KeyK'||code==='KeyE')return 1
   }
   const dirs:Record<string,number>={KeyA:2,ArrowLeft:2,KeyD:3,ArrowRight:3,KeyW:4,ArrowUp:4,KeyS:5,ArrowDown:5}
   if(code in dirs)return dirs[code]
 }
 if(id===9)return ({KeyA:0,ArrowLeft:0,KeyD:1,ArrowRight:1,KeyJ:2,Space:2,KeyK:3,KeyL:4,KeyS:5,ArrowDown:5,KeyW:6,ArrowUp:6} as Record<string,number>)[code]
 if(id===11&&(code==='Enter'||code==='NumpadEnter'))return 1
 if(code==='Space'||code==='Enter')return id===3||id===7?1:id===4?4:0
 if(id===4&&/^(Digit|Numpad)[1-9]$/.test(code))return +code.slice(-1)-1
 if(id===6&&code==='KeyB')return 1
 if(id===2&&code==='ArrowUp')return 0
 if(id===5){
   if(['KeyA','ArrowLeft','Digit1'].includes(code))return 0
   if(['KeyD','ArrowRight','Digit2'].includes(code))return 1
 }
 if(id===3||id===7)return keys[code]
}
const shortcuts=['','Spasi kail · E ganti kail','Spasi untuk lompat','← → arah · ↑ ↓ tenaga · Spasi tembak','Tombol 1–9','← Bintang · → Bulan','WASD / panah · Spasi tembak · B bom','← → geser · Spasi capit','Tahan Spasi dan lepas','A D langkah · J jab · K hook · L badan · S blok · W elak','','P1 Spasi · P2 Enter',
 'WASD / panah · J tembak / tekel · K oper / ganti',
 '← → posisi · Tahan Spasi lalu lepas · E putar',
 '← → gerak · J lob · K drop · L smash',
 'WASD / panah · Spasi bom · K rudal',
 '← → bidik · Tahan lalu lepas Spasi',
 '1–4 bibit · Panah pilih · Spasi tanam · B badai',
 '1–6 bahan · Spasi masak · Enter saji',
 'Spasi pacu · ↑ lompat · E jurus']
type Outcome={title:string,summary:string,record:string}
type PlayProps={id:number,back:()=>void,retry:()=>void}
export function Station(props:PlayProps){
 const [config,set]=useState<number|null>(null)
 const [players,selectPlayers]=useState<Lineup>()
 const [ring,pickRing]=useState(0)
 const [attempt,rematch]=useState(0)
 const {id,back}=props
 if((id===18||id===19)&&config===null)return <FestivalPicker id={id} back={back} start={(n,track)=>{set(n);pickRing(track)}}/>
 if(id===12&&config===null)return <ClubPicker back={back} start={(a,b)=>{set(a);selectPlayers([a,b])}}/>
 if(id===10)return <Quiz back={back}/>
 if((id===9||id===11)&&config===null)return <MatchPicker id={id} back={back} start={(n,duo,venue)=>{set(n);selectPlayers(duo);pickRing(venue??0)}}/>
 return <Cabinet {...props} key={attempt} ring={ring} retry={id===12||id===9||id===18||id===19?()=>rematch(a=>a+1):props.retry} players={players} config={config??0} reset={()=>set(null)}/>
}
function Cabinet({id,back,retry,config,reset,players,ring}:PlayProps & {ring:number,config:number,players?:Lineup,reset:()=>void}){
 const solo=id===11&&config>0
 const touchDuel=id===11&&matchMedia('(pointer:coarse)').matches
 const labels=touchDuel?(solo?['Ketuk P1']:['Ketuk P1','Ketuk P2']):solo?['P1 · Spasi']:buttonSets[id]
 const help=solo?'Spasi atau ketuk P1 · Lawan NPC':shortcuts[id]
 const canvas=useRef<HTMLCanvasElement>(null)
 const game=useRef<Game|null>(null)
 const score=useRef<HTMLSpanElement>(null),status=useRef<HTMLSpanElement>(null),hint=useRef<HTMLDivElement>(null)
 const [result,finish]=useState<Outcome|null>(null),[paused,pause]=useState(false)
 const suspended=useRef(false),actions=useRef<HTMLDivElement>(null)
 const toggle=useCallback((v:boolean)=>{
   game.current?.release()
   actions.current?.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'))
   suspended.current=v;pause(v)
 },[])
 useEffect(()=>{
   const cv=canvas.current!
   function size(){
     const ratio=cv.clientWidth/Math.max(cv.clientHeight,1)
     return [Math.round(clamp(320*ratio,300,976)),Math.round(clamp(300/ratio,320,660))] as const
   }
   const p=new Art(cv,...size())
   const g=game.current=createGame(id,p,config,players,ring)
   const observer=new ResizeObserver(()=>{
     const [w,h]=size()
     if(w===g.w&&h===g.h||g.result)return
     const old=g.art
     g.art=new Art(cv,w,h)
     g.rescale(w/old.w,h/old.h)
     if(suspended.current)g.draw(0)
   })
   observer.observe(cv)
   cv.focus({preventScroll:true})
   let frame=0,last=performance.now()
   let attacking=true
   function update(t:number){
     const dt=Math.min(.05,(t-last)/1000)
     last=t
     if(!suspended.current){
       g.frame(Math.max(dt,.00001))
       if(g instanceof Fishing){
         const button=actions.current?.children[1]
         if(button?.getAttribute('aria-pressed')!==String(g.deep))button?.setAttribute('aria-pressed',String(g.deep))
       }
       if(g instanceof Football&&attacking!==g.possession){
         attacking=g.possession
         const labels=attacking?buttonSets[12]:['Tekel','Ganti']
         for(let i=0;i<2;i++){
           const btn=actions.current!.children[i]
           btn.textContent=labels[i];btn.setAttribute('aria-label',labels[i])
         }
       }
       if(g instanceof Kitchen){
         const btn=actions.current!.children[1]
         if(btn.textContent!==g.action){btn.textContent=g.action;btn.setAttribute('aria-label',g.action)}
       }
       const value=g.badge+'  '+g.score
       if(score.current!.textContent!==value)score.current!.textContent=value
       if(status.current!.textContent!==g.status)status.current!.textContent=g.status
       if(hint.current!.textContent!==g.hint)hint.current!.textContent=g.hint
       if(g.result){
         finish({title:g.result,summary:g.summary,record:best(id,g.record)})
         return
       }
     }
     frame=requestAnimationFrame(update)
   }
   frame=requestAnimationFrame(update)
   function keyboard(e:KeyboardEvent){
     if(g.result)return
     const down=e.type==='keydown'
     if(e.code==='KeyP'&&down&&!e.repeat){toggle(!suspended.current);return}
     if(suspended.current)return
     if((e.code==='Enter'||e.code==='Space')&&e.target instanceof HTMLButtonElement)return
     const k=mapKey(id,e.code)
     if(k===undefined)return
     e.preventDefault()
     if(!e.repeat||id===17&&k>=7){
       actions.current?.children[k]?.classList.toggle('pressed',down)
       g.press(k,down?'start':'end')
     }
   }
   const blur=()=>{if(!g.result)toggle(true)}
   const visibility=()=>{if(document.hidden)blur()}
   document.addEventListener('visibilitychange',visibility)
   window.addEventListener('blur',blur);window.addEventListener('keydown',keyboard);window.addEventListener('keyup',keyboard)
   return ()=>{
     cancelAnimationFrame(frame)
     observer.disconnect()
     document.removeEventListener('visibilitychange',visibility)
     if(id===8)best(id,g.record)
     game.current=null
     window.removeEventListener('blur',blur);window.removeEventListener('keydown',keyboard);window.removeEventListener('keyup',keyboard)
   }
 },[id,toggle,config,players,ring])
 function pad(i:number){
   const fire=(e:React.PointerEvent<HTMLElement>,a:Action)=>{
     const g=game.current
     if(!g||suspended.current||g.result)return
     if(a==='start'){
       e.preventDefault()
       e.currentTarget.setPointerCapture(e.pointerId)
       canvas.current?.focus({preventScroll:true})
     }
     const b=canvas.current!.getBoundingClientRect()
     g.press(i,a,(e.clientX-b.left)*g.w/b.width,(e.clientY-b.top)*g.h/b.height)
   }
   return {
     onPointerDown:(e:React.PointerEvent<HTMLElement>)=>fire(e,'start'),
     onPointerUp:(e:React.PointerEvent<HTMLElement>)=>fire(e,'end'),
     onPointerCancel:(e:React.PointerEvent<HTMLElement>)=>fire(e,'cancel'),
     onPointerMove:(e:React.PointerEvent<HTMLElement>)=>{if(i===-1)fire(e,'move')},
     onContextMenu:(e:React.MouseEvent)=>e.preventDefault(),
   }
 }
 return <section className="arc-station" data-game={id} style={palette(id)} data-lenis-prevent aria-label={titles[id]}>
   <div className="arc-head" inert={!!result||paused}>
     <button className="arc-exit" onClick={back}>‹ Menu</button>
     <b>{titles[id]}</b>
     <span ref={score}/><span ref={status}/>
     <button onClick={()=>toggle(true)} disabled={!!result||paused}>Jeda</button>
   </div>
   <div className="arc-surface" inert={!!result||paused}>
     <canvas tabIndex={-1} aria-label={titles[id]+' · '+help} ref={canvas} {...pad(-1)}/>
   </div>
   <div className="arc-foot" inert={!!result||paused}>
     <div><div ref={hint} className="arc-hint"/><small>{help}</small></div>
     {buttonSets[id].length>0&&<div className="arc-actions" ref={actions}>{labels.map((label,i)=>
       <button key={label} {...pad(i)} aria-label={label==='◀'?'Kiri':label==='▶'?'Kanan':label==='▲'?'Atas':label==='▼'?'Bawah':label}
        onClick={e=>{if(e.detail===0){game.current?.press(i,'start');game.current?.press(i,'end')}}}>{label}</button>
     )}</div>}
   </div>
   {(result||paused)&&<div className="arc-overlay" role="dialog" aria-label={result?.title??'Jeda'}>
     <div>
       <h2>{result?.title??'Jeda'}</h2>
       <p>{result?.summary??help}</p>
       {result?.record&&<p>★ Rekor {result.record}</p>}
       <button autoFocus onClick={()=>{if(result)retry();else{toggle(false);canvas.current?.focus()}}}>{result?'Main lagi':'Lanjut'}</button>
       {(id===9||id===11||id===12||id===18||id===19)&&<button onClick={reset}>{id===19?'Ganti kuda':id===18?'Ganti resep':id===12?'Ganti tim':id===9?'Ganti petinju':'Ganti mode'}</button>}
       <button onClick={back}>Pilih minigame</button>
     </div>
   </div>}
 </section>
}

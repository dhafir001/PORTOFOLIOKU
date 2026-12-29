import type {ScrollToOptions} from 'lenis'

export const touchScreen=matchMedia('(pointer: coarse)').matches
export type JourneyScroll={
 readonly limit:number
 readonly isStopped:boolean
 scrollTo:(y:number,options:ScrollToOptions)=>void
 start:()=>void
 stop:()=>void
}

// The browser owns dragging, momentum, pinch zoom and nested scrollers. Only
// navigation buttons and the tour need to write to the document's scroll offset.
export function touchScroll(sync:()=>void){
 const root=document.documentElement
 let limit=Math.max(1,root.scrollHeight-innerHeight)
 let stopped=false
 let seek:{from:number,to:number,start:number,ms:number,ease:(f:number)=>number}|null=null
 const cancel=()=>{seek=null}
 const move=(progress:number)=>{
   window.scrollTo(0,limit*progress)
   sync()
 }
 const scrollTo:JourneyScroll['scrollTo']=(y,{immediate,force,duration,easing})=>{
   if(stopped&&!force)return
   const to=Math.max(0,Math.min(1,y/limit))
   cancel()
   if(immediate||!duration)move(to)
   else seek={from:scrollY/limit,to,start:performance.now(),ms:duration*1000,ease:easing??(f=>f)}
 }
 const advance=()=>{
   if(!seek||stopped)return
   const {from,to,start,ms,ease}=seek
   const f=Math.min(1,(performance.now()-start)/ms)
   if(f===1)cancel()
   move(from+(to-from)*ease(f))
 }
 window.addEventListener('scroll',sync,{passive:true})
 window.addEventListener('touchmove',cancel,{passive:true})
 window.addEventListener('wheel',cancel,{passive:true})
 return {
   get limit(){return limit},
   get isStopped(){return stopped},
   scrollTo,
   raf:advance,
   resize(){limit=Math.max(1,root.scrollHeight-innerHeight)},
   stop(){cancel();stopped=true;root.classList.add('journey-locked')},
   start(){stopped=false;root.classList.remove('journey-locked')},
   destroy(){
     root.classList.remove('journey-locked')
     window.removeEventListener('scroll',sync)
     window.removeEventListener('touchmove',cancel)
     window.removeEventListener('wheel',cancel)
   }
 }
}

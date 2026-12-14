import SiteNav from "./SiteNav"
import {useEffect,useState,useRef} from "react"
import "./intro.css"
const frames=[
 ["01","Ellis & Larkin","One billboard. Two stories.","Walk past a ridged billboard in San Francisco. One side speaks to a developer. The other leaves a note for the city.","See both sides"],
 ["02","48 ridges","The angle changes the story.","From one direction, a patch is ready for review. From the other, the same sign says “San Francisco, you look good in fog.”","Check the view"],
 ["03","South curb","Can anyone read it?","A roof hides an estimated 71% of this sign from the south curb. Explore the site in 3D, then open the studio to check both headlines before printing.","Explore Ellis & Larkin"]
]
export default function Intro({enter,back}:{back?:()=>void,enter:(mode:string)=>void}){
 const [i,set]=useState(0)
 const [number,place,title,copy,next]=frames[i]
 const advance=()=>i===2?enter("ellis"):set(i+1)
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.key==="ArrowRight") advance()
   if(e.key==="ArrowLeft") set(Math.max(0,i-1))
   if(e.key==="Escape"&&!back) enter("ellis")
  }
  window.addEventListener("keydown",key)
  return ()=>window.removeEventListener("keydown",key)
 })
 return <main className="intro">
  <SiteNav studio={()=>enter("checkout")} create={()=>enter("new")} back={back} skip={back?undefined:()=>enter("ellis")}/>
  <article aria-live="polite" key={i}>
   <div className="reel">{(i===1?["ellis0","ellis43"]:[i?"curb":"junction"]).map((src,k)=><img key={src} src={"/intro/"+src+".jpg"} alt={i===1?k?"San Francisco postcard":"Developer message":place}/>)}
   <small>SF   /   {place}   ·   Simulation</small></div>
   <div className="statement"><h1>{title}</h1><p>{copy}</p></div>
  </article>
  <div className="controls"><span>{number} / 03</span>{frames.map(([n,label],j)=><button key={n} aria-label={label} aria-current={i===j?"step":undefined} onClick={()=>set(j)}/>)}
  {i>0&&<button onClick={()=>set(i-1)} aria-label="Previous slide">←</button>}
  <button className="advance" onClick={advance}>{next} →</button></div>
 </main>
}

export function Replay({enter,back}:{enter:(mode:string)=>void,back:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const dialog=ref.current!
  dialog.showModal()
  return ()=>dialog.close()
 },[])
 return <dialog className="introReplay" ref={ref} aria-label="Introduction" onCancel={back}>
  <Intro enter={enter} back={back}/>
 </dialog>
}

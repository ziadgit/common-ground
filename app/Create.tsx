import {useEffect,useMemo,useRef,useState} from "react"
import {ArrowRight,X} from "lucide-react"
import {proof,type Campaign} from "./poster"
export const starters=[
 {id:"bay",brand:"Bayline",sharedLine:"More time by the water.",technicalHeadline:"Live ferry times, straight from the dock.",humanHeadline:"There’s time for one more goodbye."},
 {id:"bloom",brand:"Sunbreak",sharedLine:"Find the warm side of town.",technicalHeadline:"Block by block sunshine forecasts.",humanHeadline:"A little sun for your lunch break."},
 {id:"sound",brand:"Side B",sharedLine:"The city sounds better live.",technicalHeadline:"Local shows, matched to your listening history.",humanHeadline:"Your next favorite band is two blocks away."}
]
const empty={id:'sound',brand:'',sharedLine:'',technicalHeadline:'',humanHeadline:''}
export function Create({close,build,seed}:{close:()=>void,build:(d:Campaign)=>void,seed?:Campaign}){
 const ref=useRef<HTMLDialogElement>(null)
 const [v,set]=useState(seed?{...seed,brand:seed.brand||''}:starters[0])
 const [loaded,ready]=useState(false)
 useEffect(()=>{ref.current!.showModal();document.fonts.load("100px Anton").then(()=>ready(true))},[])
 const {brand,id,sharedLine,technicalHeadline,humanHeadline}=v
 const draft={brand:brand.trim(),id,name:brand.trim(),sharedLine:sharedLine.trim(),technicalHeadline:technicalHeadline.trim(),humanHeadline:humanHeadline.trim(),originalBrief:[brand,sharedLine,technicalHeadline,humanHeadline].map(x=>x.trim()).join(" · ")}
 const previews=useMemo(()=>[false,true].map(h=>proof({...draft,brand:draft.brand||"Your brand",sharedLine:draft.sharedLine||"Your shared message",technicalHeadline:draft.technicalHeadline||"What does it do?",humanHeadline:draft.humanHeadline||"Why does it matter?"},h)),[v,loaded])
 const complete=draft.brand&&draft.sharedLine&&draft.technicalHeadline&&draft.humanHeadline
 const overflow=previews.some(p=>p.overflow)
 function field(k:keyof typeof empty,label:string,placeholder:string,max:number){
  return <label><div className="row">{label}<div className="grow"/><code>{v[k].length}/{max}</code></div>
  <input autoComplete="off" required aria-label={label} placeholder={placeholder} maxLength={max} value={v[k]} onChange={e=>set({...v,[k]:e.target.value})}/></label>
 }
 return <dialog className="creator" ref={ref} aria-labelledby="makeTitle" onCancel={close}>
  <form onSubmit={e=>{e.preventDefault();if(complete&&!overflow&&loaded)build(draft)}}>
   <div className="row"><h2 id="makeTitle">{seed?"Edit billboard":"New billboard"}</h2><div className="grow"/><button type="button" aria-label="Close builder" onClick={close}><X/></button></div>
   <p>One promise, two readings. Start with a sample or write your own.</p>
   <div className="row templates">
    {starters.map((s,i)=><button key={s.id} type="button" aria-pressed={s.brand===brand&&s.id===id} onClick={()=>set(s)}>{["Ferry","Sunshine","Live music"][i]}</button>)}
    <button type="button" onClick={()=>set(empty)}>Start blank</button>
   </div>
   <div className="makeGrid">
    <div>{field('brand','Brand','Your brand',18)}{field('sharedLine','Shared promise','One line for both sides',36)}
    {field('technicalHeadline','Developer message','What does it do?',55)}
    {field('humanHeadline','Everyday message','Why does it matter?',55)}
    <label>Illustration<select aria-label="Billboard illustration" value={id} onChange={e=>set({...v,id:e.target.value})}><option value="bay">Clock and ferry</option><option value="bloom">Sun and flowers</option><option value="sound">Waveform and record</option></select></label>
    </div>
    <div className="proofMini">{previews.map((p,j)=><div key={j}><code>{j?"EVERYDAY   /   +45°":"DEVELOPER   /   −45°"}</code><div ref={el=>{el?.replaceChildren(p.canvas)}}/></div>)}</div>
   </div>
   {overflow&&<p role="alert">Please shorten the longest word to fit.</p>}
   <div className="row makeFoot"><p>Local draft · No login or upload. Check both sightlines before approval.</p><div className="grow"/>
    <button className="hot" disabled={!complete||overflow||!loaded}>{seed?"Update billboard":"Build billboard"}<ArrowRight/></button>
   </div>
  </form>
 </dialog>
}

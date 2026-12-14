import SiteNav from "./SiteNav"
import {dress,dualPanel} from "./ellisMaterials"
import * as T from "three"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { useEffect,useRef,useState } from "react"
import { X } from "lucide-react"
const views=[
 {label:"Intersection",p:[7,-5,1.65,34]},
 {label:"South curb",p:[-6,9.7,1.65,25]},
 {label:"Across Ellis",p:[8.8,21,1.65,25]},
 {label:"710 Ellis",p:[5,-14,1.65,47]},
 {label:"Rooftops",p:[23,-2,49,59]},
 {label:"Close-up",p:[-4,21,18,17]},
]
const controls=[["Larkin", -32,37,.1],["Ellis",-35,30,.1],["Height",1,62,.05],["Lens",12,76,1]] as const
const w=24.5*.3048,h=w/2
// Conservative box fitted to the low corner roof. Ignore vehicles, trees and fixtures.
const roof=new T.Box3(new T.Vector3(-23.4,0,-38.6),new T.Vector3(-8.3,8.9,-11.4))
function coverage([x,y,z]:number[]){
 const origin=new T.Vector3(x,z,-y),ray=new T.Ray(),hit=new T.Vector3()
 let count=0
 for(let i=0;i<40;i++)for(let j=0;j<20;j++){
  const point=new T.Vector3(-12.8+w*((i+.5)/40-.5),18.2+h*((j+.5)/20-.5),-37.98)
  ray.set(origin,point.clone().sub(origin).normalize())
  if(ray.intersectBox(roof,hit)&&origin.distanceTo(hit)<origin.distanceTo(point))count++
 }
 return Math.round(count/8)
}
export default function Ellis({plates,close,toggleCard,create,facade,replay}:{replay:()=>void,facade:boolean,create:()=>void,toggleCard:()=>void,plates:{canvas:HTMLCanvasElement}[],close:()=>void}){
 const card=!!plates[1].canvas.dataset.postcard
 const dialog=useRef<HTMLDialogElement>(null),host=useRef<HTMLDivElement>(null)
 const [p,set]=useState(facade?views[3].p:card&&!location.search.includes("intersection")&&!location.search.includes("ellis=1")?[3.58,26.51,18.2,16]:views[0].p),[art,select]=useState(-1),[message,status]=useState("Loading Ellis Street…")
 const [playing,play]=useState(false)
 const drag=useRef<{x:number,y:number,p:number[]}|null>(null)
 const draw=useRef(()=>{}),state=useRef({p,art})
 const hidden=coverage(p)
 const angle=Math.round(Math.atan2(p[0]+12.8,37.98-p[1])*180/Math.PI)
 function sweep(degrees:number){
  const a=degrees*Math.PI/180
  select(-1)
  set([-12.8+20*Math.sin(a),37.98-20*Math.cos(a),18.2,16].map(v=>Math.round(v*100)/100))
 }
 const north=p[2]<40?9.6:37,south=p[2]>=11&&p[1]>=11?-32:-6.5
 useEffect(()=>{
  if(!playing)return
  let frame=0, start=0
  function step(t:number){
   if(!start)start=t
   const time=Math.min(1,(t-start)/6200)
   sweep(-55*Math.cos(time*Math.PI))
   if(time<1)frame=requestAnimationFrame(step)
   else play(false)
  }
  frame=requestAnimationFrame(step)
  return ()=>cancelAnimationFrame(frame)
 },[playing])
 function change(next:number[]){
  play(false)
  const v=next.map((n,i)=>Math.min(controls[i][2],Math.max(controls[i][1],Math.round(n*100)/100)))
  if(v[2]<40&&v[0]>9.6)v[0]=9.6
  if(v[2]<11||v[1]<11)v[0]=Math.max(v[0],-6.5)
  set(v)
 }
 useEffect(()=>{state.current={p,art};draw.current()},[p,art])
 useEffect(()=>{
  dialog.current!.showModal()
  const el=host.current!
  let cancelled=false
  const clean:(()=>void)[]=[]
  async function start(){
   const scene=new T.Scene();const {scene:block}=await new GLTFLoader().loadAsync("/ellis.glb")
   if(cancelled)return
   const release=await dress(block)
   if(cancelled){release();return}
   clean.push(release);scene.add(block)
   const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
   renderer.setPixelRatio(Math.min(2,devicePixelRatio))
   el.replaceChildren(renderer.domElement)
   const camera=new T.PerspectiveCamera(35,1,.1,350)
   const sky=document.createElement("canvas");sky.width=4;sky.height=512
   const skyCtx=sky.getContext("2d")!
   const grad=skyCtx.createLinearGradient(0,0,0,512)
   grad.addColorStop(0,"#78a9cd");grad.addColorStop(.62,"#cde2ec");grad.addColorStop(1,"#f1d1a8")
   skyCtx.fillStyle=grad;skyCtx.fillRect(0,0,4,512)
   const skyMap=new T.CanvasTexture(sky);skyMap.colorSpace=T.SRGBColorSpace
   scene.background=skyMap;clean.push(()=>skyMap.dispose())
   scene.fog=new T.FogExp2(0xb4d2e8,.0065)
   scene.add(new T.HemisphereLight(0xfff7ec,0x9aaff0,1.68))
   const sun=new T.DirectionalLight(0xffe5bb,2.1)
   sun.position.set(34,55,24);scene.add(sun)
   renderer.shadowMap.enabled=true
   renderer.shadowMap.autoUpdate=false
   renderer.shadowMap.needsUpdate=true
   sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
   Object.assign(sun.shadow.camera,{left:-68,right:68,top:68,bottom:-68,far:175})
   sun.shadow.normalBias=.055
   scene.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=true;o.receiveShadow=true;o.material.side=T.DoubleSide}})
   const textures=plates.map(({canvas})=>{
    const face=document.createElement("canvas")
    face.width=2400;face.height=1200
    const g=face.getContext("2d")!
    g.fillStyle="#fff0d5";g.fillRect(0,0,2400,1200)
    g.drawImage(canvas,0,60,2400,1080)
    const tex=new T.CanvasTexture(face);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
    return tex
   })
   const center=scene.getObjectByName("PanelCenter")!.position
   const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:textures[0],fog:false}))
   panel.position.copy(center);scene.add(panel)
   const dual=dualPanel(textures,w,h,card)
   dual.position.copy(center);scene.add(dual)
   function blade(text:string,x:number,y:number,z:number){
    const c=document.createElement("canvas");c.width=512;c.height=112
    const g=c.getContext("2d")!;g.fillStyle="#17493d";g.fillRect(0,0,512,112)
    g.strokeStyle="#faf2dc";g.lineWidth=5;g.strokeRect(5,5,502,102)
    g.fillStyle="#fff";g.textAlign="center";g.font="bold 82px Arial";g.fillText(text,256,85)
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;textures.push(tex)
    const sign=new T.Mesh(new T.PlaneGeometry(2.15,.47),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}))
    sign.position.set(x,z,-y);sign.rotation.y=.4;scene.add(sign)
   }
   blade("ELLIS ST",-5.7,7.5,5.25);blade("LARKIN ST",-5.7,7.5,4.74)
   draw.current=()=>{
    const {p:[x,y,z,f],art}=state.current
    const ratio=el.clientWidth/Math.max(1,el.clientHeight)
    camera.aspect=ratio;camera.fov=Math.min(93,f*Math.max(1,(f<=18?1.85:1.15)/ratio))
    camera.position.set(x,z,-y)
    camera.lookAt(center.x,center.y-Math.min(6.2,Math.max(0,(f-16)*.34)),center.z)
    if(state.current.p===views[3].p)camera.lookAt(3,8,-24)
    camera.updateProjectionMatrix()
    dual.visible=art===-1;panel.visible=!dual.visible;panel.material.map=textures[Math.max(0,art)]
    renderer.render(scene,camera)
   }
   const observer=new ResizeObserver(()=>{renderer.setSize(el.clientWidth,el.clientHeight,false);draw.current()})
   observer.observe(el)
   clean.push(()=>{observer.disconnect();scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}});textures.forEach(t=>t.dispose());sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss()})
   status("")
  }
  start().catch(()=>status("3D unavailable. Close this view to use the studio proofs."))
  return ()=>{cancelled=true;clean.forEach(f=>f())}
 },[])
 return <dialog className="model ellis" ref={dialog} onCancel={close} aria-label="Ellis and Larkin street review">
  <SiteNav replay={()=>{play(false);replay()}} studio={close} create={create}/>
  <div className="sceneFrame">
  <div className="row"><div><code>SAN FRANCISCO · 001149 · SIMULATION</code><h2>Ellis &amp; Larkin</h2></div><div className="grow"/>
  <div className="format" onClick={()=>play(false)}><button aria-pressed={art===-1} onClick={()=>select(-1)}>Dual view</button><button aria-pressed={art!==-1} onClick={()=>select(0)}>Flat</button></div>
  <button aria-label="Close SF block" onClick={close}><X/></button></div>
  <div className="stage" ref={host} tabIndex={0} aria-label="Drag to move along Larkin and adjust eye height"
    onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,p}}}
    onLostPointerCapture={()=>drag.current=null}
    onPointerMove={e=>{const d=drag.current;if(d)change([d.p[0]+(e.clientX-d.x)*.05,d.p[1],d.p[2]+(d.y-e.clientY)*.1,d.p[3]])}}
    onKeyDown={e=>{const [x,y,z,f]=p;const v:Record<string,number[]>={ArrowLeft:[x-1,y,z,f],ArrowRight:[x+1,y,z,f],ArrowUp:[x,y,z+1,f],ArrowDown:[x,y,z-1,f]};if(v[e.key]){e.preventDefault();change(v[e.key])}}}/>
  {message?<p>{message}</p>:<div className="siteVerdict"><b>{hidden}% behind corner roof</b><span>{art<0?"48 ridges · "+angle+"°":"Flat panel"} · 24′6″ × 12′3″</span></div>}
  {art<0&&<div className="sweep">
    <button className="runSweep" onClick={()=>play(!playing)}>{playing?"Stop":"Play sweep"}</button>
    <button onClick={()=>{play(false);sweep(-55)}}>Developer</button>
    <input aria-label="Sweep dual billboard at sign height" type="range" min={-55} max={55} value={Math.max(-55,Math.min(55,angle))} onChange={e=>{play(false);sweep(+e.target.value)}}/>
    <button onClick={()=>{play(false);sweep(0)}}>Mix</button>
    <button onClick={()=>{play(false);sweep(55)}}>Everyday</button>
  </div>}
  <div className="row sfViews" onClick={()=>play(false)}>{views.map(v=><button key={v.label} aria-pressed={v.p.every((n,i)=>n===p[i])} onClick={()=>set(v.p)}>{v.label}</button>)}
  <div className="grow"/><button aria-pressed={card} onClick={toggleCard}>SF postcard</button>{art>=0&&["Developer","Everyday"].map((label,i)=><button key={label} aria-pressed={art===i} onClick={()=>select(i)}>{label}</button>)}</div>
  <div className="axes">{controls.map(([label,min,max,step],i)=><div key={label}><div className="row"><label htmlFor={"sfAxis"+i}>{label}</label><div className="grow"/><output>{p[i]}{i===3?"°":" m"}</output></div>
  <input type="range" id={"sfAxis"+i} min={i===0?south:min} max={i===0?north:max} step={step} value={p[i]} onChange={e=>change(p.map((v,k)=>k===i?+e.target.value:v))}/></div>)}</div>
  <p>{art<0?"Sweep at sign height to see both sides of a proposed ridged panel.":"Flat compares individual designs on the documented format."} Drag to move and rise. North and west are positive.</p>
  <p>710 Ellis facade and sampled textures adapted from <a href="https://commons.wikimedia.org/wiki/File:Automobile_accident_at_Ellis_and_Larkin_Street,_San_Francisco.jpg" target="_blank" rel="noreferrer">Archcast, 2006</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a> · Other surfaces from <a href="https://polyhaven.com/textures" target="_blank" rel="noreferrer">Poly Haven</a>.</p>
  <p><a href="https://cco.my.salesforce-sites.com/slickspdf?ids=169980" target="_blank" rel="noreferrer">Operator sheet</a> · <a href="https://data.sf.gov/d/ynuv-fyni" target="_blank" rel="noreferrer">DataSF buildings</a> · <a href="https://data.sf.gov/d/3psu-pn9h" target="_blank" rel="noreferrer">Street lines</a> · Approximate reconstruction. Mount center estimated at 18.2 m. 800 samples test panel area against the low roof only. Details are illustrative. Studio approval is separate.</p>
  </div>
 </dialog>
}

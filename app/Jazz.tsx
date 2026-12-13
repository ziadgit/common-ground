import {Receipt} from "./Receipt"
import Model from "./Model"
import {useEffect,useMemo,useRef,useState} from 'react'
import {Tabs,TabsList,TabsTab} from '@ui-sdk/react/tabs'
import {Slider,SliderControl,SliderThumb,SliderTrack} from '@ui-sdk/react/slider'
import {ArrowLeft,Check,Download,Eye,MoveHorizontal,Undo2,ScanLine} from 'lucide-react'
import {loadSite,projection,score,paint,dateInk,nearest,clamp,canvas,pct,cream,black,coral,type Site} from './obstruction'
import './jazz.css'

function Street({site,url,overlay}:{site:Site,url:string,overlay:boolean}){
 const ref=useRef<HTMLDivElement>(null)
 useEffect(()=>{const el=ref.current!;const measure=()=>el.style.setProperty('--k',String(el.clientWidth/1200));measure()
 const ro=new ResizeObserver(measure);ro.observe(el);return ()=>ro.disconnect()},[])
 const [l,r]=site.limits
 return <div className="street" ref={ref}><div className="render">
 <img src={'/site/'+site.name+'.png'} alt=""/>
 <div className="projected" style={{transform:projection(site)}}>
 <img src={url} style={{clipPath:l>=800||r<=0?'none':'polygon(0 0,'+l+'px 0,'+l+'px 100%,'+r+'px 100%,'+r+'px 0,100% 0,100% 100%,0 100%)'}} alt=""/>
 {overlay&&<div className="zone" style={{left:l,width:r-l}}/>}
 </div></div></div>
}
export default function Jazz(){
 const [views,load]=useState<Site[]>([]),[error,fail]=useState(false)
 useEffect(()=>{loadSite().then(load).catch(()=>fail(true))},[])
 return <div className="jazz">
 {views.length?<Editor views={views}/>:<main>{error?'Site assets unavailable. Reload to verify the masks.':'Loading street views…'}</main>}</div>
}
function Editor({views}:{views:Site[]}){
 const [model,show]=useState(false)
 const [camera,view]=useState('Left'),[marked,mark]=useState(false)
 const [date,edit]=useState('DEC 18'),[x,move]=useState(400),[past,record]=useState<{date:string,x:number}[]>([])
 const [before,compare]=useState(false),[approved,sign]=useState('')
 const ink=useMemo(()=>dateInk(date),[date])
 const active=before?400:x
 const check=score(ink,active,views),original=score(ink,400,views)
 const site=views.find(v=>v.name===camera)!
 const fix=useMemo(()=>nearest(ink,x,views),[ink,x,views])
 const art=useMemo(()=>paint(ink,active),[ink,active])
 const url=useMemo(()=>art.poster.toDataURL(),[art])
 const ratio=check.ratios[views.indexOf(site)]
 const locked=approved===check.revision
 const dragging=useRef(false)
 function remember(){record(h=>[...h.slice(-29),{date,x}]);compare(false);sign('')}
 function moveTo(value:number){if(!dragging.current)remember();move(clamp(ink,value));sign('');compare(false)}
 function undo(){const last=past.at(-1);if(last){edit(last.date);move(last.x);record(past.slice(0,-1));sign('');compare(false)}}
 function update(value:string){remember();edit(value.toUpperCase());move(400)}
 function download(){
 const fresh=score(ink,x,views)
 if(!fresh.clear||fresh.revision!==approved||before)return
 const page=canvas(1960,1870),ctx=page.getContext('2d')!
 ctx.fillStyle=black;ctx.fillRect(0,0,1960,1870)
 ctx.fillStyle=cream;ctx.font='bold 62px Arial';ctx.fillText('Midnight Jazz   /   '+date,100,110)
 ctx.font='34px monospace';ctx.fillText('SIMULATED SITE    /    APPROVED LOCALLY    /    '+fresh.revision,100,185)
 ;[original,fresh].forEach((result,j)=>{
 const left=100+j*960
 ctx.drawImage(paint(ink,j?x:400).poster,left,260)
 ctx.fillStyle=cream;ctx.font='bold 43px Arial';ctx.fillText((j?'After':'Before')+'   /   '+(result.clear?'Clear':'Obstructed'),left,1542)
 ctx.font='32px monospace';views.forEach((v,i)=>ctx.fillText(v.name+'   '+pct(result.ratios[i]),left,1610+i*51))
 })
 ctx.font='27px Arial';ctx.fillText('Estimated date ink covered by the projected post. This simulation does not certify site visibility or readability.',100,1810)
 const a=document.createElement('a');a.href=page.toDataURL();a.download=fresh.revision+'.png';a.click()
 }
 return <>
 <header><a href="./"><ArrowLeft size={17}/>Common Ground</a><div className="grow"/><Receipt shelter proof={{
 title:"Midnight Jazz",revision:check.revision,
 state:before?"Original comparison":locked?"Approved locally":check.clear?"Ready for review":"Needs revision",
 copy:[date+" · Center at "+active+" px"],
 checks:[check.valid?views.map((v,i)=>v.name+" "+(check.ratios[i]?pct(check.ratios[i])+" hidden":"Clear")).join(" · "):"Date outside the strip"],
 next:before?"Return to After to review the revision.":locked?"Download the approved proof.":check.clear?"Review all three approaches.":fix===null?"Shorten the date or change the layout.":"Move the date to "+fix+" px and recheck the three views."
 }}/><b>Obstruction review</b></header>
 <main>
 <div className="row intro"><div><h1>Midnight Jazz</h1><p>Bus shelter · Simulated site · Concept work</p></div><div className="grow"/>
 <button onClick={()=>show(true)}>3D model</button><button disabled={!past.length} onClick={undo}><Undo2/>Undo</button>
 <button className="hot" disabled={!check.clear||before} onClick={()=>{if(locked)download();else if(score(ink,x,views).clear)sign(check.revision)}}>{locked?<Download/>:<Check/>}{locked?'Download proof':'Approve proof'}</button></div>
 <div className="workbench"><div>
 <div className="scene"><Street site={site} url={url} overlay={marked}/>
 {x!==400&&<div className="switch">{['Before','After'].map((label,j)=><button key={label} aria-pressed={before===(j===0)} disabled={x===400} onClick={()=>compare(!j)}>{label}</button>)}</div>}</div>
 <Tabs value={camera} onValueChange={v=>view(String(v))}><TabsList aria-label="Pedestrian approach">{views.map((v,i)=><TabsTab key={v.name} value={v.name} aria-label={v.name+' approach'}><Street site={v} url={url} overlay={false}/><div>{v.name} <em>{check.valid?pct(check.ratios[i]):'—'}</em></div></TabsTab>)}</TabsList></Tabs>
 </div>
 <aside><div className="row"><h2>Flat artwork</h2><div className="grow"/><code>{check.revision}</code></div>
 <div className="flat"><img src={url} alt={'Midnight Jazz, '+date+', Pier 7'}/>
 <canvas hidden className="ink" ref={el=>{if(el){el.width=800;el.height=1200;el.getContext('2d')!.drawImage(art.alpha,0,0)}}} data-bounds={JSON.stringify(check.bounds)} data-ratios={JSON.stringify(check.ratios)} data-id={check.revision}/>
 {marked&&<div className="zone" style={{left:site.limits[0]/8+'%',width:(site.limits[1]-site.limits[0])/8+'%'}}/>}
 {ink.valid&&<Slider min={40+Math.floor(ink.width/2)} max={760-Math.ceil(ink.width/2)} value={active} onValueChange={v=>moveTo(Number(v))}>
 <SliderControl className="drag" onPointerDownCapture={()=>{remember();dragging.current=true}} onLostPointerCapture={()=>dragging.current=false} onPointerUp={()=>dragging.current=false} style={{paddingInline:(40+ink.width/2)/8+'%'}}>
 <SliderTrack className="rail"><SliderThumb className="handle" style={{width:ink.width/(720-ink.width)*100+'%'}} aria-label="Date position"><MoveHorizontal/></SliderThumb></SliderTrack></SliderControl></Slider>}
 </div>
 <div className="dateRow"><label>Event date<input aria-label="Event date" value={date} maxLength={20} onChange={e=>update(e.target.value)}/></label>
 <button onClick={()=>update(date==='DEC 18–20'?'DEC 18':'DEC 18–20')}>{date==='DEC 18–20'?'DEC 18':'DEC 18–20'}</button></div>
 <div className="verdict" aria-live="polite"><b>{!check.valid?'Enter a date that fits the strip.':check.clear?(locked?'Approved locally · All views clear':'Clear from all three approaches'):('Left approach hides '+pct(check.ratios[0])+' of the date ink.')}</b>
 <div>{!check.valid?'Keep the original font size.':fix===null?'No clear position fits. Shorten the date or change the layout.':ratio===0&&!check.clear?camera+' is clear. Inspect the left approach.':'Drag the date or use the arrow keys.'}</div></div>
 <button aria-pressed={marked} onClick={()=>mark(!marked)}><Eye/>{marked?'Hide obstruction':'Show obstruction'}</button>
 <button className="hot" disabled={fix===null||check.clear} onClick={()=>{if(fix!==null){remember();move(fix);view('Left')}}}><ScanLine/>Find clear position</button>
 </aside></div>
 {model&&<Model plates={[{canvas:art.poster}]} shelter close={()=>show(false)}/>}
 <details><summary>How this was checked</summary><p>Three fixed Blender cameras look at the same 800 × 1200 poster. The projected rectangular post approximates its silhouette. We add the opacity of every date pixel behind that mask, then divide by all date ink. Clear requires zero overlap in all three views. The search moves one pixel at a time inside the reserved strip without changing type size. This simulation measures geometric coverage only.</p>
 <h2>Saved Factory Droid check</h2>
 <p>Droid wrote an independent Pillow checker. All nine sample measurements matched the browser exactly. Your changes are checked locally in the browser. The saved report covers only the original, corrected and wider date samples.</p>
 <a className="report" download href="/site/proof.json"><Download size={16}/>Download sample report</a>
 </details>
 </main></>
}

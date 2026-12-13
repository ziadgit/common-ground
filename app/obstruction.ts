export type View={name:string;camera:number[];corners:number[][];limits:number[]}
export type Site=View&{mask:Uint8Array}
export const strip=[40,820,760,1030]
export const coral='#ff624e',cream='#fff1cd',black='#171529'
export function canvas(w=800,h=1200){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
export async function loadSite():Promise<Site[]>{
 const response=await fetch('/site/cameras.json')
 const data:View[]=await response.json()
 if(data.length!==3||data.map(v=>v.name).join()!=='Left,Center,Right')throw Error()
 await document.fonts.load('124px Anton')
 return Promise.all(data.map(async v=>{
 const image=new Image();image.src='/site/'+v.name+'-mask.png'
 const beauty=new Image();beauty.src='/site/'+v.name+'.png'
 await Promise.all([image.decode(),beauty.decode()])
 if(image.naturalWidth!==800||image.naturalHeight!==1200||beauty.naturalWidth!==1200||beauty.naturalHeight!==900)throw Error()
 const c=canvas().getContext('2d')!;c.drawImage(image,0,0)
 const pixels=c.getImageData(0,0,800,1200).data,mask=new Uint8Array(800)
 for(let p=0;p<pixels.length;p+=4){
 const x=p/4%800,value=+(pixels[p]>=128)
 if(value!==+(x>=v.limits[0]&&x<v.limits[1]))throw Error()
 mask[x]=value
 }
 return {...v,mask}
 }))
}
export function dateInk(text:string){
 const surface=canvas(1800,260),c=surface.getContext('2d',{willReadFrequently:true})!
 c.fillStyle=cream;c.font='124px Anton'
 const m=c.measureText(text)
 c.fillText(text,20,195)
 const px=c.getImageData(0,0,1800,260).data
 let left=1800,right=-1,top=260,bottom=-1,total=0
 const cols=new Uint32Array(1800)
 for(let a=3;a<px.length;a+=4)if(px[a]){
 const x=Math.floor(a/4)%1800,y=Math.floor(a/7200)
 total+=px[a];cols[x]+=px[a]
 left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)
 }
 const width=right-left+1,height=bottom-top+1
 const valid=!!total&&m.width<1760&&width<=720&&height<=210&&top>0&&bottom<259&&left>0&&right<1799
 return {valid,total,width,height,left,top,surface,cols:cols.slice(left,right+1),text}
}
export type Ink=ReturnType<typeof dateInk>
export function clamp(ink:Ink,x:number){
 const edge=40+Math.floor(ink.width/2)
 return ink.valid?Math.round(Math.min(760-Math.ceil(ink.width/2),Math.max(edge,x))):400
}
export function score(ink:Ink,center:number,views:Site[]){
 const x=center-Math.floor(ink.width/2),y=925-Math.floor(ink.height/2)
 const bounds=[x,y,x+ink.width,y+ink.height]
 const valid=ink.valid&&clamp(ink,center)===center&&views.length===3
 const ratios=views.map(v=>{
 if(!valid)return 0
 let covered=0
 for(let j=0;j<ink.width;j++)covered+=ink.cols[j]*v.mask[x+j]
 return covered/ink.total
 })
 const revision='J-'+Array.from(ink.text+'|'+center+'|v1').reduce((s,k)=>Math.imul(s^k.charCodeAt(0),16777619)>>>0,2166136261).toString(16).toUpperCase()
 return {bounds,revision,valid,ratios,clear:valid&&ratios.every(x=>x===0)}
}
export function nearest(ink:Ink,center:number,views:Site[]){
 if(!ink.valid)return null
 for(let d=0;d<=720;d++)for(const x of [center+d,center-d])if(score(ink,x,views).clear)return x
 return null
}
export function pct(value:number){return !value?'Clear':value<.01?'<1%':(value*100).toFixed(1)+'%'}
export function paint(ink:Ink,center:number){
 const poster=canvas(),c=poster.getContext('2d')!
 c.fillStyle=coral;c.fillRect(0,0,800,1200)
 c.fillStyle=black;c.beginPath();c.arc(435,351,381,0,Math.PI*2);c.fill()
 for(let r=145;r<381;r+=12){c.strokeStyle='#fff1cd46';c.lineWidth=2;c.beginPath();c.arc(435,351,r,.12,5.95);c.stroke()}
 c.fillStyle=coral;c.beginPath();c.arc(435,351,136,0,7);c.fill()
 c.fillStyle=black;c.beginPath();c.arc(435,351,19,0,7);c.fill()
 c.fillStyle=cream;c.font='180px Anton';c.fillText('MIDNIGHT',28,238,730)
 c.font='302px Anton';c.fillText('JAZZ',31,710)
 c.fillStyle=black;c.fillRect(0,820,800,210)
 c.font='96px Anton';c.fillText('PIER 7',39,1160)
 for(let i=0;i<14;i++)c.fillRect(350+i*29,1076,7+(i%3)*5,81)
 const alpha=canvas(),a=alpha.getContext('2d')!
 if(ink.valid){a.drawImage(ink.surface,center-Math.floor(ink.width/2)-ink.left,925-Math.floor(ink.height/2)-ink.top);c.drawImage(alpha,0,0)}
 return {poster,alpha}
}
// Unit square to the four top-left-clockwise projected corners, scaled for an 800 x 1200 element.
export function projection(view:View){
 const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=view.corners
 const dx=x0-x1+x2-x3,dy=y0-y1+y2-y3
 const a=x1-x2,b=x3-x2,c=y1-y2,d=y3-y2
 const g=(dx*d-b*dy)/(a*d-b*c),h=(a*dy-dx*c)/(a*d-b*c)
 return 'matrix3d('+[(x1-x0+g*x1)/800,(y1-y0+g*y1)/800,0,g/800,(x3-x0+h*x3)/1200,(y3-y0+h*y3)/1200,0,h/1200,0,0,1,0,x0,y0,0,1].join(',')+')'
}

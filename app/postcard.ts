// Original screen-print illustration, composed in logical 1200 × 540 units.
export const greeting="San Francisco, you look good in fog."
export function postcard(copy:string,right:boolean,custom=false){
 const canvas=document.createElement("canvas")
 canvas.width=2400;canvas.height=1080;canvas.dataset.postcard="true"
 const c=canvas.getContext("2d")!
 c.scale(2,2)
 const navy="#102f40",red="#f5522c",cream="#fff1d6",fog="#badbd9",bay="#307989"
 function fill(d:string,color:string){c.fillStyle=color;c.fill(new Path2D(d))}
 function stroke(d:string,color:string,width:number){c.lineWidth=width;c.strokeStyle=color;c.stroke(new Path2D(d))}
 function box(x:number,y:number,w:number,h:number,color:string){c.fillStyle=color;c.fillRect(x,y,w,h)}
 box(0,0,1200,540,cream)
 c.save()
 if(!right){c.translate(1200,0);c.scale(-1,1)}
 c.beginPath();c.rect(0,0,492,540);c.clip()
 c.beginPath();c.arc(250,187,145,0,Math.PI*2);c.fillStyle="#ffb947";c.fill()
 fill("M0 72H49Q84 34 145 83H218Q269 84 285 99H0Z",cream)
 fill("M0 257Q61 213 105 242Q165 185 208 224Q261 247 300 216Q359 176 407 219L492 251V540H0Z",fog)
 fill("M0 328Q98 226 165 270Q195 297 268 276Q341 237 395 272L492 322V540H0Z",bay)
 // Two towers with crossbars, suspended deck, cables and hangers.
 const cable=(x:number)=>x<200?108+203*(1-((x+18)/218)**2):x<414?108+157*(1-((414-x)/214)**2):265+42*(1-((503-x)/89)**2)
 const deck=(x:number)=>393-x*.159
 for(let x=0;x<495;x+=13)stroke('M'+x+' '+cable(x)+' V'+deck(x),red,2.4)
 stroke("M-18 311 Q91 311 200 108 Q307 265 414 265 Q428 301 503 307",red,6)
 for(const [x,y,scale] of [[414,259,.38],[200,99,1]]){
  c.save();c.translate(x,y);c.scale(scale,scale)
  for(const dx of [-39,24]){
   box(dx,-4,16,349,red);box(dx+3,-12,10,9,red)
   box(dx+11,0,5,344,"#bd3f2c")
  }
  for(let k=0;k<6;k++)box(-27,7+k*46,54,11,red)
  c.restore()
 }
 fill("M0 382 L492 309V320L0 409Z",red)
 fill("M0 408 L492 319V323L0 417Z",navy)
 fill("M0 385Q40 364 96 408Q146 396 208 434H353Q410 435 437 459H0Z",cream)
 fill("M0 449H64Q130 412 233 458H342Q372 396 428 415Q453 357 497 389V540H0Z",fog)
 fill("M0 505Q61 464 147 486Q219 462 296 502H390L475 540H0Z",bay)
 fill("M0 468Q84 464 118 497Q222 481 265 540H0Z",navy)
 fill("M290 397Q327 364 371 384Q409 348 451 376Q489 351 505 363V401Z",cream)
 for(const [x,y,r] of [[337,115,1],[394,88,.66],[415,142,.5]]){
  c.save();c.translate(x,y);c.scale(r,r)
  fill("M-28 -9Q-8 -12 0 0Q8 -15 33 -16Q12 -10 1 10Q-8 -2 -28 -9",navy)
  c.restore()
 }
 c.restore()
 // A single small mark in the margin. No wordmark or product line.
 c.save();c.translate(right?1140:56,52);c.scale(.78,.78)
 if(custom){for(const [r,color] of [[26,red],[11,cream],[5,navy]] as const){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=color;c.fill()}}else for(let i=0;i<4;i++){fill("M0 0L-22 -1L-22 -22L0 -12Z",red);c.rotate(Math.PI/2)}
 c.restore()
 const ink=document.createElement("canvas");ink.width=2400;ink.height=1080
 const ctx=ink.getContext("2d")!;ctx.scale(2,2)
 const text=copy.trim()
 let lines:string[]=[],size=112
 for(;size>=48;size--){
  ctx.font=size+"px Anton"
  lines=[""]
  for(const word of text.split(/\s+/)){
   const i=lines.length-1,s=(lines[i]+" "+word).trim()
   if(lines[i]&&ctx.measureText(s).width>642)lines.push(word)
   else lines[i]=s
  }
  if(lines.length*size*1.13<390&&lines.every(l=>ctx.measureText(l).width<=642))break
 }
 const overflow=!text||size<48||text.length>55
 ctx.fillStyle=navy
 lines.forEach((line,i)=>ctx.fillText(line,right?515:42,279+(i-(lines.length-1)/2)*size*1.13+size*.43))
 const pixels=ctx.getImageData(0,0,2400,1080).data,columns=new Uint32Array(2400)
 for(let i=3;i<pixels.length;i+=4)columns[(i-3)/4%2400]+=pixels[i]
 c.drawImage(ink,0,0,1200,540)
 return {canvas,columns,overflow}
}

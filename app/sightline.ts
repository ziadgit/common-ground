// Normalized front of a vertical street post on a 12 m panel's orthographic projection.
export const postWidth=.045
export const postX=(degrees:number)=>.21-.13*Math.tan(degrees*Math.PI/180)
export function coverage(columns:Uint32Array,side:number,angle:number){
 const t=Math.tan(angle*Math.PI/180)
 const share=side===0?(1-t)/2:(1+t)/2
 if(share<1e-8)return null
 const l=(postX(angle)-postWidth/2)*2400,r=l+postWidth*2400
 let total=0,covered=0
 for(let x=0;x<columns.length;x++){
 const base=Math.floor(x/50)*50
 const start=base+(side?50*(1-share):0)+(x-base)*share
 total+=columns[x]
 covered+=columns[x]*Math.max(0,Math.min(share,r-start,start+share-l))
 }
 return total?covered/(share*total):null
}
export const percentage=(n:number|null)=>n===null?'Off angle':n===0?'Clear':n<.01?'<1% hidden':(n*100).toFixed(1)+'% hidden'

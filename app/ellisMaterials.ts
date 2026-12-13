import * as T from "three"

// The upper bay and awning are rectified crops of Archcast's 2006 photograph.
// Elsewhere we use tiled surface samples, not a camera-locked background.
export async function dress(block:T.Group){
 const keys=["bay","awning","window","brick","asphalt_02","white_plaster_02","concrete_wall_004"]
 const loader=new T.TextureLoader()
 const maps:Record<string,T.Texture>={}
 await Promise.all(keys.map(async key=>{
  const t=await loader.loadAsync("/ellis/"+key+".jpg")
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
  maps[key]=t
 }))
 const rules:Record<string,[string,number,number,number]>={
  street:["asphalt_02",5,5,1.9],walk:["concrete_wall_004",3,3,1.8],
  grey:["concrete_wall_004",5,5,1.6],stone:["white_plaster_02",3,3,1.65],
  white:["white_plaster_02",4,4,1.85],blue:["white_plaster_02",5,5,1.8],
  tan:["brick",1.86,5.38,2.1],clay:["brick",1.86,5.38,2.4],
  glass:["window",1.52,2.06,2.1]
 }
 block.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const rule=rules[o.name]
  if(!rule)return
  const [key,w,h,gain]=rule
  const geo=o.geometry as T.BufferGeometry
  const a=geo.getAttribute("position"),n=geo.getAttribute("normal")
  const uv=new Float32Array(a.count*2)
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
   const top=Math.abs(n.getY(i))>.7
   uv[i*2]=(Math.abs(n.getX(i))>.7?z:x)/w
   uv[i*2+1]=(top?z:y)/h
  }
  geo.setAttribute("uv",new T.BufferAttribute(uv,2))
  o.material.map=maps[key];o.material.color.multiplyScalar(gain)
  if(key==="window")o.material.color.setHex(0xb6c8d9)
 })
 function wall(key:string,x:number,y:number,z:number,w:number,h:number,side:boolean,repeat:number,floors:number){
  const plane=new T.PlaneGeometry(w,h)
  const uv=plane.getAttribute("uv")
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*repeat,uv.getY(i)*floors)
  const mesh=new T.Mesh(plane,new T.MeshStandardMaterial({map:maps[key],roughness:.94}))
  mesh.position.set(x,y,z)
  if(side)mesh.rotation.y=-Math.PI/2
  block.add(mesh)
 }
 wall("bay",21.05,9.78,-10.55,19.98,11.63,false,2,3)
 wall("bay",10.55,9.78,-26.1,30.04,11.63,true,3,3)
 wall("awning",21.05,3.07,-10.19,20.44,1.15,false,2,1)
 wall("awning",10.24,3.07,-26.1,30.51,1.15,true,3,1)
 return ()=>Object.values(maps).forEach(t=>t.dispose())
}

// Two physical sloping facets per pitch. Each poster contributes the same
// horizontal interval to its own facet. The brand stays on a flat band.
export function dualPanel(maps:T.Texture[],width:number,height:number,card=false){
 const group=new T.Group(),pitch=width/48
 for(let side=0;side<(card?2:3);side++){
  const pos:number[]=[],uv:number[]=[]
  const split=card?1:.95-188/1200
  for(let i=0;i<48;i++){
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
    const t=side===2?u:(side+u)/2
    const y=side===2?split+(1-split)*v:split*v
    pos.push((i+t)*pitch-width/2,(y-.5)*height,t===.5?pitch/2:0)
    uv.push((i+u)/48,y)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute("position",new T.Float32BufferAttribute(pos,3))
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2))
  group.add(new T.Mesh(geo,new T.MeshBasicMaterial({map:maps[side%2],fog:false})))
 }
 return group
}

import {dualPanel} from "./ellisMaterials"
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

export default function Model({
  plates,
  obstruction=false,
  shelter=false,
  explore,
  close,
}: {
  explore?:()=>void;
  shelter?:boolean;
  obstruction?:boolean;
  plates: { canvas: HTMLCanvasElement }[];
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    host = useRef<HTMLDivElement>(null);
  const initial=shelter?[-4.5,1.65,8]:[-45,10,100]
  const [position,setPosition]=useState(initial)
  const limits=shelter?[[-6,6,.05],[.55,4.25,.05],[5,12,.1]]:[[-70,70,1],[-8,55,1],[65,200,1]]
  const labels=shelter?['Sidewalk','Eye height','Distance']:['Orbit','Elevation','Zoom']
  const drag=useRef<{x:number,y:number,start:number[]}|null>(null)
  function change(values:number[]){setPosition(values.map((v,i)=>Math.max(limits[i][0],Math.min(limits[i][1],Math.round(v/limits[i][2])*limits[i][2]))))}
  const
    [msg, status] = useState("Loading the street model…");
  const update = useRef((a: number[]) => {});
  useEffect(() => {
    const el = host.current!;
    ref.current?.showModal();
    let stopped = false;
    const cleanup: (() => void)[] = [];
    async function load() {
      const { scene } = await new GLTFLoader().loadAsync(shelter?"/site/shelter.glb":"/corner.glb");
      if (stopped) return;
      const renderer = new T.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
      });
      cleanup.push(() => {
        renderer.dispose();
        renderer.forceContextLoss();
      });
      renderer.setPixelRatio(Math.min(2, devicePixelRatio));
      renderer.setClearColor(0x485e88);
      el.replaceChildren(renderer.domElement);
      const streetCamera=new T.PerspectiveCamera(35,1,.05,100)
      const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 100);
      scene.add(new T.HemisphereLight(0xfff0dc, 0x999eff, 1.85));
      if(obstruction&&!shelter){
        const post=new T.Mesh(new T.PlaneGeometry(.54,7.76),new T.MeshStandardMaterial({color:0x19263a}))
        post.position.set(-3.48,3.88,1.56);scene.add(post)
      }
      const sun = new T.DirectionalLight(0xffddac, 2.1);
      sun.position.set(-8, 12, 6);
      scene.add(sun);
      const card=!!plates[1]?.canvas.dataset.postcard
      const maps = plates.map((p) => {
        const t = new T.CanvasTexture(p.canvas);
        t.flipY = shelter||card;
        t.colorSpace = T.SRGBColorSpace;
        t.anisotropy = 4;
        cleanup.push(() => t.dispose());
        return t;
      });
      scene.traverse((obj) => {
        if (!(obj instanceof T.Mesh)) return;
        if (["Developer", "Everyday", "Brand"].includes(obj.name)) {
          if(card)obj.visible=false
          obj.material.dispose();
          obj.material = new T.MeshBasicMaterial({
            map: maps[+(obj.name === "Everyday")],
          });
        }
        if (obj.name === "light") obj.material.emissive.setHex(0xffb575);
        cleanup.push(() => {
          obj.geometry.dispose();
          obj.material.dispose();
        });
      });
      const target = shelter?new T.Vector3(-.29,2.32,0):scene.getObjectByName("PanelCenter")!.position.clone();
      if(shelter){
        const panel=new T.Mesh(new T.PlaneGeometry(2,3),new T.MeshBasicMaterial({map:maps[0]}))
        panel.position.set(0,2.5,.004);scene.add(panel)
        cleanup.push(()=>{panel.geometry.dispose();panel.material.dispose()})
      }
      if(card){
        const faces=dualPanel(maps,12,5.4,true)
        faces.position.copy(target);scene.add(faces)
        cleanup.push(()=>faces.traverse(m=>{if(m instanceof T.Mesh){m.geometry.dispose();m.material.dispose()}}))
      }
      if(!shelter)target.y -= 1.1;
      let last = position;
      update.current = (next) => {
        last = next;
        const [a,e,z]=next
        const rad = (a * Math.PI) / 180,
          ratio = el.clientWidth / Math.max(1, el.clientHeight);
        if(shelter){
          streetCamera.aspect=ratio;streetCamera.fov=Math.max(31,48/ratio)
          streetCamera.position.set(a,e,z);streetCamera.lookAt(target)
          streetCamera.updateProjectionMatrix();renderer.render(scene,streetCamera);return
        }
        const W = Math.max(17, 10.5 * ratio)*100/z;
        camera.left = -W / 2;
        camera.right = W / 2;
        camera.top = W / 2 / ratio;
        camera.bottom = -camera.top;
        camera.position.set(30 * Math.sin(rad), target.y+30*Math.tan(e*Math.PI/180), 30 * Math.cos(rad));
        camera.lookAt(target);
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
      };
      const observer = new ResizeObserver(() => {
        renderer.setSize(el.clientWidth, el.clientHeight, false);
        update.current(last);
      });
      observer.observe(el);
      cleanup.push(() => observer.disconnect());
      status("");
    }
    load().catch(() =>
      status(
        "Model unavailable. Return to the street preview to inspect both proofs.",
      ),
    );
    return () => {
      stopped = true;
      cleanup.forEach((f) => f());
    };
  }, []);
  useEffect(() => update.current(position), [position]);
  return (
    <dialog className="model" ref={ref} onCancel={close}>
      <div className="row">
        <h2>{shelter?"Shelter model":"Installation model"}</h2><button onClick={()=>change(initial)}>Reset view</button>
        <div className="grow" />
        <button aria-label="Close model" onClick={close}>
          <X />
        </button>
      </div>
      {explore&&<button className="hot" style={{marginBottom:12}} onClick={explore}>Explore SF in 3D · Ellis &amp; Larkin ↗</button>}
      {msg && <p>{msg}</p>}
      <div ref={host} className="stage" tabIndex={0} aria-label="Drag to explore or use arrow keys and plus or minus"
       onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,start:position}}}
       onPointerMove={e=>{const d=drag.current;if(d){const [a,h,z]=d.start;change([a+(e.clientX-d.x)*(shelter?.018:.22),h-(e.clientY-d.y)*(shelter?.01:.15),z])}}}
       onLostPointerCapture={()=>drag.current=null}
       onKeyDown={e=>{
       const [a,h,z]=position,step=shelter?.2:3
       const delta:Record<string,number[]>={ArrowLeft:[a-step,h,z],ArrowRight:[a+step,h,z],ArrowUp:[a,h+step,z],ArrowDown:[a,h-step,z],'+':[a,h,z+(shelter?-.5:10)],'-':[a,h,z+(shelter?.5:-10)]}
       if(delta[e.key]){e.preventDefault();change(delta[e.key])}
       }}/>
      <div className="axes">{labels.map((label,j)=><div key={label}>
      <div className="row"><label htmlFor={'axis'+j}>{label}</label><div className="grow"/><output>{Number(position[j].toFixed(2))}{shelter?' m':j===2?'%':'°'}</output></div>
      <input id={'axis'+j} type="range" min={limits[j][0]} max={limits[j][1]} step={limits[j][2]} value={position[j]} onChange={e=>change(position.map((v,k)=>k===j?+e.target.value:v))}/>
      </div>)}</div>
      <p>{shelter?'Blender · Explore freely. Only the three saved approaches count toward approval.':'Blender · 48 ridges · Drag horizontally and vertically to inspect the installation.'}</p>
    </dialog>
  );
}

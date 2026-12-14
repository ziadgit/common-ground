export default function SiteNav({studio,create,skip}:{studio:()=>void,create:()=>void,skip?:()=>void}){
 return <nav className="workspaceNav" aria-label="Common Ground">
  <strong><i aria-hidden="true"/>Common Ground</strong>
  {skip&&<button className="skipScene" onClick={skip}>Skip to 3D ↗</button>}
  <button onClick={studio}>Open studio</button>
  <button className="newSign" onClick={create}>New billboard</button>
 </nav>
}

export default function SiteNav({studio,create,skip,replay,back}:{replay?:()=>void,back?:()=>void,studio:()=>void,create:()=>void,skip?:()=>void}){
 return <nav className="workspaceNav" aria-label="Common Ground">
  <strong><i aria-hidden="true"/>Common Ground</strong>
  {replay&&<button className="introTrigger" onClick={replay}>Intro</button>}
  {back&&<button className="skipScene" onClick={back}>← Back</button>}
  {skip&&<button className="skipScene" onClick={skip}>Skip to 3D ↗</button>}
  <button onClick={studio}>Open studio</button>
  <button className="newSign" onClick={create}>New billboard</button>
 </nav>
}

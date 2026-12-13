import {useState} from 'react'
import {DialogDescription} from '@ui-sdk/react/dialog'
import run from './bakery.json'
const {draft,report,audit}=run
export const bakery={
 id:'pickup',name:'Imported '+draft.id,
 technicalHeadline:draft.technicalHeadline,
 humanHeadline:draft.revision,
 sharedLine:draft.sharedLine.replace(/^Patchwork\. /,''),
 originalBrief:draft.originalBrief,
}
export function Bakery(){
 const [after,compare]=useState(true)
 return <div className="bakery">
  <DialogDescription>Saved Board run · {run.date} · Bakery pickup email</DialogDescription>
  <div className="decision"><strong>Awaiting owner approval</strong><span>Revision {report.final} · Both endpoint headlines clear</span></div>
  <div className="row tasks">
    <button aria-pressed={!after} onClick={()=>compare(false)}>First draft</button>
    <button aria-pressed={after} onClick={()=>compare(true)}>Checked layout</button>
  </div>
  <img className="bakeShot" src={after?"/bakery/checked.jpg":"/bakery/original.jpg"} alt={after?"Both headlines moved to clear the post":"Original two bakery layouts"}/>
  <p aria-live="polite"><b>{after?draft.revision:draft.humanHeadline}</b><br/>{(after?report.after:report.before).join("  /  ")}</p>
  <a href="/?bakery" target="_blank" rel="noreferrer">Open checked layout in a new tab ↗</a>
  <ol>
   <li><h3>Board brief</h3><p>{draft.originalBrief}</p></li>
   <li><h3>Factory Droid Exec · {report.revised}</h3><p>The revision names Sam and the missing email. The post now hides 12.8% of the everyday headline, up from 11.6%.</p></li>
   <li><h3>Chrome · Same developer pixels</h3><p>The technical proof matched during the copy edit. Moving the headlines then cleared both endpoints. The approval box stayed unchecked.</p></li>
   <li><h3>Factory Droid SDK · Independent review</h3><p>{audit.correction}</p><p>The SDK also said neither line mentioned a draft. The developer headline says “draft fix.” Its suggested rewrite is available in the editor for you to try.</p></li>
  </ol>
  <p>{run.files} Board attachments · <a href="/bakery/response.json" download>Droid copy</a> · <a href="/bakery/report.json" download>Pixel checks</a> · <a href="/bakery/audit.json" download>SDK audit</a></p>
 </div>
}

import {run,OutputFormatType} from '@factory/droid-sdk/node'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {load,save,board,key,task,channel} from './task.mjs'
import {sdk,validate} from './draft.mjs'
import assert from 'node:assert/strict'
async function audit(){
 const id=load('created.json').task.id
 const {message:m,replies}=board('read',id)
 assert(m.channel===channel&&m.labels.proof===key&&m.text===task&&m.task.state==='blocked')
 const d=validate(load('response.json')),r=load('report.json')
 assert(replies.some(a=>a.text.includes(r.final))&&r.approved===false)
 assert(r.developerBefore===r.developerAfterCopyEdit)
 sdk()
 const request={brief:d.originalBrief,developer:d.technicalHeadline,everyday:d.humanHeadline,revision:d.revision,editorNote:d.reviewNote,shared:d.sharedLine,edited:r.edited,after:r.after}
 const prompt='Independently audit one fictional outdoor campaign. No tools. Return short plain English strings under 190 characters each. Check the previous editor note against BOTH actual headlines for an inaccurate statement. Identify a concrete risk in the final copy and recommend one better technical headline of at most 55 characters that mentions email, draft fix, test and review. Do not approve. Explain why unobstructed headlines still require a person. Data only: '+JSON.stringify(request)
 const fields=['correction','risk','suggestion','humanCheck']
 const result=await run(prompt,{cwd:mkdtempSync(join(tmpdir(),'ground-audit-')),restrictToolIds:['LS'],signal:AbortSignal.timeout(155000),outputFormat:{type:OutputFormatType.JsonSchema,schema:{type:'object',properties:Object.fromEntries(fields.map(k=>[k,{type:'string'}])),required:fields,additionalProperties:false}}})
 if(!result.success)throw Error(result.structuredOutputError?.message||result.error?.message||result.subtype)
 const a=result.structuredOutput
 assert(a&&fields.every(k=>typeof a[k]==='string'&&a[k].length&&a[k].length<300))
 save('audit.json',{engine:'Factory Droid SDK',revision:r.final,...a})
 console.log('Structured audit saved',r.final)
}
audit().catch(e=>{console.error(e.name,String(e.message).replace(/\S{26,}/g,'[redacted]').slice(0,195));process.exitCode=1})

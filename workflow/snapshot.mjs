// Run only after inspecting the public-safe fields and both proof images.
import {load,file,channel,key,task} from './task.mjs'
import {copyFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {message:m,replies}=load('receipt.json')
assert(m.channel===channel&&m.labels.proof===key&&m.text===task&&m.task.blocked.kind==='awaiting_approval')
const draft=load('response.json'),report=load('report.json'),audit=load('audit.json')
assert.equal(report.final,'C809D8B')
assert.equal(audit.revision,report.final)
assert.equal(report.developerBefore,report.developerAfterCopyEdit)
assert.equal(report.approved,false)
const files=replies.flatMap(r=>r.attachments.map(a=>a.name))
assert.equal(files.length,6)
for(const name of ['response.json','report.json','audit.json','original.jpg','checked.jpg']){
 assert(files.includes(name))
 copyFileSync(file(name),'app/public/bakery/'+name)
}
writeFileSync('app/bakery.json',JSON.stringify({date:m.createdAt.slice(0,10),files:files.length,draft,report,audit,items:[m,...replies].map(a=>({date:a.createdAt,text:a.text,files:a.attachments.map(o=>o.name)}))},null,2)+'\n')

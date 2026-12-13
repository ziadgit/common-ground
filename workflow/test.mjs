import {validate} from './draft.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const data=JSON.parse(readFileSync('app/bakery.json','utf8'))
const d=data.draft
assert.equal(validate(d),d)
for(const patch of [{originalBrief:d.originalBrief+' extra instruction'},{reviewRequired:false},{humanHeadline:'Guaranteed delivery'},{technicalHeadline:'a'.repeat(56)},{revision:d.humanHeadline},{sharedLine:'a'.repeat(37)}]){
 assert.throws(()=>validate({...d,...patch}))
}
assert.equal(data.report.developerBefore,data.report.developerAfterCopyEdit)
assert.equal(data.report.approved,false)
assert.equal(data.audit.revision,data.report.final)
assert.equal(data.items.flatMap(a=>a.files).length,6)
console.log('Valid input, six rejected drafts, pixel identity, review gate and six attachments verified')

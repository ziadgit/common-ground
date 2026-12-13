import {board,key,channel,task,load,file,save} from './task.mjs'
import assert from 'node:assert/strict'
const id=load('created.json').task.id
const check=()=>{
 const thread=board('read',id),m=thread.message
 assert(m.channel===channel&&m.labels.proof===key&&m.text===task&&m.noSync&&m.task.state==='blocked'&&m.task.blocked.kind==='awaiting_approval')
 return thread
}
const {replies}=check(),a=load('audit.json'),r=load('report.json'),d=load('response.json')
assert(a.revision===r.final&&r.final==='C809D8B'&&d.technicalHeadline.includes('draft fix')&&d.humanHeadline.includes('cake'))
const note='Factory Droid SDK audited '+r.final+'. The first headline did mention cake. The audit correctly caught that mistake but also said neither headline mentions a draft. The technical headline does say “draft fix”. Suggested wording is optional. Checked artwork unchanged. Owner approval still pending.'
if(!replies.some(m=>m.text===note)){
 assert.equal(replies.length,2)
 board('reply',id,note,'--attach',file('audit.json'),'--after',replies.at(-1).id,'--no-sync','--idempotency-key',key+'-audit')
}
const result=check()
assert(result.replies.at(-1).text===note&&result.replies.at(-1).attachments[0].name==='audit.json')
save('receipt.json',result)
console.log('Verified SDK review on the original thread, owner hold unchanged.')

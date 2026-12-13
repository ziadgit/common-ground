import {key,task,brief,channel,load,save,board,submit,file} from './task.mjs'
import {draft,validate} from './draft.mjs'
import assert from 'node:assert/strict'
if(process.argv.includes('--submit'))submit()
const created=load('created.json')?.task
assert(created&&created.text===task&&created.labels.proof===key,'Submit the approved brief first')
const id=created.id
const read=()=>board('read',id)
function verify(m){
 assert(m.id===id&&m.channel===channel&&m.labels.proof===key&&m.text===task&&m.noSync,'Task mismatch')
 return m.task.state
}
let row=read().message
const state=verify(row)
if(state==='blocked'){console.log('Already on hold. No updates.');process.exit(0)}
if(state==='ready'){
 const claim=board('tasks','claim',id,'--lease','30m')
 save('claim.json',claim)
 row=read().message
}else assert(load('claim.json')&&state==='claimed','No local claim')
assert.equal(verify(row),'claimed')
const lease=load('lease.json')
if(state==='ready')save('lease.json',{epoch:row.task.epoch})
else assert.equal(lease?.epoch,row.task.epoch,'Another worker claimed this job')
console.log('Claim verified',id)
const source=row.text.slice(row.text.indexOf('\n')+1,row.text.lastIndexOf('\nAcceptance:'))
assert.equal(source,brief)
const response=load('response.json')
const d=response?validate(response):await draft(source)
console.log(load('engine.json'),'response validated')
if(process.argv.includes('--check-only')){
 const {check}=await import('./check.mjs')
 await check(d)
}else if(!process.argv.includes('--draft-only')){
 const {finish}=await import('./finish.mjs')
 await finish({id,d,verify,read})
}

import {key,save,load,file,board} from './task.mjs'
import {check} from './check.mjs'
import assert from 'node:assert/strict'
export async function finish({id,d,read,verify}){
 const r=await check(d)
 const engine=load('engine.json')
 const first=engine+' drafted '+r.first+'. Replaced “'+d.humanHeadline+'” with “'+d.revision+'”. '+'The revision names Sam and the cake.'
 const last='Chrome checked '+r.revised+' after the copy edit. Developer pixels matched. Final layout '+r.final+' cleared both endpoint headlines. Review the illustration and claims before approving. No automated approval.'
 function send(step,text,files){
  const current=read()
  assert.equal(verify(current.message),'claimed')
  if(current.replies.some(m=>m.text===text))return
  assert(current.replies.length===step-1,'Review unexpected activity before posting')
  const latest=current.replies.at(-1)??current.message
  board('reply',id,text,'--after',latest.id,'--no-sync','--idempotency-key',key+'-'+step,...files.flatMap(f=>['--attach',file(f)]))
 }
 send(1,first,['response.json','original.jpg'])
 send(2,last,['report.json','checked.jpg','owner.jpg'])
 const checked=read()
 assert.equal(verify(checked.message),'claimed')
 assert.deepEqual(checked.replies.map(m=>m.text),[first,last])
 assert.equal(checked.replies.flatMap(m=>m.attachments).length,5)
 board('tasks','block',id,'Review both proofs for '+r.final+' before use.','--kind','awaiting_approval')
 const receipt=read()
 assert.equal(verify(receipt.message),'blocked')
 save('receipt.json',receipt)
 console.log('Vercel Board verified the approval hold for',r.final)
}

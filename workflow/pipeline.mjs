// One explicit operator invocation processes one locally specified bakery job.
// The public site cannot call this program. No shell interpolation of Board text.
import {execFileSync} from 'node:child_process'
import {load,submit,board,task,key,channel} from './task.mjs'
import assert from 'node:assert/strict'
const run=script=>execFileSync(process.execPath,['workflow/'+script],{stdio:'inherit'})
if(!load('created.json')){
 assert(process.argv.includes('--submit'),'Pass --submit to create a single private Board task')
 submit()
}
const stored=load('created.json').task
assert.equal(stored.text,task)
const check=()=>{
 const {message}=board('read',stored.id)
 assert(message.text===task&&message.labels.proof===key&&message.channel===channel&&message.id===stored.id&&message.noSync)
 return message.task
}
const start=check()
if(start.state!=='blocked')run('run.mjs')
const end=check()
assert(end.state==='blocked'&&end.blocked.kind==='awaiting_approval','Unexpected task state. Inspect Board.')
if(!load('audit.json')&&load('report.json'))run('audit.mjs')
console.log('Owner hold preserved. Review the SDK findings locally before sharing them.')

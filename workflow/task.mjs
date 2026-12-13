import {execFileSync} from 'node:child_process'
import {readFileSync,mkdirSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join,resolve} from 'node:path'
import assert from 'node:assert/strict'
export const brief=readFileSync(process.env.CG_BRIEF||new URL('brief.txt',import.meta.url),'utf8').trim()
assert(brief.length>0&&brief.length<1300)
export const channel='common-ground'
export const task='Common Ground · Bakery proof\n'+brief+'\nAcceptance: use Factory to draft two headlines, import in Chrome, revise only the everyday copy, verify the other pixels, clear both endpoint headlines and stop at owner review.'
export const key='cg-'+createHash('sha256').update(task).digest('hex').slice(0,20)
export const dir=resolve(process.env.CG_RUNS||'workflow/runs',key)
mkdirSync(dir,{recursive:true})
export const file=name=>join(dir,name)
export const save=(name,data)=>writeFileSync(file(name),JSON.stringify(data,null,2)+'\n',{mode:0o600})
export const load=name=>existsSync(file(name))?JSON.parse(readFileSync(file(name),'utf8')):null
export function board(...args){
 assert(process.env.VERCEL_TEAM,'Set VERCEL_TEAM')
 return JSON.parse(execFileSync('vercel',['board',...args,'--scope',process.env.VERCEL_TEAM,'--json'],{encoding:'utf8',timeout:65000,stdio:['ignore','pipe','pipe']}))
}
export function submit(){
 const result=board('tasks','create',channel,task,'--label','proof='+key,'--no-sync','--idempotency-key',key)
 save('created.json',result)
 console.log('Queued a dedicated Board proof',key,Object.keys(result))
}

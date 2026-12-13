import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {parseEnv} from 'node:util'
import assert from 'node:assert/strict'
import {load} from './task.mjs'
const secrets=[]
for(const file of ['workflow/.env.local','app/.env.local','.env.local']){
 if(existsSync(file))for(const value of Object.values(parseEnv(readFileSync(file,'utf8'))))if(value.length>=15)secrets.push(value)
}
if(process.env.FACTORY_API_KEY)secrets.push(process.env.FACTORY_API_KEY)
for(const name of ['receipt.json','created.json','claim.json']){
 const d=load(name)
 if(d)secrets.push(JSON.stringify(d))
}
let checked=0
function scan(root){
 for(const item of readdirSync(root,{withFileTypes:true})){
  const path=join(root,item.name)
  assert(!/^\.env|^\.vercel$|^runs$/.test(item.name),'Private file in export')
  if(item.isDirectory()){scan(path);continue}
  const bytes=readFileSync(path)
  for(const secret of secrets)if(bytes.includes(secret))throw Error('Private value found in '+path)
  checked++
 }
}
scan('app/dist')
console.log('Checked',checked,'deployment files for local secrets and raw Board responses.')

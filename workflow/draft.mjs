import {execFileSync} from "node:child_process"
import {parseEnv} from "node:util"
import {existsSync,readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
const env=fileURLToPath(new URL(".env.local",import.meta.url))
const apiKey=process.env.FACTORY_API_KEY||(existsSync(env)?parseEnv(readFileSync(env,"utf8")).FACTORY_API_KEY:null)
export const sdk=()=>configure({apiKey,download:false})
import {configure,run,OutputFormatType} from '@factory/droid-sdk/node'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {brief,save} from './task.mjs'
const strings=['id','originalBrief','sharedLine','technicalHeadline','humanHeadline','visualMotif','humanScene','sourceClaim','reviewNote','revision']
const props={...Object.fromEntries(strings.map(k=>[k,{type:'string'}])),reviewRequired:{type:'boolean'},unsupportedClaims:{type:'array',items:{type:'string'}}}
export function validate(d){
 for(const k of strings)assert(typeof d[k]==='string'&&d[k].trim()&&d[k].length<1800,k)
 assert.equal(d.originalBrief,brief)
 assert.equal(d.reviewRequired,true)
 assert.equal(d.id,'mission-bakery')
 assert(Array.isArray(d.unsupportedClaims)&&d.unsupportedClaims.every(s=>typeof s==='string'))
 for(const s of [d.technicalHeadline,d.humanHeadline,d.revision]){
  assert(s.length<=55&&s.trim()===s,'Headline length or whitespace')
  assert(!/guarantee|automatically|no review|always|100%|never fail/i.test(s),'Overclaim')
 }
 assert(d.sharedLine.length<=36)
 assert(/test/i.test(d.technicalHeadline)&&/review/i.test(d.technicalHeadline))
 assert(d.revision!==d.humanHeadline&&/sam/i.test(d.revision)&&/cake/i.test(d.revision))
 return d
}
export async function draft(source){
 assert.equal(source,brief)

 const prompt='Only write campaign copy. Do not use tools. Return one fictional Patchwork bakery campaign. Set id to mission-bakery, reviewRequired true and originalBrief to the exact source below. Use a sharedLine of at most 36 characters without a company name. Three single-line fields must each be under 55 characters with no newlines. technicalHeadline mentions the missing email, a draft fix, test and developer review. humanHeadline is your first everyday headline. Critique it in reviewNote, then put a different and more vivid everyday headline in revision, using both Sam and cake, about the missing pickup email. Use plain language and no guarantees. The everyday scene is fictional. List unsupported claims to avoid.\nSOURCE\n'+source
 if(!apiKey||process.env.CG_DRAFT_ENGINE==="cli"){
  const spec='Return only a JSON object, no markdown. Use every property in this JSON schema. '+JSON.stringify(props)+'\n'+prompt
  const text=execFileSync('droid',['exec','--only-tools','LS','--require-folder-trust',spec],{cwd:mkdtempSync(join(tmpdir(),'ground-draft-')),timeout:180000,encoding:'utf8'})
  const d=JSON.parse(text.trim().replace(/^```json\s*/,'').replace(/```$/,''))
  save('engine.json','Droid Exec')
  save('response.json',d)
  return validate(d)
 }
 sdk()
 const result=await run(prompt,{cwd:mkdtempSync(join(tmpdir(),'ground-copy-')),restrictToolIds:['LS'],signal:AbortSignal.timeout(160000),outputFormat:{type:OutputFormatType.JsonSchema,schema:{type:'object',properties:props,required:Object.keys(props),additionalProperties:false}}})
 if(!result.success)throw Error(result.structuredOutputError?.message||result.error?.message||result.subtype)
 save('engine.json','Droid SDK')
 save('response.json',result.structuredOutput??{text:result.text})
 return validate(result.structuredOutput)
}

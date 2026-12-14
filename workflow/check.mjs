import {chromium} from '../app/node_modules/playwright/index.mjs'
import {file,save} from './task.mjs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
export async function check(d){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1440,height:960},reducedMotion:'reduce'})
  p.setDefaultTimeout(24000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const click=name=>p.getByRole('button',{name,exact:true}).click()
  const field=side=>p.getByLabel(side+' headline',{exact:true})
  const values=()=>p.locator('.proofCheck code').allTextContents()
  const revision=async()=> (await p.locator('.actions code').innerText()).split(' ')[0]
  const hash=async()=>createHash('sha256').update(await p.locator('article canvas').first().evaluate(c=>c.toDataURL())).digest('hex')
  const capture=async name=>{
   await p.locator('article').first().scrollIntoViewIfNeeded()
   await p.locator('main .grid').last().screenshot({path:file(name+'.jpg'),quality:94})
  }
  await p.goto('https://common-ground-patchwork.vercel.app/#checkout')
  await p.evaluate(()=>document.fonts.ready)
  await p.getByText('Import a campaign',{exact:true}).click()
  await p.getByLabel('Campaign JSON').fill(JSON.stringify(d))
  await p.getByLabel('Illustration').selectOption('pickup')
  await click('Import draft')
  await p.getByText('Imported draft · Source and revision').waitFor()
  assert.equal(await field('Developer').inputValue(),d.technicalHeadline)
  assert.equal(await field('Everyday').inputValue(),d.humanHeadline)
  const before=await values(),first=await revision(),original=await hash()
  await capture('original')
  await p.getByRole('tab',{name:'Everyday',exact:true}).click()
  await field('Everyday').fill(d.revision)
  await p.getByRole('tab',{name:'Both',exact:true}).click()
  const revised=await revision(),edited=await values(),kept=await hash()
  assert.equal(original,kept)
  assert.notEqual(first,revised)
  assert.equal(await field('Everyday').inputValue(),d.revision)
  if(edited.some(v=>v.includes('hidden')))await click('Clear both headlines')
  const final=await revision(),after=await values()
  assert(after.length===2&&after.every(s=>s.endsWith('Clear')))
  assert.equal(await field('Developer').inputValue(),d.technicalHeadline)
  await capture('checked')
  await click('Review proofs')
  assert(await p.getByRole('button',{name:'Approve proofs'}).isDisabled())
  assert(!(await p.locator('#approval input').isChecked()))
  assert.deepEqual(errors,[])
  await p.screenshot({path:file('owner.jpg'),quality:94})
  const report={first,before,revised,edited,final,after,developerBefore:original,developerAfterCopyEdit:kept,approved:false}
  save('report.json',report)
  console.log('Review gate reached',report)
  return report
 }finally{await browser.close()}
}

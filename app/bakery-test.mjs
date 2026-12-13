import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const root=process.argv[2]||'http://127.0.0.1:4173/'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1440,height:910},reducedMotion:'reduce'})
 p.on('pageerror',console.error)
 p.setDefaultTimeout(18000)
 const click=name=>p.getByRole('button',{name,exact:true}).click()
 await p.goto(root+'?bakery&handoff')
 const d=p.getByRole('dialog')
 const shot=async name=>{await d.locator('img').evaluate(img=>img.decode());await p.screenshot({path:'../evidence/bakery-'+name+'.jpg',quality:94})}
 await d.getByText('Awaiting owner approval').waitFor()
 await shot('final');await click('First draft');await shot('draft')
 await click('Checked layout')
 for(const a of await d.getByRole('link').all()){
  if(await a.getAttribute('download')===null)continue
  const dl=p.waitForEvent('download');await a.click()
  assert.equal(await (await dl).failure(),null)
 }
 await p.keyboard.press('Escape')
 const revision=async()=> (await p.locator('.actions code').innerText()).split(' ')[0]
 assert.equal(await revision(),'C809D8B')
 await click('Review proofs')
 assert(await p.getByRole('button',{name:'Approve proofs'}).isDisabled())
 await click('Back to editing')
 await click('Try SDK wording')
 assert.notEqual(await revision(),'C809D8B')
 await click('Restore checked copy')
 assert.equal(await revision(),'C809D8B')
 await p.setViewportSize({width:375,height:820})
 await click('Handoff');await shot('mobile')
 assert(await d.evaluate(e=>e.scrollWidth<=e.clientWidth))
 await p.keyboard.press('Escape')
 await p.getByLabel('Campaign',{exact:true}).selectOption('0')
 assert(!p.url().includes('bakery'))
 console.log('Board run, proof comparison, downloads, revision match, SDK wording, mobile and unchecked owner gate passed')
}finally{await b.close()}

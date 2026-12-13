import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try {
 const root=process.argv[2]||'http://127.0.0.1:4173/'
 for(const jazz of [false,true]){
  const p=await b.newPage({viewport:jazz?{width:390,height:844}:{width:1440,height:900}})
  p.setDefaultTimeout(12000)
  await p.goto(root+(jazz?'?obstruction&handoff':'?handoff'))
  const d=p.getByRole('dialog')
  await d.getByText('Awaiting owner approval').waitFor()
  assert((await d.innerText()).includes(jazz?'J-1483D735':'1A47A4BA'))
  assert(await d.evaluate(e=>e.scrollWidth<=e.clientWidth))
  await p.screenshot({path:'../evidence/'+(jazz?'jazz-history':'board')+'.jpg',quality:94})
  for(const task of ['Checkout','Midnight Jazz']){
   await d.getByRole('button',{name:task}).click()
   assert.equal(await d.locator('li').count(),task==='Checkout'?4:3)
   for(const a of await d.getByRole('link').all()){
    const promise=p.waitForEvent('download')
    await a.click()
    assert.equal(await (await promise).failure(),null)
   }
  }
  await p.keyboard.press('Escape')
  await d.waitFor({state:'hidden'})
  await p.getByText('Handoff',{exact:true}).click()
  await d.waitFor()
  await d.getByText('Current proof').click()
  await d.getByText('Needs revision',{exact:true}).waitFor()
  const previous=await d.locator('a').getAttribute('download')
  await p.keyboard.press('Escape')
  await p.getByText(jazz?'Find clear position':'Clear both headlines',{exact:true}).click()
  await p.getByText('Handoff',{exact:true}).click()
  await d.getByText('Ready for review',{exact:true}).waitFor()
  const link=d.getByText('Download review note')
  assert.notEqual(await link.getAttribute('download'),previous)
  const file=p.waitForEvent('download')
  await link.click()
  const fs=await import('node:fs/promises')
  const note=await fs.readFile(await (await file).path(),'utf8')
  assert(!note.includes('Clear hidden')&&note.includes('Ready for review')&&note.includes(jazz?'530 px':'Everyday'))
  await p.screenshot({path:'../evidence/'+(jazz?'note-mobile':'note')+'.jpg'})
  await p.close()
 }
 console.log('Both Board links, timelines, downloads, mobile layout and Escape passed')
}finally{await b.close()}

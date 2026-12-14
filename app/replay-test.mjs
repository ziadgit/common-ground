import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const width of [1440,390]){
  const p=await b.newPage({viewport:{width,height:820}})
  p.setDefaultTimeout(22000)
  await p.goto((process.argv[2]||'http://127.0.0.1:4173/')+'#checkout',{waitUntil:'domcontentloaded'})
  const click=name=>p.getByRole('button',{name,exact:true}).click()
  const field=p.getByLabel('Developer headline',{exact:true})
  await field.fill('Check this draft')
  await click('Intro')
  await click('See both sides →')
  await click('← Back')
  assert.equal(await field.inputValue(),'Check this draft')
  await p.locator('.visitSF').click()
  await click('South curb')
  await p.getByText('71% behind corner roof').waitFor()
  assert(await p.locator('.ellis').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
  await p.screenshot({path:'/private/tmp/replay-'+width+'.jpg'})
  await p.locator('.ellis .introTrigger').click()
  await p.getByText('One billboard. Two stories.').waitFor()
  await p.keyboard.press('Escape')
  await p.getByText('71% behind corner roof').waitFor()
  await p.locator('.ellis .introTrigger').click()
  await p.locator('.introReplay').getByText('Open studio').click()
  await p.locator('dialog.ellis').waitFor({state:'detached'})
  assert.equal(await field.inputValue(),'Check this draft')
  console.log(width,'draft, replay, camera and studio passed')
  await p.close()
 }
}finally{await b.close()}

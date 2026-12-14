import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const root=process.argv[2]||'http://127.0.0.1:4173/'
try{
 for(const width of [1440,390]){
  const p=await browser.newPage({viewport:{width,height:900}})
  await p.goto(root)
  await p.waitForTimeout(600);await p.screenshot({path:'/private/tmp/cg-intro-'+width+'.jpg'})
  for(const label of ['See both sides','Check the view','Explore Ellis']) {
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await p.getByRole('button',{name:new RegExp(label)}).click()
  }
  const d=p.locator('dialog.ellis')
  await d.getByText('0% behind corner roof').waitFor()
  await p.waitForTimeout(700)
  await p.screenshot({path:'/private/tmp/cg-landing-'+width+'.jpg'})
  assert(await d.evaluate(e=>e.scrollWidth<=e.clientWidth+1))
  const click=name=>d.getByRole('button',{name,exact:true}).click()
  await click('South curb')
  await d.getByText('71% behind corner roof').waitFor()
  await click('Open studio')
  await p.locator('.visitSF').waitFor()
  await p.reload()
  await p.locator('.visitSF').click()
  await click('New billboard')
  await p.locator('#makeTitle').waitFor()
  console.log(width,'street, roof, studio, reload, builder passed')
  await p.close()
 }
}finally{await browser.close()}

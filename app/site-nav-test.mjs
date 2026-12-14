import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const width of [390,1360]){
  const p=await b.newPage({viewport:{width,height:880}})
  p.setDefaultTimeout(18000)
  await p.goto((process.argv[2]||'http://127.0.0.1:4173/')+'?sf=1')
  const jump=async selector=>{await p.locator(selector).click();await p.locator('.ellis .siteVerdict').waitFor()}
  const close=()=>p.getByLabel('Close SF block').click()
  await p.waitForTimeout(500)
  await p.screenshot({path:'/private/tmp/cg-nav-'+width+'.jpg'})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await jump('.visitSF')
  await close()
  await jump('.siteOptions button:nth-child(2)')
  await p.locator('.sfViews button[aria-pressed=true]').getByText('710 Ellis').or(p.locator('.sfViews button[aria-pressed=true]').filter({hasText:'710 Ellis'})).first().waitFor()
  await close()
  await p.getByText('Studio model',{exact:true}).click()
  await jump('dialog.model button.hot')
  await close()
  console.log(width,'Kearny to Ellis, facade, model to Ellis passed')
  await p.close()
 }
}finally{await b.close()}

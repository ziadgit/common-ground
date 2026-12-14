import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1440,height:960}})
 p.setDefaultTimeout(30000)
 p.on('pageerror',console.error)
 await p.goto((process.argv[2]||'http://127.0.0.1:4173/')+'?ellis')
 const d=p.locator('dialog.ellis')
 const snap=async name=>{assert.equal(await d.locator(".siteVerdict b").innerText(),(name==="South"?71:0)+"% behind corner roof");await p.waitForTimeout(500);console.log(name,await d.locator('.siteVerdict b').innerText());await p.screenshot({path:'../evidence/ellis-'+name+'.jpg',quality:93})}
 const click=name=>d.getByRole('button',{name,exact:true}).click()
 await d.locator('canvas').waitFor()
 await snap('start')
 for(const name of ['South curb','Across Ellis','Rooftops','Close-up','Developer','Mix','Everyday','710 Ellis']){
  await click(name);await snap(name.split(' ')[0])
 }
 await click('Play sweep')
 await d.getByText('Stop',{exact:true}).waitFor()
 await d.getByText('Play sweep',{exact:true}).waitFor()
 const range=d.getByLabel('Sweep dual billboard at sign height')
 assert.equal(await range.inputValue(),'55')
 await range.press('Home')
 assert.equal(await range.inputValue(),'-55')
 await click('Flat')
 await click('Everyday')
 await click('Dual view')
 await d.locator('.stage').press('ArrowLeft')
 await click('Intersection')
 await p.setViewportSize({width:390,height:844})
 await snap('mobile')
 assert(await d.evaluate(el=>el.scrollWidth<=el.clientWidth))
 await click('Close SF block')
 await p.getByText('Explore SF in 3D').click()
 await d.locator('canvas').waitFor()
 console.log('SF block opened again')
}finally{await b.close()}

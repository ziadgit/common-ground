import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir='../evidence/jazz/'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1440,height:980},recordVideo:{dir,size:{width:1440,height:980}}})
p.setDefaultTimeout(15000)
p.on('pageerror',console.error)
p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
await p.goto((process.argv[2]||'http://127.0.0.1:5173/')+'?obstruction')
const button=name=>p.getByRole('button',{name,exact:true})
const click=name=>button(name).click()
const snap=async name=>{await p.waitForTimeout(360);await p.screenshot({path:dir+name+'.jpg',quality:95})}
await p.locator('.verdict').waitFor()
const state=()=>p.locator('.ink').evaluate(el=>({bounds:JSON.parse(el.dataset.bounds),ratios:JSON.parse(el.dataset.ratios),revision:el.dataset.id,png:el.toDataURL()}))
const cases={}
async function check(name){
 const {png,...data}=await state()
 console.log(name,data)
 fs.writeFileSync(dir+name+'.png',Buffer.from(png.split(',')[1],'base64'))
 cases[name]=data
 fs.writeFileSync(dir+'cases.json',JSON.stringify(cases,null,2))
 await snap(name)
 return data
}
const before=await check('before')
assert(before.ratios[0]>0&&before.ratios[1]===0&&before.ratios[2]===0)
assert(await button('Approve proof').isDisabled())
await click('Show obstruction');await snap('overlay')
await p.getByRole('tab',{name:'Left approach'}).press('ArrowRight')
await snap('center')
await p.getByRole('tab',{name:'Right approach'}).click()
await snap('right')
await p.getByRole('tab',{name:'Left approach'}).click()
await click('Hide obstruction')
await click('Find clear position')
const after=await check('after')
assert(after.ratios.every(x=>x===0))
await click('Before')
assert.equal((await state()).revision,before.revision)
await click('After')
const slider=p.getByRole('slider')
await slider.press('ArrowLeft')
assert((await state()).ratios[0]>0)
await click('Undo')
const drag=await p.locator('.handle').boundingBox()
const flat=await p.locator('.flat').boundingBox()
await p.mouse.move(drag.x+drag.width/2,drag.y+drag.height/2)
await p.mouse.down()
await p.mouse.move(flat.x+flat.width*.44,drag.y+drag.height/2,{steps:9})
await p.mouse.up()
await snap('drag')
assert((await state()).ratios[0]>0)
await click('Undo')
assert.equal((await state()).revision,after.revision)
if(process.env.REVIEW_ONLY){console.log('Stopped before approval')}
else{
 await click('Approve proof')
 const save=p.waitForEvent('download')
 await click('Download proof')
 await (await save).saveAs(dir+'comparison.png')
 await click('DEC 18–20')
 assert(await button('Approve proof').isDisabled())
 await check('wide')
 await p.getByLabel('Event date').fill('')
 assert(await button('Approve proof').isDisabled())
 await p.getByLabel('Event date').fill('DEC 18')
 await p.setViewportSize({width:390,height:844})
 await snap('phone')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 console.log('Jazz checks passed')
}
await p.close()
}finally{await b.close()}

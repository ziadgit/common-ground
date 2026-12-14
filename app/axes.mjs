import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1400,height:920}})
 p.setDefaultTimeout(20000)
 p.on('pageerror',console.error)
 for(const name of ['shelter','billboard']){
 const shelter=name==='shelter'
 await p.goto((process.argv[2]||'http://127.0.0.1:4173/')+(shelter?'?obstruction':'#checkout'))
 await p.getByText(shelter?'3D model':'Studio model').click()
 await p.waitForFunction(()=>document.querySelector('.stage canvas')?.width>500)
 const stage=p.locator('.stage')
 const snap=async suffix=>{await p.waitForTimeout(450);await p.screenshot({path:'../evidence/jazz/'+name+suffix+'.jpg',quality:92})}
 await snap('Start')
 const axes=p.locator('.axes input')
 const values=()=>axes.evaluateAll(all=>all.map(e=>e.value))
 const before=await values()
 await stage.press('ArrowRight');await stage.press('ArrowUp');await stage.press(shelter?'-':'+')
 const next=await values()
 assert(next.every((s,i)=>s!==before[i]))
 await p.getByText('Reset view').click()
 assert.deepEqual(await values(),before)
 const box=await stage.boundingBox()
 await p.mouse.move(box.x+220,box.y+260)
 await p.mouse.down()
 await p.mouse.move(box.x+465,box.y+140,{steps:8})
 await p.mouse.up()
 const last=await values()
 assert(last[0]!==before[0]&&last[1]!==before[1])
 await snap('Moved')
 await p.getByLabel('Close model').click()
 console.log(name,before,next,last)
 }
}finally{await b.close()}

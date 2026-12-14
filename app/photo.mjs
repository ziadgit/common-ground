import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
 p.on('pageerror',console.error)
 p.setDefaultTimeout(20000)
 await p.goto((process.argv[2]||'http://127.0.0.1:4173/')+'?sf=1')
 await p.locator('.photoBase img').evaluate(img=>img.decode())
 await p.evaluate(()=>document.fonts.ready)
 const snap=async name=>{await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(700);await p.screenshot({path:'../evidence/sf-'+name+'.jpg',quality:95})}
 await snap('left')
 await p.getByRole('slider').press('End')
 await snap('right')
 await p.getByText('Clear both headlines').click()
 await snap('fixed')
 await p.setViewportSize({width:390,height:844})
 await snap('mobile')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.getByRole('button',{name:'Studio street'}).click()
 await p.getByText('Kearny St · Fixed photo').click()
 assert((await p.locator('.proofCheck code').allTextContents()).every(x=>x.includes('Clear')))
 console.log('Photo, angle, fix, mobile and switching passed.')
}finally{await b.close()}

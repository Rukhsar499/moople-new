const {chromium}=require('playwright-core'),fs=require('fs')
;(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
await Promise.all(fs.readdirSync('.').filter(f=>f.startsWith('bsc-in')).flatMap(f=>[390,1440,320,768].map(async w=>{
const p=await browser.newPage({viewport:{width:w,height:900},deviceScaleFactor:w>500?.36:.65,isMobile:w<500})
const id=f.split('-')[2]+w
p.on('pageerror',e=>console.log(id,e.message))
await p.route('https://**',r=>r.request().url().includes('fonts.')?r.continue():r.abort())
await p.goto(require('url').pathToFileURL(process.cwd()+'/'+f).href,{waitUntil:'domcontentloaded'})
await p.evaluate(()=>document.fonts.ready)
let snap=async n=>p.screenshot({path:'.preview-tools/'+id+n+'.jpg'})
if(w!=320)await snap('')
let log=await p.evaluate(()=>[document.documentElement.scrollWidth,...Array.from(document.querySelectorAll('form')).map(f=>f.querySelector('[name=course]')?.value),...Array.from(document.querySelectorAll('strong,h1,h2,h3,button,span')).filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+4).map(e=>e.textContent.trim().slice(0,20))])
if(log.slice(5).length||log[0]!=w)console.log(id,...log)
await p.locator('[data-modal-target=modal1]').first().evaluate(e=>e.click())
await p.waitForTimeout(450)
if(w!=320)await snap('form')
await p.keyboard.press('Escape')
for(let i=0;i<3;i++){
if(i)await p.locator('[data-modal-target=modal'+i+']').first().evaluate(e=>e.click())
let f=p.locator('form').nth(i),q=f.locator('[name=educational_qualification]'),c=f.locator('[name=course]')
await q.selectOption({index:1})
if(await c.inputValue())throw Error(id+'class10')
await q.selectOption({index:2})
if(await c.inputValue()!=await f.getAttribute('data-default-course'))throw Error(id+'wrong course')
await f.evaluate(f=>f.requestSubmit())
if(!await f.locator('.input-invalid').count())throw Error(id+'validation')
if(i===2&&w===390)await snap('brochure')
if(i)await p.keyboard.press('Escape')
}
if(w===320||w===1440){
for(const [j,sel] of ['#payment-options','section[id$=curriculum]'].entries()){
await p.locator(sel).evaluate(e=>e.scrollIntoView({behavior:'instant'}))
await p.waitForTimeout(350)
await snap('sec'+j)
}}
console.log(id,'pass')
await p.close()
})))
}finally{await browser.close()}})()

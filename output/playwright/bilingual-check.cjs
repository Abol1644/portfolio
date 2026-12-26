const { chromium } = require('playwright');
const path = require('path');
(async () => {
 const browser = await chromium.launch({headless:true});
 const ctx = await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:'output/playwright/bilingual-video',size:{width:1440,height:900}}});
 const page=await ctx.newPage(); const errors=[]; page.on('pageerror',e=>errors.push(e.message)); page.on('response',r=>{if(r.status()>=400) errors.push(`${r.status()} ${r.url()}`)});
 await page.goto('http://127.0.0.1:3300/portfolio/',{waitUntil:'networkidle'}); await page.waitForTimeout(4500);
 await page.screenshot({path:'output/playwright/bilingual-en-home.png'});
 async function switchTime(){ return page.evaluate(async()=>{const b=document.querySelector('.language-switch');const before=document.documentElement.lang; const start=performance.now(); b.click(); return await new Promise(resolve=>{const check=()=>document.documentElement.lang!==before?resolve(performance.now()-start):setTimeout(check,1);check()})}); }
 const normal=await switchTime(); await page.waitForTimeout(500); await page.screenshot({path:'output/playwright/bilingual-fa-home.png'});
 await page.locator('#technology-core').scrollIntoViewIfNeeded(); await page.waitForTimeout(1000); await page.screenshot({path:'output/playwright/bilingual-fa-technology.png'});
 await page.locator('#experience').scrollIntoViewIfNeeded(); await page.waitForTimeout(1000); await page.screenshot({path:'output/playwright/bilingual-fa-experience.png'});
 await page.goto('http://127.0.0.1:3300/portfolio/projects/orbit-store/'); await page.waitForTimeout(1200); const topic=page.getByRole('button',{name:'هویت بصری'}); await topic.click(); await page.waitForTimeout(350); const before=await page.locator('[aria-pressed=true]').first().innerText(); const workspace=await switchTime(); const after=await page.locator('[aria-pressed=true]').first().innerText(); await page.waitForTimeout(300); await switchTime(); await page.waitForTimeout(300); await page.screenshot({path:'output/playwright/bilingual-fa-workspace.png'});
 const cdp=await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate',{rate:4}); const throttled=await switchTime(); await cdp.send('Emulation.setCPUThrottlingRate',{rate:1}); await switchTime();
 const routes=[]; for(const slug of ['orbit-store','tisheh-manager','codex-cos-team','motion-agency']) {const response=await page.goto('http://127.0.0.1:3300/portfolio/projects/'+slug+'/');await page.waitForTimeout(300); routes.push({slug,status:response.status(),lang:await page.locator('html').getAttribute('lang'),heading:await page.locator('h1').innerText()})}
 await page.reload(); await page.waitForTimeout(350); const persistence=await page.locator('html').getAttribute('lang');
 await page.setViewportSize({width:390,height:844}); await page.goto('http://127.0.0.1:3300/portfolio/'); await page.waitForTimeout(1200); await page.screenshot({path:'output/playwright/bilingual-fa-mobile-home.png'}); const homeOverflow=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
 await page.goto('http://127.0.0.1:3300/portfolio/projects/tisheh-manager/'); await page.waitForTimeout(800); await page.screenshot({path:'output/playwright/bilingual-fa-mobile-workspace.png'}); const mobileOverflow=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
 console.log(JSON.stringify({normal,workspace,throttled,before,after,routes,persistence,homeOverflow,mobileOverflow,errors},null,2)); await ctx.close();await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});

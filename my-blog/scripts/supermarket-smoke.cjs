const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||undefined,args:['--use-angle=swiftshader']})
 const errors=[]
 const watch=p=>{p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(/Vue warn|THREE.WebGLProgram/.test(m.text()))errors.push(m.text())})}
 const base=process.env.BLOG_URL||'http://localhost:4192'
 const map=p=>p.locator('.market-map g').getAttribute('transform')
 const arrive=async p=>{await p.locator('.market-walking').waitFor({timeout:5000});await p.locator('.market-walking').waitFor({state:'hidden',timeout:90000});await p.waitForTimeout(800)}
 const catalog=async(p,dept,name)=>{await p.locator('.market-tabs').getByRole('button',{name:'看货架',exact:true}).click();await p.locator('.market-category-select').getByRole('button',{name:dept,exact:false}).click();return p.locator('.market-product-card').filter({has:p.getByRole('heading',{name,exact:true})})}
 try{
  const p=await b.newPage({viewport:{width:1440,height:1080}});watch(p)
  await p.addInitScript(()=>{HTMLMediaElement.prototype.play=function(){return Promise.resolve()}})
  await p.goto(base+'/kids/supermarket/');await p.locator('.market-canvas canvas').waitFor();await p.locator('.market-load').waitFor({state:'hidden'});await p.waitForTimeout(1200)
  await p.locator('.market-arena').screenshot({path:'/tmp/supermarket-entrance.png'})
  const start=await map(p);await p.keyboard.down('w');await p.waitForTimeout(600);await p.keyboard.up('w');assert.notEqual(await map(p),start);console.log('Walked')
  await p.getByRole('button',{name:'歇一会儿',exact:true}).click();const paused=await map(p);await p.keyboard.down('w');await p.waitForTimeout(300);await p.keyboard.up('w');assert.equal(await map(p),paused);await p.getByRole('button',{name:'继续逛超市',exact:true}).click()
  let chocolate=await catalog(p,'零食小街','巧克力');await chocolate.getByRole('button').click();assert.match(await p.locator('.market-cart-chip').innerText(),/0 件/);await arrive(p);console.log('Arrived')
  await chocolate.getByRole('button').click();await chocolate.getByRole('button').click();assert.match(await p.locator('.market-cart-chip').innerText(),/2 件.*4 枚/s)
  await p.locator('.market-arena').screenshot({path:'/tmp/supermarket-groceries.png'})
  await p.locator('.market-cart-chip').click();await p.getByRole('button',{name:'拿出一个巧克力',exact:true}).click();assert.match(await p.locator('.market-cart-chip').innerText(),/1 件.*2 枚/s)
  let milk=await catalog(p,'牛奶小冰屋','牛奶');await milk.getByRole('button').click();await arrive(p);console.log('Arrived');await milk.getByRole('button').click();assert.match(await p.locator('.market-cart-chip').innerText(),/2 件.*5 枚/s)
  await p.locator('.market-arena').screenshot({path:'/tmp/supermarket-dairy.png'})
  await p.locator('.market-cart-chip').click();await p.getByRole('button',{name:'推车去收银台',exact:false}).click();assert.equal(await p.locator('.market-register-panel').count(),0);await arrive(p);console.log('Arrived')
  await p.locator('.market-checkout-near').click();await p.getByRole('button',{name:'扫描下一件',exact:true}).click();assert.equal(await p.getByRole('button',{name:'扫描中……',exact:true}).isDisabled(),true);await p.waitForTimeout(850);assert.equal(await p.locator('.market-scanner-display strong').innerText(),'1 / 2')
  await p.getByRole('button',{name:'扫描下一件',exact:true}).click();await p.getByRole('button',{name:'交给收银员',exact:true}).waitFor();await p.getByRole('button',{name:'交给收银员',exact:true}).click();assert.match(await p.locator('.market-register-feedback').innerText(),/还差 5/)
  await p.locator('.market-coins button').last().click();await p.getByRole('button',{name:'交给收银员',exact:true}).click();assert.match(await p.locator('.market-change').innerText(),/付了 10 枚，找回 5 枚/);assert.equal(await p.locator('.receipt-total strong').innerText(),'5');assert.equal(await p.locator('.market-receipt li').count(),2)
  await p.locator('.market-arena').screenshot({path:'/tmp/supermarket-checkout.png'})
  await p.getByRole('button',{name:'还想继续逛',exact:false}).click();assert.match(await p.locator('.market-cart-chip').innerText(),/0 件/)
  await p.locator('.market-tabs').getByRole('button',{name:'逛超市',exact:true}).click();await p.getByRole('button',{name:'帮朋友采购',exact:true}).click();assert.equal(await p.locator('.market-mission-list li').count(),5)
  await p.locator('.market-page-header a').click();await p.locator('.park-card-supermarket').waitFor();assert.equal(await p.locator('.park-world-card').count(),10);assert.equal(await p.locator('.market-canvas canvas').count(),0)
  console.log('PASS desktop: walk/pause, physical aisle guidance, groceries and quantity, distant dairy, checkout scanning, insufficient payment, change, receipt, reset, home route')
  await p.close()
  const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});const m=await ctx.newPage();watch(m);await m.goto(base+'/kids/supermarket/');await m.locator('.market-canvas canvas').waitFor();await m.locator('.market-load').waitFor({state:'hidden'});assert.ok(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await m.locator('.market-arena').scrollIntoViewIfNeeded();const before=await map(m),button=await m.getByRole('button',{name:'推车前进',exact:true}).boundingBox(),cdp=await ctx.newCDPSession(m);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:button.x+button.width/2,y:button.y+button.height/2}]});await m.waitForTimeout(700);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await m.waitForTimeout(150);assert.notEqual(await map(m),before);const released=await map(m);await m.waitForTimeout(250);assert.equal(await map(m),released)
  await m.getByRole('button',{name:'全屏逛超市',exact:false}).tap();await m.locator('.market-hud').getByRole('button',{name:'看货架',exact:true}).tap();await m.locator('.market-drawer').waitFor();await m.locator('.market-category-select').getByRole('button',{name:'零食小街',exact:false}).tap();await m.locator('.market-product-card').filter({has:m.getByRole('heading',{name:'巧克力',exact:true})}).getByRole('button').tap();await m.locator('.market-drawer').waitFor({state:'hidden'});await arrive(m);await m.locator('.market-near-product button').tap();assert.match(await m.locator('.market-cart-chip').innerText(),/1 件/)
  await m.locator('.market-arena').screenshot({path:'/tmp/supermarket-mobile.png'});await m.getByRole('button',{name:'退出全屏',exact:false}).tap();await m.setViewportSize({width:320,height:740});assert.ok(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await ctx.close();assert.deepEqual(errors,[]);console.log('PASS mobile: touch hold/release, expanded catalog drawer, physical guidance and picking, 390/320px no overflow; no Vue or runtime errors')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})

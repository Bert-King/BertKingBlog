const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||undefined})
 const base=process.env.BLOG_URL||'http://localhost:4192'
 try{
  const p=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error'&&/Vue warn|ReferenceError|TypeError/.test(m.text()))errors.push(m.text())})
  await p.addInitScript(()=>{window.playedClips=[];window.Audio=class{constructor(){this.currentTime=0}pause(){}play(){playedClips.push(this.src);return Promise.resolve()}}})
  await p.goto(base+'/kids/');assert.equal(await p.locator('.park-world-card').count(),10)
  await p.getByRole('button',{name:'小生活',exact:true}).click();assert.equal(await p.locator('.park-world-card').count(),3)
  await p.getByRole('button',{name:'种花花',exact:true}).click();assert.equal(await p.locator('.park-world-card').count(),1)
  await p.getByRole('button',{name:'全部乐园',exact:true}).click()
  await p.locator('.park-card-bakery').click();await p.getByRole('heading',{name:'小熊点心铺',exact:true}).waitFor()
  const names={草莓:'strawberry',蓝莓:'blueberry',香蕉:'banana'}
  for(let round=0;round<5;round++){
   const fruit=await p.locator('.snack-order-fruit-name').innerText(),count=Number(await p.locator('.snack-order-count').innerText())
   assert.ok(count>=1&&count<=3)
   if(round===0){
    await p.getByRole('button',{name:'做好啦，送给朋友',exact:false}).click();assert.match(await p.locator('.little-workshop-feedback').innerText(),/还想要/)
    const wrong=Object.keys(names).find(x=>x!==fruit)
    await p.getByRole('button',{name:'放一颗'+wrong,exact:true}).click();await p.getByRole('button',{name:'做好啦，送给朋友',exact:false}).click()
    assert.match(await p.locator('.little-workshop-feedback').innerText(),/这次只要/)
    await p.getByRole('button',{name:'拿掉'+wrong,exact:true}).click()
    await p.getByRole('button',{name:'放一颗'+fruit,exact:true}).dragTo(p.locator('.snack-cake'))
    assert.equal(await p.locator('.snack-topping').count(),1)
   }
   for(let i=await p.locator('.snack-topping').count();i<count;i++)await p.getByRole('button',{name:'放一颗'+fruit,exact:true}).click()
   if(round===0){await p.getByRole('button',{name:'放一颗'+fruit,exact:true}).click();await p.getByRole('button',{name:'做好啦，送给朋友',exact:false}).click();assert.match(await p.locator('.little-workshop-feedback').innerText(),/多放了/);await p.getByRole('button',{name:'拿掉'+fruit,exact:true}).last().click()}
   await p.getByRole('button',{name:'做好啦，送给朋友',exact:false}).click()
   if(round<4)await p.getByRole('button',{name:'下一位小客人',exact:false}).click()
  }
  await p.getByRole('heading',{name:'小小点心师，做得真棒！'}).waitFor()
  assert.equal(await p.locator('.firework-burst').count(),6)
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('bertking-little-worlds-stickers-v1')).bakery),1)
  assert.equal(await p.evaluate(()=>playedClips.length),1)
  await p.screenshot({path:'/tmp/little-bakery-complete.png',fullPage:true})
  await p.locator('.brand').click();await p.locator('.park-card-post').click()
  const visited=new Set()
  for(let round=0;round<5;round++){
   const target=await p.locator('.post-request h2').innerText();visited.add(target)
   if(round===0){const buttons=p.locator('.post-house');for(let i=0;i<3;i++){if((await buttons.nth(i).getAttribute('aria-label')).includes(target))continue;await buttons.nth(i).click();break}assert.match(await p.locator('.little-workshop-feedback').innerText(),/标记不一样/);await p.locator('.post-parcel').dragTo(p.getByRole('button',{name:'送到'+target,exact:true}))}
   else await p.getByRole('button',{name:'送到'+target,exact:true}).click()
   await p.locator('.house-open').waitFor({timeout:5000})
   if(round<4){await p.getByRole('button',{name:'接下一份包裹',exact:false}).click();if(round===1)await p.getByLabel('配对方式').selectOption('color')}
  }
  assert.equal(visited.size,3)
  await p.getByRole('heading',{name:'森林小邮差，谢谢你！'}).waitFor()
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('bertking-little-worlds-stickers-v1')).post),1)
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('bertking-little-worlds-stickers-v1')).bakery),1)
  assert.equal(await p.evaluate(()=>playedClips.length),2)
  await p.screenshot({path:'/tmp/little-post-complete.png',fullPage:true})
  await p.locator('.little-sound-toggle').click();await p.locator('.brand').click();await p.locator('.park-card-garden').click()
  assert.equal(await p.locator('.little-sound-toggle').getAttribute('aria-pressed'),'false')
  await p.getByRole('button',{name:'给选中的花盆浇水',exact:true}).click();assert.match(await p.locator('.little-workshop-feedback').innerText(),/先给.*种子/)
  await p.getByRole('button',{name:'种下向日葵',exact:true}).click();await p.getByRole('button',{name:'晒晒太阳',exact:true}).click();assert.equal(await p.locator('.pot-bloomed').count(),0)
  await p.getByRole('button',{name:'换一颗种子',exact:true}).click();assert.equal(await p.locator('.garden-flower-art').count(),0)
  const seeds=['向日葵','郁金香','小雏菊']
  for(let i=0;i<3;i++){
   await p.getByRole('button',{name:'选择第'+(i+1)+'个花盆',exact:true}).click()
   if(i===2)await p.getByRole('button',{name:'种下'+seeds[i],exact:true}).dragTo(p.getByRole('button',{name:'选择第3个花盆',exact:true}))
   else await p.getByRole('button',{name:'种下'+seeds[i],exact:true}).click()
   if(i===0)await p.getByRole('button',{name:'花朵颜色：薰衣草紫',exact:true}).click()
   await p.getByRole('button',{name:'给选中的花盆浇水',exact:true}).click();await p.getByRole('button',{name:'给选中的花盆浇水',exact:true}).click()
   await p.getByRole('button',{name:'给选中的花盆浇水',exact:true}).click();assert.match(await p.locator('.little-workshop-feedback').innerText(),/水已经够/)
   await p.getByRole('button',{name:'晒晒太阳',exact:true}).click();assert.equal(await p.locator('.pot-bloomed').count(),i+1)
   if(i===0){await p.getByRole('button',{name:'晒晒太阳',exact:true}).click();assert.equal(await p.locator('.pot-bloomed').count(),1)}
  }
  await p.getByRole('heading',{name:'你的小花园开花啦！'}).waitFor()
  assert.equal(await p.evaluate(()=>playedClips.length),2)
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('bertking-little-worlds-stickers-v1'))),{bakery:1,post:1,garden:1})
  assert.equal(await p.evaluate(()=>localStorage.getItem('bertking-kids-flowers-v1')),null)
  await p.waitForTimeout(700);await p.screenshot({path:'/tmp/little-garden-complete.png',fullPage:true})
  await p.setViewportSize({width:390,height:844});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.screenshot({path:'/tmp/little-garden-complete-mobile.png',fullPage:true})
  await p.getByRole('button',{name:'再玩一回',exact:false}).click();assert.equal(await p.locator('.pot-bloomed').count(),0)
  await p.reload();assert.equal(await p.locator('.little-world-intro>span').innerText(),'✧ 我的纪念贴纸 1')
  for(const game of ['bakery','post','garden']){await p.goto(base+'/kids/'+game+'/');assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
  await p.getByRole('button',{name:'Switch to English'}).click();await p.getByRole('heading',{name:'Bunny’s Little Garden',exact:true}).waitFor()
  await p.getByRole('button',{name:'Plant Sunflower',exact:true}).click();await p.getByRole('button',{name:'Water the selected pot',exact:true}).click()
  await p.locator('.brand').click();assert.equal(await p.locator('.park-lobby').count(),1)
  assert.deepEqual(errors,[])
  console.log('PASS: ten home entries; bakery count/type correction, topping removal, real drag-drop, five guests; parcel shape/color matching, wrong-door retry, real delivery/drop and all three homes; garden seed/drop/water/sun/replant/colors and three blooms; one sticker per session, persistence and no duplicate rewards; single celebration voice, mute, mobile/English and route cleanup. No publication actions.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})

const{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||undefined,args:['--use-angle=swiftshader']})
 const errors=[]
 try{
  const p=await b.newPage({viewport:{width:1280,height:1000}});p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(/Vue warn|THREE.WebGLProgram/.test(m.text()))errors.push(m.text())})
  await p.goto((process.env.BLOG_URL||'http://localhost:4192')+'/kids/supermarket/');await p.locator('.market-canvas canvas').waitFor();await p.locator('.market-load').waitFor({state:'hidden'})
  await p.getByRole('button',{name:'看货架',exact:true}).click();await p.locator('.market-category-select').getByRole('button',{name:'零食小街',exact:false}).click();await p.locator('.market-product-card').filter({has:p.getByRole('heading',{name:'巧克力',exact:true})}).getByRole('button').click();await p.locator('.market-walking').waitFor();await p.locator('.market-walking').waitFor({state:'hidden',timeout:90000});await p.waitForTimeout(1500)
  const r=await p.locator('.market-canvas').boundingBox()
  const hint=p.locator('.market-hand-hint')
  async function seek(kind,id,coords){
   for(const [x,y] of coords){const point={x:r.x+r.width*x,y:r.y+r.height*y};await p.mouse.move(point.x,point.y);const match=await hint.evaluateAll((els,arg)=>els.some(el=>el.dataset.action===arg.kind&&(!arg.id||el.dataset.product===arg.id)),{kind,id});if(match)return point}
   await p.locator('.market-arena').screenshot({path:'/tmp/market-hands-search-failure.png'});throw new Error('Could not point at '+kind+' '+id)
  }
  const shelf=[];for(const x of [.5,.49,.51,.46,.54])for(const y of [.36,.38,.4,.42,.44,.46,.48,.3,.27])shelf.push([x,y])
  const cart=[];for(let y=.48;y<=.64;y+=.008)for(let x=.43;x<=.55;x+=.008)cart.push([x,y])
  let point=await seek('take','chocolate',shelf);assert.match(await p.locator('.market-canvas canvas').evaluate(el=>el.style.cursor),/svg/);await p.locator('.market-arena').screenshot({path:'/tmp/market-hand-take.png'});await p.mouse.click(point.x,point.y);await p.waitForTimeout(2200);assert.match(await p.locator('.market-cart-chip').innerText(),/1 件.*2 枚/s);console.log('PASS shelf hand click adds the actual pointed grocery')
  point=await seek('return','chocolate',cart);await p.locator('.market-arena').screenshot({path:'/tmp/market-hand-return.png'});await p.mouse.click(point.x,point.y);await p.waitForTimeout(1800);assert.match(await p.locator('.market-cart-chip').innerText(),/0 件.*0 枚/s);console.log('PASS hand click on the cart grocery returns one and updates price')
  point=await seek('take','chocolate',shelf);await p.mouse.click(point.x,point.y);await p.waitForTimeout(1800);const item=await seek('return','chocolate',cart);await p.mouse.down();await p.mouse.move(r.x+r.width*.75,r.y+r.height*.72,{steps:7});assert.equal(await hint.getAttribute('data-action'),'drag-return');await p.mouse.up();await p.waitForTimeout(1800);assert.match(await p.locator('.market-cart-chip').innerText(),/0 件/);console.log('PASS dragging the grocery outside the trolley returns it')
  point=await seek('take','chocolate',shelf);await p.mouse.down();await p.mouse.move(item.x,item.y,{steps:7});assert.equal(await hint.getAttribute('data-action'),'drag-take');await p.mouse.up();await p.waitForTimeout(1800);assert.match(await p.locator('.market-cart-chip').innerText(),/1 件/);console.log('PASS dragging from shelf into the trolley adds it')
  point=await seek('take','chocolate',shelf);await p.mouse.down();await p.mouse.move(r.x+r.width*.8,r.y+r.height*.7,{steps:7});await p.mouse.up();assert.match(await p.locator('.market-cart-chip').innerText(),/1 件/);console.log('PASS dropping on the floor does not add a grocery')
  // Moving over an opaque shelf face must not reach groceries behind it.
  await p.mouse.move(r.x+r.width*.63,r.y+r.height*.46);assert.notEqual(await hint.evaluateAll(els=>els[0]?.dataset.action),'take');assert.deepEqual(errors,[]);console.log('PASS shelf occlusion and no runtime/Vue errors')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})

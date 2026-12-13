import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE)
const browser = await chromium.launch({headless:true})
try {
  const page = await browser.newPage({viewport:{width:1440,height:1000}})
  page.on('pageerror', error => console.log('Browser error:', error.message))
  const responses = []
  page.on('response', response => {
    if (response.url().includes('/tina-island/article-')) responses.push({url:response.url(),status:response.status()})
  })
  await page.goto('http://localhost:4321/admin/index.html#/~/posts/blog/blog-construction', {waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('input')).some(input=>input.value==='博客建设中'), undefined, {timeout:90000})
  const field = page.locator('input[value="博客建设中"]')
  await field.fill('CMS 验收：临时标题')
  const iframe = page.frameLocator('iframe').first()
  await iframe.getByRole('heading',{name:'CMS 验收：临时标题',exact:true}).waitFor({timeout:30000})
  const textareas = await page.locator('textarea:visible').all()
  let bodyField
  for(const field of textareas) if((await field.inputValue()).includes('## TODO')) bodyField=field
  assert(bodyField,'Markdown textarea missing')
  const original = await bodyField.inputValue()
  await bodyField.fill(original+'\n\n## CMS 预览测试\n\n![|300](https://example.com/test.png)\n\n||测试剧透||')
  await iframe.getByRole('heading',{name:'CMS 预览测试',exact:true}).waitFor({timeout:30000})
  await iframe.locator('img[width="300"][src="https://example.com/test.png"]').waitFor({timeout:15000})
  assert(responses.some(x=>x.status===200&&x.url.includes('article-title')))
  assert(responses.some(x=>x.status===200&&x.url.includes('article-body')))
  await page.screenshot({path:'tina-editor.png'})
  console.log('Real Chromium form, unsaved title/body and image-width preview passed.')
} finally { await browser.close() }

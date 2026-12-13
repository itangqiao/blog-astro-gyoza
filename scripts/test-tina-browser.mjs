import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE)
const browser = await chromium.launch({headless:true})
const page = await browser.newPage({viewport:{width:1440,height:1000}})
try {
  page.on('pageerror', error => console.log('Browser error:', error.message))
  const responses = []
  page.on('console', message => { if (message.type()==='error' || message.type()==='warning') console.log('Browser console:', message.type(), message.text().slice(0,1500)) })
  page.on('requestfailed', request => console.log('Request failed:', request.url().split('?')[0], request.failure()?.errorText))
  page.on('framenavigated', frame => console.log('Frame navigated:', frame.url()))
  const article = await page.request.get('http://localhost:4321/posts/blog/blog-construction')
  assert.equal(article.status(),200,'Real article HTTP status')
  const html = await article.text()
  console.log('Article contains island markers:', html.includes('data-tina-island'), 'article-body:', html.includes('article-body'), 'article-title:', html.includes('article-title'))
  assert(html.includes('data-tina-island') && html.includes('article-body') && html.includes('article-title'), 'Article missing TinaIsland markers')
  page.on('response', response => {
    const url=response.url()
    if (url.includes('/tina-island/article-')) responses.push({url,status:response.status()})
    if (url.includes('localhost:4321') || url.includes('localhost:4001')) console.log('HTTP:',response.status(),response.request().method(),url.split('?')[0])
  })
  const admin = await page.goto('http://localhost:4321/admin/index.html#/~/posts/blog/blog-construction', {waitUntil:'domcontentloaded'})
  assert.equal(admin?.status(),200,'CMS HTTP status')
  console.log('Admin URL:',page.url())
  await page.getByRole('button', { name: 'Enter Edit Mode', exact: true }).click({timeout:30000})
  console.log('Entered local edit mode through the real UI')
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
  // The existing rehype plugin adds a link with aria-label="Heading Anchor".
  // Match the H2 text without dropping the semantic or visibility assertion.
  const liveHeading = iframe.locator('h2').filter({hasText:'CMS 预览测试'})
  await liveHeading.waitFor({timeout:30000})
  assert.equal((await liveHeading.textContent()).trim(), 'CMS 预览测试')
  await liveHeading.locator('a.heading-anchor').waitFor({state:'attached'})
  await iframe.locator('img[width="300"][src="https://example.com/test.png"]').waitFor({timeout:15000})
  await iframe.locator('.spoiler').filter({hasText:'测试剧透'}).waitFor({timeout:15000})
  await liveHeading.scrollIntoViewIfNeeded()
  assert(responses.some(x=>x.status===200&&x.url.includes('article-title')))
  assert(responses.some(x=>x.status===200&&x.url.includes('article-body')))
  await page.screenshot({path:'tina-editor.png'})
  console.log('Real Chromium form, unsaved title/body, heading anchor, image-width and spoiler preview passed.')
} catch (error) {
  console.log('Failed admin URL:',page.url())
  console.log('Frames:',page.frames().map(frame=>frame.url()))
  console.log('Admin visible text:',(await page.locator('body').innerText({timeout:5000}).catch(()=>'' )).slice(0,4000))
  console.log('Admin input values:',await page.locator('input').evaluateAll(elements=>elements.map(el=>({type:el.type,value:el.value,placeholder:el.placeholder})).filter(el=>el.type!=='password')).catch(()=>[]))
  await page.screenshot({path:'tina-editor-failed.png'}).catch(()=>{})
  throw error
} finally { await browser.close() }

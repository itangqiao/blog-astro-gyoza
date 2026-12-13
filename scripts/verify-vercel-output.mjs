import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const root = '.vercel/output'
const staticDir = join(root, 'static')
const files = readdirSync(staticDir, { recursive: true }).map(String)
for (const path of ['index.html', 'admin/index.html', 'admin/bridge.js', 'pagefind/pagefind.js', 'rss.xml', 'robots.txt', 'sitemap-index.xml', '404.html']) {
  assert(existsSync(join(staticDir, path)), `Missing static output: ${path}`)
}
for (const route of ['archives', 'tags', 'about', 'friends', 'knowledges', 'moments', 'tinacms-demo']) {
  assert(files.includes(`${route}.html`) || files.includes(`${route}/index.html`), `Missing static route: ${route}`)
}
for (const group of ['posts', 'categories', 'tags']) {
  assert(files.some(path => path.startsWith(`${group}/`) && path.endsWith('.html')), `No prerendered ${group} routes`)
}
// Every published article advertised in RSS must have its original static route.
const rss = readFileSync(join(staticDir, 'rss.xml'), 'utf8')
const links = [...rss.matchAll(/<link>([^<]+)<\/link>/g)].map(match => match[1].replaceAll('&amp;', '&'))
const posts = links.map(link => new URL(link).pathname).filter(path => path.startsWith('/posts/'))
assert(posts.length > 0, 'RSS contains no published posts')
for (const path of posts) {
  const relative = decodeURIComponent(path).replace(/^\//, '').replace(/\/$/, '')
  const file = [join(staticDir, relative, 'index.html'), join(staticDir, relative + '.html')].find(existsSync)
  assert(file, 'Missing published post: ' + path)
  const html = readFileSync(file, 'utf8')
  assert(html.includes('data-tina-island') && html.includes('/tina-island/article-body') && html.includes('/tina-island/article-title'), 'Missing CMS bindings: ' + path)
}
const config = JSON.parse(readFileSync(join(root, 'config.json'), 'utf8'))
assert(config.version === 3, 'Vercel Build Output API v3 expected')
assert(existsSync(join(root, 'functions')), 'Missing dynamic function output')
const functions = readdirSync(join(root, 'functions'), { recursive: true }).map(String)
const manifests = functions.filter(path => path.endsWith('.vc-config.json'))
assert(manifests.length > 0, 'Missing Vercel function manifest')
assert(manifests.some(path => JSON.parse(readFileSync(join(root, 'functions', path), 'utf8')).maxDuration === 60), 'Vercel preview function must have a 60-second timeout')
assert(JSON.stringify(config.routes ?? []).includes('tina-island') || functions.some(path => path.includes('tina-island')), 'TinaIsland route not in Vercel output')
console.log(`Verified ${posts.length} RSS article routes, static HTML, CMS entry, Pagefind, and TinaIsland function output`)

import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const root = '.vercel/output'
const staticDir = join(root, 'static')
const files = readdirSync(staticDir, { recursive: true }).map(String)
for (const path of ['index.html', 'admin/index.html', 'pagefind/pagefind.js', 'rss.xml', 'robots.txt']) {
  assert(existsSync(join(staticDir, path)), `Missing static output: ${path}`)
}
for (const route of ['archives', 'tags', 'about', 'friends', 'moments']) {
  assert(files.includes(`${route}.html`) || files.includes(`${route}/index.html`), `Missing static route: ${route}`)
}
assert(files.some(path => path.startsWith('posts/') && path.endsWith('.html')), 'No prerendered blog posts')
const config = JSON.parse(readFileSync(join(root, 'config.json'), 'utf8'))
assert(config.version === 3, 'Vercel Build Output API v3 expected')
assert(existsSync(join(root, 'functions')), 'Missing dynamic function output')
const functions = readdirSync(join(root, 'functions'), { recursive: true }).map(String)
assert(functions.some(path => path.endsWith('.vc-config.json')), 'Missing Vercel function manifest')
console.log('Verified static HTML, CMS entry, Pagefind, RSS, and Vercel function output')

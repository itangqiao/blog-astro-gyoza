import assert from 'node:assert/strict'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const root = 'src/content/posts'
const files = readdirSync(root, { recursive: true }).filter(path => path.endsWith('.md'))
assert(files.length >= 11)
const fields = 'title date lastMod summary cover category tags comments draft sticky body categories description abbrlink poster { topic headline caption color }'
async function query(query, variables) {
  const response = await fetch('http://localhost:4001/graphql', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ query, variables }),
  })
  assert(response.ok, 'GraphQL HTTP ' + response.status)
  const result = await response.json()
  assert(!result.errors?.length, JSON.stringify(result.errors))
  return result.data
}
const load = path => query('query($path:String!){article(relativePath:$path){'+ fields +'}}', {path}).then(data=>data.article)
const bodyOf = text => text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
for (const path of files) {
  const file = join(root, path)
  const original = readFileSync(file, 'utf8')
  const data = await load(path)
  try {
    assert(data.title && data.date, 'Missing title/date: ' + path)
    assert.equal(data.body.trim(), bodyOf(original).trim(), 'Markdown query changed: ' + path)
    const params = Object.fromEntries(Object.entries(data).filter(([,value])=>value!==null))
    params.title = data.title + ' [isolated CMS test]'
    await query('mutation($path:String!,$params:ArticleMutation!){updateArticle(relativePath:$path,params:$params){title}}', {path,params})
    const saved = readFileSync(file, 'utf8')
    assert.equal(bodyOf(saved).trim(), bodyOf(original).trim(), 'Markdown body changed on save: ' + path)
    const after = await load(path)
    assert.equal(after.title, params.title)
    for (const key of Object.keys(data).filter(k=>k!=='title'&&k!=='body')) {
      assert.deepEqual(after[key], data[key], 'Metadata changed on save: ' + path + ' / ' + key)
    }
    console.log('Roundtrip passed:', path)
  } finally {
    // Restore the live Tina database too: --noWatch does not reindex disk writes.
    try {
      const params = Object.fromEntries(Object.entries(data).filter(([,value])=>value!==null))
      await query('mutation($path:String!,$params:ArticleMutation!){updateArticle(relativePath:$path,params:$params){title}}', {path,params})
      const restored = await load(path)
      assert.deepEqual(restored, data, 'Tina local index was not restored: ' + path)
    } finally {
      writeFileSync(file, original)
    }
  }
}
console.log('Verified query and isolated save for', files.length, 'articles')

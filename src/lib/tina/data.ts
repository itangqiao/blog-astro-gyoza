// @ts-nocheck (generated types/client appear after your first tinacms dev run)
import { requestWithMetadata } from '@tinacms/astro/data'
import client from '../../../tina/__generated__/client'

export const getPost = (slug: string) =>
  requestWithMetadata(client.queries.post({ relativePath: slug + '.md' }), {
    priority: 'primary',
  })

import { getCollection } from 'astro:content'
import { isKnownPostPath, relativePostPath } from './file-path'

export async function getArticle(relativePath: string) {
  if (!isKnownPostPath(relativePath)) throw new Error('Unknown article')
  const started = performance.now()
  console.info('[tina-preview] loading published collection')
  const entries = await getCollection('posts')
  console.info('[tina-preview] collection loaded', Math.round(performance.now() - started), 'ms')
  const entry = entries.find(p => relativePostPath(p.id, p.slug) === relativePath)
  if (!entry || entry.data.draft) throw new Error('Article is not published')
  const queryStarted = performance.now()
  console.info('[tina-preview] querying Tina content')
  const result = await client.queries.article({ relativePath })
  console.info('[tina-preview] content loaded', Math.round(performance.now() - queryStarted), 'ms')
  if (!result.data?.article || result.data.article.draft) throw new Error('Article is not published')
  return requestWithMetadata(Promise.resolve(result), { priority: 'primary' })
}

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
  const entries = await getCollection('posts')
  const entry = entries.find(p => relativePostPath(p.id, p.slug) === relativePath)
  if (!entry || entry.data.draft) throw new Error('Article is not published')
  const result = await client.queries.article({ relativePath })
  if (!result.data?.article || result.data.article.draft) throw new Error('Article is not published')
  return requestWithMetadata(Promise.resolve(result), { priority: 'primary' })
}

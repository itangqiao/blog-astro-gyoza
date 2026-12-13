// @ts-nocheck (generated types/client appear after your first tinacms dev run)
import type { IslandRegistry } from '@tinacms/astro/experimental'
import type { QueryResult } from '@tinacms/astro/data'
import type { PostQuery } from '../../../tina/__generated__/types'
import PostBody from '../../components/tina/PostBody.astro'
import { getPost, getArticle } from './data'
import type { ArticleQuery } from '../../../tina/__generated__/types'
import ArticleTitle from '../../components/tina/ArticleTitle.astro'
import ArticleBody from '../../components/tina/ArticleBody.astro'

export const islands: IslandRegistry = {
  'article-title': {
    fetch: (_request, params) => getArticle(params.get('path') ?? ''),
    component: ArticleTitle,
    wrapper: { tag: 'div' },
    propsFromData: (data) => ({ data: (data as QueryResult<ArticleQuery>).data?.article }),
  },
  'article-body': {
    fetch: (_request, params) => getArticle(params.get('path') ?? ''),
    component: ArticleBody,
    wrapper: { tag: 'div' },
    propsFromData: (data) => ({ data: (data as QueryResult<ArticleQuery>).data?.article }),
  },
  post: {
    fetch: (_request, params) => getPost('hello-world'),
    component: PostBody,
    wrapper: { tag: 'article' },
    propsFromData: (data) => ({
      data: (data as QueryResult<PostQuery>).data?.post,
    }),
  },
}

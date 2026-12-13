import type { APIRoute } from 'astro'
import { experimental_createIslandRoute } from '@tinacms/astro/experimental'
import { islands } from '../../lib/tina/islands'

export const prerender = false
const handleIsland = experimental_createIslandRoute(islands)
export const ALL: APIRoute = async (context) => {
  const start = performance.now()
  const name = context.params.name
  if (name !== 'article-title' && name !== 'article-body') return handleIsland(context)
  console.info('[tina-preview] request started', name)
  try {
    const response = await handleIsland(context)
    console.info('[tina-preview] request completed', name, response.status, Math.round(performance.now() - start), 'ms')
    return response
  } finally {
    console.info('[tina-preview] request finished', name, Math.round(performance.now() - start), 'ms')
  }
}

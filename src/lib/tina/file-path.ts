import { postSlug } from './post-path'

// Keep the original spelling, case and directory of each Markdown file.
const paths = Object.keys(import.meta.glob('../../content/posts/**/*.md')).map(path =>
  path.replace('../../content/posts/', '')
)
export function relativePostPath(id: string, slug: string) {
  const exact = paths.find(path => path === id)
  if (exact) return exact
  const matches = paths.filter(path => postSlug(path) === slug)
  if (matches.length !== 1) throw new Error('Cannot map post to its Markdown file: ' + slug)
  return matches[0]
}
export function isKnownPostPath(path: string) { return paths.includes(path) }

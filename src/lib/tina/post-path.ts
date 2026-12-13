export function postSlug(relativePath: string) {
  return relativePath.replace(/\.md$/i, '').split('/').map(part =>
    part.trim().toLowerCase().replace(/\s+/g, '-')
  ).join('/')
}
export function postRoute(relativePath: string) {
  return '/posts/' + postSlug(relativePath).split('/').map(encodeURIComponent).join('/')
}

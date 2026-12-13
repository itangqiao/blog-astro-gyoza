import { createMarkdownProcessor } from '@astrojs/markdown-remark'
import { visit } from 'unist-util-visit'
import { markdownOptions } from '../markdown-options.js'

// Unsaved CMS input is untrusted. Render the existing theme's Markdown
// extensions, but escape arbitrary HTML before it enters the HAST pipeline.
function escapeRawHtml() {
  return (tree: any) => {
    visit(tree, 'html', (node: any) => { node.type = 'text' })
  }
}
function securePreview() {
  return (tree: any) => {
    visit(tree, 'element', (node: any) => {
      const props = node.properties ?? {}
      for (const key of Object.keys(props)) {
        if (/^on/i.test(key) || ['srcDoc', 'srcdoc'].includes(key)) delete props[key]
        if (['href', 'src', 'xLinkHref', 'action', 'formAction'].includes(key)) {
          const value = String(props[key]).replace(/[\x00-\x20]/g, '')
          if (/^(?:javascript|vbscript|data):/i.test(value)) delete props[key]
        }
      }
      if (node.tagName === 'iframe') {
        try {
          const url = new URL(String(props.src), 'https://itangqiao.top')
          if (url.protocol !== 'https:' || !['www.youtube.com', 'player.bilibili.com', 'codepen.io'].includes(url.hostname)) {
            node.tagName = 'span'
            node.properties = {}
          }
        } catch { node.tagName = 'span'; node.properties = {} }
      }
    })
  }
}
let processor: ReturnType<typeof createMarkdownProcessor> | undefined
export async function renderPreviewMarkdown(source: string) {
  const started = performance.now()
  console.info('[tina-preview] rendering Markdown')
  processor ??= createMarkdownProcessor({
    ...markdownOptions,
    remarkPlugins: [escapeRawHtml, ...markdownOptions.remarkPlugins.filter(plugin => plugin.name !== 'remarkReadingTime')],
    rehypePlugins: [...markdownOptions.rehypePlugins, securePreview],
  } as Parameters<typeof createMarkdownProcessor>[0])
  const renderer = await processor
  console.info('[tina-preview] processor ready', Math.round(performance.now() - started), 'ms')
  const result = await renderer.render(source)
  console.info('[tina-preview] Markdown rendered', Math.round(performance.now() - started), 'ms')
  return result.code
}

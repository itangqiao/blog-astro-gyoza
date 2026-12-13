import { defineConfig } from 'tinacms'
import { postRoute } from '../src/lib/tina/post-path'

// Your hosting provider likely exposes this as an environment variable
const branch =
  process.env.GITHUB_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || process.env.HEAD || 'main'

export default defineConfig({
  branch,
  // Get this from tina.io
  clientId: process.env.NEXT_PUBLIC_TINA_CLIENT_ID,
  // Get this from tina.io
  token: process.env.TINA_TOKEN,
  build: {
    outputFolder: 'admin',
    publicFolder: 'public',
  },
  // Uncomment to allow cross-origin requests from non-localhost origins
  // during local development (e.g. GitHub Codespaces, Gitpod, Docker).
  // Use 'private' to allow all private-network IPs (WSL2, Docker, etc.)
  // server: {
  //   allowedOrigins: ['https://your-codespace.github.dev'],
  // },
  media: {
    tina: {
      mediaRoot: '',
      publicFolder: 'public',
    },
  },
  // See docs on content modeling for more info on how to setup new content models: https://tina.io/docs/r/content-modelling-collections/
  schema: {
    collections: [
      {
        name: 'article',
        label: '博客文章',
        path: 'src/content/posts',
        format: 'md',
        fields: [
          { name: 'title', label: '标题', type: 'string', isTitle: true, required: true },
          { name: 'date', label: '发布时间', type: 'datetime', required: true },
          { name: 'lastMod', label: '最后修改时间', type: 'datetime' },
          { name: 'summary', label: '摘要', type: 'string', ui: { component: 'textarea' } },
          { name: 'cover', label: '封面', type: 'string' },
          { name: 'category', label: '分类', type: 'string' },
          { name: 'tags', label: '标签', type: 'string', list: true },
          { name: 'comments', label: '启用评论', type: 'boolean' },
          { name: 'draft', label: '草稿', type: 'boolean' },
          { name: 'sticky', label: '置顶权重', type: 'number' },
          { name: 'body', label: '正文 · Markdown 源码', type: 'string', isBody: true, ui: { component: 'textarea' } },
          { name: 'categories', label: '旧分类（兼容字段）', type: 'string', list: true },
          { name: 'description', label: '旧描述（兼容字段）', type: 'string' },
          { name: 'abbrlink', label: '旧链接 ID（兼容字段）', type: 'string' },
          { name: 'poster', label: '旧封面配置（兼容字段）', type: 'object', fields: [
            { name: 'topic', label: '主题', type: 'string' },
            { name: 'headline', label: '标题', type: 'string' },
            { name: 'caption', label: '描述', type: 'string' },
            { name: 'color', label: '颜色', type: 'string' },
          ] },
        ],
        ui: {
          defaultItem: () => ({ date: new Date().toISOString(), comments: true, draft: true, sticky: 0, tags: [] }),
          router: ({ document }) => document.draft ? undefined : postRoute(document._sys.relativePath),
          allowedActions: { delete: false },
        },
      },
      {
        name: 'post',
        label: '历史测试内容',
        path: 'content/posts',
        fields: [
          {
            type: 'string',
            name: 'eyebrow',
            label: 'Eyebrow',
          },
          {
            type: 'string',
            name: 'title',
            label: 'Headline',
            isTitle: true,
            required: true,
          },
          {
            type: 'rich-text',
            name: 'body',
            label: 'Tagline',
            isBody: true,
          },
          {
            type: 'object',
            name: 'ctaPrimary',
            label: 'Primary button',
            fields: [
              { type: 'string', name: 'label', label: 'Label' },
              { type: 'string', name: 'href', label: 'Link' },
            ],
          },
          {
            type: 'object',
            name: 'ctaSecondary',
            label: 'Secondary button',
            fields: [
              { type: 'string', name: 'label', label: 'Label' },
              { type: 'string', name: 'href', label: 'Link' },
            ],
          },
        ],
        ui: {
          // Opens the /tinacms-demo page for visual editing. Change or remove to fit your site.
          router: ({ document }) => document._sys.relativePath === 'hello-world.md' ? '/tinacms-demo' : undefined,
        },
      },
    ],
  },
})

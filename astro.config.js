import { defineConfig } from 'astro/config'
import vercel from '@astrojs/vercel'
import tina from '@tinacms/astro/integration'
import { tinaAdminDevRedirect } from '@tinacms/astro/vite'
import { markdownOptions } from './src/lib/markdown-options.js'
import tailwind from '@astrojs/tailwind'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import { site } from './src/config.json'
import swup from '@swup/astro'

// https://astro.build/config
export default defineConfig({
  site: site.url,
  output: 'static',
  adapter: vercel({ maxDuration: 60 }),
  integrations: [
    tailwind(),
    react(),
    tina(),
    sitemap(),
    swup({
      theme: false,
      animationClass: 'swup-transition-',
      containers: ['main'],
      morph: ['[component-export="Provider"]'],
    }),
  ],
  markdown: markdownOptions,
  vite: {
    plugins: [tinaAdminDevRedirect()],
    build: {
      rollupOptions: {
        external: ['/pagefind/pagefind.js'],
      },
    },
  },
})

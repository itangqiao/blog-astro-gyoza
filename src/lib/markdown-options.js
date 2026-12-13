import { remarkReadingTime } from '../plugins/remarkReadingTime'
import { rehypeCodeBlock } from '../plugins/rehypeCodeBlock'
import { rehypeTableBlock } from '../plugins/rehypeTableBlock'
import { rehypeCodeHighlight } from '../plugins/rehypeCodeHighlight'
import { rehypeImage } from '../plugins/rehypeImage'
import { rehypeLink } from '../plugins/rehypeLink'
import { rehypeHeading } from '../plugins/rehypeHeading'
import remarkDirective from 'remark-directive'
import { remarkSpoiler } from '../plugins/remarkSpoiler'
import { remarkEmbed } from '../plugins/remarkEmbed'
import { rehypeHeadingIds } from '@astrojs/markdown-remark'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import rehypeCustomImageWidth from '../plugins/rehypeCustomImageWidth' // 引入插件

export const markdownOptions = {
    syntaxHighlight: false,
    smartypants: false,
    remarkPlugins: [remarkMath, remarkDirective, remarkEmbed, remarkSpoiler, remarkReadingTime],
    rehypePlugins: [
      rehypeHeadingIds,
      rehypeKatex,
      rehypeLink,
      rehypeImage,
      rehypeHeading,
      rehypeCodeBlock,
      rehypeCodeHighlight,
      rehypeTableBlock,
      rehypeCustomImageWidth,
    ],
    remarkRehype: { footnoteLabel: '参考', footnoteBackLabel: '返回正文' },
  }

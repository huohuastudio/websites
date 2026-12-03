// 博客文章列表（构建时读取站点 blog/ 目录中的文章）。没有博客的站点得到空列表
import { createContentLoader } from 'vitepress'
import { toPosts } from './content.ts'
import type { Post } from './shared.ts'

declare const data: Post[]
export { data }

export default createContentLoader('blog/*.md', {
  includeSrc: true,
  transform: toPosts,
})

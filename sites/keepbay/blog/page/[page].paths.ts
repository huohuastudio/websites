// 全部文章的第 2 页起：/blog/page/<n>
import { listPages } from '../../../../packages/theme/blog/content.ts'
import { blog } from '../../.vitepress/blog.ts'

export default {
  watch: ['../*.md'],
  paths: (files: string[]) => listPages(files, blog),
}

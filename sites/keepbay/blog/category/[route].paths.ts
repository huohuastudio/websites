// 每个分类的列表：/blog/category/<slug>，超过一页时 /blog/category/<slug>/page/<n>
import { categoryPages } from '../../../../packages/theme/blog/content.ts'
import { blog } from '../../.vitepress/blog.ts'

export default {
  watch: ['../*.md'],
  paths: (files: string[]) => categoryPages(files, blog),
}

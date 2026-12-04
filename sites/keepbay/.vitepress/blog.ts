import type { BlogConfig } from '../../../packages/theme/blog/shared.ts'

// 博客的名称和分类。分类的 slug 用在网址中（/blog/category/<slug>），定下后不要改，否则旧链接失效
export const blog: BlogConfig = {
  title: '博客',
  description: 'Keepbay 的版本动态、使用指南、设计说明和开发记录。',
  authors: {
    huohuastudio: { name: 'Spark Studio', github: 'huohuastudio', link: 'https://huohuastudio.com', organization: true },
    '0xxb': { name: '熊孝兵', github: '0xxb' },
  },
  author: 'huohuastudio',
  categories: [
    { slug: 'updates', text: '产品动态', description: 'Keepbay 的版本发布和新功能。' },
    { slug: 'guides', text: '使用指南', description: 'Keepbay 的部署方法和使用场景。' },
    { slug: 'design', text: '设计与原理', description: 'Keepbay 为什么这样设计，以及隐私、授权等机制是怎么实现的。' },
    { slug: 'devlog', text: '开发记录', description: 'Keepbay 的来历、开发过程和想法。' },
  ],
}

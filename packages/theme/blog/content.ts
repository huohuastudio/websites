// 构建时整理博客文章：列表页的数据、RSS 和文章的检查共用这里的规则
import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import type { ContentData } from 'vitepress'
import { stripInline, summaryOf } from '../summary.ts'
import { authorOf, BLOG_PATH, GITHUB_USER_RE, pageSizeOf, postSlug, SLUG_RE, type BlogConfig, type Post } from './shared.ts'

/** YYYY-MM-DD 且是真实存在的日期（2026-02-30 不算） */
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(s + 'T00:00:00Z').toISOString().startsWith(s)

/** frontmatter 中的日期（YYYY-MM-DD）：YAML 会把 2026-12-03 解析成 Date，写成带引号的字符串时原样取 */
export function dateOf(value: unknown): string | undefined {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10)
  if (typeof value === 'string' && isDate(value)) return value
}

/**
 * 原文 frontmatter 中某个字段写的单个值（可带引号、行尾注释）。用来核对 YAML 解析后的值：
 * 不带引号的 2026-02-30 会被 YAML 改成 3 月 2 日；分页路由不解析 YAML，也按这个规则读分类
 */
function rawField(src: string, name: string): string | undefined {
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(src)?.[1] ?? ''
  return new RegExp(`^${name}:[ \\t]*(['"]?)([^'"#\\s]+)\\1[ \\t]*(?:#.*)?\\r?$`, 'm').exec(fm)?.[2]
}

/** 标题的纯文字：在 stripInline 之外，再去掉 {#anchor}、删除线、斜体和反斜杠转义。行内代码的内容原样保留 */
export function plainTitle(s: string): string {
  return stripInline(s, (text) =>
    text
      .replace(/\s*\{#[^}]*\}\s*$/, '')
      .replace(/~~(.+?)~~/g, '$1')
      .replace(/(^|[^\w*])[*_](\S(?:.*?\S)?)[*_](?![\w*])/g, '$1$2')
      .replace(/\\([\\`*_{}[\]()#+\-.!<>])/g, '$1'),
  ).trim()
}

/** 正文的一级标题（纯文字） */
function headingOf(src: string): string | undefined {
  const m = /^# (.+)$/m.exec(src.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, ''))
  return m ? plainTitle(m[1]) : undefined
}

/**
 * 检查一篇文章：文件名是合法的 slug，frontmatter 写了日期和已有的分类，正文有标题。
 * 有问题时抛出错误，构建失败，免得发出网址不规范或不在列表中出现的文章
 */
export function checkPost(slug: string, frontmatter: Record<string, any>, src: string, blog: BlogConfig): void {
  const file = `blog/${slug}.md`
  if (!SLUG_RE.test(slug)) throw new Error(`${file}：文件名只能用小写字母、数字和连字符，如 hello-world.md`)
  const date = dateOf(frontmatter.date)
  if (!date || rawField(src, 'date') !== date) throw new Error(`${file}：frontmatter 缺少 date，或不是有效的日期（YYYY-MM-DD）`)
  if (!blog.categories.some((c) => c.slug === frontmatter.category) || rawField(src, 'category') !== frontmatter.category) {
    const slugs = blog.categories.map((c) => c.slug).join('、')
    throw new Error(`${file}：frontmatter 的 category 必须写在一行，值是 ${slugs} 之一`)
  }
  if (!frontmatter.title && !headingOf(src)) throw new Error(`${file}：正文缺少一级标题`)
  const author = frontmatter.author
  if (typeof author === 'string') {
    if (!blog.authors?.[author]) throw new Error(`${file}：author 写的代号"${author}"没有在博客设置的 authors 中登记`)
  } else if (author != null) {
    if (typeof author.name !== 'string' || !author.name.trim()) throw new Error(`${file}：author 缺少 name`)
    if (author.github != null && !GITHUB_USER_RE.test(author.github)) throw new Error(`${file}：author.github 不是有效的 GitHub 用户名`)
  }
}

/** 文章作者的 GitHub 用户名（去重），构建时下载这些人的头像 */
export function githubUsers(pages: ContentData[], blog: BlogConfig): string[] {
  const users = pages.map((page) => authorOf(blog, page.frontmatter)).filter((a) => a?.github && !a.avatar)
  return [...new Set(users.map((a) => a!.github!.toLowerCase()))]
}

/** 内容加载器读到的页面 → 文章列表，新的在前；列表页本身不算 */
export function toPosts(pages: ContentData[]): Post[] {
  return pages
    .filter((page) => page.url !== BLOG_PATH)
    .map((page) => {
      const fm = page.frontmatter
      const src = page.src ?? ''
      return {
        url: page.url,
        title: fm.title ? plainTitle(String(fm.title)) : (headingOf(src) ?? ''),
        date: dateOf(fm.date) ?? '',
        category: fm.category ?? '',
        description: fm.description ?? summaryOf(src),
      }
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, 'zh-CN'))
}

const escapeXml = (s: string) =>
  s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!)

/** RSS 2.0 订阅：每篇文章一项，内容是标题、链接、日期、分类和摘要 */
export function feedXml(posts: Post[], site: { hostname: string; title: string }, blog: BlogConfig): string {
  const nameOf = (slug: string) => blog.categories.find((c) => c.slug === slug)?.text ?? slug
  const items = posts.map((post) => {
    const link = site.hostname + post.url
    return [
      '    <item>',
      `      <title>${escapeXml(post.title)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
      `      <pubDate>${new Date(post.date + 'T00:00:00Z').toUTCString()}</pubDate>`,
      `      <category>${escapeXml(nameOf(post.category))}</category>`,
      post.description ? `      <description>${escapeXml(post.description)}</description>` : '',
      '    </item>',
    ]
      .filter(Boolean)
      .join('\n')
  })
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    '  <channel>',
    `    <title>${escapeXml(`${site.title} ${blog.title}`)}</title>`,
    `    <link>${escapeXml(site.hostname + BLOG_PATH)}</link>`,
    `    <description>${escapeXml(blog.description)}</description>`,
    '    <language>zh-CN</language>',
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n')
}

/** 文章文件中 frontmatter 的分类（规则与 checkPost 相同，写法不符的文章构建时就会报错） */
const categoryOfFile = (file: string) => rawField(readFileSync(file, 'utf8'), 'category')

const pageCount = (count: number, blog: BlogConfig) => Math.max(1, Math.ceil(count / pageSizeOf(blog)))
const isPostFile = (file: string) => !!postSlug(`${BLOG_PATH.slice(1)}${basename(file)}`)

/** 列表页的第 2 页起（/blog/page/<n>）的动态路由参数。files 是 blog/ 下的 Markdown 文件 */
export function listPages(files: string[], blog: BlogConfig) {
  const pages = pageCount(files.filter(isPostFile).length, blog)
  return Array.from({ length: pages - 1 }, (_, i) => ({ params: { page: String(i + 2) } }))
}

/** 分类页（/blog/category/<slug>，第 2 页起 /blog/category/<slug>/page/<n>）的动态路由参数 */
export function categoryPages(files: string[], blog: BlogConfig) {
  const counts = new Map<string, number>()
  for (const file of files.filter(isPostFile)) {
    const category = categoryOfFile(file)
    if (category) counts.set(category, (counts.get(category) ?? 0) + 1)
  }
  return blog.categories.flatMap((c) =>
    Array.from({ length: pageCount(counts.get(c.slug) ?? 0, blog) }, (_, i) => ({
      params: { route: i ? `${c.slug}/page/${i + 1}` : c.slug, category: c.slug, text: c.text, page: String(i + 1) },
    })),
  )
}

// 博客在构建时的处理：页面数据（transformPageData）和构建结束后生成的文件（buildEnd）
import { readFileSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createContentLoader, type HeadConfig, type PageData } from 'vitepress'
import { checkPost, dateOf, feedXml, githubUsers, plainTitle, toPosts } from './content.ts'
import { avatarPath, BLOG_PATH, FEED_PATH, postSlug, type BlogConfig } from './shared.ts'

/**
 * 博客的页面（blog/ 下）：不显示侧栏、最后更新和文档的上一页、下一页（文章有自己的翻页）；
 * 文章显示本页目录（按二、三级标题）和"在 GitHub 上编辑此页"（方便读者改错）；
 * 列表页和分类页都不显示（它们不进站内搜索，在页面的 frontmatter 中写 search: false）。
 * 文章要通过 checkPost 的检查；分类页的标题和描述取分类的设置。
 * 返回要另加到 <head> 中的标签（文章的发布时间）；不是博客的页面不处理，返回空
 */
export function blogPageData(pageData: PageData, blog: BlogConfig, srcDir: string): HeadConfig[] {
  if (!pageData.relativePath.startsWith(BLOG_PATH.slice(1))) return []
  const fm = pageData.frontmatter
  fm.sidebar ??= false
  fm.lastUpdated ??= false
  fm.prev ??= false
  fm.next ??= false
  const slug = postSlug(pageData.relativePath)
  if (slug) {
    checkPost(slug, fm, readFileSync(join(srcDir, pageData.filePath), 'utf8'), blog)
    // frontmatter 写了 title 时 VitePress 原样用它，与列表、RSS 一样取纯文字
    if (fm.title) pageData.title = plainTitle(String(fm.title))
    return [['meta', { property: 'article:published_time', content: dateOf(fm.date)! }]]
  }
  fm.aside ??= false
  fm.editLink ??= false
  const category = blog.categories.find((c) => c.slug === pageData.params?.category)
  if (category) {
    pageData.title = category.text
    pageData.description ||= category.description ?? ''
  }
  const page = Number(pageData.params?.page ?? 1)
  if (page > 1) pageData.title += ` · 第 ${page} 页`
  return []
}

/**
 * 下载作者的 GitHub 头像存进站点。下载失败时只提示、不中断构建：页面上的头像加载不了时显示名字的第一个字
 */
async function saveAvatar(user: string, outDir: string) {
  try {
    const res = await fetch(`https://github.com/${user}.png?size=96`, { signal: AbortSignal.timeout(15_000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    await writeFile(join(outDir, avatarPath(user)), Buffer.from(await res.arrayBuffer()))
  } catch (err) {
    console.warn(`下载 GitHub 头像失败（${user}）：${err instanceof Error ? err.message : err}`)
  }
}

/** 构建结束后生成博客的 RSS，下载作者的 GitHub 头像 */
export async function writeBlogFiles(outDir: string, site: { hostname: string; title: string }, blog: BlogConfig) {
  const pages = await createContentLoader(`${BLOG_PATH.slice(1)}*.md`, { includeSrc: true }).load()
  await mkdir(join(outDir, BLOG_PATH, 'avatars'), { recursive: true })
  await Promise.all([
    writeFile(join(outDir, FEED_PATH), feedXml(toPosts(pages), site, blog)),
    ...githubUsers(pages, blog).map((user) => saveAvatar(user, outDir)),
  ])
}

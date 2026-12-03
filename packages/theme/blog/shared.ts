// 博客的路径约定和数据类型。客户端组件和构建时的代码都会引入，这里不能用 Node 模块

/** 文章放在站点的 blog/ 目录中，文件名就是网址中的 slug：blog/<slug>.md → /blog/<slug> */
export const BLOG_PATH = '/blog/'
/** RSS 订阅的地址 */
export const FEED_PATH = '/blog/feed.xml'
/** slug 只能由小写字母、数字和单个连字符组成，如 hello-world */
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export interface BlogCategory {
  /** 分类页的网址 /blog/category/<slug> */
  slug: string
  /** 显示的名称 */
  text: string
  /** 分类页的描述（搜索引擎和分享用） */
  description?: string
}

/**
 * 作者。可以在博客设置中登记（文章写代号），也可以直接写在文章的 frontmatter 中（投稿只需一个文件）
 */
export interface BlogAuthor {
  name: string
  /** 一句话简介，如"开发者" */
  title?: string
  /** GitHub 用户名：构建时下载头像存进站点（国内常常加载不了 GitHub 的图片），没写 link 时名字链接到 GitHub 主页 */
  github?: string
  /** 头像，站点 public/ 下的图片（如 /blog/authors/xxb.webp），优先于 GitHub 头像。都没有时显示名字的第一个字 */
  avatar?: string
  /** 名字链接到的地址 */
  link?: string
  /** 作者是发布网站的组织本身（结构化数据中写成该组织，而不是个人） */
  organization?: boolean
}

/** GitHub 头像在站点中的地址（构建时下载到这里） */
export const avatarPath = (github: string) => `${BLOG_PATH}avatars/${github.toLowerCase()}.png`
export const GITHUB_USER_RE = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/

export interface BlogConfig {
  /** 导航和页面标题中的名称，如"博客" */
  title: string
  /** 列表页和 RSS 的描述 */
  description: string
  /** 登记的作者，键是文章 frontmatter 中 author 写的代号 */
  authors?: Record<string, BlogAuthor>
  /** 默认作者的代号，文章没写 author 时用它；不设时这类文章不显示作者 */
  author?: string
  categories: BlogCategory[]
  /** 列表页、分类页每页的文章数，默认 10 */
  pageSize?: number
}

export const pageSizeOf = (blog: BlogConfig | undefined) => blog?.pageSize ?? 10

/** 列表页第 n 页的地址：全部文章是 /blog/、/blog/page/2，分类是 /blog/category/<slug>、/blog/category/<slug>/page/2 */
export function listPageLink(n: number, category?: string): string {
  const base = category ? `${BLOG_PATH}category/${category}` : BLOG_PATH.slice(0, -1)
  if (n > 1) return `${base}/page/${n}`
  return category ? base : BLOG_PATH
}

export interface Post {
  /** 站内地址，如 /blog/hello-world */
  url: string
  title: string
  /** 发布日期，YYYY-MM-DD */
  date: string
  /** 分类的 slug */
  category: string
  description: string
}

/**
 * 文章的作者：frontmatter 的 author 优先（登记的代号，或直接写的作者信息），其次是默认作者。
 * 名字链接到 link，没写时链接到 GitHub 主页
 */
export function authorOf(blog: BlogConfig | undefined, frontmatter: Record<string, any>): BlogAuthor | undefined {
  const value = frontmatter.author ?? blog?.author
  const author: BlogAuthor | undefined =
    typeof value === 'string' ? blog?.authors?.[value] : value && typeof value.name === 'string' ? value : undefined
  if (!author) return
  return { ...author, link: author.link ?? (author.github ? `https://github.com/${author.github}` : undefined) }
}

/** 文章的 slug：blog/<slug>.md 返回 slug；列表页（blog/index.md）、分类页和其他页面返回 undefined */
export function postSlug(relativePath: string): string | undefined {
  const m = /^blog\/([^/]+)\.md$/.exec(relativePath)
  return m && m[1] !== 'index' ? m[1] : undefined
}

/** 显示用的日期，与"最后更新于"的格式一致（如 2026年12月3日）。日期按 UTC 解析，不随访客的时区变 */
export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date + 'T00:00:00Z'))
}

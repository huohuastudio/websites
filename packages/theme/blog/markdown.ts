import type { MarkdownRenderer } from 'vitepress'
import { plainTitle } from './content.ts'
import { postSlug } from './shared.ts'

/** 渲染环境中的标记：站内搜索建索引时保留文章的一级标题（搜索结果按标题分节） */
export const KEEP_POST_TITLE = 'keepPostTitle'
/** 写进文章 frontmatter 的字段：被去掉的一级标题的锚点，通栏中的标题用它作 id */
export const TITLE_ID = 'blogTitleId'

/**
 * 博客文章的一级标题不在正文中输出：文章页的标题显示在正文上方的通栏中（BlogPostHeader），
 * 正文中再出现一次会是同一页的第二个 h1。页面标题仍按这个一级标题取
 */
export function blogMarkdown(md: MarkdownRenderer) {
  const render = md.renderer.render.bind(md.renderer)
  md.renderer.render = (tokens, options, env) => {
    const i = postSlug(env?.relativePath ?? '') && !env[KEEP_POST_TITLE] ? tokens.findIndex((t) => t.type === 'heading_open' && t.tag === 'h1') : -1
    if (i < 0) return render(tokens, options, env)
    // heading_open、inline、heading_close 三个记号一起去掉
    const html = render([...tokens.slice(0, i), ...tokens.slice(i + 3)], options, env)
    // 通栏中的标题沿用原标题的锚点：站内搜索的结果按原标题建索引，会链接到这个锚点
    if (env.frontmatter) env.frontmatter[TITLE_ID] = tokens[i].attrGet('id') ?? undefined
    // 内层（VitePress 的标题插件）找不到 h1 时会把标题记为空，这里按去掉的标题补上
    env.title = plainTitle(tokens[i + 1].content)
    return html
  }
}

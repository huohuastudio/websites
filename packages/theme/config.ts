import { readFileSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfigWithTheme, type DefaultTheme, type HeadConfig } from 'vitepress'
import { blogPageData, writeBlogFiles } from './blog/build.ts'
import { blogMarkdown, KEEP_POST_TITLE } from './blog/markdown.ts'
import { FEED_PATH, type BlogConfig } from './blog/shared.ts'
import { mermaidMarkdown } from './mermaid-markdown.ts'
import { structuredData, type AppInfo } from './structured-data.ts'
import { summaryOf } from './summary.ts'

const REPO = 'https://github.com/huohuastudio/websites'

interface VersionLink {
  text: string
  link: string
}

export interface Versions {
  /** 导航中下拉菜单的标题，如当前版本号 */
  text: string
  current: VersionLink
  /** 旧版本：路径以 link 开头的页面顶部提示"这是旧版本的文档" */
  archived: VersionLink[]
}

export interface ThemeConfig extends DefaultTheme.Config {
  versions?: Versions
  blog?: BlogConfig
}

export interface SiteOptions {
  /** 站点地址，不带结尾斜杠，如 https://example.com */
  hostname: string
  title: string
  description: string
  /** 仓库中的站点目录，如 sites/<产品>，用于"编辑此页"链接 */
  dir: string
  /** public 下的标识文件，如 /logo.svg */
  logo: string
  /** 分享预览图：src 为 public 下的文件（如 /og.png），宽高与文件一致，alt 描述图片内容 */
  ogImage?: { src: string; width: number; height: number; alt: string }
  /** 首页结构化数据（SoftwareApplication）中的软件类别和运行系统，不传时首页不生成这一项 */
  app?: AppInfo
  /** 搜索引擎的关键词，页面 frontmatter 中的 keywords 优先 */
  keywords?: string
  /** Cloudflare Web Analytics 的令牌，留空时不加载统计脚本 */
  analyticsToken?: string
  /** Google Analytics 4 的衡量 ID（G-XXXXXXXXXX），留空时不加载 */
  googleAnalyticsId?: string
  nav?: DefaultTheme.NavItem[]
  socialLinks?: DefaultTheme.SocialLink[]
  sidebar?: DefaultTheme.Sidebar
  versions?: Versions
  /** 把 ```mermaid 代码块渲染成图表；打开后站点主题还要注册 Mermaid 组件 */
  mermaid?: boolean
  /** 软件许可协议的地址（授权中心托管），页脚版权上方显示链接 */
  licenseUrl?: string
  /**
   * 博客：文章放在站点的 blog/ 目录中，文件名即网址（blog/<slug>.md → /blog/<slug>），
   * frontmatter 写 date（YYYY-MM-DD）和 category（分类的 slug），可选 description、author。
   * 列表页 blog/index.md 和分类页 blog/category/[category].md 由站点提供，正文用 <BlogIndex />
   */
  blog?: BlogConfig
}

/** 分享标题，照搬 VitePress 生成 <title> 的规则（createTitle）：页面的 titleTemplate 优先，否则为"页面标题 | 站点名" */
function shareTitle(pageTitle: string, template: string | boolean | undefined, siteTitle: string): string {
  if (typeof template === 'string' && template.includes(':title')) return template.replace(/:title/g, () => pageTitle)
  const suffix = template === false ? '' : template === true || template === undefined ? ` | ${siteTitle}` : siteTitle === template ? '' : ` | ${template}`
  return pageTitle === suffix.slice(3) ? pageTitle : pageTitle + suffix
}

/** 页面的描述：取正文中一级标题后的第一段，规则见 summaryOf */
function pageSummary(file: string): string {
  return summaryOf(readFileSync(file, 'utf8'))
}

/** 页面在站点中的地址（cleanUrls）：index.md → /，docs/index.md → /docs/，docs/a.md → /docs/a */
function pagePath(relativePath: string): string {
  return '/' + relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
}

export function defineSiteConfig(options: SiteOptions) {
  const { hostname, title, description, dir, logo, ogImage, app, sidebar, keywords, analyticsToken, googleAnalyticsId, versions, mermaid, licenseUrl, blog } = options
  const image = ogImage && hostname + ogImage.src
  const year = new Date().getFullYear()
  // head 中写了 robots noindex 的页面（如跳转页），不进 sitemap。
  // 由 transformPageData 收集，生成 sitemap 时读取：构建时所有页面先渲染完才生成 sitemap
  const noindex = new Set<string>()

  const nav = [...(options.nav ?? [])]
  if (versions) {
    nav.push({ text: versions.text, items: [versions.current, ...versions.archived] })
  }

  return defineConfigWithTheme<ThemeConfig>({
    lang: 'zh-Hans',
    title,
    description,
    cleanUrls: true,
    // 站点的 scripts/ 放截图等工具脚本和说明，其中的 .md 不生成页面
    srcExclude: ['scripts/**'],
    lastUpdated: true,
    // 默认浅色，不跟随系统；访客切换后记住选择。
    // VitePress 的类型只允许 initialValue 为 'dark'，但首屏脚本和客户端（useDark）都支持 'light'，构建产物中已确认生效
    appearance: { initialValue: 'light' as 'dark' },

    // 浅色/深色开关换成图标按钮（默认主题的组件按文件名替换）
    vite: {
      resolve: {
        alias: [
          {
            find: /^.*\/VPSwitchAppearance\.vue$/,
            replacement: fileURLToPath(new URL('./components/AppearanceButton.vue', import.meta.url)),
          },
        ],
      },
    },
    sitemap: {
      hostname,
      transformItems: (items) => items.filter((item) => !noindex.has('/' + item.url)),
    },

    markdown: {
      config(md) {
        // 行内代码不做 Vue 插值：文档中常写 `{{变量}}` 这类模板变量，否则渲染为空
        const codeInline = md.renderer.rules.code_inline!
        md.renderer.rules.code_inline = (tokens, idx, ...rest) => {
          tokens[idx].attrSet('v-pre', '')
          return codeInline(tokens, idx, ...rest)
        }
        if (mermaid) mermaidMarkdown(md)
        if (blog) blogMarkdown(md)
      },
    },

    head: [
      ['link', { rel: 'icon', href: logo }],
      ['meta', { property: 'og:type', content: 'website' }],
      ['meta', { property: 'og:site_name', content: title }],
      ['meta', { property: 'og:locale', content: 'zh_CN' }],
      ...(ogImage
        ? ([
            ['meta', { property: 'og:image', content: hostname + ogImage.src }],
            ['meta', { property: 'og:image:width', content: String(ogImage.width) }],
            ['meta', { property: 'og:image:height', content: String(ogImage.height) }],
            ['meta', { property: 'og:image:alt', content: ogImage.alt }],
          ] satisfies HeadConfig[])
        : []),
      ...(blog
        ? ([['link', { rel: 'alternate', type: 'application/rss+xml', title: `${title} ${blog.title}`, href: FEED_PATH }]] satisfies HeadConfig[])
        : []),
      // 嵌入模式：在首屏渲染前加上 class，避免导航栏先闪一下
      ['script', {}, `new URLSearchParams(location.search).get('embed')==='1'&&document.documentElement.classList.add('embed-mode')`],
    ],

    // 每页的规范地址、描述、关键词、分享信息和结构化数据写进 frontmatter.head：站内跳转时客户端会随页面更新。
    // 页面没写 description 时取正文的第一段（也用于 <meta name="description">）；页面在 frontmatter 中自己写了同名标签时以页面的为准
    transformPageData(pageData, { siteConfig }) {
      const blogTags = blog ? blogPageData(pageData, blog, siteConfig.srcDir) : []
      const path = pagePath(pageData.relativePath)
      const url = hostname + path
      const pageTitle = shareTitle(pageData.title || title, pageData.titleTemplate ?? pageData.frontmatter.titleTemplate, title)
      pageData.description ||= pageSummary(join(siteConfig.srcDir, pageData.filePath))
      const pageDescription = pageData.description || description
      const pageKeywords = pageData.frontmatter.keywords ?? keywords
      const head: HeadConfig[] = (pageData.frontmatter.head ??= [])
      const keyOf = (attrs?: Record<string, string>) => attrs?.rel ?? attrs?.property ?? attrs?.name
      const has = (key?: string) => head.some(([, attrs]) => keyOf(attrs) === key)
      if (head.some(([, attrs]) => attrs?.name === 'robots' && /noindex/.test(attrs.content ?? ''))) noindex.add(path)
      const tags: HeadConfig[] = [
        ['link', { rel: 'canonical', href: url }],
        ['meta', { property: 'og:title', content: pageTitle }],
        ['meta', { property: 'og:description', content: pageDescription }],
        ['meta', { property: 'og:url', content: url }],
        ['meta', { name: 'twitter:card', content: ogImage ? 'summary_large_image' : 'summary' }],
        ['meta', { name: 'twitter:title', content: pageTitle }],
        ['meta', { name: 'twitter:description', content: pageDescription }],
        ...(pageKeywords ? ([['meta', { name: 'keywords', content: pageKeywords }]] satisfies HeadConfig[]) : []),
        ...blogTags,
      ]
      head.push(...tags.filter(([, attrs]) => !has(keyOf(attrs))))
      head.push([
        'script',
        { type: 'application/ld+json' },
        structuredData(
          { hostname, title, description, image, app, sidebar, blog },
          { path, relativePath: pageData.relativePath, title: pageData.title || title, description: pageDescription, frontmatter: pageData.frontmatter },
        ),
      ])
    },

    // 统计只在构建产物中加载，开发时不加载。
    // Google Analytics 4 默认按浏览器历史记录的变化统计页面浏览，站内跳转（pushState）也会记录，不用另外上报
    transformHead() {
      const tags: HeadConfig[] = []
      if (analyticsToken) {
        tags.push(['script', {
          defer: '',
          src: 'https://static.cloudflareinsights.com/beacon.min.js',
          'data-cf-beacon': JSON.stringify({ token: analyticsToken }),
        }])
      }
      if (googleAnalyticsId) {
        tags.push(
          ['script', { async: '', src: `https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}` }],
          ['script', {}, `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(googleAnalyticsId)})`],
        )
      }
      return tags
    },

    async buildEnd({ outDir }) {
      await writeFile(join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${hostname}/sitemap.xml\n`)
      if (blog) await writeBlogFiles(outDir, { hostname, title }, blog)
      // Cloudflare 默认让所有文件每次都回源校验；/assets/ 下的文件名带哈希，内容变了文件名就变，可以长期缓存。
      // Cloudflare 给 .txt 的类型不带字符集，浏览器会按本地编码显示中文（乱码），llms.txt 要写明 UTF-8
      await writeFile(join(outDir, '_headers'), `/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n\n/llms.txt\n  Content-Type: text/plain; charset=utf-8\n\n${FEED_PATH}\n  Content-Type: application/rss+xml; charset=utf-8\n`)
    },

    themeConfig: {
      logo,
      nav,
      socialLinks: options.socialLinks,
      sidebar,
      versions,
      blog,

      search: {
        provider: 'local',
        options: {
          // 与默认的做法相同，只是保留博客文章的一级标题：搜索结果按标题分节，第一个标题之前的内容不进索引
          async _render(src, env, md) {
            const html = await md.renderAsync(src, Object.assign(env, { [KEEP_POST_TITLE]: true }))
            return env.frontmatter?.search === false ? '' : html
          },
          translations: {
            button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
            modal: {
              displayDetails: '显示详细列表',
              resetButtonTitle: '清除',
              backButtonTitle: '关闭搜索',
              noResultsText: '没有找到相关结果',
              footer: { selectText: '打开', navigateText: '切换', closeText: '关闭' },
            },
          },
        },
      },

      footer: {
        message: licenseUrl ? `<a href="${licenseUrl}" target="_blank" rel="noopener">软件许可协议</a>` : undefined,
        copyright: `© 2018-${year} Spark Studio`,
      },

      editLink: {
        pattern: `${REPO}/edit/main/${dir}/:path`,
        text: '在 GitHub 上编辑此页',
      },
      lastUpdated: {
        text: '最后更新于',
        formatOptions: { dateStyle: 'medium' },
      },
      docFooter: { prev: '上一页', next: '下一页' },
      outline: { level: [2, 3], label: '本页目录' },
      notFound: {
        title: '页面不存在',
        quote: '地址可能输错了，或者页面已经移走',
        linkLabel: '返回首页',
        linkText: '返回首页',
        code: '404',
      },

      langMenuLabel: '语言',
      returnToTopLabel: '回到顶部',
      sidebarMenuLabel: '菜单',
      darkModeSwitchLabel: '外观',
      lightModeSwitchTitle: '切换到浅色',
      darkModeSwitchTitle: '切换到深色',
      skipToContentLabel: '跳到正文',
    },
  })
}

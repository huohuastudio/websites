import { existsSync, readFileSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfigWithTheme, type DefaultTheme, type HeadConfig } from 'vitepress'
import { blogPageData, writeBlogFiles } from './blog/build.ts'
import { blogMarkdown, KEEP_POST_TITLE } from './blog/markdown.ts'
import { FEED_PATH, type BlogConfig } from './blog/shared.ts'
import { uiText, type UiText } from './i18n.ts'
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

type OgImage = { src: string; width: number; height: number; alt: string }

/** 另一种语言的页面：放在站点的 <键>/ 目录中（如 en/index.md → /en/），中文仍在根路径 */
export interface LocaleOptions {
  /** 页面的 lang，如 en；共用主题的界面文字按它取（见 i18n.ts） */
  lang: string
  title: string
  description: string
  /** 这种语言的导航；不写时没有导航链接 */
  nav?: DefaultTheme.NavItem[]
  /** 这种语言页面的分享预览图，不写时用站点的 ogImage */
  ogImage?: OgImage
}

/** 页面在各语言中的版本，写在 frontmatter 的 alternates 中，供语言提示（LangPrompt）使用 */
export interface Alternate {
  lang: string
  /** 站内地址，如 /en/ */
  link: string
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
  ogImage?: OgImage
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
  /**
   * 其他语言（键是路径前缀，如 en）。配置后导航中出现语言菜单，切换时到目标语言的首页；
   * 有对应版本的页面互相加 hreflang 备用链接，浏览器语言不同的访客看到切换提示（LangPrompt）
   */
  locales?: Record<string, LocaleOptions>
}

/** 根路径（中文）的 lang */
const ROOT_LANG = 'zh-Hans'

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
  const { hostname, title, description, dir, logo, ogImage, app, sidebar, keywords, analyticsToken, googleAnalyticsId, versions, mermaid, licenseUrl, blog, locales = {} } = options
  const year = new Date().getFullYear()
  // head 中写了 robots noindex 的页面（如跳转页），不进 sitemap。
  // 由 transformPageData 收集，生成 sitemap 时读取：构建时所有页面先渲染完才生成 sitemap
  const noindex = new Set<string>()

  const nav = [...(options.nav ?? [])]
  if (versions) {
    nav.push({ text: versions.text, items: [versions.current, ...versions.archived] })
  }

  // 各语言的页面目录：根路径为空，其他语言为 <键>/
  const localeDirs = [{ key: 'root', dir: '', lang: ROOT_LANG }, ...Object.entries(locales).map(([key, l]) => ({ key, dir: `${key}/`, lang: l.lang }))]
  const localeOf = (relativePath: string) => localeDirs.find((l) => l.dir && relativePath.startsWith(l.dir)) ?? localeDirs[0]

  // 随语言变化的主题配置。各语言的 themeConfig 与根的合并（对象逐层合并，数组整个替换）
  const localeTheme = (text: UiText) => ({
    footer: {
      message: licenseUrl ? `<a href="${licenseUrl}" target="_blank" rel="noopener">${text.license}</a>` : undefined,
      copyright: `© 2018-${year} Spark Studio`,
    },
    editLink: { pattern: `${REPO}/edit/main/${dir}/:path`, text: text.editLink },
    lastUpdated: { text: text.lastUpdated, formatOptions: { dateStyle: 'medium' as const } },
    docFooter: text.docFooter,
    outline: { level: [2, 3] as [number, number], label: text.outline },
    notFound: text.notFound,
    langMenuLabel: text.langMenuLabel,
    returnToTopLabel: text.returnToTopLabel,
    sidebarMenuLabel: text.sidebarMenuLabel,
    darkModeSwitchLabel: text.darkModeSwitchLabel,
    lightModeSwitchTitle: text.lightModeSwitchTitle,
    darkModeSwitchTitle: text.darkModeSwitchTitle,
    skipToContentLabel: text.skipToContentLabel,
  })

  return defineConfigWithTheme<ThemeConfig>({
    lang: ROOT_LANG,
    title,
    description,
    locales: localeDirs.length > 1
      ? {
          root: { label: uiText(ROOT_LANG).label, lang: ROOT_LANG },
          ...Object.fromEntries(
            Object.entries(locales).map(([key, l]) => [
              key,
              {
                label: uiText(l.lang).label,
                lang: l.lang,
                link: `/${key}/`,
                title: l.title,
                description: l.description,
                themeConfig: { ...localeTheme(uiText(l.lang)), nav: l.nav ?? [] },
              },
            ]),
          ),
        }
      : undefined,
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
      const locale = localeOf(pageData.relativePath)
      const site = locale.key === 'root' ? { title, description, ogImage } : { ogImage, ...locales[locale.key] }
      const pageTitle = shareTitle(pageData.title || site.title, pageData.titleTemplate ?? pageData.frontmatter.titleTemplate, site.title)
      pageData.description ||= pageSummary(join(siteConfig.srcDir, pageData.filePath))
      const pageDescription = pageData.description || site.description
      const image = site.ogImage && { ...site.ogImage, src: hostname + site.ogImage.src }

      // 同一页面在各语言中的版本（按文件是否存在判断）：互相加 hreflang 备用链接，x-default 指向中文版
      const rest = pageData.relativePath.slice(locale.dir.length)
      const alternates: Alternate[] = localeDirs
        .filter((l) => existsSync(join(siteConfig.srcDir, l.dir + rest)))
        .map((l) => ({ lang: l.lang, link: pagePath(l.dir + rest) }))
      if (alternates.length > 1) pageData.frontmatter.alternates = alternates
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
        ['meta', { property: 'og:locale', content: uiText(locale.lang).ogLocale }],
        ...(image
          ? ([
              ['meta', { property: 'og:image', content: image.src }],
              ['meta', { property: 'og:image:width', content: String(image.width) }],
              ['meta', { property: 'og:image:height', content: String(image.height) }],
              ['meta', { property: 'og:image:alt', content: image.alt }],
            ] satisfies HeadConfig[])
          : []),
        ['meta', { name: 'twitter:card', content: image ? 'summary_large_image' : 'summary' }],
        ['meta', { name: 'twitter:title', content: pageTitle }],
        ['meta', { name: 'twitter:description', content: pageDescription }],
        ...(pageKeywords ? ([['meta', { name: 'keywords', content: pageKeywords }]] satisfies HeadConfig[]) : []),
        ...blogTags,
      ]
      head.push(...tags.filter(([, attrs]) => !has(keyOf(attrs))))
      if (alternates.length > 1) {
        for (const alt of alternates) head.push(['link', { rel: 'alternate', hreflang: alt.lang, href: hostname + alt.link }])
        head.push(['link', { rel: 'alternate', hreflang: 'x-default', href: hostname + alternates[0].link }])
      }
      head.push([
        'script',
        { type: 'application/ld+json' },
        structuredData(
          { hostname, title: site.title, description: site.description, lang: locale.lang, home: '/' + locale.dir, image: image?.src, app, sidebar, blog },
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
          translations: uiText(ROOT_LANG).search,
          locales: Object.fromEntries(Object.entries(locales).map(([key, l]) => [key, { translations: uiText(l.lang).search }])),
        },
      },

      ...localeTheme(uiText(ROOT_LANG)),
      // 语言菜单切换到目标语言的首页：其他语言目前只有首页，按路径对应会进到不存在的页面
      i18nRouting: false,
    },
  })
}

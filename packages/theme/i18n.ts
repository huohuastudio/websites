// 共用主题的界面文字，按语言取值。站点默认是中文（根路径）；站点配置了 locales 时，其他语言的页面用对应的一套。
// 目前只有中文和英文：lang 以 en 开头的取英文，其余取中文。站点配置文件经相对路径导入本文件，导入链上带 .ts 扩展名

const zh = {
  /** Open Graph 的 og:locale */
  ogLocale: 'zh_CN',
  /** 语言菜单中根路径（中文）的名称 */
  label: '简体中文',
  search: {
    button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
    modal: {
      displayDetails: '显示详细列表',
      resetButtonTitle: '清除',
      backButtonTitle: '关闭搜索',
      noResultsText: '没有找到相关结果',
      footer: { selectText: '打开', navigateText: '切换', closeText: '关闭' },
    },
  },
  license: '软件许可协议',
  editLink: '在 GitHub 上编辑此页',
  lastUpdated: '最后更新于',
  docFooter: { prev: '上一页', next: '下一页' },
  outline: '本页目录',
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
  // 首页通用组件（SxPlans、SxFaq）
  pricing: '价格',
  compare: '查看完整对比',
  feature: '功能',
  included: '有',
  faq: '常见问题',
  // 语言提示（LangPrompt）：用目标语言写，提示访客切换到这种语言
  prompt: { message: '此页面有中文版本。', action: '切换到中文', close: '关闭' },
}

export type UiText = typeof zh

const en: UiText = {
  ogLocale: 'en_US',
  label: 'English',
  search: {
    button: { buttonText: 'Search', buttonAriaLabel: 'Search' },
    modal: {
      displayDetails: 'Show detailed list',
      resetButtonTitle: 'Clear',
      backButtonTitle: 'Close search',
      noResultsText: 'No results found',
      footer: { selectText: 'Open', navigateText: 'Navigate', closeText: 'Close' },
    },
  },
  license: 'Software License Agreement',
  editLink: 'Edit this page on GitHub',
  lastUpdated: 'Last updated',
  docFooter: { prev: 'Previous page', next: 'Next page' },
  outline: 'On this page',
  notFound: {
    title: 'Page not found',
    quote: 'The address may be mistyped, or the page has moved.',
    linkLabel: 'Go to the home page',
    linkText: 'Go to the home page',
    code: '404',
  },
  langMenuLabel: 'Language',
  returnToTopLabel: 'Return to top',
  sidebarMenuLabel: 'Menu',
  darkModeSwitchLabel: 'Appearance',
  lightModeSwitchTitle: 'Switch to light theme',
  darkModeSwitchTitle: 'Switch to dark theme',
  skipToContentLabel: 'Skip to content',
  pricing: 'Pricing',
  compare: 'Show full comparison',
  feature: 'Feature',
  included: 'Yes',
  faq: 'FAQ',
  prompt: { message: 'This page is available in English.', action: 'Switch to English', close: 'Close' },
}

/** 语言代码的主语言部分，按它判断两种语言是否相同：zh-Hans、zh-TW 都是 zh，en-GB 是 en */
export const primaryLang = (lang: string) => lang.toLowerCase().split('-')[0]

/** 按页面的 lang 取界面文字 */
export const uiText = (lang: string): UiText => (primaryLang(lang) === 'en' ? en : zh)

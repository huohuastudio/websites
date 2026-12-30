// 配置文件中的包名导入会被当作外部依赖交给 Node 直接加载（无法加载 .ts），所以用相对路径
import { defineSiteConfig } from '../../../packages/theme/config.ts'
import { blog } from './blog.ts'

// 侧栏中专业版功能的标记（侧栏文字按 HTML 渲染，不能用 Badge 组件）
const pro = '<span class="VPBadge tip">专业版</span>'

export default defineSiteConfig({
  licenseUrl: 'https://huohuastudio.com/products/keepbay/license',
  hostname: 'https://keepbay.app',
  title: 'Keepbay',
  description: '自部署的私有云盘',
  dir: 'sites/keepbay',
  logo: '/logo.svg',
  googleAnalyticsId: 'G-7FMEXD5RJC',
  ogImage: { src: '/og.png', width: 1200, height: 630, alt: 'Keepbay 标识和“自部署的私有云盘”，右侧是文件页的截图' },
  app: { category: 'UtilitiesApplication', os: 'Linux' },
  keywords: 'Keepbay,私有云盘,私有网盘,自部署网盘,家庭网盘,NAS 网盘,文件管理,照片管理,照片时间线,语义搜索,本地 AI,WebDAV,自托管',
  mermaid: true,
  blog,
  nav: [
    { text: '文档', link: '/docs/introduce', activeMatch: '^/docs/' },
    { text: blog.title, link: '/blog/', activeMatch: '^/blog/' },
    { text: '演示', link: 'https://demo.keepbay.app' },
  ],
  socialLinks: [
    { icon: 'github', link: 'https://github.com/huohuastudio/keepbay-releases' },
    { icon: 'x', link: 'https://x.com/0xxbing' },
  ],
  sidebar: {
    '/docs/': [
      {
        text: '开始使用',
        collapsed: false,
        items: [
          { text: '介绍', link: '/docs/introduce' },
          { text: '隐私与安全', link: '/docs/privacy' },
          { text: '普通安装', link: '/docs/install' },
          { text: 'Docker 安装', link: '/docs/docker' },
          { text: '首次设置', link: '/docs/setup' },
          { text: '外网访问', link: '/docs/remote-access' },
          { text: '升级', link: '/docs/upgrade' },
        ],
      },
      {
        text: '存储',
        collapsed: false,
        items: [
          { text: '文件夹', link: '/docs/folders' },
          { text: `远程文件夹 ${pro}`, link: '/docs/remote-folders' },
          { text: '云盘', link: '/docs/cloud-storage' },
          { text: '备份和维护', link: '/docs/backup' },
        ],
      },
      {
        text: '文件管理',
        collapsed: false,
        items: [
          { text: '浏览和预览', link: '/docs/files' },
          { text: '照片', link: '/docs/photos' },
          { text: '上传和下载', link: '/docs/upload' },
          { text: '搜索', link: '/docs/search' },
          { text: '空间分析', link: '/docs/space' },
          { text: '回收站和撤销', link: '/docs/trash' },
          { text: '离线下载', link: '/docs/offline-download' },
          { text: 'WebDAV', link: '/docs/webdav' },
          { text: '浏览器插件', link: '/docs/browser-extension' },
          { text: '在线编辑', link: '/docs/office' },
        ],
      },
      {
        text: 'AI 功能',
        collapsed: false,
        items: [
          { text: `模型设置 ${pro}`, link: '/docs/ai-models' },
          { text: `敏感级别 ${pro}`, link: '/docs/sensitive' },
          { text: `AI 桌面 ${pro}`, link: '/docs/ai-desk' },
          { text: `外部智能体 ${pro}`, link: '/docs/agents' },
          { text: `语义搜索 ${pro}`, link: '/docs/semantic-search' },
          { text: `人物和宠物 ${pro}`, link: '/docs/people' },
          { text: `AI 标签 ${pro}`, link: '/docs/ai-tags' },
          { text: '收件箱', link: '/docs/inbox' },
          { text: `工作流 ${pro}`, link: '/docs/workflows' },
          { text: `日期提醒 ${pro}`, link: '/docs/reminders' },
          { text: `资料识别 ${pro}`, link: '/docs/documents' },
        ],
      },
      {
        text: '成员与分享',
        collapsed: false,
        items: [
          { text: '成员和权限', link: '/docs/members' },
          { text: '外部帐号登录', link: '/docs/sso' },
          { text: '分享和水印', link: '/docs/share' },
        ],
      },
      {
        text: '系统设置',
        collapsed: false,
        items: [
          { text: '通知', link: '/docs/notifications' },
          { text: '网络代理', link: '/docs/proxy' },
          { text: '访问记录', link: '/docs/access-log' },
        ],
      },
      {
        text: '参考',
        collapsed: false,
        items: [
          { text: '专业版', link: '/docs/pro' },
          { text: '命令行', link: '/docs/cli' },
          { text: '目录和文件', link: '/docs/directories' },
          { text: '常见问题', link: '/docs/faq' },
          { text: '技术架构', link: '/docs/architecture' },
        ],
      },
    ],
  },
})

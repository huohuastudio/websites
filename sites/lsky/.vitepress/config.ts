// 配置文件中的包名导入会被当作外部依赖交给 Node 直接加载（无法加载 .ts），所以用相对路径
import { defineSiteConfig } from '../../../packages/theme/config.ts'

const DOCS_HOME = '/docs/introduce'
const FREE_V1 = '/docs/archive/free/v1/'
const FREE_V2 = '/docs/archive/free/v2/'
const PRO_V1 = '/docs/archive/enterprise/v1/'
const PRO_V2 = '/docs/archive/enterprise/v2/'
const BUY_URL = 'https://huohuastudio.com/products/lsky-pro#plans'
const LICENSE_CENTER = 'https://huohuastudio.com/dashboard'
const VERIFY_URL = 'https://huohuastudio.com/verify'

export default defineSiteConfig({
  licenseUrl: 'https://huohuastudio.com/products/lsky-pro/license',
  hostname: 'https://lsky.pro',
  title: 'Lsky Pro+',
  description: '自部署的图床程序',
  dir: 'sites/lsky',
  logo: '/logo.png',
  googleAnalyticsId: 'G-1GTW3FFKNL',
  ogImage: { src: '/og-v3.png', width: 1200, height: 630, alt: 'Lsky Pro+ 标识和“自部署的图床程序”，右侧是图库页的截图' },
  app: { category: 'MultimediaApplication', os: 'Linux' },
  // V3 文档的介绍页用 mermaid 画结构图
  mermaid: true,
  nav: [
    { text: '文档', link: DOCS_HOME, activeMatch: '^/docs/(?!archive/)' },
    { text: '价格', link: '/#pricing' },
    {
      text: '授权',
      items: [
        { text: '购买授权', link: BUY_URL },
        { text: '授权中心', link: LICENSE_CENTER },
        { text: '正版查询', link: VERIFY_URL },
      ],
    },
  ],
  // 英文版只有首页（en/index.md，2026-12-30 用户定）。文档只有中文，导航中的文档入口注明
  locales: {
    en: {
      lang: 'en',
      title: 'Lsky Pro+',
      description: 'Self-hosted image hosting',
      ogImage: { src: '/og-v3-en.png', width: 1200, height: 630, alt: 'The Lsky Pro+ logo and “Self-hosted image hosting”, with a screenshot of the library on the right' },
      nav: [
        { text: 'Docs (Chinese)', link: DOCS_HOME },
        { text: 'Pricing', link: '/en/#pricing' },
        {
          text: 'License',
          items: [
            { text: 'Buy a license', link: BUY_URL },
            { text: 'License Center', link: LICENSE_CENTER },
            { text: 'Verify a license', link: VERIFY_URL },
          ],
        },
      ],
    },
  },
  socialLinks: [
    { icon: 'github', link: 'https://github.com/huohuastudio/lsky-pro-releases' },
    { icon: 'x', link: 'https://x.com/0xxbing' },
  ],
  versions: {
    text: 'V3.x',
    current: { text: 'V3.x（当前）', link: DOCS_HOME },
    archived: [
      { text: '付费版 V2.x', link: PRO_V2 },
      { text: '付费版 V1.x', link: PRO_V1 },
      { text: '开源版 V2.x', link: FREE_V2 },
      { text: '开源版 V1.x', link: FREE_V1 },
    ],
  },
  sidebar: {
    [FREE_V1]: [
      {
        text: '开源版 V1.x',
        items: [
          { text: '首页', link: FREE_V1 },
          { text: '安装', link: `${FREE_V1}install` },
          { text: '环境变量', link: `${FREE_V1}env` },
        ],
      },
      {
        text: '存储策略',
        collapsed: false,
        items: [
          { text: '总览', link: `${FREE_V1}storage/` },
          { text: '本地', link: `${FREE_V1}storage/local` },
          { text: '阿里云 OSS', link: `${FREE_V1}storage/aliyun-oss` },
          { text: '腾讯云 COS', link: `${FREE_V1}storage/tencent-cos` },
          { text: '又拍云 USS', link: `${FREE_V1}storage/upyun-uss` },
          { text: '七牛云 KODO', link: `${FREE_V1}storage/qiniu-kodo` },
          { text: 'FTP', link: `${FREE_V1}storage/ftp` },
        ],
      },
      {
        text: '系统参数配置',
        collapsed: false,
        items: [
          { text: '总览', link: `${FREE_V1}settings/` },
          { text: '基础配置', link: `${FREE_V1}settings/basic` },
          { text: '上传配置', link: `${FREE_V1}settings/upload` },
          { text: '用户配置', link: `${FREE_V1}settings/user` },
          { text: '邮件配置', link: `${FREE_V1}settings/mail` },
          { text: '其他配置', link: `${FREE_V1}settings/other` },
          { text: '图片鉴黄', link: `${FREE_V1}settings/image-audit` },
        ],
      },
      {
        text: '其他',
        collapsed: false,
        items: [
          { text: '水印功能', link: `${FREE_V1}watermark` },
          { text: '系统升级', link: `${FREE_V1}upgrade` },
          { text: '常见问题', link: `${FREE_V1}faq` },
          { text: '更新日志', link: `${FREE_V1}changelog` },
        ],
      },
    ],
    [FREE_V2]: [
      { text: '开源版 V2.x', items: [{ text: '首页', link: FREE_V2 }] },
      {
        text: '快速开始',
        collapsed: false,
        items: [
          { text: '安装', link: `${FREE_V2}quick-start/installation` },
          { text: '升级', link: `${FREE_V2}quick-start/upgrade` },
          { text: '迁移', link: `${FREE_V2}quick-start/migration` },
          { text: '常见问题', link: `${FREE_V2}quick-start/questions` },
        ],
      },
      {
        text: '储存',
        collapsed: false,
        items: [
          { text: '介绍', link: `${FREE_V2}storage/intro` },
          { text: '常见问题', link: `${FREE_V2}storage/faq` },
        ],
      },
      {
        text: '角色组',
        collapsed: false,
        items: [
          { text: '基础', link: `${FREE_V2}group/basic` },
          { text: '水印', link: `${FREE_V2}group/watermark` },
          { text: '原图保护', link: `${FREE_V2}group/original-protection` },
          { text: '图片审核', link: `${FREE_V2}group/picture-review` },
        ],
      },
      {
        text: '进阶',
        collapsed: false,
        items: [
          { text: '缓存', link: `${FREE_V2}advanced/cache` },
          { text: 'Octane', link: `${FREE_V2}advanced/octane` },
        ],
      },
    ],
    [PRO_V1]: [
      { text: '付费版 V1.x', items: [{ text: '首页', link: PRO_V1 }] },
      {
        text: '快速开始',
        collapsed: false,
        items: [
          { text: '安装', link: `${PRO_V1}quick-start/installation` },
          { text: '基础', link: `${PRO_V1}quick-start/basic` },
          { text: '升级', link: `${PRO_V1}quick-start/upgrade` },
          { text: '迁移', link: `${PRO_V1}quick-start/migration` },
          { text: '常见问题', link: `${PRO_V1}quick-start/questions` },
        ],
      },
      {
        text: '功能',
        collapsed: false,
        items: [
          { text: '角色组', link: `${PRO_V1}features/core/group` },
          { text: '储存策略', link: `${PRO_V1}features/core/strategy` },
          { text: '套餐', link: `${PRO_V1}features/basic/plan` },
          { text: '优惠券', link: `${PRO_V1}features/basic/coupon` },
          { text: '页面', link: `${PRO_V1}features/basic/page` },
          {
            text: '支付',
            collapsed: false,
            items: [
              { text: '支付宝', link: `${PRO_V1}features/basic/payment/alipay` },
              { text: '微信', link: `${PRO_V1}features/basic/payment/wechat` },
              { text: 'PayPal', link: `${PRO_V1}features/basic/payment/paypal` },
            ],
          },
        ],
      },
      {
        text: '其他',
        collapsed: false,
        items: [
          { text: '常用命令', link: `${PRO_V1}others/commands` },
          { text: 'Imagick', link: `${PRO_V1}others/imagick` },
          { text: '免费升级', link: `${PRO_V1}others/free-upgrade` },
          { text: '优化', link: `${PRO_V1}others/optimization` },
        ],
      },
    ],
    [PRO_V2]: [
      {
        text: '付费版 V2.x',
        collapsed: false,
        items: [
          { text: '介绍', link: PRO_V2 },
          { text: '快速开始', link: `${PRO_V2}getting-started` },
          { text: '环境要求', link: `${PRO_V2}requirement` },
          { text: '免责声明', link: `${PRO_V2}declaration` },
        ],
      },
      {
        text: '入门',
        collapsed: false,
        items: [
          { text: '安装', link: `${PRO_V2}install` },
          { text: '升级', link: `${PRO_V2}upgrade` },
          { text: '迁移', link: `${PRO_V2}migrate` },
          { text: '常见问题', link: `${PRO_V2}faq` },
          { text: '从旧版本导入', link: `${PRO_V2}import` },
        ],
      },
      {
        text: '核心功能',
        collapsed: false,
        items: [
          { text: '储存', link: `${PRO_V2}storage` },
          { text: '角色组', link: `${PRO_V2}group` },
          { text: '支付', link: `${PRO_V2}payment` },
          { text: '第三方登录', link: `${PRO_V2}login` },
          { text: '云处理', link: `${PRO_V2}process` },
          { text: '图片处理', link: `${PRO_V2}handle` },
          { text: 'AI', link: `${PRO_V2}ai` },
        ],
      },
      {
        text: '进阶',
        collapsed: false,
        items: [
          { text: '主题', link: `${PRO_V2}theme` },
          { text: '分离部署', link: `${PRO_V2}separate-deploy` },
          { text: '缓存', link: `${PRO_V2}cache` },
          { text: '接口文档', link: `${PRO_V2}openapi` },
          { text: '常用命令', link: `${PRO_V2}command` },
        ],
      },
    ],
    '/docs/': [
      {
        text: '开始使用',
        collapsed: false,
        items: [
          { text: '介绍', link: DOCS_HOME },
          { text: '安装', link: '/docs/install' },
          { text: 'Docker 安装', link: '/docs/docker' },
          { text: '宝塔和 1Panel', link: '/docs/panels' },
          { text: '首次设置', link: '/docs/setup' },
          { text: '授权和激活', link: '/docs/license' },
          { text: '从旧版导入', link: '/docs/import' },
        ],
      },
      {
        text: '部署和运维',
        collapsed: false,
        items: [
          { text: '配置', link: '/docs/configuration' },
          { text: '反向代理和 HTTPS', link: '/docs/reverse-proxy' },
          { text: '升级', link: '/docs/upgrade' },
          { text: '多实例', link: '/docs/multi-instance' },
          { text: '安全建议', link: '/docs/security' },
        ],
      },
      {
        text: '图库',
        collapsed: false,
        items: [
          { text: '上传', link: '/docs/upload' },
          { text: '链接和复制格式', link: '/docs/links' },
          { text: '图片和查看器', link: '/docs/photos' },
          { text: '相册', link: '/docs/albums' },
          { text: '搜索和标签', link: '/docs/search' },
          { text: '分享', link: '/docs/share' },
          { text: '最近删除', link: '/docs/trash' },
          { text: 'AI 功能', link: '/docs/ai' },
          { text: '图片广场', link: '/docs/explore' },
        ],
      },
      {
        text: '个人设置',
        collapsed: false,
        items: [
          { text: '账号和安全', link: '/docs/account' },
          { text: '通知', link: '/docs/notifications' },
          { text: '套餐和订单', link: '/docs/billing' },
        ],
      },
      {
        text: '接口和集成',
        collapsed: false,
        items: [
          { text: 'API 和 Token', link: '/docs/api' },
          { text: '上传工具', link: '/docs/upload-tools' },
          { text: 'MCP', link: '/docs/mcp' },
          { text: 'V1、V2 兼容接口', link: '/docs/api-v1' },
          { text: 'Webhook', link: '/docs/webhooks' },
        ],
      },
      {
        text: '外观和页面',
        collapsed: false,
        items: [
          { text: '站点素材', link: '/docs/site-assets' },
          { text: '全站外观', link: '/docs/appearance' },
          { text: '页面和版块', link: '/docs/page-sections' },
        ],
      },
      {
        text: '系统设置',
        collapsed: false,
        items: [
          { text: '站点', link: '/docs/site' },
          { text: '存储', link: '/docs/storage' },
          { text: '分发域名和 CDN', link: '/docs/domains-cdn' },
          { text: '流量计费', link: '/docs/traffic-billing' },
          { text: '存储迁移', link: '/docs/storage-migration' },
          { text: '图片处理', link: '/docs/processing' },
          { text: 'AI 设置', link: '/docs/ai-settings' },
          { text: '注册和登录', link: '/docs/registration' },
          { text: '支付', link: '/docs/payment' },
          { text: '邀请奖励', link: '/docs/referrals' },
          { text: '邮件和短信', link: '/docs/mail-sms' },
          { text: '图片审核', link: '/docs/moderation' },
          { text: '备份', link: '/docs/backup' },
          { text: '审计日志和后台任务', link: '/docs/audit-tasks' },
        ],
      },
      {
        text: '管理',
        collapsed: false,
        items: [
          { text: '运营看板', link: '/docs/dashboard' },
          { text: '图片管理', link: '/docs/admin-photos' },
          { text: '用户和封禁', link: '/docs/users' },
          { text: '角色组', link: '/docs/groups' },
          { text: '管理角色', link: '/docs/roles' },
          { text: '套餐和订阅', link: '/docs/plans' },
          { text: '优惠券、活动价和兑换码', link: '/docs/promotions' },
          { text: '工单和举报', link: '/docs/support' },
          { text: '公告和群发', link: '/docs/notices' },
        ],
      },
      {
        text: '参考',
        collapsed: false,
        items: [
          { text: '命令行', link: '/docs/cli' },
          { text: '常见问题', link: '/docs/faq' },
        ],
      },
    ],
  },
})

import { useData } from 'vitepress'
import { computed } from 'vue'
import type manifest from '../screenshots.json'
import { PRODUCT_URL } from './links'

// 首页各版块的文字，按页面语言取值（中文首页 index.md，英文首页 en/index.md，共用同一套组件）。
// 价格卡片和常见问题的数据在两个 index.md 的 frontmatter 中。英文按中文的意思撰写，不逐字直译；
// 术语与程序英文界面一致（Explore、Recently deleted、User groups、Processing rules 等）。
// 分段切换的标签在手机上排成一行等宽的格子（LsTabs），英文标签要短：「界面一览」的五个标签各约 7 个字母以内

export interface LsPoint {
  title: string
  /** 说明，允许站内维护的 HTML（如链接） */
  text: string
}

export interface LsTab {
  label: string
  /** 选中时截图上方的一句说明 */
  text: string
  shot: keyof typeof manifest
  alt: string
}

/** 标题、说明、一张截图和几条要点（LsFeature） */
interface Feature {
  title: string
  lead: string
  alt: string
  points: LsPoint[]
}

const zh = {
  buy: '购买授权',
  demo: '查看演示',
  hero: {
    title: '自部署的图床程序',
    lead: '上传图片，得到可以直接引用的链接，并对图片做整理、处理和分享。可以给自己和团队使用，也可以对外运营图床站点。',
    alt: 'Lsky Pro+ 的图库：图片按日期分组，排成时间线',
  },
  facts: [
    { value: '1', unit: '个程序文件', text: '界面和图片编解码库已编译在内' },
    { value: '3', unit: '种数据库', text: 'SQLite、MySQL 或 MariaDB、PostgreSQL' },
    { value: '10', unit: '种存储', text: '本地、对象存储、SFTP、FTP、WebDAV' },
    { value: '6', unit: '种支付渠道', text: '支付宝、微信支付、银联、易\u2060支\u2060付、Stripe、PayPal' },
  ],
  upload: {
    title: '上传，然后复制链接',
    lead: '拖拽、粘贴、选择文件或填写网址上传。一批图片上传完成后，按需要的格式复制这一批的链接。',
    alt: '图库中的上传队列：三张图片已上传完成，每张都可以复制链接',
    points: [
      { title: '上传', text: '大文件分片上传，网络中断后从断点继续。上传时可以按次选择存储和相册。' },
      { title: '复制链接', text: 'URL、Markdown、HTML、BBCode，或按自己的模板生成，例如带尺寸和替代文字的 img 标签。' },
      { title: '图库', text: '时间线和方格两种视图，按格式、标签、上传或拍摄日期筛选。删除的图片先进入最近删除。' },
      { title: '搜索', text: '名称、描述、标签和图中的文字都可以搜索。相同或相似的图片在上传时提示。' },
    ],
  } as Feature,
  share: {
    title: '相册与分享',
    lead: '把图片整理进相册，或者设置规则自动归入。分享相册或选中的图片时，可以加访问码和有效期。',
    alt: '未登录的访客打开的分享页，按网格显示分享的照片',
    points: [
      { title: '相册', text: '手动整理，也可以设为智能相册，按标签、格式、上传时间、拍摄时间或图片分类自动归入。' },
      { title: '分享', text: '分享页不需要登录。分享撤销或过期后无法再打开，访问次数在分享列表中可以看到。' },
      { title: '打包下载', text: '选中的图片或整个相册打包下载，完成后保留 24 小时。' },
      { title: '图片广场', text: '开启后，用户可以把图片或相册公开到广场和个人主页，登录用户可以点赞，访客可以举报。' },
    ],
  } as Feature,
  rule: {
    title: '图片处理',
    lead: '每个存储可以选择一条处理规则，上传的图片按规则缩放、裁剪、加水印和转换格式。',
    alt: '处理规则「商品图」：缩放、文字水印、清除元数据和输出格式四个步骤',
    points: [
      { title: '处理规则', text: '缩放、裁剪、按 EXIF 方向自动旋转、文字或图片水印、输出格式和质量、清除 EXIF 和定位信息。' },
      { title: '预设尺寸', text: '缩略图在上传时生成，其他尺寸在第一次访问时生成并保存，图片链接可以指定预设的尺寸。' },
      { title: '格式', text: '上传 JPEG、PNG、WebP、AVIF、GIF、HEIC、BMP、TIFF、SVG、ICO，处理后输出 JPEG、PNG、WebP 或 AVIF。' },
      { title: '替换与重新处理', text: '替换图片时链接不变。保留原图的存储，修改规则后可以重新处理已有的图片。' },
    ],
  } as Feature,
  storage: {
    title: '存储与分发',
    lead: '图片可以存在本地或对象存储中。一个站点可以同时使用多个存储，按角色组分配。',
    chips: ['本地', 'Amazon S3 及兼容服务', '阿里云 OSS', '腾讯云 COS', '七牛云', '又拍云', '多吉云', 'SFTP', 'FTP', 'WebDAV'],
    cards: [
      { title: '访问方式', text: '直链、由程序转发或签名链接。程序转发的图片可以设置防盗链，并按天统计请求数和流量。' },
      { title: '分发域名和 CDN', text: '一个存储可以有多个访问地址，用户复制链接时选择。删除或替换图片后，通过 Cloudflare、阿里云、腾讯云、七牛云刷新 CDN 缓存。' },
      { title: '存储迁移', text: '把一个存储的图片迁移到另一个存储，逐张复制、校验后切换，可以暂停和继续。' },
      { title: '数据库备份', text: '按计划备份数据库，保存到数据目录或非直链的存储，保留最近若干份。' },
    ] as LsPoint[],
  },
  ai: {
    title: 'AI',
    lead: '连接 OpenAI 兼容接口，或 OpenAI、Anthropic、Google Gemini、xAI 的原生接口。每种功能分别选择模型和开关，使用次数按角色组限定。',
    cards: [
      { title: '标签和描述', text: '生成标签和图片描述，确认后写入。描述可以作为替代文字。' },
      { title: '文件名', text: '按内容生成有意义的名称，替代 IMG_1234、截屏这类文件名。' },
      { title: '文字识别', text: '识别图中的文字，可以复制，也可以被搜索到。截图中有手机号、密钥一类的信息时提示。' },
      { title: '图片分类', text: '分为截图、文档、照片、插画等类别，可以作为智能相册的条件。' },
      { title: '润色和去背景', text: '结果另存为新图片，不覆盖原图，并标记为 AI 生成。' },
      { title: '对话式管理', text: '用自然语言整理图片，例如把上周的截图放进工作相册。执行前列出要做的操作，由您确认。' },
    ] as LsPoint[],
  },
  operate: {
    title: '对外运营图床站点',
    lead: '开放注册后，用户按角色组获得容量和上传限制，也可以购买套餐。自用的站点不开启注册和支付即可。',
    alt: '站点的公开定价页：两个会员套餐的年付价格，其中一个显示活动价和剩余时间',
    points: [
      { title: '注册与安全', text: '邮箱或手机验证码注册，人机验证，两步验证和通行密钥，GitHub、Google、QQ、微信和彩虹聚合登录。' },
      { title: '角色组', text: '按角色组设定容量、单文件大小、每日上传数，以及可用的存储和分发域名。' },
      { title: '套餐与订阅', text: '会员套餐和容量包按时长定价。升级按剩余金额折算，支持首购价、活动价和免费试用。' },
      { title: '支付和优惠', text: '支付宝、微信支付、银联、易支付、Stripe、PayPal。优惠券、兑换码和邀请奖励，订单可以退款和打印收据。' },
    ],
  } as Feature,
  moderation: {
    title: '审核与运营',
    lead: '上传的图片可以交给阿里云、腾讯云、百度、自建的 NsfwJS 等审核服务或大模型审核，按角色组或存储选择方式。屏蔽的图片记入感知哈希黑名单，相似的图片再次上传时直接拒绝。',
    tabs: [
      { label: '运营看板', shot: 'overview', alt: '运营看板：待处理事项，以及近 12 个月的新增用户、收入、订阅等指标', text: '待审核图片、待回复工单、待处理举报一目了然。新增用户、上传数、存储用量、收入、付费用户、续费和流失订阅，按 7 天到 12 个月查看。' },
      { label: '用户', shot: 'users', alt: '管理端的用户列表：用户名、角色组、容量和状态', text: '按角色组和状态筛选用户，调整容量，封禁用户和 IP。客服可以以用户的身份登录排查问题，期间的操作记入审计日志。' },
      { label: '工单', shot: 'tickets', alt: '管理端的工单详情：用户与客服的对话记录', text: '用户在控制台提交工单，访客通过举报反馈侵权和违规内容。公告、群发和通知模板也在管理中维护。' },
    ] as LsTab[],
  },
  api: {
    title: 'API 与 MCP',
    lead: '脚本、上传工具和 AI 代理都通过 API Token 访问图床，每个 Token 只能使用创建时选择的权限。',
    upload: {
      title: '接口和上传工具',
      text: [
        '接口文档在「设置 › API」中查看，也可以下载 OpenAPI 文件导入调试工具。ShareX、PicGo、uPic、Flameshot 的配置文件可以直接下载。',
        '旧版的 V1 接口保持兼容，按旧版接口编写的上传工具和脚本，换成 V3 的 Token 即可使用。',
      ],
    },
    mcp: {
      title: 'MCP 服务',
      text: ['程序内置 MCP 端点。AI 代理可以上传图片（文件或网址）、搜索图片、获取链接、把图片加入相册。可用的工具取决于 Token 的权限。'],
    },
    /** 命令和配置中的占位符 */
    site: '<站点地址>',
    token: '<API Token>',
  },
  ui: {
    title: '界面一览',
    lead: '管理员用编辑器调整站点的页面，每个用户可以按自己的习惯设置浅色或深色外观、主题色、字号和密度。',
    tabs: [
      { label: '页面编辑', shot: 'editor', alt: '页面编辑器：左侧是首页的版块列表，右侧是首页的预览', text: '首页、定价页和自定义页面由版块组成，管理员可以添加、隐藏版块，调整顺序和样式，不需要修改代码。预览显示发布后的样子，发布前可以先保存草稿，发布后可以回滚。编辑器需要在电脑浏览器中使用。' },
      { label: '查看器', shot: 'viewer', alt: '图片查看器：大图，宽屏下右侧是信息栏', text: '查看器中显示图片的尺寸、格式、拍摄信息和链接，可以编辑名称、描述和标签。' },
      { label: '相册', shot: 'album', alt: '相册「自然风光」中的照片', text: '相册中的图片按网格排列，可以设置封面，分享整个相册。' },
      { label: '图片广场', shot: 'explore', alt: '图片广场：按最新、热门、精选浏览公开的图片', text: '公开的图片按最新、热门和精选浏览，按标签筛选。' },
      { label: '外观设置', shot: 'appearance', alt: '个人设置中的外观页：浅色或深色、主题色、字号和密度', text: '每个用户可以选择浅色或深色、主题色、字号和密度。存储、处理规则、AI、支付等系统设置也在「设置」中。' },
    ] as LsTab[],
  },
  deploy: {
    title: '部署',
    lead: '下载程序和配置文件，生成密钥后启动。首次启动时自动创建数据目录和数据库表。',
    /** 终端中的注释 */
    comment: '# 在另一个终端中创建管理员',
    points: [
      { title: '一个程序文件', text: '界面和图片编解码库都已编译在内，不需要 PHP、单独的 Web 服务器或图片处理扩展。' },
      { title: '数据库', text: '默认使用 SQLite，不需要另外安装。用户量大或多台服务器时，可以使用 MySQL、MariaDB 或 PostgreSQL。' },
      { title: '运行环境', text: 'x86_64 或 arm64 的 Linux。由 Nginx、Caddy 等反向代理提供 HTTPS。服务器安装 heif-dec 后可以处理 HEIC 图片，没有时原样保存。' },
    ] as LsPoint[],
  },
  pricing: {
    lead: '只有一个版本，包含全部功能。一次付费，永久使用，之后的版本免费升级。',
    note: `授权为数字商品，付款后即交付，不支持退款。购买和管理授权在<a href="${PRODUCT_URL}">授权中心</a>。`,
  },
  cta: {
    title: '开始使用 Lsky Pro+',
    lead: '购买授权后，下载程序并按文档完成部署。',
    credit: '截图中的照片来自<a href="https://commons.wikimedia.org/">维基共享资源</a>，以 CC0 授权发布。',
  },
}

export type HomeText = typeof zh

const en: HomeText = {
  buy: 'Buy a license',
  demo: 'View demo',
  hero: {
    title: 'Self-hosted image hosting',
    lead: 'Upload images and get links you can use right away, then organize, process and share them. Run it for yourself and your team, or operate a public image hosting site.',
    alt: 'The Lsky Pro+ library: images grouped by date on a timeline',
  },
  facts: [
    { value: '1', unit: 'executable', text: 'The interface and image codecs are compiled in' },
    { value: '3', unit: 'databases', text: 'SQLite, MySQL or MariaDB, PostgreSQL' },
    { value: '10', unit: 'storage types', text: 'Local disk, object storage, SFTP, FTP, WebDAV' },
    { value: '6', unit: 'payment methods', text: 'Alipay, WeChat Pay, UnionPay, Epay, Stripe, PayPal' },
  ],
  upload: {
    title: 'Upload, then copy the links',
    lead: 'Drag and drop, paste, choose files or enter a URL. When a batch finishes uploading, copy the links for the whole batch in the format you need.',
    alt: 'The upload queue in the library: three images uploaded, each with a link ready to copy',
    points: [
      { title: 'Upload', text: 'Large files are uploaded in chunks and resume after a network interruption. Each upload can go to a chosen storage and album.' },
      { title: 'Copy links', text: 'URL, Markdown, HTML, BBCode, or a template of your own, such as an img tag with dimensions and alt text.' },
      { title: 'Library', text: 'Timeline and grid views, filtered by format, tag, upload date or date taken. Deleted images go to Recently deleted first.' },
      { title: 'Search', text: 'Search by name, description, tag and the text in an image. Identical or similar images are flagged on upload.' },
    ],
  },
  share: {
    title: 'Albums and sharing',
    lead: 'Organize images into albums, or set rules that add them automatically. When you share an album or selected images, you can add an access code and an expiry date.',
    alt: 'A share page opened by a signed-out visitor, with the shared photos in a grid',
    points: [
      { title: 'Albums', text: 'Organize them by hand, or use a smart album that collects images by tag, format, upload date, date taken or image category.' },
      { title: 'Sharing', text: 'Share pages do not require signing in. A revoked or expired share can no longer be opened, and the share list shows how often each was visited.' },
      { title: 'Download archive', text: 'Download selected images or a whole album as one archive, kept for 24 hours after it is ready.' },
      { title: 'Explore', text: 'When enabled, users can publish images or albums to Explore and their profile. Signed-in users can like them, and visitors can report them.' },
    ],
  },
  rule: {
    title: 'Image processing',
    lead: 'Each storage can use a processing rule. Uploaded images are resized, cropped, watermarked and converted according to the rule.',
    alt: 'A processing rule for product images with four steps: resize, text watermark, strip metadata and output format',
    points: [
      { title: 'Processing rules', text: 'Resize, crop, auto-rotate by EXIF orientation, text or image watermarks, output format and quality, and removal of EXIF and location data.' },
      { title: 'Size presets', text: 'Thumbnails are generated on upload. Other sizes are generated and stored on first request, and image links can specify a preset size.' },
      { title: 'Formats', text: 'Upload JPEG, PNG, WebP, AVIF, GIF, HEIC, BMP, TIFF, SVG or ICO. Processed images are output as JPEG, PNG, WebP or AVIF.' },
      { title: 'Replace and reprocess', text: 'Replacing an image keeps its links. On storages that keep originals, existing images can be reprocessed after a rule changes.' },
    ],
  },
  storage: {
    title: 'Storage and delivery',
    lead: 'Store images on the local disk or in object storage. A site can use several storages at once and assign them by user group.',
    chips: ['Local', 'Amazon S3 and compatible services', 'Alibaba Cloud OSS', 'Tencent Cloud COS', 'Qiniu', 'UPYUN', 'DogeCloud', 'SFTP', 'FTP', 'WebDAV'],
    cards: [
      { title: 'Access methods', text: 'Direct links, links served through the application, or signed URLs. Images served through the application can have hotlink protection, with daily request and traffic statistics.' },
      { title: 'Delivery domains and CDN', text: 'A storage can have several access domains, and users choose one when copying links. When an image is deleted or replaced, the CDN cache is purged through Cloudflare, Alibaba Cloud, Tencent Cloud or Qiniu.' },
      { title: 'Storage migration', text: 'Move images from one storage to another. Each image is copied and verified before the switch, and a migration can be paused and resumed.' },
      { title: 'Database backups', text: 'Back up the database on a schedule to the data directory or a storage without direct links, keeping the most recent copies.' },
    ],
  },
  ai: {
    title: 'AI',
    lead: 'Connect an OpenAI-compatible API, or the native APIs of OpenAI, Anthropic, Google Gemini and xAI. Each feature has its own model and switch, and usage is limited by user group.',
    cards: [
      { title: 'Tags and descriptions', text: 'Generate tags and image descriptions, and save them after review. Descriptions can serve as alt text.' },
      { title: 'File names', text: 'Generate meaningful names from the image content to replace names such as IMG_1234 or Screenshot.' },
      { title: 'Text recognition', text: 'Recognized text can be copied and is included in search. Screenshots that contain phone numbers, keys or similar information are flagged.' },
      { title: 'Image classification', text: 'Sort images into categories such as screenshots, documents, photos and illustrations, which smart albums can use as conditions.' },
      { title: 'Enhancement and background removal', text: 'Results are saved as new images marked as AI-generated. The original is not overwritten.' },
      { title: 'Conversational management', text: 'Organize images in plain language, for example by moving last week’s screenshots into a work album. The planned actions are listed for your confirmation before they run.' },
    ],
  },
  operate: {
    title: 'Run a public image hosting site',
    lead: 'With registration open, users get storage and upload limits from their user group and can buy plans. For a private site, leave registration and payments turned off.',
    alt: 'The site’s public pricing page: annual prices for two membership plans, one with a promotional price and the time remaining',
    points: [
      { title: 'Registration and security', text: 'Sign-up with email or SMS verification codes, CAPTCHA, two-factor authentication and passkeys, and sign-in with GitHub, Google, QQ, WeChat or Rainbow aggregated sign-in.' },
      { title: 'User groups', text: 'Each user group sets the storage quota, maximum file size and daily uploads, and which storages and delivery domains are available.' },
      { title: 'Plans and subscriptions', text: 'Membership plans and capacity packs are priced by duration. Upgrades are prorated by the remaining value, with first-purchase prices, promotional prices and free trials.' },
      { title: 'Payments and promotions', text: 'Alipay, WeChat Pay, UnionPay, Epay, Stripe and PayPal. Coupons, redemption codes and referral rewards. Orders can be refunded, and receipts can be printed.' },
    ],
  },
  moderation: {
    title: 'Moderation and operations',
    lead: 'Uploaded images can be checked by moderation services such as Alibaba Cloud, Tencent Cloud, Baidu and self-hosted NsfwJS, or by a large language model, chosen per user group or storage. Blocked images are added to a perceptual hash blocklist, and similar images are rejected when uploaded again.',
    tabs: [
      { label: 'Dashboard', shot: 'overview', alt: 'The operations dashboard: pending items, and 12 months of new users, revenue, subscriptions and other metrics', text: 'Images awaiting review, tickets awaiting a reply and open reports in one place. New users, uploads, storage usage, revenue, paying users, renewals and churned subscriptions, over periods from 7 days to 12 months.' },
      { label: 'Users', shot: 'users', alt: 'The user list in the admin area: username, user group, quota and status', text: 'Filter users by user group and status, adjust quotas, and ban users and IP addresses. Support staff can sign in as a user to investigate a problem, and their actions are recorded in the audit log.' },
      { label: 'Tickets', shot: 'tickets', alt: 'A ticket in the admin area: the conversation between the user and support', text: 'Users submit tickets from their account, and visitors report infringing or prohibited content. Announcements, broadcasts and notification templates are also managed in the admin area.' },
    ],
  },
  api: {
    title: 'API and MCP',
    lead: 'Scripts, upload tools and AI agents access the image host with API tokens. Each token can use only the permissions chosen when it was created.',
    upload: {
      title: 'API and upload tools',
      text: [
        'The API reference is under Settings › API, and the OpenAPI file can be downloaded for import into API clients. Configuration files for ShareX, PicGo, uPic and Flameshot are ready to download.',
        'The V1 API from earlier versions remains compatible. Upload tools and scripts written for it work once they use a V3 token.',
      ],
    },
    mcp: {
      title: 'MCP server',
      text: ['The MCP endpoint is built in. AI agents can upload images (files or URLs), search images, get links and add images to albums. The available tools depend on the token’s permissions.'],
    },
    site: '<your-site>',
    token: '<API token>',
  },
  ui: {
    title: 'Interface overview',
    lead: 'Administrators adjust the site’s pages in the editor, and each user can choose a light or dark appearance, accent color, font size and density.',
    tabs: [
      { label: 'Editor', shot: 'editor', alt: 'The page editor: the home page sections on the left and a preview of the home page on the right', text: 'The home page, pricing page and custom pages are built from sections. Administrators can add and hide sections and change their order and style without editing code. The preview shows the published result. Changes can be saved as a draft before publishing and rolled back afterwards. The editor requires a desktop browser.' },
      { label: 'Viewer', shot: 'viewer', alt: 'The image viewer: a large image with the info panel on the right on wide screens', text: 'The viewer shows an image’s dimensions, format, capture details and links, and lets you edit its name, description and tags.' },
      { label: 'Albums', shot: 'album', alt: 'An album of nature photos', text: 'Images in an album are arranged in a grid. You can set a cover and share the whole album.' },
      { label: 'Explore', shot: 'explore', alt: 'Explore: public images browsed by latest, popular and featured', text: 'Browse public images by latest, popular and featured, and filter them by tag.' },
      { label: 'Display', shot: 'appearance', alt: 'The appearance page in personal settings: light or dark, accent color, font size and density', text: 'Each user can choose light or dark, an accent color, font size and density. System settings such as storage, processing rules, AI and payments are also under Settings.' },
    ],
  },
  deploy: {
    title: 'Deployment',
    lead: 'Download the executable and the configuration file, generate a key, and start it. The data directory and database tables are created on first start.',
    comment: '# In another terminal, create an administrator',
    points: [
      { title: 'One executable', text: 'The interface and image codecs are compiled in. PHP, a separate web server and image processing extensions are not required.' },
      { title: 'Database', text: 'SQLite by default, with nothing else to install. For a large number of users or several servers, use MySQL, MariaDB or PostgreSQL.' },
      { title: 'Requirements', text: 'Linux on x86_64 or arm64, with a reverse proxy such as Nginx or Caddy for HTTPS. With heif-dec installed on the server, HEIC images can be processed; without it they are stored as uploaded.' },
    ],
  },
  pricing: {
    lead: 'One edition with every feature. Pay once, use it permanently, and upgrade to future versions for free.',
    note: `A license is a digital product delivered on payment and is non-refundable. Licenses are purchased and managed in the <a href="${PRODUCT_URL}">License Center</a>.`,
  },
  cta: {
    title: 'Get started with Lsky Pro+',
    lead: 'After buying a license, download the application and deploy it by following the documentation (in Chinese).',
    credit: 'Photos in the screenshots are from <a href="https://commons.wikimedia.org/">Wikimedia Commons</a> and released under CC0.',
  },
}

/** 首页文字：lang 以 en 开头的页面取英文，其余取中文 */
export function useHomeText() {
  const { lang } = useData()
  return computed(() => (lang.value.startsWith('en') ? en : zh))
}

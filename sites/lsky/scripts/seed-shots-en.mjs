// 英文版截图实例：把演示数据（scripts/demo/seed.mjs）和截图补充数据（seed-shots.mjs）中的中文改成英文。
// 做什么：照片、标签、相册、分享、套餐、公告、优惠券、用户组、角色、处理规则、预设、存储、用户显示名称、工单和对话、
//        举报、通知等数据中截图会出现的中文，一律改为英文。界面语言（站点默认语言、管理员偏好）不在这里设置。
// 怎么运行：在 seed.mjs、seed-shots.mjs 之后运行，可重复运行（已经是英文的跳过）：
//   LSKY_URL=http://lsky.localhost:8771 LSKY_DB=<站点目录>/data/database.sqlite node scripts/seed-shots-en.mjs
// 管理员密码为 lsky-demo；需要 sqlite3 命令行。
// 能用接口改的用接口；接口不能改的直接改数据库：照片的原文件名、搜索索引、工单标题和对话、举报、通知和审计记录中的文字、
// 预设的名称。
// 以下名称固定，截图脚本按它们定位：Chania Lighthouse、Product images、Nature、
// 工单 "Can I download an album's originals in bulk?" 及其回复 "Thanks, the download worked."
import { execFileSync } from 'node:child_process'

const base = (process.env.LSKY_URL ?? 'http://lsky.localhost:8771').replace(/\/$/, '')
const db = process.env.LSKY_DB
if (!db) throw new Error('请用 LSKY_DB 提供实例的 SQLite 数据库路径')
const PASSWORD = 'lsky-demo'

/** 一个登录会话：保存 Cookie，写请求带 CSRF 令牌（与 seed-shots.mjs 相同） */
class Session {
  cookies = new Map()

  async request(method, path, body) {
    const headers = { Accept: 'application/json', 'Accept-Language': 'en' }
    headers.Cookie = [...this.cookies].map(([name, value]) => `${name}=${value}`).join('; ')
    const token = this.cookies.get('XSRF-TOKEN')
    if (method !== 'GET' && token) headers['X-XSRF-TOKEN'] = decodeURIComponent(token)
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json'
      body = JSON.stringify(body)
    }
    let response
    // 管理接口的写操作有频率限制：超过时按 Retry-After 等待后重试
    for (;;) {
      response = await fetch(base + '/api/v3' + path, { method, headers, body })
      if (response.status !== 429) break
      await new Promise((resolve) => setTimeout(resolve, (Number(response.headers.get('retry-after')) || 5) * 1000))
    }
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.slice(0, cookie.indexOf(';'))
      this.cookies.set(pair.slice(0, pair.indexOf('=')), pair.slice(pair.indexOf('=') + 1))
    }
    const text = await response.text()
    if (!response.ok) throw new Error(`${method} ${path}：${response.status} ${text}`)
    return text ? JSON.parse(text) : undefined
  }

  get = (path) => this.request('GET', path)
  post = (path, body) => this.request('POST', path, body)
  put = (path, body) => this.request('PUT', path, body)
  patch = (path, body) => this.request('PATCH', path, body)
}

const hasZh = (text) => /[一-鿿]/.test(text ?? '')
const quote = (text) => `'${String(text).replaceAll("'", "''")}'`
const sql = (statements) => execFileSync('sqlite3', [db], { input: statements })

// 照片名称（文件名与名称相同，扩展名不变）
const PHOTOS = {
  五月的巴特格伦德: 'Bad Grund in May',
  '克沃兹科要塞桥（一）': 'Kłodzko Fortress Bridge 1',
  '克沃兹科要塞桥（二）': 'Kłodzko Fortress Bridge 2',
  哈尼亚灯塔: 'Chania Lighthouse',
  国际象棋: 'Chess Set',
  巴婆果: 'Pawpaw',
  慕尼黑旧市政厅: 'Munich Old Town Hall',
  格朗迪厄瀑布: 'Glandieu Waterfall',
  格朗迪厄瀑布航拍: 'Glandieu Waterfall from Above',
  沙丘上的驼队: 'Camels on the Dunes',
  河口湖码头: 'Lake Kawaguchi Jetties',
  海岬: 'Rocky Headland',
  海边日落: 'Sunset by the Sea',
  芳堤娜城堡夜景: 'Château Frontenac at Night',
  蒙绍小镇秋色: 'Monschau in Autumn',
  蜜蜂与花: 'Bee on a Flower',
  蝴蝶: 'Bordered Patch Butterfly',
  转动的圆点: 'Spinning Dots',
  透明叠加圆: 'Overlapping Circles',
  里约热内卢黄昏: 'Rio de Janeiro at Dusk',
  雪后松林: 'Pines after Snow',
  雪后谷仓: 'Barn after Snow',
  香港夜景: 'Hong Kong at Night',
  骆驼: 'Camel',
  高山湖泊: 'Alpine Lake',
  魁北克老城秋景: 'Old Quebec in Autumn',
  希腊海边咖啡馆: 'Seaside Café in Greece',
  波斯菊: 'Cosmos',
  海滩上的狗: 'Dog on the Beach',
  海边小船: 'Boat by the Sea',
  灰蝶: 'Common Blue Butterfly',
  草丛中的猫: 'Cat in the Grass',
  莫尔比昂湾的小船: 'Boats in the Gulf of Morbihan',
  蓝莓: 'Blueberries',
  西班牙海鲜饭: 'Paella',
  长椅上的猫: 'Cat on a Bench',
}

const TAGS = { 风景: 'Landscape', 建筑: 'Architecture', 夜景: 'Night', 旅行: 'Travel' }

const ALBUMS = {
  自然风光: ['Nature', 'Lakes, snow, coasts and deserts'],
  城市与建筑: ['City and Architecture', 'Old towns, streets and night views from around the world'],
  动物与植物: ['Animals and Plants', 'Animals and flowers seen along the way'],
  旅途: ['Trips', 'Photos tagged "Travel", added automatically by a rule'],
  日常: ['Everyday', 'Casual shots from daily life'],
}

const PLANS = {
  专业版: ['Pro', 'More storage capacity', ['10 GiB of storage', 'Priority ticket handling']],
  团队版: ['Team', 'For users with many images', ['100 GiB of storage', 'Priority ticket handling']],
  '50 GiB 容量包': ['50 GiB capacity pack', 'Adds storage capacity while it is valid', ['Adds 50 GiB of storage', 'Can be combined with a membership plan']],
  '200 GiB 容量包': ['200 GiB capacity pack', 'Adds storage capacity while it is valid', ['Adds 200 GiB of storage', 'Can be combined with a membership plan']],
}

const NOTICE = {
  title: 'Welcome to Lsky Pro+',
  content: 'Thanks for using Lsky Pro+. Announcements about new features and maintenance are posted here.',
}

const COUPONS = { '首单立减 10 元': '10 off your first order' }

const GROUPS = { 默认组: 'Default', 游客组: 'Guests', 专业版: 'Pro', 团队版: 'Team' }
const ROLES = { 超级管理员: 'Super administrator', 运营: 'Operations', 客服: 'Support', 审核员: 'Moderator', 财务: 'Finance' }
const RULES = { 文字水印: 'Text watermark', 商品图: 'Product images' }
const PRESETS = { 缩略图: 'Thumbnail', 预览图: 'Preview', 卡片: 'Card' }
const STORAGES = { 本地存储: 'Local storage' }

// 用户显示名称（用户名不变）：纯中文的改为英文名，已有的英文名保留
const USERS = {
  admin: 'Alex Morgan',
  liuzihao: 'Ethan Liu',
  chensiyuan: 'Ryan Chen',
  linxiaoyu: 'Chloe Lin',
  wanghaoran: 'Jason Wang',
  zhaoyiming: 'Leo Zhao',
  zhouruotong: 'Grace Zhou',
  sunjiaming: 'Kevin Sun',
  wujingyi: 'Jenny Wu',
  zhengyuhang: 'Aaron Zheng',
  heziyuan: 'Sophia He',
  xuwenbo: 'Daniel Xu',
}

// 工单：按原标题定位；标题、每条对话（按顺序，作者不变）的英文
const TICKETS = {
  'PNG 图片能否保留透明背景': {
    subject: 'Can PNG images keep a transparent background?',
    replies: [
      'After I upload a PNG with a transparent background, does the generated thumbnail get a white background? I would like the thumbnail to stay transparent too.',
      'Received. We will check and reply here.',
    ],
  },
  '升级专业版后容量没有变化': {
    subject: 'Storage did not change after upgrading to Pro',
    replies: ['I just paid for the yearly Pro plan, but my account still shows 512 MiB. Do I need to sign in again?'],
  },
  能否批量导出相册中的原图: {
    subject: "Can I download an album's originals in bulk?",
    replies: [
      'My album has more than two hundred images and I want to download all the originals at once. Is there a way to download them as a single archive?',
      'Select all images in the album, choose "Download" in the toolbar and create the archive. Once it is ready, download the ZIP file.',
      'Thanks, the download worked.',
    ],
  },
}

const REPORT = { reason: 'The title does not match the image content. Please check.' }

async function main() {
  const admin = new Session()
  await admin.get('/bootstrap')
  await admin.post('/auth/login', { username: 'admin', password: PASSWORD, remember: false })

  // 照片、相册和分享：管理员和普通用户（liuzihao）各有一部分
  const member = new Session()
  await member.get('/bootstrap')
  await member.post('/auth/login', { username: 'liuzihao', password: PASSWORD, remember: false })
  for (const session of [admin, member]) {
    for (const photo of (await session.get('/photos?per_page=100')).data) {
      if (PHOTOS[photo.name]) await session.patch(`/photos/${photo.key}`, { name: PHOTOS[photo.name] })
    }
    for (const album of (await session.get('/albums?per_page=100')).data) {
      const to = ALBUMS[album.name]
      if (to) await session.patch(`/albums/${album.key}`, { name: to[0], description: to[1] })
    }
    for (const share of (await session.get('/shares?per_page=100')).data) {
      const to = ALBUMS[share.title]
      if (to) await session.patch(`/shares/${share.slug}`, { title: to[0] })
    }
  }

  // 标签
  for (const tag of (await admin.get('/tags')).data) {
    if (TAGS[tag.name]) await admin.patch(`/tags/${tag.id}`, { name: TAGS[tag.name] })
  }

  // 套餐和容量包
  for (const plan of (await admin.get('/admin/plans?per_page=100')).data) {
    const to = PLANS[plan.name]
    if (to) await admin.patch(`/admin/plans/${plan.id}`, { name: to[0], description: to[1], features: to[2] })
  }

  // 公告
  for (const notice of (await admin.get('/admin/notices?per_page=100')).data) {
    if (hasZh(notice.title) || hasZh(notice.content)) await admin.patch(`/admin/notices/${notice.id}`, NOTICE)
  }

  // 优惠券
  for (const coupon of (await admin.get('/admin/coupons?per_page=100')).data) {
    if (COUPONS[coupon.name]) await admin.patch(`/admin/coupons/${coupon.id}`, { name: COUPONS[coupon.name] })
  }

  // 处理规则、预设、存储
  for (const rule of (await admin.get('/processing-rules?per_page=100')).data) {
    if (RULES[rule.name]) await admin.patch(`/processing-rules/${rule.id}`, { name: RULES[rule.name] })
  }
  for (const storage of (await admin.get('/storages?per_page=100')).data) {
    if (STORAGES[storage.name]) await admin.patch(`/storages/${storage.id}`, { name: STORAGES[storage.name] })
  }

  // 用户组、角色
  for (const group of (await admin.get('/admin/groups?per_page=100')).data) {
    if (GROUPS[group.name]) await admin.patch(`/admin/groups/${group.id}`, { name: GROUPS[group.name] })
  }
  for (const role of (await admin.get('/admin/roles?per_page=100')).data) {
    if (ROLES[role.name]) await admin.patch(`/admin/roles/${role.id}`, { name: ROLES[role.name] })
  }

  // 用户显示名称
  for (const user of (await admin.get('/admin/users?per_page=100')).data) {
    if (USERS[user.username] && hasZh(user.name)) await admin.patch(`/admin/users/${user.id}`, { name: USERS[user.username] })
  }

  // 以下接口不能改，直接改数据库
  const statements = []

  // 预设（内置，接口拒绝修改）
  for (const [zh, en] of Object.entries(PRESETS)) statements.push(`UPDATE image_presets SET name = ${quote(en)} WHERE name = ${quote(zh)};`)

  // 照片的原文件名
  for (const [zh, en] of Object.entries(PHOTOS)) {
    statements.push(`UPDATE photos SET original_name = ${quote(en)} || substr(original_name, length(${quote(zh)}) + 1) WHERE original_name LIKE ${quote(zh + '.%')};`)
  }

  // 工单：标题、对话（按顺序）、通知和通知投递中的标题
  const allTexts = {}
  for (const [zh, ticket] of Object.entries(TICKETS)) {
    allTexts[zh] = ticket.subject
    const id = `(SELECT id FROM tickets WHERE subject IN (${quote(zh)}, ${quote(ticket.subject)}))`
    statements.push(`UPDATE tickets SET subject = ${quote(ticket.subject)} WHERE subject = ${quote(zh)};`)
    ticket.replies.forEach((content, index) => {
      statements.push(`UPDATE ticket_replies SET content = ${quote(content)} WHERE id = (SELECT id FROM ticket_replies WHERE ticket_id = ${id} ORDER BY id LIMIT 1 OFFSET ${index});`)
    })
  }

  // 举报
  statements.push(`UPDATE reports SET reason = ${quote(REPORT.reason)} WHERE reason LIKE '%图片标题%';`)

  // 通知、通知投递、审计记录和举报快照中的名称
  for (const table of ['notifications', 'notification_deliveries']) {
    for (const [zh, en] of Object.entries(allTexts)) statements.push(`UPDATE ${table} SET data = replace(data, ${quote(zh)}, ${quote(en)});`)
  }
  for (const [zh, en] of Object.entries({ ...PHOTOS, '欢迎使用 Lsky Pro+ 演示站点': NOTICE.title, 专业版: 'Pro' })) {
    statements.push(`UPDATE audit_logs SET details = replace(details, ${quote(zh)}, ${quote(en)});`)
    statements.push(`UPDATE reports SET target_snapshot = replace(target_snapshot, ${quote(zh)}, ${quote(en)});`)
  }

  sql(statements.join('\n'))

  // 搜索索引：名称、文件名、标签，各占一行，小写（与程序写入的格式相同）
  const rows = JSON.parse(execFileSync('sqlite3', ['-json', db, `SELECT p.id, p.name, p.original_name, (SELECT group_concat(t.name, char(10)) FROM photo_tags pt JOIN tags t ON t.id = pt.tag_id WHERE pt.photo_id = p.id) AS tags FROM photos p`]).toString() || '[]')
  const index = rows.filter((row) => hasZh(row.name) === false).map((row) => `UPDATE photo_search SET content = ${quote([row.name.toLowerCase(), row.original_name, row.tags?.toLowerCase()].filter(Boolean).join('\n'))} WHERE photo_id = ${row.id};`)
  sql(index.join('\n'))
  console.log('英文数据已写入')
}

await main()
